import type { SkillKey, TalentKey } from '@/types/character'

export type BackgroundCategory = 'general' | 'anima' | 'faction'

export interface BgFeatureDef {
  name: string
  effect: string
  slotNote?: string
  dbRef?: string
}

export interface BackgroundDef {
  name: string
  category: BackgroundCategory
  direction: string
  talentBonuses?: Partial<Record<TalentKey, number>>
  skillBonuses?: Partial<Record<SkillKey, number>>
  features: BgFeatureDef[]
  equipment?: string[]
}

export const BACKGROUND_DB: BackgroundDef[] = [
  {
    name: 'Ace',
    category: 'general',
    direction: 'Recover a used Trait when you perform a risky aerial maneuver to save someone else.',
    talentBonuses: { cosmo: 10 },
    skillBonuses: { navigation: 10, reaction: 10 },
    features: [
      {
        name: 'Aerial Ace',
        effect: 'While piloting a vessel, spend 5 Morale and pass a Piloting roll to treat 1 of your vessel stats as a grade higher or lower for the remainder of the round or for a roll in a scene.',
      },
      {
        name: 'At Least She Flies',
        effect: 'You have access to a Ship of 1, 2, or 3 cubits. This ship gains a single specialized room.',
      },
    ],
  },
]

export function findBackground(name: string): BackgroundDef | undefined {
  return BACKGROUND_DB.find(b => b.name === name)
}
