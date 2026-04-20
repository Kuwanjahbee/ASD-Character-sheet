import { useEffect, useRef, useState } from 'react'
import { useCharacterStore, useActiveCharacter } from '@/store/characterStore'
import IdentityPage from '@/pages/Identity'
import StatGraphPage from '@/pages/StatGraph'
import AssetsPage from '@/pages/Assets'
import DatabslabsPage from '@/pages/Dataslabs'
import MagePage from '@/pages/Mage'
import CombatPage from '@/pages/Combat'
import LibraryPage from '@/pages/Library'

type Tab = 'identity' | 'stats' | 'assets' | 'dataslabs' | 'mage' | 'combat' | 'library'

const TABS: { key: Tab; label: string }[] = [
  { key: 'identity',  label: '1. Identity' },
  { key: 'stats',     label: '2. Stat Graph' },
  { key: 'assets',    label: '3. Assets' },
  { key: 'dataslabs', label: '4. Dataslabs' },
  { key: 'mage',      label: '5. Mage' },
  { key: 'combat',    label: '6. Combat' },
  { key: 'library',   label: '⚙ Library' },
]

export default function App() {
  const { characters, activeId, loadAll, createCharacter, duplicateCharacter, deleteCharacter, importCharacter, setActive } =
    useCharacterStore()
  const activeChar = useActiveCharacter()
  const [tab, setTab] = useState<Tab>('identity')
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => { loadAll() }, [])

  function handleExport() {
    if (!activeChar) return
    const json = JSON.stringify(activeChar, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${activeChar.player.characterName || 'character'}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        const data = JSON.parse(ev.target?.result as string)
        importCharacter(data)
      } catch {
        alert('Could not read character file — make sure it is a valid ASD JSON export.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-label">Characters</div>

        {characters.map(c => (
          <button
            key={c.id}
            className={`char-entry${c.id === activeId ? ' active' : ''}`}
            onClick={() => setActive(c.id)}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {c.player.characterName || '(unnamed)'}
            </span>
          </button>
        ))}

        <button className="btn-add" onClick={createCharacter}>+ New character</button>

        {/* Import — hidden file input triggered by button */}
        <input
          ref={importRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
        <button
          className="btn-add"
          style={{ marginTop: 2 }}
          onClick={() => importRef.current?.click()}
        >
          Import JSON
        </button>

        {activeChar && (
          <>
            <button
              className="btn-add"
              style={{ marginTop: 2 }}
              onClick={handleExport}
            >
              Export JSON
            </button>
            <button
              className="btn-add"
              style={{ marginTop: 2 }}
              onClick={() => duplicateCharacter(activeChar.id)}
            >
              Duplicate
            </button>
            <button
              className="btn-add"
              style={{ marginTop: 2, color: 'var(--danger)' }}
              onClick={() => {
                if (confirm(`Delete "${activeChar.player.characterName || 'this character'}"?`))
                  deleteCharacter(activeChar.id)
              }}
            >
              Delete
            </button>
          </>
        )}

        {activeChar && (
          <div className="sidebar-section">
            <div className="sidebar-label">Sections</div>
            {TABS.map(t => (
              <button
                key={t.key}
                className={`nav-tab${tab === t.key ? ' active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </aside>

      {/* Main */}
      <main className="main-content">
        {!activeChar ? (
          <div style={{ color: 'var(--text-muted)', marginTop: 60, textAlign: 'center' }}>
            <p>No characters yet.</p>
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={createCharacter}>
              Create your first character
            </button>
          </div>
        ) : (
          <>
            {tab === 'identity'  && <IdentityPage  char={activeChar} />}
            {tab === 'stats'     && <StatGraphPage char={activeChar} />}
            {tab === 'assets'    && <AssetsPage    char={activeChar} />}
            {tab === 'dataslabs' && <DatabslabsPage char={activeChar} />}
            {tab === 'mage'      && <MagePage      char={activeChar} />}
            {tab === 'combat'    && <CombatPage    char={activeChar} />}
            {tab === 'library'   && <LibraryPage />}
          </>
        )}
      </main>
    </div>
  )
}
