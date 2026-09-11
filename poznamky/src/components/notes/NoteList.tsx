import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpDown, FileText, Plus, Star } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { subjectIcon } from '../../db/icons'
import { subjectStyle } from '../../db/palette'
import { createNote } from '../../db/repo'
import type { SortMode, Subject } from '../../db/types'
import { useSubjectNotes, useSubjectTags } from '../../hooks/useData'
import { cx } from '../../lib/cx'
import { pluralNotes } from '../../lib/format'
import { fade } from '../../lib/motion'
import { useApp } from '../../state/AppContext'
import { EmptyState } from '../ui/EmptyState'
import { IconButton } from '../ui/IconButton'
import { Menu } from '../ui/Menu'
import { NoteListItem } from './NoteListItem'

interface NoteListProps {
  subject: Subject | null | undefined
}

export function NoteList({ subject }: NoteListProps) {
  const { noteId, selectNote } = useApp()
  const [sort, setSort] = useState<SortMode>('updated')
  const [tag, setTag] = useState<string | null>(null)
  const [favOnly, setFavOnly] = useState(false)
  const subjectId = subject?.id ?? null
  const notes = useSubjectNotes(subjectId, sort, tag, favOnly)
  const { tags, hasFavorites } = useSubjectTags(subjectId)

  // Po změně předmětu se filtry vrátí na výchozí hodnotu
  useEffect(() => {
    setTag(null)
    setFavOnly(false)
  }, [subjectId])
  useEffect(() => {
    if (favOnly && !hasFavorites) setFavOnly(false)
  }, [favOnly, hasFavorites])
  // Když štítek zmizí (poslední poznámka ho ztratila), filtr se zruší
  useEffect(() => {
    if (tag && !tags.includes(tag)) setTag(null)
  }, [tag, tags])

  const addNote = async () => {
    if (!subjectId) return
    const n = await createNote(subjectId)
    setTag(null)
    setFavOnly(false)
    selectNote(n.id)
  }

  if (!subject) {
    return (
      <section className="flex h-full w-80 shrink-0 flex-col border-r border-line bg-canvas">
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title="Vyber předmět"
          text="Poznámky se zobrazují podle předmětu vybraného v levém panelu."
        />
      </section>
    )
  }

  const Icon = subjectIcon(subject.icon)

  return (
    <section aria-label="Poznámky" className="flex h-full w-80 shrink-0 flex-col border-r border-line bg-canvas">
      <div className="flex h-12 shrink-0 items-center gap-2 pl-4 pr-2">
        <span
          style={subjectStyle(subject.color)}
          className="subject-scope flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] bg-[color-mix(in_srgb,var(--subject)_16%,transparent)] text-[var(--subject)]"
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold">{subject.name}</h1>
        </div>
        <Menu
          items={[
            { label: 'Podle poslední úpravy', onSelect: () => setSort('updated') },
            { label: 'Podle názvu', onSelect: () => setSort('title') },
          ]}
          trigger={({ toggle, open }) => (
            <IconButton label={sort === 'updated' ? 'Řazení: podle poslední úpravy' : 'Řazení: podle názvu'} active={open} onClick={toggle}>
              <ArrowUpDown className="h-4 w-4" />
            </IconButton>
          )}
        />
        <IconButton label="Nová poznámka" onClick={addNote}>
          <Plus className="h-4 w-4" />
        </IconButton>
      </div>

      {(tags.length > 0 || hasFavorites) && (
        <div className="flex flex-wrap gap-1.5 px-3 pb-2">
          <TagChip label="Vše" active={tag === null && !favOnly} onClick={() => { setTag(null); setFavOnly(false) }} />
          {hasFavorites && (
            <TagChip label="Oblíbené" icon={<Star className="h-3 w-3 fill-current" />} active={favOnly} onClick={() => setFavOnly((f) => !f)} />
          )}
          {tags.map((t) => (
            <TagChip key={t} label={`#${t}`} active={tag === t} onClick={() => setTag(tag === t ? null : t)} />
          ))}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${subject.id}:${tag ?? ''}:${favOnly}`} variants={fade} initial="hidden" animate="visible" exit="exit">
            {notes && notes.length === 0 ? (
              tag || favOnly ? (
                <EmptyState
                  compact
                  title={favOnly ? 'Žádná oblíbená poznámka' : 'Žádná poznámka s tímto štítkem'}
                  actionLabel="Zrušit filtr"
                  onAction={() => {
                    setTag(null)
                    setFavOnly(false)
                  }}
                />
              ) : (
                <EmptyState
                  compact
                  icon={<FileText className="h-5 w-5" />}
                  title="Zatím žádné poznámky"
                  text={`V předmětu ${subject.name} ještě nic není.`}
                  actionLabel="Nová poznámka"
                  onAction={addNote}
                />
              )
            ) : (
              <div className="flex flex-col gap-0.5">
                {(notes ?? []).map((n, i) => (
                  <NoteListItem key={n.id} note={n} index={i} active={n.id === noteId} onSelect={() => selectNote(n.id)} />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="shrink-0 border-t border-line px-4 py-2 text-sm text-ink-3">{notes ? pluralNotes(notes.length) : ''}</div>
    </section>
  )
}

function TagChip({ label, icon, active, onClick }: { label: string; icon?: ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cx(
        'hoverable inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-sm',
        active ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink',
      )}
    >
      {icon}
      {label}
    </button>
  )
}
