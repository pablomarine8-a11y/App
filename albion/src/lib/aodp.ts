/**
 * Cliente do Albion Online Data Project (albion-online-data.com).
 *
 * É uma API pública, gratuita e com CORS liberado — o site fala com ela direto
 * do navegador, sem backend nem chave. Os preços vêm de jogadores rodando o
 * cliente de captura do projeto, então *sempre* olhe a idade da cotação antes
 * de mover prata.
 */

export type Region = 'west' | 'europe' | 'east'

export const REGIONS: { id: Region; label: string; host: string }[] = [
  { id: 'west', label: 'Américas', host: 'https://west.albion-online-data.com' },
  { id: 'europe', label: 'Europa', host: 'https://europe.albion-online-data.com' },
  { id: 'east', label: 'Ásia', host: 'https://east.albion-online-data.com' },
]

export const BLACK_MARKET = 'Black Market'

export const CITIES = [
  'Caerleon',
  'Bridgewatch',
  'Fort Sterling',
  'Lymhurst',
  'Martlock',
  'Thetford',
  'Brecilien',
] as const

export type City = (typeof CITIES)[number]

export const QUALITIES = [
  { id: 1, label: 'Normal' },
  { id: 2, label: 'Boa' },
  { id: 3, label: 'Excelente' },
  { id: 4, label: 'Excepcional' },
  { id: 5, label: 'Obra-prima' },
] as const

export interface PriceRow {
  item_id: string
  city: string
  quality: number
  /** Menor ordem de venda: o que você paga para comprar na hora. */
  sell_price_min: number
  sell_price_min_date: string
  sell_price_max: number
  sell_price_max_date: string
  /** Maior ordem de compra: o que você recebe vendendo na hora. */
  buy_price_min: number
  buy_price_min_date: string
  buy_price_max: number
  buy_price_max_date: string
}

const host = (region: Region) => REGIONS.find((r) => r.id === region)!.host

/** Lotes de 200 IDs mantêm a URL em ~4,5 kB — bem dentro do que o servidor aceita. */
const BATCH = 200
const CONCURRENCY = 4

function chunk<T>(list: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  return out
}

async function getJson(url: string, tries = 3): Promise<PriceRow[]> {
  let lastErr: unknown
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } })
      if (res.status === 429) {
        // limite de taxa do AODP: espera e tenta de novo
        await sleep(1200 * (attempt + 1))
        continue
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return (await res.json()) as PriceRow[]
    } catch (err) {
      lastErr = err
      if (attempt < tries - 1) await sleep(500 * (attempt + 1))
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Falha na requisição')
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export interface FetchOpts {
  region: Region
  itemIds: string[]
  locations: string[]
  qualities?: number[]
  /** Progresso de 0 a 1, para a barra dos scanners. */
  onProgress?: (done: number, total: number) => void
  signal?: AbortSignal
}

/** Busca preços em lotes paralelos e devolve todas as linhas juntas. */
export async function fetchPrices({
  region,
  itemIds,
  locations,
  qualities = [1],
  onProgress,
  signal,
}: FetchOpts): Promise<PriceRow[]> {
  if (!itemIds.length || !locations.length) return []

  const base = host(region)
  const locParam = encodeURIComponent(locations.join(','))
  const qualParam = qualities.join(',')
  const batches = chunk(itemIds, BATCH)

  const rows: PriceRow[] = []
  let done = 0
  let cursor = 0

  async function worker() {
    while (cursor < batches.length) {
      if (signal?.aborted) throw new DOMException('Busca cancelada', 'AbortError')
      const batch = batches[cursor++]
      const url = `${base}/api/v2/stats/prices/${batch.join(',')}?locations=${locParam}&qualities=${qualParam}`
      const part = await getJson(url)
      rows.push(...part)
      onProgress?.(++done, batches.length)
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, batches.length) }, worker))
  return rows
}

/** Índice `item_id → city → linha` com a melhor qualidade encontrada. */
export type PriceIndex = Map<string, Map<string, PriceRow>>

export function indexByItemCity(rows: PriceRow[]): PriceIndex {
  const idx: PriceIndex = new Map()
  for (const row of rows) {
    let byCity = idx.get(row.item_id)
    if (!byCity) idx.set(row.item_id, (byCity = new Map()))
    const prev = byCity.get(row.city)
    // Entre qualidades diferentes, mantém a que realmente tem cotação de venda.
    if (!prev || (prev.sell_price_min === 0 && row.sell_price_min > 0)) byCity.set(row.city, row)
  }
  return idx
}
