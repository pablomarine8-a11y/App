import type { ReactNode, SVGProps } from 'react'

/**
 * Conjunto de ícones de linha da marca — traço 1.6, terminações arredondadas.
 * Categorias e guias referenciam estes ids nos manifests de dados.
 */

function Base({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export function SparkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2c.9 5.2 2.9 7.4 8 8.3-5.1 1.4-7.1 3.6-8 9.7-.9-6.1-2.9-8.3-8-9.7 5.1-.9 7.1-3.1 8-8.3Z" />
    </svg>
  )
}

/* ---------- categorias ---------- */

const categoryIcons: Record<string, ReactNode> = {
  // rosa estilizada: espiral + haste
  'solo-fem': (
    <>
      <path d="M12 10.2c1.6-.3 2.4-1.9 1.4-3-.9-1-2.8-.6-3.3.8-.7 1.9.8 3.7 2.8 3.5 2.5-.2 3.7-2.9 2.5-5" />
      <path d="M12 12v8" />
      <path d="M12 17c-2.4 0-3.8-1-4.4-3" />
    </>
  ),
  // chama
  'solo-masc': (
    <>
      <path d="M12 3.5c.6 3-4.5 5.4-4.5 10a4.5 4.5 0 0 0 9 0c0-2.2-1-3.7-2-5-.4 1-.9 1.5-1.8 2-.4-2.4-.4-4.6-.7-7Z" />
    </>
  ),
  // dois anéis entrelaçados
  casal: (
    <>
      <circle cx="9.2" cy="12" r="5" />
      <circle cx="14.8" cy="12" r="5" />
    </>
  ),
  // cama com cabeceira
  boudoir: (
    <>
      <path d="M3.5 18.5v-8M3.5 13h17v5.5" />
      <path d="M6 13v-2.2a1.8 1.8 0 0 1 1.8-1.8h2.4A1.8 1.8 0 0 1 12 10.8V13" />
      <path d="M20.5 13v-1.8a3.2 3.2 0 0 0-3.2-3.2H12" />
    </>
  ),
  // lua crescente
  silhuetas: (
    <>
      <path d="M18.5 14.8A7.6 7.6 0 0 1 9.2 5.5a7.6 7.6 0 1 0 9.3 9.3Z" />
    </>
  ),
  // lupa
  closeups: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15.2 15.2 5 5" />
    </>
  ),
}

/* ---------- guias ---------- */

const guideIcons: Record<string, ReactNode> = {
  // sol
  'luz-natural': (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M18.2 5.8l-1.4 1.4M7.2 16.8l-1.4 1.4" />
    </>
  ),
  // círculo meio-sombra
  sombras: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 1 0 16" fill="currentColor" stroke="none" opacity="0.35" />
      <path d="M12 4v16" />
    </>
  ),
  // espelho oval de pé
  espelhos: (
    <>
      <ellipse cx="12" cy="9.5" rx="5.5" ry="7" />
      <path d="M8.5 20.5h7M12 16.5v4" />
      <path d="M9.8 8.2c.4-1.4 1.3-2.3 2.6-2.7" />
    </>
  ),
  // tecido em ondas
  cenario: (
    <>
      <path d="M3 8c3-2.6 6-2.6 9 0s6 2.6 9 0" />
      <path d="M3 13c3-2.6 6-2.6 9 0s6 2.6 9 0" />
      <path d="M3 18c3-2.6 6-2.6 9 0s6 2.6 9 0" />
    </>
  ),
  // celular com timer
  celular: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.4" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 10.3V12l1.2 1" />
    </>
  ),
  // sliders de edição
  'edicao-privacidade': (
    <>
      <path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9" />
      <circle cx="15" cy="7.5" r="2" />
      <circle cx="9" cy="16.5" r="2" />
    </>
  ),
  // escudo
  seguranca: (
    <>
      <path d="M12 3.5 5 6.2v5.1c0 4.6 3 7.7 7 9.2 4-1.5 7-4.6 7-9.2V6.2L12 3.5Z" />
      <path d="m9.2 11.8 2 2 3.6-3.8" />
    </>
  ),
}

/* ---------- utilidades ---------- */

export function CategoryIcon({ id, ...props }: { id: string } & SVGProps<SVGSVGElement>) {
  return <Base {...props}>{categoryIcons[id] ?? <circle cx="12" cy="12" r="7" />}</Base>
}

export function GuideIcon({ id, ...props }: { id: string } & SVGProps<SVGSVGElement>) {
  return <Base {...props}>{guideIcons[id] ?? <circle cx="12" cy="12" r="7" />}</Base>
}

export function HeartIcon({ filled, ...props }: { filled?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <Base {...props} fill={filled ? 'currentColor' : 'none'}>
      <path d="M12 20.5S4 15 4 9.5A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8 2.9c0 5.5-8 11-8 11Z" />
    </Base>
  )
}

export function LockIcon({ open, ...props }: { open?: boolean } & SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="3" />
      {open ? <path d="M8 10.5V7a4 4 0 0 1 7.8-1.2" /> : <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />}
      <circle cx="12" cy="15.5" r="1.5" />
    </Base>
  )
}

export const navIcons: Record<string, ReactNode> = {
  inicio: <path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1v-9.5Z" />,
  galeria: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <circle cx="9" cy="9" r="1.8" />
      <path d="m5 18.5 5.5-5.5 3.5 3.5 3.5-3.5 2 2" />
    </>
  ),
  guias: (
    <>
      <path d="M12 5.5c-2-1.5-5-1.5-8-.5v13.5c3-1 6-1 8 .5 2-1.5 5-1.5 8-.5V5c-3-1-6-1-8 .5Z" />
      <path d="M12 5.5V19" />
    </>
  ),
  sessao: (
    <>
      <rect x="4.5" y="4" width="15" height="17" rx="3" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
      <path d="M9.5 2.5h5" />
    </>
  ),
  cofre: (
    <>
      <rect x="4.5" y="10" width="15" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.5" />
    </>
  ),
}

export function NavIcon({ id, ...props }: { id: string } & SVGProps<SVGSVGElement>) {
  return <Base {...props}>{navIcons[id]}</Base>
}
