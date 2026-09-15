import { useId, useState, type CSSProperties } from 'react'
import { DEMO_CATALOG, DEMO_PUBLICATIONS, DEMO_REGISTRATIONS, DEMO_TRAFFIC, monthLabel, movingAverage, numberFormat, PUBLICATIONS_SCALE, weekDayLabel, type RegistrationPeriod } from './demoData'
import { useElementSize } from './useElementSize'

type Point = { x: number; y: number }

/** Índice de escalonado para las animaciones de entrada (`--i` en inicio.css). */
const stagger = (index: number) => ({ '--i': index }) as CSSProperties

/** Curva que pasa por los puntos de la serie, sin dependencia gráfica externa; a mayor `tension`, giros más marcados. */
function smoothPath(points: Point[], tension = 6) {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`
    const before = points[Math.max(0, index - 2)]!
    const previous = points[index - 1]!
    const after = points[Math.min(points.length - 1, index + 1)]!
    return `${path} C ${previous.x + (point.x - before.x) / tension} ${previous.y + (point.y - before.y) / tension}, ${point.x - (after.x - previous.x) / tension} ${point.y - (after.y - previous.y) / tension}, ${point.x} ${point.y}`
  }, '')
}

export function CatalogRings() {
  const total = DEMO_CATALOG.reduce((sum, item) => sum + item.count, 0)
  return (
    <svg className="inicio-rings" viewBox="0 0 240 224" role="img" aria-label={`Biblioteca de muestra: ${numberFormat.format(total)} series. ${DEMO_CATALOG.map((item) => `${item.label}: ${item.count}`).join('. ')}`}>
      {DEMO_CATALOG.map((item, index) => {
        const radius = 94 - index * 13
        // Los tres arcos comparan formatos con una misma escala de 800 series.
        return (
          <g key={item.label} fill="none" strokeWidth="8" className="inicio-ring-group" style={stagger(index)}>
            <circle cx="120" cy="112" r={radius} stroke={item.color} opacity="0.1" />
            <circle cx="120" cy="112" r={radius} stroke={item.color} pathLength="100" strokeDasharray={`${item.count / 800 * 100} 200`} strokeDashoffset={item.count / 800 * 100} strokeLinecap="round" className="inicio-ring-arc" />
          </g>
        )
      })}
      <text x="120" y="113" textAnchor="middle" className="inicio-ring-total">{numberFormat.format(total)}</text>
      <text x="120" y="135" textAnchor="middle" className="inicio-svg-label inicio-svg-label-bright">Series publicadas</text>
    </svg>
  )
}

/* Los tres gráficos siguientes se dibujan en píxeles reales (viewBox = tamaño del contenedor):
   así las etiquetas conservan su tamaño y el trazado ocupa todo el ancho de la tarjeta. */

interface IntervalChartProps {
  /** Etiquetas del eje X (días o meses), repartidas a distancia uniforme. */
  groups: readonly string[]
  /** Tramos dentro de cada grupo (p. ej. «0–12 h», «12–24 h»); hay un punto por tramo. */
  slots: readonly string[]
  values: readonly number[]
  max: number
  ticks: readonly number[]
  /** Sustantivo del tooltip: «+52 registros». */
  unit: string
  /** Segunda línea del tooltip para el grupo: «Lunes 14 de setiembre». */
  dateLabel: (group: number) => string
  className: string
  ariaLabel: string
  /** Índice del punto seleccionado al montar. */
  initial: number
  /** Dibuja la media móvil de tres tramos como segunda línea. */
  average?: boolean
  /** Relleno degradado bajo la curva. */
  area?: boolean
  /** Puntos parpadeantes sobre las líneas. */
  pulse?: boolean
  /** El tooltip solo se muestra mientras el puntero está sobre el gráfico (o tiene el foco). */
  hideOnLeave?: boolean
}

/**
 * Gráfico de tramos en píxeles reales. Cada etiqueta del eje X marca el inicio de su grupo (día o mes)
 * y los tramos del grupo avanzan hacia la siguiente etiqueta; el último grupo termina con la cuadrícula.
 */
function IntervalChart({ groups, slots, values, max, ticks, unit, dateLabel, className, ariaLabel, initial, average, area, pulse, hideOnLeave }: IntervalChartProps) {
  const id = useId()
  const [active, setActive] = useState(initial)
  const [engaged, setEngaged] = useState(false)
  const [container, { width, height }] = useElementSize<HTMLDivElement>()
  const count = values.length
  const perGroup = slots.length
  const selected = Math.min(active, count - 1)
  // Márgenes: eje de valores a la izquierda (44px) y etiquetas de grupos abajo (26px).
  const left = 44
  const right = width - 18
  const top = 22
  const bottom = height - 26
  // Etiquetas equidistantes con un margen de media etiqueta (15px): la primera a ras del inicio de la
  // cuadrícula y la última a ras del final. El primer tramo de cada grupo cae justo sobre su etiqueta y
  // los demás se reparten hasta la siguiente; el último grupo se comprime hasta el final de la línea.
  const inset = 15
  const span = (right - left - 2 * inset) / (groups.length - 1)
  const centerOf = (group: number) => left + inset + group * span
  const xOf = (index: number) => {
    const group = Math.floor(index / perGroup)
    const last = group === groups.length - 1
    const start = centerOf(group)
    const end = last ? right : start + span
    return start + (end - start) * (index % perGroup) / (last ? Math.max(1, perGroup - 1) : perGroup)
  }
  const scaleY = (value: number) => bottom - value / max * (bottom - top)
  const points = values.map((value, index) => ({ x: xOf(index), y: scaleY(value) }))
  const averagePoints = average ? movingAverage(values).map((value, index) => ({ x: xOf(index), y: scaleY(value) })) : []
  const point = points[selected]!
  const path = smoothPath(points, 10)
  const highlight = Math.min(32, span / perGroup * 0.9)
  const groupOf = (index: number) => Math.floor(index / perGroup)
  const slotName = (index: number) => slots[index % perGroup]!
  // El primer tramo cae sobre la etiqueta del día/mes y se nombra solo con la fecha; los demás añaden el tramo.
  const whenLabel = (index: number) => `${dateLabel(groupOf(index))}${index % perGroup === 0 ? '' : `/${slotName(index)}`}`

  return (
    <div
      ref={container}
      className={className}
      role="group"
      aria-label={`${ariaLabel} Usa las flechas izquierda y derecha para recorrer los tramos.`}
      tabIndex={0}
      onPointerEnter={() => setEngaged(true)}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault()
          setActive((value) => Math.max(0, Math.min(count - 1, value + (event.key === 'ArrowRight' ? 1 : -1))))
        }
      }}
    >
      {width > 0 && (
        <>
          <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`${ariaLabel} ${values.map((value, index) => `${groups[groupOf(index)]} ${slotName(index)}: ${value}`).join('; ')}`}>
            <defs>
              <linearGradient id={`${id}-highlight`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--inicio-accent)" stopOpacity="0.03" />
                <stop offset="100%" stopColor="var(--inicio-accent-mid)" stopOpacity="0.45" />
              </linearGradient>
              {area && (
                <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--inicio-accent)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--inicio-accent)" stopOpacity="0" />
                </linearGradient>
              )}
            </defs>
            {ticks.map((tick) => {
              const y = scaleY(tick)
              return <g key={tick}><line x1={left} x2={right} y1={y} y2={y} className="inicio-grid-line" /><text x="0" y={y + 4} className="inicio-svg-tick">{numberFormat.format(tick)}</text></g>
            })}
            {area && <path d={`${path} L ${right} ${bottom} L ${left} ${bottom} Z`} fill={`url(#${id}-area)`} className="inicio-enter-fade" />}
            <rect x={point.x - highlight / 2} y={point.y} width={highlight} height={bottom - point.y} rx="5" fill={`url(#${id}-highlight)`} />
            {average && <path d={smoothPath(averagePoints, 10)} fill="none" stroke="var(--inicio-accent-muted)" strokeWidth="1.8" pathLength="1" className="inicio-draw-line" style={stagger(1)} />}
            <path d={path} fill="none" stroke="var(--inicio-accent)" strokeWidth="2" pathLength="1" className="inicio-draw-line" style={stagger(0)} />
            {pulse && averagePoints.map((item, index) => <circle key={`a${index}`} cx={item.x} cy={item.y} r="2.2" fill="var(--inicio-accent-muted)" className="inicio-chart-dot" style={{ animationDelay: `1.2s, ${1.2 + index * 0.12}s` }} />)}
            {pulse && points.map((item, index) => <circle key={`p${index}`} cx={item.x} cy={item.y} r="2.4" fill="var(--inicio-accent-light)" className="inicio-chart-dot" style={{ animationDelay: `1.2s, ${1.2 + index * 0.12}s` }} />)}
            <circle cx={point.x} cy={point.y} r="4" fill="#19191c" stroke="var(--inicio-accent-light)" strokeWidth="1.5" />
            {groups.map((label, group) => (
              <text key={label} x={centerOf(group)} y={height - 5} textAnchor="middle" className="inicio-svg-axis">{label}</text>
            ))}
            {points.map((item, index) => {
              const from = index === 0 ? left - 12 : (points[index - 1]!.x + item.x) / 2
              const to = index === count - 1 ? right + 12 : (item.x + points[index + 1]!.x) / 2
              return <rect key={index} x={from} y="0" width={to - from} height={height} fill="transparent" onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)} />
            })}
          </svg>
          {/* Centrado sobre el punto; junto a los bordes se abre hacia dentro para no salir del gráfico ni pisar el eje Y. */}
          {(!hideOnLeave || engaged) && (
            <div className={`inicio-chart-tooltip inicio-chart-tooltip-${point.x < 100 ? 'start' : point.x > width - 100 ? 'end' : 'center'}`} style={{ left: point.x, top: Math.max(0, point.y - 64) }}>
              <strong>+{numberFormat.format(values[selected]!)} {unit}</strong>
              <span>{whenLabel(selected)}</span>
            </div>
          )}
        </>
      )}
      <span className="sr-only" aria-live="polite">{whenLabel(selected)}: {numberFormat.format(values[selected]!)} {unit}.</span>
    </div>
  )
}

