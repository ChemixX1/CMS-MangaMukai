import { Icon } from '@iconify/react'

interface AppIconProps {
  icon: string
  className?: string
}

/** Icono de Iconify; hereda el color del texto (currentColor). */
export function AppIcon({ icon, className }: AppIconProps) {
  return <Icon icon={icon} className={className} aria-hidden />
}
