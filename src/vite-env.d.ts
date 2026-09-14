/// <reference types="vite/client" />

interface NowPlaying {
  title: string
  artist: string
  album: string
  status: 'Playing' | 'Paused' | 'Stopped' | 'Closed' | 'Opened' | 'Changing'
  /** null cuando la app que reproduce no expone el modo aleatorio. */
  shuffle: boolean | null
}

type MediaAction = 'playpause' | 'next' | 'prev' | 'mute' | 'shuffle'

interface CmsBridge {
  platform: NodeJS.Platform
  versions: { electron: string; chrome: string }
  nowPlaying(): Promise<NowPlaying | null>
  limaWeather(): Promise<import('./data/weather').WeatherResult>
  mediaControl(action: MediaAction): Promise<boolean>
}

interface Window {
  /** Presente solo cuando la app corre dentro de Electron (ver electron/preload.ts). */
  cms?: CmsBridge
}
