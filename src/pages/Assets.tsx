import { useState, useRef } from 'react'
import { v4 as uuid } from 'uuid'
import { useCharacterStore } from '@/store/characterStore'
import { searchItemsAll, findItemAll } from '@/store/libraryStore'
import { useToast, ToastContainer } from '@/components/Toast'
import type { Character, AssetRow, ItemKind, Placement } from '@/types/character'

interface Props { char: Character }

const BITS_COLORS = ['#7c3aed', '#2563eb', '#0891b2', '#16a34a', '#ca8a04', '#ea580c', '#dc2626']

// ── Slot definitions ──────────────────────────────────────────────────────────

type SlotDef = { key: string; label: string } | null

const EQ_BASE: SlotDef[][] = [
  [{ key: 'eq:head', label: 'Head (He)' }, { key: 'eq:shoulders', label: 'Shoulders (S)' }, { key: 'eq:torso', label: 'Torso (T)' }],
  [{ key: 'eq:hand1', label: 'Hand L (Ha)' }, { key: 'eq:back', label: 'Back (B)' }, { key: 'eq:hand2', label: 'Hand R (Ha)' }],
  [{ key: 'eq:waist', label: 'Waist (W)' }, { key: 'eq:thighs', label: 'Thighs (Th)' }, { key: 'eq:feet', label: 'Feet (F)' }],
]

const AUG_BASE: SlotDef[][] = [
  [{ key: 'aug:cortex', label: 'Cortex (C)' }, { key: 'aug:core', label: 'Core (Co)' }, { key: 'aug:nexus', label: 'Nexus (N)' }],
  [{ key: 'aug:skeletal', label: 'Skeletal (S)' }, { key: 'aug:musculature', label: 'Musculature (M)' }, { key: 'aug:dermis', label: 'Dermis (D)' }],
  [{ key: 'aug:sensory', label: 'Sensory (Se)' }, { key: 'aug:nervous', label: 'Nervous Sys. (NS)' }, { key: 'aug:organs', label: 'Organs (O)' }],
]

// Pairs of extra hand slots per More Arms tier (left, right of each row)
const EXTRA_HANDS: [SlotDef, SlotDef][] = [
  [{ key: 'eq:hand3', label: 'Hand 3 (Ha)' }, { key: 'eq:hand4', label: 'Hand 4 (Ha)' }],
  [{ key: 'eq:hand5', label: 'Hand 5 (Ha)' }, { key: 'eq:hand6', label: 'Hand 6 (Ha)' }],
  [{ key: 'eq:hand7', label: 'Hand 7 (Ha)' }, { key: 'eq:hand8', label: 'Hand 8 (Ha)' }],
]

const OVERFLOW_SLOTS: SlotDef[] = [
  { key: 'aug:overflow1', label: 'Overflow (—)' },
  { key: 'aug:overflow2', label: 'Overflow 2 (—)' },
  { key: 'aug:overflow3', label: 'Overflow 3 (—)' },
]

function buildEqRows(moreArmsCount: number): SlotDef[][] {
  if (moreArmsCount === 0) return EQ_BASE
  return EQ_BASE.map((row, i) => {
    const left  = i < moreArmsCount ? EXTRA_HANDS[i][0] : null
    const right = i < moreArmsCount ? EXTRA_HANDS[i][1] : null
    return [left, ...row, right]
  })
}

function buildAugRows(augReadyCount: number): SlotDef[][] {
  if (augReadyCount === 0) return AUG_BASE
  return AUG_BASE.map((row, i) => [...row, i < augReadyCount ? OVERFLOW_SLOTS[i] : null])
}

// ── Chip color ────────────────────────────────────────────────────────────────

function chipColor(kind: ItemKind | null, printMode: boolean): string {
  if (printMode) return 'var(--chip-gray)'
  switch (kind) {
    case 'Cybernetic': return 'var(--chip-blue)'
    case 'Genetic': case 'Feature': case 'Duality': return 'var(--chip-green)'
    case 'Obstacle': return 'var(--chip-red)'
    default: return 'var(--chip-gray)'
  }
}

// ── Occupancy helpers ─────────────────────────────────────────────────────────