export function RegistrationsChart({ period }: { period: RegistrationPeriod }) {
  const data = DEMO_REGISTRATIONS[period]
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((tick) => data.max * tick)
  return (
    <IntervalChart
      groups={data.groups}
      slots={data.slots}
      values={data.current}
      max={data.max}
      ticks={ticks}
      unit="registros"
      dateLabel={period === 'week' ? weekDayLabel : (group) => monthLabel(group, data.groups.length)}
      className="inicio-reading-chart"
      ariaLabel="Registros web por tramo, con su media móvil de tres tramos."
      initial={Math.floor(data.current.length / 2)}
      average
      pulse
    />
  )
}

export function PublicationsChart() {
  const id = useId()
  const [container, { width, height }] = useElementSize<HTMLDivElement>()
  const [active, setActive] = useState(DEMO_PUBLICATIONS.length - 1)
  const left = 30
  const right = width - 8
  const top = 23
  const bottom = height - 27
  const slot = (right - left) / DEMO_PUBLICATIONS.length
  const barWidth = Math.max(16, Math.min(34, slot * 0.5))
  const scaleY = (value: number) => bottom - value / PUBLICATIONS_SCALE * (bottom - top)
  const points = DEMO_PUBLICATIONS.map((item, index) => ({ x: left + slot * (index + 0.5), y: scaleY(item.count) }))
  const path = smoothPath(points)
  const last = points[points.length - 1]!

  return (
    <div ref={container} className="inicio-bar-chart inicio-publications-plot" tabIndex={0} role="group" aria-label="Capítulos publicados por mes. Usa las flechas para seleccionar un mes." onKeyDown={(event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        setActive((index) => Math.max(0, Math.min(DEMO_PUBLICATIONS.length - 1, index + (event.key === 'ArrowRight' ? 1 : -1))))
      }
    }}>
      {width > 0 && (
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={`Capítulos publicados de muestra por mes. ${DEMO_PUBLICATIONS.map((item) => `${item.label}: ${item.count}`).join('. ')}`}>
          <defs>
            <linearGradient id={`${id}-column`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e9a3b9" /><stop offset=".45" stopColor="#9952cb" /><stop offset="1" stopColor="#603580" stopOpacity=".25" /></linearGradient>
            <linearGradient id={`${id}-selected`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f4b7c8" /><stop offset=".5" stopColor="#bb66eb" /><stop offset="1" stopColor="#763e97" stopOpacity=".35" /></linearGradient>
            <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#bb76e4" stopOpacity=".13" /><stop offset="1" stopColor="#bb76e4" stopOpacity="0" /></linearGradient>
          </defs>
          {[0, 200, 400].map((value) => <g key={value}><line x1={left} x2={right} y1={scaleY(value)} y2={scaleY(value)} className="inicio-grid-line" /><text x="0" y={scaleY(value) + 3} className="inicio-svg-tick">{value}</text></g>)}
          <path d={`${path} L ${last.x} ${bottom} L ${points[0]!.x} ${bottom} Z`} fill={`url(#${id}-area)`} />
          {DEMO_PUBLICATIONS.map((item, index) => {
            const point = points[index]!
            return (
              <g key={item.label}>
                <title>{item.label}: {item.count} capítulos</title>
                <rect x={point.x - barWidth / 2} y={top} width={barWidth} height={bottom - top} rx="6" fill="#b17add" fillOpacity=".045" />
                <rect x={point.x - barWidth / 2} y={point.y} width={barWidth} height={bottom - point.y} rx="6" fill={`url(#${id}-${active === index ? 'selected' : 'column'})`} className="inicio-bar-grow" style={stagger(index)} />
                <text x={point.x} y={point.y - 13} textAnchor="middle" className="inicio-publication-value inicio-enter-fade" fill={active === index ? '#f3dfff' : '#c6a1df'} style={stagger(index)}>{item.count}</text>
                <text x={point.x} y={height - 7} textAnchor="middle" className="inicio-svg-axis">{item.label}</text>
              </g>
            )
          })}
          <path d={path} fill="none" stroke="#dab1f5" strokeWidth="1.8" pathLength="1" className="inicio-draw-line" style={stagger(2)} />
          {points.map((point, index) => <g key={index} className="inicio-enter-fade" style={stagger(index)}><circle cx={point.x} cy={point.y} r={active === index ? 7 : 4} fill="#d5a2f5" fillOpacity={active === index ? '.2' : '.1'} /><circle cx={point.x} cy={point.y} r="2.7" fill="#19191c" stroke="#e9caff" strokeWidth="1.5" /><rect x={point.x - slot / 2} y="0" width={slot} height={height} fill="transparent" onPointerEnter={() => setActive(index)} onPointerDown={() => setActive(index)} /></g>)}
        </svg>
      )}
    </div>
  )
}


export function TrafficChart({ period }: { period: RegistrationPeriod }) {
  const data = DEMO_TRAFFIC[period]
  return (
    <IntervalChart
      groups={data.groups}
      slots={data.slots}
      values={data.values}
      max={data.max}
      ticks={[0, 60, 120, 180]}
      unit="visitantes"
      dateLabel={period === 'week' ? weekDayLabel : (group) => monthLabel(group, data.groups.length)}
      className="inicio-traffic-chart"
      ariaLabel={`Visitantes simultáneos de muestra por tramo ${period === 'week' ? 'de la semana' : 'de los últimos seis meses'}.`}
      initial={data.values.length - 1}
      area
      hideOnLeave
    />
  )
}
