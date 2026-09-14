import { useEffect, useRef, useState } from 'react'

interface MarqueeTextProps {
  text: string
  className?: string
  /** Píxeles por segundo del desplazamiento. */
  speed?: number
}

/** Hueco entre una copia del texto y la siguiente. */
const GAP = 32

/**
 * Muestra el texto tal cual si cabe; si desborda, lo desplaza en bucle (carrusel infinito).
 * Cada copia lleva el hueco como padding, así -50% del ancho total equivale exactamente a una copia + hueco.
 */
export function MarqueeText({ text, className, speed = 40 }: MarqueeTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null)
  const measureRef = useRef<HTMLSpanElement | null>(null)
  const [widths, setWidths] = useState({ text: 0, container: 0 })

  useEffect(() => {
    const container = containerRef.current
    const measure = measureRef.current
    if (!container || !measure) return
    // ResizeObserver emite una primera medición al observar, así que no hace falta medir a mano.
    const observer = new ResizeObserver(() => {
      setWidths({ text: measure.scrollWidth, container: container.clientWidth })
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [text])

  const overflowing = widths.text - widths.container > 1
  const duration = (widths.text + GAP) / speed

  return (
    <span
      ref={containerRef}
      className={['relative block min-w-0 overflow-hidden whitespace-nowrap', className].join(' ')}
      title={overflowing ? text : undefined}
    >
      {/* Copia invisible para medir el ancho real del texto sin afectar al layout */}
      <span ref={measureRef} aria-hidden className="invisible absolute top-0 left-0 whitespace-nowrap">
        {text}
      </span>
      {overflowing ? (
        <span
          className="inline-flex w-max [animation:marquee_linear_infinite]"
          style={{ animationDuration: `${duration}s` }}
          aria-label={text}
        >
          <span style={{ paddingRight: GAP }}>{text}</span>
          <span aria-hidden style={{ paddingRight: GAP }}>
            {text}
          </span>
        </span>
      ) : (
        text
      )}
    </span>
  )
}
