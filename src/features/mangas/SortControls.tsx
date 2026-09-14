import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'

export type SortMode = 'recent' | 'az' | 'za'

interface SortControlsProps {
  value: SortMode
  onChange: (next: SortMode) => void
}

export function SortControls({ value, onChange }: SortControlsProps) {
  const alphaActive = value === 'az' || value === 'za'

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        title="Ordenar alfabéticamente"
        aria-pressed={alphaActive}
        onClick={() => onChange(value === 'az' ? 'za' : 'az')}
        className={[
          'rounded-md p-1 transition hover:bg-white/5',
          alphaActive ? 'text-white' : 'text-zinc-400',
        ].join(' ')}
      >
        <AppIcon
          icon={value === 'za' ? ICONS.actions.sortAlphaReverse : ICONS.actions.sortAlpha}
          className="size-5"
        />
      </button>

      <button
        type="button"
        aria-pressed={value === 'recent'}
        onClick={() => onChange('recent')}
        className={[
          'flex items-center gap-1.5 rounded-md px-1 py-0.5 transition hover:bg-white/5',
          value === 'recent' ? 'text-white' : 'text-zinc-400',
        ].join(' ')}
      >
        <AppIcon icon={ICONS.actions.recientes} className="size-4" />
        <span className="font-label text-xs">Recientes</span>
      </button>
    </div>
  )
}
