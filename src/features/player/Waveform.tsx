import { useEffect, useRef } from 'react'

interface WaveformProps {
  analyser: AnalyserNode | null
  /** Con `true` se dibuja el espectro en vivo; si no, una onda estática de reposo. */
  active: boolean
  bars?: number
  className?: string
}

/** Alturas (0-1) de la onda en reposo, para que el bloque no quede vacío sin audio. */
const IDLE_WAVE = [
  0.15, 0.3, 0.55, 0.4, 0.8, 0.5, 0.95, 0.6, 0.35, 0.7, 0.45, 0.9, 0.55, 0.3, 0.65, 0.85, 0.4, 0.25,
  0.6, 1, 0.5, 0.35, 0.75, 0.45, 0.9, 0.6, 0.3, 0.55, 0.8, 0.4, 0.2, 0.5, 0.7, 0.35, 0.95, 0.5,
  0.3, 0.65, 0.45, 0.85, 0.55, 0.25, 0.6, 0.4, 0.75, 0.3, 0.5, 0.2,
]

const COLOR_TOP = '#f472b6' // pink-400
const COLOR_MID = '#d946ef' // fuchsia-500

/**
 * Visualizador de barras simétricas (como en el diseño) dibujado en canvas.
 * Con un AnalyserNode activo muestra el espectro real de la pista.
 */
export function Waveform({ analyser, active, bars = 48, className }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const freq = analyser ? new Uint8Array(analyser.frequencyBinCount) : null
    const levels = new Float32Array(bars)
    let frame = 0

    // Cambiar width/height borra el lienzo, así que tras cada ajuste se vuelve a dibujar.
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.round(width * dpr))
      const h = Math.max(1, Math.round(height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        if (!(active && analyser)) draw()
      }
    }

    const draw = () => {
      const { width, height } = canvas
      ctx.clearRect(0, 0, width, height)

      if (active && analyser && freq) {
        analyser.getByteFrequencyData(freq)
        // Reparte los bins (graves a la izquierda) en `bars` columnas y las refleja para que sea simétrica.
        const half = Math.ceil(bars / 2)
        const usable = Math.floor(freq.length * 0.75) // descarta los agudos casi vacíos
        for (let i = 0; i < half; i++) {
          const start = Math.floor((i / half) * usable)
          const end = Math.max(start + 1, Math.floor(((i + 1) / half) * usable))
          let sum = 0
          for (let j = start; j < end; j++) sum += freq[j]
          const v = sum / (end - start) / 255
          levels[half - 1 - i] = v
          levels[bars - half + i] = v
        }
      } else {
        for (let i = 0; i < bars; i++) levels[i] = IDLE_WAVE[i % IDLE_WAVE.length] * 0.8
      }

      const gap = 2 * dpr
      const barW = (width - gap * (bars - 1)) / bars
      const centerY = height / 2
      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, COLOR_TOP)
      gradient.addColorStop(0.5, COLOR_MID)
      gradient.addColorStop(1, COLOR_TOP)
      ctx.fillStyle = gradient
      ctx.globalAlpha = active ? 1 : 0.75

      for (let i = 0; i < bars; i++) {
        const h = Math.max(3 * dpr, levels[i] * height)
        const x = i * (barW + gap)
        const r = barW / 2
        ctx.beginPath()
        ctx.roundRect(x, centerY - h / 2, barW, h, r)
        ctx.fill()
      }

      if (active && analyser) frame = requestAnimationFrame(draw)
    }

    resize()
    draw()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [analyser, active, bars])

  return <canvas ref={canvasRef} className={className} aria-hidden />
}
