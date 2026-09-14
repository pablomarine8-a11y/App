import { useMemo, useRef, useState } from 'react'
import { BLACK_MARKET, CITIES, fetchPrices, indexByItemCity, type PriceRow } from '../lib/aodp'
import { CAT_LABEL, EQUIP_CATS, expand, type Category } from '../lib/catalog'
import { ageHours, n, pct, signed } from '../lib/format'
import { netInstantSell, netSellOrder, roi, type SellMode } from '../lib/market'
import { useSettings } from '../lib/settings'
import { ItemCell } from '../components/ItemIcon'
import { AgeBadge, Alert, ChipGroup, Empty, Field, NumberInput, Progress, Select, Stat } from '../components/ui'

interface Flip {
  id: string
  city: string
  cost: number
  bmPrice: number
  revenue: number
  profit: number
  roi: number
  cityAge: number | null
  bmAge: number | null
}

type SortKey = 'profit' | 'roi' | 'cost' | 'bmPrice'

const TIER_OPTS = [4, 5, 6, 7, 8].map((t) => ({ value: t, label: `T${t}` }))
const ENCH_OPTS = [0, 1, 2, 3, 4].map((e) => ({ value: e, label: e === 0 ? 'Sem enc.' : `.${e}` }))
const CITY_OPTS = CITIES.map((c) => ({ value: c as string, label: c }))
const CAT_OPTS = EQUIP_CATS.map((c) => ({ value: c, label: CAT_LABEL[c] }))

