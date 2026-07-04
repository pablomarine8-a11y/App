const AGE_KEY = 'alcova.ageConfirmed'
const FAV_KEY = 'alcova.favorites'
const CHECK_KEY = 'alcova.checklist'
const CUSTOM_KEY = 'alcova.checklistCustom'

// Ambientes restritos (iframe sandbox, modo anônimo rígido) bloqueiam
// localStorage com SecurityError; nesses casos caímos para memória —
// as preferências valem só para a visita, mas o app funciona.
const memory = new Map<string, string>()

function storageGet(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return memory.get(key) ?? null
  }
}

function storageSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    memory.set(key, value)
  }
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = storageGet(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  storageSet(key, JSON.stringify(value))
}

export function isAgeConfirmed(): boolean {
  return storageGet(AGE_KEY) === 'true'
}

export function confirmAge() {
  storageSet(AGE_KEY, 'true')
}

export function getFavorites(): string[] {
  return readJson<string[]>(FAV_KEY, [])
}

export function toggleFavorite(poseId: string): string[] {
  const favs = getFavorites()
  const next = favs.includes(poseId) ? favs.filter((f) => f !== poseId) : [...favs, poseId]
  writeJson(FAV_KEY, next)
  return next
}

export function getCheckedItems(): string[] {
  return readJson<string[]>(CHECK_KEY, [])
}

export function toggleCheckedItem(id: string): string[] {
  const checked = getCheckedItems()
  const next = checked.includes(id) ? checked.filter((c) => c !== id) : [...checked, id]
  writeJson(CHECK_KEY, next)
  return next
}

export function resetChecklist() {
  writeJson(CHECK_KEY, [])
}

export interface CustomItem {
  id: string
  text: string
}

export function getCustomItems(): CustomItem[] {
  return readJson<CustomItem[]>(CUSTOM_KEY, [])
}

export function addCustomItem(text: string): CustomItem[] {
  const items = getCustomItems()
  const next = [...items, { id: `custom-${Date.now()}`, text }]
  writeJson(CUSTOM_KEY, next)
  return next
}

export function removeCustomItem(id: string): CustomItem[] {
  const next = getCustomItems().filter((i) => i.id !== id)
  writeJson(CUSTOM_KEY, next)
  return next
}
