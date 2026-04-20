import { useState, useRef } from 'react'
import { useCharacterStore, TALENT_ATTRS, TALENT_SKILLS, talentDerived, skillDerived, computeAllBonuses, computeOrganismBonuses, getBgTalentBonus, getBgSkillBonus, carryingCapacity, computeLoad, buildDerivedVitals } from '@/store/characterStore'
import { findOrganism } from '@/data/organismDb'
import type { Character, AttributeKey, TalentKey, SkillKey, Load } from '@/types/character'
import { BONUS_BORDER, BONUS_BG } from '@/types/character'

interface Props { char: Character }

const COL_ATTRS: AttributeKey[] = ['body', 'mind', 'know']
const ROW_ATTRS: AttributeKey[] = ['edge', 'speed', 'soul']

const TALENT_GRID: TalentKey[][] = [
  ['athletics', 'technique', 'sapio'],
  ['agility',   'reflex',    'cosmo'],
  ['vitality',  'anima',     'terra'],
]

const TALENT_LABELS: Record<TalentKey, string> = {
  athletics: 'Athletics', agility: 'Agility',   vitality: 'Vitality',
  technique: 'Technique', reflex: 'Reflex',     anima: 'Anima',
  sapio: 'Sapio',         cosmo: 'Cosmo',       terra: 'Terra',
}

const SKILL_LABELS: Record<SkillKey, string> = {
  instinct: 'Instinct', endurance: 'Endurance', strength: 'Strength',
  poise: 'Poise', dexterity: 'Dexterity', mobility: 'Mobility',
  resilience: 'Resilience', resistance: 'Resistance', fortitude: 'Fortitude',
  intuition: 'Intuition', analysis: 'Analysis', leadership: 'Leadership',
  reaction: 'Reaction', perception: 'Perception', accuracy: 'Accuracy',
  concentration: 'Concentration', attunement: 'Attunement', willpower: 'Willpower',
  medicine: 'Medicine', nature: 'Nature', technology: 'Technology',
  culture: 'Culture', engineer: 'Engineer', piloting: 'Piloting',
  empathy: 'Empathy', speechcraft: 'Speechcraft', navigation: 'Navigation',
}

function attrLabel(k: AttributeKey) {
  return k.charAt(0).toUpperCase() + k.slice(1)
}

function useFlash() {
  const [flashKey, setFlashKey] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function flash(key: string) {
    if (timerRef.current) clearTimeout(timerRef.current)
    setFlashKey(null)
    requestAnimationFrame(() => {
      setFlashKey(key)
      timerRef.current = setTimeout(() => setFlashKey(null), 750)
    })
  }

  function flashClass(key: string): string { return flashKey === key ? 'input-flash' : '' }
  return { flash, flashClass }
}

