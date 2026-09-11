import { Moon, PanelLeft, Search, Sun } from 'lucide-react'
import type { Note, Subject } from '../../db/types'
import type { Theme } from '../../hooks/useTheme'
import { useApp } from '../../state/AppContext'
import { IconButton } from '../ui/IconButton'
import { SaveStatus } from './SaveStatus'

interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
  subject: Subject | null | undefined
  note: Note | undefined
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export function Header({ theme, onToggleTheme, subject, note }: HeaderProps) {
  const { toggleSidebar, sidebarCollapsed, setSearchOpen } = useApp()

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line bg-surface px-3">
      <IconButton label={sidebarCollapsed ? 'Rozbalit panel předmětů' : 'Sbalit panel předmětů'} onClick={toggleSidebar}>
        <PanelLeft className="h-4 w-4" />
      </IconButton>

      <div className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
        <span className="font-semibold">Poznámky</span>
        {subject && (
          <>
            <span className="text-ink-3">/</span>
            <span className="truncate text-ink-2">{subject.name}</span>
          </>
        )}
        {note && (
          <>
            <span className="text-ink-3">/</span>
            <span className="truncate text-ink-2">{note.title || 'Bez názvu'}</span>
          </>
        )}
      </div>

      <SaveStatus />

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="hoverable hidden h-8 items-center gap-2 rounded-md border border-line bg-canvas px-2.5 text-sm text-ink-3 hover:border-ink-3 hover:text-ink-2 sm:flex"
        aria-label="Hledat v poznámkách"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Hledat</span>
        <kbd className="ml-2 rounded border border-line px-1 text-sm">{isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>

      <IconButton label={theme === 'dark' ? 'Přepnout na světlý režim' : 'Přepnout na tmavý režim'} onClick={onToggleTheme}>
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </IconButton>
    </header>
  )
}
