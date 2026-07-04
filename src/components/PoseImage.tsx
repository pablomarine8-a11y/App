import type { Pose } from '../data/poses'

/**
 * Mostra a foto da pose quando `pose.image` está preenchido no manifesto;
 * caso contrário, desenha um placeholder autoral: fundo ameixa em gradiente
 * + desenho de linha contínua (contour drawing) da categoria, com variação
 * de enquadramento derivada do id da pose.
 */

// Uma curva de linha única por categoria, sugerindo a silhueta sem mostrar.
const lineArt: Record<string, string> = {
  // ombro e cabelo em perfil
  'solo-fem': 'M22 88 C30 70 24 58 34 48 C44 38 40 26 50 22 C60 18 68 26 66 34 C64 42 54 42 52 50 C50 58 62 62 66 74',
  // costas e braço erguido
  'solo-masc': 'M30 90 C28 68 34 60 32 46 C30 32 40 20 50 24 C60 28 56 40 62 46 C68 52 70 66 64 90',
  // dois perfis que quase se tocam
  casal: 'M26 84 C30 64 26 52 36 44 C44 38 46 30 42 22 M74 84 C70 64 74 52 64 44 C56 38 54 30 58 22',
  // figura recostada
  boudoir: 'M12 74 C24 70 30 58 42 56 C56 54 58 42 66 40 C74 38 82 44 88 42 M12 82 L88 82',
  // curva de quadril e cintura
  silhuetas: 'M44 8 C36 24 56 34 48 50 C42 62 52 72 46 92',
  // linha da clavícula e pescoço
  closeups: 'M14 62 C30 56 38 60 50 52 C58 46 60 36 58 26 M50 52 C56 60 70 62 84 58',
}

function hashCode(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0
  return Math.abs(hash)
}

export default function PoseImage({ pose, large = false }: { pose: Pose; large?: boolean }) {
  if (pose.image) {
    // data: cobre a prévia empacotada em arquivo único; caminho normal no app
    const src = pose.image.startsWith('data:') ? pose.image : `/${pose.image}`
    return <img src={src} alt={pose.title} className="pose-photo" loading="lazy" />
  }
  const seed = hashCode(pose.id)
  const path = lineArt[pose.categoryId] ?? lineArt.silhuetas
  // varia levemente enquadramento e posição da luz entre poses da mesma categoria
  const shift = (seed % 14) - 7
  const glowX = 25 + (seed % 50)
  const sparkX = 16 + (seed % 62)
  const sparkY = 14 + ((seed >> 3) % 26)

  return (
    <div
      className="placeholder-art"
      style={{ background: `linear-gradient(${150 + shift * 3}deg, #2b1524, #170c13 72%)` }}
      role="img"
      aria-label={pose.title}
    >
      <svg
        className="placeholder-line"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`glow-${pose.id}`} cx={`${glowX}%`} cy="18%" r="75%">
            <stop offset="0%" stopColor="rgba(201,109,139,0.28)" />
            <stop offset="100%" stopColor="rgba(201,109,139,0)" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#glow-${pose.id})`} />
        <g transform={`translate(${shift} 0)`}>
          <path
            d={path}
            fill="none"
            stroke="rgba(232,164,184,0.75)"
            strokeWidth={large ? 1 : 1.4}
            strokeLinecap="round"
          />
        </g>
        <path
          d={`M${sparkX} ${sparkY}l1.1 2.6 2.6 1.1-2.6 1.1-1.1 2.6-1.1-2.6-2.6-1.1 2.6-1.1Z`}
          fill="rgba(207,169,114,0.55)"
        />
      </svg>
    </div>
  )
}
