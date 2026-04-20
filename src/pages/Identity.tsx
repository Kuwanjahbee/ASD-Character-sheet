import { useState } from 'react'
import { v4 as uuid } from 'uuid'
import { useCharacterStore, computePlacements } from '@/store/characterStore'
import { findOrganism } from '@/data/organismDb'
import { BACKGROUND_DB, findBackground } from '@/data/backgroundDb'
import { findItemAll } from '@/store/libraryStore'
import type { Character, Age, Size, Stature } from '@/types/character'

interface Props { char: Character }

const ORGANISMS = [
  'Terran','Insectoid','Hoppi','Avesian','Golgan','Simiiforme','T.A.G.I','Eldur','Voidling',
]

const AGE_TIPS: Record<string, string> = {
  Young: 'Vigor ×3 | Energy +30 | AP +1 (age) | AP Regen +2 (age) | 230 Skill pts',
  Prime: 'Vigor ×4 | Energy ±0  | AP +2 (age) | AP Regen +1 (age) | 250 Skill pts',
  Elder: 'Vigor ×2 | Energy −20 | AP +3 (age) | AP Regen +0 (age) | 280 Skill pts',
}
const SIZE_TIPS: Record<string, string> = {
  Small:   'Vigor −30  | Size max 30 | Carry base 5  | AP Regen +1 (size)',
  Average: 'Vigor ±0   | Size max 40 | Carry base 10',
  Large:   'Vigor +100 | Size max 60 | Carry base 15 | +1 Move',
}
const STATURE_TIPS: Record<string, string> = {
  Sleek:  '+0 AP (stature) | AP Regen +3 | Carry = base + ½ Str',
  Toned:  '+1 AP (stature) | AP Regen +2 | Carry = base + Str',
  Robust: '+2 AP (stature) | AP Regen +1 | Carry = base + Str + End',
}

function BuildPicker<T extends string>({
  value, options, tips, onChange,
}: { value: T | undefined; options: T[]; tips: Record<string, string>; onChange: (v: T | undefined) => void }) {
  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
      {options.map(opt => {
        const active = value === opt
        return (
          <button
            key={opt}
            title={tips[opt]}
            onClick={() => onChange(active ? undefined : opt)}
            style={{
              padding: '3px 8px', borderRadius: 4, fontSize: 11, cursor: 'pointer',
              background: active ? '#3b82f6' : 'var(--bg-card)',
              color: active ? '#fff' : 'var(--text)',
              border: `1px solid ${active ? '#3b82f6' : 'var(--border)'}`,
            }}
          >{opt}</button>
        )
      })}
    </div>
  )
}

function Box({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{
      flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
      background: 'var(--bg-card)', border: '0.5px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '10px 8px',
    }}>
      <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textAlign: 'center' }}>
        {label}
      </span>
      {children}
    </div>
  )
}

