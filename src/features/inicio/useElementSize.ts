import { useLayoutEffect, useRef, useState } from 'react'

type Size = { width: number; height: number }

/**
 * Tamaño en píxeles del elemento observado. Los gráficos se dibujan 1:1 sobre ese tamaño
 * para que ni los textos ni los trazos se estiren cuando la tarjeta es más ancha o más alta.
 * Se mide al montar (sin esperar al primer aviso del observador) y luego se sigue cada cambio.
 */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const apply = (width: number, height: number) => {
      const next = { width: Math.round(width), height: Math.round(height) }
      setSize((current) => (current.width === next.width && current.height === next.height ? current : next))
    }
    const rect = element.getBoundingClientRect()
    apply(rect.width, rect.height)
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      if (box) apply(box.width, box.height)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, size] as const
}
