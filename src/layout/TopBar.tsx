import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'

interface TopBarProps {
  userName: string
  hasNotifications?: boolean
}

/**
 * Barra superior del diseño. En la app hace también de barra de título de la ventana:
 * es región arrastrable, se queda fija arriba al hacer scroll (los controles nativos del overlay
 * siempre caen sobre ella) y deja a la derecha justo su hueco (titleBarOverlay, 3×46px).
 */
export function TopBar({ userName, hasNotifications = true }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-end gap-3 bg-neutral-800 pr-[140px] [-webkit-app-region:drag]">
      <div className="size-8 rounded-full bg-zinc-300" aria-hidden />
      <span className="text-base font-medium text-white select-none">Hola! {userName}</span>

      <button
        type="button"
        aria-label="Notificaciones"
        className="relative ml-1 rounded-md p-1 text-white transition hover:bg-white/10 [-webkit-app-region:no-drag]"
      >
        <AppIcon icon={ICONS.topbar.bell} className="size-5" />
        {hasNotifications && (
          <span className="absolute top-0 right-0 size-2.5 rounded-full bg-red-600 ring-2 ring-neutral-800" />
        )}
      </button>

      <button
        type="button"
        aria-label="Ajustes"
        className="rounded-md p-1 text-zinc-300 transition hover:bg-white/10 hover:text-white [-webkit-app-region:no-drag]"
      >
        <AppIcon icon={ICONS.topbar.settings} className="size-5" />
      </button>
    </header>
  )
}
