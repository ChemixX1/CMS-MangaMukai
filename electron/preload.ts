import { contextBridge, ipcRenderer } from 'electron'

/** API mínima expuesta al renderer (window.cms). */
contextBridge.exposeInMainWorld('cms', {
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
  },
  /** Sesión multimedia activa del sistema (qué está sonando) o null. */
  nowPlaying: () => ipcRenderer.invoke('now-playing'),
  /** Controla la reproducción del equipo: play/pausa, siguiente, anterior, silencio, aleatorio. */
  mediaControl: (action: string) => ipcRenderer.invoke('media-control', action),
  /** Pronóstico de Lima desde MET Norway, con caché en el proceso principal. */
  limaWeather: () => ipcRenderer.invoke('weather-lima'),
})
