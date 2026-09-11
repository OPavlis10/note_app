import { AnimatePresence, motion } from 'framer-motion'
import { Download, Eye, EyeOff, FileText, Image as ImageIcon, Paperclip, Trash2 } from 'lucide-react'
import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { deleteAttachment } from '../../db/repo'
import type { Attachment } from '../../db/types'
import { downloadBlob } from '../../lib/export'
import { formatSize } from '../../lib/format'
import { listItem, transition } from '../../lib/motion'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { IconButton } from '../ui/IconButton'

const PdfViewer = lazy(() => import('./PdfViewer'))

interface AttachmentListProps {
  attachments: Attachment[]
  onAdd: () => void
}

export function AttachmentList({ attachments, onAdd }: AttachmentListProps) {
  return (
    <section aria-label="Přílohy" className="mt-10 border-t border-line pt-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink-2">
          Přílohy{attachments.length > 0 && <span className="ml-1.5 font-normal text-ink-3">{attachments.length}</span>}
        </h2>
        <button type="button" onClick={onAdd} className="hoverable inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-sm text-ink-2 hover:bg-surface-2 hover:text-ink">
          <Paperclip className="h-3.5 w-3.5" />
          Přiložit soubor
        </button>
      </div>
      {attachments.length === 0 ? (
        <p className="text-sm text-ink-3">Přetáhni sem PDF, DOCX nebo obrázek, nebo použij tlačítko výše.</p>
      ) : (
        <div className="flex flex-col gap-1">
          <AnimatePresence initial={false}>
            {attachments.map((a, i) => (
              <AttachmentItem key={a.id} attachment={a} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  )
}

function AttachmentItem({ attachment, index }: { attachment: Attachment; index: number }) {
  const [open, setOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const canPreview = attachment.kind === 'pdf' || attachment.kind === 'image'
  const Icon = attachment.kind === 'image' ? ImageIcon : FileText
  const kindLabel = attachment.kind === 'pdf' ? 'PDF' : attachment.kind === 'docx' ? 'DOCX' : 'Obrázek'

  return (
    <motion.div
      layout="position"
      variants={listItem}
      custom={index}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, transition: transition(0.2) }}
      className="rounded-md"
    >
      <div className="hoverable group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-surface-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] bg-surface-2 text-ink-2 group-hover:bg-surface-3">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{attachment.name}</p>
          <p className="text-sm text-ink-3">
            {kindLabel} · {formatSize(attachment.size)}
          </p>
        </div>
        <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
          {canPreview && (
            <IconButton size="sm" label={open ? 'Skrýt náhled' : 'Zobrazit'} active={open} onClick={() => setOpen((o) => !o)}>
              {open ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </IconButton>
          )}
          <IconButton size="sm" label="Stáhnout" onClick={() => downloadBlob(attachment.blob, attachment.name)}>
            <Download className="h-4 w-4" />
          </IconButton>
          <IconButton size="sm" label="Odebrat" onClick={() => setConfirmOpen(true)}>
            <Trash2 className="h-4 w-4" />
          </IconButton>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && canPreview && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto', transition: transition(0.3) }}
            exit={{ opacity: 0, height: 0, transition: transition(0.25) }}
            className="overflow-hidden"
          >
            <div className="px-2 pb-3 pt-1">
              {attachment.kind === 'pdf' ? (
                <Suspense fallback={<p className="text-sm text-ink-3">Načítám prohlížeč PDF…</p>}>
                  <PdfViewer blob={attachment.blob} />
                </Suspense>
              ) : (
                <ImagePreview blob={attachment.blob} name={attachment.name} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <ConfirmDialog
        open={confirmOpen}
        title={`Odebrat přílohu „${attachment.name}“?`}
        text="Soubor se z poznámky smaže. Tuto akci nelze vrátit."
        confirmLabel="Odebrat"
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void deleteAttachment(attachment.id)}
      />
    </motion.div>
  )
}

function ImagePreview({ blob, name }: { blob: Blob; name: string }) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return <img src={url} alt={name} className="max-h-[60vh] max-w-full rounded-md border border-line" />
}
