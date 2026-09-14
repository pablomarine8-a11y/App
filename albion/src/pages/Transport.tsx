import { useMemo, useRef, useState } from 'react'
import { CITIES, fetchPrices, indexByItemCity, type PriceRow } from '../lib/aodp'
import { CAT_LABEL, expand, type Category } from '../lib/catalog'
import { ageHours, n, pct, signed } from '../lib/format'
import { netInstantSell, netSellOrder, roi, type SellMode } from '../lib/market'
import { useSettings } from '../lib/settings'
import { ItemCell } from '../components/ItemIcon'
import { AgeBadge, Alert, ChipGroup, Empty, Field, NumberInput, Progress, Select, Stat } from '../components/ui'

interface Route {
  id: string
  from: string
  to: string
  cost: number
  sellPrice: number
  revenue: number
  profit: number
  roi: number
  fromAge: number | null
  toAge: number | null
}

type SortKey = 'profit' | 'roi' | 'cost'

/** Categorias que valem a pena carregar entre cidades. */
const TRADE_CATS: Category[] = [
  'bruto',
  'refinado',
  'arma',
  'offhand',
  'cabeca',
  'peito',
  'botas',
  'capa',
  'bolsa',
  'comida',
  'pocao',
  'artefato',
  'montaria',
]

const TIER_OPTS = [2, 3, 4, 5, 6, 7, 8].map((t) => ({ value: t, label: `T${t}` }))
const ENCH_OPTS = [0, 1, 2, 3, 4].map((e) => ({ value: e, label: e === 0 ? 'Sem enc.' : `.${e}` }))
const CITY_OPTS = CITIES.map((c) => ({ value: c as string, label: c }))
const CAT_OPTS = TRADE_CATS.map((c) => ({ value: c, label: CAT_LABEL[c] }))

