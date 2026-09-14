/** Datos de diseño pendientes de conectar a estadísticas; el clima y los datos relevantes usan servicios reales. */

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const
const monthShort = new Intl.DateTimeFormat('es-PE', { month: 'short' })

/** Etiquetas de los últimos `count` meses hasta el actual («Abr», «May», …, «Set»). */
export function lastMonths(count: number): string[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (count - 1 - index))
    const label = monthShort.format(date).replace('.', '')
    return label.charAt(0).toUpperCase() + label.slice(1)
  })
}

/** Tramos de medio día: hasta las 12 h y hasta las 24 h (así se muestran en el tooltip: «…/12H»). */
const HALF_DAYS = ['12H', '24H']
const FORTNIGHTS = ['1.ª quincena', '2.ª quincena']

/**
 * Registros en la web por tramos: en la semana, dos intervalos por día (hasta 12H y hasta 24H);
 * en la vista mensual, dos quincenas por mes de los últimos seis meses.
 * `groups` da las etiquetas del eje y `slots` el nombre de cada tramo dentro del grupo;
 * `previous` solo alimenta la variación frente al período anterior.
 */
export const DEMO_REGISTRATIONS = {
  week: {
    groups: WEEKDAYS as readonly string[],
    slots: HALF_DAYS,
    current: [52, 88, 74, 61, 95, 132, 58, 97, 121, 84, 92, 168, 143, 126],
    previous: [41, 70, 58, 49, 77, 101, 47, 79, 96, 66, 71, 129, 112, 98],
    max: 200,
  },
  month: {
    groups: lastMonths(6),
    slots: FORTNIGHTS,
    current: [880, 951, 1024, 1093, 1141, 1221, 1300, 1376, 1449, 1522, 1580, 1664],
    previous: [710, 780, 842, 886, 938, 1034, 1061, 1118, 1184, 1238, 1263, 1357],
    max: 2000,
  },
} as const

export type RegistrationPeriod = keyof typeof DEMO_REGISTRATIONS

/** Media móvil centrada de `window` tramos (en los extremos usa los vecinos disponibles). */
export function movingAverage(values: readonly number[], window = 3): number[] {
  const half = Math.floor(window / 2)
  return values.map((_, index) => {
    const slice = values.slice(Math.max(0, index - half), Math.min(values.length, index + half + 1))
    return slice.reduce((sum, value) => sum + value, 0) / slice.length
  })
}

export const DEMO_CATALOG = [
  { label: 'Manga', count: 642, color: '#c77be3' },
  { label: 'Manhwa', count: 486, color: '#a353bd' },
  { label: 'Manhua', count: 276, color: '#713981' },
] as const

/** Capítulos publicados en los últimos seis meses; el último valor es el mes en curso. */
const MONTHLY_CHAPTERS = [284, 312, 268, 341, 358, 303]

export const DEMO_PUBLICATIONS = lastMonths(MONTHLY_CHAPTERS.length).map((label, index) => ({ label, count: MONTHLY_CHAPTERS[index]! }))

/** Tope del eje de publicaciones (deja aire sobre la columna más alta para su cifra). */
export const PUBLICATIONS_SCALE = 440

/** Visitantes simultáneos por tramo: semana en curso (dos intervalos por día) o quincenas de los últimos seis meses. */
export const DEMO_TRAFFIC = {
  week: { groups: WEEKDAYS as readonly string[], slots: HALF_DAYS, values: [64, 41, 86, 74, 49, 123, 98, 77, 151, 126, 104, 162, 138, 155], max: 180 },
  month: { groups: lastMonths(6), slots: FORTNIGHTS, values: [72, 81, 78, 94, 88, 103, 97, 118, 109, 127, 121, 139], max: 180 },
} as const

/** Cantidades del mes por canal de monetización (flujo de «Series más vistas»): usuarios suscritos, recargas y ventas. */
export const DEMO_MONETIZATION = [
  { label: 'Suscripciones', count: 1284, unit: 'usuarios' },
  { label: 'Monedas', count: 3560, unit: 'recargas' },
  { label: 'Tienda', count: 412, unit: 'vendidos' },
] as const

export const numberFormat = new Intl.NumberFormat('es-PE')

const longDate = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })
const longMonth = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' })
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** «Lunes 14 de setiembre»: día `offset` (0 = lunes) de la semana en curso. */
export function weekDayLabel(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset)
  return capitalize(longDate.format(date).replace(',', ''))
}

/** «Julio del 2026»: mes `index` de los últimos `count` (el último es el actual). */
export function monthLabel(index: number, count: number) {
  const date = new Date()
  date.setDate(1)
  date.setMonth(date.getMonth() - (count - 1 - index))
  return capitalize(longMonth.format(date).replace(' de ', ' del '))
}
