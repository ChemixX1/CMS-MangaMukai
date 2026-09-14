import { MarqueeText } from '@/components/MarqueeText'

interface NowPlayingCurtainProps {
  open: boolean
  info: NowPlaying | null
}

/** Cortina que baja sobre la onda al pasar el ratón: título y artista de lo que suena en el equipo. */
export function NowPlayingCurtain({ open, info }: NowPlayingCurtainProps) {
  return (
    <div
      aria-hidden={!open}
      className={[
        'absolute inset-0 flex flex-col justify-center bg-neutral-950/95 px-4 transition-transform duration-300 ease-out',
        open ? 'translate-y-0' : '-translate-y-full',
      ].join(' ')}
    >
      {info ? (
        <>
          <MarqueeText text={info.title} className="text-sm font-semibold text-white" />
          {info.artist && <MarqueeText text={info.artist} className="text-xs text-zinc-400" />}
        </>
      ) : (
        <p className="text-sm text-zinc-400">Nada sonando en el equipo</p>
      )}
    </div>
  )
}
