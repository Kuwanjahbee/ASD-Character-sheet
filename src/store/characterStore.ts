import { create } from 'zustand'
import { v4 as uuid } from 'uuid'
import type {
  Character, AttributeKey, TalentKey, SkillKey, Load, AssetRow, ItemKind, Placement
} from '@/types/character'
import { findItemAll } from '@/store/libraryStore'
import { findOrganism } from '@/data/organismDb'
import { findBackground } from '@/data/backgroundDb'

// ── Talent → (colAttr, rowAttr) mapping ──────────────────────────────────────

export const TALENT_ATTRS: Record<TalentKey, [AttributeKey, AttributeKey]> = {
  athletics: ['body', 'edge'],
  agility:   ['body', 'speed'],
  vitality:  ['body', 'soul'],
  technique: ['mind', 'edge'],
  reflex:    ['mind', 'speed'],
  anima:     ['mind', 'soul'],
  sapio:     ['know', 'edge'],
  cosmo:     ['know', 'speed'],
  terra:     ['know', 'soul'],
}

export const TALENT_SKILLS: Record<TalentKey, [SkillKey, SkillKey, SkillKey]> = {
  athletics: ['instinct', 'endurance', 'strength'],
  agility:   ['poise', 'dexterity', 'mobility'],
  vitality:  ['resilience', 'resistance', 'fortitude'],
  technique: ['intuition', 'analysis', 'leadership'],
  reflex:    ['reaction', 'perception', 'accuracy'],
  anima:     ['concentration', 'attunement', 'willpower'],
  sapio:     ['medicine', 'nature', 'technology'],
  cosmo:     ['culture', 'engineer', 'piloting'],
  terra:     ['empathy', 'speechcraft', 'navigation'],
}

export const SKILL_TALENT: Record<SkillKey, TalentKey> = Object.fromEntries(
  (Object.entries(TALENT_SKILLS) as [TalentKey, SkillKey[]][])
    .flatMap(([talent, skills]) => skills.map(s => [s, talent]))
) as Record<SkillKey, TalentKey>

// ── Derived value helpers ─────────────────────────────────────────────────────

function bgTalentBonus(char: Character, talent: TalentKey): number {
  return (char.backgrounds ?? []).filter(Boolean).reduce((sum, name) => {
    return sum + (findBackground(name)?.talentBonuses?.[talent] ?? 0)
  }, 0)
}

function bgSkillBonus(char: Character, skill: SkillKey): number {
  return (char.backgrounds ?? []).filter(Boolean).reduce((sum, name) => {
    return sum + (findBackground(name)?.skillBonuses?.[skill] ?? 0)
  }, 0)
}

export function talentDerived(char: Character, talent: TalentKey): number {
  const [col, row] = TALENT_ATTRS[talent]
  const org = findOrganism(char.player.organism)
  const colAttr = char.stats.attributes[col] + (org?.attributes[col] ?? 0)
  const rowAttr = char.stats.attributes[row] + (org?.attributes[row] ?? 0)
  const talentBase = char.stats.talents[talent].base + (org?.talents[talent] ?? 0) + bgTalentBonus(char, talent)
  return colAttr + rowAttr + talentBase
}

export function skillDerived(char: Character, skill: SkillKey): number {
  const talent = SKILL_TALENT[skill]
  return talentDerived(char, talent) + char.stats.skills[skill].base + bgSkillBonus(char, skill)
}

export { bgTalentBonus as getBgTalentBonus, bgSkillBonus as getBgSkillBonus }

export function carryingCapacity(char: Character): number {
  const str = skillDerived(char, 'strength')
  const end = skillDerived(char, 'endurance')
  // Rulebook: Carry Capacity = Size + Stature
  // Size: Small=5, Medium=10, Large=15
  // Stature: Sleek=+½Str, Toned/unset=+Str, Robust=+Str+End
  const sizeBase = char.build.size === 'Small' ? 5 : char.build.size === 'Large' ? 15 : 10
  if (char.build.stature === 'Sleek')  return sizeBase + Math.floor(str / 2)
  if (char.build.stature === 'Robust') return sizeBase + str + end
  return sizeBase + str
}

