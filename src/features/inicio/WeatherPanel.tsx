import { WeatherIcon } from './WeatherIcon'
import { useLimaWeather } from './useLimaWeather'

const dayName = new Intl.DateTimeFormat('es-PE', { weekday: 'long', timeZone: 'America/Lima' })
const timeFormat = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Lima' })

export function WeatherPanel() {
  const { data, error, loading, refresh } = useLimaWeather()
  return (
    <section className="inicio-card inicio-weather" aria-labelledby="inicio-weather-title" aria-busy={loading}>
      <h2 id="inicio-weather-title">Ciudad de Lima</h2>
      {/* Crédito exigido por la licencia CC BY 4.0 de MET Norway, sin ocupar espacio en la tarjeta. */}
      <p className="inicio-weather-description" aria-live="polite" title={data ? `Previsión para Lima · datos de MET Norway (CC BY 4.0)${error ? ' · sin actualizar' : ''}` : undefined}>{data?.condition.label ?? (loading ? 'Consultando el clima…' : 'Clima no disponible')}</p>
      <div className="inicio-temperature" title={data ? `Temperatura prevista para las ${timeFormat.format(new Date(data.time))} en Lima` : undefined}>
        {data ? Math.round(data.temperature) : '—'}<span>°C</span>
      </div>
      {data ? <WeatherIcon kind={data.condition.kind} isNight={data.condition.isNight} className="inicio-weather-art" /> : <div className="inicio-weather-art inicio-weather-pending" aria-hidden="true">☁</div>}
      {data ? (
        <div className="inicio-forecast" aria-label="Pronóstico de los próximos cinco días en Lima">
          {data.days.map((day) => {
            const label = dayName.format(new Date(`${day.date}T12:00:00-05:00`))
            return (
              <div className="inicio-forecast-day" key={day.date} title={`${label} ${day.date}: ${day.condition.label}. Máxima prevista ${Math.round(day.high)} °C, mínima ${Math.round(day.low)} °C`}>
                <span>{label}</span>
                <WeatherIcon kind={day.condition.kind} isNight={false} />
                <strong>{Math.round(day.high)}<small>°C</small></strong>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="inicio-weather-status" role="status">
          <span>{loading ? 'Cargando pronóstico…' : error}</span>
          {!loading && <button type="button" onClick={refresh}>Reintentar</button>}
        </div>
      )}
    </section>
  )
}
