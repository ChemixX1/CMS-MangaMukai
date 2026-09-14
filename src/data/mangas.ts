export type MangaType = 'manga' | 'manhwa' | 'manhua' | 'comic'
export type MangaColor = 'color' | 'bn'
export type MangaStatus = 'ongoing' | 'paused' | 'progress' | 'completed'
export type MangaAudience = 'mujer' | 'hombre' | 'unknown'

export interface Manga {
  id: number
  title: string
  cover: string
  type: MangaType
  /** El catálogo no distingue color/B&N todavía; por defecto 'color'. */
  color: MangaColor
  /** El catálogo no marca populares; por defecto false. */
  hot: boolean
  /** Número del último capítulo conocido (aprox. total de capítulos). */
  chapters: number
  /** Vistas; null cuando la API no las expone. */
  views: number | null
  status: MangaStatus
  audience: MangaAudience
  isFree: boolean
  genres: string[]
  description: string
  /** ISO 8601 */
  publishedAt: string
  updatedAt: string
}

export const MANGA_TYPE_LABEL: Record<MangaType, string> = {
  manga: 'Manga',
  manhwa: 'Manhwa',
  manhua: 'Manhua',
  comic: 'Comic',
}

export const MANGA_STATUS_LABEL: Record<MangaStatus, string> = {
  ongoing: 'Ongoing',
  paused: 'Paused',
  progress: 'Progress',
  completed: 'Completed',
}

/** Formatea vistas al estilo del diseño: 128 k, 1.2 M */
export function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1).replace(/\.0$/, '')} M`
  if (views >= 1_000) return `${Math.round(views / 1_000)} k`
  return String(views)
}
