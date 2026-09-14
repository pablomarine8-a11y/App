/**
 * Fórmulas de mercado do Albion Online.
 *
 * Duas taxas importam:
 *  • Imposto de venda — cobrado quando a venda acontece. 8 % normal, 4 % com Premium.
 *  • Taxa de montagem — 2,5 % do valor listado, paga na hora de criar a ordem e
 *    não devolvida se a ordem não vender.
 *
 * Comprar de uma ordem de venda (compra instantânea) não tem taxa.
 */

export interface Taxes {
  /** Fração, ex.: 0.04 para 4 %. */
  salesTax: number
  /** Fração, ex.: 0.025 para 2,5 %. */
  setupFee: number
}

export const PREMIUM_TAX = 0.04
export const FREE_TAX = 0.08
export const SETUP_FEE = 0.025

export const taxesFor = (premium: boolean): Taxes => ({
  salesTax: premium ? PREMIUM_TAX : FREE_TAX,
  setupFee: SETUP_FEE,
})

/** Venda instantânea numa ordem de compra existente: só o imposto de venda. */
export const netInstantSell = (price: number, t: Taxes) => price * (1 - t.salesTax)

/** Criar a própria ordem de venda: taxa de montagem + imposto quando vender. */
export const netSellOrder = (price: number, t: Taxes) => price * (1 - t.salesTax - t.setupFee)

/** Compra instantânea numa ordem de venda: sem taxa. */
export const costInstantBuy = (price: number) => price

/** Criar a própria ordem de compra: paga a taxa de montagem por cima. */
export const costBuyOrder = (price: number, t: Taxes) => price * (1 + t.setupFee)

export type SellMode = 'instant' | 'order'
export type BuyMode = 'instant' | 'order'

export const roi = (profit: number, cost: number) => (cost > 0 ? (profit / cost) * 100 : 0)

/* ─────────────────────────── refino ─────────────────────────── */

/**
 * Taxa de retorno de recursos.
 *
 * O jogo soma "pontos de bônus" e converte com  RRR = 1 − 100 / (100 + Σ).
 * Base 18 → 15,2 %. Cidade com bônus do material +40 → 36,7 %.
 * Foco +59 → 43,5 % sozinho, 53,9 % somado ao bônus da cidade.
 */
export const RRR_BASE = 18
export const RRR_CITY_BONUS = 40
export const RRR_FOCUS = 59

export const returnRate = (bonusPoints: number) => 1 - 100 / (100 + bonusPoints)

export function rrrPoints(opts: { cityBonus: boolean; focus: boolean; extra?: number }) {
  return (
    RRR_BASE +
    (opts.cityBonus ? RRR_CITY_BONUS : 0) +
    (opts.focus ? RRR_FOCUS : 0) +
    (opts.extra ?? 0)
  )
}

/** Receita de refino: quantos brutos do tier + quantos refinados do tier abaixo. */
export const REFINE_RECIPE: Record<number, { raw: number; lower: number }> = {
  2: { raw: 1, lower: 0 },
  3: { raw: 2, lower: 1 },
  4: { raw: 2, lower: 2 },
  5: { raw: 3, lower: 2 },
  6: { raw: 4, lower: 2 },
  7: { raw: 5, lower: 2 },
  8: { raw: 5, lower: 2 },
}

export interface RefineLine {
  key: string
  label: string
  /** Sufixo do ID do recurso bruto. */
  raw: string
  /** Sufixo do ID do recurso refinado. */
  refined: string
  /** Cidade com +40 de bônus de refino para este material. */
  bonusCity: string
}

export const REFINE_LINES: RefineLine[] = [
  { key: 'metal', label: 'Metal', raw: 'ORE', refined: 'METALBAR', bonusCity: 'Thetford' },
  { key: 'wood', label: 'Madeira', raw: 'WOOD', refined: 'PLANKS', bonusCity: 'Fort Sterling' },
  { key: 'leather', label: 'Couro', raw: 'HIDE', refined: 'LEATHER', bonusCity: 'Martlock' },
  { key: 'cloth', label: 'Tecido', raw: 'FIBER', refined: 'CLOTH', bonusCity: 'Lymhurst' },
  { key: 'stone', label: 'Pedra', raw: 'ROCK', refined: 'STONEBLOCK', bonusCity: 'Bridgewatch' },
]

/**
 * ID de um recurso. Encantados têm ID próprio: T4_ORE_LEVEL1@1.
 */
export function resourceId(suffix: string, tier: number, ench: number): string {
  return ench > 0 ? `T${tier}_${suffix}_LEVEL${ench}@${ench}` : `T${tier}_${suffix}`
}

export interface RefineInput {
  tier: number
  rawPrice: number
  lowerPrice: number
  outputPrice: number
  /** Taxa de uso da estação, em prata por unidade produzida. */
  stationFee: number
  returnRate: number
  taxes: Taxes
  sellMode: SellMode
}

export interface RefineResult {
  rawQty: number
  lowerQty: number
  /** Quantidade efetiva depois do retorno de recursos. */
  rawEff: number
  lowerEff: number
  matCost: number
  totalCost: number
  revenue: number
  profit: number
  roi: number
}

/**
 * Lucro por unidade refinada. O retorno de recursos devolve material ao estoque,
 * o que equivale a precisar de `quantidade × (1 − taxa de retorno)` por unidade.
 */
export function refine(input: RefineInput): RefineResult {
  const recipe = REFINE_RECIPE[input.tier] ?? { raw: 0, lower: 0 }
  const keep = 1 - input.returnRate

  const rawEff = recipe.raw * keep
  const lowerEff = recipe.lower * keep
  const matCost = rawEff * input.rawPrice + lowerEff * input.lowerPrice
  const totalCost = matCost + input.stationFee

  const revenue =
    input.sellMode === 'instant'
      ? netInstantSell(input.outputPrice, input.taxes)
      : netSellOrder(input.outputPrice, input.taxes)

  const profit = revenue - totalCost
  return {
    rawQty: recipe.raw,
    lowerQty: recipe.lower,
    rawEff,
    lowerEff,
    matCost,
    totalCost,
    revenue,
    profit,
    roi: roi(profit, totalCost),
  }
}