export default function StatGraphPage({ char }: Props) {
  const { updateCharacter } = useCharacterStore()
  const { flash, flashClass } = useFlash()

  function upd(fn: (c: Character) => void) {
    updateCharacter(char.id, fn)
  }

  const bonuses    = computeAllBonuses(char)
  const orgBonuses = computeOrganismBonuses(char)

  const cap = carryingCapacity(char)
  const load: Load = computeLoad(char.vitals.weight.cur, cap)
  const bd = buildDerivedVitals(char)
  const cyberDrain = char.assets.filter(a => a.kind === 'Cybernetic' && a.installed).reduce((s, a) => s + (a.energyCost ?? 0), 0)
  const loadColor: Record<Load, string> = { Light: '#16a34a', Medium: '#d97706', Heavy: '#dc2626' }
  void cyberDrain

  // Point-buy pools
  const hasDarwinning = (char.organismFeatures ?? []).includes('Darwinning')
  const attrSpent   = Object.values(char.stats.attributes).reduce((a, v) => a + v, 0) - 6  // subtract 6 mandatory minimums
  const talentSpent = Object.values(char.stats.talents).reduce((a, v) => a + v.base, 0)
  const skillSpent  = Object.values(char.stats.skills).reduce((a, v) => a + v.base, 0)
  const skillBudget = char.build.age === 'Young' ? 230 : char.build.age === 'Elder' ? 280 : 250
  const attrTotal   = 60  + (hasDarwinning ? 5 : 0)
  const talentTotal = 125 + (hasDarwinning ? 5 : 0)
  const skillTotal  = skillBudget + (hasDarwinning ? 5 : 0)
  const attrLeft    = attrTotal   - attrSpent
  const talentLeft  = talentTotal - talentSpent
  const skillLeft   = skillTotal  - skillSpent

  return (
    <div>
      <h2 style={{ fontWeight: 500, marginBottom: 16 }}>Stat Graph</h2>

      {/* Point-buy summary */}
      <div className="card" style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <PoolDisplay label="Attributes" left={attrLeft} total={attrTotal} />
        <PoolDisplay label="Talents"    left={talentLeft} total={talentTotal} />
        <PoolDisplay label="Skills"     left={skillLeft} total={skillTotal} />
      </div>

      {/* Grid */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', tableLayout: 'fixed', width: '100%' }}>
          <colgroup>
            <col style={{ width: 90 }} />
            <col /><col /><col />
          </colgroup>
          <thead>
            <tr>
              <th style={{ padding: '6px 4px', textAlign: 'right' }}> </th>
              {COL_ATTRS.map(col => {
                const ob = orgBonuses[`attribute:${col}`]?.total ?? 0
                const src = orgBonuses[`attribute:${col}`]?.sources[0]
                return (
                  <th key={col} style={{ padding: '6px 8px', textAlign: 'center' }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4 }}>
                      {attrLabel(col)}
                    </div>
                    <input
                      style={{ width: 60, textAlign: 'left' }}
                      type="number"
                      min={ob + 1} max={20}
                      title={ob > 0 ? `${src}: +${ob}` : undefined}
                      className={flashClass(`attr:${col}`)}
                      value={Math.min(20, char.stats.attributes[col] + ob)}
                      onChange={e => {
                        const v = Number(e.target.value)
                        if (v < ob + 1) { flash(`attr:${col}`); return }
                        upd(c => { c.stats.attributes[col] = Math.min(20 - ob, v - ob) })
                      }}
                    />
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {TALENT_GRID.map((row, ri) => {
              const rowAttr = ROW_ATTRS[ri]
              return (
                <tr key={rowAttr}>
                  <td style={{ verticalAlign: 'top', paddingTop: 14, textAlign: 'right', paddingRight: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 4 }}>
                      {attrLabel(rowAttr)}
                    </div>
                    {(() => {
                      const ob = orgBonuses[`attribute:${rowAttr}`]?.total ?? 0
                      const src = orgBonuses[`attribute:${rowAttr}`]?.sources[0]
                      return (
                        <input
                          style={{ width: 60, textAlign: 'left' }}
                          type="number"
                          min={ob + 1} max={20}
                          title={ob > 0 ? `${src}: +${ob}` : undefined}
                          className={flashClass(`attr:${rowAttr}`)}
                          value={Math.min(20, char.stats.attributes[rowAttr] + ob)}
                          onChange={e => {
                            const v = Number(e.target.value)
                            if (v < ob + 1) { flash(`attr:${rowAttr}`); return }
                            upd(c => { c.stats.attributes[rowAttr] = Math.min(20 - ob, v - ob) })
                          }}
                        />
                      )
                    })()}
                  </td>
                  {row.map(talent => (
                    <TalentCell
                      key={talent}
                      char={char}
                      talent={talent}
                      bonuses={bonuses}
                      upd={upd}
                      flash={flash}
                      flashClass={flashClass}
                    />
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Core Stats */}
      <div className="card">
        <div className="card-title">Core Stats</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <SBoxRow>
            <SBox label="Vigor">
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <input className="input-xs" type="number" value={char.vitals.vigor.cur}
                  onChange={e => upd(c => { c.vitals.vigor.cur = Number(e.target.value) })} />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/</span>
                <SReadout value={char.vitals.vigor.max} />
              </div>
            </SBox>
            <SBox label="Energy">
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <input className="input-xs" type="number" value={char.vitals.energy.cur}
                  onChange={e => upd(c => { c.vitals.energy.cur = Number(e.target.value) })} />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/</span>
                <SReadout value={char.vitals.energy.max} />
              </div>
            </SBox>
            <SBox label="Morale">
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <input className="input-xs" type="number" value={char.vitals.morale.cur}
                  onChange={e => upd(c => { c.vitals.morale.cur = Number(e.target.value) })} />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/100</span>
              </div>
            </SBox>
          </SBoxRow>
          <SBoxRow>
            <SBox label="Barrier">
              <input className="input-xs" type="number" value={char.vitals.barrier}
                onChange={e => upd(c => { c.vitals.barrier = Number(e.target.value) })} />
            </SBox>
            <SBox label="Shields">
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <input className="input-xs" type="number" value={char.vitals.shields.cur}
                  onChange={e => upd(c => { c.vitals.shields.cur = Number(e.target.value) })} />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/</span>
                <input className="input-xs" type="number" value={char.vitals.shields.max}
                  onChange={e => upd(c => { c.vitals.shields.max = Number(e.target.value) })} />
              </div>
            </SBox>
            <SBox label="Armor">
              <input className="input-xs" type="number" value={char.vitals.armor}
                onChange={e => upd(c => { c.vitals.armor = Number(e.target.value) })} />
            </SBox>
          </SBoxRow>
          <SBoxRow>
            <SBox label="Weight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <SReadout value={char.vitals.weight.cur} />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/</span>
                <SReadout value={cap} />
              </div>
            </SBox>
            <SBox label="Size">
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <SReadout value={char.vitals.size.cur} />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/</span>
                <SReadout value={char.vitals.size.max} />
              </div>
            </SBox>
            <SBox label="Load">
              <SReadout value={load} style={{ color: loadColor[load], fontWeight: 500, borderColor: loadColor[load] }} />
            </SBox>
          </SBoxRow>
          <SBoxRow>
            <SBox label="Tempo">
              <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <SReadout value={char.vitals.tempo[0]} />
                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>/</span>
                <SReadout value={char.vitals.tempo[1]} />
              </div>
            </SBox>
            <SBox label="AP">
              <input className="input-xs" type="number" value={char.vitals.ap}
                onChange={e => upd(c => { c.vitals.ap = Number(e.target.value) })} />
            </SBox>
            <SBox label="Move">
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <input className="input-xs" type="number" min={1} value={char.vitals.move}
                  onChange={e => upd(c => { c.vitals.move = Math.max(1, Number(e.target.value)) })} />
                {bd.moveBonus > 0 && (
                  <span style={{ fontSize: 10, color: '#16a34a', fontWeight: 500 }}>+{bd.moveBonus}</span>
                )}
              </div>
            </SBox>
          </SBoxRow>
        </div>
      </div>
    </div>
  )
}

function SBox({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
      background: 'var(--bg-card)', border: '0.5px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '10px 8px',
    }}>
      <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textAlign: 'center' }}>{label}</span>
      {children}
    </div>
  )
}
function SBoxRow({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', gap: 8 }}>{children}</div>
}
function SReadout({ value, style }: { value: string | number; style?: React.CSSProperties }) {
  return <span className="readout" style={{ minWidth: 50, textAlign: 'center', ...style }}>{value}</span>
}

function PoolDisplay({ label, left, total }: { label: string; left: number; total: number }) {
  const over = left < 0
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label} <span style={{ opacity: 0.6 }}>/{total}</span></span>
      <span className={over ? 'warn-badge' : 'readout'}>
        {over ? `Over by ${-left}` : `${left} left`}
      </span>
    </div>
  )
}

function bonusStyle(info: import('@/store/characterStore').BonusInfo | undefined): React.CSSProperties {
  if (!info || info.total === 0) return {}
  for (const kind of info.kinds) {
    const border = BONUS_BORDER[kind]
    const bg = BONUS_BG[kind]
    if (border || bg) return {
      borderColor: border,
      borderWidth: '1.5px',
      background: bg,
    }
  }
  return {}
}

function TalentCell({ char, talent, bonuses, upd, flash, flashClass }: {
  char: Character
  talent: TalentKey
  bonuses: Record<string, import('@/store/characterStore').BonusInfo>
  upd: (fn: (c: Character) => void) => void
  flash: (key: string) => void
  flashClass: (key: string) => string
}) {
  const org = findOrganism(char.player.organism)
  const orgTalentBonus = org?.talents[talent] ?? 0
  const bgTalBonus     = getBgTalentBonus(char, talent)
  const totalTalBonus  = orgTalentBonus + bgTalBonus
  const tDerived = talentDerived(char, talent)
  const skills = TALENT_SKILLS[talent]
  const talentBonus = bonuses[`talent:${talent}`]
  const tTotal = tDerived + (talentBonus?.total ?? 0)

  const talentTitle = [
    orgTalentBonus > 0 ? `${org!.name}: +${orgTalentBonus}` : '',
    bgTalBonus     > 0 ? `Background: +${bgTalBonus}` : '',
  ].filter(Boolean).join(', ') || 'Base points spent'

  return (
    <td style={{
      verticalAlign: 'top',
      border: '0.5px solid var(--border)',
      borderRadius: 8,
      padding: '8px',
      background: 'var(--bg-card)',
      minWidth: 0,
      overflow: 'hidden',
    }}>
      {/* Talent header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, flexWrap: 'nowrap', overflow: 'hidden' }}>
        <span style={{ fontSize: 12, fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {TALENT_LABELS[talent]}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
          <input
            style={{ width: 60, textAlign: 'left', padding: '2px 4px' }}
            type="number"
            min={totalTalBonus} max={20}
            title={talentTitle}
            className={flashClass(`talent:${talent}`)}
            value={Math.min(20, char.stats.talents[talent].base + totalTalBonus)}
            onChange={e => {
              const v = Number(e.target.value)
              if (v < totalTalBonus) { flash(`talent:${talent}`); return }
              upd(c => { c.stats.talents[talent].base = Math.min(20 - totalTalBonus, v - totalTalBonus) })
            }}
          />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>|</span>
          <span className="readout" title={talentBonus?.sources.join(', ')} style={{ fontSize: 12, minWidth: 60, ...bonusStyle(talentBonus) }}>{tTotal}</span>
        </div>
      </div>

      {/* Skills */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {skills.map(skill => {
          const bgSklBonus = getBgSkillBonus(char, skill)
          const sDerived = skillDerived(char, skill)
          const skillBonus = bonuses[`skill:${skill}`]
          const sTotal = sDerived + (skillBonus?.total ?? 0)
          return (
            <div key={skill} style={{
              display: 'flex', alignItems: 'center', gap: 4,
              flexWrap: 'nowrap', overflow: 'hidden',
            }}>
              <input
                type="checkbox"
                title="Failed — mark for level-up tracking"
                checked={char.stats.skills[skill].failed}
                onChange={e => upd(c => { c.stats.skills[skill].failed = e.target.checked })}
                style={{ flexShrink: 0 }}
              />
              <span style={{
                fontSize: 11, flex: 1,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {SKILL_LABELS[skill]}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
                <input
                  style={{ width: 60, textAlign: 'left', padding: '2px 4px' }}
                  type="number"
                  min={bgSklBonus} max={20}
                  title={bgSklBonus > 0 ? `Background: +${bgSklBonus}` : undefined}
                  className={flashClass(`skill:${skill}`)}
                  value={Math.min(20, char.stats.skills[skill].base + bgSklBonus)}
                  onChange={e => {
                    const v = Number(e.target.value)
                    if (v < bgSklBonus) { flash(`skill:${skill}`); return }
                    upd(c => { c.stats.skills[skill].base = Math.min(20 - bgSklBonus, v - bgSklBonus) })
                  }}
                />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>|</span>
                <span className="readout" title={skillBonus?.sources.join(', ')} style={{ fontSize: 12, minWidth: 60, ...bonusStyle(skillBonus) }}>{sTotal}</span>
              </div>
            </div>
          )
        })}
      </div>
    </td>
  )
}
