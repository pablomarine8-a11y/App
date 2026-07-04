import { Link, useParams } from 'react-router-dom'
import { getGuide } from '../data/guides'

export default function GuideDetail() {
  const { guideId } = useParams()
  const guide = guideId ? getGuide(guideId) : undefined

  if (!guide) {
    return (
      <main className="page">
        <p className="empty-state">Guia não encontrado.</p>
      </main>
    )
  }

  return (
    <main className="page">
      <Link to="/guias" className="back-link">
        ‹ Guias
      </Link>
      <h1 className="page-title">
        {guide.emoji} {guide.title}
      </h1>
      <p className="page-subtitle">{guide.summary}</p>

      {guide.sections.map((section) => (
        <section key={section.title} className="guide-section">
          <h3>{section.title}</h3>
          {section.paragraphs?.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
          {section.bullets && (
            <ul>
              {section.bullets.map((b) => (
                <li key={b.slice(0, 32)}>{b}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  )
}
