import { Link } from 'react-router-dom'
import { CATALOG } from '../lib/catalog'
import { n } from '../lib/format'
import { FREE_TAX, PREMIUM_TAX, SETUP_FEE } from '../lib/market'

const TOOLS = [
  {
    to: '/mercado-negro',
    num: '01',
    name: 'Scanner do Mercado Negro',
    desc: 'Varre milhares de equipamentos comparando a menor ordem de venda de cada cidade real com o que o Mercado Negro de Caerleon está pagando agora.',
    tag: 'O maior lucro por viagem',
  },
  {
    to: '/transporte',
    num: '02',
    name: 'Arbitragem entre cidades',
    desc: 'Acha o que está barato numa cidade e caro em outra, monta a rota e já mostra o líquido depois do imposto e da taxa de montagem.',
    tag: 'Baixo risco, giro constante',
  },
  {
    to: '/refino',
    num: '03',
    name: 'Calculadora de refino',
    desc: 'Compara as cinco linhas de material em todos os tiers ao mesmo tempo, com taxa de retorno de recursos, foco e bônus de cidade na conta.',
    tag: 'Lucro passivo em escala',
  },
  {
    to: '/precos',
    num: '04',
    name: 'Consulta de preços',
    desc: 'Todas as cidades e o Mercado Negro lado a lado, com a idade de cada cotação e o que sobra no bolso depois das taxas.',
    tag: 'Antes de qualquer compra',
  },
  {
    to: '/calculadora',
    num: '05',
    name: 'Calculadora de lucro',
    desc: 'Digite os números que você está vendo no jogo e veja o líquido, o retorno e o preço mínimo para não sair no prejuízo.',
    tag: 'Confere qualquer negócio',
  },
]

export function Home() {
  return (
    <div className="rise">
      <section style={{ maxWidth: 760, marginBottom: 48 }}>
        <div className="eyebrow">Ferramentas de mercado · Albion Online</div>
        <h1 style={{ fontSize: 'clamp(32px, 6vw, 52px)', lineHeight: 1.08, marginBottom: 16 }}>
          Prata não vem de sorte.
          <br />
          Vem de <span style={{ color: 'var(--gold-lite)' }}>diferença de preço</span>.
        </h1>
        <p style={{ fontSize: 17, color: 'var(--text-dim)', margin: 0 }}>
          Cinco ferramentas que leem o mercado em tempo quase real, descontam imposto e taxa de
          montagem e mostram onde a margem realmente está. Grátis, sem cadastro, sem instalar nada —
          e cada cotação vem com a idade dela, porque preço velho é a forma mais comum de perder
          prata.
        </p>
        <div className="rowline" style={{ marginTop: 26 }}>
          <Link className="btn btn--primary" to="/mercado-negro">
            Começar pelo Mercado Negro
          </Link>
          <Link className="btn btn--ghost" to="/precos">
            Só consultar um preço
          </Link>
        </div>
      </section>

      <section style={{ marginBottom: 48 }}>
        <div className="section-title">As ferramentas</div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          {TOOLS.map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="card card--pad"
              style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
            >
              <div className="rowline spread" style={{ marginBottom: 10 }}>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 13,
                    color: 'var(--gold)',
                    letterSpacing: '0.1em',
                  }}
                >
                  {t.num}
                </span>
                <span className="badge badge--neutral">{t.tag}</span>
              </div>
              <h3 style={{ fontSize: 19, marginBottom: 8 }}>{t.name}</h3>
              <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: 14 }}>{t.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 48 }}>
        <div className="section-title">Como a conta é feita</div>
        <div className="card card--pad">
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            <Explain title="Comprar na hora não tem taxa">
              Pegar de uma ordem de venda já existente custa exatamente o preço anunciado. É o custo
              que todas as ferramentas usam como base.
            </Explain>
            <Explain title={`Vender custa ${(PREMIUM_TAX * 100).toFixed(0)} % ou ${(FREE_TAX * 100).toFixed(0)} %`}>
              O imposto de venda é de {(PREMIUM_TAX * 100).toFixed(0)} % com Premium e{' '}
              {(FREE_TAX * 100).toFixed(0)} % sem. O botão no topo do site troca os dois em todas as
              páginas de uma vez.
            </Explain>
            <Explain title={`Ordem própria pesa mais ${(SETUP_FEE * 100).toFixed(1)} %`}>
              Criar a sua ordem de venda cobra a taxa de montagem na hora, e ela não volta se a ordem
              não vender. Vender na hora evita essa taxa, mas aceita um preço pior.
            </Explain>
            <Explain title="Retorno de recursos reduz o custo">
              No refino, parte do material volta para você. Uma taxa de retorno de 36,7 % significa
              que a receita de 2 brutos consome, na prática, cerca de 1,27.
            </Explain>
          </div>
        </div>
      </section>

      <section>
        <div className="card card--pad">
          <div className="rowline spread">
            <div>
              <h3 style={{ fontSize: 17, marginBottom: 6 }}>De onde vêm os dados</h3>
              <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: 14, maxWidth: '62ch' }}>
                Os preços são do Albion Online Data Project, alimentado por jogadores que rodam o
                cliente de captura enquanto jogam. Isso significa que nenhuma cidade tem cobertura
                perfeita: item pouco visitado fica com cotação velha. Por isso toda tabela mostra a
                idade do dado, e você pode cortar qualquer coisa acima do limite que definir.
              </p>
            </div>
            <div className="stat" style={{ minWidth: 170 }}>
              <span className="stat__k">Catálogo local</span>
              <span className="stat__v">{n(CATALOG.length)}</span>
              <span className="stat__s">itens com nome em PT-BR</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function Explain({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontWeight: 600, marginBottom: 5, color: 'var(--gold-lite)', fontSize: 14 }}>
        {title}
      </div>
      <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-dim)' }}>{children}</p>
    </div>
  )
}
