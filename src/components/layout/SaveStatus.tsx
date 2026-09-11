import { AnimatePresence, motion } from 'framer-motion'
import { formatTime } from '../../lib/format'
import { transition } from '../../lib/motion'
import { useApp } from '../../state/AppContext'

/** Nenápadný text se stavem ukládání v hlavičce */
export function SaveStatus() {
  const { saveStatus, savedAt } = useApp()

  const text =
    saveStatus === 'dirty'
      ? 'Neuložené změny'
      : saveStatus === 'saving'
        ? 'Ukládám…'
        : saveStatus === 'saved' && savedAt
          ? `Uloženo ${formatTime(savedAt)}`
          : saveStatus === 'error'
            ? 'Uložení selhalo'
            : null

  return (
    <div className="min-w-28 text-right text-sm" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {text && (
          <motion.span
            key={text}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: transition(0.2) }}
            exit={{ opacity: 0, transition: transition(0.15) }}
            className={saveStatus === 'error' ? 'text-danger' : 'text-ink-3'}
          >
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
