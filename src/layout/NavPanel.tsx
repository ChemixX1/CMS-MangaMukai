import { NavLink } from 'react-router-dom'
import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'

interface NavItem {
  to: string
  label: string
  icon: string
}

const NAV_ITEMS: NavItem[] = [
  { to: '/inicio', label: 'Inicio', icon: ICONS.nav.inicio },
  { to: '/mangas', label: 'Mangas', icon: ICONS.nav.mangas },
  { to: '/capitulos', label: 'Capítulos', icon: ICONS.nav.capitulos },
  { to: '/anuncios', label: 'Anuncios', icon: ICONS.nav.anuncios },
  { to: '/monedas', label: 'Monedas', icon: ICONS.nav.monedas },
  { to: '/suscripcion', label: 'Suscripción', icon: ICONS.nav.suscripcion },
  { to: '/tienda', label: 'Tienda', icon: ICONS.nav.tienda },
  { to: '/almanaque', label: 'Almanaque', icon: ICONS.nav.almanaque },
  { to: '/mukai-music', label: 'Mukai-Music', icon: ICONS.nav.mukaiMusic },
]

export function NavPanel() {
  return (
    <nav className="flex min-h-0 min-w-0 flex-1 flex-col bg-gradient-to-b from-white/10 to-white/5">
      <h2 className="px-3 pt-6 pb-[18px] font-label text-sm leading-5 text-white wide:px-4">Explora</h2>
      <div className="h-px w-[196px] bg-white/40 wide:w-60" />

      <ul className="mt-[31px] flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-4 wide:gap-[21px] wide:px-4">
        {NAV_ITEMS.map(({ to, label, icon }) => (
          <li key={to} className="shrink-0">
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                [
                  'flex h-10 items-center gap-[9px] rounded-sm pl-3 text-[15px] font-medium transition wide:text-base',
                  isActive ? 'bg-zinc-500/40 text-white' : 'text-zinc-300 hover:bg-zinc-500/20 hover:text-white',
                ].join(' ')
              }
            >
              <span className="flex size-6 items-center justify-center">
                <AppIcon icon={icon} className="size-5" />
              </span>
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
