import type { MangaStatus } from '@/data/mangas'

const STATUS_DOT_CLASS: Record<MangaStatus, string> = {
  ongoing: 'bg-green-600 text-green-500',
  paused: 'bg-red-600 text-red-500',
  progress: 'bg-amber-500 text-amber-400',
  completed: 'bg-sky-500 text-sky-400',
}

interface StatusDotProps {
  status: MangaStatus
  /** Clases de tamaño (size-2, size-3…). */
  className?: string
}

/** Punto de estado de una serie; parpadea con un halo del mismo color. */
export function StatusDot({ status, className = 'size-2' }: StatusDotProps) {
  return (
    <span
      aria-hidden
      className={[
        'inline-block shrink-0 rounded-full shadow-[0_0_6px_currentColor] [animation:blink_1.4s_ease-in-out_infinite]',
        STATUS_DOT_CLASS[status],
        className,
      ].join(' ')}
    />
  )
}
