import { useState } from 'react'
import { v4 as uuid } from 'uuid'
import { useCharacterStore } from '@/store/characterStore'
import type { Character, Card, CardType, Slab } from '@/types/character'

interface Props { char: Character }

// ── Card type colours ─────────────────────────────────────────────────────────

const CARD_TYPES: CardType[] = ['Basic', 'Offensive', 'Support', 'Template', 'Geneprint', 'Magus']

const TYPE_COLOR: Record<CardType, string> = {
  Basic:     '#3b82f6',
  Offensive: '#dc2626',
  Support:   '#16a34a',
  Template:  '#9ca3af',
  Geneprint: '#8b5cf6',
  Magus:     '#f59e0b',
}

// ── Program database (name → type + per-level effects) ───────────────────────

interface ProgramEntry { type: CardType; effects: [string, string, string] }

const PROGRAM_DB: Record<string, ProgramEntry> = {
  // ── Basic ──────────────────────────────────────────────────────────────────
  'Forward': { type: 'Basic', effects: [
    'Next chained program range +5.',
    'All programs range +5 while channeled.',
    'Program range +15.',
  ]},
  'Spread': { type: 'Basic', effects: [
    'Program spreads to 1 adjacent target.',
    'Program spreads to 3 additional targets.',
    'Program hits all targets in a 7 hex.',
  ]},
  'Loop': { type: 'Basic', effects: [
    'Repeat the previous program once at half effectiveness, rounded up.',
    'Repeat the previous program once.',
    'Repeat the two previous programs twice.',
  ]},
  'Seize': { type: 'Basic', effects: [
    'Program attempts to take control of a connection with a minor penalty until end of round.',
    'Program seizes control until it is regained.',
    '',
  ]},
  'Operate': { type: 'Basic', effects: [
    'Take control of a targeted device, spending 1 AP either immediately or at end of your program.',
    '',
    '',
  ]},
  'Sever': { type: 'Basic', effects: [
    'Cuts the connection of a device off from all others.',
    '',
    '',
  ]},
  'Extend': { type: 'Basic', effects: [
    'Extend the duration of the following program\'s round-based effects by 1.',
    'While channeled, extend the duration of the following program\'s round-based effects by 1.',
    'Extend the duration of the following program\'s round-based effects by 3.',
  ]},
  'Torrent': { type: 'Basic', effects: [
    'Copy and use a target Program Card at half effectiveness. Eject Self.',
    'Copy and use a target Program Card from any Dataslab in range. Eject Self.',
    '',
  ]},
  'Swap': { type: 'Basic', effects: [
    'Swap this card with another program card from any dataslab in range. Eject Self.',
    '',
    '',
  ]},
  'Ping': { type: 'Basic', effects: [
    'Reveal the number of devices in range.',
    'Reveal device and what type or category of device.',
    'Reveals device, relative location, and occasionally hidden devices.',
  ]},
  'Spoof': { type: 'Basic', effects: [
    'Mimic the identity of another user or device on the network.',
    '',
    '',
  ]},
  'Trace': { type: 'Basic', effects: [
    'Tracks the location of a known user or device on the network.',
    '',
    '',
  ]},
  'Sniff': { type: 'Basic', effects: [
    'Monitor signal traffic in range or on a network.',
    '',
    '',
  ]},
  'Eject': { type: 'Basic', effects: [
    'Eject 1 card in target channel. Eject Self.',
    'Eject all cards in a channel. Eject Self.',
    'Eject all cards in a dataslab. Eject Self.',
  ]},
  // ── Offensive ──────────────────────────────────────────────────────────────
  'Combust': { type: 'Offensive', effects: [
    '1d4 Elemental damage, +1 Burning.',
    '1d6 Elemental damage, +3 Burning.',
    'Gains Lv2 effect; while channeled, slab damage that lowers target\'s Vigor inflicts +1 Burning.',
  ]},
  'Spark': { type: 'Offensive', effects: [
    '1d10 Pulse damage.',
    '2d8 Pulse damage.',
    '5d6 Pulse damage. Eject Self.',
  ]},
  'Frost': { type: 'Offensive', effects: [
    '1d6 Elemental damage, +1 Freezing.',
    '1d4 Elemental damage, +4 Freezing.',
    '+8 Freezing. Eject Self.',
  ]},
  'Shield Breaker': { type: 'Offensive', effects: [
    'Deal 10 True Damage to a shield.',
    'Deal 30 True Damage to a shield.',
    'Deal 100 True Shield Damage. Eject Self.',
  ]},
  'Armor Decay': { type: 'Offensive', effects: [
    'Target armor takes 1 additional Weaken stack on all Impact or Volatile damage dealt until end of round.',
    'Target armor takes 2 additional Weaken stacks on all Impact and Volatile damage dealt until end of next round.',
    'Target armor drops 5 until end of their next turn. Eject Self.',
  ]},
  'Rot': { type: 'Offensive', effects: [
    '1d12 Caustic damage.',
    '1d10 Caustic damage, +5 Poison. Eject Self.',
    '+10 Poison. Eject Self.',
  ]},
  'Bomb': { type: 'Offensive', effects: [
    'Consume 1 channeled card to deal 1d4 Elemental, 1d4 Crush, 1d4 Kinetic.',
    'Consume 2 channeled cards to deal 1d10 Elemental, 1d10 Crush, 1d10 Kinetic.',
    'Consume all channeled cards; deal xd20 Elemental, Crush, and Kinetic for each card consumed.',
  ]},
  // ── Support ────────────────────────────────────────────────────────────────
  'Panic': { type: 'Support', effects: [
    'Inflict Fear on target entity or entities in location. Enemies get a bonus die to defending.',
    'Inflict Fear on target entities in location. If afflicted, enemies have a penalty against removing this status.',
    '',
  ]},
  'Disable': { type: 'Support', effects: [
    'Inflict Overload on target object or augment until end of round.',
    'Inflict Overload on 3 objects or augments until end of round.',
    'Inflict Overload on 1 augment or object when you deal Electromagnetic damage.',
  ]},
  'Jam': { type: 'Support', effects: [
    'Jam a ranged weapon until end of round.',
    'Jam a ranged weapon for 2 rounds. Enemies have a penalty to removing this status.',
    'Jams all ranged weapons on the target for 3 rounds. Eject Self.',
  ]},
  'Create Shield': { type: 'Support', effects: [
    'Create a shield at the program destination with 50 HP lasting 3 rounds.',
    'Double shield health (100 HP).',
    'Double round duration (6 rounds).',
  ]},
  'Charge Shield': { type: 'Support', effects: [
    'Shield regains 1d20 HP.',
    'Target shield recovers 2d12 HP.',
    'Gain a 10 HP shield while channeled. Target shield recovers 3d10 HP. Eject Self.',
  ]},
  'Health Protocol': { type: 'Support', effects: [
    'Target recovers 1d4 Vigor.',
    'Target recovers 3d6 Vigor.',
    'Target recovers 4d12 Vigor.',
  ]},
  'Velocity': { type: 'Support', effects: [
    'Target gains +5 Accuracy until end of round.',
    'Target gains +1d10 Accuracy and +1d4 to ranged damage until end of round.',
    '',
  ]},
}

