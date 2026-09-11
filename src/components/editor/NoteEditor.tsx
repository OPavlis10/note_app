import Placeholder from '@tiptap/extension-placeholder'
import TaskItem from '@tiptap/extension-task-item'
import TaskList from '@tiptap/extension-task-list'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { AnimatePresence, motion } from 'framer-motion'
import { FileDown, FileText, MoreHorizontal, Paperclip, Printer, Star, Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react'
import { addAttachment, attachmentKind, deleteNote, setFavorite, updateNote } from '../../db/repo'
import type { Note } from '../../db/types'
import { useAttachments } from '../../hooks/useData'
import { cx } from '../../lib/cx'
import { docxToHtml } from '../../lib/docx'
import { exportMarkdown, exportPdf } from '../../lib/export'
import { fadeUp, transition } from '../../lib/motion'
import { useApp } from '../../state/AppContext'
import { AttachmentList } from '../attachments/AttachmentList'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/EmptyState'
import { IconButton } from '../ui/IconButton'
import { Menu } from '../ui/Menu'
import { LinkDialog } from './LinkDialog'
import { TagInput } from './TagInput'
import { Toolbar } from './Toolbar'

const AUTOSAVE_DELAY = 800

interface NoteEditorProps {
  note: Note | undefined
  hasSubject: boolean
  onCreateNote: () => void
}

/** Obal: prázdné stavy a přemontování editoru při změně poznámky */
export function NoteEditor({ note, hasSubject, onCreateNote }: NoteEditorProps) {
  const { noteId } = useApp()

  return (
    <main className="relative flex h-full min-w-0 flex-1 flex-col bg-surface">
      <AnimatePresence mode="wait" initial={false}>
        {note ? (
          <NoteEditorInner key={note.id} note={note} />
        ) : (
          <motion.div key="empty" variants={fadeUp} initial="hidden" animate="visible" exit="exit" className="h-full">
            {noteId ? null : (
              <EmptyState
                icon={<FileText className="h-5 w-5" />}
                title={hasSubject ? 'Žádná otevřená poznámka' : 'Začni předmětem'}
                text={
                  hasSubject
                    ? 'Vyber poznámku ze seznamu, nebo založ novou.'
                    : 'Nejdřív založ předmět v levém panelu, poznámky se řadí pod něj.'
                }
                actionLabel={hasSubject ? 'Nová poznámka' : undefined}
                onAction={hasSubject ? onCreateNote : undefined}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

function NoteEditorInner({ note }: { note: Note }) {
  const { setSaveStatus, selectNote } = useApp()
  const attachments = useAttachments(note.id)
  const [title, setTitle] = useState(note.title)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkInitial, setLinkInitial] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)

  /* ---------- Automatické ukládání ---------- */
  const pending = useRef<Partial<Pick<Note, 'title' | 'content' | 'plainText'>>>({})
  const timer = useRef<number | null>(null)

  const flush = useCallback(async () => {
    if (timer.current) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
    const patch = pending.current
    pending.current = {}
    if (Object.keys(patch).length === 0) return
    setSaveStatus('saving')
    try {
      await updateNote(note.id, patch)
      setSaveStatus(Object.keys(pending.current).length ? 'dirty' : 'saved')
    } catch {
      setSaveStatus('error')
    }
  }, [note.id, setSaveStatus])

  const schedule = useCallback(
    (patch: Partial<Pick<Note, 'title' | 'content' | 'plainText'>>) => {
      pending.current = { ...pending.current, ...patch }
      setSaveStatus('dirty')
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => void flush(), AUTOSAVE_DELAY)
    },
    [flush, setSaveStatus],
  )

  // Uložení rozpracovaných změn při zavření poznámky nebo okna
  useEffect(() => {
    const onUnload = () => void flush()
    window.addEventListener('beforeunload', onUnload)
    return () => {
      window.removeEventListener('beforeunload', onUnload)
      void flush()
    }
  }, [flush])

  /* ---------- Editor ---------- */
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: 'Začni psát…' }),
    ],
    content: note.content || '',
    editorProps: {
      attributes: { class: 'tiptap', 'aria-label': 'Obsah poznámky' },
      handleClick: (_view, _pos, event) => {
        // Otevření odkazu přes Ctrl/Cmd + klik
        const target = (event.target as HTMLElement).closest('a')
        if (target && (event.ctrlKey || event.metaKey)) {
          window.open(target.getAttribute('href') ?? '', '_blank', 'noopener')
          return true
        }
        return false
      },
    },
    onUpdate: ({ editor: e }) => {
      schedule({ content: e.getHTML(), plainText: e.getText({ blockSeparator: '\n' }) })
    },
  })

  const openLinkDialog = () => {
    if (!editor) return
    setLinkInitial((editor.getAttributes('link').href as string | undefined) ?? '')
    setLinkOpen(true)
  }

  const applyLink = (url: string | null) => {
    if (!editor) return
    const chain = editor.chain().focus().extendMarkRange('link')
    if (!url) {
      chain.unsetLink().run()
    } else if (editor.state.selection.empty && !editor.isActive('link')) {
      // Bez vybraného textu se vloží samotná adresa jako odkaz
      chain.insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run()
    } else {
      chain.setLink({ href: url }).run()
    }
  }

  /* ---------- Přílohy ---------- */
  const showNotice = (text: string) => {
    setNotice(text)
    window.setTimeout(() => setNotice((n) => (n === text ? null : n)), 3500)
  }

  const handleFiles = async (files: FileList | File[]) => {
    for (const file of Array.from(files)) {
      const kind = attachmentKind(file)
      if (!kind) {
        showNotice(`Soubor ${file.name} má nepodporovaný typ. Přijímám PDF, DOCX, PNG a JPG.`)
        continue
      }
      try {
        await addAttachment(note.id, file, kind)
        if (kind === 'docx' && editor) {
          const html = await docxToHtml(file)
          editor
            .chain()
            .focus('end')
            .insertContent(`<hr><h2>${escapeHtml(file.name.replace(/\.docx$/i, ''))}</h2>${html}`)
            .run()
          showNotice(`Obsah souboru ${file.name} byl vložen do poznámky.`)
        }
      } catch {
        showNotice(`Soubor ${file.name} se nepodařilo uložit.`)
      }
    }
  }

  const onDragEnter = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return
    dragDepth.current += 1
    setDragging(true)
  }
  const onDragLeave = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }
  const onDrop = (e: DragEvent) => {
    if (!e.dataTransfer.files.length) return
    e.preventDefault()
    e.stopPropagation()
    dragDepth.current = 0
    setDragging(false)
    void handleFiles(e.dataTransfer.files)
  }

  const noteForExport = (): Note => ({
    ...note,
    title,
    content: editor?.getHTML() ?? note.content,
  })

  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="relative flex h-full min-h-0 flex-col"
      onDragEnter={onDragEnter}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) e.preventDefault()
      }}
      onDragLeave={onDragLeave}
      onDropCapture={onDrop}
    >
      {/* Hlavička poznámky */}
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-line px-3">
        <div className="min-w-0 flex-1 overflow-x-auto">
          {editor && <Toolbar editor={editor} onLink={openLinkDialog} />}
        </div>
        <IconButton
          label={note.favorite ? 'Odebrat z oblíbených' : 'Přidat do oblíbených'}
          active={note.favorite}
          onClick={() => void setFavorite(note.id, !note.favorite)}
        >
          <Star className={cx('h-4 w-4', note.favorite && 'fill-current')} />
        </IconButton>
        <Menu
          items={[
            { label: 'Přiložit soubor', icon: <Paperclip />, onSelect: () => fileInputRef.current?.click() },
            { label: 'Export do Markdownu', icon: <FileDown />, onSelect: () => exportMarkdown(noteForExport()), separator: true },
            { label: 'Export do PDF', icon: <Printer />, onSelect: () => exportPdf(noteForExport()) },
            { label: 'Smazat poznámku', icon: <Trash2 />, onSelect: () => setDeleteOpen(true), danger: true, separator: true },
          ]}
          trigger={({ toggle, open }) => (
            <IconButton label="Další možnosti" active={open} onClick={toggle}>
              <MoreHorizontal className="h-4 w-4" />
            </IconButton>
          )}
        />
      </div>

      {/* Obsah */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-10 pb-24 pt-10">
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              schedule({ title: e.target.value })
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                editor?.commands.focus('start')
              }
            }}
            placeholder="Název poznámky"
            aria-label="Název poznámky"
            className="w-full bg-transparent text-lg font-semibold tracking-tight outline-none placeholder:text-ink-3"
          />
          <div className="mt-3">
            <TagInput tags={note.tags} onChange={(tags) => void updateNote(note.id, { tags })} />
          </div>
          <div className="mt-6">
            <EditorContent editor={editor} />
          </div>

          <AttachmentList attachments={attachments ?? []} onAdd={() => fileInputRef.current?.click()} />
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.png,.jpg,.jpeg,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) void handleFiles(e.target.files)
          e.target.value = ''
        }}
      />

      {/* Překryv při přetažení souboru */}
      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: transition(0.2) }}
            exit={{ opacity: 0, transition: transition(0.2) }}
            className="pointer-events-none absolute inset-3 z-20 flex items-center justify-center rounded-lg border-2 border-dashed border-accent bg-accent-soft/70"
          >
            <div className="flex items-center gap-2 text-accent">
              <Upload className="h-5 w-5" />
              <span className="font-medium">Pusť soubor sem</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nenápadné hlášení */}
      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: transition(0.25) }}
            exit={{ opacity: 0, y: 4, transition: transition(0.2) }}
            className="absolute bottom-4 left-1/2 z-20 max-w-md -translate-x-1/2 rounded-md border border-line bg-surface px-3.5 py-2 text-sm text-ink-2 shadow-soft"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      <LinkDialog open={linkOpen} initialUrl={linkInitial} onClose={() => setLinkOpen(false)} onSubmit={applyLink} />
      <ConfirmDialog
        open={deleteOpen}
        title={`Smazat poznámku „${title || 'Bez názvu'}“?`}
        text="Smažou se i její přílohy. Tuto akci nelze vrátit."
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          pending.current = {}
          selectNote(null)
          await deleteNote(note.id)
        }}
      />
    </motion.div>
  )
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}