export function BlackMarket() {
  const { region, taxes, maxAgeHours, set } = useSettings()

  const [cities, setCities] = useState<string[]>([...CITIES])
  const [tiers, setTiers] = useState<number[]>([4, 5, 6, 7, 8])
  const [enchants, setEnchants] = useState<number[]>([0, 1, 2, 3])
  const [cats, setCats] = useState<Category[]>([...EQUIP_CATS])
  const [sellMode, setSellMode] = useState<SellMode>('instant')
  const [minProfit, setMinProfit] = useState(5000)
  const [minRoi, setMinRoi] = useState(10)

  const [rows, setRows] = useState<PriceRow[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>('profit')
  const abortRef = useRef<AbortController | null>(null)

  const itemIds = useMemo(() => expand(cats, tiers, enchants), [cats, tiers, enchants])

  async function scan() {
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl

    setBusy(true)
    setError(null)
    setProgress(0)
    try {
      const data = await fetchPrices({
        region,
        itemIds,
        locations: [...cities, BLACK_MARKET],
        qualities: [1],
        signal: ctrl.signal,
        onProgress: (done, total) => setProgress(done / total),
      })
      setRows(data)
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError('Não consegui falar com o Albion Online Data Project. Tente de novo em alguns segundos.')
      }
    } finally {
      setBusy(false)
    }
  }

  const flips = useMemo<Flip[]>(() => {
    if (!rows) return []
    const idx = indexByItemCity(rows)
    const out: Flip[] = []

    for (const [id, byCity] of idx) {
      const bm = byCity.get(BLACK_MARKET)
      if (!bm) continue

      // Venda instantânea usa a maior ordem de compra do MN; ordem de venda
      // usa a menor ordem de venda já listada lá como referência de preço.
      const bmPrice = sellMode === 'instant' ? bm.buy_price_max : bm.sell_price_min
      if (bmPrice <= 0) continue

      const bmAge = ageHours(sellMode === 'instant' ? bm.buy_price_max_date : bm.sell_price_min_date)
      if (bmAge === null || bmAge > maxAgeHours) continue

      const revenue =
        sellMode === 'instant' ? netInstantSell(bmPrice, taxes) : netSellOrder(bmPrice, taxes)

      // Melhor origem = cidade mais barata com cotação recente.
      let best: { city: string; cost: number; age: number } | null = null
      for (const [city, row] of byCity) {
        if (city === BLACK_MARKET) continue
        if (row.sell_price_min <= 0) continue
        const age = ageHours(row.sell_price_min_date)
        if (age === null || age > maxAgeHours) continue
        if (!best || row.sell_price_min < best.cost) best = { city, cost: row.sell_price_min, age }
      }
      if (!best) continue

      const profit = revenue - best.cost
      const r = roi(profit, best.cost)
      if (profit < minProfit || r < minRoi) continue

      out.push({
        id,
        city: best.city,
        cost: best.cost,
        bmPrice,
        revenue,
        profit,
        roi: r,
        cityAge: best.age,
        bmAge,
      })
    }

    const dir = (a: Flip, b: Flip) => b[sort] - a[sort]
    return out.sort(dir).slice(0, 300)
  }, [rows, sellMode, taxes, maxAgeHours, minProfit, minRoi, sort])

  const totals = useMemo(() => {
    const top = flips.slice(0, 20)
    return {
      count: flips.length,
      best: flips[0]?.profit ?? 0,
      top20: top.reduce((s, f) => s + f.profit, 0),
    }
  }, [flips])

  return (
    <div className="rise">
      <div className="page-head">
        <div className="eyebrow">Ferramenta 01</div>
        <h1>Scanner do Mercado Negro</h1>
        <p>
          Compra barato nas cidades reais, vende no Mercado Negro de Caerleon. O scanner varre{' '}
          {n(itemIds.length)} IDs de equipamento, compara a menor ordem de venda de cada cidade com o
          que o Mercado Negro está pagando e já desconta o imposto de venda.
        </p>
      </div>

      <div className="card card--pad" style={{ marginBottom: 18 }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          <Field label="Como você vende no MN" hint={sellMode === 'instant' ? `Vende na hora nas ordens de compra. Imposto de ${(taxes.salesTax * 100).toFixed(0)} %.` : `Cria ordem de venda. Imposto + ${(taxes.setupFee * 100).toFixed(1)} % de montagem, e pode não vender.`}>
            <Select<SellMode>
              value={sellMode}
              onChange={setSellMode}
              options={[
                { value: 'instant', label: 'Venda instantânea' },
                { value: 'order', label: 'Ordem de venda própria' },
              ]}
            />
          </Field>

          <Field label="Lucro mínimo por unidade" hint="Filtra o ruído de itens baratos.">
            <NumberInput value={minProfit} onChange={setMinProfit} step={1000} suffix="prata" />
          </Field>

          <Field label="Retorno mínimo" hint="Lucro sobre o custo de compra.">
            <NumberInput value={minRoi} onChange={setMinRoi} step={5} suffix="%" />
          </Field>

          <Field label="Idade máxima da cotação" hint="Dado velho é a principal causa de flip que não existe.">
            <NumberInput value={maxAgeHours} onChange={(v) => set('maxAgeHours', v)} step={1} suffix="h" />
          </Field>
        </div>

        <hr className="hr" />

        <div className="grid" style={{ gap: 16 }}>
          <div className="field">
            <span className="field__label">Tiers</span>
            <ChipGroup options={TIER_OPTS} selected={tiers} onChange={setTiers} />
          </div>
          <div className="field">
            <span className="field__label">Encantamentos</span>
            <ChipGroup options={ENCH_OPTS} selected={enchants} onChange={setEnchants} />
          </div>
          <div className="field">
            <span className="field__label">Tipos de item</span>
            <ChipGroup options={CAT_OPTS} selected={cats} onChange={setCats} />
          </div>
          <div className="field">
            <span className="field__label">Cidades de origem</span>
            <ChipGroup options={CITY_OPTS} selected={cities} onChange={setCities} />
          </div>
        </div>

        <hr className="hr" />

        <div className="rowline spread">
          <button className="btn btn--primary" onClick={scan} disabled={busy}>
            {busy && <span className="spinner" />}
            {busy ? 'Varrendo o mercado…' : 'Escanear'}
          </button>
          <span className="dim" style={{ fontSize: 13 }}>
            {n(itemIds.length)} itens · {cities.length} cidades
          </span>
        </div>

        {busy && (
          <div style={{ marginTop: 12 }}>
            <Progress value={progress} />
          </div>
        )}
      </div>

      {error && <Alert kind="err">{error}</Alert>}

      {rows && !busy && flips.length > 0 && (
        <>
          <div
            className="grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: 16 }}
          >
            <Stat k="Oportunidades" v={n(totals.count)} s={`acima de ${n(minProfit)} de lucro`} />
            <Stat k="Melhor flip" v={signed(totals.best)} s="prata por unidade" tone="up" />
            <Stat k="Top 20 somado" v={signed(totals.top20)} s="se comprar 1 de cada" tone="up" />
          </div>

          <div className="table-scroll">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Comprar em</th>
                  <SortTh k="cost" sort={sort} onSort={setSort}>
                    Custo
                  </SortTh>
                  <SortTh k="bmPrice" sort={sort} onSort={setSort}>
                    MN paga
                  </SortTh>
                  <th className="num">Líquido</th>
                  <SortTh k="profit" sort={sort} onSort={setSort}>
                    Lucro
                  </SortTh>
                  <SortTh k="roi" sort={sort} onSort={setSort}>
                    ROI
                  </SortTh>
                  <th>Idade</th>
                </tr>
              </thead>
              <tbody>
                {flips.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <ItemCell id={f.id} />
                    </td>
                    <td>{f.city}</td>
                    <td className="num">{n(f.cost)}</td>
                    <td className="num">{n(f.bmPrice)}</td>
                    <td className="num dim">{n(f.revenue)}</td>
                    <td className="num strong-num up">{signed(f.profit)}</td>
                    <td className="num up">{pct(f.roi, 0)}</td>
                    <td>
                      <div className="rowline" style={{ gap: 4, flexWrap: 'nowrap' }}>
                        <AgeBadge hours={f.cityAge} />
                        <AgeBadge hours={f.bmAge} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="dim" style={{ fontSize: 12.5, marginTop: 10 }}>
            As duas etiquetas de idade são, na ordem: cotação da cidade e cotação do Mercado Negro. O
            MN compra quantidade limitada por item e repõe aos poucos — não conte com vender 50
            unidades do mesmo item de uma vez.
          </p>
        </>
      )}

      {rows && !busy && flips.length === 0 && !error && (
        <div className="card">
          <Empty title="Nenhum flip passou nos filtros">
            <p>
              Tente baixar o lucro mínimo, aumentar a idade máxima da cotação ou incluir mais tiers e
              encantamentos.
            </p>
          </Empty>
        </div>
      )}

      {!rows && !busy && (
        <div className="card">
          <Empty title="Pronto para escanear">
            <p>Ajuste os filtros acima e clique em Escanear.</p>
          </Empty>
        </div>
      )}
    </div>
  )
}

function SortTh({
  k,
  sort,
  onSort,
  children,
}: {
  k: SortKey
  sort: SortKey
  onSort: (k: SortKey) => void
  children: React.ReactNode
}) {
  return (
    <th className="num sortable" onClick={() => onSort(k)}>
      {children}
      {sort === k ? ' ↓' : ''}
    </th>
  )
}
