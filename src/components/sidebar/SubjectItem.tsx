import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { GripVertical, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { subjectIcon } from '../../db/icons'
import { subjectStyle } from '../../db/palette'
import type { Subject, SubjectSummary } from '../../db/types'
import { cx } from '../../lib/cx'
import { formatRelative, pluralNotes } from '../../lib/format'
import { listItem } from '../../lib/motion'
import { IconButton } from '../ui/IconButton'
import { Menu } from '../ui/Menu'

interface SubjectItemProps {
  subject: Subject
  summary: SubjectSummary | undefined
  index: number
  active: boolean
  collapsed: boolean
  onSelect: () => void
  onEdit: () => void
  onDelete: () => void
}

export function SubjectItem({ subject, summary, index, active, collapsed, onSelect, onEdit, onDelete }: SubjectItemProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: subject.id,
  })
  const Icon = subjectIcon(subject.icon)
  const count = summary?.noteCount ?? 0
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    // Vnější prvek nese posun z dnd-kit, vnitřní animaci naskočení; každý má vlastní transform
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cx('relative', isDragging && 'z-10 opacity-80')}
    >
    <motion.div
      variants={listItem}
      custom={index}
      initial="hidden"
      animate="visible"
      style={subjectStyle(subject.color)}
      className="subject-scope group relative"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSelect()
          }
        }}
        title={collapsed ? `${subject.name} · ${pluralNotes(count)}` : undefined}
        className={cx(
          'hoverable flex w-full cursor-pointer items-center rounded-md text-left',
          collapsed ? 'h-10 justify-center' : 'gap-3 px-2.5 py-2',
          active ? 'bg-surface-3/70 text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
        )}
      >
        <span
          className={cx(
            'flex shrink-0 items-center justify-center rounded-[7px] text-[var(--subject)]',
            'h-7 w-7 bg-[color-mix(in_srgb,var(--subject)_16%,transparent)]',
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
        {!collapsed && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{subject.name}</span>
            <span className="block truncate text-sm text-ink-3">
              {pluralNotes(count)}
              {summary?.lastUpdatedAt ? ` · ${formatRelative(summary.lastUpdatedAt)}` : ''}
            </span>
          </span>
        )}
      </div>

      {/* Akce se ukážou při najetí myší; při otevřené nabídce zůstanou viditelné a nad sousedními položkami */}
      {!collapsed && (
        <div
          className={cx(
            'absolute bottom-0 right-1.5 top-0 flex items-center transition-opacity duration-150',
            menuOpen ? 'z-10 opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100',
          )}
        >
          <Menu
            onOpenChange={setMenuOpen}
            items={[
              { label: 'Upravit', icon: <Pencil />, onSelect: onEdit },
              { label: 'Smazat', icon: <Trash2 />, onSelect: onDelete, danger: true, separator: true },
            ]}
            trigger={({ toggle, open }) => (
              <IconButton
                size="sm"
                label="Možnosti předmětu"
                active={open}
                onClick={(e) => {
                  e.stopPropagation()
                  toggle()
                }}
              >
                <MoreHorizontal className="h-4 w-4" />
              </IconButton>
            )}
          />
          <button
            ref={setActivatorNodeRef}
            type="button"
            aria-label="Přesunout"
            title="Přetažením změníte pořadí"
            className="hoverable flex h-7 w-5 cursor-grab items-center justify-center rounded text-ink-3 hover:text-ink active:cursor-grabbing"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        </div>
      )}
    </motion.div>
    </div>
  )
}
