import type { Modifier } from '@dnd-kit/core'

/** Omezí přetažení jen na svislou osu (náhrada za balíček @dnd-kit/modifiers) */
export const restrictToVerticalAxis: Modifier = ({ transform }) => ({
  ...transform,
  x: 0,
})
