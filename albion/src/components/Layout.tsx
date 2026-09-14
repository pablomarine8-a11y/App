import { NavLink, Outlet } from 'react-router-dom'
import { REGIONS, type Region } from '../lib/aodp'
import { CATALOG_DATE } from '../lib/catalog'
import { useSettings } from '../lib/settings'
import { Select, Switch } from './ui'

const TABS = [
  { to: '/', label: 'Início', end: true },
  { to: '/mercado-negro', label: 'Mercado Negro' },
  { to: '/transporte', label: 'Transporte' },
  { to: '/refino', label: 'Refino' },
  { to: '/precos', label: 'Preços' },
  { to: '/calculadora', label: 'Calculadora' },
]

export function Layout() {
  const { region, premium, set } = useSettings()

  return (
    <div className="shell">
      <header className="topbar">
        <div className="wrap topbar__inner">
          <NavLink to="/" className="brand">
            <img src="./icon.svg" alt="" width={30} height={30} />
            <b>FORJA DE PRATA</b>
          </NavLink>

          <nav className="nav">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => (isActive ? 'on' : '')}>
                {t.label}
              </NavLink>
            ))}
          </nav>

          <div className="rowline" style={{ gap: 14 }}>
            <Switch checked={premium} onChange={(v) => set('premium', v)} label="Premium" />
            <div style={{ width: 132 }}>
              <Select<Region>
                value={region}
                onChange={(v) => set('region', v)}
                options={REGIONS.map((r) => ({ value: r.id, label: r.label }))}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="wrap">
          <Outlet />
        </div>
      </main>

      <footer className="foot">
        <div className="wrap">
          <p>
            Preços fornecidos pelo{' '}
            <a href="https://www.albion-online-data.com/" target="_blank" rel="noreferrer noopener">
              Albion Online Data Project
            </a>
            , alimentado por jogadores que rodam o cliente de captura. Nenhuma cotação é oficial nem
            garantida — confira a idade do dado antes de mover prata.
          </p>
          <p>
            Nomes, ícones e catálogo de itens vêm dos arquivos públicos do jogo (
            <a href="https://github.com/ao-data/ao-bin-dumps" target="_blank" rel="noreferrer noopener">
              ao-bin-dumps
            </a>
            , atualizado em {CATALOG_DATE}). Projeto de fã, sem vínculo com a Sandbox Interactive.
          </p>
        </div>
      </footer>
    </div>
  )
}
