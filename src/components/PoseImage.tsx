import type { Pose } from '../data/poses'
import { getCategory } from '../data/poses'

/**
 * Mostra a foto da pose quando `pose.image` está preenchido no manifesto;
 * caso contrário, gera um placeholder elegante com gradiente derivado do id.
 */

const palettes = [
  ['#4a1628', '#1d1016'],
  ['#3d2114', '#171016'],
  ['#20263d', '#120e18'],
  ['#3a1a3a', '#160f18'],
  ['#173029', '#0f1512'],
  ['#402a10', '#181017'],
]

function hashCode(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0
  return Math.abs(hash)
}

export default function PoseImage({ pose, large = false }: { pose: Pose; large?: boolean }) {
  if (pose.image) {
    return <img src={`/${pose.image}`} alt={pose.title} className="pose-photo" loading="lazy" />
  }
  const [from, to] = palettes[hashCode(pose.id) % palettes.length]
  const angle = 100 + (hashCode(pose.title) % 90)
  const category = getCategory(pose.categoryId)
  return (
    <div
      className="placeholder-art"
      style={{ background: `linear-gradient(${angle}deg, ${from}, ${to})` }}
      role="img"
      aria-label={pose.title}
    >
      <span className="placeholder-glyph" style={large ? { fontSize: '4.2rem' } : undefined}>
        {category?.emoji}
      </span>
    </div>
  )
}
