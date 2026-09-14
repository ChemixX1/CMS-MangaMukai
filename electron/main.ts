import { app, BrowserWindow, desktopCapturer, ipcMain, nativeTheme, session, shell } from 'electron'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isMediaAction, mediaBridge } from './mediaBridge'
import { getLimaWeather } from './weather'

// Rutas generadas por vite-plugin-electron:
//   dist-electron/main.js     (este archivo, ESM: no existe __dirname)
//   dist-electron/preload.js  (CJS: obligatorio con sandbox)
//   dist/index.html           (renderer)
const MAIN_DIR = path.dirname(fileURLToPath(import.meta.url))
process.env.APP_ROOT = path.join(MAIN_DIR, '..')
const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')
const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

/** Alto de la barra superior del diseño (TopBar, 48px): los controles de ventana se integran en ella. */
const TITLE_BAR_HEIGHT = 48
const TITLE_BAR_COLOR = '#262626' // neutral-800

let win: BrowserWindow | null = null

/** Modo captura (CMS_SCREENSHOT): la ventana no se muestra para que el usuario no interfiera con ella. */
const SCREENSHOT_MODE = Boolean(process.env.CMS_SCREENSHOT)

function createWindow() {
  // CMS_WINDOW=1920x1080 fija el tamaño inicial (útil para revisar el diseño a otros anchos).
  const [envWidth, envHeight] = (process.env.CMS_WINDOW ?? '').split('x').map(Number)
  win = new BrowserWindow({
    title: 'CMS MangaMukai',
    width: envWidth || 1440,
    height: envHeight || 1000,
    minWidth: 1200,
    minHeight: 760,
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    show: false,
    skipTaskbar: SCREENSHOT_MODE,
    // Sin marco clásico: la TopBar del renderer hace de barra de título (región arrastrable).
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: TITLE_BAR_COLOR,
      symbolColor: '#ffffff',
      height: TITLE_BAR_HEIGHT,
    },
    webPreferences: {
      preload: path.join(MAIN_DIR, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: !SCREENSHOT_MODE,
    },
  })

  if (!SCREENSHOT_MODE) win.once('ready-to-show', () => win?.show())

  // Los enlaces externos se abren en el navegador del sistema, nunca dentro de la app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })

  // CMS_ROUTE=/mangas/123 abre la app directamente en esa ruta (útil para verificar pantallas).
  const hash = process.env.CMS_ROUTE ? `#${process.env.CMS_ROUTE}` : ''
  if (DEV_SERVER_URL) {
    void win.loadURL(DEV_SERVER_URL + hash)
  } else {
    void win.loadFile(path.join(RENDERER_DIST, 'index.html'), { hash: process.env.CMS_ROUTE })
  }

  // Utilidad de verificación: CMS_SCREENSHOT=ruta.png captura la ventana al cargar y sale.
  const screenshotPath = process.env.CMS_SCREENSHOT
  if (screenshotPath) {
    win.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        // CMS_EVAL=<expresión JS> evalúa algo en la página antes de capturar y lo imprime (depuración).
        if (process.env.CMS_EVAL) {
          const value = await win?.webContents.executeJavaScript(process.env.CMS_EVAL).catch((e: unknown) => String(e))
          console.log('[CMS_EVAL]', JSON.stringify(value))
          // La ventana oculta no vuelve a pintar tras el primer frame: se muestra invisible
          // (opacidad 0, sin foco ni barra de tareas) para que la captura refleje lo que cambió CMS_EVAL.
          win?.setOpacity(0)
          win?.showInactive()
          await new Promise((resolve) => setTimeout(resolve, 600))
        }
        const image = await win?.webContents.capturePage()
        if (image) await writeFile(screenshotPath, image.toPNG())
        app.quit()
      }, Number(process.env.CMS_SCREENSHOT_DELAY ?? 4000))
    })
  }
}

/**
 * Audio del sistema para el visualizador: cuando el renderer pide getDisplayMedia,
 * entregamos la pantalla principal con el audio en modo loopback (Windows) sin diálogo.
 */
function registerSystemAudioHandler() {
  session.defaultSession.setDisplayMediaRequestHandler(
    (_request, callback) => {
      desktopCapturer
        .getSources({ types: ['screen'] })
        .then((sources) => {
          const [screen] = sources
          if (!screen) return callback({})
          callback({ video: screen, audio: 'loopback' })
        })
        .catch(() => callback({}))
    },
    { useSystemPicker: false },
  )
}

ipcMain.handle('now-playing', () => mediaBridge.nowPlaying())
ipcMain.handle('weather-lima', () => getLimaWeather())
ipcMain.handle('media-control', (_event, action: unknown) =>
  isMediaAction(action) ? mediaBridge.control(action) : Promise.resolve(false),
)

// El visualizador arranca solo: el AudioContext no debe esperar un gesto del usuario.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')

nativeTheme.themeSource = 'dark'

app.whenReady().then(() => {
  registerSystemAudioHandler()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  win = null
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => mediaBridge.stop())