function buildOccupancy(assets: AssetRow[], excludeId?: string): Record<string, number> {
  const occ: Record<string, number> = {}
  for (const a of assets) {
    if (a.id === excludeId) continue
    for (const slot of a.placements) occ[slot] = (occ[slot] ?? 0) + 1
  }
  return occ
}

function canFitSlots(slots: string[], occ: Record<string, number>): boolean {
  const needed: Record<string, number> = {}
  for (const s of slots) needed[s] = (needed[s] ?? 0) + 1
  return Object.entries(needed).every(([slot, count]) => (occ[slot] ?? 0) + count <= 3)
}

// ── Drop target resolution ────────────────────────────────────────────────────
// Given an asset being dragged to targetSlot, returns the full placements array
// it should land in, or null if the drop is invalid.
// slotAliases maps dynamic slot keys to the existing pool keys they accept items from.

function poolAccepts(pool: string[], targetSlot: string, slotAliases: Record<string, string[]>): boolean {
  if (pool.includes(targetSlot)) return true
  const aliases = slotAliases[targetSlot] ?? []
  return aliases.some(a => a === 'aug:*' ? pool.some(p => p.startsWith('aug:')) : pool.includes(a))
}

function resolveDropTarget(
  placement: Placement,
  targetSlot: string,
  occ: Record<string, number>,
  slotAliases: Record<string, string[]> = {},
): string[] | null {
  if (placement.type === 'fixed') return null // fixed items can't be moved

  if (placement.type === 'choose') {
    if (!poolAccepts(placement.pool, targetSlot, slotAliases)) return null
    if (!canFitSlots([targetSlot], occ)) return null
    if (placement.count === 1) return [targetSlot]
    // count > 1: anchor on targetSlot, fill remaining from pool (allow stacking)
    const result: string[] = [targetSlot]
    for (let pass = 0; pass < 3 && result.length < placement.count; pass++) {
      for (const s of placement.pool) {
        if (result.length >= placement.count) break
        const alreadyUsed = result.filter(r => r === s).length
        if ((occ[s] ?? 0) + alreadyUsed < 3) result.push(s)
      }
    }
    return result.length >= placement.count ? result : null
  }

  if (placement.type === 'hybrid') {
    // Only pool slots are moveable; fixed slots stay
    if (!poolAccepts(placement.pool, targetSlot, slotAliases) || placement.fixed.includes(targetSlot)) return null
    if (!canFitSlots([targetSlot], occ)) return null
    return [...placement.fixed, targetSlot]
  }

  if (placement.type === 'either') {
    // Find the option whose slots include the target slot
    for (const option of placement.options) {
      if (option.slots.includes(targetSlot)) {
        if (canFitSlots(option.slots, occ)) return option.slots
        return null // option exists but won't fit
      }
    }
    return null
  }

  return null
}

// Whether a slot is a valid drop target at all (used for visual highlighting)
function isValidDropTarget(
  placement: Placement,
  targetSlot: string,
  occ: Record<string, number>,
  slotAliases: Record<string, string[]> = {},
): boolean {
  return resolveDropTarget(placement, targetSlot, occ, slotAliases) !== null
}

// ── Auto-placement on DB select ───────────────────────────────────────────────

