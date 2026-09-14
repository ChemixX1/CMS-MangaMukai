import { useEffect, useState, type RefObject } from 'react'

interface GridOptions {
  /** Ancho mínimo de cada columna (el mismo minmax() de la grilla). */
  minWidth: number
  gap: number
  fallback?: number
}

/** Número de columnas que caben en el contenedor, igual que el auto-fill de CSS. */
export function useGridColumns(ref: RefObject<HTMLElement | null>, { minWidth, gap, fallback = 5 }: GridOptions) {
  const [columns, setColumns] = useState(fallback)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      setColumns(Math.max(1, Math.floor((width + gap) / (minWidth + gap))))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, minWidth, gap])

  return columns
}
