import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Region } from './aodp'
import { taxesFor, type Taxes } from './market'

export interface Settings {
  region: Region
  premium: boolean
  /** Cotações mais velhas que isso são escondidas dos scanners. */
  maxAgeHours: number
}

const DEFAULTS: Settings = { region: 'west', premium: true, maxAgeHours: 12 }
const KEY = 'forja-de-prata:settings'

function read(): Settings {
  try {
    const stored = localStorage.getItem(KEY)
    if (!stored) return DEFAULTS
    return { ...DEFAULTS, ...(JSON.parse(stored) as Partial<Settings>) }
  } catch {
    // modo privado / storage bloqueado: segue com o padrão
    return DEFAULTS
  }
}

interface Ctx extends Settings {
  set: <K extends keyof Settings>(key: K, value: Settings[K]) => void
  taxes: Taxes
}

const SettingsContext = createContext<Ctx | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(read)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      /* sem persistência é aceitável */
    }
  }, [settings])

  const value = useMemo<Ctx>(
    () => ({
      ...settings,
      taxes: taxesFor(settings.premium),
      set: (key, val) => setSettings((s) => ({ ...s, [key]: val })),
    }),
    [settings],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings precisa estar dentro de <SettingsProvider>')
  return ctx
}
