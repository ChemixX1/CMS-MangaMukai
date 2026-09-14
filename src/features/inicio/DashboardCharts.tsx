import { useId, useState } from 'react'
import { DEMO_CATALOG, DEMO_PUBLICATIONS, DEMO_READING, formatThousands, numberFormat, type ReadingPeriod } from './demoData'
import { useElementSize } from './useElementSize'

type Point = { x: number; y: number }

/** Curva que pasa por los puntos de la serie, sin dependencia gráfica externa. */
function smoothPath(points: Point[]) {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`
    const before = points[Math.max(0, index - 2)]!
    const previous = points[index - 1]!
    const after = points[Math.min(points.length - 1, index + 1)]!
    return `${path} C ${previous.x + (point.x - before.x) / 6} ${previous.y + (point.y - before.y) / 6}, ${point.x - (after.x - previous.x) / 6} ${point.y - (after.y - previous.y) / 6}, ${point.x} ${point.y}`
  }, '')
}

export function CatalogRings() {
  const total = DEMO_CATALOG.reduce((sum, item) => sum + item.count, 0)
  return (
    <svg className="inicio-rings" viewBox="0 0 240 224" role="img" aria-label={`Catálogo de muestra: ${numberFormat.format(total)} series. ${DEMO_CATALOG.map((item) => `${item.label}: ${item.count}`).join('. ')}`}>
      {DEMO_CATALOG.map((item, index) => {
        const radius = 94 - index * 13
        // Los tres arcos comparan formatos con una misma escala de 800 series.
        return (
          <g key={item.label} fill="none" strokeWidth="8" transform="rotate(-90 120 112)">
            <circle cx="120" cy="112" r={radius} stroke={item.color} opacity="0.1" />
            <circle cx="120" cy="112" r={radius} stroke={item.color} pathLength="100" strokeDasharray={`${item.count / 800 * 100} 100`} strokeLinecap="round" />
          </g>
        )
      })}
      <text x="120" y="109" textAnchor="middle" className="inicio-ring-total">{numberFormat.format(total)}</text>
      <text x="120" y="132" textAnchor="middle" className="inicio-svg-label inicio-svg-label-bright">Series publicadas</text>
      <text x="120" y="151" textAnchor="middle" className="inicio-svg-label">3 formatos · escala 800</text>
    </svg>
  )
}

/* Los tres gráficos siguientes se dibujan en píxeles reales (viewBox = tamaño del contenedor):
   así las etiquetas conservan su tamaño y el trazado ocupa todo el ancho de la tarjeta. */

export function ReadingChart({ period }: { period: ReadingPeriod }) {
  const id = useId()
  const data = DEMO_READING[period]
  const [active, setActive] = useState(2)
  const [container, { width, height }] = useElementSize<HTMLDivElement>()
  const selected = Math.min(active, data.labels.length - 1)
  // Márgenes del diseño: eje de valores a la izquierda (44px) y etiquetas de días abajo (32px).
  const left = 44
  const right = width - 18
  const top = 22
  const bottom = height - 32
  const step = (right - left) / (data.labels.length - 1)
  const scaleY = (value: number) => bottom - value / data.max * (bottom - top)
  const points = data.current.map((value, index) => ({ x: left + index * step, y: scaleY(value) }))
  const previous = data.previous.map((value, index) => ({ x: left + index * step, y: scaleY(value) }))
  const point = points[selected]!
  const currentPath = smoothPath(points)
  const ticks = [0, 0.25, 0.5, 0.75, 1]

  return (
    <div
      ref={container}
      className="inicio-reading-chart"
      role="group"
      aria-label="Lecturas de muestra. Usa las flechas izquierda y derecha para explorar los valores."
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault()
          setActive((value) => Math.max(0, Math.min(data.labels.length - 1, value + (event.key === 'ArrowRight' ? 1 : -1))))
        }
      }}
    >
      {width > 0 && (
        <>
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`Lecturas: ${data.labels.map((label, index) => `${label}: ${numberFormat.format(data.current[index]!)}, período anterior: ${numberFormat.format(data.previous[index]!)}`).join('; ')}`}>
            <defs>
              <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--inicio-accent)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--inicio-accent)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${id}-highlight`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--inicio-accent)" stopOpacity="0.03" />
                <stop offset="100%" stopColor="var(--inicio-accent-mid)" stopOpacity="0.45" />
              </linearGradient>
            </defs>
            {ticks.map((tick) => {
              const y = scaleY(data.max * tick)
              return <g key={tick}><line x1={left} x2={right} y1={y} y2={y} className="inicio-grid-line" /><text x="0" y={y + 4} className="inicio-svg-label">{tick === 0 ? '0' : `${new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 }).format(data.max * tick / 1000)}k`}</text></g>
            })}
            <path d={`${currentPath} L ${right} ${bottom} L ${left} ${bottom} Z`} fill={`url(#${id}-area)`} />
            <rect x={point.x - 16} y={point.y} width="32" height={bottom - point.y} rx="5" fill={`url(#${id}-highlight)`} />
            <path d={smoothPath(previous)} fill="none" stroke="var(--inicio-accent-muted)" strokeWidth="1.8" />
            <path d={currentPath} fill="none" stroke="var(--inicio-accent)" strokeWidth="2" />
            <circle cx={point.x} cy={point.y} r="4" fill="#2b2b2b" stroke="var(--inicio-accent-light)" strokeWidth="1.5" />
            {data.labels.map((label, index) => (
              <g key={label}>
                <text x={points[index]!.x} y={height - 8} textAnchor="middle" className="inicio-svg-label">{label}</text>
                <rect x={points[index]!.x - step / 2} y="0" width={step} height={height} fill="transparent" onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)} />
              </g>
            ))}
          </svg>
          <div className="inicio-chart-tooltip" style={{ left: Math.max(48, Math.min(width - 48, point.x)), top: Math.max(0, point.y - 62) }}>
            <strong>{formatThousands(data.current[selected]!)}</strong>
            <span>{data.labels[selected]} · Lecturas</span>
          </div>
        </>
      )}
      <span className="sr-only" aria-live="polite">{data.labels[selected]}: {numberFormat.format(data.current[selected]!)} lecturas.</span>
    </div>
  )
}

