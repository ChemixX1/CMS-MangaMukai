import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { AppIcon } from '@/components/AppIcon'
import { MarqueeText } from '@/components/MarqueeText'
import { StatusDot } from '@/components/StatusDot'
import { ICONS } from '@/icons'
import { MANGA_STATUS_LABEL, MANGA_TYPE_LABEL, type MangaType } from '@/data/mangas'
import { useMangaDetail } from '@/features/mangas/useMangaDetail'

const TYPE_DOT_CLASS: Record<MangaType, string> = {
  manga: 'bg-manga',
  manhwa: 'bg-manhwa',
  manhua: 'bg-manhua',
  comic: 'bg-slate-500',
}

/** Formatea números grandes al estilo del diseño (30K). */
function compact(n: number | null): string {
  if (n === null) return '—'
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`
  return String(n)
}

function SectionTitle({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <h2 className={['font-display text-xl leading-6 text-white', className].join(' ')}>{children}</h2>
}

interface ActionButtonProps {
  icon: string
  label: string
  variant: 'outline' | 'light' | 'accent'
  onClick?: () => void
}

function ActionButton({ icon, label, variant, onClick }: ActionButtonProps) {
  // Sangrías del diseño: el icono de cada botón está a distinta distancia del borde.
  const styles = {
    outline: 'border border-white bg-transparent pl-9 text-white hover:bg-white/10',
    light: 'bg-white pl-2.5 text-black hover:bg-zinc-200',
    accent: 'bg-pink-600 pl-7 text-white hover:bg-pink-500',
  }[variant]
  return (
    <button
      type="button"
      onClick={onClick}
      className={['flex h-14 w-48 items-center gap-2.5 rounded-xl text-lg whitespace-nowrap transition', styles].join(' ')}
    >
      <AppIcon icon={icon} className="size-5 shrink-0" />
      <span>{label}</span>
    </button>
  )
}

export function MangaDetailPage() {
  const { id } = useParams()
  const numericId = Number(id)
  if (!Number.isInteger(numericId) || numericId <= 0) return <Navigate to="/mangas" replace />
  return <MangaDetail key={numericId} id={numericId} />
}

function MangaDetail({ id }: { id: number }) {
  const navigate = useNavigate()
  const { manga, chapters, commentCount, loading, error } = useMangaDetail(id)


  const goBack = () => navigate('/mangas')

  if (error) {
    return (
      <Panel onBack={goBack}>
        <div className="flex flex-col items-center gap-4 py-32 text-center">
          <p className="text-sm text-zinc-300">No se pudo cargar la serie.</p>
          <p className="text-xs text-zinc-500">{error}</p>
        </div>
      </Panel>
    )
  }

  if (loading || !manga) {
    return (
      <Panel onBack={goBack}>
        <div className="flex animate-pulse gap-[35px] pt-[97px]">
          <div className="min-w-0 flex-1 space-y-6">
            <div className="h-9 w-40 rounded bg-neutral-700/60" />
            <div className="h-12 rounded-md bg-neutral-700/60" />
            <div className="h-60 rounded-md bg-neutral-700/60" />
          </div>
          <div className="h-[427px] w-[302px] shrink-0 rounded bg-neutral-700/60" />
        </div>
      </Panel>
    )
  }

  // El color se conoce; "Estreno" todavía no existe en la API, así que se muestra apagado.
  const premiere = false
  const color = manga.color === 'color'

  return (
    <Panel onBack={goBack}>
      {/* Cabecera: ID y acciones */}
      <div className="flex items-start justify-between pt-[59px]">
        <p className="mt-7 pl-[3px] font-numeric text-xl leading-9 text-white uppercase">ID {manga.id}</p>
        <div className="flex items-center gap-2">
          <ActionButton icon={ICONS.detail.seo} label="AIOSEO" variant="outline" />
          <ActionButton icon={ICONS.detail.newChapter} label="Nuevo capítulo" variant="light" />
          <ActionButton icon={ICONS.detail.edit} label="Editar serie" variant="accent" />
        </div>
      </div>

      <div className="mt-[38px] flex gap-[35px]">
        {/* Columna izquierda: crece con la ventana */}
        <div className="min-w-0 flex-1">
          <SectionTitle>Título de la serie</SectionTitle>
          <div className="mt-2 flex h-12 items-center rounded-md bg-neutral-700 px-[9px] text-xl font-normal text-white">
            <span className="truncate" title={manga.title}>
              {manga.title}
            </span>
          </div>

          <SectionTitle className="mt-[25px]">Descripción de la serie</SectionTitle>
          <div className="mt-[17px] h-60 overflow-y-auto rounded-md bg-neutral-700 px-4 py-[21px] text-justify text-base leading-6 font-medium whitespace-pre-line text-white">
            {manga.description || <span className="text-zinc-500">Sin descripción</span>}
          </div>

          <SectionTitle className="mt-[20px]">Tags de la serie</SectionTitle>
          <ul className="mt-[19px] flex flex-wrap gap-x-[6px] gap-y-[3px]">
            {manga.genres.length > 0 ? (
              manga.genres.map((genre) => (
                <li
                  key={genre}
                  className="flex h-11 w-32 items-center rounded-[10px] bg-neutral-700 px-3 text-base leading-6 font-medium text-white"
                >
                  <MarqueeText text={genre} className="w-full text-center" />
                </li>
              ))
            ) : (
              <li className="text-sm text-zinc-500">Sin tags</li>
            )}
          </ul>

          <SectionTitle className="mt-[24px]">Publicación de la serie</SectionTitle>
          <dl className="mt-[20px] space-y-[4px]">
            <InfoRow icon={ICONS.detail.type} label="Tipo">
              <span className={['mr-2.5 inline-block size-4 rounded-full', TYPE_DOT_CLASS[manga.type]].join(' ')} />
              {MANGA_TYPE_LABEL[manga.type]}
            </InfoRow>
            <InfoRow icon={ICONS.detail.studio} label="Estudio">
              {manga.studio || '—'}
            </InfoRow>
            <InfoRow icon={ICONS.detail.platform} label="Plataforma">
              {manga.platform || '—'}
            </InfoRow>
            <InfoRow icon={ICONS.detail.published} label="Publicación">
              {manga.publishedLabel || '—'}
            </InfoRow>
          </dl>
        </div>

        {/* Columna derecha: ancho fijo, pegada al borde */}
        <div className="w-[302px] shrink-0">
          <SectionTitle>Portada de la serie</SectionTitle>
          <div className="relative mt-2 h-[427px] w-[302px]">
            <img
              src={manga.cover}
              alt={`Portada de ${manga.title}`}
              className="size-full rounded bg-neutral-900 object-cover"
            />
            {/* Estado de la serie, en la esquina inferior derecha de la portada */}
            <span className="absolute right-3 bottom-2 flex h-8 items-center gap-2 rounded-lg bg-neutral-800/90 px-[7px] pr-3 shadow-chip">
              <StatusDot status={manga.status} className="size-3" />
              <span className="font-label text-sm text-white">{MANGA_STATUS_LABEL[manga.status]}</span>
            </span>
          </div>

          <div className="mt-[10px] flex gap-[10px]">
            <Flag icon={ICONS.detail.premiere} iconClass="text-yellow-400" label="Estreno" on={premiere} className="bg-purple-600" />
            <Flag icon={ICONS.detail.color} label={color ? 'Color' : 'B&N'} on={color} className="bg-blue-600" />
          </div>

          <SectionTitle className="mt-[19px]">Datos de la serie</SectionTitle>
          {/* Mismo ancho que la portada: los números quedan alineados con su borde derecho */}
          <dl className="mt-[17px] w-[302px]">
            <StatRow label="Total de capítulos" value={String(chapters.length)} />
            <StatRow label="Visualizaciones" value={compact(manga.views)} />
            <StatRow label="Likes" value={compact(null)} />
            <StatRow label="Guardados" value={compact(null)} />
            <StatRow label="Comentarios" value={compact(commentCount)} />
          </dl>
        </div>
      </div>
    </Panel>
  )
}

function Panel({ children, onBack }: { children: React.ReactNode; onBack: () => void }) {
  return (
    <div className="flex flex-1 flex-col px-[11px] pt-2 pb-2">
      <section className="relative flex-1 rounded-2xl bg-neutral-800 pr-[18px] pb-10 pl-[38px]">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver a Mangas"
          className="absolute top-[18px] left-[14px] rounded-md p-2 text-white transition hover:bg-white/10"
        >
          <AppIcon icon={ICONS.detail.back} className="size-7" />
        </button>
        {children}
      </section>
    </div>
  )
}

/** Indicador de estado (Estreno / Color) tal como lo pinta el diseño; apagado = atenuado. */
function Flag({
  icon,
  iconClass = '',
  label,
  on,
  className,
}: {
  icon: string
  iconClass?: string
  label: string
  on: boolean
  className: string
}) {
  return (
    <span
      aria-label={`${label}: ${on ? 'sí' : 'no'}`}
      className={[
        'flex h-11 w-36 items-center justify-center gap-2 text-base font-medium text-white',
        className,
        on ? '' : 'opacity-45 grayscale-[0.4]',
      ].join(' ')}
    >
      <AppIcon icon={icon} className={['size-6', iconClass].join(' ')} />
      {label}
    </span>
  )
}

function InfoRow({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex h-9 items-center">
      <dt className="flex w-[184px] shrink-0 items-center gap-[7px] pl-[3px] text-xl font-normal text-white">
        <AppIcon icon={icon} className="size-6 shrink-0" />
        {label}
      </dt>
      <dd className="flex h-9 min-w-0 flex-1 items-center rounded-md bg-neutral-700 px-[9px] text-xl font-semibold text-white">
        <span className="truncate">{children}</span>
      </dd>
    </div>
  )
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex h-8 items-center justify-between text-xl font-normal text-white">
      <dt>{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  )
}
