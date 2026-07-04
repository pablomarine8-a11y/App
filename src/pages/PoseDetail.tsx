import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPose, getCategory, posesByCategory } from '../data/poses'
import { getFavorites, toggleFavorite } from '../lib/prefs'
import PoseImage from '../components/PoseImage'
import PoseCard from '../components/PoseCard'
import { HeartIcon } from '../components/icons'

export default function PoseDetail() {
  const { poseId } = useParams()
  const [favorites, setFavorites] = useState<string[]>(getFavorites)

  const pose = poseId ? getPose(poseId) : undefined
  if (!pose) {
    return (
      <main className="page">
        <p className="empty-state">Pose não encontrada.</p>
      </main>
    )
  }

  const category = getCategory(pose.categoryId)
  const faved = favorites.includes(pose.id)
  const related = posesByCategory(pose.categoryId)
    .filter((p) => p.id !== pose.id)
    .slice(0, 2)

  return (
    <main className="page">
      <Link to={`/galeria/${pose.categoryId}`} className="back-link">
        ‹ {category?.name}
      </Link>

      <div className="detail-hero">
        <PoseImage pose={pose} large />
        <button
          className={`fav-btn${faved ? ' faved' : ''}`}
          aria-label={faved ? 'Remover dos favoritos' : 'Favoritar'}
          onClick={() => setFavorites(toggleFavorite(pose.id))}
        >
          <HeartIcon filled={faved} width={18} height={18} />
        </button>
      </div>

      <h1 className="page-title" style={{ marginTop: 18 }}>
        {pose.title}
      </h1>
      <p className="page-subtitle">{pose.description}</p>

      <p className="section-label">Como fotografar</p>
      <div className="card" style={{ padding: '4px 14px' }}>
        <div className="tip-block">
          <span className="tip-label">Ângulo</span>
          <span className="tip-text">{pose.tips.angulo}</span>
        </div>
        <div className="tip-block">
          <span className="tip-label">Enquadramento</span>
          <span className="tip-text">{pose.tips.enquadramento}</span>
        </div>
        <div className="tip-block">
          <span className="tip-label">Luz</span>
          <span className="tip-text">{pose.tips.luz}</span>
        </div>
      </div>

      <button
        className={`btn btn-block ${faved ? 'btn-ghost' : 'btn-primary'}`}
        style={{ marginTop: 16 }}
        onClick={() => setFavorites(toggleFavorite(pose.id))}
      >
        <HeartIcon filled={faved} width={15} height={15} />
        {faved ? 'No roteiro da sessão — remover' : 'Adicionar ao roteiro da sessão'}
      </button>

      {related.length > 0 && (
        <>
          <p className="section-label">Na mesma linha</p>
          <div className="card-grid">
            {related.map((p) => (
              <PoseCard
                key={p.id}
                pose={p}
                faved={favorites.includes(p.id)}
                onToggleFav={(id) => setFavorites(toggleFavorite(id))}
              />
            ))}
          </div>
        </>
      )}
    </main>
  )
}
