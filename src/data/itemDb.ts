import type { DbItem } from '@/types/character'

// Seed data — user will supply full tables from the rulebook in waves.
// Storage slot pool: eq:shoulders(S), eq:torso(T), eq:back(B), eq:waist(W), eq:thighs(Th)

export const ITEM_DB: DbItem[] = [
  // ── Cybernetics ──────────────────────────────────────────────────────────────
  {
    name: 'Cultural Infusion',
    kind: 'Cybernetic',
    effect: '+5 Culture',
    w: 0, s: 5,
    placement: { type: 'fixed', slots: ['aug:cortex'] },
    uninstalledPlacement: {
      type: 'choose',
      pool: ['eq:hand1','eq:hand2','eq:head','eq:shoulders','eq:torso','eq:back','eq:waist','eq:thighs','eq:feet'],
      count: 1,
      preferred: 'eq:hand1',
    },
    energyCost: 5,
    bonuses: [{ target: 'skill', key: 'culture', value: 5 }],
  },
  {
    name: 'Language Chip',
    kind: 'Cybernetic',
    effect: 'Gain the Polyglot Feature.',
    w: 0, s: 5,
    placement: { type: 'choose', pool: ['aug:cortex'], count: 1 },
    energyCost: 5,
  },
  {
    name: 'Emotional Intelligence Controller',
    kind: 'Cybernetic',
    effect: 'Spend 5 morale to gain a bonus die to an Empathy roll.',
    w: 0, s: 5,
    placement: { type: 'fixed', slots: ['aug:cortex'] },
    energyCost: 5,
  },

  // ── Insectoid Features ───────────────────────────────────────────────────────
  {
    name: 'Exoskeleton',
    kind: 'Feature',
    effect: 'Gain 4 permanent armor. Cannot be Shredded by Slash Damage, but is ignored by Pierce damage.',
    w: 0, s: 0,
    placement: { type: 'either', options: [
      { label: 'Skeletal ×2',           slots: ['aug:skeletal', 'aug:skeletal'] },
      { label: 'Back ×2',               slots: ['eq:back', 'eq:back'] },
      { label: 'Split (Skeletal+Back)', slots: ['aug:skeletal', 'eq:back'] },
    ]},
  },
  {
    name: 'Black Hole Belly',
    kind: 'Feature',
    effect: 'Can eat anything without ill effect. Garbage and waste can be foraged as rations.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:organs'] },
  },
  {
    name: 'Cold Blooded',
    kind: 'Feature',
    effect: 'No heat signature — invisible to heat sensors. Cold temperatures and cold-based Elemental damage incur at minimum 1 penalty die.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nervous'] },
  },
  {
    name: 'Poison Resistance',
    kind: 'Feature',
    effect: 'Unaffected by poison stacks of 10 or less.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nervous'] },
  },
  {
    name: 'Chitinous Dermis',
    kind: 'Feature',
    effect: 'Resist up to 10 Slashing Damage after your usual defenses.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Natural Weapon: Horns',
    kind: 'Feature',
    effect: 'Gain the move and finisher of either the Blunt or Sharp Horns feature (pg 139).',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['eq:head'] },
  },
  {
    name: 'Natural Weapon: Bile Spit',
    kind: 'Feature',
    effect: 'Cone weapon (2 AP, Range 4, 2d6 Caustic). Enemies hit roll Resistance vs Attunement or gain Poison equal to dice rolled.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:organs'] },
  },

  // ── Features ─────────────────────────────────────────────────────────────────
  {
    name: 'More Arms',
    kind: 'Feature',
    effect: 'Gain 2 additional Hand equipment slots. Can be taken up to 3 times.',
    w: 0, s: 0,
    placement: { type: 'choose', pool: ['aug:musculature'], count: 1 },
  },
  {
    name: 'Augment Ready',
    kind: 'Feature',
    effect: 'Gain 1 Overflow augment slot. Can be taken up to 3 times.',
    w: 0, s: 0,
    placement: { type: 'choose', pool: ['aug:musculature'], count: 1 },
  },

  // ── Hoppi Features ───────────────────────────────────────────────────────────
  {
    name: 'Furred',
    kind: 'Feature',
    effect: 'Dense fur provides warmth. Freezing status Reflex penalty ignored; Freezing stacks fall off at 2/turn.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Keen Ears',
    kind: 'Feature',
    effect: 'Can hear further than typical organisms. May still require a Perception roll in noisy environments.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:sensory'] },
  },
  {
    name: 'Keenly Aware',
    kind: 'Feature',
    effect: 'Spend 5 Morale to add a bonus die to your next Reflex Talent skill check.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nexus'] },
  },
  {
    name: 'Fast',
    kind: 'Feature',
    effect: 'The first time you move during the Action Phase of Combat, move an additional space at no AP cost.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:musculature'] },
  },
  {
    name: 'Built-in Pocket',
    kind: 'Feature',
    effect: 'Natural pouch adds 20 Size to carrying capacity. Retrieving items from it costs 1 AP.',
    w: 0, s: 0,
    placement: { type: 'either', options: [
      { label: 'Torso', slots: ['eq:torso'] },
      { label: 'Head',  slots: ['eq:head'] },
    ]},
    storageType: 'bag',
    capacity: 20,
  },
  {
    name: 'Night Vision',
    kind: 'Feature',
    effect: 'Can see clearly even in minimal light.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:sensory'] },
  },
  {
    name: 'Hooves',
    kind: 'Feature',
    effect: 'Ignore unstable terrain penalties from rock or sand. Moves with "Kick" in the name gain +1d4 damage.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['eq:feet'] },
  },
  {
    name: 'Non-Prehensile Appendage',
    kind: 'Feature',
    effect: '+3 to all skills within the Agility Talent.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:skeletal'] },
    bonuses: [
      { target: 'skill', key: 'poise',      value: 3 },
      { target: 'skill', key: 'dexterity',  value: 3 },
      { target: 'skill', key: 'mobility',   value: 3 },
    ],
  },
  {
    name: 'Natural Patterning',
    kind: 'Feature',
    effect: 'Choose 1 terrain (Desert, Arctic, Urban, Forest, Plains). Gain +15 Poise while hiding in that terrain.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },

  // ── Avesian Features ─────────────────────────────────────────────────────────
  {
    name: 'Feathered',
    kind: 'Feature',
    effect: 'Your feathers provide 10 Pulse damage resistance after your standard defenses.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Scaled',
    kind: 'Feature',
    effect: 'Tough scales negate 7 Pierce Damage after your standard defenses.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis', 'aug:dermis'] },
  },
  {
    name: 'Pneumatized Bones',
    kind: 'Feature',
    effect: 'Hollow air-sac bones allow higher jumps and flight with proper augments. Spend 5 Morale for a bonus die to Agility rolls and against being knocked prone. Suffer a penalty die to broken-bone status effects.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:skeletal', 'aug:skeletal'] },
  },
  {
    name: 'Farsight',
    kind: 'Feature',
    effect: 'Flawless vision up to a mile unaided.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:sensory'] },
  },
  {
    name: 'Natural Weapon: Claws',
    kind: 'Feature',
    effect: 'Add the Claws natural weapon to each Hand slot, gaining the associated moves.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['eq:hand1', 'eq:hand2'] },
  },
  {
    name: 'Natural Weapon: Beak',
    kind: 'Feature',
    effect: 'Gain the move and Finisher of the Beak Feature (pg 138).',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['eq:head'] },
  },
  {
    name: 'Stereoscopic Hearing',
    kind: 'Feature',
    effect: 'When a Perception roll relies on hearing, spend 5 Morale to gain a bonus die.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:sensory'] },
  },

  // ── Golgan Features ───────────────────────────────────────────────────────────
  {
    name: 'Leather Skin',
    kind: 'Feature',
    effect: '+15 to Resilience rolls against the Bleed status effect.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Stellar Swimmer',
    kind: 'Feature',
    effect: 'In water deeper than twice your height, move 1 additional space per turn and gain +20 to Agility skills.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:musculature'] },
  },
  {
    name: 'Thermal Vision',
    kind: 'Feature',
    effect: 'See the world in heat signatures — no visual penalty from darkness. Cold objects are harder to detect.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:sensory'] },
  },
  {
    name: 'Shelled',
    kind: 'Feature',
    effect: 'A hard shell on your back has 15 Natural Armor, reducible by Slash. If shell hits zero, unusable until surgery. Front attacks bypass the shell.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:skeletal', 'eq:back'] },
  },
  {
    name: 'Vomeronasal Membrane',
    kind: 'Feature',
    effect: 'Roll Attunement to detect pheromones and chemical signals.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nexus'] },
  },
  {
    name: "I've Got Gills!",
    kind: 'Feature',
    effect: 'Lungs can process oxygen from water, allowing indefinite submersion. Can swim as deep as pressure allows.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:organs'] },
  },
  {
    name: 'Natural Weapon: Jaws',
    kind: 'Feature',
    effect: 'Gain the Moves and Finishers of the Jaws feature (pg 138).',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['eq:head'] },
  },
  {
    name: 'Weaponized Appendage',
    kind: 'Feature',
    effect: 'An appendage with a combat or survival adaptation. Gain the Move and Finisher of either a Natural Weapon or Weapon.',
    w: 0, s: 0,
    placement: { type: 'choose', pool: ['eq:head', 'eq:back', 'eq:waist'], count: 1 },
  },

  // ── Simiiforme Features ───────────────────────────────────────────────────────
  {
    name: 'Catlike Reflexes',
    kind: 'Feature',
    effect: 'When rolling Mobility for aerial moves or Poise for balance, spend 5 Morale to add a bonus die.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nexus'] },
  },
  {
    name: 'Prehensile Appendage',
    kind: 'Feature',
    effect: 'A grasping appendage treated as an extra hand, including Equipment slots.',
    w: 0, s: 0,
    placement: { type: 'choose', pool: ['eq:head', 'eq:back', 'eq:waist'], count: 1 },
  },
  {
    name: 'Long-Limbed',
    kind: 'Feature',
    effect: 'Arms extend past the waist in primate fashion. General reach and melee weapon use is increased by 1.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:skeletal', 'aug:musculature'] },
  },
  {
    name: 'Excellent Acuity',
    kind: 'Feature',
    effect: 'Spend 5 Morale to gain a bonus die to Accuracy rolls.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:cortex'] },
  },
  {
    name: 'Hands for Feet',
    kind: 'Feature',
    effect: 'Replace your feet with an additional functional hand, including all hand capabilities.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:skeletal', 'aug:musculature'] },
  },
  {
    name: 'Brachiated Climber',
    kind: 'Feature',
    effect: 'When using Mobility or Dexterity to swing or hang from objects by your hands, gain +10 to your skill.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:musculature'] },
  },

  // ── T.A.G.I Features ─────────────────────────────────────────────────────────
  {
    name: 'Pressure Adaptation',
    kind: 'Feature',
    effect: 'Skin withstands immense positive and negative pressure — survive in a vacuum of space or deep underwater.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Radiation Shielding',
    kind: 'Feature',
    effect: 'Skin lining reduces radiation from stars and cosmic rays. +20 to Resistance rolls against radiation.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Breathless',
    kind: 'Feature',
    effect: 'Does not draw breath. Immune to the Suffocated status effect.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:organs'] },
  },
  {
    name: 'Charge Shield',
    kind: 'Feature',
    effect: 'Spend 5 Morale + 1 AP and make a Technology roll. On success, gain a full-body shield with 30 Charge. On miss, gain half.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:cortex', 'aug:cortex'] },
  },
  {
    name: 'Quantanomic Brain',
    kind: 'Feature',
    effect: 'When solving purely mathematical equations, gain +15 to Analysis and Technology rolls.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:core'] },
  },
  {
    name: 'Poison Immunity',
    kind: 'Feature',
    effect: 'Immune to all poisons except those specifically developed for your genetic sequence.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nervous'] },
  },
  {
    name: 'Anti-corrosive Skin',
    kind: 'Feature',
    effect: 'Reduces incoming Caustic damage by 10 after your other defenses.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Compatible Circuitry',
    kind: 'Feature',
    effect: 'Heal from Circuits crafting items rather than Medkits.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:organs'] },
  },

  // ── Eldur Features ────────────────────────────────────────────────────────────
  {
    name: 'Natural Mending',
    kind: 'Feature',
    effect: 'Spend 5 Morale and make a Medicine or Willpower roll. On success, regain 1d10 Vigor; on miss, regain half.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nervous'] },
  },
  {
    name: 'Slippery Skin',
    kind: 'Feature',
    effect: 'Bonus die when breaking free of binds. NPCs attempting to grapple suffer a penalty die.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Photonic Feeder',
    kind: 'Feature',
    effect: 'Absorbs nutrients from starlight through skin instead of consuming food. Without regular exposure, suffers hunger like other organisms.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Sporification',
    kind: 'Feature',
    effect: 'Spend 5 Morale while touching a target or after an unarmed attack; roll Attunement for 1d6 Caustic (half on miss). If Caustic reaches Vigor, target gains equal Poison stacks.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:organs'] },
  },
  {
    name: 'Sixth Sense',
    kind: 'Feature',
    effect: 'Roll Concentration (minor penalty) to detect Anima distortions within 6m. Within 3m, spend 5 Morale to read emotional state in one word; target takes 1d6 Psychic damage to Energy.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:cortex'] },
  },

  // ── Eldur Features (extra) ────────────────────────────────────────────────────
  {
    name: 'Augment Ready',
    kind: 'Feature',
    effect: 'Wide musculature handles additional augments well. Gain +3 Augment overflow slots that accept any augment location.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:musculature'] },
  },

  // ── Voidling Features ─────────────────────────────────────────────────────────
  {
    name: 'Elemental Barrier',
    kind: 'Feature',
    effect: 'During planning phase, spend 5 Morale and roll Attunement. On success, gain 1 Elemental Barrier stack (max 3, lasts 3 rounds), each negating the next instance of Elemental damage.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nexus'] },
  },
  {
    name: 'Aether Shot',
    kind: 'Feature',
    effect: 'Spend 5 Morale + 1 AP, roll Willpower vs target 5m away (may Aim; target may Dodge). On success, deal 1d12 Aether damage.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:cortex'] },
  },
  {
    name: 'Enemy of Physics',
    kind: 'Feature',
    effect: 'When rolling Endurance to resist physics-based status effects such as being pushed or knocked prone, gain +20 to your skill.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:skeletal'] },
  },
  {
    name: 'Extra Sensory Perception',
    kind: 'Feature',
    effect: 'Roll Perception to detect the presence of Anima spells within 6m, or space-time distortions without the use of tools.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:core'] },
  },
  {
    name: 'Reactive Phasing',
    kind: 'Feature',
    effect: 'When hit by Impact Damage, spend 10 Morale and roll Attunement. On success, become intangible until end of the following combat phase. Cannot move or act while intangible.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },
  {
    name: 'Aether Shielding',
    kind: 'Feature',
    effect: 'Reduce each incoming instance of Aether damage by 5 after defenses.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nervous'] },
  },
  {
    name: 'Pulse Grip',
    kind: 'Feature',
    effect: 'Spend 5 Morale while touching a target or after an unarmed melee attack; roll Willpower. On success, deal 3d6 Pulse damage; on miss, 1d6.',
    w: 0, s: 0,
    placement: { type: 'fixed', slots: ['aug:nervous'] },
  },

  // ── Genetic Advantages ───────────────────────────────────────────────────────
  {
    name: 'Camouflage',
    kind: 'Genetic',
    effect: 'Spend 5 Morale + Attunement roll. On success, enemies gain penalty die targeting you.',
    w: 0, s: 1,
    placement: { type: 'fixed', slots: ['aug:dermis'] },
  },

  // ── Storage ──────────────────────────────────────────────────────────────────
  // Rulebook §8: Pouch (cap 5), Fannypack (cap 10), Crossbody (cap 20), Rucksack (cap 50)
  {
    name: 'Pouch',
    kind: 'Storage',
    effect: 'Carries up to 5 Size. Contents weight halved.',
    w: 0, s: 0,
    placement: {
      type: 'choose',
      pool: ['eq:shoulders', 'eq:torso', 'eq:back', 'eq:waist', 'eq:thighs'],
      count: 1,
    },
    storageType: 'bag',
    capacity: 5,
  },
  {
    name: 'Fannypack',
    kind: 'Storage',
    effect: 'Carries up to 10 Size. Contents weight halved.',
    w: 0, s: 1,
    placement: {
      type: 'choose',
      pool: ['eq:shoulders', 'eq:torso', 'eq:back', 'eq:waist', 'eq:thighs'],
      count: 1,
    },
    storageType: 'bag',
    capacity: 10,
  },
  {
    name: 'Crossbody',
    kind: 'Storage',
    effect: 'Carries up to 20 Size. Contents weight halved.',
    w: 1, s: 2,
    placement: {
      type: 'choose',
      pool: ['eq:torso', 'eq:waist', 'eq:thighs'],
      count: 1,
    },
    storageType: 'bag',
    capacity: 20,
  },
  {
    name: 'Rucksack',
    kind: 'Storage',
    effect: 'Carries up to 50 Size. Contents weight halved.',
    w: 2, s: 2,
    placement: {
      type: 'either',
      options: [
        { label: 'Back (1 slot)',       slots: ['eq:back'] },
        { label: '2× Shoulders',        slots: ['eq:shoulders', 'eq:shoulders'] },
      ],
    },
    storageType: 'bag',
    capacity: 50,
  },
  {
    name: 'Sheath',
    kind: 'Storage',
    effect: 'Stows one melee weapon. Frees its weight and size while stowed.',
    w: 0, s: 1,
    placement: { type: 'choose', pool: ['eq:waist', 'eq:thighs', 'eq:back'], count: 1 },
    storageType: 'sheath',
    capacity: 10,
  },
  {
    name: 'Holster',
    kind: 'Storage',
    effect: 'Stows one one-handed ranged weapon. Frees its weight and size while stowed.',
    w: 0, s: 1,
    placement: { type: 'choose', pool: ['eq:waist', 'eq:thighs'], count: 1 },
    storageType: 'holster',
    capacity: 8,
  },
  {
    name: 'Weapon Strap',
    kind: 'Storage',
    effect: 'Prevents disarm. Drop/reclaim as free action. Bonus die vs disarm.',
    w: 0, s: 1,
    placement: { type: 'choose', pool: ['eq:shoulders', 'eq:back', 'eq:torso'], count: 1 },
    storageType: 'strap',
    capacity: 15,
  },

  // ── Equipment ────────────────────────────────────────────────────────────────
  {
    name: 'Winter Under Layer',
    kind: 'Equipment',
    effect: 'Cold Protection +5',
    w: 0, s: 3,
    placement: { type: 'fixed', slots: ['eq:torso'] },
  },
  {
    name: 'Winter Clothes',
    kind: 'Equipment',
    effect: 'Cold Protection +5',
    w: 3, s: 5,
    placement: { type: 'fixed', slots: ['eq:torso'] },
  },
  {
    name: 'Winter Helmet',
    kind: 'Equipment',
    effect: 'Cold Protection +5',
    w: 1, s: 3,
    placement: { type: 'fixed', slots: ['eq:head'] },
  },

  // ── Items ────────────────────────────────────────────────────────────────────
  {
    name: 'Medkit',
    kind: 'Item',
    effect: 'Restore 20 Vigor. Requires Medicine roll.',
    w: 1, s: 2,
    placement: { type: 'choose', pool: ['eq:waist', 'eq:back', 'eq:thighs'], count: 1 },
  },
  {
    name: 'Green BIT',
    kind: 'Item',
    effect: 'Crush to restore Energy, double Shields, fix overheat, or restore vessel energy.',
    w: 0, s: 1,
    placement: { type: 'choose', pool: ['eq:hand1', 'eq:hand2', 'eq:waist'], count: 1 },
  },
]

export function searchItems(query: string): DbItem[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  return ITEM_DB.filter(item => item.name.toLowerCase().includes(q))
}

export function findItem(name: string): DbItem | undefined {
  return ITEM_DB.find(item => item.name.toLowerCase() === name.toLowerCase())
}
