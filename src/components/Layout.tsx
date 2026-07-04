import { NavLink, Outlet } from 'react-router-dom'

const navItems = [
  {
    to: '/',
    label: 'Início',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 10.5 12 3l9 7.5V21h-6v-6h-6v6H3z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: '/galeria',
    label: 'Galeria',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="9" cy="9" r="2" />
        <path d="m5 19 6-6 4 4 4-4" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    to: '/guias',
    label: 'Guias',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 5c-2-1.5-5-1.5-8-.5v14c3-1 6-1 8 .5 2-1.5 5-1.5 8-.5v-14c-3-1-6-1-8 .5Z" strokeLinejoin="round" />
        <path d="M12 5v14.5" />
      </svg>
    ),
  },
  {
    to: '/sessao',
    label: 'Sessão',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="4" width="16" height="17" rx="3" />
        <path d="m8.5 12.5 2.5 2.5 4.5-5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 2.5h6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    to: '/cofre',
    label: 'Cofre',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="10" width="16" height="11" rx="3" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <circle cx="12" cy="15.5" r="1.6" />
      </svg>
    ),
  },
]

export default function Layout() {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <img src="/icons/icon.svg" alt="" className="brand-mark" />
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
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  )
}