export function PublicationsChart() {
  const [container, { width, height }] = useElementSize<HTMLDivElement>()
  const left = 30
  const right = width - 8
  const top = 18
  const bottom = height - 35
  const slot = (right - left) / DEMO_PUBLICATIONS.length
  // Las barras mantienen la proporción del diseño (14px en huecos de 61px) sin pasar de 22px.
  const barWidth = Math.min(22, Math.max(14, Math.round(slot * 0.23)))
  const scaleY = (value: number) => bottom - value / 100 * (bottom - top)

  return (
    <div ref={container} className="inicio-bar-chart">
      {width > 0 && (
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`Publicaciones de muestra. Meta: 100 capítulos por semana. ${DEMO_PUBLICATIONS.map((item) => `${item.label}: ${item.count}`).join('. ')}`}>
          {[0, 25, 50, 75, 100].map((value) => <text key={value} x="0" y={scaleY(value) + 4} className="inicio-svg-label">{value}</text>)}
          {DEMO_PUBLICATIONS.map((item, index) => {
            const x = left + slot * (index + 0.5) - barWidth / 2
            return (
              <g key={item.label}>
                <title>{item.label}: {item.count} de {item.target} capítulos</title>
                <rect x={x} y={top} width={barWidth} height={bottom - top} rx={barWidth / 2} fill="var(--inicio-accent-track)" />
                <rect x={x} y={scaleY(item.count)} width={barWidth} height={bottom - scaleY(item.count)} rx={barWidth / 2} fill={index === 3 ? 'var(--inicio-accent)' : 'var(--inicio-accent-mid)'} />
                <text x={x + barWidth / 2} y={height - 12} textAnchor="middle" className="inicio-svg-label">{item.label}</text>
              </g>
            )
          })}
        </svg>
      )}
    </div>
  )
}

export function TrafficChart() {
  const id = useId()
  const [container, { width, height }] = useElementSize<HTMLDivElement>()
  const values = [64, 41, 38, 86, 74, 49, 123, 98, 77, 151, 126, 104, 162, 138, 155]
  const left = 36
  const right = width - 14
  const top = 18
  const bottom = height - 38
  const scaleY = (value: number) => bottom - value / 180 * (bottom - top)
  const points = values.map((value, index) => ({ x: left + index * (right - left) / (values.length - 1), y: scaleY(value) }))
  const last = points[points.length - 1]!
  const path = smoothPath(points)

  return (
    <div ref={container} className="inicio-traffic-chart">
      {width > 0 && (
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Tráfico de muestra: visitantes simultáneos entre 38 y 162, de lunes a domingo; último registro: 155.">
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--inicio-accent)" stopOpacity="0.14" /><stop offset="100%" stopColor="var(--inicio-accent)" stopOpacity="0" /></linearGradient></defs>
          {[0, 60, 120, 180].map((value) => {
            const y = scaleY(value)
            return <g key={value}><line x1={left} x2={right} y1={y} y2={y} className="inicio-grid-line" /><text x="0" y={y + 4} className="inicio-svg-label">{value}</text></g>
          })}
          <path d={`${path} L ${right} ${bottom} L ${left} ${bottom} Z`} fill={`url(#${id})`} />
          <path d={path} fill="none" stroke="var(--inicio-accent-mid)" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx={last.x} cy={last.y} r="3.5" fill="var(--inicio-accent-light)" />
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((label, index) => <text key={label} x={left + index * (right - left) / 6} y={height - 12} textAnchor="middle" className="inicio-svg-label">{label}</text>)}
        </svg>
      )}
    </div>
  )
}
