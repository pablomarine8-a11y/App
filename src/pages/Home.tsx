import { Link } from 'react-router-dom'
import { categories } from '../data/poses'
import { guides } from '../data/guides'

export default function Home() {
  return (
    <main className="page">
      <h1 className="page-title">Boa sessão. 🥂</h1>
      <p className="page-subtitle">
        Inspiração, técnica e privacidade para suas fotos mais íntimas.
      </p>

      <p className="section-label">Explorar poses</p>
      <div className="card">
        {categories.map((cat) => (
          <Link key={cat.id} to={`/galeria/${cat.id}`} className="row-link">
            <span className="row-icon">{cat.emoji}</span>
            <span className="row-body">
              <span className="row-title">{cat.name}</span>
              <span className="row-desc">{cat.tagline}</span>
            </span>
            <span className="chevron">›</span>
          </Link>
        ))}
      </div>

      <p className="section-label">Aprenda a técnica</p>
      <div className="card">
        {guides.slice(0, 3).map((guide) => (
          <Link key={guide.id} to={`/guias/${guide.id}`} className="row-link">
            <span className="row-icon">{guide.emoji}</span>
            <span className="row-body">
              <span className="row-title">{guide.title}</span>
              <span className="row-desc">{guide.summary}</span>
            </span>
            <span className="chevron">›</span>
          </Link>
        ))}
        <Link to="/guias" className="row-link" style={{ justifyContent: 'center', color: 'var(--gold-soft)', fontSize: '0.85rem' }}>
          Ver todos os guias
        </Link>
      </div>

      <p className="section-label">Privacidade em primeiro lugar</p>
      <div className="notice">
        Suas fotos ficam criptografadas <strong>somente no seu aparelho</strong>, protegidas por
        PIN, no <Link to="/cofre" style={{ color: 'var(--gold)' }}>Cofre</Link>. Nada é enviado
        para servidor — nem poderia: o app não tem um.
      </div>
    </main>
  )
}
