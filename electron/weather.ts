import { weatherCondition, type LimaWeather, type WeatherResult } from '../src/data/weather'

const WEATHER_URL = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-12.0464&lon=-77.0428'
const USER_AGENT = 'MangaMukaiCMS/0.0.0 (https://mangamukai.com)'
const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit' })
const localHour = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Lima', hour: '2-digit', hourCycle: 'h23' })

interface ForecastPoint { time: string; temperature: number; symbol: string }
interface CachedForecast { points: ForecastPoint[]; updatedAt: string; expires: number; modified: string | null }
let cache: CachedForecast | null = null
let pending: Promise<WeatherResult> | null = null
let retryAt = 0
let lastError: string | null = null

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' ? value as Record<string, unknown> : {}
}

export function parseForecast(payload: unknown): { points: ForecastPoint[]; updatedAt: string } {
  const properties = object(object(payload).properties)
  const series = properties.timeseries
  const updatedAt = object(properties.meta).updated_at
  if (!Array.isArray(series) || typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))) throw new Error('Pronóstico inválido')
  const points: ForecastPoint[] = series.flatMap((entry: unknown) => {
    const item = object(entry)
    const data = object(item.data)
    const temperature = object(object(data.instant).details).air_temperature
    const summary = object(data.next_1_hours ?? data.next_6_hours ?? data.next_12_hours).summary
    const symbol = object(summary).symbol_code
    if (typeof item.time !== 'string' || !Number.isFinite(Date.parse(item.time)) || typeof temperature !== 'number' || !Number.isFinite(temperature)) return []
    return [{ time: item.time, temperature, symbol: typeof symbol === 'string' ? symbol : '' }]
  }).sort((a, b) => Date.parse(a.time) - Date.parse(b.time))
  if (!points.length) throw new Error('Pronóstico vacío')
  return { points, updatedAt }
}

/** Temperatura prevista para la hora más cercana y rangos de los próximos cinco días de Lima. */
export function summarizeForecast(forecast: Pick<CachedForecast, 'points' | 'updatedAt'>, now = Date.now()): LimaWeather {
  const current = forecast.points.reduce((nearest, point) => Math.abs(Date.parse(point.time) - now) < Math.abs(Date.parse(nearest.time) - now) ? point : nearest)
  if (Math.abs(Date.parse(current.time) - now) > 3 * 60 * 60 * 1000) throw new Error('Pronóstico caducado')
  const today = localDate.format(now)
  const groups = new Map<string, ForecastPoint[]>()
  for (const point of forecast.points) {
    const date = localDate.format(new Date(point.time))
    if (date <= today) continue
    const group = groups.get(date) ?? []
    group.push(point)
    groups.set(date, group)
  }
  const days = [...groups.entries()].slice(0, 5).map(([date, points]) => {
    const noon = points.reduce((nearest, point) => Math.abs(Number(localHour.format(new Date(point.time))) - 12) < Math.abs(Number(localHour.format(new Date(nearest.time))) - 12) ? point : nearest)
    return { date, high: Math.max(...points.map((point) => point.temperature)), low: Math.min(...points.map((point) => point.temperature)), condition: weatherCondition(noon.symbol) }
  })
  if (days.length !== 5) throw new Error('Pronóstico incompleto')
  return { temperature: current.temperature, time: current.time, condition: weatherCondition(current.symbol), updatedAt: forecast.updatedAt, days }
}

function cachedResult(error: string | null): WeatherResult {
  let data: LimaWeather | null = null
  if (cache) {
    try { data = summarizeForecast(cache) } catch { /* No presentar una previsión caducada como actual. */ }
  }
  return { data, error, retryAt: Math.max(retryAt, cache?.expires ?? 0) }
}

async function refreshWeather(): Promise<WeatherResult> {
  try {
    const headers: Record<string, string> = { 'User-Agent': USER_AGENT }
    if (cache?.modified) headers['If-Modified-Since'] = cache.modified
    const response = await fetch(WEATHER_URL, { headers, signal: AbortSignal.timeout(12000) })
    if (!response.ok && response.status !== 304) {
      const retry = response.headers.get('Retry-After')
      const wait = retry && /^\d+$/.test(retry) ? Date.now() + Number(retry) * 1000 : Date.parse(retry ?? '')
      retryAt = Math.max(Number.isFinite(wait) ? wait : 0, Date.now() + (response.status === 429 ? 60 : 5) * 60 * 1000)
      throw new Error(`MET Norway: HTTP ${response.status}`)
    }
    const expires = Math.max(Date.parse(response.headers.get('Expires') ?? '') || 0, Date.now() + 15 * 60 * 1000) + Math.random() * 60000
    if (response.status === 304 && cache) cache.expires = expires
    else {
      const forecast = parseForecast(await response.json())
      summarizeForecast(forecast)
      cache = { ...forecast, expires, modified: response.headers.get('Last-Modified') }
    }
    lastError = null
    retryAt = 0
    return cachedResult(null)
  } catch {
    retryAt = Math.max(retryAt, Date.now() + 5 * 60 * 1000)
    lastError = 'No se pudo actualizar el clima'
    return cachedResult(lastError)
  }
}

/** IPC sin URL ni parámetros externos; solicitudes agrupadas y caché según MET Norway. */
export function getLimaWeather(): Promise<WeatherResult> {
  if (pending) return pending
  if (Date.now() < retryAt || (cache && Date.now() < cache.expires)) return Promise.resolve(cachedResult(lastError))
  pending = refreshWeather().finally(() => { pending = null })
  return pending
}
