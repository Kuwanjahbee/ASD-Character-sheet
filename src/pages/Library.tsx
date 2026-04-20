import { useState } from 'react'
import { useLibraryStore, getAllItems } from '@/store/libraryStore'
import { ITEM_DB } from '@/data/itemDb'
import { ORGANISM_DB } from '@/data/organismDb'
import type { DbItem, ItemKind, StorageType, Placement, ItemBonus } from '@/types/character'

// ── Slot catalogue ────────────────────────────────────────────────────────────

const EQ_SLOTS = [
  'eq:hand1','eq:hand2','eq:head','eq:shoulders',
  'eq:torso','eq:back','eq:waist','eq:thighs','eq:feet',
]
const AUG_SLOTS = [
  'aug:cortex','aug:core','aug:nexus',
  'aug:skeletal','aug:musculature','aug:dermis',
  'aug:sensory','aug:nervous','aug:organs',
]
const ALL_SLOTS = [...EQ_SLOTS, ...AUG_SLOTS]

const KINDS: ItemKind[] = ['Item','Equipment','Storage','Cybernetic','Genetic','Feature','Duality','Obstacle']
const STORAGE_TYPES: StorageType[] = ['bag','sheath','holster','strap']
const BONUS_TARGETS = ['attribute','talent','skill'] as const

// ── Blank form state ──────────────────────────────────────────────────────────

interface FormState {
  name: string
  kind: ItemKind
  effect: string
  w: string
  s: string
  energyCost: string
  storageType: StorageType | ''
  capacity: string
  placementType: 'fixed' | 'choose' | 'either'
  fixedSlots: string[]
  choosePool: string[]
  chooseCount: string
  eitherOptions: { label: string; slots: string[] }[]
  // Cybernetic uninstalled (carried) placement
  uninstalledPool: string[]
  uninstalledCount: string
  bonuses: { target: string; key: string; value: string }[]
}

function blank(): FormState {
  return {
    name: '', kind: 'Item', effect: '',
    w: '0', s: '0', energyCost: '', storageType: '', capacity: '',
    placementType: 'fixed', fixedSlots: [], choosePool: [], chooseCount: '1',
    eitherOptions: [{ label: 'Option 1', slots: [] }],
    uninstalledPool: [...EQ_SLOTS], uninstalledCount: '1',
    bonuses: [],
  }
}

function itemToForm(item: DbItem): FormState {
  const p = item.placement
  let placementType: FormState['placementType'] = 'fixed'
  let fixedSlots: string[] = []
  let choosePool: string[] = []
  let chooseCount = '1'
  let eitherOptions: FormState['eitherOptions'] = [{ label: 'Option 1', slots: [] }]

  if (p.type === 'fixed') { placementType = 'fixed'; fixedSlots = p.slots }
  else if (p.type === 'choose') { placementType = 'choose'; choosePool = p.pool; chooseCount = String(p.count) }
  else if (p.type === 'either') { placementType = 'either'; eitherOptions = p.options.map(o => ({ label: o.label, slots: o.slots })) }

  const up = item.uninstalledPlacement
  const uninstalledPool = (up?.type === 'choose' ? up.pool : undefined) ?? [...EQ_SLOTS]
  const uninstalledCount = up?.type === 'choose' ? String(up.count) : '1'

  return {
    name: item.name, kind: item.kind, effect: item.effect,
    w: String(item.w), s: String(item.s),
    energyCost: item.energyCost != null ? String(item.energyCost) : '',
    storageType: item.storageType ?? '',
    capacity: item.capacity != null ? String(item.capacity) : '',
    placementType, fixedSlots, choosePool, chooseCount, eitherOptions,
    uninstalledPool, uninstalledCount,
    bonuses: (item.bonuses ?? []).map(b => ({ target: b.target, key: b.key, value: String(b.value) })),
  }
}

