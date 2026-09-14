/**
 * Empaqueta la app para Windows.
 *
 * electron-builder copia la app a `win-unpacked.tmp` y la renombra. En Windows, si algún proceso
 * (editor, vigilante de archivos, antivirus) tiene abierto un subdirectorio, el rename falla con EPERM.
 * Este script reintenta el rename, cae a copiar+borrar si sigue bloqueado y después genera el
 * instalador NSIS a partir de la carpeta ya empaquetada.
 *
 *   node scripts/build-win.mjs          → carpeta win-unpacked + Setup.exe
 *   node scripts/build-win.mjs --dir    → solo la carpeta win-unpacked (sin instalador)
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, renameSync, rmSync } from 'node:fs'
import path from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const onlyDir = process.argv.includes('--dir')
const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
const outDir = path.join('release', version)
const unpacked = path.join(outDir, 'win-unpacked')
const tmp = `${unpacked}.tmp`

function run(args) {
  const result = spawnSync('npx', ['electron-builder', ...args], { stdio: 'inherit', shell: true })
  return result.status ?? 1
}

async function moveUnpacked() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      renameSync(tmp, unpacked)
      console.log(`✔ win-unpacked renombrado (intento ${attempt})`)
      return
    } catch {
      await sleep(1500)
    }
  }
  console.log('… rename bloqueado; se mueve copiando la carpeta')
  cpSync(tmp, unpacked, { recursive: true })
  rmSync(tmp, { recursive: true, force: true })
  console.log('✔ win-unpacked creado por copia')
}

rmSync(outDir, { recursive: true, force: true })

const dirStatus = run(['--win', '--dir'])
if (dirStatus !== 0 && !existsSync(unpacked) && existsSync(tmp)) await moveUnpacked()

if (!existsSync(unpacked)) {
  console.error('✖ No se pudo generar win-unpacked')
  process.exit(1)
}

if (onlyDir) {
  console.log(`✔ App sin instalar lista en ${unpacked}`)
  process.exit(0)
}

process.exit(run(['--win', '--prepackaged', unpacked]))
