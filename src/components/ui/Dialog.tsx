import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { overlay, panel } from '../../lib/motion'
import { cx } from '../../lib/cx'

interface DialogProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  /** Šířka panelu */
  width?: 'sm' | 'md' | 'lg'
  /** Zarovnání nahoru (paleta hledání) místo na střed */
  top?: boolean
  className?: string
}

const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' }

export function Dialog({ open, onClose, title, children, width = 'md', top, className }: DialogProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          variants={overlay}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={cx('fixed inset-0 z-50 flex justify-center bg-black/20 p-4 dark:bg-black/50', top ? 'items-start pt-[12vh]' : 'items-center')}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            variants={panel}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cx('w-full rounded-lg border border-line bg-surface shadow-soft', widths[width], className)}
          >
            {title && <h2 className="px-5 pt-5 text-base font-semibold">{title}</h2>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
