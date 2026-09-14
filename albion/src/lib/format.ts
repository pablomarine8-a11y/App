const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
const nf1 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

/** 1 234 567 → "1.234.567" */
export const n = (v: number) => nf0.format(Math.round(v))

/** Prata abreviada: 1.234.567 → "1,23 M". Usado onde a coluna é estreita. */
export function silver(v: number): string {
  const a = Math.abs(v)
  const s = v < 0 ? '−' : ''
  if (a >= 1_000_000) return `${s}${nf1.format(a / 1_000_000)} M`
  if (a >= 10_000) return `${s}${nf0.format(a / 1000)} k`
  return `${s}${nf0.format(a)}`
}

/** Valor com sinal explícito, para lucro. */
export const signed = (v: number) => (v > 0 ? `+${n(v)}` : n(v))

export const pct = (v: number, digits = 1) =>
  `${v > 0 ? '+' : ''}${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(v)}%`

/**
 * Idade de uma cotação em horas. O AODP devolve timestamps UTC sem sufixo `Z`,
 * então precisamos marcá-los explicitamente antes de converter.
 */
export function ageHours(iso: string | null | undefined): number | null {
  if (!iso) return null
  const stamp = /[Zz]|[+-]\d{2}:?\d{2}$/.test(iso) ? iso : `${iso}Z`
  const t = Date.parse(stamp)
  if (Number.isNaN(t)) return null
  // O AODP usa 0001-01-01 para "nunca visto".
  if (t < Date.parse('2015-01-01T00:00:00Z')) return null
  return (Date.now() - t) / 3_600_000
}

export function ageLabel(h: number | null): string {
  if (h === null) return 'sem dado'
  if (h < 1) return `${Math.max(1, Math.round(h * 60))} min`
  if (h < 48) return `${Math.round(h)} h`
  return `${Math.round(h / 24)} d`
}

/** Verde até 1 h, âmbar até 12 h, vermelho depois — a idade decide se o flip é real. */
export function ageTone(h: number | null): 'fresh' | 'ok' | 'old' | 'neutral' {
  if (h === null) return 'neutral'
  if (h < 1) return 'fresh'
  if (h < 12) return 'ok'
  return 'old'
}
