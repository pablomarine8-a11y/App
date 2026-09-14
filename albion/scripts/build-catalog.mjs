#!/usr/bin/env node
/**
 * Gera src/data/catalog.json a partir dos dumps públicos do ao-bin-dumps.
 *
 *   node scripts/build-catalog.mjs
 *
 * O catálogo guarda apenas os itens-base (sem o sufixo @1..@4 de encantamento);
 * as variantes encantadas são derivadas no cliente, o que mantém o arquivo pequeno.
 */
import { writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BASE = 'https://raw.githubusercontent.com/ao-data/ao-bin-dumps/master/formatted'

/** Regras de classificação por padrão de ID, na ordem de prioridade. */
const RULES = [
  [/_NONTRADABLE($|@)/, null],
  [/^T\d_(FURNITUREITEM|TRASH|KILL_EMOTE|CEREMONIAL)/, null],
  [/^T\d_ARTEFACT_/, 'artefato'],
  [/^T\d_(2H_)?TOOL_/, 'ferramenta'],
  [/^T\d_(MAIN|2H)_/, 'arma'],
  [/^T\d_OFF_/, 'offhand'],
  [/^T\d_HEAD_/, 'cabeca'],
  [/^T\d_ARMOR_/, 'peito'],
  [/^T\d_SHOES_/, 'botas'],
  [/^T\d_(CAPE|CAPEITEM)/, 'capa'],
  [/^T\d_BAG/, 'bolsa'],
  [/^T\d_MOUNT_/, 'montaria'],
  [/^T\d_(ORE|WOOD|HIDE|FIBER|ROCK)($|_LEVEL)/, 'bruto'],
  [/^T\d_(METALBAR|PLANKS|LEATHER|CLOTH|STONEBLOCK)($|_LEVEL)/, 'refinado'],
  [/^T\d_MEAL_/, 'comida'],
  [/^T\d_(POTION|FOCUSPOTION)_/, 'pocao'],
  [/^T\d_JOURNAL_/, 'diario'],
  [/^T\d_FARM_/, 'fazenda'],
  [/^T\d_(FISH|MEAT|MILK|BUTTER|EGG|ALCOHOL|FLOUR|BREAD|SEAWEED|WORM|FISHSAUCE|FISHINGBAIT|FISHCHOPS)/, 'fazenda'],
  [/^T\d_(CARROT|WHEAT|TURNIP|CABBAGE|POTATO|CORN|PUMPKIN|BEAN|AGARIC|COMFREY|BURDOCK|TEASEL|FOXGLOVE|MULLEIN|YARROW|ARCANEROD)/, 'fazenda'],
  [/^T\d_SKILLBOOK_/, 'livro'],
  [/^UNIQUE_|^QUESTITEM_|^PLAYERISLAND_|^SKIN_|^_/, null],
]

/** Famílias de arma, derivadas do miolo do ID (ex.: T4_2H_HOLYSTAFF_MORGANA -> holystaff). */
function weaponFamily(id) {
  const core = id.replace(/^T\d_/, '').replace(/^(MAIN|2H|OFF|HEAD|ARMOR|SHOES)_/, '')
  return core.split('_')[0].toLowerCase()
}

function classify(id) {
  for (const [re, cat] of RULES) if (re.test(id)) return cat
  return /^T\d_/.test(id) ? 'outro' : null
}

async function getText(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ao buscar ${url}`)
  return res.text()
}

async function main() {
  process.stdout.write('Baixando items.txt… ')
  const txt = await getText(`${BASE}/items.txt`)
  console.log('ok')

  process.stdout.write('Baixando items.json (≈24 MB, nomes localizados)… ')
  const localized = JSON.parse(await getText(`${BASE}/items.json`))
  console.log('ok')

  // @ITEMS_T4_BAG -> { 'PT-BR': 'Mochila do Adepto', 'EN-US': "Adept's Bag" }
  const namesByVar = new Map()
  for (const entry of localized) {
    const key = entry?.LocalizationNameVariable
    if (key) namesByVar.set(key, entry.LocalizedNames ?? {})
  }

  // Primeira passada: qual é o maior encantamento publicado de cada item-base?
  const maxEnch = new Map()
  for (const line of txt.split('\n')) {
    const m = line.match(/^\s*\d+:\s+(\S+?)@(\d)\s+:/)
    if (!m) continue
    const [, base, lvl] = m
    maxEnch.set(base, Math.max(maxEnch.get(base) ?? 0, Number(lvl)))
  }

  const items = []
  const seen = new Set()

  for (const line of txt.split('\n')) {
    const m = line.match(/^\s*\d+:\s+(\S+)\s+:\s+(.+?)\s*$/)
    if (!m) continue
    const [, id, enName] = m
    // Variantes encantadas de equipamento são derivadas no cliente a partir do
    // item-base. Recursos encantados são a exceção: o ID deles é próprio
    // (T4_ORE_LEVEL1@1), então entram no catálogo como itens independentes.
    if (id.includes('@') && !/_LEVEL\d@\d$/.test(id)) continue
    if (enName.startsWith('@') || enName === '?') continue // sem nome publicado
    if (seen.has(id)) continue

    const cat = classify(id)
    if (!cat) continue

    const tierMatch = id.match(/^T(\d)_/)
    const tier = tierMatch ? Number(tierMatch[1]) : 0
    // A chave de localização não carrega o sufixo de encantamento:
    // T4_ORE_LEVEL1@1 é traduzido por @ITEMS_T4_ORE_LEVEL1.
    const loc = namesByVar.get(`@ITEMS_${id.replace(/@\d$/, '')}`) ?? {}
    const pt = loc['PT-BR'] || loc['EN-US'] || enName

    seen.add(id)
    items.push({
      id,
      pt,
      en: loc['EN-US'] || enName,
      t: tier,
      c: cat,
      e: maxEnch.get(id) ?? 0,
      f: cat === 'arma' || cat === 'offhand' ? weaponFamily(id) : undefined,
    })
  }

  items.sort((a, b) => a.id.localeCompare(b.id))

  const byCat = items.reduce((acc, i) => ((acc[i.c] = (acc[i.c] ?? 0) + 1), acc), {})
  const out = {
    generatedAt: new Date().toISOString().slice(0, 10),
    source: 'github.com/ao-data/ao-bin-dumps',
    items: items.map((i) => [i.id, i.pt, i.en, i.t, i.c, i.e, i.f ?? '']),
  }

  const dest = resolve(ROOT, 'src/data/catalog.json')
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, JSON.stringify(out))

  console.log(`\n${items.length} itens-base gravados em src/data/catalog.json`)
  console.table(byCat)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
