import type { ReactNode } from 'react'
import Icon from './Icon'

/* Small, reusable building blocks. Only components are exported from this file. */

export function IconButton({
  icon,
  label,
  onClick,
  active,
  className = '',
}: {
  icon: string
  label: string
  onClick?: () => void
  active?: boolean
  className?: string
}) {
  return (
    <button type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${
        active ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface text-ink'
      } ${className}`}
    >
      <Icon name={icon} size={20} />
    </button>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex items-center justify-between gap-3 px-1">
      <h2 className="text-[17px] font-bold tracking-tight">{children}</h2>
      {action}
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className = '',
}: {
  value: T
  options: { value: T; label: ReactNode }[]
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div className={`flex rounded-2xl border border-line bg-surface p-1 ${className}`} role="tablist">
      {options.map((o) => (
        <button type="button"
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-colors ${
            value === o.value ? 'bg-ink text-bg' : 'text-ink-2'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  step = 1,
  suffix = '',
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
}) {
  return (
    <div className="flex shrink-0 items-center gap-0.5 rounded-2xl border border-line bg-surface-2 p-1">
      <button type="button"
        onClick={() => onChange(Math.max(min, value - step))}
        disabled={value <= min}
        aria-label="Decrease"
        className="pressable flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-ink disabled:opacity-35"
      >
        <Icon name="minus" size={18} />
      </button>
      <span className="num min-w-[3rem] text-center text-base font-bold">
        {value}
        {suffix}
      </span>
      <button type="button"
        onClick={() => onChange(Math.min(max, value + step))}
        disabled={value >= max}
        aria-label="Increase"
        className="pressable flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-ink disabled:opacity-35"
      >
        <Icon name="plus" size={18} />
      </button>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: string
  title: string
  text?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/20 text-accent-text">
        <Icon name={icon} size={26} />
      </div>
      <p className="text-base font-bold">{title}</p>
      {text && <p className="mt-1 max-w-[18rem] text-sm leading-relaxed text-ink-2">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = '',
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`pressable flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-accent text-[15px] font-bold text-on-accent disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  onClick,
  className = '',
  danger,
}: {
  children: ReactNode
  onClick?: () => void
  className?: string
  danger?: boolean
}) {
  return (
    <button type="button"
      onClick={onClick}
      className={`pressable flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface-2 px-4 text-sm font-semibold ${
        danger ? 'text-st-absent' : 'text-ink'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string
  hint?: ReactNode
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div className="mb-4 min-w-0">
      <div className="mb-1.5 flex items-baseline justify-between gap-2 px-1">
        <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink-2">
          {label}
        </label>
        {hint && <span className="text-[11px] font-medium text-ink-3">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

export function Chip({
  children,
  active,
  onClick,
  className = '',
}: {
  children: ReactNode
  active?: boolean
  onClick?: () => void
  className?: string
}) {
  return (
    <button type="button"
      onClick={onClick}
      className={`pressable flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-semibold ${
        active ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface text-ink-2'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export function Avatar({ name, photo, size = 44 }: { name?: string; photo?: string; size?: number }) {
  const initials = name
    ? name
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : ''
  return (
    <div
      className="hero-gradient flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {photo ? (
        <img src={photo} alt="" className="h-full w-full object-cover" />
      ) : initials ? (
        initials
      ) : (
        <Icon name="user" size={size * 0.45} />
      )}
    </div>
  )
}
