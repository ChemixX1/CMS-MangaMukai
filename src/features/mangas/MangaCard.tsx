import { AppIcon } from '@/components/AppIcon'
import { StatusDot } from '@/components/StatusDot'
import { ICONS } from '@/icons'
import { MANGA_STATUS_LABEL, MANGA_TYPE_LABEL, formatViews, type Manga, type MangaType } from '@/data/mangas'

const TYPE_CHIP_CLASS: Record<MangaType, string> = {
  manga: 'bg-manga',
  manhwa: 'bg-manhwa',
  manhua: 'bg-manhua',
  comic: 'bg-slate-600',
}

const TAG_BASE = 'flex h-5 min-w-14 items-center gap-1.5 rounded-[4px] px-2 text-[11px] leading-none font-medium'

interface MangaCardProps {
  manga: Manga
  onClick?: (manga: Manga) => void
}

export function MangaCard({ manga, onClick }: MangaCardProps) {
  return (
    <article
      className="group w-full cursor-pointer overflow-hidden rounded-xl border border-neutral-500/40 transition hover:-translate-y-0.5 hover:border-neutral-400/60 hover:shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
      onClick={() => onClick?.(manga)}
    >
      <div className="relative aspect-[180/277] bg-neutral-900">
        <img src={manga.cover} alt={manga.title} className="size-full object-cover" loading="lazy" />

        <div className="absolute bottom-3 left-2 flex gap-1.5">
          <span className={[TAG_BASE, 'justify-center text-white', TYPE_CHIP_CLASS[manga.type]].join(' ')}>
            {MANGA_TYPE_LABEL[manga.type]}
          </span>

          {manga.hot ? (
            <span className={[TAG_BASE, 'bg-hot text-white'].join(' ')}>
              <AppIcon icon={ICONS.card.hot} className="size-3" />
              HOT
            </span>
          ) : manga.color === 'color' ? (
            <span className={[TAG_BASE, 'bg-tag-color text-white'].join(' ')}>
              <AppIcon icon={ICONS.card.color} className="size-3" />
              Color
            </span>
          ) : (
            <span className={[TAG_BASE, 'bg-white text-black'].join(' ')}>
              <AppIcon icon={ICONS.card.bn} className="size-3" />
              B&amp;N
            </span>
          )}

          {/* Vistas: la API aún no las expone; se muestra 0 para mantener la etiqueta del diseño */}
          <span className={[TAG_BASE, 'bg-black text-white'].join(' ')}>
            <AppIcon icon={ICONS.card.views} className="size-3" />
            {formatViews(manga.views ?? 0)}
          </span>
        </div>
      </div>

      <footer className="h-11 border-t border-neutral-500/40 bg-neutral-700 px-[5px] pt-[3px]">
        <p className="truncate text-left font-card text-xs leading-4 font-medium text-white" title={manga.title}>
          {manga.title}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-display text-base leading-5 text-white">{manga.chapters} Ch</span>
          <span className="flex items-center gap-1 pr-0.5">
            <StatusDot status={manga.status} className="size-2" />
            <span className="font-label text-[10px] leading-5 text-white">{MANGA_STATUS_LABEL[manga.status]}</span>
          </span>
        </div>
      </footer>
    </article>
  )
}
