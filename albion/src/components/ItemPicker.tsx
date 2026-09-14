import { useEffect, useMemo, useRef, useState } from 'react'
import { search, type Category, type Item } from '../lib/catalog'
import { ItemIcon } from './ItemIcon'

/**
 * Campo de busca de item com sugestões. Aceita nome em português, em inglês
 * ou o ID cru do jogo.
 */
export function ItemPicker({
  onPick,
  placeholder = 'Buscar item… (ex.: barra de aço, machado, T6_ORE)',
  cats,
  autoFocus,
}: {
  onPick: (item: Item) => void
  placeholder?: string
  cats?: Category[]
  autoFocus?: boolean
}) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)

  const results = useMemo(
    () => (q.trim().length < 2 ? [] : search(q, { cats, limit: 12 })),
    [q, cats],
  )

  useEffect(() => setCursor(0), [q])

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const choose = (item: Item) => {
    onPick(item)
    setQ('')
    setOpen(false)
  }

  return (
    <div ref={boxRef} style={{ position: 'relative' }}>
      <input
        className="input"
        value={q}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!results.length) return
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setCursor((c) => Math.min(c + 1, results.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setCursor((c) => Math.max(c - 1, 0))
          } else if (e.key === 'Enter') {
            e.preventDefault()
            choose(results[cursor])
          } else if (e.key === 'Escape') {
            setOpen(false)
          }
        }}
      />

      {open && results.length > 0 && (
        <div
          className="card"
          style={{
            position: 'absolute',
            zIndex: 30,
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            maxHeight: 340,
            overflowY: 'auto',
            padding: 4,
          }}
        >
          {results.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setCursor(i)}
              onClick={() => choose(item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                textAlign: 'left',
                padding: '7px 8px',
                border: 0,
                borderRadius: 8,
                cursor: 'pointer',
                background: i === cursor ? 'var(--surface-3)' : 'transparent',
              }}
            >
              <ItemIcon id={item.id} size={28} />
              <span style={{ minWidth: 0, flex: 1 }}>
                <span style={{ display: 'block', fontSize: 13.5 }}>{item.pt}</span>
                <span className="item-sub">
                  <span className="tier-tag">T{item.tier}</span> {item.en}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
