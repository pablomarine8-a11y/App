import { NavLink, Outlet } from 'react-router-dom'
import { NavIcon, SparkIcon } from './icons'

const navItems = [
  { to: '/', id: 'inicio', label: 'Início' },
  { to: '/galeria', id: 'galeria', label: 'Galeria' },
  { to: '/guias', id: 'guias', label: 'Guias' },
  { to: '/sessao', id: 'sessao', label: 'Sessão' },
  { to: '/cofre', id: 'cofre', label: 'Cofre' },
]

export default function Layout() {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <SparkIcon className="brand-spark" />
          <span className="brand">Alcova</span>
          <span className="badge-18">18+</span>
        </div>
      </header>

      <Outlet />

      <nav className="bottom-nav" aria-label="Navegação principal">
        <div className="bottom-nav-inner">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <NavIcon id={item.id} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}