// Build-derived stats: computes base vitals from Age / Size / Stature selections.
// Unset fields fall back to the neutral option (Prime / Average / Toned).
export function buildDerivedVitals(char: Character) {
  const end  = skillDerived(char, 'endurance')
  const res  = skillDerived(char, 'resilience')
  const rst  = skillDerived(char, 'resistance')
  const fort = skillDerived(char, 'fortitude')
  const intu = skillDerived(char, 'intuition')

  // Age
  const ageMult   = char.build.age === 'Young' ? 3 : char.build.age === 'Elder' ? 2 : 4
  const ageEngMod = char.build.age === 'Young' ? 30 : char.build.age === 'Elder' ? -20 : 0
  const ageAP     = char.build.age === 'Young' ? 1 : char.build.age === 'Elder' ? 3 : 2
  const ageRegen  = char.build.age === 'Young' ? 2 : char.build.age === 'Elder' ? 0 : 1

  // Size
  const sizeVigMod = char.build.size === 'Small' ? -30 : char.build.size === 'Large' ? 100 : 0
  const sizeMax    = char.build.size === 'Small' ? 30 : char.build.size === 'Large' ? 60 : 40
  const baseWeight = char.build.size === 'Small' ? 5 : char.build.size === 'Large' ? 15 : 10
  const sizeRegen  = char.build.size === 'Small' ? 1 : 0
  const moveBonus  = char.build.size === 'Large' ? 1 : 0

  // Stature
  const statAP    = char.build.stature === 'Robust' ? 2 : char.build.stature === 'Toned' ? 1 : 0
  const statRegen = char.build.stature === 'Sleek' ? 3 : char.build.stature === 'Toned' ? 2 : 1

  const vigMax     = Math.max(0, Math.floor((end + res + rst) / 4) * ageMult + sizeVigMod)
  const energyBase = Math.floor((fort + intu) * 2 / 3) + ageEngMod
  const ap         = 2 + ageAP + statAP
  const apRegen    = 2 + ageRegen + statRegen + sizeRegen

  return { vigMax, energyBase, ap, apRegen, sizeMax, baseWeight, moveBonus }
}

export function computeLoad(weightCur: number, capacity: number): Load {
  const light = Math.floor(capacity / 3)
  const medium = light * 2
  if (weightCur <= light) return 'Light'
  if (weightCur <= medium) return 'Medium'
  return 'Heavy'
}

// ── Bonus aggregation ─────────────────────────────────────────────────────────

export interface BonusInfo {
  total: number
  kinds: ItemKind[]    // which item kinds contribute (for border color)
  sources: string[]   // item names that contribute (for tooltip)
}

export function computeAllBonuses(char: Character): Record<string, BonusInfo> {
  const result: Record<string, BonusInfo> = {}
  for (const asset of char.assets) {
    // Fall back to DB bonuses for assets saved before the bonuses field existed
    const bonuses = asset.bonuses ?? (asset.dbRef ? findItemAll(asset.dbRef)?.bonuses : undefined)
    if (!bonuses?.length) continue
    // Cybernetics only apply bonuses when installed
    if (asset.kind === 'Cybernetic' && !asset.installed) continue
    for (const bonus of bonuses) {
      const key = `${bonus.target}:${bonus.key}`
      if (!result[key]) result[key] = { total: 0, kinds: [], sources: [] }
      result[key].total += bonus.value
      if (asset.kind && !result[key].kinds.includes(asset.kind))
        result[key].kinds.push(asset.kind)
      if (asset.name && !result[key].sources.includes(asset.name))
        result[key].sources.push(asset.name)
    }
  }
  return result
}

// ── Organism bonuses ──────────────────────────────────────────────────────────

export function computeBackgroundBonuses(char: Character): Record<string, BonusInfo> {
  const result: Record<string, BonusInfo> = {}
  function add(key: string, val: number, source: string) {
    if (!result[key]) result[key] = { total: 0, kinds: ['Feature'], sources: [] }
    result[key].total += val
    if (!result[key].sources.includes(source)) result[key].sources.push(source)
  }
  for (const bgName of char.backgrounds ?? []) {
    if (!bgName) continue
    const bg = findBackground(bgName)
    if (!bg) continue
    for (const [k, v] of Object.entries(bg.talentBonuses ?? {})) add(`talent:${k}`, v as number, bg.name)
    for (const [k, v] of Object.entries(bg.skillBonuses  ?? {})) add(`skill:${k}`,  v as number, bg.name)
  }
  return result
}

