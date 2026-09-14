import { useLayoutEffect, useRef, useState } from 'react'

/**
 * Tamaño en píxeles del elemento observado. Los gráficos se dibujan 1:1 sobre ese tamaño
 * para que ni los textos ni los trazos se estiren cuando la tarjeta es más ancha o más alta.
 */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect
      if (!rect) return
      const next = { width: Math.round(rect.width), height: Math.round(rect.height) }
      setSize((current) => (current.width === next.width && current.height === next.height ? current : next))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, size] as const
}