function BoxRow({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>{children}</div>
}

export default function IdentityPage({ char }: Props) {
  const { updateCharacter } = useCharacterStore()
  function upd(fn: (c: Character) => void) { updateCharacter(char.id, fn) }

  const [creationCollapsed, setCreationCollapsed] = useState(false)
  const [orgCollapsed, setOrgCollapsed] = useState(false)
  const [bgCollapsed, setBgCollapsed] = useState<[boolean, boolean]>([false, false])

  const orgDef = findOrganism(char.player.organism)
  const selectedFeatures = char.organismFeatures ?? []
  const selectedCount = selectedFeatures.length
  const orgComplete = !!char.traitChoice && !!orgDef && selectedCount >= orgDef.maxFeatures
  const orgBodyVisible = !orgCollapsed || !orgComplete

  function changeOrganism(newOrg: string) {
    upd(c => {
      c.assets = c.assets.filter(a => a.source !== 'organism')
      c.features = c.features.filter(f => f.source !== 'organism')
      c.traitChoice = undefined
      c.organismFeatures = []
      c.player.organism = newOrg
    })
  }

  function selectFeature(featureName: string) {
    upd(c => {
      const org = findOrganism(c.player.organism)
      if (!org) return
      if ((c.organismFeatures ?? []).length >= org.maxFeatures) return
      c.organismFeatures = [...(c.organismFeatures ?? []), featureName]
      const featDef = org.featureChoices.find(f => f.name === featureName)
      if (!featDef) return
      if (featDef.dbRef) {
        const dbItem = findItemAll(featDef.dbRef)
        if (dbItem) {
          const placements = computePlacements(dbItem.placement, c.assets) ?? []
          c.assets.push({
            id: uuid(), name: dbItem.name, effect: dbItem.effect,
            w: dbItem.w, s: dbItem.s, kind: dbItem.kind,
            storageType: dbItem.storageType, capacity: dbItem.capacity,
            energyCost: dbItem.energyCost, bonuses: dbItem.bonuses,
            placements, fromDb: true, dbRef: dbItem.name, source: 'organism',
          })
        }
      } else {
        c.features.push({ name: featDef.name, effect: featDef.effect, source: 'organism' })
      }
    })
  }

  function deselectFeature(featureName: string) {
    upd(c => {
      const org = findOrganism(c.player.organism)
      if (!org) return
      const idx = (c.organismFeatures ?? []).indexOf(featureName)
      if (idx < 0) return
      c.organismFeatures = [
        ...(c.organismFeatures ?? []).slice(0, idx),
        ...(c.organismFeatures ?? []).slice(idx + 1),
      ]
      const featDef = org.featureChoices.find(f => f.name === featureName)
      if (!featDef) return
      if (featDef.dbRef) {
        const ai = c.assets.findIndex(a => a.source === 'organism' && a.dbRef === featDef.dbRef)
        if (ai >= 0) c.assets.splice(ai, 1)
      } else {
        const fi = c.features.findIndex(f => f.name === featDef.name && f.source === 'organism')
        if (fi >= 0) c.features.splice(fi, 1)
      }
    })
  }

  function selectBackground(slot: 0 | 1, bgName: string) {
    upd(c => {
      const oldName = c.backgrounds[slot]
      if (oldName) {
        c.assets = c.assets.filter(a => a.source !== `background:${oldName}`)
        c.features = c.features.filter(f => f.source !== `background:${oldName}`)
      }
      c.backgrounds[slot] = bgName
      if (!bgName) return
      const bg = findBackground(bgName)
      if (!bg) return
      for (const feat of bg.features) {
        if (feat.dbRef) {
          const dbItem = findItemAll(feat.dbRef)
          if (dbItem) {
            c.assets.push({
              id: uuid(), name: dbItem.name, effect: dbItem.effect,
              w: dbItem.w, s: dbItem.s, kind: dbItem.kind,
              storageType: dbItem.storageType, capacity: dbItem.capacity,
              energyCost: dbItem.energyCost, bonuses: dbItem.bonuses,
              placements: computePlacements(dbItem.placement, c.assets) ?? [],
              fromDb: true, dbRef: dbItem.name, source: `background:${bgName}`,
            })
          }
        } else {
          c.features.push({ name: feat.name, effect: feat.effect, source: `background:${bgName}` })
        }
      }
    })
  }

  const creationSummary = [
    char.player.characterName || '(unnamed)',
    char.player.organism || null,
    [char.build.age, char.build.size, char.build.stature].filter(Boolean).join(' / ') || null,
  ].filter(Boolean).join(' · ')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ fontWeight: 500 }}>Identity</h2>

      {/* ── Character Creation (collapsible) ─────────────────────────────── */}
      <div className="card">
        <div
          className="card-title"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', userSelect: 'none' }}
          onClick={() => setCreationCollapsed(v => !v)}
        >
          <span>Character Creation{creationCollapsed ? ` — ${creationSummary}` : ''}</span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{creationCollapsed ? '▶' : '▼'}</span>
        </div>

        {!creationCollapsed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Identity fields */}
            <BoxRow>
              <Box label="Player name">
                <input style={{ width: '100%' }} value={char.player.name}
                  onChange={e => upd(c => { c.player.name = e.target.value })} />
              </Box>
              <Box label="Character name">
                <input style={{ width: '100%' }} value={char.player.characterName}
                  onChange={e => upd(c => { c.player.characterName = e.target.value })} />
              </Box>
              <Box label="Organism">
                <select style={{ width: '100%' }} value={char.player.organism}
                  onChange={e => changeOrganism(e.target.value)}>
                  <option value="">— select —</option>
                  {ORGANISMS.map(o => <option key={o}>{o}</option>)}
                </select>
              </Box>
            </BoxRow>

            {/* Build */}
            <BoxRow>
              <Box label="Age">
                <BuildPicker
                  value={char.build.age}
                  options={['Young','Prime','Elder'] as Age[]}
                  tips={AGE_TIPS}
                  onChange={v => upd(c => { c.build.age = v })}
                />
              </Box>
              <Box label="Size">
                <BuildPicker
                  value={char.build.size}
                  options={['Small','Average','Large'] as Size[]}
                  tips={SIZE_TIPS}
                  onChange={v => upd(c => { c.build.size = v })}
                />
              </Box>
              <Box label="Stature">
                <BuildPicker
                  value={char.build.stature}
                  options={['Sleek','Toned','Robust'] as Stature[]}
                  tips={STATURE_TIPS}
                  onChange={v => upd(c => { c.build.stature = v })}
                />
              </Box>
            </BoxRow>

            {/* Organism detail */}
            {orgDef && (
              <div style={{ border: '0.5px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: orgBodyVisible ? 10 : 0 }}>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>Organism — {orgDef.name}</span>
                  {orgComplete && (
                    <button
                      onClick={() => setOrgCollapsed(v => !v)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1, padding: '0 2px' }}
                    >
                      {orgCollapsed ? '▶' : '▼'}
                    </button>
                  )}
                </div>

                {orgBodyVisible && <>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>
                    <span style={{ marginRight: 8 }}>
                      <strong>Attributes:</strong>{' '}
                      {Object.entries(orgDef.attributes).map(([k, v]) => `${k} +${v}`).join(', ')}
                    </span>
                    <span>
                      <strong>Talents:</strong>{' '}
                      {Object.entries(orgDef.talents).map(([k, v]) => `${k} +${v}`).join(', ')}
                    </span>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Trait — choose 1</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {orgDef.traitChoices.map(t => {
                        const active = char.traitChoice === t
                        return (
                          <button key={t}
                            onClick={() => upd(c => { c.traitChoice = t; c.traits[0] = t })}
                            style={{
                              padding: '4px 12px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
                              background: active ? '#3b82f6' : 'var(--bg-card)',
                              color: active ? '#fff' : 'var(--text)',
                              border: `1px solid ${active ? '#3b82f6' : 'var(--border)'}`,
                            }}
                          >{t}</button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>
                      Features — {selectedCount} / {orgDef.maxFeatures} chosen
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {orgDef.featureChoices.map(feat => {
                        const count = selectedFeatures.filter(n => n === feat.name).length
                        const maxInst = feat.maxInstances ?? 1
                        const isMulti = maxInst > 1
                        const canAdd = selectedCount < orgDef.maxFeatures
                        return (
                          <div key={feat.name} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                            {isMulti ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, paddingTop: 1 }}>
                                <button disabled={count === 0} onClick={() => deselectFeature(feat.name)}
                                  style={{ width: 22, height: 22, cursor: count === 0 ? 'default' : 'pointer', opacity: count === 0 ? 0.4 : 1 }}>−</button>
                                <span style={{ fontSize: 13, minWidth: 18, textAlign: 'center' }}>{count}</span>
                                <button disabled={count >= maxInst || !canAdd} onClick={() => selectFeature(feat.name)}
                                  style={{ width: 22, height: 22, cursor: (count >= maxInst || !canAdd) ? 'default' : 'pointer', opacity: (count >= maxInst || !canAdd) ? 0.4 : 1 }}>+</button>
                              </div>
                            ) : (
                              <input type="checkbox" checked={count > 0} disabled={count === 0 && !canAdd}
                                onChange={e => e.target.checked ? selectFeature(feat.name) : deselectFeature(feat.name)}
                                style={{ marginTop: 3, flexShrink: 0 }} />
                            )}
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 500 }}>{feat.name}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{feat.effect}</div>
                              {feat.slotNote && (
                                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontStyle: 'italic' }}>Slot: {feat.slotNote}</div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </>}
              </div>
            )}

          </div>
        )}
      </div>

      {/* ── Traits & Backgrounds ─────────────────────────────────────────── */}
      <div className="card">
        <div className="card-title">Traits &amp; Backgrounds</div>

        {/* Traits row */}
        <BoxRow>
          {([0,1,2] as const).map(i => (
            <Box key={i} label={`Trait ${i + 1}`}>
              <input style={{ width: '100%' }} value={char.traits[i]}
                onChange={e => upd(c => { c.traits[i] = e.target.value })} />
            </Box>
          ))}
        </BoxRow>

        {/* Backgrounds */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
          {([0, 1] as const).map(slot => {
            const selectedName = char.backgrounds[slot] ?? ''
            const bgDef = selectedName ? findBackground(selectedName) : undefined
            const collapsed = bgCollapsed[slot]
            const otherBg = char.backgrounds[slot === 0 ? 1 : 0] ?? ''
            const animaAlreadyTaken = BACKGROUND_DB.find(b => b.name === otherBg)?.category === 'anima'

            return (
              <div key={slot} style={{ border: '0.5px solid var(--border)', borderRadius: 'var(--radius)', padding: '10px 12px' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 500 }}>
                    Background {slot + 1}{bgDef ? ` — ${bgDef.name}` : ''}
                  </span>
                  {bgDef && (
                    <button
                      onClick={() => setBgCollapsed(v => { const n = [...v] as [boolean,boolean]; n[slot] = !n[slot]; return n })}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1, padding: '0 2px' }}
                    >
                      {collapsed ? '▶' : '▼'}
                    </button>
                  )}
                </div>

                {/* Selector */}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: bgDef ? 8 : 0 }}>
                  <select style={{ flex: 1 }} value={selectedName} onChange={e => selectBackground(slot, e.target.value)}>
                    <option value="">— none —</option>
                    {(['general', 'anima', 'faction'] as const).map(cat => {
                      const opts = BACKGROUND_DB.filter(b =>
                        b.category === cat && (cat !== 'anima' || !animaAlreadyTaken || b.name === selectedName)
                      )
                      if (!opts.length) return null
                      return (
                        <optgroup key={cat} label={cat.charAt(0).toUpperCase() + cat.slice(1)}>
                          {opts.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                        </optgroup>
                      )
                    })}
                  </select>
                  {selectedName && (
                    <button className="btn-icon" onClick={() => selectBackground(slot, '')} title="Remove">×</button>
                  )}
                </div>

                {/* Direction — always visible */}
                {bgDef && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: collapsed ? 0 : 8, fontStyle: 'italic' }}>
                    <strong style={{ fontStyle: 'normal' }}>Direction:</strong> {bgDef.direction}
                  </div>
                )}

                {/* Detail panel */}
                {bgDef && !collapsed && (
                  <>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>
                      <strong>Bonuses:</strong>{' '}
                      {[
                        ...Object.entries(bgDef.talentBonuses ?? {}).map(([k, v]) => `${k} +${v}`),
                        ...Object.entries(bgDef.skillBonuses  ?? {}).map(([k, v]) => `${k} +${v}`),
                      ].join(', ')}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>Features (auto-granted)</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {bgDef.features.map(feat => (
                        <div key={feat.name}>
                          <span style={{ fontSize: 12, fontWeight: 500 }}>{feat.name}</span>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}> — {feat.effect}</span>
                          {feat.slotNote && (
                            <span style={{ fontSize: 10, color: 'var(--text-muted)', fontStyle: 'italic' }}> [{feat.slotNote}]</span>
                          )}
                        </div>
                      ))}
                    </div>
                    {bgDef.equipment?.length && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                        <strong>Equipment:</strong> {bgDef.equipment.join(', ')}
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Features ─────────────────────────────────────────────────────── */}
      <div className="card">
        <div className="card-title">Features</div>
        <div className="dyn-list">
          {char.features.map((f, i) => (
            <div key={i} className="dyn-row">
              <input className="input-md" placeholder="Name" value={f.name}
                onChange={e => upd(c => { c.features[i].name = e.target.value })} />
              <input className="input-lg" placeholder="Effect" value={f.effect}
                onChange={e => upd(c => { c.features[i].effect = e.target.value })} />
              <button className="btn-icon" onClick={() => upd(c => { c.features.splice(i, 1) })}>×</button>
            </div>
          ))}
        </div>
        <button className="btn-add" onClick={() => upd(c => { c.features.push({ name: '', effect: '' }) })}>
          + Add feature
        </button>
      </div>
    </div>
  )
}
