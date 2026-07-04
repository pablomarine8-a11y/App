import { Link } from 'react-router-dom'
import type { Pose } from '../data/poses'
import { getCategory } from '../data/poses'
import PoseImage from './PoseImage'
import { HeartIcon } from './icons'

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
          <HeartIcon filled={faved} width={18} height={18} />
        </button>
      </Link>
      <Link to={`/pose/${pose.id}`} className="pose-card-title">
        {pose.title}
      </Link>
      <span className="pose-card-meta">{category?.name}</span>
    </div>
  )
}
