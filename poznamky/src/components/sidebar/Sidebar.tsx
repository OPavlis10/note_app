import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { restrictToVerticalAxis } from './restrictToVerticalAxis'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { motion } from 'framer-motion'
import { FolderPlus, Plus } from 'lucide-react'
import { useState } from 'react'
import { createSubject, deleteSubject, reorderSubjects, updateSubject } from '../../db/repo'
import type { Note, Subject } from '../../db/types'
import { useSubjectSummaries, useSubjects } from '../../hooks/useData'
import { transition } from '../../lib/motion'
import { useApp } from '../../state/AppContext'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { IconButton } from '../ui/IconButton'
import { SubjectDialog } from './SubjectDialog'
import { SubjectItem } from './SubjectItem'

export const SIDEBAR_WIDTH = 264
export const SIDEBAR_COLLAPSED_WIDTH = 60

interface SidebarProps {
  allNotes: Note[] | undefined
}

export function Sidebar({ allNotes }: SidebarProps) {
  const { subjectId, selectSubject, sidebarCollapsed } = useApp()
  const subjects = useSubjects()
  const summaries = useSubjectSummaries(allNotes)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Subject | null>(null)
  const [deleting, setDeleting] = useState<Subject | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    if (!subjects || !over || active.id === over.id) return
    const from = subjects.findIndex((s) => s.id === active.id)
    const to = subjects.findIndex((s) => s.id === over.id)
    void reorderSubjects(arrayMove(subjects, from, to).map((s) => s.id))
  }

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const collapsed = sidebarCollapsed

  return (
    <motion.aside
      aria-label="Předměty"
      initial={false}
      animate={{ width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH }}
      transition={transition(0.3)}
      className="flex h-full shrink-0 flex-col overflow-hidden border-r border-line bg-surface"
    >
      <div className={`flex h-12 shrink-0 items-center ${collapsed ? 'justify-center' : 'justify-between pl-4 pr-2'}`}>
        {!collapsed && <span className="text-sm font-semibold text-ink-2">Předměty</span>}
        <IconButton label="Nový předmět" onClick={openCreate}>
          <Plus className="h-4 w-4" />
        </IconButton>
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto overflow-x-hidden ${collapsed ? 'px-2.5' : 'px-2'} pb-4`}>
        {subjects && subjects.length === 0 ? (
          collapsed ? null : (
            <EmptyState
              compact
              icon={<FolderPlus className="h-5 w-5" />}
              title="Zatím žádný předmět"
              text="Založ první předmět a začni si do něj psát poznámky."
              actionLabel="Založit předmět"
              onAction={openCreate}
            />
          )
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[restrictToVerticalAxis]} onDragEnd={onDragEnd}>
            <SortableContext items={(subjects ?? []).map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-0.5">
                {(subjects ?? []).map((s, i) => (
                  <SubjectItem
                    key={s.id}
                    subject={s}
                    summary={summaries.get(s.id)}
                    index={i}
                    active={s.id === subjectId}
                    collapsed={collapsed}
                    onSelect={() => selectSubject(s.id)}
                    onEdit={() => {
                      setEditing(s)
                      setDialogOpen(true)
                    }}
                    onDelete={() => setDeleting(s)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <SubjectDialog
        open={dialogOpen}
        subject={editing}
        onClose={() => setDialogOpen(false)}
        onSubmit={async (values) => {
          if (editing) {
            await updateSubject(editing.id, values)
          } else {
            const created = await createSubject(values)
            selectSubject(created.id)
          }
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        title={`Smazat předmět „${deleting?.name ?? ''}“?`}
        text={
          summaries.get(deleting?.id ?? '')?.noteCount
            ? `Smaže se i ${pluralNotesText(summaries.get(deleting?.id ?? '')?.noteCount ?? 0)} včetně příloh. Tuto akci nelze vrátit.`
            : 'Tuto akci nelze vrátit.'
        }
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return
          if (deleting.id === subjectId) selectSubject(null)
          await deleteSubject(deleting.id)
        }}
      />
    </motion.aside>
  )
}

function pluralNotesText(n: number) {
  if (n === 1) return 'jedna poznámka'
  if (n >= 2 && n <= 4) return `${n} poznámky`
  return `${n} poznámek`
}
