import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process'

export interface NowPlaying {
  title: string
  artist: string
  album: string
  status: 'Playing' | 'Paused' | 'Stopped' | 'Closed' | 'Opened' | 'Changing'
  /** null cuando la app que reproduce no expone el modo aleatorio. */
  shuffle: boolean | null
}

export type MediaAction = 'playpause' | 'next' | 'prev' | 'mute' | 'shuffle'

const ACTIONS: MediaAction[] = ['playpause', 'next', 'prev', 'mute', 'shuffle']

export function isMediaAction(value: unknown): value is MediaAction {
  return typeof value === 'string' && (ACTIONS as string[]).includes(value)
}

/**
 * Trabajador PowerShell persistente que habla con las Global System Media Transport Controls de Windows
 * (qué está sonando, aleatorio) y envía teclas multimedia (play/pausa, siguiente, anterior, silencio),
 * que cualquier reproductor respeta. Lee comandos por stdin y responde una línea JSON por comando.
 * PowerShell 5.1 no puede esperar IAsyncOperation directamente; se convierte a Task con AsTask.
 */
const WORKER_SCRIPT = [
  '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
  '[Console]::InputEncoding = [System.Text.Encoding]::UTF8',
  'Add-Type -AssemblyName System.Runtime.WindowsRuntime',
  `Add-Type -Namespace Win -Name Keys -MemberDefinition '[DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);'`,
  '$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]',
  "$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]",
  'function Await($t, $rt) { $m = $asTaskGeneric.MakeGenericMethod($rt); $nt = $m.Invoke($null, @($t)); $nt.Wait(-1) | Out-Null; $nt.Result }',
  'function Key($vk) { [Win.Keys]::keybd_event($vk, 0, 0, [UIntPtr]::Zero); [Win.Keys]::keybd_event($vk, 0, 2, [UIntPtr]::Zero) }',
  '$mgr = Await ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])',
  'function Now {',
  '  $s = $mgr.GetCurrentSession()',
  "  if (-not $s) { return 'null' }",
  '  $p = Await ($s.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])',
  '  $i = $s.GetPlaybackInfo()',
  '  @{ title = $p.Title; artist = $p.Artist; album = $p.AlbumTitle; status = [string]$i.PlaybackStatus; shuffle = $i.IsShuffleActive } | ConvertTo-Json -Compress',
  '}',
  'function Shuffle {',
  '  $s = $mgr.GetCurrentSession()',
  "  if (-not $s) { return 'null' }",
  '  $cur = $s.GetPlaybackInfo().IsShuffleActive',
  '  $null = Await ($s.TryChangeShuffleActiveAsync(-not [bool]$cur)) ([bool])',
  "  'ok'",
  '}',
  "'ready'",
  'while ($true) {',
  '  $line = [Console]::In.ReadLine()',
  '  if ($null -eq $line) { break }',
  '  try {',
  '    switch ($line.Trim()) {',
  "      'now' { Now }",
  "      'playpause' { Key 0xB3; 'ok' }",
  "      'next' { Key 0xB0; 'ok' }",
  "      'prev' { Key 0xB1; 'ok' }",
  "      'mute' { Key 0xAD; 'ok' }",
  "      'shuffle' { Shuffle }",
  "      default { 'unknown' }",
  '    }',
  "  } catch { 'null' }",
  '}',
].join('\n')

const RESPONSE_TIMEOUT_MS = 5000

interface Pending {
  resolve: (line: string | null) => void
  timer: NodeJS.Timeout
}

class MediaBridge {
  private proc: ChildProcessWithoutNullStreams | null = null
  private buffer = ''
  private pending: Pending[] = []
  private ready = false

  private start() {
    if (this.proc) return
    const encoded = Buffer.from(WORKER_SCRIPT, 'utf16le').toString('base64')
    const proc = spawn(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded],
      { windowsHide: true },
    )
    proc.stdout.setEncoding('utf8')
    proc.stdout.on('data', (chunk: string) => this.onData(chunk))
    proc.on('exit', () => {
      this.proc = null
      this.ready = false
      this.pending.splice(0).forEach((p) => {
        clearTimeout(p.timer)
        p.resolve(null)
      })
    })
    this.proc = proc
  }

  private onData(chunk: string) {
    this.buffer += chunk
    let index = this.buffer.indexOf('\n')
    while (index >= 0) {
      const line = this.buffer.slice(0, index).trim()
      this.buffer = this.buffer.slice(index + 1)
      if (line === 'ready' && !this.ready) {
        this.ready = true
      } else if (line) {
        const next = this.pending.shift()
        if (next) {
          clearTimeout(next.timer)
          next.resolve(line)
        }
      }
      index = this.buffer.indexOf('\n')
    }
  }

  private send(command: string): Promise<string | null> {
    if (process.platform !== 'win32') return Promise.resolve(null)
    this.start()
    const proc = this.proc
    if (!proc) return Promise.resolve(null)
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        // El trabajador se quedó colgado: se descarta y se reiniciará en el siguiente comando.
        this.pending = this.pending.filter((p) => p.timer !== timer)
        resolve(null)
        proc.kill()
      }, RESPONSE_TIMEOUT_MS)
      this.pending.push({ resolve, timer })
      proc.stdin.write(`${command}\n`)
    })
  }

  async nowPlaying(): Promise<NowPlaying | null> {
    const line = await this.send('now')
    if (!line || line === 'null') return null
    try {
      const parsed = JSON.parse(line) as Partial<NowPlaying>
      if (!parsed.title) return null
      return {
        title: parsed.title,
        artist: parsed.artist ?? '',
        album: parsed.album ?? '',
        status: parsed.status ?? 'Stopped',
        shuffle: typeof parsed.shuffle === 'boolean' ? parsed.shuffle : null,
      }
    } catch {
      return null
    }
  }

  async control(action: MediaAction): Promise<boolean> {
    const line = await this.send(action)
    return line === 'ok'
  }

  stop() {
    this.proc?.kill()
    this.proc = null
  }
}

export const mediaBridge = new MediaBridge()
