import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

interface LinkDialogProps {
  open: boolean
  initialUrl: string
  onClose: () => void
  onSubmit: (url: string | null) => void
}

export function LinkDialog({ open, initialUrl, onClose, onSubmit }: LinkDialogProps) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    if (open) setUrl(initialUrl)
  }, [open, initialUrl])

  const submit = () => {
    const value = url.trim()
    if (!value) {
      onSubmit(null)
    } else {
      onSubmit(/^[a-z]+:/i.test(value) ? value : `https://${value}`)
    }
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title="Odkaz" width="sm">
      <form
        className="px-5 pb-5 pt-3"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <input
          autoFocus
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://"
          className="h-9 w-full rounded-md border border-line bg-canvas px-3 text-base outline-none focus:border-accent"
        />
        <div className="mt-4 flex justify-between gap-2">
          {initialUrl ? (
            <Button
              variant="ghost"
              onClick={() => {
                onSubmit(null)
                onClose()
              }}
            >
              Odebrat odkaz
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Zrušit
            </Button>
            <Button variant="primary" type="submit">
              Vložit
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  )
}
