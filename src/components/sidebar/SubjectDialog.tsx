import { useEffect, useState } from 'react'
import { SUBJECT_ICONS } from '../../db/icons'
import { SUBJECT_COLORS, subjectStyle } from '../../db/palette'
import type { Subject, SubjectColorKey } from '../../db/types'
import { cx } from '../../lib/cx'
import { Button } from '../ui/Button'
import { Dialog } from '../ui/Dialog'

interface SubjectDialogProps {
  open: boolean
  /** Existující předmět k úpravě; bez něj se zakládá nový */
  subject?: Subject | null
  onClose: () => void
  onSubmit: (values: { name: string; color: SubjectColorKey; icon: string }) => void
}

export function SubjectDialog({ open, subject, onClose, onSubmit }: SubjectDialogProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState<SubjectColorKey>('indigo')
  const [icon, setIcon] = useState('book')

  useEffect(() => {
    if (open) {
      setName(subject?.name ?? '')
      setColor(subject?.color ?? SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)].key)
      setIcon(subject?.icon ?? 'book')
    }
  }, [open, subject])

  const submit = () => {
    if (!name.trim()) return
    onSubmit({ name: name.trim(), color, icon })
    onClose()
  }

  return (
    <Dialog open={open} onClose={onClose} title={subject ? 'Upravit předmět' : 'Nový předmět'}>
      <form
        className="px-5 pb-5 pt-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label className="block text-sm font-medium text-ink-2" htmlFor="subject-name">
          Název
        </label>
        <input
          id="subject-name"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Například Lineární algebra"
          className="mt-1.5 h-9 w-full rounded-md border border-line bg-canvas px-3 text-base outline-none focus:border-accent"
        />

        <p className="mt-5 text-sm font-medium text-ink-2">Barva</p>
        <div className="mt-2 flex gap-2">
          {SUBJECT_COLORS.map((c) => (
            <button
              key={c.key}
              type="button"
              title={c.label}
              aria-label={c.label}
              aria-pressed={color === c.key}
              onClick={() => setColor(c.key)}
              style={subjectStyle(c.key)}
              className={cx(
                'subject-scope hoverable h-7 w-7 rounded-full border-2 bg-[var(--subject)]',
                color === c.key ? 'border-ink scale-110' : 'border-transparent hover:scale-105',
              )}
            />
          ))}
        </div>

        <p className="mt-5 text-sm font-medium text-ink-2">Ikona</p>
        <div className="mt-2 grid grid-cols-8 gap-1.5">
          {SUBJECT_ICONS.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={icon === key}
              onClick={() => setIcon(key)}
              className={cx(
                'hoverable flex h-9 items-center justify-center rounded-md',
                icon === key ? 'bg-accent-soft text-accent' : 'text-ink-2 hover:bg-surface-2',
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
            </button>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Zrušit
          </Button>
          <Button variant="primary" type="submit" disabled={!name.trim()}>
            {subject ? 'Uložit' : 'Založit'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
