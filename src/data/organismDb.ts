import type { AttributeKey, TalentKey } from '@/types/character'

export interface OrganismFeatureDef {
  name: string
  effect: string
  slotNote?: string   // display-only slot description, e.g. "Skeletal:2 OR Back:2"
  dbRef?: string      // itemDb entry name; undefined = no asset chip (goes to char.features)
  maxInstances?: number // default 1
}

export interface OrganismDef {
  name: string
  attributes: Partial<Record<AttributeKey, number>>
  talents: Partial<Record<TalentKey, number>>
  traitChoices: [string, string, string]
  featureChoices: OrganismFeatureDef[]
  maxFeatures: number
}

export const ORGANISM_DB: OrganismDef[] = [
  {
    name: 'Terran',
    attributes: { body: 4, mind: 4, know: 4, edge: 4, speed: 4, soul: 4 },
    talents: { athletics: 5, technique: 5, sapio: 5, terra: 5, cosmo: 5 },
    traitChoices: ['Ambitious', 'Nationalist', 'Prideful'],
    maxFeatures: 2,
    featureChoices: [
      {
        name: 'Darwinning',
        effect: 'Gain 5 additional Attribute Points, 5 Talent points, and 5 Skill points to spend at character creation.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Featureful',
        effect: 'Gain 2 additional features of your choice. This may not be a Duality.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
    ],
  },
  {
    name: 'Hoppi',
    attributes: { soul: 10, speed: 8, mind: 8, know: 4 },
    talents: { agility: 10, reflex: 10, terra: 10, technique: 10 },
    traitChoices: ['Bashful', 'Practical', 'Overthinker'],
    maxFeatures: 4,
    featureChoices: [
      {
        name: 'Furred',
        effect: 'Dense fur provides warmth. Freezing status Reflex penalty ignored; Freezing stacks fall off at 2/turn.',
        slotNote: 'Dermis:1',
        dbRef: 'Furred',
      },
      {
        name: 'Keen Ears',
        effect: 'Can hear further than typical organisms. May still require a Perception roll in noisy environments.',
        slotNote: 'Sensory:1',
        dbRef: 'Keen Ears',
      },
      {
        name: 'Keenly Aware',
        effect: 'Spend 5 Morale to add a bonus die to your next Reflex Talent skill check.',
        slotNote: 'Nexus:1',
        dbRef: 'Keenly Aware',
      },
      {
        name: 'Fast',
        effect: 'The first time you move during the Action Phase of Combat, move an additional space at no AP cost.',
        slotNote: 'Musculature:1',
        dbRef: 'Fast',
      },
      {
        name: "I'm Good for It",
        effect: 'When covering a tab of 50 Credits or less, roll Speechcraft to owe the debt at a later date instead.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Built-in Pocket',
        effect: 'Natural pouch adds 20 Size to carrying capacity. Retrieving items from it costs 1 AP.',
        slotNote: 'Torso:1 OR Head:1',
        dbRef: 'Built-in Pocket',
      },
      {
        name: 'Night Vision',
        effect: 'Can see clearly even in minimal light.',
        slotNote: 'Sensory:1',
        dbRef: 'Night Vision',
      },
      {
        name: 'Hooves',
        effect: 'Ignore unstable terrain penalties from rock or sand. Moves with "Kick" in the name gain +1d4 damage.',
        slotNote: 'Feet:1',
        dbRef: 'Hooves',
      },
      {
        name: 'Natural Weapon: Horns',
        effect: 'Gain the move and finisher of either the Blunt or Sharp Horns feature (pg 139).',
        slotNote: 'Head:1',
        dbRef: 'Natural Weapon: Horns',
      },
      {
        name: 'Non-Prehensile Appendage',
        effect: '+3 to all skills within the Agility Talent.',
        slotNote: 'Skeletal:1',
        dbRef: 'Non-Prehensile Appendage',
      },
      {
        name: 'Natural Patterning',
        effect: 'Choose 1 terrain (Desert, Arctic, Urban, Forest, Plains). Gain +15 Poise while hiding in that terrain.',
        slotNote: 'Dermis:1',
        dbRef: 'Natural Patterning',
      },
    ],
  },
  {
    name: 'Avesian',
    attributes: { speed: 12, mind: 8, know: 5, edge: 5 },
    talents: { agility: 12, cosmo: 6, technique: 6, vitality: 6 },
    traitChoices: ['Stoic', 'Vain', 'Honest'],
    maxFeatures: 4,
    featureChoices: [
      {
        name: 'Feathered',
        effect: 'Your feathers provide 10 Pulse damage resistance after your standard defenses.',
        slotNote: 'Dermis:1',
        dbRef: 'Feathered',
      },
      {
        name: 'Scaled',
        effect: 'Tough scales negate 7 Pierce Damage after your standard defenses.',
        slotNote: 'Dermis:2',
        dbRef: 'Scaled',
      },
      {
        name: 'Magnetic Navigation',
        effect: 'You navigate better in an environment with magnetic poles. While navigating using such poles, add +20 to your skill.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Pneumatized Bones',
        effect: 'Hollow air-sac bones allow higher jumps and flight with proper augments. Spend 5 Morale for a bonus die to Agility rolls and against being knocked prone. Suffer a penalty die to broken-bone status effects.',
        slotNote: 'Skeletal:2',
        dbRef: 'Pneumatized Bones',
      },
      {
        name: 'Farsight',
        effect: 'Flawless vision up to a mile unaided.',
        slotNote: 'Sensory:1',
        dbRef: 'Farsight',
      },
      {
        name: 'Natural Weapon: Claws',
        effect: 'Add the Claws natural weapon to each Hand slot, gaining the associated moves.',
        slotNote: 'Hand1 + Hand2',
        dbRef: 'Natural Weapon: Claws',
      },
      {
        name: 'Camouflage',
        effect: 'Spend 5 Morale and make an Attunement roll. On success, enemies gain a penalty die in melee (doubled at range). Gain a bonus die on your first attack from camouflage.',
        slotNote: 'Dermis:1',
        dbRef: 'Camouflage',
      },
      {
        name: 'Built-in Pocket',
        effect: 'Natural pouch adds 20 Size to carrying capacity. Retrieving items from it costs 1 AP.',
        slotNote: 'Torso:1 OR Head:1',
        dbRef: 'Built-in Pocket',
      },
      {
        name: 'Natural Weapon: Beak',
        effect: 'Gain the move and Finisher of the Beak Feature (pg 138).',
        slotNote: 'Head:1',
        dbRef: 'Natural Weapon: Beak',
      },
      {
        name: 'Stereoscopic Hearing',
        effect: 'When a Perception roll relies on hearing, spend 5 Morale to gain a bonus die.',
        slotNote: 'Sensory:1',
        dbRef: 'Stereoscopic Hearing',
      },
    ],
  },
  {
    name: 'Golgan',
    attributes: { body: 14, edge: 8, soul: 8 },
    talents: { athletics: 15, vitality: 10, technique: 5, terra: 5 },
    traitChoices: ['Boastful', 'Courageous', 'Lazy'],
    maxFeatures: 4,
    featureChoices: [
      {
        name: 'Leather Skin',
        effect: '+15 to Resilience rolls against the Bleed status effect.',
        slotNote: 'Dermis:1',
        dbRef: 'Leather Skin',
      },
      {
        name: 'Cold Blooded',
        effect: 'No body heat or heat signature — invisible to heat sensors. Cold temperatures and cold-based Elemental damage incur at minimum 1 penalty die.',
        slotNote: 'Nervous:1',
        dbRef: 'Cold Blooded',
      },
      {
        name: 'Stellar Swimmer',
        effect: 'In water deeper than twice your height, move 1 additional space per turn and gain +20 to Agility skills.',
        slotNote: 'Musculature:1',
        dbRef: 'Stellar Swimmer',
      },
      {
        name: 'Thermal Vision',
        effect: 'See the world in heat signatures — no visual penalty from darkness. Cold objects are harder to detect.',
        slotNote: 'Sensory:1',
        dbRef: 'Thermal Vision',
      },
      {
        name: 'Scaled',
        effect: 'Tough scales negate 7 Pierce Damage after your standard defenses.',
        slotNote: 'Dermis:2',
        dbRef: 'Scaled',
      },
      {
        name: 'Shelled',
        effect: 'A hard shell on your back has 15 Natural Armor, reducible by Slash. If shell hits zero, unusable until surgery. Front attacks bypass the shell.',
        slotNote: 'Skeletal:1 + Back:1',
        dbRef: 'Shelled',
      },
      {
        name: 'Vomeronasal Membrane',
        effect: 'Roll Attunement to detect pheromones and chemical signals.',
        slotNote: 'Nexus:1',
        dbRef: 'Vomeronasal Membrane',
      },
      {
        name: 'Camouflage',
        effect: 'Spend 5 Morale and make an Attunement roll. On success, enemies gain a penalty die in melee (doubled at range). Gain a bonus die on your first attack from camouflage.',
        slotNote: 'Dermis:1',
        dbRef: 'Camouflage',
      },
      {
        name: "I've Got Gills!",
        effect: 'Lungs can process oxygen from water, allowing indefinite submersion. Can swim as deep as pressure allows.',
        slotNote: 'Organs:1',
        dbRef: "I've Got Gills!",
      },
      {
        name: 'Natural Weapon: Jaws',
        effect: 'Gain the Moves and Finishers of the Jaws feature (pg 138).',
        slotNote: 'Head:1',
        dbRef: 'Natural Weapon: Jaws',
      },
      {
        name: 'Non-Prehensile Appendage',
        effect: '+3 to all skills within the Agility Talent.',
        slotNote: 'Skeletal:1',
        dbRef: 'Non-Prehensile Appendage',
      },
      {
        name: 'Weaponized Appendage',
        effect: 'An appendage with a combat or survival adaptation. Gain the Move and Finisher of either a Natural Weapon or Weapon.',
        slotNote: 'Head OR Back OR Waist',
        dbRef: 'Weaponized Appendage',
      },
    ],
  },
  {
    name: 'Simiiforme',
    attributes: { know: 8, edge: 8, speed: 7, mind: 7 },
    talents: { sapio: 10, reflex: 10, terra: 10, athletics: 10 },
    traitChoices: ['Balanced', 'Naturist', 'Stingy'],
    maxFeatures: 4,
    featureChoices: [
      {
        name: 'Catlike Reflexes',
        effect: 'When rolling Mobility for aerial moves or Poise for balance, spend 5 Morale to add a bonus die.',
        slotNote: 'Nexus:1',
        dbRef: 'Catlike Reflexes',
      },
      {
        name: 'Non-Prehensile Appendage',
        effect: '+3 to all skills within the Agility Talent.',
        slotNote: 'Skeletal:1',
        dbRef: 'Non-Prehensile Appendage',
      },
      {
        name: 'Prehensile Appendage',
        effect: 'A grasping appendage treated as an extra hand, including Equipment slots.',
        slotNote: 'Head OR Back OR Waist',
        dbRef: 'Prehensile Appendage',
      },
      {
        name: 'Long-Limbed',
        effect: 'Arms extend past the waist in primate fashion. General reach and melee weapon use is increased by 1.',
        slotNote: 'Skeletal:1 + Musculature:1',
        dbRef: 'Long-Limbed',
      },
      {
        name: 'Excellent Acuity',
        effect: 'Spend 5 Morale to gain a bonus die to Accuracy rolls.',
        slotNote: 'Cortex:1',
        dbRef: 'Excellent Acuity',
      },
      {
        name: 'Furred',
        effect: 'Dense fur provides warmth. Freezing status Reflex penalty ignored; Freezing stacks fall off at 2/turn.',
        slotNote: 'Dermis:1',
        dbRef: 'Furred',
      },
      {
        name: 'Disarming Smile',
        effect: 'During planning phase, spend 1 AP and 10 Morale, make a Culture or Concentration roll. On success, inflict Stagger on all enemies looking at you. On failed Fortitude save, they also suffer a penalty to attacks against you next turn.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Hands for Feet',
        effect: 'Replace your feet with an additional functional hand, including all hand capabilities.',
        slotNote: 'Skeletal:1 + Musculature:1',
        dbRef: 'Hands for Feet',
      },
      {
        name: 'Howling Voice',
        effect: 'Once per turn, spend 10 Morale and make a Willpower roll. On success, enemies within 4m are inflicted with Stagger. Each space closer to you increases the penalty to resist.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Brachiated Climber',
        effect: 'When using Mobility or Dexterity to swing or hang from objects by your hands, gain +10 to your skill.',
        slotNote: 'Musculature:1',
        dbRef: 'Brachiated Climber',
      },
    ],
  },
  {
    name: 'T.A.G.I',
    attributes: { speed: 13, edge: 13, know: 4 },
    talents: { cosmo: 15, technique: 15, reflex: 10 },
    traitChoices: ['Truthful', 'Shameless', 'Duty-Bound'],
    maxFeatures: 4,
    featureChoices: [
      {
        name: 'Pressure Adaptation',
        effect: 'Skin withstands immense positive and negative pressure — survive in a vacuum of space or deep underwater.',
        slotNote: 'Dermis:1',
        dbRef: 'Pressure Adaptation',
      },
      {
        name: 'Radiation Shielding',
        effect: 'Skin lining reduces radiation from stars and cosmic rays. +20 to Resistance rolls against radiation.',
        slotNote: 'Dermis:1',
        dbRef: 'Radiation Shielding',
      },
      {
        name: 'Breathless',
        effect: 'Does not draw breath. Immune to the Suffocated status effect.',
        slotNote: 'Organs:1',
        dbRef: 'Breathless',
      },
      {
        name: 'Charge Shield',
        effect: 'Spend 5 Morale + 1 AP and make a Technology roll. On success, gain a full-body shield with 30 Charge. On miss, gain half.',
        slotNote: 'Cortex:2',
        dbRef: 'Charge Shield',
      },
      {
        name: 'Quantanomic Brain',
        effect: 'When solving purely mathematical equations, gain +15 to Analysis and Technology rolls.',
        slotNote: 'Core:1',
        dbRef: 'Quantanomic Brain',
      },
      {
        name: 'Poison Immunity',
        effect: 'Immune to all poisons except those specifically developed for your genetic sequence.',
        slotNote: 'Nervous:1',
        dbRef: 'Poison Immunity',
      },
      {
        name: 'Anti-corrosive Skin',
        effect: 'Reduces incoming Caustic damage by 10 after your other defenses.',
        slotNote: 'Dermis:1',
        dbRef: 'Anti-corrosive Skin',
      },
      {
        name: 'Technuitive',
        effect: 'Programs on your dataslab that target other electronic devices gain a bonus die.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Compatible Circuitry',
        effect: 'Heal from Circuits crafting items rather than Medkits.',
        slotNote: 'Organs:1',
        dbRef: 'Compatible Circuitry',
      },
    ],
  },
  {
    name: 'Eldur',
    attributes: { soul: 10, mind: 10, know: 10 },
    talents: { vitality: 10, anima: 10, sapio: 10, terra: 10 },
    traitChoices: ['Isolationist', 'Meta-Anima', 'Cowardly'],
    maxFeatures: 4,
    featureChoices: [
      {
        name: 'Natural Mending',
        effect: 'Spend 5 Morale and make a Medicine or Willpower roll. On success, regain 1d10 Vigor; on miss, regain half.',
        slotNote: 'Nervous:1',
        dbRef: 'Natural Mending',
      },
      {
        name: 'Slippery Skin',
        effect: 'Bonus die when breaking free of binds. NPCs attempting to grapple suffer a penalty die.',
        slotNote: 'Dermis:1',
        dbRef: 'Slippery Skin',
      },
      {
        name: 'Eldur Blessing',
        effect: 'Touch an ally affected by a status effect. Spend 5 Morale and make a Medicine or Willpower roll. On success, dissolve all negative status effects from the target.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: "Don't Lie to Me",
        effect: 'When rolling Empathy to see through deception or lies, gain +10 to your skill.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Augment Ready',
        effect: 'Wide musculature handles additional augments well. Gain +3 Augment overflow slots that accept any augment location.',
        slotNote: 'Musculature:1',
        dbRef: 'Augment Ready',
      },
      {
        name: 'Photonic Feeder',
        effect: 'Absorbs nutrients from starlight through skin instead of consuming food. Without regular exposure, suffers hunger like other organisms.',
        slotNote: 'Dermis:1',
        dbRef: 'Photonic Feeder',
      },
      {
        name: 'Sporification',
        effect: 'Spend 5 Morale while touching a target or after an unarmed attack; roll Attunement for 1d6 Caustic (half on miss). If Caustic reaches Vigor, target gains equal Poison stacks.',
        slotNote: 'Organs:1',
        dbRef: 'Sporification',
      },
      {
        name: 'Sixth Sense',
        effect: 'Roll Concentration (minor penalty) to detect Anima distortions within 6m. Within 3m, spend 5 Morale to read emotional state in one word; target takes 1d6 Psychic damage to Energy.',
        slotNote: 'Cortex:1',
        dbRef: 'Sixth Sense',
      },
    ],
  },
  {
    name: 'Voidling',
    attributes: { mind: 14, soul: 8, edge: 8 },
    talents: { anima: 15, cosmo: 10, reflex: 10, athletics: 5 },
    traitChoices: ['Atheistic', 'Practical', 'Pious'],
    maxFeatures: 3,
    featureChoices: [
      {
        name: 'Elemental Barrier',
        effect: 'During planning phase, spend 5 Morale and roll Attunement. On success, gain 1 Elemental Barrier stack (max 3, lasts 3 rounds), each negating the next instance of Elemental damage.',
        slotNote: 'Nexus:1',
        dbRef: 'Elemental Barrier',
      },
      {
        name: 'In Tune',
        effect: 'When rolling Attunement to calibrate a Cybernetic Augment or cast an Anima spell, spend 5 Morale to gain a bonus die.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Aether Shot',
        effect: 'Spend 5 Morale + 1 AP, roll Willpower vs target 5m away (may Aim; target may Dodge). On success, deal 1d12 Aether damage.',
        slotNote: 'Cortex:1',
        dbRef: 'Aether Shot',
      },
      {
        name: 'Enemy of Physics',
        effect: 'When rolling Endurance to resist physics-based status effects such as being pushed or knocked prone, gain +20 to your skill.',
        slotNote: 'Skeletal:1',
        dbRef: 'Enemy of Physics',
      },
      {
        name: 'Extra Sensory Perception',
        effect: 'Roll Perception to detect the presence of Anima spells within 6m, or space-time distortions without the use of tools.',
        slotNote: 'Core:1',
        dbRef: 'Extra Sensory Perception',
      },
      {
        name: 'Pressure Adaptation',
        effect: 'Skin withstands immense positive and negative pressure — survive in a vacuum of space or deep underwater.',
        slotNote: 'Dermis:1',
        dbRef: 'Pressure Adaptation',
      },
      {
        name: 'Reactive Phasing',
        effect: 'When hit by Impact Damage, spend 10 Morale and roll Attunement. On success, become intangible until end of the following combat phase. Cannot move or act while intangible.',
        slotNote: 'Dermis:1',
        dbRef: 'Reactive Phasing',
      },
      {
        name: 'Aether Shielding',
        effect: 'Reduce each incoming instance of Aether damage by 5 after defenses.',
        slotNote: 'Nervous:1',
        dbRef: 'Aether Shielding',
      },
      {
        name: 'Pulse Grip',
        effect: 'Spend 5 Morale while touching a target or after an unarmed melee attack; roll Willpower. On success, deal 3d6 Pulse damage; on miss, 1d6.',
        slotNote: 'Nervous:1',
        dbRef: 'Pulse Grip',
      },
    ],
  },
  {
    name: 'Insectoid',
    attributes: { body: 9, speed: 9, edge: 6, soul: 6 },
    talents: { vitality: 15, athletics: 10, reflex: 10, cosmo: 5 },
    traitChoices: ['Confident', 'Shameless', 'Ascetic'],
    maxFeatures: 4,
    featureChoices: [
      {
        name: 'Exoskeleton',
        effect: 'Gain 4 permanent armor. Cannot be Shredded by Slash Damage, but is ignored by Pierce damage.',
        slotNote: 'Skeletal:2 OR Back:2 OR split',
        dbRef: 'Exoskeleton',
      },
      {
        name: 'Black Hole Belly',
        effect: 'Can eat anything without ill effect. Garbage, waste, and other inedible materials can be foraged as rations.',
        slotNote: 'Organs:1',
        dbRef: 'Black Hole Belly',
      },
      {
        name: 'Cold Blooded',
        effect: 'No body heat or heat signature — invisible to heat sensors. Cold temperatures and cold-based Elemental damage incur at minimum 1 penalty die.',
        slotNote: 'Nervous:1',
        dbRef: 'Cold Blooded',
      },
      {
        name: 'Poison Resistance',
        effect: 'Unaffected by poison stacks of 10 or less.',
        slotNote: 'Nervous:1',
        dbRef: 'Poison Resistance',
      },
      {
        name: 'More Arms!',
        effect: 'Gain 2 additional limbs with 3 hand slots each. May be taken up to 3 times.',
        slotNote: 'Musculature:1 per instance',
        dbRef: 'More Arms',
        maxInstances: 3,
      },
      {
        name: 'Chitinous Dermis',
        effect: 'Resist up to 10 Slashing Damage after your usual defenses.',
        slotNote: 'Dermis:1',
        dbRef: 'Chitinous Dermis',
      },
      {
        name: '360 Degree Vision',
        effect: 'Enemies cannot gain any benefit from flanking you and you cannot be snuck up on.',
        slotNote: 'No slot',
        dbRef: undefined,
      },
      {
        name: 'Natural Weapon: Horns',
        effect: 'Gain the move and finisher of either the Blunt or Sharp Horns feature (pg 139).',
        slotNote: 'Head:1',
        dbRef: 'Natural Weapon: Horns',
      },
      {
        name: 'Natural Weapon: Bile Spit',
        effect: 'Cone weapon (2 AP, Range 4, 2d6 Caustic). Enemies hit roll Resistance vs Attunement or gain Poison equal to dice rolled.',
        slotNote: 'Organs:1',
        dbRef: 'Natural Weapon: Bile Spit',
      },
    ],
  },
]

export function findOrganism(name: string): OrganismDef | undefined {
  return ORGANISM_DB.find(o => o.name === name)
}
