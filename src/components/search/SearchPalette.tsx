import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { subjectStyle } from '../../db/palette'
import type { Note, Subject } from '../../db/types'
import { cx } from '../../lib/cx'
import { formatRelative } from '../../lib/format'
import { searchNotes, splitHighlight } from '../../lib/search'
import { useApp } from '../../state/AppContext'
import { Dialog } from '../ui/Dialog'

interface SearchPaletteProps {
  notes: Note[] | undefined
  subjects: Subject[] | undefined
}

/** Fulltextové vyhledávání přes všechny poznámky (Ctrl+K) */
export function SearchPalette({ notes, subjects }: SearchPaletteProps) {
  const { searchOpen, setSearchOpen, openNote } = useApp()
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  const subjectMap = useMemo(() => new Map((subjects ?? []).map((s) => [s.id, s])), [subjects])
  const hits = useMemo(() => searchNotes(notes ?? [], query), [notes, query])

  useEffect(() => {
    if (searchOpen) {
      setQuery('')
      setCursor(0)
    }
  }, [searchOpen])

  useEffect(() => setCursor(0), [query])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [cursor])

  const choose = (i: number) => {
    const hit = hits[i]
    if (!hit) return
    openNote(hit.note.subjectId, hit.note.id)
    setSearchOpen(false)
  }

  return (
    <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} width="lg" top title="Hledat v poznámkách" className="overflow-hidden [&>h2]:sr-only">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="h-4 w-4 shrink-0 text-ink-3" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setCursor((c) => Math.min(hits.length - 1, c + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setCursor((c) => Math.max(0, c - 1))
            } else if (e.key === 'Enter') {
              e.preventDefault()
              choose(cursor)
            }
          }}
          placeholder="Hledat ve všech poznámkách…"
          aria-label="Hledat"
          className="h-12 flex-1 bg-transparent text-base outline-none focus-visible:outline-none placeholder:text-ink-3"
        />
        <kbd className="rounded border border-line px-1.5 py-0.5 text-sm text-ink-3">Esc</kbd>
      </div>

      <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2">
        {query.trim() === '' ? (
          <p className="px-3 py-6 text-center text-sm text-ink-3">Hledá se v názvech, obsahu i štítcích. Šipkami vyber, Enterem otevři.</p>
        ) : hits.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-ink-3">Nic nenalezeno.</p>
        ) : (
          hits.map((hit, i) => {
            const subject = subjectMap.get(hit.note.subjectId)
            return (
              <button
                key={hit.note.id}
                type="button"
                data-active={i === cursor}
                onMouseEnter={() => setCursor(i)}
                onClick={() => choose(i)}
                className={cx('hoverable block w-full rounded-md px-3 py-2 text-left', i === cursor ? 'bg-surface-2' : '')}
              >
                <div className="flex items-center gap-2">
                  {subject && (
                    <span
                      style={subjectStyle(subject.color)}
                      className="subject-scope inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--subject)]"
                      aria-hidden
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    <Highlight text={hit.note.title || 'Bez názvu'} query={query} />
                  </span>
                  <span className="shrink-0 text-sm text-ink-3">{subject?.name}</span>
                </div>
                {hit.snippet && (
                  <p className="mt-0.5 truncate text-sm text-ink-2">
                    <Highlight text={hit.snippet} query={query} />
                  </p>
                )}
                <p className="mt-0.5 text-sm text-ink-3">{formatRelative(hit.note.updatedAt)}</p>
              </button>
            )
          })
        )}
      </div>
    </Dialog>
  )
}

function Highlight({ text, query }: { text: string; query: string }) {
  return (
    <>
      {splitHighlight(text, query).map((p, i) => (p.hit ? <mark key={i}>{p.part}</mark> : <span key={i}>{p.part}</span>))}
    </>
  )
}
