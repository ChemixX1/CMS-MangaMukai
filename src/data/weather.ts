export type WeatherKind = 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm' | 'unknown'

export interface WeatherCondition {
  kind: WeatherKind
  label: string
  isNight: boolean
}

export interface LimaWeather {
  temperature: number
  condition: WeatherCondition
  time: string
  updatedAt: string
  days: { date: string; high: number; low: number; condition: WeatherCondition }[]
}

export interface WeatherResult {
  data: LimaWeather | null
  error: string | null
  retryAt: number
}

/** Los símbolos de MET Norway incorporan el período diurno/nocturno. */
export function weatherCondition(symbol: string): WeatherCondition {
  const isNight = symbol.endsWith('_night')
  if (symbol.includes('thunder')) return { kind: 'storm', label: 'Tormentas eléctricas', isNight }
  if (symbol.includes('snow') || symbol.includes('sleet')) return { kind: 'snow', label: 'Nieve o aguanieve', isNight }
  if (symbol.includes('rain')) return { kind: 'rain', label: symbol.includes('light') ? 'Lluvia ligera' : 'Lluvia', isNight }
  if (symbol.includes('fog')) return { kind: 'fog', label: 'Neblina', isNight }
  if (symbol.startsWith('partlycloudy') || symbol.startsWith('fair')) return { kind: 'partly-cloudy', label: 'Parcialmente nublado', isNight }
  if (symbol.startsWith('clearsky')) return { kind: 'clear', label: isNight ? 'Noche despejada' : 'Despejado', isNight }
  if (symbol === 'cloudy') return { kind: 'cloudy', label: 'Nublado', isNight }
  return { kind: 'unknown', label: 'Condición no disponible', isNight }
}
