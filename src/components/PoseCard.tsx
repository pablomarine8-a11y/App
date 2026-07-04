import { Link } from 'react-router-dom'
import type { Pose } from '../data/poses'
import { getCategory } from '../data/poses'
import PoseImage from './PoseImage'

interface Props {
  pose: Pose
  faved: boolean
  onToggleFav: (poseId: string) => void
}

export default function PoseCard({ pose, faved, onToggleFav }: Props) {
  const category = getCategory(pose.categoryId)
  return (
    <div className="card pose-card">
      <Link to={`/pose/${pose.id}`} style={{ position: 'relative', display: 'block' }}>
        <PoseImage pose={pose} />
        <button
          className={`fav-btn${faved ? ' faved' : ''}`}
          aria-label={faved ? 'Remover dos favoritos' : 'Favoritar'}
          onClick={(e) => {
            e.preventDefault()
            onToggleFav(pose.id)
          }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill={faved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8">
            <path d="M12 20.5S4 15 4 9.5A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8 2.9c0 5.5-8 11-8 11Z" strokeLinejoin="round" />
          </svg>
        </button>
      </Link>
      <Link to={`/pose/${pose.id}`} className="pose-card-title">
        {pose.title}
      </Link>
      <span className="pose-card-meta">{category?.name}</span>
    </div>
  )
}
