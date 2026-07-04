import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addPhoto,
  createVault,
  decryptPhotoToUrl,
  deletePhoto,
  listPhotos,
  unlockVault,
  vaultExists,
  type VaultPhotoRecord,
} from '../lib/vaultDb'
import { LockIcon } from '../components/icons'

const PIN_LENGTH = 6

type Stage = 'loading' | 'setup' | 'setup-confirm' | 'locked' | 'unlocked' | 'unavailable'

interface LoadedPhoto {
  record: VaultPhotoRecord
  url: string
}

function PinPad({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']
  return (
    <>
      <div className="pin-dots">
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <span key={i} className={`pin-dot${i < value.length ? ' filled' : ''}`} />
        ))}
      </div>
      <div className="pin-pad">
        {keys.map((k, i) =>
          k === '' ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              className="pin-key"
              onClick={() => {
                if (k === '⌫') onChange(value.slice(0, -1))
                else if (value.length < PIN_LENGTH) onChange(value + k)
              }}
            >
              {k}
            </button>
          ),
        )}
      </div>
    </>
  )
}

export default function Vault() {
  const [stage, setStage] = useState<Stage>('loading')
  const [pin, setPin] = useState('')
  const [firstPin, setFirstPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [photos, setPhotos] = useState<LoadedPhoto[]>([])
  const [viewing, setViewing] = useState<LoadedPhoto | null>(null)
  const keyRef = useRef<CryptoKey | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    vaultExists()
      .then((exists) => setStage(exists ? 'locked' : 'setup'))
      .catch(() => setStage('unavailable'))
  }, [])

  const lock = useCallback(() => {
    keyRef.current = null
    setPhotos((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url))
      return []
    })
    setViewing(null)
    setPin('')
    setStage('locked')
  }, [])

  // Auto-lock quando o app sai de foco (troca de aba / celular bloqueado)
  useEffect(() => {
    if (stage !== 'unlocked') return
    const onHide = () => {
      if (document.visibilityState === 'hidden') lock()
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [stage, lock])

  async function loadPhotos(key: CryptoKey) {
    const records = await listPhotos()
    const loaded: LoadedPhoto[] = []
    for (const record of records) {
      loaded.push({ record, url: await decryptPhotoToUrl(key, record) })
    }
    setPhotos(loaded)
  }

  async function handleSetupPin(value: string) {
    setPin(value)
    if (value.length < PIN_LENGTH) return
    if (stage === 'setup') {
      setFirstPin(value)
      setPin('')
      setStage('setup-confirm')
      return
    }
    // setup-confirm
    if (value !== firstPin) {
      setError('Os PINs não coincidem. Comece de novo.')
      setPin('')
      setFirstPin('')
      setStage('setup')
      return
    }
    setBusy(true)
    keyRef.current = await createVault(value)
    setBusy(false)
    setError('')
    setPin('')
    setStage('unlocked')
  }

  async function handleUnlockPin(value: string) {
    setPin(value)
    if (value.length < PIN_LENGTH) return
    setBusy(true)
    const key = await unlockVault(value)
    setBusy(false)
    if (!key) {
      setError('PIN incorreto.')
      setPin('')
      return
    }
    keyRef.current = key
    setError('')
    setPin('')
    await loadPhotos(key)
    setStage('unlocked')
  }

  async function handleFiles(files: FileList | null) {
    const key = keyRef.current
    if (!files || !key) return
    setBusy(true)
    for (const file of Array.from(files)) {
      const record = await addPhoto(key, file)
      const url = await decryptPhotoToUrl(key, record)
      setPhotos((prev) => [{ record, url }, ...prev])
    }
    setBusy(false)
  }

  async function handleDelete(photo: LoadedPhoto) {
    await deletePhoto(photo.record.id)
    URL.revokeObjectURL(photo.url)
    setPhotos((prev) => prev.filter((p) => p.record.id !== photo.record.id))
    setViewing(null)
  }

  if (stage === 'unavailable') {
    return (
      <main className="page">
        <LockIcon width={30} height={30} style={{ marginTop: 30, color: 'var(--text-faint)' }} />
        <h1 className="page-title" style={{ marginTop: 8 }}>
          Cofre indisponível aqui
        </h1>
        <p className="page-subtitle">
          Este navegador (ou esta prévia) bloqueia o armazenamento local que o cofre usa para
          guardar suas fotos criptografadas. No app instalado ou num navegador comum, ele funciona
          normalmente.
        </p>
      </main>
    )
  }

  if (stage === 'loading') {
    return (
      <main className="page">
        <p className="empty-state">Abrindo o cofre…</p>
      </main>
    )
  }

  if (stage === 'setup' || stage === 'setup-confirm') {
    return (
      <main className="page" style={{ textAlign: 'center' }}>
        <h1 className="page-title" style={{ marginTop: 30 }}>
          {stage === 'setup' ? 'Crie o PIN do cofre' : 'Repita o PIN'}
        </h1>
        <p className="page-subtitle">
          {stage === 'setup'
            ? `${PIN_LENGTH} dígitos. Não use o mesmo PIN do desbloqueio do celular.`
            : 'Digite o mesmo PIN novamente para confirmar.'}
        </p>
        {error && <p style={{ color: 'var(--danger)', marginTop: 10, fontSize: '0.85rem' }}>{error}</p>}
        <PinPad value={pin} onChange={handleSetupPin} />
        <div className="notice" style={{ textAlign: 'left', marginTop: 26 }}>
          <strong>Importante:</strong> suas fotos são criptografadas com esse PIN e ficam só neste
          aparelho. Se você esquecer o PIN, <strong>não há recuperação</strong> — nem nós teríamos
          como acessar.
        </div>
      </main>
    )
  }

  if (stage === 'locked') {
    return (
      <main className="page" style={{ textAlign: 'center' }}>
        <LockIcon width={30} height={30} style={{ marginTop: 30, color: 'var(--rose)' }} />
        <h1 className="page-title" style={{ marginTop: 8 }}>
          Cofre
        </h1>
        <p className="page-subtitle">Digite seu PIN para abrir.</p>
        {error && <p style={{ color: 'var(--danger)', marginTop: 10, fontSize: '0.85rem' }}>{error}</p>}
        {busy ? (
          <p className="empty-state">Verificando…</p>
        ) : (
          <PinPad value={pin} onChange={handleUnlockPin} />
        )}
      </main>
    )
  }

  return (
    <main className="page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <LockIcon open width={24} height={24} style={{ color: 'var(--rose)' }} />
          Cofre
        </h1>
        <button className="btn btn-ghost" onClick={lock}>
          Trancar
        </button>
      </div>
      <p className="page-subtitle">
        {photos.length} {photos.length === 1 ? 'foto criptografada' : 'fotos criptografadas'} —
        somente neste aparelho.
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <button
        className="btn btn-primary btn-block"
        style={{ margin: '16px 0' }}
        disabled={busy}
        onClick={() => fileInputRef.current?.click()}
      >
        {busy ? 'Criptografando…' : '+ Adicionar fotos ao cofre'}
      </button>

      {photos.length === 0 ? (
        <p className="empty-state">
          O cofre está vazio. Adicione fotos e elas serão criptografadas na hora — o arquivo
          original continua na sua galeria; apague-o de lá depois de guardar aqui.
        </p>
      ) : (
        <div className="vault-grid">
          {photos.map((photo) => (
            <button key={photo.record.id} className="vault-thumb" onClick={() => setViewing(photo)}>
              <img src={photo.url} alt="Foto do cofre" />
            </button>
          ))}
        </div>
      )}

      <div className="notice" style={{ marginTop: 20 }}>
        O cofre tranca sozinho quando o app perde o foco. As fotos são gravadas cifradas
        (AES-256); sem o PIN, os arquivos são ilegíveis.
      </div>

      {viewing && (
        <div className="vault-viewer" onClick={() => setViewing(null)}>
          <img src={viewing.url} alt="Foto do cofre" onClick={(e) => e.stopPropagation()} />
          <div className="vault-viewer-actions" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-danger" onClick={() => void handleDelete(viewing)}>
              Apagar do cofre
            </button>
            <button className="btn btn-ghost" onClick={() => setViewing(null)}>
              Fechar
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
