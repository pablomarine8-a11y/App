import type { ChangeEvent, ReactNode } from 'react'
import { ageLabel, ageTone } from '../lib/format'

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </div>
  )
}

export function NumberInput({
  value,
  onChange,
  min = 0,
  step = 1,
  suffix,
}: {
  value: number
  onChange: (v: number) => void
  min?: number
  step?: number
  suffix?: string
}) {
  return (
    <div style={{ position: 'relative' }}>
      <input
        className="input"
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : ''}
        min={min}
        step={step}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          const v = e.target.valueAsNumber
          onChange(Number.isNaN(v) ? 0 : v)
        }}
        style={suffix ? { paddingRight: 44 } : undefined}
      />
      {suffix && (
        <span
          className="dim"
          style={{
            position: 'absolute',
            right: 11,
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: 12,
            pointerEvents: 'none',
          }}
        >
          {suffix}
        </span>
      )}
    </div>
  )
}

export function Select<T extends string | number>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
}) {
  return (
    <select
      className="select"
      value={String(value)}
      onChange={(e) => {
        const picked = options.find((o) => String(o.value) === e.target.value)
        if (picked) onChange(picked.value)
      }}
    >
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  )
}

/** Grupo de chips multi-seleção. */
export function ChipGroup<T extends string | number>({
  options,
  selected,
  onChange,
  min = 1,
}: {
  options: { value: T; label: string }[]
  selected: T[]
  onChange: (v: T[]) => void
  /** Quantos itens precisam continuar marcados. */
  min?: number
}) {
  const toggle = (v: T) => {
    const has = selected.includes(v)
    if (has && selected.length <= min) return
    onChange(has ? selected.filter((x) => x !== v) : [...selected, v])
  }
  return (
    <div className="chips">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          className={`chip${selected.includes(o.value) ? ' on' : ''}`}
          onClick={() => toggle(o.value)}
          aria-pressed={selected.includes(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Stat({ k, v, s, tone }: { k: string; v: ReactNode; s?: string; tone?: 'up' | 'down' }) {
  return (
    <div className="stat">
      <span className="stat__k">{k}</span>
      <span className={`stat__v${tone ? ` ${tone}` : ''}`}>{v}</span>
      {s && <span className="stat__s">{s}</span>}
    </div>
  )
}

/** Selo de frescor da cotação — a informação que evita flip fantasma. */
export function AgeBadge({ hours }: { hours: number | null }) {
  const tone = ageTone(hours)
  return <span className={`badge badge--${tone}`}>{ageLabel(hours)}</span>
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children}
    </div>
  )
}

export function Alert({
  kind = 'info',
  children,
}: {
  kind?: 'info' | 'warn' | 'err'
  children: ReactNode
}) {
  return <div className={`alert alert--${kind}`}>{children}</div>
}

export function Progress({ value }: { value: number }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={Math.round(value * 100)}>
      <i style={{ width: `${Math.min(100, value * 100)}%` }} />
    </div>
  )
}
