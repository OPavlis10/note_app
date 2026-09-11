import type { CSSProperties } from 'react'
import type { SubjectColorKey } from './types'

/**
 * Paleta osmi tlumených odstínů pro předměty.
 * `light` a `dark` jsou plné barvy pro každý režim, `soft` slabé pozadí.
 */
export interface SubjectColor {
  key: SubjectColorKey
  label: string
  light: string
  dark: string
}

export const SUBJECT_COLORS: SubjectColor[] = [
  { key: 'rose', label: 'Růžová', light: '#c07a86', dark: '#d59aa4' },
  { key: 'amber', label: 'Jantarová', light: '#c1994c', dark: '#d6b46e' },
  { key: 'olive', label: 'Olivová', light: '#8a9c5f', dark: '#a6b87c' },
  { key: 'teal', label: 'Zelenomodrá', light: '#5f9c93', dark: '#7fb8ae' },
  { key: 'sky', label: 'Blankytná', light: '#6a95bf', dark: '#8fb3d6' },
  { key: 'indigo', label: 'Indigová', light: '#7f84c2', dark: '#a0a4dc' },
  { key: 'plum', label: 'Švestková', light: '#a081b0', dark: '#bda2ca' },
  { key: 'stone', label: 'Kamenná', light: '#948b80', dark: '#b0a79b' },
]

export function subjectColor(key: SubjectColorKey): SubjectColor {
  return SUBJECT_COLORS.find((c) => c.key === key) ?? SUBJECT_COLORS[7]
}

/**
 * Vrátí CSS proměnné pro daný předmět. Používá se jako `style` na prvku,
 * uvnitř pak stačí `var(--subject)` a `var(--subject-soft)`.
 */
export function subjectStyle(key: SubjectColorKey): CSSProperties {
  const c = subjectColor(key)
  return {
    '--subject-light': c.light,
    '--subject-dark': c.dark,
  } as CSSProperties
}
