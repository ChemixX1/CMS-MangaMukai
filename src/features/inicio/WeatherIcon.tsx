import { useId } from 'react'
import type { WeatherKind } from '@/data/weather'

/** Iconos locales con volumen suave; el símbolo sigue el estado real del pronóstico. */
export function WeatherIcon({ kind, isNight = false, className }: { kind: WeatherKind; isNight?: boolean; className?: string }) {
  const id = useId()
  const hasSun = kind === 'clear' || kind === 'partly-cloudy'
  const hasCloud = kind !== 'clear'
  const wet = kind === 'rain' || kind === 'snow' || kind === 'storm'
  const cloud = 'M44 143C22 143 9 130 11 111C12 97 21 86 35 83C37 56 57 40 81 42C103 42 119 54 124 74C137 64 155 68 163 78C181 88 186 108 178 125C173 138 161 144 144 144Z'

  return (
    <svg viewBox="0 0 210 170" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-sun`} cx="33%" cy="24%" r="78%"><stop stopColor="#fff5a6" /><stop offset="0.48" stopColor="#ffe568" /><stop offset="0.82" stopColor="#ffd13c" /><stop offset="1" stopColor="#eeb12c" /></radialGradient>
        <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff49b" /><stop offset="0.5" stopColor="#ffdc49" /><stop offset="1" stopColor="#f5b72b" /></linearGradient>
        <radialGradient id={`${id}-cloud`} cx="35%" cy="15%" r="88%"><stop stopColor="#fff" /><stop offset="0.42" stopColor="#eaf3fc" /><stop offset="0.74" stopColor="#c9ddee" /><stop offset="1" stopColor="#93b1ce" /></radialGradient>
        <radialGradient id={`${id}-puff`} cx="45%" cy="22%" r="78%"><stop stopColor="#f0f7ff" /><stop offset="0.65" stopColor="#d6e6f5" stopOpacity="0.6" /><stop offset="1" stopColor="#9dbad8" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.6" stopColor="#91b1d0" stopOpacity="0" /><stop offset="1" stopColor="#7e9ebd" stopOpacity="0.5" /></linearGradient>
        <linearGradient id={`${id}-moon`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f2e9ff" /><stop offset="1" stopColor="#baa4de" /></linearGradient>
        <clipPath id={`${id}-clip`}><path d={cloud} /></clipPath>
      </defs>
      {hasSun && (
        <g transform={hasCloud ? undefined : 'translate(-29 10)'}>
          {isNight ? <path d="M148 21C125 12 104 29 104 53C104 80 136 96 157 77C127 81 111 40 148 21Z" fill={`url(#${id}-moon)`} /> : <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => <rect key={angle} x="131" y="1" width="11" height="21" rx="5.5" transform={`rotate(${angle} 136.5 66)`} fill={`url(#${id}-ray)`} />)}
            <circle cx="136.5" cy="66" r="41" fill={`url(#${id}-sun)`} />
            <circle cx="136.5" cy="66" r="40" fill="none" stroke="#fff0a4" strokeOpacity="0.25" />
          </>}
        </g>
      )}
      {hasCloud && (
        <g transform={wet || kind === 'fog' ? 'translate(8 -4) scale(.92)' : 'translate(6 0)'}>
          <path d={cloud} fill={`url(#${id}-cloud)`} />
          <g clipPath={`url(#${id}-clip)`}>
            <ellipse cx="137" cy="108" rx="46" ry="44" fill={`url(#${id}-puff)`} />
            <path d={cloud} fill={`url(#${id}-edge)`} />
          </g>
        </g>
      )}
      {(kind === 'rain' || kind === 'storm') && [61, 95, 129].map((x) => <path key={x} d={`M${x} 139l-5 13`} stroke="#a6bce5" strokeWidth="6" strokeLinecap="round" />)}
      {kind === 'snow' && [60, 96, 132].map((x) => <g key={x} stroke="#e5f0fc" strokeWidth="2.5" strokeLinecap="round"><path d={`M${x - 5} 150h10m-5 -5v10m-4 -9l8 8m-8 0l8 -8`} /></g>)}
      {kind === 'storm' && <path d="M115 121H101L95 141H105L99 160L123 133H110Z" fill="#ffdc58" />}
      {kind === 'fog' && <path d="M45 136h101M57 147h75M70 158h60" stroke="#c3d1e2" strokeWidth="5" strokeLinecap="round" />}
      {kind === 'unknown' && <text x="103" y="111" textAnchor="middle" fill="#7d8ea7" fontSize="32">?</text>}
    </svg>
  )
}
