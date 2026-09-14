import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

/** Buscador único: título, tipo o fecha (ver parseSearch en search.ts). */
export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="flex h-9 w-72 items-center gap-2.5 rounded-2xl border border-neutral-500 bg-neutral-700 px-3">
      <AppIcon icon={ICONS.actions.search} className="size-4 shrink-0 text-zinc-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Busca por título, tipo o fecha"
        title="Ejemplos: enero · enero 2025 · 18/02/2025 · 02/2025 · 2025"
        className="min-w-0 flex-1 bg-transparent text-sm font-medium text-white outline-none placeholder:text-zinc-400/60"
      />
    </label>
  )
}
