import { Link } from 'react-router-dom'
import { guides } from '../data/guides'
import { GuideIcon } from '../components/icons'

export default function Guides() {
  return (
    <main className="page">
      <h1 className="page-title">Guias de técnica</h1>
      <p className="page-subtitle">Luz, cenário, celular e segurança — o essencial sem jargão.</p>

      <div className="card" style={{ marginTop: 18 }}>
        {guides.map((guide) => (
          <Link key={guide.id} to={`/guias/${guide.id}`} className="row-link">
            <span className="row-icon">
              <GuideIcon id={guide.id} />
            </span>
            <span className="row-body">
              <span className="row-title">{guide.title}</span>
              <span className="row-desc">{guide.summary}</span>
            </span>
            <span className="chevron">›</span>
          </Link>
        ))}
      </div>
    </main>
  )
}
