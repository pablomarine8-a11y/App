import { useEffect, useMemo, useState } from 'react'
import { BLACK_MARKET, CITIES, QUALITIES, fetchPrices, type PriceRow } from '../lib/aodp'
import { displayName, splitId, withEnch, type Item } from '../lib/catalog'
import { ageHours, n, pct } from '../lib/format'
import { netInstantSell, netSellOrder } from '../lib/market'
import { useSettings } from '../lib/settings'
import { ItemIcon } from '../components/ItemIcon'
import { ItemPicker } from '../components/ItemPicker'
import { AgeBadge, Alert, Empty, Field, Select } from '../components/ui'

const ALL_LOCATIONS = [...CITIES, BLACK_MARKET]

export function Prices() {
  const { region, taxes } = useSettings()

  const [item, setItem] = useState<Item | null>(null)
  const [ench, setEnch] = useState(0)
  const [quality, setQuality] = useState(1)
  const [rows, setRows] = useState<PriceRow[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Recursos encantados já trazem o nível no próprio ID.
  const fixedEnch = item ? splitId(item.id).ench : 0
  const activeId = item ? (fixedEnch > 0 ? item.id : withEnch(item.id, ench)) : null

  useEffect(() => {
    if (!activeId) return
    let cancelled = false
    setBusy(true)
    setError(null)

    fetchPrices({ region, itemIds: [activeId], locations: ALL_LOCATIONS, qualities: [quality] })
      .then((data) => !cancelled && setRows(data))
      .catch(() => !cancelled && setError('Não consegui buscar os preços agora. Tente de novo.'))
      .finally(() => !cancelled && setBusy(false))

    return () => {
      cancelled = true
    }
  }, [activeId, region, quality])

  const byCity = useMemo(() => {
    const map = new Map<string, PriceRow>()
    for (const r of rows ?? []) map.set(r.city, r)
    return map
  }, [rows])

  const summary = useMemo(() => {
    let cheapest: { city: string; price: number } | null = null
    let richest: { city: string; price: number } | null = null
    for (const [city, r] of byCity) {
      if (r.sell_price_min > 0 && (!cheapest || r.sell_price_min < cheapest.price)) {
        cheapest = { city, price: r.sell_price_min }
      }
      if (r.sell_price_min > 0 && (!richest || r.sell_price_min > richest.price)) {
        richest = { city, price: r.sell_price_min }
      }
    }
    const spread =
      cheapest && richest && cheapest.price > 0
        ? ((richest.price - cheapest.price) / cheapest.price) * 100
        : 0
    return { cheapest, richest, spread }
  }, [byCity])

  const maxEnch = item?.maxEnch ?? 0

  return (
    <div className="rise">
      <div className="page-head">
        <div className="eyebrow">Ferramenta 04</div>
        <h1>Consulta de preços</h1>
        <p>
          Todas as cidades reais e o Mercado Negro lado a lado, com a idade de cada cotação e o que
          sobra no seu bolso depois das taxas. Busque pelo nome em português, em inglês ou pelo ID do
          jogo.
        </p>
      </div>

      <div className="card card--pad" style={{ marginBottom: 18 }}>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(260px, 2fr) minmax(160px, 1fr)' }}>
          <Field label="Item">
            <ItemPicker
              autoFocus
              onPick={(picked) => {
                setItem(picked)
                setEnch(0)
                setRows(null)
              }}
            />
          </Field>
          <Field label="Qualidade">
            <Select<number>
              value={quality}
              onChange={setQuality}
              options={QUALITIES.map((q) => ({ value: q.id, label: q.label }))}
            />
          </Field>
        </div>

        {item && (
          <>
            <hr className="hr" />
            <div className="rowline spread">
              <div className="item-cell">
                <ItemIcon id={activeId!} size={48} />
                <div>
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{displayName(activeId!)}</div>
                  <div className="item-sub">
                    <span className="tier-tag">T{item.tier}</span> {item.en} · {activeId}
                  </div>
                </div>
              </div>

              {maxEnch > 0 && fixedEnch === 0 && (
                <div className="chips">
                  {Array.from({ length: maxEnch + 1 }, (_, e) => (
                    <button
                      key={e}
                      type="button"
                      className={`chip${ench === e ? ' on' : ''}`}
                      onClick={() => setEnch(e)}
                    >
                      {e === 0 ? 'Sem enc.' : `.${e}`}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {error && <Alert kind="err">{error}</Alert>}

      {item && busy && (
        <div className="card">
          <Empty title="Buscando cotações…" />
        </div>
      )}

      {item && !busy && rows && (
        <>
          {summary.cheapest && summary.richest && summary.spread > 0 && (
            <div style={{ marginBottom: 16 }}>
              <Alert kind="info">
                Mais barato em <b>{summary.cheapest.city}</b> ({n(summary.cheapest.price)}), mais caro
                em <b>{summary.richest.city}</b> ({n(summary.richest.price)}) — uma diferença de{' '}
                <b>{pct(summary.spread, 0)}</b> sobre a compra.
              </Alert>
            </div>
          )}

          <div className="table-scroll">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Local</th>
                  <th className="num">Ordem de venda</th>
                  <th className="num">Ordem de compra</th>
                  <th className="num">Vendendo na hora</th>
                  <th className="num">Com ordem própria</th>
                  <th>Venda</th>
                  <th>Compra</th>
                </tr>
              </thead>
              <tbody>
                {ALL_LOCATIONS.map((city) => {
                  const r = byCity.get(city)
                  const sellMin = r?.sell_price_min ?? 0
                  const buyMax = r?.buy_price_max ?? 0
                  const isBM = city === BLACK_MARKET
                  const isCheapest = summary.cheapest?.city === city
                  return (
                    <tr key={city}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span style={{ color: isBM ? 'var(--gold-lite)' : undefined, fontWeight: isBM ? 600 : 400 }}>
                          {isBM ? 'Mercado Negro' : city}
                        </span>
                        {isCheapest && <span className="badge badge--fresh" style={{ marginLeft: 8 }}>menor preço</span>}
                      </td>
                      <td className="num">{sellMin > 0 ? n(sellMin) : <span className="dim">—</span>}</td>
                      <td className="num">{buyMax > 0 ? n(buyMax) : <span className="dim">—</span>}</td>
                      <td className="num dim">{buyMax > 0 ? n(netInstantSell(buyMax, taxes)) : '—'}</td>
                      <td className="num dim">{sellMin > 0 ? n(netSellOrder(sellMin, taxes)) : '—'}</td>
                      <td>
                        <AgeBadge hours={ageHours(r?.sell_price_min_date)} />
                      </td>
                      <td>
                        <AgeBadge hours={ageHours(r?.buy_price_max_date)} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <p className="dim" style={{ fontSize: 12.5, marginTop: 10 }}>
            "Ordem de venda" é o menor preço pedido por quem vende — é o que você paga comprando na
            hora. "Ordem de compra" é o maior preço oferecido por quem compra — é o que você recebe
            vendendo na hora, antes do imposto de {(taxes.salesTax * 100).toFixed(0)} %.
          </p>
        </>
      )}

      {!item && (
        <div className="card">
          <Empty title="Busque um item para começar">
            <p>Experimente "barra de aço", "machado", "mochila" ou um ID como T6_PLANKS.</p>
          </Empty>
        </div>
      )}
    </div>
  )
}
