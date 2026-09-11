import { Button } from './Button'
import { Dialog } from './Dialog'

interface ConfirmDialogProps {
  open: boolean
  title: string
  text?: string
  confirmLabel?: string
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({ open, title, text, confirmLabel = 'Smazat', onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title} width="sm">
      {text && <p className="px-5 pt-2 text-sm text-ink-2">{text}</p>}
      <div className="flex justify-end gap-2 px-5 py-4">
        <Button variant="ghost" onClick={onClose}>
          Zrušit
        </Button>
        <Button
          variant="danger"
          autoFocus
          onClick={() => {
            onConfirm()
            onClose()
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
