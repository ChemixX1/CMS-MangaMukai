import { useState } from 'react'
import panelShape from '@/assets/panel-shape.svg'

/** Espacios / cuentas rápidas en el riel izquierdo. Placeholder hasta tener datos reales. */
const RAIL_ITEMS = [
  { id: 'mukai', label: 'MangaMukai' },
  { id: 'space-2', label: 'Espacio 2' },
  { id: 'space-3', label: 'Espacio 3' },
  { id: 'space-4', label: 'Espacio 4' },
  { id: 'space-5', label: 'Espacio 5' },
]

/** Forma del riel: el vector se usa como máscara (proporción original 289×2086 → 90×652) y se rellena con el radial del diseño (negro 24 %). */
const SHAPE_STYLE: React.CSSProperties = {
  maskImage: `url("${panelShape}")`,
  WebkitMaskImage: `url("${panelShape}")`,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
  background:
    'radial-gradient(at 57% 87%, rgba(0,0,0,0.24) 1%, rgba(0,0,0,0.24) 79%, rgba(0,0,0,0) 100%)',
}

export function IconRail() {
  const [active, setActive] = useState(RAIL_ITEMS[0].id)

  return (
    <div className="relative w-20 shrink-0 bg-gradient-to-b from-white/20 to-white/10 wide:w-24">
      <div className="absolute top-2 right-0 h-[550px] w-[76px] wide:h-[652px] wide:w-[90px]">
        <div aria-hidden className="absolute inset-0" style={SHAPE_STYLE} />
        <div className="relative flex flex-col items-center gap-[34px] pt-[107px] wide:gap-[43px] wide:pt-[127px]">
          {RAIL_ITEMS.map((item) => {
            const isActive = item.id === active
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                aria-pressed={isActive}
                onClick={() => setActive(item.id)}
                className={[
                  'size-10 rounded-full bg-zinc-300 transition wide:size-12',
                  isActive ? 'border-4 border-fuchsia-500' : 'hover:ring-2 hover:ring-fuchsia-500/50',
                ].join(' ')}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
