import { create } from 'zustand'
import type { DbItem } from '@/types/character'
import { ITEM_DB } from '@/data/itemDb'

const STORAGE_KEY = 'asd-library-items'

function loadCustom(): DbItem[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') } catch { return [] }
}

function persist(items: DbItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

// Sync accessor — safe to call from characterStore (non-React context)
let _custom: DbItem[] = loadCustom()

export function getAllItems(): DbItem[] {
  return [...ITEM_DB, ..._custom]
}

export function findItemAll(name: string): DbItem | undefined {
  return getAllItems().find(i => i.name.toLowerCase() === name.toLowerCase())
}

export function searchItemsAll(query: string): DbItem[] {
  if (!query.trim()) return []
  const q = query.toLowerCase()
  return getAllItems().filter(item => item.name.toLowerCase().includes(q))
}

// ── Store ─────────────────────────────────────────────────────────────────────

interface LibraryStore {
  customItems: DbItem[]
  saveItem: (item: DbItem, originalName?: string) => void
  deleteItem: (name: string) => void
}

export const useLibraryStore = create<LibraryStore>((set, get) => ({
  customItems: _custom,

  saveItem: (item, originalName) => {
    let updated: DbItem[]
    if (originalName) {
      updated = get().customItems.map(i => i.name === originalName ? item : i)
    } else {
      updated = [...get().customItems.filter(i => i.name !== item.name), item]
    }
    _custom = updated
    persist(updated)
    set({ customItems: updated })
  },

  deleteItem: (name) => {
    const updated = get().customItems.filter(i => i.name !== name)
    _custom = updated
    persist(updated)
    set({ customItems: updated })
  },
}))
