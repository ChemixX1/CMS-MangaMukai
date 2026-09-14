import type { Manga, MangaAudience, MangaStatus, MangaType } from '@/data/mangas'

/** Base de la API REST de WordPress (namespace mangamukai/v1). */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://mangamukai.com/wp-json/mangamukai/v1'

/** Ítem tal como lo devuelve GET /catalog. */
export interface CatalogItem {
  id: number
  titulo: string
  portada: string
  fecha: string
  published_at: string
  updated_at: string
  latest_update_at: string
  tipo: string
  genres: string[]
  genero: string
  descripcion: string
  esGratis: boolean
  firstChapterId: number | null
  capitulosRecientes: { id: number; numero: string; esGratis: boolean; fecha: string }[]
  status: string
}

interface CatalogResponse {
  success: boolean
  total: number
  mangas: CatalogItem[]
}

export interface Catalog {
  total: number
  mangas: Manga[]
}

export class ApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new ApiError(`Error ${res.status} al consultar ${path}`, res.status)
  return (await res.json()) as T
}

const TYPE_MAP: Record<string, MangaType> = {
  manga: 'manga',
  manhwa: 'manhwa',
  manhua: 'manhua',
  comic: 'comic',
}

const STATUS_MAP: Record<string, MangaStatus> = {
  ongoing: 'ongoing',
  'en emision': 'ongoing',
  'en emisión': 'ongoing',
  paused: 'paused',
  pausado: 'paused',
  progress: 'progress',
  'en progreso': 'progress',
  completed: 'completed',
  finalizado: 'completed',
  completado: 'completed',
}

function toIso(date: string): string {
  // La API devuelve "YYYY-MM-DD HH:mm:ss" (hora del servidor); lo dejamos como fecha local ISO.
  return date ? date.replace(' ', 'T') : ''
}

/** La web antepone el título a la descripción; aquí se deja solo la descripción. */
export function cleanDescription(description: string, title: string): string {
  const text = (description ?? '').replace(/\r\n/g, '\n').trim()
  const t = title.trim().toLowerCase()
  if (t && text.toLowerCase().startsWith(t)) {
    return text
      .slice(t.length)
      .replace(/^[\s:.\-–—]+/, '')
      .trim()
  }
  return text
}

function toAudience(genero: string): MangaAudience {
  const g = genero.toLowerCase()
  if (g === 'mujer') return 'mujer'
  if (g === 'hombre') return 'hombre'
  return 'unknown'
}

/** Último número de capítulo conocido a partir de los capítulos recientes. */
function latestChapter(items: CatalogItem['capitulosRecientes']): number {
  return items.reduce((max, ch) => {
    const n = Number.parseFloat(ch.numero)
    return Number.isFinite(n) && n > max ? n : max
  }, 0)
}

export function mapCatalogItem(item: CatalogItem): Manga {
  return {
    id: item.id,
    title: item.titulo,
    cover: item.portada,
    type: TYPE_MAP[item.tipo.toLowerCase()] ?? 'manga',
    color: 'color',
    hot: false,
    chapters: latestChapter(item.capitulosRecientes ?? []),
    views: null,
    status: STATUS_MAP[item.status.toLowerCase()] ?? 'ongoing',
    audience: toAudience(item.genero ?? ''),
    isFree: Boolean(item.esGratis),
    genres: item.genres ?? [],
    description: cleanDescription(item.descripcion, item.titulo),
    publishedAt: toIso(item.published_at || item.fecha),
    updatedAt: toIso(item.latest_update_at || item.updated_at || item.fecha),
  }
}

interface FetchCatalogOptions {
  /** Máximo de series a devolver (el endpoint devuelve el catálogo completo). */
  limit?: number
  /** Salta la caché de 15 min del servidor. */
  refresh?: boolean
  signal?: AbortSignal
}

export async function fetchCatalog({ limit, refresh, signal }: FetchCatalogOptions = {}): Promise<Catalog> {
  const data = await getJson<CatalogResponse>(`/catalog${refresh ? '?refresh=1' : ''}`, signal)
  if (!data.success) throw new ApiError('La API devolvió success=false en /catalog')
  const items = limit ? data.mangas.slice(0, limit) : data.mangas
  return { total: data.total, mangas: items.map(mapCatalogItem) }
}

// ---------- Ficha de una serie ----------

/** Respuesta de GET /manga/{id}. */
interface MangaResponse {
  success: boolean
  id: number
  titulo: string
  titulo_original: string
  portada: string
  fecha: string
  /** dd/mm/yyyy */
  fecha_manga: string
  studio: string
  platform: string
  published_at: string
  tipo: string
  genres: string[]
  descripcion: string
  status: string
}

export interface MangaDetail extends Manga {
  originalTitle: string
  studio: string
  platform: string
  /** Fecha de publicación tal como la muestra la web (dd/mm/yyyy). */
  publishedLabel: string
}

/** Respuesta de GET /series/{id}/chapters. */
interface ChaptersResponse {
  success: boolean
  chapters: {
    id: number
    chapter_number: number
    title: string
    created_at: string
    is_paid: boolean
    price_coins: number
    free_at: string | null
    cover_url: string
  }[]
}

export interface Chapter {
  id: number
  number: number
  title: string
  createdAt: string
  isPaid: boolean
  priceCoins: number
  freeAt: string | null
  cover: string
}

