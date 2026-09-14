import raw from '../data/catalog.json'

export type Category =
  | 'arma'
  | 'offhand'
  | 'cabeca'
  | 'peito'
  | 'botas'
  | 'capa'
  | 'bolsa'
  | 'montaria'
  | 'bruto'
  | 'refinado'
  | 'comida'
  | 'pocao'
  | 'artefato'
  | 'diario'
  | 'ferramenta'
  | 'fazenda'
  | 'livro'
  | 'outro'

export interface Item {
  /** ID base, sem encantamento (ex.: `T6_2H_AXE`). */
  id: string
  /** Nome em PT-BR, direto dos arquivos do jogo. */
  pt: string
  en: string
  tier: number
  cat: Category
  /** Maior encantamento publicado para este item (0 = não encanta). */
  maxEnch: number
  /** Família da arma (`axe`, `holystaff`…), vazio para o resto. */
  fam: string
  /** Chave normalizada para busca sem acento. */
  key: string
}

type Row = [string, string, string, number, string, number, string]

const strip = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

export const CATALOG: Item[] = (raw.items as Row[]).map(([id, pt, en, tier, cat, maxEnch, fam]) => ({
  id,
  pt,
  en,
  tier,
  cat: cat as Category,
  maxEnch,
  fam,
  key: `${strip(pt)} ${strip(en)} ${id.toLowerCase()}`,
}))

export const CATALOG_DATE: string = raw.generatedAt

const BY_ID = new Map(CATALOG.map((i) => [i.id, i]))

/** Categorias que o Mercado Negro compra (equipamento que cai de mobs). */
export const EQUIP_CATS: Category[] = ['arma', 'offhand', 'cabeca', 'peito', 'botas', 'capa', 'bolsa']

export const CAT_LABEL: Record<Category, string> = {
  arma: 'Armas',
  offhand: 'Off-hand',
  cabeca: 'Cabeça',
  peito: 'Peito',
  botas: 'Botas',
  capa: 'Capas',
  bolsa: 'Bolsas',
  montaria: 'Montarias',
  bruto: 'Recursos brutos',
  refinado: 'Recursos refinados',
  comida: 'Comida',
  pocao: 'Poções',
  artefato: 'Artefatos',
  diario: 'Diários',
  ferramenta: 'Ferramentas',
  fazenda: 'Fazenda',
  livro: 'Livros',
  outro: 'Outros',
}

/** `T6_2H_AXE@2` → `{ base: 'T6_2H_AXE', ench: 2 }` */
export function splitId(uniqueId: string): { base: string; ench: number } {
  const at = uniqueId.indexOf('@')
  if (at === -1) return { base: uniqueId, ench: 0 }
  return { base: uniqueId.slice(0, at), ench: Number(uniqueId.slice(at + 1)) || 0 }
}

export const withEnch = (base: string, ench: number) => (ench > 0 ? `${base}@${ench}` : base)

export function lookup(uniqueId: string): Item | undefined {
  // Recursos encantados têm ID próprio (T4_ORE_LEVEL1@1); tenta o ID inteiro
  // antes de cair no item-base.
  return BY_ID.get(uniqueId) ?? BY_ID.get(splitId(uniqueId).base)
}

/** Nome de exibição já com o encantamento (ex.: "Machado do Mestre .2"). */
export function displayName(uniqueId: string): string {
  const exact = BY_ID.get(uniqueId)
  if (exact) return exact.pt // já traz o encantamento no próprio nome

  const { base, ench } = splitId(uniqueId)
  const name = BY_ID.get(base)?.pt ?? base
  return ench > 0 ? `${name} .${ench}` : name
}

export function iconUrl(uniqueId: string, size = 64, quality = 1): string {
  return `https://render.albiononline.com/v1/item/${encodeURIComponent(uniqueId)}.png?size=${size}&quality=${quality}`
}

export interface SearchOpts {
  cats?: Category[]
  tiers?: number[]
  limit?: number
}

/**
 * Busca por nome PT/EN ou ID. Termos são combinados com "E", então
 * "machado mestre" encontra "Machado do Mestre".
 */
export function search(query: string, opts: SearchOpts = {}): Item[] {
  const { cats, tiers, limit = 40 } = opts
  const terms = strip(query.trim()).split(/\s+/).filter(Boolean)
  const catSet = cats?.length ? new Set(cats) : null
  const tierSet = tiers?.length ? new Set(tiers) : null

  const hits: { item: Item; score: number }[] = []
  for (const item of CATALOG) {
    if (catSet && !catSet.has(item.cat)) continue
    if (tierSet && !tierSet.has(item.tier)) continue
    if (terms.length && !terms.every((t) => item.key.includes(t))) continue

    // Prefixo do nome vale mais que ocorrência no meio; tier alto desempata.
    const namePt = strip(item.pt)
    const score = (terms.length && namePt.startsWith(terms[0]) ? 100 : 0) + item.tier
    hits.push({ item, score })
  }

  hits.sort((a, b) => b.score - a.score || a.item.pt.localeCompare(b.item.pt, 'pt-BR'))
  return hits.slice(0, limit).map((h) => h.item)
}

/**
 * Todos os IDs (com encantamentos) que batem com o filtro — entrada dos scanners.
 * Encantamentos que o item não tem são descartados para não gastar requisição.
 */
export function expand(cats: Category[], tiers: number[], enchants: number[]): string[] {
  const catSet = new Set(cats)
  const tierSet = new Set(tiers)
  const out: string[] = []
  for (const item of CATALOG) {
    if (!catSet.has(item.cat) || !tierSet.has(item.tier)) continue
    if (item.id.includes('@')) {
      // Recurso encantado: o nível já está no ID.
      if (enchants.includes(splitId(item.id).ench)) out.push(item.id)
      continue
    }
    for (const e of enchants) {
      if (e === 0 || e <= item.maxEnch) out.push(withEnch(item.id, e))
    }
  }
  return out
}
