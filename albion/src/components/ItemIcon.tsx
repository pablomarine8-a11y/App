import { useState } from 'react'
import { displayName, iconUrl, lookup, splitId } from '../lib/catalog'

/** Ícone oficial do item, servido pelo render.albiononline.com. */
export function ItemIcon({ id, size = 38 }: { id: string; size?: number }) {
  const [failed, setFailed] = useState(false)
  const { ench } = splitId(id)

  if (failed) {
    return (
      <span
        className={`item-ico${size <= 28 ? ' item-ico--sm' : ''}`}
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10 }}
        aria-hidden
      >
        ?
      </span>
    )
  }

  return (
    <img
      className={`item-ico${size <= 28 ? ' item-ico--sm' : ''}`}
      src={iconUrl(id, size * 2, Math.max(1, ench && 1))}
      alt=""
      loading="lazy"
      decoding="async"
      width={size}
      height={size}
      onError={() => setFailed(true)}
    />
  )
}

/** Ícone + nome + tier/encantamento — a célula de item padrão das tabelas. */
export function ItemCell({ id, size = 38 }: { id: string; size?: number }) {
  const item = lookup(id)
  const { ench } = splitId(id)
  return (
    <div className="item-cell">
      <ItemIcon id={id} size={size} />
      <div style={{ minWidth: 0 }}>
        <div className="item-name">{displayName(id)}</div>
        <div className="item-sub">
          <span className="tier-tag">T{item?.tier ?? '?'}</span>
          {ench > 0 && <span className="ench"> .{ench}</span>} <span>{id}</span>
        </div>
      </div>
    </div>
  )
}
