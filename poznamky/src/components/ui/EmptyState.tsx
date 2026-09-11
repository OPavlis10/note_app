import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { fadeUp } from '../../lib/motion'
import { Button } from './Button'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  text?: string
  actionLabel?: string
  onAction?: () => void
  compact?: boolean
}

/** Prázdný stav: krátký text a tlačítko k dalšímu kroku */
export function EmptyState({ icon, title, text, actionLabel, onAction, compact }: EmptyStateProps) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className={`flex h-full flex-col items-center justify-center text-center ${compact ? 'px-4 py-10' : 'px-8 py-16'}`}
    >
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-surface-2 text-ink-3">{icon}</div>
      )}
      <p className="font-medium text-ink">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-ink-2">{text}</p>}
      {actionLabel && onAction && (
        <Button variant="primary" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  )
}
