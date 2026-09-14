import { useState } from 'react'
import { AppIcon } from '@/components/AppIcon'
import bannerBackground from '@/assets/home-banner-background.png'
import bannerCharacter from '@/assets/home-banner-character.png'
import toriiIcon from '@/assets/torii.svg'
import { CatalogRings, PublicationsChart, RegistrationsChart, TrafficChart } from '@/features/inicio/DashboardCharts'
import { DEMO_CATALOG, DEMO_REGISTRATIONS, type RegistrationPeriod } from '@/features/inicio/demoData'
import { PeriodSelect } from '@/features/inicio/PeriodSelect'
import { WeatherPanel } from '@/features/inicio/WeatherPanel'
import { RecentActivity } from '@/features/inicio/RecentActivity'
import './inicio.css'

/** Inicio del diseño 1440 × 1025, integrado en los paneles compartidos de AppShell. */
export function InicioPage() {
  const [period, setPeriod] = useState<RegistrationPeriod>('week')
  const [trafficPeriod, setTrafficPeriod] = useState<RegistrationPeriod>('week')
  const registrations = DEMO_REGISTRATIONS[period]
  const total = registrations.current.reduce<number>((sum, value) => sum + value, 0)
  const previousTotal = registrations.previous.reduce<number>((sum, value) => sum + value, 0)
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
            <div className="inicio-banner-background" aria-hidden="true">
              <img src={bannerBackground} alt="" />
            </div>
            <div className="inicio-banner-brand">
              {/* Los destellos van dentro de cada línea para quedar pegados a las letras a cualquier ancho. */}
              <h2 id="inicio-welcome-title">
                <span>MANGA<i className="inicio-banner-flare inicio-banner-flare-right" aria-hidden="true" /></span>
                <span>MUKAI<i className="inicio-banner-flare inicio-banner-flare-left" aria-hidden="true" /></span>
              </h2>
            </div>
            <img src={bannerCharacter} alt="" className="inicio-banner-character" />
          </section>

          <WeatherPanel />
        </div>

        <div className="inicio-middle-row">
          <section className="inicio-card inicio-catalog" aria-labelledby="inicio-catalog-title">
            <h2 id="inicio-catalog-title" className="inicio-card-title">Resumen de la biblioteca</h2>
            <CatalogRings />
            <div className="inicio-legend inicio-catalog-legend">
              {DEMO_CATALOG.map((item) => <span key={item.label}><i style={{ background: item.color }} />{item.label}</span>)}
            </div>
          </section>

          <section className="inicio-card inicio-readings" aria-labelledby="inicio-readings-title">
            <div className="inicio-card-header">
              <div className="inicio-card-heading">
                <h2 id="inicio-readings-title" className="inicio-card-title">Resumen de registros web</h2>
                <div className="inicio-reading-summary" title="Variación frente al período anterior"><AppIcon icon="fa6-solid:arrow-trend-up" className="size-3.5" />+{growth}<b>%</b></div>
              </div>
              <PeriodSelect value={period} onChange={setPeriod} label="Período de registros" />
            </div>
            <div className="inicio-legend"><span><i />Registros</span><span><i className="inicio-dot-muted" />Media móvil</span></div>
            <RegistrationsChart key={period} period={period} />
          </section>
        </div>

        <div className="inicio-bottom-row">
          <RecentActivity />

          <section className="inicio-card inicio-publications" aria-labelledby="inicio-publications-title">
            <div className="inicio-card-header">
              <h2 id="inicio-publications-title" className="inicio-card-title">Publicación de capítulos</h2>
            </div>
            <PublicationsChart />
          </section>

          <section className="inicio-card inicio-traffic" aria-labelledby="inicio-traffic-title">
            <div className="inicio-card-header">
              <h2 id="inicio-traffic-title" className="inicio-card-title">Tráfico de la plataforma</h2>
              <PeriodSelect value={trafficPeriod} onChange={setTrafficPeriod} label="Período de tráfico" />
            </div>
            <TrafficChart key={trafficPeriod} period={trafficPeriod} />
          </section>
        </div>
      </div>
    </div>
  )
}