export function computeOrganismBonuses(char: Character): Record<string, BonusInfo> {
  const result: Record<string, BonusInfo> = {}
  const org = findOrganism(char.player.organism)
  if (!org) return result
  for (const [key, val] of Object.entries(org.attributes) as [AttributeKey, number][]) {
    if (val) result[`attribute:${key}`] = { total: val, kinds: ['Feature'], sources: [org.name] }
  }
  for (const [key, val] of Object.entries(org.talents) as [TalentKey, number][]) {
    if (val) result[`talent:${key}`] = { total: val, kinds: ['Feature'], sources: [org.name] }
  }
  return result
}

// ── Placement utilities (shared with Assets page and Identity page) ────────────

export function buildOccupancy(assets: AssetRow[], excludeId?: string): Record<string, number> {
  const occ: Record<string, number> = {}
  for (const a of assets) {
    if (a.id === excludeId) continue
    for (const slot of a.placements) occ[slot] = (occ[slot] ?? 0) + 1
  }
  return occ
}

export function canFitSlots(slots: string[], occ: Record<string, number>): boolean {
  const needed: Record<string, number> = {}
  for (const s of slots) needed[s] = (needed[s] ?? 0) + 1
  return Object.entries(needed).every(([slot, count]) => (occ[slot] ?? 0) + count <= 3)
}

export function computePlacements(placement: Placement, assets: AssetRow[]): string[] | null {
  const occ = buildOccupancy(assets)

  if (placement.type === 'fixed')
    return canFitSlots(placement.slots, occ) ? placement.slots : null

  if (placement.type === 'choose') {
    const candidates = placement.pool.filter(s => (occ[s] ?? 0) < 3)
    if (candidates.length < placement.count) return null
    const result: string[] = []
    if (placement.preferred && (occ[placement.preferred] ?? 0) < 3) result.push(placement.preferred)
    for (const s of candidates) {
      if (result.length >= placement.count) break
      if (!result.includes(s)) result.push(s)
    }
    return result.length >= placement.count ? result.slice(0, placement.count) : null
  }

  if (placement.type === 'hybrid') {
    if (!canFitSlots(placement.fixed, occ)) return null
    const candidates = placement.pool.filter(s => (occ[s] ?? 0) < 3 && !placement.fixed.includes(s))
    if (candidates.length < placement.count) return null
    const chosen: string[] = []
    for (const s of candidates) {
      if (chosen.length >= placement.count) break
      chosen.push(s)
    }
    return [...placement.fixed, ...chosen]
  }

  if (placement.type === 'either') {
    for (const option of placement.options) {
      if (canFitSlots(option.slots, occ)) return option.slots
    }
    return null
  }

  return null
}

// ── Asset weight/size rollup ──────────────────────────────────────────────────

export function rollupWeightSize(assets: AssetRow[]): { weight: number; size: number } {
  const assetMap = new Map(assets.map(a => [a.id, a]))

  let totalWeight = 0
  let totalSize = 0

  for (const asset of assets) {
    const container = asset.containerId ? assetMap.get(asset.containerId) : undefined

    if (!container) {
      // Top-level: add normally
      totalWeight += asset.w
      totalSize += asset.s
      continue
    }

    const st = container.storageType
    if (st === 'sheath' || st === 'holster') {
      // Zeroed — neither W nor S contributes
      continue
    }
    if (st === 'bag') {
      // W halved; S does not count toward character Size
      totalWeight += asset.w / 2
      continue
    }
    if (st === 'strap') {
      // Normal
      totalWeight += asset.w
      totalSize += asset.s
    }
  }

  // Zero-weight bundling: every 5 zero-W items at top level → 1W
  // (bags: every 10 zero-W items → 1W, already handled above via half)
  // This is approximate — items are individually listed, so we track non-fractional W
  // The half-weight rounding is handled by the consumer rounding the total

  return { weight: totalWeight, size: totalSize }
}

// ── Default blank character ───────────────────────────────────────────────────