const KNOWN_PROGRAMS = Object.entries(PROGRAM_DB).map(([name, e]) => ({ name, type: e.type }))

function programEffect(name: string, lvl: number): string {
  return PROGRAM_DB[name]?.effects[Math.max(0, lvl - 1)] ?? ''
}

// ── Slab layout templates ─────────────────────────────────────────────────────
// cells[] = indices in a 4×4 grid (row*4+col), displayed as:
//   0  1  2  3
//   4  5  6  7
//   8  9 10 11
//  12 13 14 15

const SLAB_TEMPLATES = [
  { label: '— Custom —',               cells: [] as number[], chain: '',  charge: '' },
  { label: 'Sidekick (1 slot)',         cells: [0],            chain: '1', charge: '1' },
  { label: 'Standard (2 slots, A↔B)',  cells: [0, 1],         chain: '2', charge: '1' },
  { label: 'Linear (3 slots, A-B-C)',  cells: [0, 1, 2],      chain: '2', charge: '2' },
  { label: 'Triangle (3 slots, A-B-C-A)', cells: [0, 1, 4],   chain: '2', charge: '2' },
  { label: 'Two×Two (4 slots)',        cells: [0, 1, 4, 5],   chain: '2', charge: '2' },
]

function makeLayout(cells: number[]): boolean[] {
  const l = Array(16).fill(false) as boolean[]
  cells.forEach(i => { l[i] = true })
  return l
}

function activeCells(layout: boolean[]): number[] {
  return layout.flatMap((v, i) => v ? [i] : [])
}

