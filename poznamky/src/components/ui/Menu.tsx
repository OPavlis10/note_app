import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { panel } from '../../lib/motion'
import { cx } from '../../lib/cx'

export interface MenuItem {
  label: string
  icon?: ReactNode
  onSelect: () => void
  danger?: boolean
  /** Vizuální oddělovač nad položkou */
  separator?: boolean
}

interface MenuProps {
  items: MenuItem[]
  /** Spouštěcí prvek; dostane `open` pro zvýraznění */
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode
  align?: 'left' | 'right'
  className?: string
  /** Rodič se dozví o otevření, například aby nechal zobrazený hover panel */
  onOpenChange?: (open: boolean) => void
}

/** Jednoduchá rozbalovací nabídka ukotvená ke spouštěcímu prvku */
export function Menu({ items, trigger, align = 'right', className, onOpenChange }: MenuProps) {
  const [open, setOpen] = useState(false)

  useEffect(() => onOpenChange?.(open), [open, onOpenChange])
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className={cx('relative', className)}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            variants={panel}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cx(
              'absolute z-40 mt-1 min-w-44 rounded-md border border-line bg-surface p-1 shadow-soft',
              align === 'right' ? 'right-0' : 'left-0',
            )}
          >
            {items.map((item, i) => (
              <div key={i}>
                {item.separator && <div className="my-1 border-t border-line" />}
                <button
                  type="button"
                  role="menuitem"
                  className={cx(
                    'hoverable flex w-full items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 text-left text-sm',
                    item.danger ? 'text-danger hover:bg-surface-2' : 'text-ink hover:bg-surface-2',
                  )}
                  onClick={() => {
                    setOpen(false)
                    item.onSelect()
                  }}
                >
                  {item.icon && <span className="text-ink-2 [&>svg]:h-4 [&>svg]:w-4">{item.icon}</span>}
                  {item.label}
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
