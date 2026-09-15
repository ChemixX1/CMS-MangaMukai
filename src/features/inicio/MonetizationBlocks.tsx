import type { CSSProperties } from 'react'
import { AppIcon } from '@/components/AppIcon'
import { DEMO_MONETIZATION, numberFormat } from './demoData'

/**
 * Bloques de monetización al pie de «Series más vistas»: una fila por canal con el rótulo pegado al borde
 * izquierdo de la tarjeta (el contenedor compensa el relleno con margen negativo), el nodo con el icono del
 * canal (corona, moneda) adosado y la cantidad del mes a su derecha.
 */
export function MonetizationBlocks() {
  return (
    <ul className="inicio-money" aria-label="Monetización de este mes">
      {DEMO_MONETIZATION.map((row, index) => (
        <li key={row.label} style={{ '--i': index } as CSSProperties}>
          <span className="inicio-money-block">{row.label}</span>
          <span className="inicio-money-node"><AppIcon icon={row.icon} className="size-4" /></span>
          <span className="inicio-money-value">{numberFormat.format(row.count)} <small>{row.unit}</small></span>
        </li>
      ))}
    </ul>
  )
}
