import { useCallback, useEffect, useRef, useState } from 'react'

const POLL_MS = 2000
const RETRY_MS = 8000

/** Restricciones del método clásico de Electron: captura de escritorio (con loopback de audio) sin gesto del usuario. */
const DESKTOP_CONSTRAINTS = {
  audio: { mandatory: { chromeMediaSource: 'desktop' } },
  video: { mandatory: { chromeMediaSource: 'desktop' } },
} as unknown as MediaStreamConstraints

async function captureSystemAudio(): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia(DESKTOP_CONSTRAINTS)
  } catch {
    // Alternativa: el proceso principal responde a getDisplayMedia con la pantalla + audio loopback.
    return navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    })
  }
}

/**
 * Visualizador siempre conectado al audio del equipo (se engancha solo al montar) y
 * control de la reproducción del sistema a través del puente de Electron (window.cms).
 */
export function useSystemAudio() {
  const ctxRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [connected, setConnected] = useState(false)
  const [nowPlaying, setNowPlaying] = useState<NowPlaying | null>(null)
  /** Silencio del sistema: se alterna con la tecla multimedia; no hay lectura del estado real. */
  const [muted, setMuted] = useState(false)

  // Captura del audio del sistema: al montar, con reintentos si falla o si el sistema corta la pista.
  useEffect(() => {
    let cancelled = false
    let retry: number | undefined

    const teardown = () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setConnected(false)
    }

    const connect = async () => {
      try {
        const stream = await captureSystemAudio()
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        stream.getVideoTracks().forEach((t) => t.stop())
        const [audioTrack] = stream.getAudioTracks()
        if (!audioTrack) throw new Error('sin pista de audio')

        const ctx = ctxRef.current ?? new AudioContext()
        ctxRef.current = ctx
        if (ctx.state === 'suspended') await ctx.resume()
        const node = ctx.createAnalyser()
        node.fftSize = 128
        node.smoothingTimeConstant = 0.8
        ctx.createMediaStreamSource(stream).connect(node) // sin salida: evita el eco

        streamRef.current = stream
        setAnalyser(node)
        setConnected(true)
        audioTrack.addEventListener('ended', () => {
          teardown()
          if (!cancelled) retry = window.setTimeout(connect, RETRY_MS)
        })
      } catch {
        if (!cancelled) retry = window.setTimeout(connect, RETRY_MS)
      }
    }

    void connect()
    return () => {
      cancelled = true
      window.clearTimeout(retry)
      teardown()
      void ctxRef.current?.close()
      ctxRef.current = null
    }
  }, [])

  // Qué está sonando: sondeo continuo para que la cortina y el botón de play estén al día al instante.
  const refresh = useCallback(async () => {
    const bridge = window.cms
    if (!bridge) return
    const value = await bridge.nowPlaying()
    setNowPlaying(value)
  }, [])

  useEffect(() => {
    // La primera lectura se hace en el siguiente tick (no de forma síncrona dentro del efecto).
    const first = window.setTimeout(() => void refresh(), 0)
    const timer = window.setInterval(() => void refresh(), POLL_MS)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [refresh])

  const control = useCallback(
    async (action: MediaAction) => {
      const bridge = window.cms
      if (!bridge) return
      if (action === 'mute') setMuted((m) => !m)
      await bridge.mediaControl(action)
      // El reproductor tarda un instante en reflejar el cambio.
      window.setTimeout(() => void refresh(), 400)
    },
    [refresh],
  )

  return {
    analyser,
    connected,
    nowPlaying,
    playing: nowPlaying?.status === 'Playing',
    shuffle: nowPlaying?.shuffle ?? null,
    muted,
    control,
  }
}
