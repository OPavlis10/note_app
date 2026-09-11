import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import type { Note } from '../../db/types'
import { cx } from '../../lib/cx'
import { formatRelative } from '../../lib/format'
import { listItem } from '../../lib/motion'

interface NoteListItemProps {
  note: Note
  index: number
  active: boolean
  onSelect: () => void
}

export function NoteListItem({ note, index, active, onSelect }: NoteListItemProps) {
  const preview = note.plainText.replace(/\s+/g, ' ').trim().slice(0, 120)
  return (
    <motion.button
      type="button"
      variants={listItem}
      custom={index}
      initial="hidden"
      animate="visible"
      onClick={onSelect}
      aria-current={active ? 'true' : undefined}
      className={cx(
        'hoverable block w-full rounded-md px-3 py-2.5 text-left',
        active ? 'bg-surface-3/70' : 'hover:bg-surface-2',
      )}
    >
      <div className="flex items-center gap-2">
        <span className={cx('min-w-0 flex-1 truncate text-sm font-medium', note.title ? 'text-ink' : 'text-ink-3')}>
          {note.title || 'Bez názvu'}
        </span>
        {note.favorite && <Star className="h-3.5 w-3.5 shrink-0 fill-current text-accent" aria-label="Oblíbená" />}
      </div>
      <p className="mt-0.5 line-clamp-2 text-sm text-ink-2">{preview || <span className="text-ink-3">Prázdná poznámka</span>}</p>
      <div className="mt-1.5 flex items-center gap-2 text-sm text-ink-3">
        <span>{formatRelative(note.updatedAt)}</span>
        {note.tags.length > 0 && (
          <span className="truncate">
            {note.tags.slice(0, 3).map((t) => (
              <span key={t} className="mr-1.5">
                #{t}
              </span>
            ))}
            {note.tags.length > 3 && `+${note.tags.length - 3}`}
          </span>
        )}
      </div>
    </motion.button>
  )
}
