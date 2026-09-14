import { useMemo, useState } from 'react'
import { n, pct, signed } from '../lib/format'
import {
  costBuyOrder,
  costInstantBuy,
  netInstantSell,
  netSellOrder,
  roi,
  type BuyMode,
  type SellMode,
} from '../lib/market'
import { useSettings } from '../lib/settings'
import { Alert, Field, NumberInput, Select, Stat } from '../components/ui'

/**
 * Calculadora manual: o usuário digita os preços que está vendo no jogo e vê
 * quanto sobra depois das taxas. Serve para conferir qualquer negócio, inclusive
 * os que nenhum scanner cobre.
 */
export function Calculator() {
  const { taxes, premium } = useSettings()

  const [buyPrice, setBuyPrice] = useState(100_000)
  const [sellPrice, setSellPrice] = useState(150_000)
  const [qty, setQty] = useState(1)
  const [extraCost, setExtraCost] = useState(0)
  const [buyMode, setBuyMode] = useState<BuyMode>('instant')
  const [sellMode, setSellMode] = useState<SellMode>('order')

  const r = useMemo(() => {
    const unitCost =
      (buyMode === 'instant' ? costInstantBuy(buyPrice) : costBuyOrder(buyPrice, taxes)) + extraCost
    const unitNet = sellMode === 'instant' ? netInstantSell(sellPrice, taxes) : netSellOrder(sellPrice, taxes)
    const unitProfit = unitNet - unitCost

    const salesTax = sellPrice * taxes.salesTax
    const setupSell = sellMode === 'order' ? sellPrice * taxes.setupFee : 0
    const setupBuy = buyMode === 'order' ? buyPrice * taxes.setupFee : 0

    return {
      unitCost,
      unitNet,
      unitProfit,
      unitRoi: roi(unitProfit, unitCost),
      totalCost: unitCost * qty,
      totalProfit: unitProfit * qty,
      totalFees: (salesTax + setupSell + setupBuy) * qty,
      breakEven: unitCost / (1 - taxes.salesTax - (sellMode === 'order' ? taxes.setupFee : 0)),
    }
  }, [buyPrice, sellPrice, qty, extraCost, buyMode, sellMode, taxes])

  const good = r.unitProfit > 0

  return (
    <div className="rise">
      <div className="page-head">
        <div className="eyebrow">Ferramenta 05</div>
        <h1>Calculadora de lucro</h1>
        <p>
          Digite os preços que você está vendo no jogo e veja o que sobra depois do imposto de venda e
          da taxa de montagem. Funciona para qualquer negócio — flip, craft, loot revendido.
        </p>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr)', gap: 18 }}>
        <div className="card card--pad">
          <div className="section-title">Compra</div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Field label="Preço de compra">
              <NumberInput value={buyPrice} onChange={setBuyPrice} step={1000} />
            </Field>
            <Field label="Como você compra">
              <Select<BuyMode>
                value={buyMode}
                onChange={setBuyMode}
                options={[
                  { value: 'instant', label: 'Na hora (sem taxa)' },
                  { value: 'order', label: 'Ordem de compra' },
                ]}
              />
            </Field>
            <Field label="Quantidade">
              <NumberInput value={qty} onChange={setQty} min={1} />
            </Field>
            <Field label="Custo extra por unidade" hint="Transporte, taxa de estação, o que for.">
              <NumberInput value={extraCost} onChange={setExtraCost} step={100} />
            </Field>
          </div>

          <hr className="hr" />

          <div className="section-title">Venda</div>
          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Field label="Preço de venda">
              <NumberInput value={sellPrice} onChange={setSellPrice} step={1000} />
            </Field>
            <Field label="Como você vende">
              <Select<SellMode>
                value={sellMode}
                onChange={setSellMode}
                options={[
                  { value: 'order', label: 'Ordem de venda própria' },
                  { value: 'instant', label: 'Na hora (ordem de compra)' },
                ]}
              />
            </Field>
          </div>

          <div style={{ marginTop: 14 }}>
            <Alert kind="info">
              Imposto de venda em <b>{(taxes.salesTax * 100).toFixed(0)} %</b>
              {premium ? ' (com Premium)' : ' (sem Premium)'} e taxa de montagem de{' '}
              <b>{(taxes.setupFee * 100).toFixed(1)} %</b>. Troque o Premium lá em cima, na barra do
              topo.
            </Alert>
          </div>
        </div>

        <div className="card card--pad">
          <div className="section-title">Resultado</div>

          <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Stat
              k="Lucro por unidade"
              v={signed(r.unitProfit)}
              s={pct(r.unitRoi, 1) + ' de retorno'}
              tone={good ? 'up' : 'down'}
            />
            <Stat
              k={`Lucro em ${n(qty)} un.`}
              v={signed(r.totalProfit)}
              s={`capital de ${n(r.totalCost)}`}
              tone={good ? 'up' : 'down'}
            />
          </div>

          <hr className="hr" />

          <table className="tbl" style={{ minWidth: 0 }}>
            <tbody>
              <Line k="Custo por unidade" v={n(r.unitCost)} />
              <Line k="Recebido por unidade (líquido)" v={n(r.unitNet)} />
              <Line k="Taxas totais" v={n(r.totalFees)} tone="down" />
              <Line
                k="Preço mínimo para empatar"
                v={n(r.breakEven)}
                hint="Abaixo disso a venda dá prejuízo."
              />
            </tbody>
          </table>

          <div style={{ marginTop: 16 }}>
            {good ? (
              <Alert kind="info">
                Cada unidade devolve <b>{n(r.unitNet)}</b> contra <b>{n(r.unitCost)}</b> de custo.
                Para o negócio virar prata de verdade, o item precisa girar — margem alta em item
                parado rende menos por hora que margem magra em item líquido.
              </Alert>
            ) : (
              <Alert kind="warn">
                Nesse preço o negócio dá prejuízo de <b>{n(Math.abs(r.unitProfit))}</b> por unidade.
                Você precisaria vender a pelo menos <b>{n(r.breakEven)}</b> só para empatar.
              </Alert>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Line({ k, v, tone, hint }: { k: string; v: string; tone?: 'down'; hint?: string }) {
  return (
    <tr>
      <td style={{ paddingLeft: 0 }}>
        {k}
        {hint && <div className="dim" style={{ fontSize: 11.5 }}>{hint}</div>}
      </td>
      <td className={`num strong-num${tone ? ` ${tone}` : ''}`} style={{ paddingRight: 0 }}>
        {v}
      </td>
    </tr>
  )
}
