import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPopular, type SeriesViews } from '@/services/mangaApi'

interface WebActivity {
  /** Series más vistas de ambos públicos, de mayor a menor. */
  popular: SeriesViews[]
}

interface State {
  data: WebActivity | null
  error: string | null
  loading: boolean
}

const ROWS = 5
const REFRESH_MS = 5 * 60 * 1000

/**
 * Datos reales de mangamukai.com para la tarjeta de Inicio: combina los endpoints
 * de populares de mujer y hombre. Se renueva al volver a la ventana si pasaron
 * más de cinco minutos desde la última consulta.
 */
export function useWebActivity() {
  const [state, setState] = useState<State>({ data: null, error: null, loading: true })
  const [reload, setReload] = useState(0)
  const fetchedAt = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    Promise.all([fetchPopular('women', signal), fetchPopular('men', signal)])
      .then(([popularWomen, popularMen]) => {
        const seen = new Set<number>()
        const popular = [...popularWomen, ...popularMen]
          .filter((series) => series.views > 0 && !seen.has(series.id) && seen.add(series.id))
          .sort((a, b) => b.views - a.views)
          .slice(0, ROWS)
        fetchedAt.current = Date.now()
        setState({ data: { popular }, error: null, loading: false })
      })
      .catch(() => {
        // Se conserva la última respuesta buena; el error solo se muestra si no hay datos.
        if (!signal.aborted) setState((current) => ({ ...current, error: 'No se pudo consultar mangamukai.com', loading: false }))
      })
    return () => controller.abort()
  }, [reload])

  const refresh = useCallback(() => {
    setState((current) => ({ ...current, error: null, loading: true }))
    setReload((value) => value + 1)
  }, [])

  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden && Date.now() - fetchedAt.current > REFRESH_MS) refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onVisible)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onVisible)
    }
  }, [refresh])

  return { ...state, refresh }
}
