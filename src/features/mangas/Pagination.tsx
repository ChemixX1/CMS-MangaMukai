import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'

interface PaginationProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/** Ventana de hasta 4 páginas alrededor de la actual, como en el diseño. */
function visiblePages(page: number, totalPages: number): number[] {
  const windowSize = Math.min(4, totalPages)
  let start = Math.max(1, page - 1)
  if (start + windowSize - 1 > totalPages) start = totalPages - windowSize + 1
  return Array.from({ length: windowSize }, (_, i) => start + i)
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <nav aria-label="Paginación" className="flex h-20 items-center justify-center gap-6">
      <button
        type="button"
        aria-label="Página anterior"
        disabled={!canPrev}
        onClick={() => onChange(page - 1)}
        className="flex size-12 items-center justify-center rounded-md text-zinc-300 transition enabled:hover:bg-white/5 disabled:text-zinc-300/30"
      >
        <AppIcon icon={ICONS.actions.chevronLeft} className="size-7" />
      </button>

      <div className="flex items-center gap-[9px]">
        {visiblePages(page, totalPages).map((n) => {
          const isActive = n === page
          return (
            <button
              key={n}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChange(n)}
              className={[
                'size-8 border text-2xl leading-none font-semibold text-white shadow-chip transition',
                isActive
                  ? 'border-stone-300 bg-fuchsia-700'
                  : 'border-fuchsia-600/25 bg-zinc-900 hover:border-fuchsia-600/60',
              ].join(' ')}
            >
              {n}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        aria-label="Página siguiente"
        disabled={!canNext}
        onClick={() => onChange(page + 1)}
        className="flex size-12 items-center justify-center rounded-md text-zinc-300 transition enabled:hover:bg-white/5 disabled:text-zinc-300/30"
      >
        <AppIcon icon={ICONS.actions.chevronRight} className="size-7" />
      </button>
    </nav>
  )
}
