import { useState } from 'react'
import { AppIcon } from '@/components/AppIcon'
import { ICONS } from '@/icons'
import { NowPlayingCurtain } from '@/features/player/NowPlayingCurtain'
import { Waveform } from '@/features/player/Waveform'
import { useSystemAudio } from '@/features/player/useSystemAudio'

interface ControlProps {
  icon: string
  label: string
  onClick: () => void
  active?: boolean
  disabled?: boolean
  size?: string
}

function Control({ icon, label, onClick, active = false, disabled = false, size = 'size-5' }: ControlProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={[
        'rounded-md p-1.5 transition enabled:hover:bg-white/10 disabled:opacity-40',
        active ? 'text-fuchsia-400' : 'text-white',
      ].join(' ')}
    >
      <AppIcon icon={icon} className={size} />
    </button>
  )
}

/**
 * Bloque inferior del sidebar: la onda reacciona siempre al audio del equipo (se conecta sola)
 * y los controles mandan sobre lo que se esté reproduciendo en Windows (Spotify, navegador…).
 */
export function MusicPlayer() {
  const audio = useSystemAudio()
  const [hovered, setHovered] = useState(false)

  return (
    <div className="shrink-0">
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex h-[72px] items-center overflow-hidden bg-gradient-to-r from-white/12 to-white/8"
      >
        <Waveform
          analyser={audio.analyser}
          active={audio.connected}
          bars={64}
          className="h-[44px] w-full drop-shadow-[0_0_6px_rgba(217,70,239,0.55)]"
        />
        <NowPlayingCurtain open={hovered} info={audio.nowPlaying} />
      </div>

      <div className="flex h-14 items-center justify-center gap-2 border-r border-neutral-500/20 bg-neutral-950">
        <Control
          icon={ICONS.player.shuffle}
          label="Aleatorio"
          active={audio.shuffle === true}
          disabled={audio.shuffle === null}
          onClick={() => void audio.control('shuffle')}
        />
        <Control icon={ICONS.player.prev} label="Anterior" onClick={() => void audio.control('prev')} />
        <Control
          icon={audio.playing ? ICONS.player.pause : ICONS.player.play}
          label={audio.playing ? 'Pausar' : 'Reproducir'}
          size="size-6"
          onClick={() => void audio.control('playpause')}
        />
        <Control icon={ICONS.player.next} label="Siguiente" onClick={() => void audio.control('next')} />
        <Control
          icon={audio.muted ? ICONS.player.muted : ICONS.player.volume}
          label={audio.muted ? 'Activar sonido' : 'Silenciar'}
          active={audio.muted}
          onClick={() => void audio.control('mute')}
        />
      </div>
    </div>
  )
}
