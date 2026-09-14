import { useEffect, useState } from 'react'
import type { WeatherResult } from '@/data/weather'

export function useLimaWeather() {
  const [result, setResult] = useState<WeatherResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let disposed = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let busy = false
    const update = async () => {
      if (busy || disposed) return
      busy = true
      clearTimeout(timer)
      setLoading(true)
      try {
        if (!window.cms?.limaWeather) throw new Error('Abre la app de escritorio para consultar el clima')
        const next = await window.cms.limaWeather()
        if (!disposed) setResult(next)
      } catch {
        if (!disposed) setResult({ data: null, error: 'No se pudo consultar el clima', retryAt: Date.now() + 300000 })
      } finally {
        busy = false
        if (!disposed) {
          setLoading(false)
          // El proceso principal decide cuándo renovar la API; aquí también avanza la hora local.
          timer = setTimeout(() => { if (!document.hidden) void update() }, 15 * 60 * 1000)
        }
      }
    }
    const onVisible = () => { if (!document.hidden) void update() }
    void update()
    window.addEventListener('online', onVisible)
    document.addEventListener('visibilitychange', onVisible)
    return () => { disposed = true; clearTimeout(timer); window.removeEventListener('online', onVisible); document.removeEventListener('visibilitychange', onVisible) }
  }, [reload])

  return { data: result?.data ?? null, error: result?.error ?? null, loading, refresh: () => setReload((value) => value + 1) }
}
