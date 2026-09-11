import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useMemo } from 'react'
import { NoteEditor } from './components/editor/NoteEditor'
import { Header } from './components/layout/Header'
import { NoteList } from './components/notes/NoteList'
import { SearchPalette } from './components/search/SearchPalette'
import { Sidebar } from './components/sidebar/Sidebar'
import { createNote } from './db/repo'
import { useAllNotes, useNote, useSubjects } from './hooks/useData'
import { useHotkey } from './hooks/useHotkey'
import { useTheme } from './hooks/useTheme'
import { AppProvider, useApp } from './state/AppContext'

export default function App() {
  return (
    <AppProvider>
      {/* reducedMotion="user" vypne animace posunu a rozměrů, když si to systém přeje */}
      <MotionConfig reducedMotion="user">
        <Shell />
      </MotionConfig>
    </AppProvider>
  )
}

function Shell() {
  const { theme, toggle } = useTheme()
  const { subjectId, noteId, selectSubject, selectNote, setSearchOpen, searchOpen } = useApp()
  const subjects = useSubjects()
  const allNotes = useAllNotes()
  const note = useNote(noteId)

  const subject = useMemo(() => subjects?.find((s) => s.id === subjectId) ?? null, [subjects, subjectId])

  // Uložený výběr, který už neexistuje (smazaný předmět nebo poznámka), se zruší
  useEffect(() => {
    if (subjects && subjectId && !subjects.some((s) => s.id === subjectId)) selectSubject(null)
  }, [subjects, subjectId, selectSubject])
  useEffect(() => {
    if (allNotes && noteId && !allNotes.some((n) => n.id === noteId)) selectNote(null)
  }, [allNotes, noteId, selectNote])

  const openSearch = useCallback(
    (e: KeyboardEvent) => {
      e.preventDefault()
      setSearchOpen(true)
    },
    [setSearchOpen],
  )
  useHotkey('mod+k', openSearch, !searchOpen)

  const createNoteInSubject = useCallback(async () => {
    if (!subjectId) return
    const n = await createNote(subjectId)
    selectNote(n.id)
  }, [subjectId, selectNote])

  return (
    <div className="flex h-full flex-col">
      <Header theme={theme} onToggleTheme={toggle} subject={subject} note={note} />
      <div className="flex min-h-0 flex-1">
        <Sidebar allNotes={allNotes} />
        <NoteList subject={subject} />
        <NoteEditor note={note} hasSubject={subject !== null} onCreateNote={() => void createNoteInSubject()} />
      </div>
      <SearchPalette notes={allNotes} subjects={subjects} />
    </div>
  )
}