function blankStats() {
  const attributes = Object.fromEntries(
    (['body', 'mind', 'know', 'edge', 'speed', 'soul'] as AttributeKey[]).map(k => [k, 1])
  ) as Record<AttributeKey, number>

  const talents = Object.fromEntries(
    (['athletics','agility','vitality','technique','reflex','anima','sapio','cosmo','terra'] as TalentKey[])
      .map(k => [k, { base: 0 }])
  ) as Record<TalentKey, { base: number }>

  const allSkills: SkillKey[] = [
    'instinct','endurance','strength',
    'poise','dexterity','mobility',
    'resilience','resistance','fortitude',
    'intuition','analysis','leadership',
    'reaction','perception','accuracy',
    'concentration','attunement','willpower',
    'medicine','nature','technology',
    'culture','engineer','piloting',
    'empathy','speechcraft','navigation',
  ]
  const skills = Object.fromEntries(
    allSkills.map(k => [k, { base: 0, failed: false }])
  ) as Record<SkillKey, { base: number; failed: boolean }>

  return { attributes, talents, skills }
}

export function newCharacter(): Character {
  return {
    id: uuid(),
    player: { name: '', characterName: '', organism: '' },
    build: {},
    traits: ['', '', ''],
    backgrounds: ['', ''],
    vitals: {
      vigor: { cur: 0, max: 0 },
      energy: { cur: 0, max: 0 },
      morale: { cur: 0, max: 100 },
      barrier: 0,
      shields: { cur: 0, max: 0 },
      armor: 0,
      weight: { cur: 0, max: 0 },
      size: { cur: 0, max: 0 },
      load: 'Light',
      tempo: [0, 0],
      ap: 0,
      move: 1,
      bits: [0, 0, 0, 0, 0, 0, 0],
      credits: 0,
    },
    stats: blankStats(),
    features: [],
    traitChoice: undefined,
    organismFeatures: [],
    assets: [],
    slabs: [],
    cards: [],
    spells: [],
    spellParts: [],
    arcana: [],
    rangedWeapons: [],
    styles: [],
    moves: [],
    finishers: [],
  }
}

// ── Persistence ───────────────────────────────────────────────────────────────

const efs = (window as any).electronFS as {
  list: () => Promise<string[]>
  read: (f: string) => Promise<string | null>
  write: (f: string, d: string) => Promise<void>
  delete: (f: string) => Promise<void>
} | undefined

async function persistSave(char: Character) {
  const json = JSON.stringify(char, null, 2)
  if (efs) {
    await efs.write(`${char.id}.json`, json)
  } else {
    localStorage.setItem(`asd-char-${char.id}`, json)
    const ids = getLocalIds()
    if (!ids.includes(char.id)) {
      localStorage.setItem('asd-char-ids', JSON.stringify([...ids, char.id]))
    }
  }
}

async function persistDelete(id: string) {
  if (efs) {
    await efs.delete(`${id}.json`)
  } else {
    localStorage.removeItem(`asd-char-${id}`)
    localStorage.setItem('asd-char-ids', JSON.stringify(getLocalIds().filter(i => i !== id)))
  }
}

function getLocalIds(): string[] {
  try { return JSON.parse(localStorage.getItem('asd-char-ids') ?? '[]') } catch { return [] }
}

function migrateChar(raw: any): Character {
  // backgrounds: [{name, direction}] → [string, string]
  if (Array.isArray(raw.backgrounds) && raw.backgrounds[0] && typeof raw.backgrounds[0] === 'object') {
    const old = raw.backgrounds as { name?: string }[]
    raw.backgrounds = [old[0]?.name ?? '', old[1]?.name ?? ''] as [string, string]
  }
  if (!Array.isArray(raw.backgrounds)) raw.backgrounds = ['', '']
  // bits: number → [number×7]
  if (typeof raw.vitals?.bits === 'number') {
    raw.vitals.bits = [raw.vitals.bits, 0, 0, 0, 0, 0, 0]
  }
  if (!Array.isArray(raw.vitals?.bits)) raw.vitals.bits = [0, 0, 0, 0, 0, 0, 0]
  // morale max always 100
  if (raw.vitals?.morale) raw.vitals.morale.max = 100
  // ensure array fields exist
  if (!Array.isArray(raw.slabs))       raw.slabs = []
  if (!Array.isArray(raw.cards))       raw.cards = []
  if (!Array.isArray(raw.spells))      raw.spells = []
  if (!Array.isArray(raw.spellParts))  raw.spellParts = []
  if (!Array.isArray(raw.arcana))      raw.arcana = []
  if (!Array.isArray(raw.rangedWeapons)) raw.rangedWeapons = []
  if (!Array.isArray(raw.styles))      raw.styles = []
  if (!Array.isArray(raw.moves))       raw.moves = []
  if (!Array.isArray(raw.finishers))   raw.finishers = []
  // move minimum 1
  if (!raw.vitals?.move || raw.vitals.move < 1) raw.vitals.move = 1
  return raw as Character
}