function newSlab(): Slab {
  return {
    id: uuid(), name: '', slotCount: 1,
    layout: makeLayout([0]),
    chain: '1', charge: '1', notes: '',
    loadedCards: [],
  }
}

function newCard(): Card {
  return { id: uuid(), name: '', lvl: 1, notes: '' }
}

// ── Slot grid ─────────────────────────────────────────────────────────────────

const MENU_BTN: React.CSSProperties = {
  display: 'block', width: '100%', textAlign: 'left',
  padding: '4px 8px', fontSize: 11, background: 'none',
  border: 'none', cursor: 'pointer', color: 'var(--text)', borderRadius: 4,
}

function SlotGrid({ slab, cards, onLoadCard, onUnloadCard, onToggleCell }: {
  slab: Slab
  cards: Card[]
  onLoadCard: (cellIdx: number, cardId: string) => void
  onUnloadCard: (cellIdx: number) => void
  onToggleCell: (cellIdx: number) => void
}) {
  const [selecting, setSelecting] = useState<number | null>(null)

  const loadedMap  = new Map(slab.loadedCards.map(lc => [lc.slotIndex, lc.cardId]))
  const loadedIds  = new Set(slab.loadedCards.map(lc => lc.cardId))
  const available  = cards.filter(c => !loadedIds.has(c.id))

  return (
    <div
      style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 60px)', gap: 5 }}
      onClick={e => { if (e.target === e.currentTarget) setSelecting(null) }}
    >
      {Array.from({ length: 16 }, (_, i) => {
        const active = slab.layout[i] ?? false
        const cardId = loadedMap.get(i)
        const card   = cardId ? cards.find(c => c.id === cardId) : undefined
        const tc     = card?.type

        // Inactive cell — click to activate
        if (!active) {
          return (
            <div
              key={i}
              title="Click to activate slot"
              onClick={() => onToggleCell(i)}
              style={{
                width: 60, height: 60, borderRadius: 6, cursor: 'pointer',
                background: 'var(--bg)', border: '0.5px dashed var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: 0.25, fontSize: 20, color: 'var(--text-muted)',
              }}
            >+</div>
          )
        }

        // Active cell
        const isOpen = selecting === i
        return (
          <div key={i} style={{ position: 'relative' }}>
            <div
              onClick={() => setSelecting(isOpen ? null : i)}
              style={{
                width: 60, height: 60, borderRadius: 6, cursor: 'pointer',
                background: tc ? `${TYPE_COLOR[tc]}22` : 'var(--bg-card)',
                border: `1.5px solid ${tc ? TYPE_COLOR[tc] : 'var(--accent)'}`,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                padding: 4, gap: 1,
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
              }}
            >
              {card ? (
                <>
                  <span style={{
                    fontSize: 9, fontWeight: 600, textAlign: 'center', lineHeight: 1.2,
                    overflow: 'hidden', maxHeight: 30, wordBreak: 'break-word',
                  }}>{card.name || '—'}</span>
                  <span style={{ fontSize: 9, color: tc ? TYPE_COLOR[tc] : 'var(--accent)', fontWeight: 500 }}>
                    Lv{card.lvl}
                  </span>
                </>
              ) : (
                <span style={{ fontSize: 18, color: 'var(--text-muted)', opacity: 0.4 }}>·</span>
              )}
            </div>

            {/* Deactivate button (only on empty active slots) */}
            {!card && (
              <button
                title="Deactivate slot"
                onClick={e => { e.stopPropagation(); setSelecting(null); onToggleCell(i) }}
                style={{
                  position: 'absolute', top: -6, right: -6,
                  background: 'var(--bg-card)', border: '0.5px solid var(--border)',
                  borderRadius: '50%', width: 15, height: 15, fontSize: 9, lineHeight: '14px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--text-muted)', padding: 0,
                }}
              >×</button>
            )}

            {/* Card picker popover */}
            {isOpen && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, zIndex: 200, marginTop: 4,
                background: 'var(--bg-card)', border: '0.5px solid var(--border)',
                borderRadius: 6, padding: 4, minWidth: 160, maxHeight: 220, overflowY: 'auto',
                boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
              }}>
                {card && (
                  <button style={{ ...MENU_BTN, color: 'var(--danger)' }}
                    onClick={() => { onUnloadCard(i); setSelecting(null) }}>
                    ✕ Unload card
                  </button>
                )}
                {available.length === 0 && !card && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', padding: '4px 8px' }}>
                    No cards in inventory
                  </div>
                )}
                {available.map(c => (
                  <button key={c.id} style={MENU_BTN}
                    onClick={() => { onLoadCard(i, c.id); setSelecting(null) }}>
                    <span style={{
                      display: 'inline-block', width: 7, height: 7, borderRadius: '50%',
                      background: c.type ? TYPE_COLOR[c.type] : 'var(--text-muted)',
                      marginRight: 5, verticalAlign: 'middle',
                    }} />
                    {c.name || '(unnamed)'}{c.lvl ? ` Lv${c.lvl}` : ''}
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function DatabslabsPage({ char }: Props) {
  const { updateCharacter } = useCharacterStore()
  function upd(fn: (c: Character) => void) { updateCharacter(char.id, fn) }

  // ── Slab actions ────────────────────────────────────────────────────────────

  function addSlab() { upd(c => { c.slabs.push(newSlab()) }) }
  function deleteSlab(id: string) {
    upd(c => { c.slabs = c.slabs.filter(s => s.id !== id) })
  }
  function updateSlab(id: string, fn: (s: Slab) => void) {
    upd(c => { const s = c.slabs.find(x => x.id === id); if (s) fn(s) })
  }
  function applyTemplate(slabId: string, tIdx: number) {
    const t = SLAB_TEMPLATES[tIdx]
    if (!t || t.cells.length === 0) return
    updateSlab(slabId, s => {
      s.layout   = makeLayout(t.cells)
      s.slotCount = t.cells.length
      s.chain    = t.chain
      s.charge   = t.charge
      s.loadedCards = s.loadedCards.filter(lc => s.layout[lc.slotIndex])
    })
  }
  function loadCard(slabId: string, cellIdx: number, cardId: string) {
    updateSlab(slabId, s => {
      s.loadedCards = s.loadedCards.filter(lc => lc.slotIndex !== cellIdx)
      s.loadedCards.push({ cardId, slotIndex: cellIdx, notes: '' })
    })
  }
  function unloadCard(slabId: string, cellIdx: number) {
    updateSlab(slabId, s => {
      s.loadedCards = s.loadedCards.filter(lc => lc.slotIndex !== cellIdx)
    })
  }
  function toggleCell(slabId: string, cellIdx: number) {
    updateSlab(slabId, s => {
      const layout = [...s.layout] as boolean[]
      layout[cellIdx] = !layout[cellIdx]
      s.layout    = layout
      s.slotCount = layout.filter(Boolean).length
      if (!layout[cellIdx])
        s.loadedCards = s.loadedCards.filter(lc => lc.slotIndex !== cellIdx)
    })
  }

  // ── Card actions ────────────────────────────────────────────────────────────

  function addCard() { upd(c => { c.cards.push(newCard()) }) }
  function deleteCard(id: string) {
    upd(c => {
      c.cards = c.cards.filter(x => x.id !== id)
      c.slabs.forEach(s => { s.loadedCards = s.loadedCards.filter(lc => lc.cardId !== id) })
    })
  }
  function updateCard(id: string, fn: (card: Card) => void) {
    upd(c => { const card = c.cards.find(x => x.id === id); if (card) fn(card) })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontWeight: 500 }}>Dataslabs</h2>
        <button className="btn btn-primary" onClick={addSlab}>+ Add Slab</button>
      </div>

      {/* ── Slabs ── */}
      {char.slabs.length === 0 && (
        <div className="card" style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: 32 }}>
          No dataslabs — add one above.
        </div>
      )}

      {char.slabs.map(slab => {
        const active = activeCells(slab.layout)
        return (
          <div key={slab.id} className="card">
            {/* Slab header row */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
              <input
                style={{ flex: 2, minWidth: 140, fontWeight: 500 }}
                placeholder="Slab name"
                value={slab.name}
                onChange={e => updateSlab(slab.id, s => { s.name = e.target.value })}
              />
              <select
                style={{ fontSize: 11 }}
                value=""
                onChange={e => { if (e.target.value !== '') applyTemplate(slab.id, Number(e.target.value)) }}
              >
                <option value="">Apply template…</option>
                {SLAB_TEMPLATES.map((t, i) => <option key={i} value={i}>{t.label}</option>)}
              </select>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Chain</span>
                <input className="input-xs" style={{ width: 36 }} value={slab.chain}
                  onChange={e => updateSlab(slab.id, s => { s.chain = e.target.value })} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Charge</span>
                <input className="input-xs" style={{ width: 36 }} value={slab.charge}
                  onChange={e => updateSlab(slab.id, s => { s.charge = e.target.value })} />
              </div>
              <input
                style={{ flex: 3, minWidth: 100 }}
                placeholder="Notes"
                value={slab.notes}
                onChange={e => updateSlab(slab.id, s => { s.notes = e.target.value })}
              />
              <button className="btn-icon" title="Delete slab" onClick={() => deleteSlab(slab.id)}>×</button>
            </div>

            {/* Stat summary */}
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>
              {active.length} slot{active.length !== 1 ? 's' : ''} · Chain {slab.chain || '—'} · Charge {slab.charge || '—'}
              <span style={{ marginLeft: 10, opacity: 0.55 }}>
                Click inactive cells to activate · click active cells to load cards
              </span>
            </div>

            {/* Slot grid */}
            <SlotGrid
              slab={slab}
              cards={char.cards}
              onLoadCard={(cell, cardId) => loadCard(slab.id, cell, cardId)}
              onUnloadCard={cell => unloadCard(slab.id, cell)}
              onToggleCell={cell => toggleCell(slab.id, cell)}
            />
          </div>
        )
      })}

      {/* ── Card Inventory ── */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div className="card-title" style={{ marginBottom: 0 }}>Card Inventory</div>
          <button className="btn btn-primary" style={{ fontSize: 12, padding: '3px 10px' }} onClick={addCard}>
            + Add Card
          </button>
        </div>

        {char.cards.length === 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: 12, padding: '4px 0' }}>No cards yet.</div>
        )}

        {char.cards.length > 0 && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 4, paddingRight: 32 }}>
            <span style={{ width: 10 }} />
            <span style={{ flex: 2, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)' }}>Name</span>
            <span style={{ width: 100, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)' }}>Type</span>
            <span style={{ width: 42, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)', textAlign: 'center' }}>Lvl</span>
            <span style={{ flex: 1, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)' }}>Loaded In</span>
            <span style={{ flex: 2, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)' }}>Effect / Notes</span>
          </div>
        )}

        <div className="dyn-list">
          {char.cards.map(card => {
            const loadedIn = char.slabs.find(s => s.loadedCards.some(lc => lc.cardId === card.id))
            return (
              <div key={card.id} className="dyn-row" style={{ alignItems: 'center' }}>
                {/* Type dot */}
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: card.type ? TYPE_COLOR[card.type] : 'var(--text-muted)',
                }} />

                {/* Name with datalist autocomplete */}
                <input
                  style={{ flex: 2 }}
                  list="program-names"
                  placeholder="Program name"
                  value={card.name}
                  onChange={e => {
                    const name = e.target.value
                    const entry = PROGRAM_DB[name]
                    updateCard(card.id, c => {
                      c.name = name
                      if (entry) {
                        c.type  = entry.type
                        c.notes = programEffect(name, c.lvl)
                      }
                    })
                  }}
                />

                <select
                  style={{ width: 100 }}
                  value={card.type ?? ''}
                  onChange={e => updateCard(card.id, c => { c.type = e.target.value as CardType || undefined })}
                >
                  <option value="">— type —</option>
                  {CARD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>

                <input
                  className="input-xs"
                  type="number" min={1} max={3}
                  style={{ width: 42, textAlign: 'center' }}
                  value={card.lvl}
                  onChange={e => {
                    const lvl = Math.max(1, Math.min(3, Number(e.target.value)))
                    updateCard(card.id, c => {
                      c.lvl = lvl
                      const effect = programEffect(c.name, lvl)
                      if (effect) c.notes = effect
                    })
                  }}
                />

                <span style={{ flex: 1, fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {loadedIn ? (loadedIn.name || '(unnamed slab)') : '—'}
                </span>

                <input
                  style={{ flex: 2 }}
                  placeholder="Effect / notes"
                  value={card.notes}
                  onChange={e => updateCard(card.id, c => { c.notes = e.target.value })}
                />

                <button className="btn-icon" onClick={() => deleteCard(card.id)}>×</button>
              </div>
            )
          })}
        </div>

        <datalist id="program-names">
          {KNOWN_PROGRAMS.map(p => <option key={p.name} value={p.name} />)}
        </datalist>
      </div>
    </div>
  )
}
