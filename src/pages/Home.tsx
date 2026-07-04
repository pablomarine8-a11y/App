import { Link } from 'react-router-dom'
import { categories } from '../data/poses'
import { guides } from '../data/guides'
import { CategoryIcon, GuideIcon } from '../components/icons'

export default function Home() {
  return (
    <main className="page">
      <div className="hero">
        <p className="eyebrow">Poses · Luz · Privacidade</p>
        <h1>
          Pronto para criar algo <em>incrível</em> hoje?
        </h1>
        <p>Inspiração, técnica e privacidade para suas fotos mais íntimas.</p>
      </div>

      <p className="section-label">Explorar poses</p>
      <div className="card">
        {categories.map((cat) => (
          <Link key={cat.id} to={`/galeria/${cat.id}`} className="row-link">
            <span className="row-icon">
              <CategoryIcon id={cat.id} />
            </span>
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
        <Link
          to="/guias"
          className="row-link"
          style={{ justifyContent: 'center', color: 'var(--rose)', fontSize: '0.85rem' }}
        >
          Ver todos os guias
        </Link>
      </div>

      <p className="section-label">Privacidade em primeiro lugar</p>
      <div className="notice">
        Suas fotos ficam criptografadas <strong>somente no seu aparelho</strong>, protegidas por
        PIN, no <Link to="/cofre" style={{ color: 'var(--rose)' }}>Cofre</Link>. Nada é enviado
        para servidor — nem poderia: o app não tem um.
      </div>
    </main>
  )
}
