import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'
import type { MangaColor, MangaType } from '@/data/mangas'

export type TypeFilter = 'all' | MangaType

export interface MangaFilters {
  type: TypeFilter
  color: MangaColor | null
  hot: boolean
}

interface ChipProps {
  icon: string
  iconClass: string
  label: string
  active: boolean
  onClick: () => void
}

function Chip({ icon, iconClass, label, active, onClick }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        'flex h-9 min-w-20 items-center gap-1.5 rounded-[3px] px-2 text-xs font-medium text-white transition',
        active ? 'bg-neutral-600 shadow-chip' : 'hover:bg-neutral-700/60',
      ].join(' ')}
    >
      <span className="flex size-6 shrink-0 items-center justify-center">
        <AppIcon icon={icon} className={['size-6', iconClass].join(' ')} />
      </span>
      <span>{label}</span>
    </button>
  )
}

const TYPE_CHIPS: { value: TypeFilter; label: string; icon: string; iconClass: string }[] = [
  { value: 'all', label: 'Todos', icon: ICONS.filters.todos, iconClass: 'text-[#ff5c00]' },
  { value: 'manga', label: 'Manga', icon: ICONS.filters.manga, iconClass: 'text-[#f400e3]' },
  { value: 'manhwa', label: 'Manhwa', icon: ICONS.filters.manhwa, iconClass: 'text-[#ac00f7]' },
  { value: 'manhua', label: 'Manhua', icon: ICONS.filters.manhua, iconClass: 'text-[#23ed00]' },
]

interface FilterBarProps {
  value: MangaFilters
  onChange: (next: MangaFilters) => void
}

export function FilterBar({ value, onChange }: FilterBarProps) {
  return (
    <div className="flex h-12 flex-1 items-center gap-3 rounded-lg bg-zinc-800 px-2.5">
      {TYPE_CHIPS.map((chip) => (
        <Chip
          key={chip.value}
          icon={chip.icon}
          iconClass={chip.iconClass}
          label={chip.label}
          active={value.type === chip.value}
          onClick={() => onChange({ ...value, type: chip.value })}
        />
      ))}

      <div className="mx-2 h-7 w-px bg-neutral-400" aria-hidden />

      <Chip
        icon={ICONS.filters.color}
        iconClass="text-[#ff0000]"
        label="Color"
        active={value.color === 'color'}
        onClick={() => onChange({ ...value, color: value.color === 'color' ? null : 'color' })}
      />
      <Chip
        icon={ICONS.filters.bn}
        iconClass="text-black"
        label="B&N"
        active={value.color === 'bn'}
        onClick={() => onChange({ ...value, color: value.color === 'bn' ? null : 'bn' })}
      />
      <Chip
        icon={ICONS.filters.hot}
        iconClass="text-[#ff5c00]"
        label="HOT"
        active={value.hot}
        onClick={() => onChange({ ...value, hot: !value.hot })}
      />
    </div>
  )
}