export function Transport() {
  const { region, taxes, maxAgeHours, set } = useSettings()

  const [cities, setCities] = useState<string[]>([...CITIES])
  const [tiers, setTiers] = useState<number[]>([4, 5, 6, 7, 8])
  const [enchants, setEnchants] = useState<number[]>([0, 1, 2, 3])
  const [cats, setCats] = useState<Category[]>(['bruto', 'refinado'])
  const [sellMode, setSellMode] = useState<SellMode>('order')
  const [minProfit, setMinProfit] = useState(500)
  const [minRoi, setMinRoi] = useState(15)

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
        locations: cities,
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

  const routes = useMemo<Route[]>(() => {
    if (!rows) return []
    const idx = indexByItemCity(rows)
    const out: Route[] = []

    for (const [id, byCity] of idx) {
      // Origem mais barata (compra instantânea na ordem de venda).
      let cheapest: { city: string; price: number; age: number } | null = null
      for (const [city, row] of byCity) {
        if (row.sell_price_min <= 0) continue
        const age = ageHours(row.sell_price_min_date)
        if (age === null || age > maxAgeHours) continue
        if (!cheapest || row.sell_price_min < cheapest.price) {
          cheapest = { city, price: row.sell_price_min, age }
        }
      }
      if (!cheapest) continue

      // Melhor destino, já com o líquido depois das taxas.
      let best: Route | null = null
      for (const [city, row] of byCity) {
        if (city === cheapest.city) continue

        const gross = sellMode === 'instant' ? row.buy_price_max : row.sell_price_min
        if (gross <= 0) continue
        const age = ageHours(sellMode === 'instant' ? row.buy_price_max_date : row.sell_price_min_date)
        if (age === null || age > maxAgeHours) continue

        const revenue =
          sellMode === 'instant' ? netInstantSell(gross, taxes) : netSellOrder(gross, taxes)
        const profit = revenue - cheapest.price
        if (!best || profit > best.profit) {
          best = {
            id,
            from: cheapest.city,
            to: city,
            cost: cheapest.price,
            sellPrice: gross,
            revenue,
            profit,
            roi: roi(profit, cheapest.price),
            fromAge: cheapest.age,
            toAge: age,
          }
        }
      }

      if (best && best.profit >= minProfit && best.roi >= minRoi) out.push(best)
    }

    return out.sort((a, b) => b[sort] - a[sort]).slice(0, 300)
  }, [rows, sellMode, taxes, maxAgeHours, minProfit, minRoi, sort])

  const totals = useMemo(() => {
    const byRoute = new Map<string, number>()
    for (const r of routes.slice(0, 60)) {
      const key = `${r.from} → ${r.to}`
      byRoute.set(key, (byRoute.get(key) ?? 0) + r.profit)
    }
    const top = [...byRoute.entries()].sort((a, b) => b[1] - a[1])[0]
    return { count: routes.length, best: routes[0]?.profit ?? 0, hotRoute: top?.[0] ?? '—' }
  }, [routes])

  return (
    <div className="rise">
      <div className="page-head">
        <div className="eyebrow">Ferramenta 02</div>
        <h1>Arbitragem entre cidades</h1>
        <p>
          Encontra o que está barato numa cidade e caro em outra. Compra na menor ordem de venda da
          origem, vende no destino do jeito que você escolher — e o cálculo já desconta imposto e taxa
          de montagem.
        </p>
      </div>

      <div className="card card--pad" style={{ marginBottom: 18 }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          <Field
            label="Como você vende no destino"
            hint={
              sellMode === 'instant'
                ? `Vende na hora nas ordens de compra. Imposto de ${(taxes.salesTax * 100).toFixed(0)} %.`
                : `Cria ordem de venda no preço atual. Imposto + ${(taxes.setupFee * 100).toFixed(1)} % de montagem.`
            }
          >
            <Select<SellMode>
              value={sellMode}
              onChange={setSellMode}
              options={[
                { value: 'order', label: 'Ordem de venda própria' },
                { value: 'instant', label: 'Venda instantânea' },
              ]}
            />
          </Field>

          <Field label="Lucro mínimo por unidade">
            <NumberInput value={minProfit} onChange={setMinProfit} step={100} suffix="prata" />
          </Field>

          <Field label="Retorno mínimo">
            <NumberInput value={minRoi} onChange={setMinRoi} step={5} suffix="%" />
          </Field>

          <Field label="Idade máxima da cotação">
            <NumberInput value={maxAgeHours} onChange={(v) => set('maxAgeHours', v)} step={1} suffix="h" />
          </Field>
        </div>

        <hr className="hr" />

        <div className="grid" style={{ gap: 16 }}>
          <div className="field">
            <span className="field__label">Tipos de item</span>
            <ChipGroup options={CAT_OPTS} selected={cats} onChange={setCats} />
          </div>
          <div className="field">
            <span className="field__label">Tiers</span>
            <ChipGroup options={TIER_OPTS} selected={tiers} onChange={setTiers} />
          </div>
          <div className="field">
            <span className="field__label">Encantamentos</span>
            <ChipGroup options={ENCH_OPTS} selected={enchants} onChange={setEnchants} />
          </div>
          <div className="field">
            <span className="field__label">Cidades no roteiro</span>
            <ChipGroup options={CITY_OPTS} selected={cities} onChange={setCities} min={2} />
          </div>
        </div>

        <hr className="hr" />

        <div className="rowline spread">
          <button className="btn btn--primary" onClick={scan} disabled={busy}>
            {busy && <span className="spinner" />}
            {busy ? 'Comparando cidades…' : 'Buscar rotas'}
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

      {cities.includes('Caerleon') && (
        <div style={{ marginBottom: 16 }}>
          <Alert kind="warn">
            Caerleon fica em zona vermelha: o caminho até lá é PvP aberto e a carga é perdida se você
            morrer. As margens de lá já embutem esse risco.
          </Alert>
        </div>
      )}

      {rows && !busy && routes.length > 0 && (
        <>
          <div
            className="grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: 16 }}
          >
            <Stat k="Rotas encontradas" v={n(totals.count)} />
            <Stat k="Melhor margem" v={signed(totals.best)} s="prata por unidade" tone="up" />
            <Stat k="Rota mais quente" v={<span style={{ fontSize: 15 }}>{totals.hotRoute}</span>} />
          </div>

          <div className="table-scroll">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Rota</th>
                  <SortTh k="cost" sort={sort} onSort={setSort}>
                    Custo
                  </SortTh>
                  <th className="num">Venda</th>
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
                {routes.map((r) => (
                  <tr key={`${r.id}-${r.from}-${r.to}`}>
                    <td>
                      <ItemCell id={r.id} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {r.from} <span className="dim">→</span>{' '}
                      <span style={{ color: 'var(--gold-lite)' }}>{r.to}</span>
                    </td>
                    <td className="num">{n(r.cost)}</td>
                    <td className="num">{n(r.sellPrice)}</td>
                    <td className="num dim">{n(r.revenue)}</td>
                    <td className="num strong-num up">{signed(r.profit)}</td>
                    <td className="num up">{pct(r.roi, 0)}</td>
                    <td>
                      <div className="rowline" style={{ gap: 4, flexWrap: 'nowrap' }}>
                        <AgeBadge hours={r.fromAge} />
                        <AgeBadge hours={r.toAge} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="dim" style={{ fontSize: 12.5, marginTop: 10 }}>
            Etiquetas de idade: cotação da origem e cotação do destino. Lembre que a ordem de venda
            própria só vira prata quando alguém compra — em item de giro lento, a venda instantânea
            costuma render mais por hora, mesmo com margem menor.
          </p>
        </>
      )}

      {rows && !busy && routes.length === 0 && !error && (
        <div className="card">
          <Empty title="Nenhuma rota passou nos filtros">
            <p>Baixe o lucro mínimo, aumente a idade máxima ou inclua mais tipos de item.</p>
          </Empty>
        </div>
      )}

      {!rows && !busy && (
        <div className="card">
          <Empty title="Pronto para comparar">
            <p>Escolha as cidades do seu roteiro e clique em Buscar rotas.</p>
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
