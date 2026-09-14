import { useId, type CSSProperties } from 'react'
import { DEMO_MONETIZATION, numberFormat } from './demoData'
import { useElementSize } from './useElementSize'

const ROW_GAP = 42
const BLOCK_HEIGHT = 34

/**
 * Flujo de monetización: el bloque del título va pegado al borde izquierdo de la tarjeta (el contenedor
 * compensa el relleno con margen negativo), el nodo del rayo se adosa a él con la misma altura y de ahí
 * salen tres cintas curvas hacia los canales, cada una con su cantidad del mes. Se dibuja en píxeles reales.
 */
export function MonetizationFlow() {
  const id = useId()
  const [container, { width, height }] = useElementSize<HTMLDivElement>()
  // En tarjetas estrechas se omite el bloque del título para que las cintas conserven recorrido.
  const compact = width < 300
  const blockWidth = compact ? 0 : 132
  const nodeX = blockWidth
  const nodeWidth = BLOCK_HEIGHT
  const midY = height / 2
  const top = midY - BLOCK_HEIGHT / 2
  const labelsX = width - 104
  const ribbonEnd = labelsX - 6
  // Las tres filas se reparten en todo el alto disponible (la central coincide con el nodo).
  const rows = DEMO_MONETIZATION.map((channel, index) => ({ ...channel, y: midY + (index - 1) * ROW_GAP }))

  return (
    <div ref={container} className="inicio-flow" role="img" aria-label={`Monetización de este mes. ${DEMO_MONETIZATION.map((channel) => `${channel.label}: ${numberFormat.format(channel.count)} ${channel.unit}`).join('. ')}`}>
      {width > 0 && (
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id={`${id}-block`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#2a2a2f" /><stop offset="0.5" stopColor="#2a2a2f" /><stop offset="1" stopColor="var(--inicio-accent-mid)" stopOpacity="0.6" /></linearGradient>
            <linearGradient id={`${id}-ribbon`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="var(--inicio-accent)" /><stop offset="1" stopColor="var(--inicio-accent-light)" /></linearGradient>
          </defs>
          {rows.map((row) => {
            const x0 = nodeX + nodeWidth
            const mid = (x0 + ribbonEnd) / 2
            const path = `M ${x0} ${midY} C ${mid} ${midY}, ${mid} ${row.y}, ${ribbonEnd} ${row.y}`
            return (
              <g key={row.label}>
                <path d={path} fill="none" stroke="#35353b" strokeWidth="10" strokeLinecap="round" pathLength="1" className="inicio-draw-line" style={{ '--i': 0 } as CSSProperties} />
                <path d={path} fill="none" stroke={`url(#${id}-ribbon)`} strokeWidth="3.5" strokeLinecap="round" opacity="0.95" pathLength="1" className="inicio-draw-line" style={{ '--i': 1 } as CSSProperties} />
                <text x={labelsX} y={row.y - 5} className="inicio-flow-label">{row.label.toUpperCase()}</text>
                <text x={labelsX} y={row.y + 11} className="inicio-flow-value">{numberFormat.format(row.count)} <tspan className="inicio-flow-unit">{row.unit}</tspan></text>
              </g>
            )
          })}
          {!compact && (
            <g>
              <rect x="0" y={top} width={blockWidth} height={BLOCK_HEIGHT} fill={`url(#${id}-block)`} />
              <text x="14" y={midY + 3.5} className="inicio-flow-title">MONETIZACIÓN</text>
            </g>
          )}
          <rect x={nodeX} y={top} width={nodeWidth} height={BLOCK_HEIGHT} fill="var(--inicio-accent)" />
          <path d={`M ${nodeX + 19.5} ${midY - 9} L ${nodeX + 12} ${midY + 1.5} H ${nodeX + 16.5} L ${nodeX + 14.5} ${midY + 9} L ${nodeX + 22} ${midY - 1.5} H ${nodeX + 17.5} Z`} fill="#fff" />
        </svg>
      )}
    </div>
  )
}
