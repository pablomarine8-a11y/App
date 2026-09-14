import { useMemo, useState } from 'react'
import { CITIES, fetchPrices, indexByItemCity } from '../lib/aodp'
import { displayName } from '../lib/catalog'
import { ageHours, n, pct, signed } from '../lib/format'
import {
  REFINE_LINES,
  REFINE_RECIPE,
  RRR_BASE,
  RRR_CITY_BONUS,
  RRR_FOCUS,
  refine,
  resourceId,
  returnRate,
  rrrPoints,
  type SellMode,
} from '../lib/market'
import { useSettings } from '../lib/settings'
import { ItemIcon } from '../components/ItemIcon'
import { AgeBadge, Alert, ChipGroup, Empty, Field, NumberInput, Select, Stat, Switch } from '../components/ui'

interface Row {
  line: string
  tier: number
  rawId: string
  lowerId: string
  outId: string
  rawPrice: number
  lowerPrice: number
  outPrice: number
  rrr: number
  cost: number
  revenue: number
  profit: number
  roi: number
  worstAge: number | null
  missing: boolean
}

const TIER_OPTS = [3, 4, 5, 6, 7, 8].map((t) => ({ value: t, label: `T${t}` }))

export function Refining() {
  const { region, taxes, maxAgeHours } = useSettings()

  const [city, setCity] = useState<string>('Martlock')
  const [tiers, setTiers] = useState<number[]>([4, 5, 6, 7, 8])
  const [ench, setEnch] = useState(0)
  const [focus, setFocus] = useState(false)
  const [extraBonus, setExtraBonus] = useState(0)
  const [stationFee, setStationFee] = useState(0)
  const [sellMode, setSellMode] = useState<SellMode>('order')

  const [data, setData] = useState<ReturnType<typeof indexByItemCity> | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Recursos encantados só existem a partir do T4.
  const usableTiers = useMemo(
    () => tiers.filter((t) => (ench > 0 ? t >= 4 : true)).sort((a, b) => a - b),
    [tiers, ench],
  )

  const itemIds = useMemo(() => {
    const ids = new Set<string>()
    for (const line of REFINE_LINES) {
      for (const t of usableTiers) {
        ids.add(resourceId(line.raw, t, ench))
        ids.add(resourceId(line.refined, t, ench))
        if (REFINE_RECIPE[t]?.lower) ids.add(resourceId(line.refined, t - 1, ench))
      }
    }
    return [...ids]
  }, [usableTiers, ench])

  async function load() {
    setBusy(true)
    setError(null)
    try {
      const rows = await fetchPrices({ region, itemIds, locations: [city], qualities: [1] })
      setData(indexByItemCity(rows))
    } catch {
      setError('Não consegui falar com o Albion Online Data Project. Tente de novo em alguns segundos.')
    } finally {
      setBusy(false)
    }
  }

  const rows = useMemo<Row[]>(() => {
    if (!data) return []
    const out: Row[] = []

    for (const line of REFINE_LINES) {
      const cityBonus = city === line.bonusCity
      const rrr = returnRate(rrrPoints({ cityBonus, focus, extra: extraBonus }))

      for (const tier of usableTiers) {
        const recipe = REFINE_RECIPE[tier]
        if (!recipe) continue

        const rawId = resourceId(line.raw, tier, ench)
        const lowerId = resourceId(line.refined, tier - 1, ench)
        const outId = resourceId(line.refined, tier, ench)

        const rawRow = data.get(rawId)?.get(city)
        const lowerRow = recipe.lower ? data.get(lowerId)?.get(city) : undefined
        const outRow = data.get(outId)?.get(city)

        const rawPrice = rawRow?.sell_price_min ?? 0
        const lowerPrice = recipe.lower ? (lowerRow?.sell_price_min ?? 0) : 0
        const outPrice = (sellMode === 'instant' ? outRow?.buy_price_max : outRow?.sell_price_min) ?? 0

        const missing = rawPrice <= 0 || outPrice <= 0 || (recipe.lower > 0 && lowerPrice <= 0)

        const ages = [
          ageHours(rawRow?.sell_price_min_date),
          recipe.lower ? ageHours(lowerRow?.sell_price_min_date) : null,
          ageHours(sellMode === 'instant' ? outRow?.buy_price_max_date : outRow?.sell_price_min_date),
        ].filter((a): a is number => a !== null)
        const worstAge = ages.length ? Math.max(...ages) : null

        const res = refine({
          tier,
          rawPrice,
          lowerPrice,
          outputPrice: outPrice,
          stationFee,
          returnRate: rrr,
          taxes,
          sellMode,
        })

        out.push({
          line: line.label,
          tier,
          rawId,
          lowerId,
          outId,
          rawPrice,
          lowerPrice,
          outPrice,
          rrr,
          cost: res.totalCost,
          revenue: res.revenue,
          profit: missing ? 0 : res.profit,
          roi: missing ? 0 : res.roi,
          worstAge,
          missing,
        })
      }
    }

    return out.sort((a, b) => b.profit - a.profit)
  }, [data, city, usableTiers, ench, focus, extraBonus, stationFee, sellMode, taxes])

  const valid = rows.filter((r) => !r.missing)
  const stale = valid.filter((r) => r.worstAge !== null && r.worstAge > maxAgeHours).length
  const best = valid[0]

  const previewRrr = returnRate(rrrPoints({ cityBonus: false, focus, extra: extraBonus }))
  const previewRrrBonus = returnRate(rrrPoints({ cityBonus: true, focus, extra: extraBonus }))

  return (
    <div className="rise">
      <div className="page-head">
        <div className="eyebrow">Ferramenta 03</div>
        <h1>Calculadora de refino</h1>
        <p>
          Compara, nas cinco linhas de material e em todos os tiers ao mesmo tempo, quanto custa
          comprar o bruto e quanto rende vender o refinado. A taxa de retorno de recursos entra na
          conta: com ela, cada unidade precisa de menos material do que a receita pede.
        </p>
      </div>

      <div className="card card--pad" style={{ marginBottom: 18 }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
          <Field label="Cidade" hint="Onde você compra o bruto, refina e vende.">
            <Select<string>
              value={city}
              onChange={setCity}
              options={CITIES.map((c) => ({ value: c as string, label: c }))}
            />
          </Field>

          <Field label="Encantamento" hint={ench > 0 ? 'Recursos encantados existem do T4 em diante.' : undefined}>
            <Select<number>
              value={ench}
              onChange={setEnch}
              options={[0, 1, 2, 3, 4].map((e) => ({ value: e, label: e === 0 ? 'Sem encantamento' : `.${e}` }))}
            />
          </Field>

          <Field label="Como você vende o refinado">
            <Select<SellMode>
              value={sellMode}
              onChange={setSellMode}
              options={[
                { value: 'order', label: 'Ordem de venda própria' },
                { value: 'instant', label: 'Venda instantânea' },
              ]}
            />
          </Field>

          <Field label="Taxa da estação" hint="Prata por unidade produzida. 0 se refinar na própria ilha.">
            <NumberInput value={stationFee} onChange={setStationFee} step={10} suffix="prata" />
          </Field>

          <Field label="Bônus extra de retorno" hint="Pontos de especialização, se você tiver.">
            <NumberInput value={extraBonus} onChange={setExtraBonus} step={1} suffix="pts" />
          </Field>
        </div>

        <hr className="hr" />

        <div className="rowline spread">
          <div className="field" style={{ flex: '1 1 280px' }}>
            <span className="field__label">Tiers</span>
            <ChipGroup options={TIER_OPTS} selected={tiers} onChange={setTiers} />
          </div>
          <Switch checked={focus} onChange={setFocus} label="Usando foco" />
        </div>

        <div style={{ marginTop: 14 }}>
          <Alert kind="info">
            Taxa de retorno agora: <b>{(previewRrr * 100).toFixed(1)} %</b> fora da cidade de bônus e{' '}
            <b>{(previewRrrBonus * 100).toFixed(1)} %</b> nela. O jogo soma pontos de bônus ({RRR_BASE}{' '}
            de base, +{RRR_CITY_BONUS} da cidade especialista, +{RRR_FOCUS} do foco) e converte com
            1 − 100 ÷ (100 + total). {city} é a cidade de bônus de{' '}
            <b>{REFINE_LINES.find((l) => l.bonusCity === city)?.label ?? 'nenhum material'}</b>.
          </Alert>
        </div>

        <hr className="hr" />

        <div className="rowline spread">
          <button className="btn btn--primary" onClick={load} disabled={busy}>
            {busy && <span className="spinner" />}
            {busy ? 'Consultando preços…' : 'Calcular'}
          </button>
          <span className="dim" style={{ fontSize: 13 }}>
            {n(itemIds.length)} cotações em {city}
          </span>
        </div>
      </div>

      {error && <Alert kind="err">{error}</Alert>}

      {data && !busy && valid.length > 0 && (
        <>
          <div
            className="grid"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', marginBottom: 16 }}
          >
            <Stat
              k="Melhor combinação"
              v={<span style={{ fontSize: 16 }}>{best ? `${best.line} T${best.tier}` : '—'}</span>}
              s={best ? `${signed(best.profit)} por unidade` : undefined}
            />
            <Stat
              k="Retorno em"
              v={best ? `${(best.rrr * 100).toFixed(1)} %` : '—'}
              s={best && city === REFINE_LINES.find((l) => l.label === best.line)?.bonusCity ? 'com bônus da cidade' : 'sem bônus da cidade'}
            />
            <Stat k="Linhas no lucro" v={n(valid.filter((r) => r.profit > 0).length)} s={`de ${valid.length} calculadas`} />
            {stale > 0 && <Stat k="Cotações velhas" v={n(stale)} s={`acima de ${maxAgeHours} h`} />}
          </div>

          <div className="table-scroll">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Refinado</th>
                  <th className="num">Receita</th>
                  <th className="num">Bruto</th>
                  <th className="num">Tier −1</th>
                  <th className="num">Custo real</th>
                  <th className="num">Venda</th>
                  <th className="num">Líquido</th>
                  <th className="num">Lucro</th>
                  <th className="num">ROI</th>
                  <th>Idade</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const recipe = REFINE_RECIPE[r.tier]
                  return (
                    <tr key={r.outId} style={r.missing ? { opacity: 0.4 } : undefined}>
                      <td>
                        <div className="item-cell" style={{ minWidth: 190 }}>
                          <ItemIcon id={r.outId} size={32} />
                          <div style={{ minWidth: 0 }}>
                            <div className="item-name">{displayName(r.outId)}</div>
                            <div className="item-sub">
                              <span className="tier-tag">T{r.tier}</span>{' '}
                              {(r.rrr * 100).toFixed(1)} % de retorno
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="num dim" style={{ fontSize: 12 }}>
                        {recipe.raw}× bruto
                        {recipe.lower > 0 && ` + ${recipe.lower}× T${r.tier - 1}`}
                      </td>
                      <td className="num">{r.rawPrice > 0 ? n(r.rawPrice) : '—'}</td>
                      <td className="num">{recipe.lower > 0 ? (r.lowerPrice > 0 ? n(r.lowerPrice) : '—') : '–'}</td>
                      <td className="num">{n(r.cost)}</td>
                      <td className="num">{r.outPrice > 0 ? n(r.outPrice) : '—'}</td>
                      <td className="num dim">{n(r.revenue)}</td>
                      <td className={`num strong-num ${r.profit > 0 ? 'up' : 'down'}`}>
                        {r.missing ? '—' : signed(r.profit)}
                      </td>
                      <td className={`num ${r.roi > 0 ? 'up' : 'down'}`}>
                        {r.missing ? '—' : pct(r.roi, 0)}
                      </td>
                      <td>
                        <AgeBadge hours={r.worstAge} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <p className="dim" style={{ fontSize: 12.5, marginTop: 10 }}>
            "Custo real" já aplica a taxa de retorno: em {(valid[0]?.rrr * 100).toFixed(1)} %, uma
            receita de 2 brutos consome, na média, {(2 * (1 - (valid[0]?.rrr ?? 0))).toFixed(2)}. A
            idade mostrada é a da cotação mais velha usada naquela linha.
          </p>
        </>
      )}

      {data && !busy && valid.length === 0 && !error && (
        <div className="card">
          <Empty title="Sem cotação suficiente nessa cidade">
            <p>Tente outra cidade ou outro nível de encantamento — o mercado pode estar sem dados recentes.</p>
          </Empty>
        </div>
      )}

      {!data && !busy && (
        <div className="card">
          <Empty title="Escolha a cidade e calcule">
            <p>O refino rende mais na cidade especialista do material, onde o retorno de recursos sobe de 15,2 % para 36,7 %.</p>
          </Empty>
        </div>
      )}
    </div>
  )
}
