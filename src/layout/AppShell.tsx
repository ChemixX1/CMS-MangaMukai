import { Outlet } from 'react-router-dom'
import { IconRail } from './IconRail'
import { NavPanel } from './NavPanel'
import { MusicPlayer } from './MusicPlayer'
import { TopBar } from './TopBar'

export function AppShell() {
  return (
    <div className="relative flex min-h-screen bg-black text-white">
      {/* 300px en portátiles (< 1600px de ventana), 360px del diseño en monitores anchos. */}
      <aside className="relative sticky top-0 z-10 flex h-screen w-[300px] shrink-0 flex-col overflow-hidden wide:w-[360px]">
        {/* Franja superior arrastrable: continúa la barra de título de la ventana sobre el sidebar */}
        <div aria-hidden className="absolute inset-x-0 top-0 z-20 h-12 [-webkit-app-region:drag]" />
        {/* Glow radial fucsia de la esquina superior izquierda (del diseño) */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_1300px_1000px_at_6%_7%,_#701a75_0%,_rgba(112,26,117,0)_69%)]"
        />
        <div className="relative flex min-h-0 flex-1">
          <IconRail />
          <NavPanel />
        </div>
        <div className="relative">
          <MusicPlayer />
        </div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col bg-black">
        <TopBar userName="Jose Manuel" />
        <main className="relative flex flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