export async function loadAllCharacters(): Promise<Character[]> {
  if (efs) {
    const files = await efs.list()
    const results = await Promise.all(files.map(f => efs!.read(f)))
    return results.filter(Boolean).map(r => migrateChar(JSON.parse(r!)))
  } else {
    return getLocalIds()
      .map(id => localStorage.getItem(`asd-char-${id}`))
      .filter(Boolean)
      .map(r => migrateChar(JSON.parse(r!)))
  }
}

// ── Store ─────────────────────────────────────────────────────────────────────

interface CharacterStore {
  characters: Character[]
  activeId: string | null

  // Lifecycle
  loadAll: () => Promise<void>
  createCharacter: () => void
  duplicateCharacter: (id: string) => void
  deleteCharacter: (id: string) => void
  importCharacter: (data: unknown) => void
  setActive: (id: string) => void

  // Mutation — always call after direct state changes
  updateCharacter: (id: string, updater: (c: Character) => void) => void
}

export const useCharacterStore = create<CharacterStore>((set, get) => ({
  characters: [],
  activeId: null,

  loadAll: async () => {
    const chars = await loadAllCharacters()
    set({ characters: chars, activeId: chars[0]?.id ?? null })
  },

  createCharacter: () => {
    const char = newCharacter()
    set(s => ({ characters: [...s.characters, char], activeId: char.id }))
    persistSave(char)
  },

  duplicateCharacter: (id) => {
    const orig = get().characters.find(c => c.id === id)
    if (!orig) return
    const dupe: Character = { ...JSON.parse(JSON.stringify(orig)), id: uuid() }
    dupe.player.characterName += ' (copy)'
    set(s => ({ characters: [...s.characters, dupe], activeId: dupe.id }))
    persistSave(dupe)
  },

  importCharacter: (data) => {
    try {
      const char = migrateChar({ ...(data as any), id: uuid() })
      set(s => ({ characters: [...s.characters, char], activeId: char.id }))
      persistSave(char)
    } catch {
      alert('Invalid character file.')
    }
  },

  deleteCharacter: (id) => {
    const chars = get().characters.filter(c => c.id !== id)
    set({ characters: chars, activeId: chars[0]?.id ?? null })
    persistDelete(id)
  },

  setActive: (id) => set({ activeId: id }),

  updateCharacter: (id, updater) => {
    set(s => {
      const chars = s.characters.map(c => {
        if (c.id !== id) return c
        const updated = JSON.parse(JSON.stringify(c)) as Character
        updater(updated)

        // Recompute build-derived vitals
        const bd = buildDerivedVitals(updated)
        updated.vitals.vigor.max  = bd.vigMax
        const cyberDrain = updated.assets
          .filter(a => a.kind === 'Cybernetic' && a.installed)
          .reduce((s, a) => s + (a.energyCost ?? 0), 0)
        updated.vitals.energy.max = Math.max(0, bd.energyBase - cyberDrain)
        updated.vitals.size.max      = bd.sizeMax
        updated.vitals.tempo         = [bd.ap, bd.apRegen]
        updated.vitals.morale.max    = 100

        // Recompute weight / load
        const cap = carryingCapacity(updated)
        updated.vitals.weight.max = cap
        const { weight, size } = rollupWeightSize(updated.assets)
        updated.vitals.weight.cur = Math.round(weight * 10) / 10
        updated.vitals.size.cur   = size
        updated.vitals.load = computeLoad(updated.vitals.weight.cur, cap)

        return updated
      })
      const changed = chars.find(c => c.id === id)
      if (changed) persistSave(changed)
      return { characters: chars }
    })
  },
}))

export function useActiveCharacter(): Character | undefined {
  return useCharacterStore(s => s.characters.find(c => c.id === s.activeId))
}
