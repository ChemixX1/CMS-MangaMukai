import { Link } from 'react-router-dom'
import { numberFormat } from './demoData'
import { useWebActivity } from './useWebActivity'

/** Datos reales de mangamukai.com: las cinco series más vistas, con el puesto dentro de la portada. */
export function RecentActivity() {
  const { data, error, loading, refresh } = useWebActivity()
  const top = data?.popular.slice(0, 5) ?? []

  return (
    <section className="inicio-card inicio-activity" aria-labelledby="inicio-activity-title" aria-busy={loading}>
      <div className="inicio-card-header">
        <h2 id="inicio-activity-title" className="inicio-card-title">Series más vistas</h2>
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
    </section>
  )
}
