import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { categories, poses, posesByCategory, getCategory } from '../data/poses'
import { getFavorites, toggleFavorite } from '../lib/prefs'
import PoseCard from '../components/PoseCard'
import { HeartIcon } from '../components/icons'

export default function Gallery() {
  const { categoryId } = useParams()
  const [favorites, setFavorites] = useState<string[]>(getFavorites)
  const [showFavsOnly, setShowFavsOnly] = useState(false)

  const category = categoryId ? getCategory(categoryId) : undefined
  let visible = category ? posesByCategory(category.id) : poses
  if (showFavsOnly) visible = visible.filter((p) => favorites.includes(p.id))

  return (
    <main className="page">
      <h1 className="page-title">{category ? category.name : 'Galeria de poses'}</h1>
      <p className="page-subtitle">
        {category ? category.tagline : 'Ideias por categoria, com dicas de ângulo, enquadramento e luz.'}
      </p>

      <div className="pill-row" style={{ marginTop: 16 }}>
        <Link to="/galeria" className={`pill${!category ? ' active' : ''}`}>
          Todas
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={`/galeria/${cat.id}`}
            className={`pill${category?.id === cat.id ? ' active' : ''}`}
          >
            {cat.name}
          </Link>
        ))}
        <button
          className={`pill${showFavsOnly ? ' active' : ''}`}
          onClick={() => setShowFavsOnly((v) => !v)}
        >
          <HeartIcon filled width={13} height={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          Favoritas
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="empty-state">
          Nenhuma pose favoritada ainda. Toque no coração de uma pose para montar seu roteiro.
        </p>
      ) : (
        <div className="card-grid">
          {visible.map((pose) => (
            <PoseCard
              key={pose.id}
              pose={pose}
              faved={favorites.includes(pose.id)}
              onToggleFav={(id) => setFavorites(toggleFavorite(id))}
            />
          ))}
        </div>
      )}
    </main>
  )
}
