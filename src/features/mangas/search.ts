import { MANGA_TYPE_LABEL, type Manga } from '@/data/mangas'

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

/** Meses abreviados y variantes habituales ("set" para septiembre). */
const MONTH_ALIASES: Record<string, number> = { sep: 9, set: 9, setiembre: 9 }

interface DateQuery {
  kind: 'date'
  year?: number
  month?: number
  day?: number
}

interface TextQuery {
  kind: 'text'
  text: string
}

export type SearchQuery = DateQuery | TextQuery | { kind: 'empty' }

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function monthFromWord(word: string): number | undefined {
  if (MONTH_ALIASES[word]) return MONTH_ALIASES[word]
  const index = MONTHS.findIndex((m) => m === word || (word.length >= 3 && m.startsWith(word)))
  return index >= 0 ? index + 1 : undefined
}

/**
 * Interpreta lo escrito en el buscador. Reconoce fechas en varios formatos
 * (18/02/2025, 02/2025, 2025, "enero", "enero 2025", "enero de 2025"); el resto es texto.
 */
export function parseSearch(raw: string): SearchQuery {
  const q = normalize(raw)
  if (!q) return { kind: 'empty' }

  let m = q.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  if (m) return { kind: 'date', day: Number(m[1]), month: Number(m[2]), year: Number(m[3]) }

  m = q.match(/^(\d{1,2})[/\-.](\d{4})$/)
  if (m) return { kind: 'date', month: Number(m[1]), year: Number(m[2]) }

  m = q.match(/^(\d{4})$/)
  if (m) return { kind: 'date', year: Number(m[1]) }

  m = q.match(/^([a-z]+)(?:\s+(?:de\s+)?(\d{4}))?$/)
  if (m) {
    const month = monthFromWord(m[1])
    if (month) return { kind: 'date', month, year: m[2] ? Number(m[2]) : undefined }
  }

  return { kind: 'text', text: q }
}

export function matchesSearch(manga: Manga, query: SearchQuery): boolean {
  if (query.kind === 'empty') return true

  if (query.kind === 'date') {
    // publishedAt es ISO local: YYYY-MM-DDTHH:mm:ss
    const [y, mo, d] = manga.publishedAt.slice(0, 10).split('-').map(Number)
    if (query.year !== undefined && y !== query.year) return false
    if (query.month !== undefined && mo !== query.month) return false
    if (query.day !== undefined && d !== query.day) return false
    return true
  }

  const haystack = normalize(`${manga.title} ${MANGA_TYPE_LABEL[manga.type]}`)
  return haystack.includes(query.text)
}
