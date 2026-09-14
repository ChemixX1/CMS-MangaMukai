/** Datos de diseño pendientes de conectar a estadísticas; el clima usa su propio servicio real. */
export const DEMO_READING = {
  week: {
    labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    current: [11200, 14800, 18400, 16200, 21900, 20700, 25200],
    previous: [8400, 12600, 10900, 14300, 16800, 15900, 18500],
    max: 30000,
  },
  month: {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
    current: [82400, 96800, 110200, 128400],
    previous: [68200, 78600, 94200, 107400],
    max: 150000,
  },
} as const

export type ReadingPeriod = keyof typeof DEMO_READING

export const DEMO_CATALOG = [
  { label: 'Manga', count: 642, color: '#c77be3' },
  { label: 'Manhwa', count: 486, color: '#a353bd' },
  { label: 'Manhua', count: 276, color: '#713981' },
] as const

export const DEMO_PUBLICATIONS = [
  { label: 'Sem 1', count: 76, target: 100 },
  { label: 'Sem 2', count: 84, target: 100 },
  { label: 'Sem 3', count: 52, target: 100 },
  { label: 'Sem 4', count: 91, target: 100 },
] as const

export const DEMO_ACTIVITY = [
  { title: 'Nuevo capítulo publicado', detail: 'Capítulo 128 · Manhwa', time: 'Hace 5 min', icon: 'fa6-solid:book-open', color: 'violet' },
  { title: 'Una nueva historia', detail: 'Serie añadida al catálogo', time: 'Hace 18 min', icon: 'fa6-solid:book', color: 'purple' },
  { title: 'Suscripción activada', detail: 'Nuevo miembro de Mukai', time: 'Hace 32 min', icon: 'fa6-solid:award', color: 'amber' },
  { title: 'Catálogo actualizado', detail: 'Información de serie editada', time: 'Hace 1 h', icon: 'fa6-solid:pen-to-square', color: 'blue' },
] as const

export const numberFormat = new Intl.NumberFormat('es-PE')

export function formatThousands(value: number) {
  return `${new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 }).format(value / 1000)} mil`
}
