import { useState } from 'react'
import { Link } from 'react-router-dom'
import { defaultChecklist, checklistGroups } from '../data/checklist'
import { poses } from '../data/poses'
import {
  addCustomItem,
  getCheckedItems,
  getCustomItems,
  getFavorites,
  removeCustomItem,
  resetChecklist,
  toggleCheckedItem,
  toggleFavorite,
  type CustomItem,
} from '../lib/prefs'
import PoseCard from '../components/PoseCard'

export default function Session() {
  const [checked, setChecked] = useState<string[]>(getCheckedItems)
  const [custom, setCustom] = useState<CustomItem[]>(getCustomItems)
  const [favorites, setFavorites] = useState<string[]>(getFavorites)
  const [newItem, setNewItem] = useState('')

  const roteiro = poses.filter((p) => favorites.includes(p.id))
  const total = defaultChecklist.length + custom.length
  const done = checked.length

  return (
    <main className="page">
      <h1 className="page-title">Planejar sessão</h1>
      <p className="page-subtitle">
        {done}/{total} preparativos concluídos · {roteiro.length}{' '}
        {roteiro.length === 1 ? 'pose no roteiro' : 'poses no roteiro'}
      </p>

      <p className="section-label">Roteiro de poses</p>
      {roteiro.length === 0 ? (
        <div className="notice">
          Favoritar poses na <Link to="/galeria" style={{ color: 'var(--rose)' }}>Galeria</Link>{' '}
          (toque no coração) monta aqui o roteiro do seu ensaio.
        </div>
      ) : (
        <div className="card-grid">
          {roteiro.map((pose) => (
            <PoseCard
              key={pose.id}
              pose={pose}
              faved
              onToggleFav={(id) => setFavorites(toggleFavorite(id))}
            />
          ))}
        </div>
      )}

      {checklistGroups.map((group) => (
        <div key={group}>
          <p className="section-label">{group}</p>
          <div className="card">
            {defaultChecklist
              .filter((item) => item.group === group)
              .map((item) => {
                const isDone = checked.includes(item.id)
                return (
                  <button
                    key={item.id}
                    className={`check-row${isDone ? ' done' : ''}`}
                    onClick={() => setChecked(toggleCheckedItem(item.id))}
                  >
                    <span className="check-box">✓</span>
                    <span className="check-text">{item.text}</span>
                  </button>
                )
              })}
          </div>
        </div>
      ))}

      <p className="section-label">Meus itens</p>
      <div className="card">
        {custom.map((item) => {
          const isDone = checked.includes(item.id)
          return (
            <div key={item.id} style={{ display: 'flex', alignItems: 'stretch' }}>
              <button
                className={`check-row${isDone ? ' done' : ''}`}
                style={{ flex: 1, borderBottom: 'none' }}
                onClick={() => setChecked(toggleCheckedItem(item.id))}
              >
                <span className="check-box">✓</span>
                <span className="check-text">{item.text}</span>
              </button>
              <button
                aria-label="Remover item"
                style={{ padding: '0 14px', color: 'var(--text-faint)' }}
                onClick={() => setCustom(removeCustomItem(item.id))}
              >
                ✕
              </button>
            </div>
          )
        })}
        <form
          style={{ display: 'flex', gap: 8, padding: 12 }}
          onSubmit={(e) => {
            e.preventDefault()
            const text = newItem.trim()
            if (!text) return
            setCustom(addCustomItem(text))
            setNewItem('')
          }}
        >
          <input
            className="input"
            placeholder="Adicionar item próprio…"
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            +
          </button>
        </form>
      </div>

      <button
        className="btn btn-ghost btn-block"
        style={{ marginTop: 18 }}
        onClick={() => {
          resetChecklist()
          setChecked([])
        }}
      >
        Reiniciar checklist para a próxima sessão
      </button>
    </main>
  )
}
