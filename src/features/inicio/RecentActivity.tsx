import { Link } from 'react-router-dom'
import { numberFormat } from './demoData'
import { MonetizationFlow } from './MonetizationFlow'
import { useWebActivity } from './useWebActivity'

/** «+89K»: vistas en miles (o millones con un decimal). */
function compactViews(views: number) {
  return views >= 1_000_000 ? `${(views / 1_000_000).toFixed(1).replace('.0', '')}M` : `${Math.round(views / 1000)}K`
}

/** Datos reales de mangamukai.com: las cinco series más vistas, con el puesto dentro de la portada. */
export function RecentActivity() {
  const { data, error, loading, refresh } = useWebActivity()
  const top = data?.popular.slice(0, 5) ?? []
  const totalViews = top.reduce((sum, series) => sum + series.views, 0)

  return (
    <section className="inicio-card inicio-activity" aria-labelledby="inicio-activity-title" aria-busy={loading}>
      <div className="inicio-card-header">
        <div className="inicio-card-heading">
          <h2 id="inicio-activity-title" className="inicio-card-title">Series más vistas</h2>
          {top.length > 0 && <div className="inicio-card-stat" title={`${numberFormat.format(totalViews)} vistas acumuladas de estas ${top.length} series`}>+{compactViews(totalViews)} vistas</div>}
        </div>
      </div>
      {top.length ? (
        <ol className="inicio-top-covers" aria-label="Las cinco series más vistas">
          {top.map((series, index) => (
            <li key={series.id}>
              <Link to={`/mangas/${series.id}`} title={`${series.title} · ${numberFormat.format(series.views)} vistas`}>
                <img src={series.cover} alt={series.title} loading="lazy" />
                <span className="inicio-top-rank" aria-hidden="true">{index + 1}</span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <div className="inicio-activity-status" role="status">
          <span>{loading ? 'Consultando mangamukai.com…' : error ?? 'Sin datos por ahora'}</span>
          {!loading && <button type="button" onClick={refresh}>Reintentar</button>}
        </div>
      )}
      <MonetizationFlow />
    </section>
  )
}