function formToItem(f: FormState): DbItem | null {
  if (!f.name.trim()) return null

  let placement: Placement
  if (f.placementType === 'fixed') {
    placement = { type: 'fixed', slots: f.fixedSlots }
  } else if (f.placementType === 'choose') {
    placement = { type: 'choose', pool: f.choosePool, count: Math.max(1, Number(f.chooseCount)) }
  } else {
    placement = { type: 'either', options: f.eitherOptions.filter(o => o.slots.length > 0) }
  }

  const bonuses: ItemBonus[] = f.bonuses
    .filter(b => b.key.trim() && b.value.trim())
    .map(b => ({ target: b.target as ItemBonus['target'], key: b.key.trim(), value: Number(b.value) }))

  const uninstalledPlacement: Placement | undefined = f.kind === 'Cybernetic'
    ? { type: 'choose', pool: f.uninstalledPool.length ? f.uninstalledPool : [...EQ_SLOTS], count: Math.max(1, Number(f.uninstalledCount)) }
    : undefined

  return {
    name: f.name.trim(),
    kind: f.kind,
    effect: f.effect,
    w: Number(f.w) || 0,
    s: Number(f.s) || 0,
    placement,
    ...(uninstalledPlacement ? { uninstalledPlacement } : {}),
    ...(f.energyCost !== '' ? { energyCost: Number(f.energyCost) } : {}),
    ...(f.storageType ? { storageType: f.storageType as StorageType } : {}),
    ...(f.capacity !== '' ? { capacity: Number(f.capacity) } : {}),
    ...(bonuses.length ? { bonuses } : {}),
  }
}

// ── Slot toggle grid ──────────────────────────────────────────────────────────

