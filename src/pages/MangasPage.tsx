import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import heroImg from '@/assets/hero-manga.png'
import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'
import type { Manga } from '@/data/mangas'
import { FilterBar, type MangaFilters } from '@/features/mangas/FilterBar'
import { SearchBar } from '@/features/mangas/SearchBar'
import { SortControls, type SortMode } from '@/features/mangas/SortControls'
import { matchesSearch, parseSearch } from '@/features/mangas/search'
import { MangaCard } from '@/features/mangas/MangaCard'
import { MangaCardSkeleton } from '@/features/mangas/MangaCardSkeleton'
import { Pagination } from '@/features/mangas/Pagination'
import { useCatalog } from '@/features/mangas/useCatalog'
import { useGridColumns } from '@/features/mangas/useGridColumns'

/** Filas por página; el tamaño de página es filas × columnas para que las filas queden completas. */
const ROWS_PER_PAGE = 4
/** Ancho mínimo de portada y hueco de la grilla (deben coincidir con las clases del grid). */
const CARD_MIN_WIDTH = 180
const GRID_GAP = 12
/** Durante las pruebas de conexión solo traemos las primeras 50 series. */
const CATALOG_LIMIT = 50

function applyFilters(list: Manga[], filters: MangaFilters, query: string, sort: SortMode): Manga[] {
  const search = parseSearch(query)
  const filtered = list.filter((m) => {
    if (filters.type !== 'all' && m.type !== filters.type) return false
    if (filters.color && m.color !== filters.color) return false
    if (filters.hot && !m.hot) return false
    return matchesSearch(m, search)
  })

  return filtered.sort((a, b) => {
    if (sort === 'az') return a.title.localeCompare(b.title, 'es')
    if (sort === 'za') return b.title.localeCompare(a.title, 'es')
    return b.publishedAt.localeCompare(a.publishedAt)
  })
}

export function MangasPage() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useCatalog(CATALOG_LIMIT)
  const gridRef = useRef<HTMLDivElement | null>(null)
  const columns = useGridColumns(gridRef, { minWidth: CARD_MIN_WIDTH, gap: GRID_GAP })
  const pageSize = columns * ROWS_PER_PAGE

  const [filters, setFilters] = useState<MangaFilters>({ type: 'all', color: 'color', hot: false })
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortMode>('recent')
  const [page, setPage] = useState(1)

  const mangas = data?.mangas
  const results = useMemo(
    () => applyFilters(mangas ?? [], filters, query, sort),
    [mangas, filters, query, sort],
  )
  const totalPages = Math.max(1, Math.ceil(results.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const visible = results.slice((safePage - 1) * pageSize, safePage * pageSize)

  const update = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v)
    setPage(1)
  }

  return (
    <div className="relative flex flex-1 flex-col">
      {/* Hero detrás del encabezado de la página (sube por detrás de la barra superior) */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 h-[657px] overflow-hidden">
        <img src={heroImg} alt="" className="size-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
      </div>

      <div className="relative flex flex-1 flex-col px-[29px] pt-[42px] pb-8">
        {/* Título + acción principal (centrados verticalmente entre sí) */}
        <div className="flex items-center justify-between pl-2.5">
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-5xl leading-none text-white">MANGAS</h1>
            <span className="font-numeric text-xl leading-none text-white">{data?.total ?? ''}</span>
          </div>

          <button
            type="button"
            className="flex h-16 w-56 items-center gap-3 rounded-xl bg-zinc-300 pl-6 text-base font-medium text-black transition hover:bg-white"
          >
            <AppIcon icon={ICONS.actions.plus} className="size-4" />
            Publicar Manga
          </button>
        </div>

        {/* Filtros: la barra de chips se despliega hacia la derecha al pulsar el botón */}
        <div className="mt-[30px] flex items-center gap-6 pl-2.5 pr-[5px]">
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="filtros-avanzados"
            onClick={() => setFiltersOpen((open) => !open)}
            className={[
              'flex h-11 w-52 shrink-0 items-center gap-2.5 rounded-xl border border-zinc-300 pr-4 pl-3 text-xs font-medium text-white transition',
              filtersOpen ? 'bg-white/10' : 'hover:bg-white/5',
            ].join(' ')}
          >
            <AppIcon icon={ICONS.actions.filtros} className="size-5" />
            <span className="flex-1 text-left">Filtros Avanzados</span>
            <AppIcon
              icon={ICONS.actions.chevronRight}
              className={['size-3 transition-transform duration-300', filtersOpen ? 'rotate-90' : ''].join(' ')}
            />
          </button>

          <div
            id="filtros-avanzados"
            inert={!filtersOpen}
            className={[
              'min-w-0 flex-1 transition-[clip-path,opacity,transform] duration-350 ease-out',
              filtersOpen
                ? '[clip-path:inset(0_0_0_0)] opacity-100 translate-x-0'
                : '[clip-path:inset(0_100%_0_0)] opacity-0 -translate-x-3',
            ].join(' ')}
          >
            <FilterBar value={filters} onChange={update(setFilters)} />
          </div>
        </div>

        {/* Panel de series */}
        <section className="mt-[22px] flex flex-1 flex-col rounded-2xl bg-neutral-800 pb-4">
          <div className="flex items-center justify-between px-[23px] pt-[15px]">
            <h2 className="mt-2 text-base font-medium text-white">Series Publicadas</h2>
            <div className="flex items-center gap-3">
              <SearchBar value={query} onChange={update(setQuery)} />
              <SortControls value={sort} onChange={update(setSort)} />
            </div>
          </div>

          <div className="mx-2.5 mt-[15px] h-px bg-neutral-400/25" />

          {/* Contenedor medido para calcular columnas (mismo padding que la grilla) */}
          <div ref={gridRef} className="px-[19px]">
            {loading ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-3 gap-y-6 pt-[17px]">
                {Array.from({ length: columns * 2 }, (_, i) => (
                  <MangaCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="flex flex-col items-center gap-4 py-24 text-center">
                <p className="text-sm text-zinc-300">No se pudo cargar la biblioteca.</p>
                <p className="text-xs text-zinc-500">{error}</p>
                <button
                  type="button"
                  onClick={reload}
                  className="rounded-lg border border-zinc-400 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/10"
                >
                  Reintentar
                </button>
              </div>
            ) : visible.length > 0 ? (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-3 gap-y-6 pt-[17px]">
                {visible.map((manga) => (
                  <MangaCard key={manga.id} manga={manga} onClick={(m) => navigate(`/mangas/${m.id}`)} />
                ))}
              </div>
            ) : (
              <p className="py-24 text-center text-sm text-zinc-400">No hay series que coincidan con la búsqueda.</p>
            )}
          </div>

          {!loading && !error && (
            <div className="mt-auto pt-8">
              <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