export async function fetchManga(id: number, signal?: AbortSignal): Promise<MangaDetail> {
  const d = await getJson<MangaResponse>(`/manga/${id}`, signal)
  if (!d.success) throw new ApiError(`La API devolvió success=false en /manga/${id}`)
  return {
    id: d.id,
    title: d.titulo,
    cover: d.portada,
    type: TYPE_MAP[d.tipo.toLowerCase()] ?? 'manga',
    color: 'color',
    hot: false,
    chapters: 0,
    views: null,
    status: STATUS_MAP[d.status.toLowerCase()] ?? 'ongoing',
    audience: toAudience(d.genres.find((g) => /^(mujer|hombre)$/i.test(g)) ?? ''),
    isFree: true,
    genres: d.genres ?? [],
    description: cleanDescription(d.descripcion, d.titulo),
    publishedAt: toIso(d.published_at || d.fecha),
    updatedAt: toIso(d.fecha),
    originalTitle: d.titulo_original ?? '',
    studio: d.studio ?? '',
    platform: d.platform ?? '',
    publishedLabel: d.fecha_manga ?? '',
  }
}

export async function fetchChapters(seriesId: number, signal?: AbortSignal): Promise<Chapter[]> {
  const d = await getJson<ChaptersResponse>(`/series/${seriesId}/chapters`, signal)
  if (!d.success) throw new ApiError(`La API devolvió success=false en /series/${seriesId}/chapters`)
  return (d.chapters ?? [])
    .map((c) => ({
      id: c.id,
      number: c.chapter_number,
      title: c.title,
      createdAt: c.created_at,
      isPaid: Boolean(c.is_paid),
      priceCoins: c.price_coins ?? 0,
      freeAt: c.free_at,
      cover: c.cover_url,
    }))
    .sort((a, b) => a.number - b.number)
}

// ---------- Comentarios (API estándar de WordPress) ----------

/** Base de wp/v2 derivada de la base del plugin (mismo sitio). */
const WP_BASE_URL = API_BASE_URL.replace(/\/mangamukai\/v1\/?$/, '/wp/v2')

/**
 * Total de comentarios de una serie. El post type manga no es público en wp/v2, pero los
 * capítulos sí: una sola petición con todos sus IDs devuelve el total en la cabecera X-WP-Total.
 */
export async function fetchCommentCount(chapterIds: number[], signal?: AbortSignal): Promise<number> {
  if (chapterIds.length === 0) return 0
  const params = new URLSearchParams({ post: chapterIds.join(','), per_page: '1', _fields: 'id' })
  const res = await fetch(`${WP_BASE_URL}/comments?${params}`, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new ApiError(`Error ${res.status} al consultar los comentarios`, res.status)
  return Number(res.headers.get('X-WP-Total') ?? 0)
}

// ---------- Actividad de la web (Inicio) ----------

export type Audience = 'women' | 'men'

/** Serie con sus vistas acumuladas (GET /popular-women|men). */
export interface SeriesViews {
  id: number
  title: string
  cover: string
  type: MangaType
  views: number
  /** Número del último capítulo conocido o null si la API no lo trae. */
  latestChapter: string | null
}

/** Capítulo recién publicado con la serie a la que pertenece (GET /latest-women|men). */
export interface RecentChapter {
  id: number
  number: string
  seriesId: number
  seriesTitle: string
  cover: string
  type: MangaType
  /** ISO local */
  publishedAt: string
}

interface ActivityItem {
  id: number
  titulo: string
  portada: string
  tipo: string
  totalViews?: number
  capitulosRecientes?: { id: number; numero: string; fecha: string; published_at?: string }[]
}

interface ActivityResponse {
  success: boolean
  mangas: ActivityItem[]
}

/** Series más vistas de un público. El período que acepta el endpoint hoy devuelve el acumulado histórico. */
export async function fetchPopular(audience: Audience, signal?: AbortSignal): Promise<SeriesViews[]> {
  const d = await getJson<ActivityResponse>(`/popular-${audience}?period=week`, signal)
  if (!d.success) throw new ApiError(`La API devolvió success=false en /popular-${audience}`)
  return (d.mangas ?? []).map((item) => ({
    id: item.id,
    title: item.titulo,
    cover: item.portada,
    type: TYPE_MAP[item.tipo.toLowerCase()] ?? 'manga',
    views: Number(item.totalViews ?? 0),
    latestChapter: item.capitulosRecientes?.find((ch) => ch.id > 0)?.numero ?? null,
  }))
}

/** Últimos capítulos publicados de un público, del más reciente al más antiguo. */
export async function fetchLatestChapters(audience: Audience, limit: number, signal?: AbortSignal): Promise<RecentChapter[]> {
  const d = await getJson<ActivityResponse>(`/latest-${audience}?limit=${limit}`, signal)
  if (!d.success) throw new ApiError(`La API devolvió success=false en /latest-${audience}`)
  return (d.mangas ?? [])
    .flatMap((item) =>
      (item.capitulosRecientes ?? [])
        // Algunas series traen un capítulo vacío (id 0, número "-") cuando aún no publican.
        .filter((ch) => ch.id > 0)
        .map((ch) => ({
          id: ch.id,
          number: ch.numero,
          seriesId: item.id,
          seriesTitle: item.titulo,
          cover: item.portada,
          type: TYPE_MAP[item.tipo.toLowerCase()] ?? 'manga',
          publishedAt: toIso(ch.published_at || ch.fecha),
        })),
    )
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
}