function SlotGrid({ selected, onChange }: { selected: string[]; onChange: (s: string[]) => void }) {
  function toggle(slot: string) {
    onChange(selected.includes(slot) ? selected.filter(s => s !== slot) : [...selected, slot])
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {[['EQ', EQ_SLOTS], ['AUG', AUG_SLOTS]].map(([label, slots]) => (
        <div key={label as string}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>{label as string}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {(slots as string[]).map(slot => {
              const active = selected.includes(slot)
              const short = slot.replace('eq:', '').replace('aug:', '')
              return (
                <button key={slot} onClick={() => toggle(slot)} style={{
                  padding: '2px 7px', borderRadius: 4, fontSize: 11, cursor: 'pointer',
                  background: active ? 'var(--accent)' : 'var(--bg-card)',
                  color: active ? '#fff' : 'var(--text-muted)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                }}>
                  {short}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Item form ─────────────────────────────────────────────────────────────────

function ItemForm({ initial, onSave, onCancel, editingName }: {
  initial: FormState
  onSave: (item: DbItem, originalName?: string) => void
  onCancel: () => void
  editingName?: string
}) {
  const [f, setF] = useState<FormState>(initial)
  function upd(patch: Partial<FormState>) { setF(prev => ({ ...prev, ...patch })) }

  function save() {
    const item = formToItem(f)
    if (!item) { alert('Name is required.'); return }
    onSave(item, editingName)
  }

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="card-title">{editingName ? `Edit — ${editingName}` : 'New Item'}</div>

      {/* Row 1: name + kind */}
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 2 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Name</label>
          <input style={{ width: '100%', marginTop: 2 }} value={f.name} onChange={e => upd({ name: e.target.value })} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Kind</label>
          <select style={{ width: '100%', marginTop: 2 }} value={f.kind} onChange={e => upd({ kind: e.target.value as ItemKind })}>
            {KINDS.map(k => <option key={k}>{k}</option>)}
          </select>
        </div>
      </div>

      {/* Effect */}
      <div>
        <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Effect</label>
        <textarea style={{ width: '100%', marginTop: 2, minHeight: 52, resize: 'vertical' }}
          value={f.effect} onChange={e => upd({ effect: e.target.value })} />
      </div>

      {/* Row 2: W / S / Energy / Storage */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Weight</label>
          <input style={{ width: 60, marginTop: 2 }} type="number" min={0} value={f.w} onChange={e => upd({ w: e.target.value })} />
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Size</label>
          <input style={{ width: 60, marginTop: 2 }} type="number" min={0} value={f.s} onChange={e => upd({ s: e.target.value })} />
        </div>
        {f.kind === 'Cybernetic' && (
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Energy Cost</label>
            <input style={{ width: 60, marginTop: 2 }} type="number" min={0} value={f.energyCost} onChange={e => upd({ energyCost: e.target.value })} />
          </div>
        )}
        {(f.kind === 'Storage' || f.storageType) && (
          <>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Storage Type</label>
              <select style={{ marginTop: 2 }} value={f.storageType} onChange={e => upd({ storageType: e.target.value as StorageType | '' })}>
                <option value="">—</option>
                {STORAGE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Capacity</label>
              <input style={{ width: 60, marginTop: 2 }} type="number" min={0} value={f.capacity} onChange={e => upd({ capacity: e.target.value })} />
            </div>
          </>
        )}
        {f.kind === 'Storage' && !f.storageType && (
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Storage Type</label>
            <select style={{ marginTop: 2 }} value={f.storageType} onChange={e => upd({ storageType: e.target.value as StorageType | '' })}>
              <option value="">—</option>
              {STORAGE_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Cybernetic: uninstalled (carried) placement */}
      {f.kind === 'Cybernetic' && (
        <div style={{ border: '0.5px solid var(--border)', borderRadius: 6, padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)' }}>Uninstalled (Carried) Placement</div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Count (slots occupied when carried) </label>
            <input style={{ width: 48, marginLeft: 4 }} type="number" min={1} value={f.uninstalledCount}
              onChange={e => upd({ uninstalledCount: e.target.value })} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Equipment slots it can go in when uninstalled</div>
          <SlotGrid selected={f.uninstalledPool} onChange={uninstalledPool => upd({ uninstalledPool })} />
        </div>
      )}

      {/* Placement */}
      <div>
        <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Placement Type</label>
        <select style={{ marginTop: 2, marginLeft: 8 }} value={f.placementType}
          onChange={e => upd({ placementType: e.target.value as FormState['placementType'] })}>
          <option value="fixed">Fixed (always these slots)</option>
          <option value="choose">Choose (pick N from pool)</option>
          <option value="either">Either (pick one option set)</option>
        </select>
      </div>

      {f.placementType === 'fixed' && (
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Slots</div>
          <SlotGrid selected={f.fixedSlots} onChange={fixedSlots => upd({ fixedSlots })} />
        </div>
      )}

      {f.placementType === 'choose' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Count </label>
            <input style={{ width: 48, marginLeft: 4 }} type="number" min={1} value={f.chooseCount}
              onChange={e => upd({ chooseCount: e.target.value })} />
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Pool (choose from these)</div>
          <SlotGrid selected={f.choosePool} onChange={choosePool => upd({ choosePool })} />
        </div>
      )}

      {f.placementType === 'either' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {f.eitherOptions.map((opt, i) => (
            <div key={i} style={{ border: '0.5px solid var(--border)', borderRadius: 6, padding: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>Label</label>
                <input style={{ flex: 1 }} value={opt.label} onChange={e => {
                  const opts = [...f.eitherOptions]
                  opts[i] = { ...opts[i], label: e.target.value }
                  upd({ eitherOptions: opts })
                }} />
                <button style={{ fontSize: 12, cursor: 'pointer' }} onClick={() =>
                  upd({ eitherOptions: f.eitherOptions.filter((_, j) => j !== i) })
                }>×</button>
              </div>
              <SlotGrid selected={opt.slots} onChange={slots => {
                const opts = [...f.eitherOptions]
                opts[i] = { ...opts[i], slots }
                upd({ eitherOptions: opts })
              }} />
            </div>
          ))}
          <button className="btn-add" onClick={() =>
            upd({ eitherOptions: [...f.eitherOptions, { label: `Option ${f.eitherOptions.length + 1}`, slots: [] }] })
          }>+ Add Option</button>
        </div>
      )}

      {/* Bonuses */}
      <div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Stat Bonuses</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {f.bonuses.map((b, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <select value={b.target} onChange={e => {
                const bs = [...f.bonuses]; bs[i] = { ...bs[i], target: e.target.value }; upd({ bonuses: bs })
              }}>
                {BONUS_TARGETS.map(t => <option key={t}>{t}</option>)}
              </select>
              <input placeholder="key (e.g. culture)" style={{ flex: 1 }} value={b.key} onChange={e => {
                const bs = [...f.bonuses]; bs[i] = { ...bs[i], key: e.target.value }; upd({ bonuses: bs })
              }} />
              <input placeholder="+value" style={{ width: 64 }} type="number" value={b.value} onChange={e => {
                const bs = [...f.bonuses]; bs[i] = { ...bs[i], value: e.target.value }; upd({ bonuses: bs })
              }} />
              <button onClick={() => upd({ bonuses: f.bonuses.filter((_, j) => j !== i) })}>×</button>
            </div>
          ))}
        </div>
        <button className="btn-add" style={{ marginTop: 4 }}
          onClick={() => upd({ bonuses: [...f.bonuses, { target: 'skill', key: '', value: '' }] })}>
          + Add Bonus
        </button>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button className="btn-add" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>Save Item</button>
      </div>
    </div>
  )
}

// ── Item row ──────────────────────────────────────────────────────────────────

function ItemRow({ item, isCustom, onEdit, onDelete }: {
  item: DbItem; isCustom: boolean
  onEdit?: () => void; onDelete?: () => void
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '5px 8px', borderRadius: 4,
      background: isCustom ? 'var(--bg-card)' : 'transparent',
      opacity: isCustom ? 1 : 0.6,
    }}>
      <span style={{ fontSize: 12, flex: 1, fontWeight: 500 }}>{item.name}</span>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 80 }}>{item.kind}</span>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', flex: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {item.effect}
      </span>
      {isCustom && (
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          <button className="btn-icon" title="Edit" onClick={onEdit}>✏</button>
          <button className="btn-icon" title="Delete" onClick={onDelete}>×</button>
        </div>
      )}
    </div>
  )
}

// ── Library page ──────────────────────────────────────────────────────────────

type LibTab = 'items' | 'organisms'

export default function LibraryPage() {
  const { customItems, saveItem, deleteItem } = useLibraryStore()
  const [libTab, setLibTab] = useState<LibTab>('items')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<{ item?: DbItem; isNew: boolean } | null>(null)

  const q = search.toLowerCase()
  const allItems = getAllItems()
  const filtered = q ? allItems.filter(i =>
    i.name.toLowerCase().includes(q) || i.kind.toLowerCase().includes(q) || i.effect.toLowerCase().includes(q)
  ) : allItems

  const hardcodedFiltered = filtered.filter(i => ITEM_DB.some(d => d.name === i.name))
  const customFiltered    = filtered.filter(i => customItems.some(d => d.name === i.name))

  function startEdit(item: DbItem) { setEditing({ item, isNew: false }) }
  function startNew()              { setEditing({ isNew: true }) }
  function cancelEdit()            { setEditing(null) }

  function handleSave(item: DbItem, originalName?: string) {
    saveItem(item, originalName)
    setEditing(null)
  }

  function handleDelete(name: string) {
    if (confirm(`Delete custom item "${name}"?`)) deleteItem(name)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h2 style={{ fontWeight: 500 }}>Library</h2>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 8 }}>
        {(['items', 'organisms'] as LibTab[]).map(t => (
          <button key={t} onClick={() => setLibTab(t)} style={{
            padding: '4px 14px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
            background: libTab === t ? 'var(--accent)' : 'var(--bg-card)',
            color: libTab === t ? '#fff' : 'var(--text)',
            border: `1px solid ${libTab === t ? 'var(--accent)' : 'var(--border)'}`,
          }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* ── Items tab ── */}
      {libTab === 'items' && (
        <>
          {editing ? (
            <ItemForm
              initial={editing.item ? itemToForm(editing.item) : blank()}
              editingName={editing.isNew ? undefined : editing.item?.name}
              onSave={handleSave}
              onCancel={cancelEdit}
            />
          ) : (
            <>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input placeholder="Search items…" style={{ flex: 1 }}
                  value={search} onChange={e => setSearch(e.target.value)} />
                <button className="btn btn-primary" onClick={startNew}>+ Add Custom Item</button>
              </div>

              {/* Custom items */}
              {customFiltered.length > 0 && (
                <div className="card">
                  <div className="card-title">Custom ({customFiltered.length})</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {customFiltered.map(item => (
                      <ItemRow key={item.name} item={item} isCustom
                        onEdit={() => startEdit(item)}
                        onDelete={() => handleDelete(item.name)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Built-in items */}
              <div className="card">
                <div className="card-title">Built-in ({hardcodedFiltered.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {hardcodedFiltered.map(item => (
                    <ItemRow key={item.name} item={item} isCustom={false} />
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* ── Organisms tab ── */}
      {libTab === 'organisms' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ORGANISM_DB.map(org => (
            <div key={org.name} className="card">
              <div className="card-title">{org.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                <strong>Attributes:</strong>{' '}
                {Object.entries(org.attributes).map(([k, v]) => `${k} +${v}`).join(', ')}
                {' · '}
                <strong>Talents:</strong>{' '}
                {Object.entries(org.talents).map(([k, v]) => `${k} +${v}`).join(', ')}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                <strong>Traits:</strong> {org.traitChoices.join(' / ')}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {org.featureChoices.map(f => (
                  <span key={f.name} style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 4,
                    background: 'var(--bg-card)', border: '0.5px solid var(--border)',
                  }} title={f.effect}>{f.name}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
