import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

interface AppState {
  subjectId: string | null
  noteId: string | null
  selectSubject: (id: string | null) => void
  selectNote: (id: string | null) => void
  /** Otevře poznámku včetně jejího předmětu (z vyhledávání) */
  openNote: (subjectId: string, noteId: string) => void
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  searchOpen: boolean
  setSearchOpen: (open: boolean) => void
  saveStatus: SaveStatus
  savedAt: number | null
  setSaveStatus: (status: SaveStatus) => void
}

const Ctx = createContext<AppState | null>(null)

const KEY_SUBJECT = 'poznamky.subjectId'
const KEY_NOTE = 'poznamky.noteId'
const KEY_SIDEBAR = 'poznamky.sidebarCollapsed'

const read = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k)
    else localStorage.setItem(k, v)
  } catch {
    /* ignorujeme */
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [subjectId, setSubjectId] = useState<string | null>(() => read(KEY_SUBJECT))
  const [noteId, setNoteId] = useState<string | null>(() => read(KEY_NOTE))
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => read(KEY_SIDEBAR) === '1')
  const [searchOpen, setSearchOpen] = useState(false)
  const [saveStatus, setSaveStatusRaw] = useState<SaveStatus>('idle')
  const [savedAt, setSavedAt] = useState<number | null>(null)

  const selectNote = useCallback((id: string | null) => {
    setNoteId(id)
    write(KEY_NOTE, id)
    setSaveStatusRaw('idle')
  }, [])

  const selectSubject = useCallback(
    (id: string | null) => {
      setSubjectId(id)
      write(KEY_SUBJECT, id)
      selectNote(null)
    },
    [selectNote],
  )

  const openNote = useCallback(
    (sId: string, nId: string) => {
      setSubjectId(sId)
      write(KEY_SUBJECT, sId)
      selectNote(nId)
    },
    [selectNote],
  )

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((c) => {
      write(KEY_SIDEBAR, c ? '0' : '1')
      return !c
    })
  }, [])

  const setSaveStatus = useCallback((s: SaveStatus) => {
    setSaveStatusRaw(s)
    if (s === 'saved') setSavedAt(Date.now())
  }, [])

  const value = useMemo<AppState>(
    () => ({
      subjectId,
      noteId,
      selectSubject,
      selectNote,
      openNote,
      sidebarCollapsed,
      toggleSidebar,
      searchOpen,
      setSearchOpen,
      saveStatus,
      savedAt,
      setSaveStatus,
    }),
    [subjectId, noteId, selectSubject, selectNote, openNote, sidebarCollapsed, toggleSidebar, searchOpen, saveStatus, savedAt, setSaveStatus],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp musí být uvnitř AppProvider')
  return ctx
}
