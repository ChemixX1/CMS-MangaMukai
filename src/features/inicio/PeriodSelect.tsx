import { useEffect, useId, useRef, useState } from 'react'
import { AppIcon } from '@/components/AppIcon'
import type { RegistrationPeriod } from './demoData'

const OPTIONS = [{ value: 'week', label: 'Semanal' }, { value: 'month', label: 'Mensual' }] as const

export function PeriodSelect({ value, onChange, label = 'Período' }: { value: RegistrationPeriod; onChange: (value: RegistrationPeriod) => void; label?: string }) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const selected = OPTIONS.findIndex((option) => option.value === value)

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const choose = (index: number) => { onChange(OPTIONS[index]!.value); setOpen(false); trigger.current?.focus() }

  return (
    <div ref={root} className="inicio-period" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        className="inicio-period-trigger"
        onClick={() => { setActive(selected); setOpen(!open) }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setActive(open ? (active + (event.key === 'ArrowDown' ? 1 : -1) + OPTIONS.length) % OPTIONS.length : selected)
            setOpen(true)
          } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault(); setActive(event.key === 'Home' ? 0 : OPTIONS.length - 1); setOpen(true)
          } else if ((event.key === 'Enter' || event.key === ' ') && open) {
            event.preventDefault(); choose(active)
          } else if (event.key === 'Escape' && open) {
            event.preventDefault(); setOpen(false)
          } else if (event.key === 'Tab') setOpen(false)
        }}
      >
        {OPTIONS[selected]!.label}<AppIcon icon="fa6-solid:chevron-down" className={open ? 'inicio-period-chevron is-open' : 'inicio-period-chevron'} />
      </button>
      {open && (
        <div id={id} role="listbox" aria-label={label} className="inicio-period-options">
          {OPTIONS.map((option, index) => (
            <div
              key={option.value}
              id={`${id}-${index}`}
              role="option"
              aria-selected={value === option.value}
              className={`inicio-period-option${active === index ? ' is-active' : ''}`}
              onPointerEnter={() => setActive(index)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
            >
              {option.label}{value === option.value && <AppIcon icon="fa6-solid:check" className="size-2.5" />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