function computePlacements(placement: Placement, assets: AssetRow[]): string[] | null {
  const occ = buildOccupancy(assets)

  if (placement.type === 'fixed')
    return canFitSlots(placement.slots, occ) ? placement.slots : null

  if (placement.type === 'choose') {
    const result: string[] = []
    if (placement.preferred) {
      const alreadyUsed = result.filter(r => r === placement.preferred).length
      if ((occ[placement.preferred] ?? 0) + alreadyUsed < 3) result.push(placement.preferred)
    }
    // Allow stacking: each slot may appear multiple times up to (3 - occ) times
    for (let pass = 0; pass < 3 && result.length < placement.count; pass++) {
      for (const s of placement.pool) {
        if (result.length >= placement.count) break
        const alreadyUsed = result.filter(r => r === s).length
        if ((occ[s] ?? 0) + alreadyUsed < 3) result.push(s)
      }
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

// ── Drag state (lifted to page level so grids can highlight) ─────────────────

interface DragState {
  assetId: string
  placement: Placement
  occ: Record<string, number> // occupancy excluding this asset
  slotAliases: Record<string, string[]>
}

// ── Slot grid ─────────────────────────────────────────────────────────────────

function SlotGrid({
  title, rows, chipsBySlot, slotOccupancy, allAssets, printMode,
  dragState, dynamicSlots, slotAliases, onRemove, onMove, onDrop,
  onChipDragStart, onChipDragEnd,
}: {
  title: string
  rows: SlotDef[][]
  chipsBySlot: Map<string, { asset: AssetRow; subSlotIndex: number }[]>
  slotOccupancy: Record<string, number>
  allAssets: AssetRow[]
  printMode: boolean
  dragState: DragState | null
  dynamicSlots: { key: string; label: string }[]
  slotAliases: Record<string, string[]>
  onRemove: (assetId: string) => void
  onMove: (assetId: string, toSlots: string[]) => void
  onDrop: (slotKey: string) => void
  onChipDragStart: (e: React.DragEvent, asset: AssetRow) => void
  onChipDragEnd: () => void
}) {
  const colCount = rows[0]?.length ?? 3
  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 6 }}>{title}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`, gap: 4 }}>
        {rows.flat().map((slot, i) => {
          if (!slot) return <div key={`spacer-${i}`} style={{ minHeight: 72, borderRadius: 6 }} />

          const chips = chipsBySlot.get(slot.key) ?? []
          const occupied = slotOccupancy[slot.key] ?? 0
          const validDrop = dragState
            ? isValidDropTarget(dragState.placement, slot.key, dragState.occ, dragState.slotAliases)
            : false

          return (
            <SlotCell
              key={slot.key}
              slotKey={slot.key}
              label={slot.label}
              chips={chips}
              occupied={occupied}
              allAssets={allAssets}
              printMode={printMode}
              validDrop={validDrop}
              isDragging={!!dragState}
              dragState={dragState}
              dynamicSlots={dynamicSlots}
              slotAliases={slotAliases}
              onRemove={onRemove}
              onMove={onMove}
              onDrop={onDrop}
              onChipDragStart={onChipDragStart}
              onChipDragEnd={onChipDragEnd}
            />
          )
        })}
      </div>
    </div>
  )
}

function SlotCell({
  slotKey, label, chips, occupied, allAssets, printMode,
  validDrop, isDragging, dragState, dynamicSlots, slotAliases,
  onRemove, onMove, onDrop, onChipDragStart, onChipDragEnd,
}: {
  slotKey: string
  label: string
  chips: { asset: AssetRow; subSlotIndex: number }[]
  occupied: number
  allAssets: AssetRow[]
  printMode: boolean
  validDrop: boolean
  isDragging: boolean
  dragState: DragState | null
  dynamicSlots: { key: string; label: string }[]
  slotAliases: Record<string, string[]>
  onRemove: (assetId: string) => void
  onMove: (assetId: string, toSlots: string[]) => void
  onDrop: (slotKey: string) => void
  onChipDragStart: (e: React.DragEvent, asset: AssetRow) => void
  onChipDragEnd: () => void
}) {
  const [activeChip, setActiveChip] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  let borderColor = 'var(--border)'
  if (isDragging) borderColor = validDrop ? '#16a34a' : '#dc262644'
  if (dragOver && validDrop) borderColor = '#16a34a'

  return (
    <div
      style={{
        border: `0.5px solid ${borderColor}`,
        borderRadius: 6,
        padding: '4px 6px',
        minHeight: 72,
        background: dragOver && validDrop ? 'rgba(22,163,74,0.05)' : 'var(--bg-card)',
        transition: 'border-color 0.1s, background 0.1s',
      }}
      onDragOver={e => {
        if (validDrop) { e.preventDefault(); setDragOver(true) }
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => {
        e.preventDefault(); setDragOver(false)
        if (validDrop) onDrop(slotKey)
      }}
    >
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>{label}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {chips.map(({ asset }) => (
          <div key={`${asset.id}-${slotKey}`} style={{ position: 'relative' }}>
            <button
              draggable
              onDragStart={e => { onChipDragStart(e, asset); setActiveChip(null) }}
              onDragEnd={onChipDragEnd}
              onClick={() => setActiveChip(activeChip === asset.id ? null : asset.id)}
              style={{
                background: chipColor(asset.kind, printMode),
                border: 'none', borderRadius: 4,
                padding: '2px 5px', fontSize: 10,
                cursor: 'grab', width: '100%', textAlign: 'left',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}
            >
              {asset.name}
            </button>

            {activeChip === asset.id && (
              <div style={{
                position: 'absolute', top: '100%', left: 0, zIndex: 100,
                background: 'var(--bg-card)', border: '0.5px solid var(--border)',
                borderRadius: 6, padding: 4, minWidth: 160,
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
              }}>
                <MoveMenu
                  asset={asset}
                  allAssets={allAssets}
                  dynamicSlots={dynamicSlots}
                  slotAliases={slotAliases}
                  onMove={toSlots => { onMove(asset.id, toSlots); setActiveChip(null) }}
                  onRemove={() => { onRemove(asset.id); setActiveChip(null) }}
                />
              </div>
            )}
          </div>
        ))}

        {/* Empty sub-slot indicators */}
        {Array.from({ length: Math.max(0, 3 - occupied) }).map((_, i) => (
          <div key={i} style={{
            height: 18, border: '0.5px dashed var(--border)', borderRadius: 4, opacity: 0.4,
          }} />
        ))}
      </div>
    </div>
  )
}

function MoveMenu({ asset, allAssets, dynamicSlots, slotAliases, onMove, onRemove }: {
  asset: AssetRow
  allAssets: AssetRow[]
  dynamicSlots: { key: string; label: string }[]
  slotAliases: Record<string, string[]>
  onMove: (toSlots: string[]) => void
  onRemove: () => void
}) {
  const db = findItemAll(asset.name)
  const p = (!asset.installed && db?.uninstalledPlacement) ? db.uninstalledPlacement : db?.placement
  const occ = buildOccupancy(allAssets, asset.id)

  const options: { label: string; toSlots: string[]; disabled: boolean }[] = []

  function addDynamicOptions(pool: string[], makeSlots: (key: string) => string[]) {
    dynamicSlots.filter(ds => !asset.placements.includes(ds.key)).forEach(ds => {
      const aliases = slotAliases[ds.key] ?? []
      const accepted = aliases.some(a => a === 'aug:*' ? pool.some(s => s.startsWith('aug:')) : pool.includes(a))
      if (accepted) options.push({ label: `Move to ${ds.label}`, toSlots: makeSlots(ds.key), disabled: !canFitSlots([ds.key], occ) })
    })
  }

  if (p?.type === 'choose') {
    p.pool.filter(s => !asset.placements.includes(s)).forEach(s => {
      options.push({ label: `Move to ${s.replace(/^(eq|aug):/, '')}`, toSlots: [s], disabled: !canFitSlots([s], occ) })
    })
    addDynamicOptions(p.pool, key => [key])
  }
  if (p?.type === 'hybrid') {
    p.pool.filter(s => !asset.placements.includes(s)).forEach(s => {
      options.push({ label: `Move to ${s.replace(/^(eq|aug):/, '')}`, toSlots: [...p.fixed, s], disabled: !canFitSlots([s], occ) })
    })
    addDynamicOptions(p.pool, key => [...p.fixed, key])
  }
  if (p?.type === 'either') {
    p.options.forEach(opt => {
      const isCurrent = JSON.stringify([...opt.slots].sort()) === JSON.stringify([...asset.placements].sort())
      if (isCurrent) return
      options.push({ label: `Move to ${opt.label}`, toSlots: opt.slots, disabled: !canFitSlots(opt.slots, occ) })
    })
  }

  const s = (disabled: boolean): React.CSSProperties => ({
    display: 'block', width: '100%', textAlign: 'left',
    padding: '3px 8px', fontSize: 11, background: 'none', border: 'none',
    cursor: disabled ? 'default' : 'pointer', borderRadius: 4,
    color: disabled ? 'var(--text-muted)' : 'var(--text)', opacity: disabled ? 0.5 : 1,
  })

  return (
    <>
      {options.map(opt => (
        <button key={opt.label} style={s(opt.disabled)} disabled={opt.disabled}
          onClick={() => !opt.disabled && onMove(opt.toSlots)}>
          {opt.label}{opt.disabled ? ' — no space' : ''}
        </button>
      ))}
      <button style={{ ...s(false), color: 'var(--danger)' }} onClick={onRemove}>
        Remove from grid
      </button>
    </>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function AssetsPage({ char }: Props) {
  const { updateCharacter } = useCharacterStore()
  const { toasts, show: showToast } = useToast()
  const [printMode, setPrintMode] = useState(false)
  const [dragState, setDragState] = useState<DragState | null>(null)

  function upd(fn: (c: Character) => void) { updateCharacter(char.id, fn) }

  // Build chip list per slot — preserving duplicates so multi-sub-slot items render correctly
  const chipsBySlot = new Map<string, { asset: AssetRow; subSlotIndex: number }[]>()
  const slotOccupancy: Record<string, number> = {}

  for (const asset of char.assets) {
    const slotCount: Record<string, number> = {}
    for (const slot of asset.placements) {
      slotOccupancy[slot] = (slotOccupancy[slot] ?? 0) + 1
      slotCount[slot] = (slotCount[slot] ?? 0)
      if (!chipsBySlot.has(slot)) chipsBySlot.set(slot, [])
      chipsBySlot.get(slot)!.push({ asset, subSlotIndex: slotCount[slot] })
      slotCount[slot]++
    }
  }

  const storageRows = char.assets.filter(a => a.storageType)

  function handleRemove(assetId: string) {
    upd(c => {
      const a = c.assets.find(x => x.id === assetId)
      if (a) a.placements = []
    })
  }

  function handleMove(assetId: string, toSlots: string[]) {
    upd(c => {
      const a = c.assets.find(x => x.id === assetId)
      if (a) a.placements = toSlots
    })
  }

  // ── Dynamic slot computation ──────────────────────────────────────────────────

  const moreArmsCount  = Math.min(3, char.assets.filter(a => a.dbRef === 'More Arms').length)
  const augReadyCount  = Math.min(3, char.assets.filter(a => a.dbRef === 'Augment Ready').length)

  const slotAliases: Record<string, string[]> = {}
  const activeDynamicSlots: { key: string; label: string }[] = []

  for (let t = 0; t < moreArmsCount; t++) {
    const [l, r] = EXTRA_HANDS[t] as [{ key: string; label: string }, { key: string; label: string }]
    slotAliases[l.key] = ['eq:hand1', 'eq:hand2']
    slotAliases[r.key] = ['eq:hand1', 'eq:hand2']
    activeDynamicSlots.push(l, r)
  }
  for (let t = 0; t < augReadyCount; t++) {
    const s = OVERFLOW_SLOTS[t] as { key: string; label: string }
    slotAliases[s.key] = ['aug:*']
    activeDynamicSlots.push(s)
  }

  const eqRows  = buildEqRows(moreArmsCount)
  const augRows = buildAugRows(augReadyCount)

  // ── Drag handlers ─────────────────────────────────────────────────────────────

  function handleChipDragStart(e: React.DragEvent, asset: AssetRow) {
    const db = findItemAll(asset.name)
    if (!db) { e.preventDefault(); return }
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('assetId', asset.id)
    const placement = (!asset.installed && db.uninstalledPlacement) ? db.uninstalledPlacement : db.placement
    setDragState({
      assetId: asset.id,
      placement,
      occ: buildOccupancy(char.assets, asset.id),
      slotAliases,
    })
  }

  function handleChipDragEnd() { setDragState(null) }

  function handleDrop(targetSlot: string) {
    if (!dragState) return
    const toSlots = resolveDropTarget(dragState.placement, targetSlot, dragState.occ, dragState.slotAliases)
    if (toSlots) handleMove(dragState.assetId, toSlots)
    else showToast('Cannot place item there.')
    setDragState(null)
  }

  function addRow() {
    upd(c => {
      c.assets.push({ id: uuid(), name: '', effect: '', w: 0, s: 0, kind: null, placements: [], fromDb: false })
    })
  }

  function deleteRow(id: string) {
    upd(c => { c.assets = c.assets.filter(a => a.id !== id) })
  }

  function selectDbItem(assetId: string, itemName: string) {
    const db = findItemAll(itemName)
    upd(c => {
      const a = c.assets.find(x => x.id === assetId)
      if (!a) return
      if (db) {
        a.name = db.name; a.effect = db.effect; a.w = db.w; a.s = db.s
        a.kind = db.kind; a.fromDb = true; a.dbRef = db.name
        a.installed = false  // always starts uninstalled
        if (db.storageType) a.storageType = db.storageType
        if (db.capacity !== undefined) a.capacity = db.capacity
        if (db.energyCost !== undefined) a.energyCost = db.energyCost
        a.bonuses = db.bonuses ? [...db.bonuses] : undefined

        // Use uninstalled placement if available, otherwise use main placement
        const schema = db.uninstalledPlacement ?? db.placement
        const placements = computePlacements(schema, c.assets.filter(x => x.id !== assetId))
        if (placements) a.placements = placements
        else { showToast(`No available slots for ${db.name}.`); a.placements = [] }
      } else {
        a.name = itemName; a.fromDb = false; a.dbRef = undefined
      }
    })
  }

  function handleInstallToggle(assetId: string, nowInstalled: boolean) {
    upd(c => {
      const a = c.assets.find(x => x.id === assetId)
      if (!a) return
      const db = findItemAll(a.name)
      a.installed = nowInstalled

      if (db) {
        const schema = nowInstalled
          ? db.placement
          : (db.uninstalledPlacement ?? db.placement)
        const others = c.assets.filter(x => x.id !== assetId)
        const placements = computePlacements(schema, others)
        if (placements) {
          a.placements = placements
        } else {
          showToast(`No available slots to ${nowInstalled ? 'install' : 'stow'} ${db.name}.`)
          a.placements = []
        }
      }
    })
  }

  function storedSize(containerId: string) {
    return char.assets.filter(a => a.containerId === containerId).reduce((s, a) => s + a.s, 0)
  }

  const gridProps = {
    chipsBySlot, slotOccupancy, allAssets: char.assets, printMode, dragState,
    dynamicSlots: activeDynamicSlots, slotAliases,
    onRemove: handleRemove, onMove: handleMove, onDrop: handleDrop,
    onChipDragStart: handleChipDragStart, onChipDragEnd: handleChipDragEnd,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontWeight: 500 }}>Assets</h2>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
          <input type="checkbox" checked={printMode} onChange={e => setPrintMode(e.target.checked)} />
          Print mode (grayscale chips)
        </label>
      </div>

      {/* Currency */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', marginRight: 4 }}>BITS</span>
        {BITS_COLORS.map((color, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
            <input
              className="input-xs"
              type="number"
              min={0}
              value={char.vitals.bits[i] ?? 0}
              onChange={e => upd(c => {
                const arr = [...c.vitals.bits] as [number,number,number,number,number,number,number]
                arr[i] = Number(e.target.value)
                c.vitals.bits = arr
              })}
              style={{ width: 44, textAlign: 'center' }}
            />
          </div>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)' }}>Credits</span>
          <input className="input-xs" type="number" value={char.vitals.credits}
            onChange={e => upd(c => { c.vitals.credits = Number(e.target.value) })}
            style={{ width: 70, textAlign: 'center' }} />
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: 16 }}>
          <SlotGrid title="Equipment" rows={eqRows}  {...gridProps} />
          <SlotGrid title="Augments"  rows={augRows} {...gridProps} />
        </div>
      </div>

      <div className="card">
        <div className="card-title">Item list</div>
        <div style={{ display: 'flex', gap: 6, marginBottom: 4, paddingRight: 32 }}>
          <span style={{ flex: 2, minWidth: 120, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)' }}>Name</span>
          <span style={{ flex: 3, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)' }}>Effect / notes</span>
          <span style={{ width: 36, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)', textAlign: 'center' }}>W</span>
          <span style={{ width: 36, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)', textAlign: 'center' }}>S</span>
          <span style={{ flex: 1.5, fontSize: 10, fontWeight: 500, color: 'var(--text-muted)' }}>Contained in</span>
        </div>
        <div className="dyn-list">
          {char.assets.map(asset => (
            <AssetListRow
              key={asset.id}
              asset={asset}
              storageRows={storageRows}
              storedSize={storedSize}
              onNameSelect={name => selectDbItem(asset.id, name)}
              onInstallToggle={v => handleInstallToggle(asset.id, v)}
              onChange={(field, val) => upd(c => {
                const a = c.assets.find(x => x.id === asset.id)
                if (!a) return
                if (field === 'containerId') {
                  a.containerId = val || undefined
                  if (val) a.placements = []  // remove from grid when stored in a container
                } else {
                  (a as any)[field] = val
                }
              })}
              onDelete={() => deleteRow(asset.id)}
            />
          ))}
        </div>
        <button className="btn-add" onClick={addRow}>+ Add item</button>
      </div>

      <ToastContainer toasts={toasts} />
    </div>
  )
}

// ── Asset list row ────────────────────────────────────────────────────────────

function AssetListRow({ asset, storageRows, storedSize, onNameSelect, onInstallToggle, onChange, onDelete }: {
  asset: AssetRow
  storageRows: AssetRow[]
  storedSize: (id: string) => number
  onNameSelect: (name: string) => void
  onInstallToggle: (v: boolean) => void
  onChange: (field: string, val: any) => void
  onDelete: () => void
}) {
  const [query, setQuery] = useState(asset.name)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  function handleInput(val: string) {
    setQuery(val); onChange('name', val)
    const m = searchItemsAll(val)
    setSuggestions(m.map(x => x.name))
    setOpen(m.length > 0)
  }

  function pick(name: string) { setQuery(name); setOpen(false); onNameSelect(name) }

  if (query !== asset.name && document.activeElement !== inputRef.current) setQuery(asset.name)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <div className="dyn-row">
        <div style={{ flex: 2, minWidth: 120, position: 'relative' }}>
          <input ref={inputRef} style={{ width: '100%' }} value={query} placeholder="Name"
            onChange={e => handleInput(e.target.value)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onFocus={() => query && setSuggestions(searchItemsAll(query).map(m => m.name))}
          />
          {open && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, zIndex: 50,
              background: 'var(--bg-card)', border: '0.5px solid var(--border)',
              borderRadius: 6, width: '100%', maxHeight: 160, overflowY: 'auto',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}>
              {suggestions.map(s => (
                <button key={s} onMouseDown={() => pick(s)} style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '4px 8px', fontSize: 12, background: 'none',
                  border: 'none', cursor: 'pointer', color: 'var(--text)',
                }}>{s}</button>
              ))}
            </div>
          )}
        </div>

        {/* Installed toggle — Cybernetics only */}
        {asset.kind === 'Cybernetic' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11,
            color: asset.installed ? '#3b82f6' : 'var(--text-muted)', flexShrink: 0, whiteSpace: 'nowrap' }}>
            <input type="checkbox" checked={!!asset.installed}
              onChange={e => onInstallToggle(e.target.checked)} />
            Installed
          </label>
        )}

        <input style={{ flex: 3 }} placeholder="Effect / notes" value={asset.effect}
          onChange={e => onChange('effect', e.target.value)} />
        <input className="input-xs" style={{ width: 36, textAlign: 'center' }} type="number" min={0}
          value={asset.w} onChange={e => onChange('w', Number(e.target.value))} />
        <input className="input-xs" style={{ width: 36, textAlign: 'center' }} type="number" min={0}
          value={asset.s} onChange={e => onChange('s', Number(e.target.value))} />
        <select style={{ flex: 1.5 }} value={asset.containerId ?? ''}
          onChange={e => onChange('containerId', e.target.value || undefined)}>
          <option value="">— none —</option>
          {storageRows.filter(s => s.id !== asset.id).map(s => (
            <option key={s.id} value={s.id}>{s.storageType === 'bag' ? '▣ ' : ''}{s.name}</option>
          ))}
        </select>
        <button className="btn-icon" onClick={onDelete}>×</button>
      </div>

      {asset.storageType && asset.capacity !== undefined && (
        <div style={{ paddingLeft: 8, fontSize: 11, color: 'var(--text-muted)' }}>
          ▣ {storedSize(asset.id)} / {asset.capacity} Size used
          {storedSize(asset.id) > asset.capacity && (
            <span className="warn-badge" style={{ marginLeft: 6 }}>Over capacity</span>
          )}
        </div>
      )}
    </div>
  )
}
