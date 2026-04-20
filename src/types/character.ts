// ── Enums / union types ───────────────────────────────────────────────────────

export type Age = 'Young' | 'Prime' | 'Elder'
export type Size = 'Small' | 'Average' | 'Large'
export type Stature = 'Sleek' | 'Toned' | 'Robust'
export type Load = 'Light' | 'Medium' | 'Heavy'
export type AnimaSkill = 'Concentration' | 'Attunement' | 'Willpower'
export type MeleeSkill =
  | 'Instinct' | 'Endurance' | 'Strength'
  | 'Poise' | 'Dexterity' | 'Mobility'
  | string   // free-text fallback

export type Organism =
  | 'Terran' | 'Insectoid' | 'Hoppi' | 'Avesian' | 'Golgan'
  | 'Simiiforme' | 'T.A.G.I' | 'Eldur' | 'Voidling'
  | string

// ── Stat graph ────────────────────────────────────────────────────────────────

export type AttributeKey = 'body' | 'mind' | 'know' | 'edge' | 'speed' | 'soul'

export type TalentKey =
  | 'athletics' | 'agility' | 'vitality'
  | 'technique' | 'reflex' | 'anima'
  | 'sapio' | 'cosmo' | 'terra'

export type SkillKey =
  | 'instinct' | 'endurance' | 'strength'
  | 'poise' | 'dexterity' | 'mobility'
  | 'resilience' | 'resistance' | 'fortitude'
  | 'intuition' | 'analysis' | 'leadership'
  | 'reaction' | 'perception' | 'accuracy'
  | 'concentration' | 'attunement' | 'willpower'
  | 'medicine' | 'nature' | 'technology'
  | 'culture' | 'engineer' | 'piloting'
  | 'empathy' | 'speechcraft' | 'navigation'

// ── Assets (Page 3) ───────────────────────────────────────────────────────────

export type ItemKind =
  | 'Item' | 'Equipment' | 'Storage' | 'Cybernetic'
  | 'Genetic' | 'Feature' | 'Duality' | 'Obstacle'

export type StorageType = 'bag' | 'sheath' | 'holster' | 'strap'

export type Placement =
  | { type: 'fixed'; slots: string[] }
  | { type: 'choose'; pool: string[]; count: number; preferred?: string }
  | { type: 'hybrid'; fixed: string[]; pool: string[]; count: number; preferred?: string }
  // 'either': player picks one option from a list; each option is a set of slot keys
  // (a slot key may repeat in an option to consume multiple sub-slots, e.g. Rucksack on 2×Shoulders)
  | { type: 'either'; options: Array<{ label: string; slots: string[] }> }

// Bonus from an equipped/installed asset to a stat
export interface ItemBonus {
  target: 'attribute' | 'talent' | 'skill'
  key: string      // e.g. 'culture', 'athletics', 'body'
  value: number
}

// Color keys — extend these maps as new sources emerge
export const BONUS_BORDER: Partial<Record<ItemKind, string>> = {
  Cybernetic: '#3b82f6',
  Genetic:    '#16a34a',
  Feature:    '#16a34a',
  Duality:    '#16a34a',
  Equipment:  '#9ca3af',
}

export const BONUS_BG: Partial<Record<ItemKind, string>> = {
  Cybernetic: 'rgba(59,130,246,0.15)',
  Genetic:    'rgba(22,163,74,0.15)',
  Feature:    'rgba(22,163,74,0.15)',
  Duality:    'rgba(22,163,74,0.15)',
  Equipment:  'rgba(156,163,175,0.15)',
}

export interface DbItem {
  name: string
  kind: ItemKind
  effect: string
  w: number
  s: number
  placement: Placement              // installed placement (or only placement for non-cybernetics)
  uninstalledPlacement?: Placement  // cybernetics only: where item sits when carried but not yet installed
  storageType?: StorageType
  capacity?: number
  energyCost?: number
  bonuses?: ItemBonus[]
}

export interface AssetRow {
  id: string
  name: string
  effect: string
  w: number
  s: number
  kind: ItemKind | null
  storageType?: StorageType
  capacity?: number
  energyCost?: number
  bonuses?: ItemBonus[]
  installed?: boolean   // Cybernetics only: true = surgically installed, bonuses + energy drain active
  placements: string[]
  containerId?: string
  fromDb: boolean
  dbRef?: string
  source?: string   // 'organism' | 'background:BackgroundName'
}

// ── Dataslabs (Page 4) ────────────────────────────────────────────────────────

export type CardType = 'Basic' | 'Offensive' | 'Support' | 'Template' | 'Geneprint' | 'Magus'

export interface Card {
  id: string
  name: string
  lvl: number
  type?: CardType
  notes: string
}

export interface Slab {
  id: string
  name: string
  slotCount: number
  layout: boolean[]  // length 16, 4×4 grid
  chain: string
  charge: string
  notes: string
  loadedCards: { cardId: string; slotIndex: number; notes: string }[]
}

// ── Mage (Page 5) ─────────────────────────────────────────────────────────────

export interface Spell {
  id: string
  name: string
  energy: number
  skill: AnimaSkill
  rng: string
  notes: string
}

export interface SpellPart {
  id: string
  name: string
  energy: number
  skill: AnimaSkill
  part: 'Delivery' | 'Source' | 'Mod'
  notes: string
}

// ── Combat (Page 6) ───────────────────────────────────────────────────────────

export interface RangedWeapon {
  id: string
  name: string
  rng: string
  dmg: string
  ap: number
  ammo: string
  upgrades: string
  notes: string
}

export interface Move {
  id: string
  action: string
  skill: string
  dmg: string
  ap: number
  c: number
  pc: number
  notes: string
  source?: string
}

export interface Finisher {
  id: string
  action: string
  skill: string
  dmg: string
  notes: string
  source?: string
}

// ── Root character ────────────────────────────────────────────────────────────

export interface Character {
  id: string
  player: {
    name: string
    characterName: string
    organism: string
  }
  build: {
    age?: Age
    size?: Size
    stature?: Stature
  }
  traits: [string, string, string]
  backgrounds: [string, string]   // background names; '' = not selected
  vitals: {
    vigor: { cur: number; max: number }
    energy: { cur: number; max: number }
    morale: { cur: number; max: number }
    barrier: number
    shields: { cur: number; max: number }
    armor: number
    weight: { cur: number; max: number }
    size: { cur: number; max: number }
    load: Load
    tempo: [number, number]
    ap: number
    move: number
    bits: [number, number, number, number, number, number, number]
    credits: number
  }
  stats: {
    attributes: Record<AttributeKey, number>
    talents: Record<TalentKey, { base: number }>
    skills: Record<SkillKey, { base: number; failed: boolean }>
  }
  features: { name: string; effect: string; source?: string }[]
  traitChoice?: string       // organism-chosen trait (one of the organism's traitChoices)
  organismFeatures?: string[] // names of selected organism features (may repeat for multi-pick)
  assets: AssetRow[]
  slabs: Slab[]
  cards: Card[]
  spells: Spell[]
  spellParts: SpellPart[]
  arcana: { name: string; description: string }[]
  rangedWeapons: RangedWeapon[]
  styles: { id: string; name: string }[]
  moves: Move[]
  finishers: Finisher[]
}
