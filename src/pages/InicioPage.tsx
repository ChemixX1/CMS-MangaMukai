import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'
import heroImg from '@/assets/hero-manga.png'
import toriiIcon from '@/assets/torii.svg'
import { CatalogRings, PublicationsChart, ReadingChart, TrafficChart } from '@/features/inicio/DashboardCharts'
import { DEMO_ACTIVITY, DEMO_CATALOG, DEMO_PUBLICATIONS, DEMO_READING, formatThousands, type ReadingPeriod } from '@/features/inicio/demoData'
import { PeriodSelect } from '@/features/inicio/PeriodSelect'
import { WeatherPanel } from '@/features/inicio/WeatherPanel'
import './inicio.css'

/** Inicio del diseño 1440 × 1025, integrado en los paneles compartidos de AppShell. */
export function InicioPage() {
  const [period, setPeriod] = useState<ReadingPeriod>('week')
  const reading = DEMO_READING[period]
  const total = reading.current.reduce((sum, value) => sum + value, 0)
  const previousTotal = reading.previous.reduce((sum, value) => sum + value, 0)
  const growth = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 }).format((total / previousTotal - 1) * 100)

  return (
    <div className="inicio-page">
      <div className="inicio-surface">
        <header className="inicio-heading">
          <div className="inicio-heading-title">
            <img src={toriiIcon} alt="" className="inicio-home-icon" />
            <h1>BIENVENIDO</h1>
          </div>
        </header>

        <div className="inicio-top-row">
          <section className="inicio-card inicio-welcome" aria-labelledby="inicio-welcome-title">
            <img src={heroImg} alt="" className="inicio-welcome-art" />
            <div className="inicio-welcome-shade" />
            <div className="inicio-welcome-content">
              <p className="inicio-greeting">Hola, Jose Manuel <span aria-hidden="true">✦</span></p>
              <h2 id="inicio-welcome-title">Tu universo manga,<br />en un solo lugar.</h2>
              <p>Una mirada a todo lo que ocurre en MangaMukai.</p>
              <Link to="/mangas" className="inicio-catalog-link">Explorar catálogo <AppIcon icon={ICONS.actions.chevronRight} className="size-2.5" /></Link>
            </div>
          </section>

          <WeatherPanel />
        </div>

        <div className="inicio-middle-row">
          <section className="inicio-card inicio-catalog" aria-labelledby="inicio-catalog-title">
            <h2 id="inicio-catalog-title" className="inicio-card-title">Resumen del catálogo</h2>
            <CatalogRings />
            <div className="inicio-legend inicio-catalog-legend">
              {DEMO_CATALOG.map((item) => <span key={item.label}><i style={{ background: item.color }} />{item.label}</span>)}
            </div>
          </section>

          <section className="inicio-card inicio-readings" aria-labelledby="inicio-readings-title">
            <div className="inicio-card-header">
              <div>
                <h2 id="inicio-readings-title" className="inicio-card-title">Resumen de lecturas</h2>
                <div className="inicio-legend"><span><i />Actual</span><span><i className="inicio-dot-muted" />Período anterior</span></div>
              </div>
              <PeriodSelect value={period} onChange={setPeriod} />
            </div>
            <div className="inicio-reading-summary"><strong>{formatThousands(total)}</strong><span>+{growth}% <AppIcon icon="fa6-solid:arrow-trend-up" className="size-3" /></span></div>
            <ReadingChart key={period} period={period} />
          </section>
        </div>

        <div className="inicio-bottom-row">
          <section className="inicio-card inicio-activity" aria-labelledby="inicio-activity-title">
            <div className="inicio-card-header">
              <h2 id="inicio-activity-title" className="inicio-card-title">Actividad reciente</h2>
              <Link to="/mangas" className="inicio-text-link">Ver mangas <AppIcon icon={ICONS.actions.chevronRight} className="size-2" /></Link>
            </div>
            <ul className="inicio-activity-list">
              {DEMO_ACTIVITY.map((item) => (
                <li key={item.title}>
                  <span className={`inicio-activity-icon inicio-activity-icon-${item.color}`}><AppIcon icon={item.icon} className="size-3.5" /></span>
                  <div><h3>{item.title}</h3><p>{item.detail}</p></div>
                  <span className="inicio-activity-time">{item.time}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="inicio-card inicio-publications" aria-labelledby="inicio-publications-title">
            <div className="inicio-card-header inicio-card-header-stat">
              <h2 id="inicio-publications-title" className="inicio-card-title">Publicación de capítulos</h2>
              <div className="inicio-small-stat"><strong>{DEMO_PUBLICATIONS.reduce((sum, item) => sum + item.count, 0)}</strong><span>capítulos este mes</span></div>
            </div>
            <PublicationsChart />
          </section>

          <section className="inicio-card inicio-traffic" aria-labelledby="inicio-traffic-title">
            <div className="inicio-card-header inicio-card-header-stat">
              <h2 id="inicio-traffic-title" className="inicio-card-title">Tráfico de la plataforma</h2>
              <div className="inicio-small-stat"><strong>155</strong><span>visitantes simultáneos</span></div>
            </div>
            <TrafficChart />
          </section>
        </div>
      </div>
    </div>
  )
}
