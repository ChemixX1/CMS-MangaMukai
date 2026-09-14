import { useCallback, useEffect, useState } from 'react'
import { fetchCatalog, type Catalog } from '@/services/mangaApi'

interface CatalogResult {
  /** Clave de la petición a la que corresponde el resultado. */
  key: string
  data: Catalog | null
  error: string | null
}

/** Carga el catálogo (limitado a `limit` series) y permite recargarlo saltando la caché del servidor. */
export function useCatalog(limit: number) {
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState<CatalogResult>({ key: '', data: null, error: null })
  const key = `${limit}:${reloadKey}`

  useEffect(() => {
    const controller = new AbortController()

    fetchCatalog({ limit, refresh: reloadKey > 0, signal: controller.signal })
      .then((data) => setResult({ key, data, error: null }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        const error = err instanceof Error ? err.message : 'No se pudo cargar el catálogo'
        setResult({ key, data: null, error })
      })

    return () => controller.abort()
  }, [key, limit, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  const loading = result.key !== key
  return { data: loading ? null : result.data, error: loading ? null : result.error, loading, reload }
}
