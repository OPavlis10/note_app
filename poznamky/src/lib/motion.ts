import type { Transition, Variants } from 'framer-motion'

/** Společný easing pro všechny animace */
export const EASE = [0.4, 0, 0.2, 1] as const

/**
 * Při zapnutém omezení pohybu v systému se animace vypnou úplně
 * (délka 0). MotionConfig v App.tsx navíc vypíná animace posunu a rozměrů.
 */
export const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const transition = (duration = 0.25, delay = 0): Transition => ({
  duration: prefersReducedMotion ? 0 : duration,
  delay: prefersReducedMotion ? 0 : delay,
  ease: EASE,
})

/** Otevření poznámky: prolnutí s posunem o 8 px zdola */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: transition(0.3) },
  exit: { opacity: 0, y: 4, transition: transition(0.2) },
}

/** Prosté prolnutí (přepnutí seznamu poznámek) */
export const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition(0.25) },
  exit: { opacity: 0, transition: transition(0.2) },
}

/**
 * Postupné naskakování položek seznamu: odstup 30 ms mezi položkami.
 * Zpoždění je omezené, aby dlouhý seznam nečekal neúměrně dlouho.
 */
export const listItem: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: transition(0.25, Math.min(i, 20) * 0.03),
  }),
}

/** Překryvné vrstvy (dialog, paleta hledání) */
export const overlay: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: transition(0.2) },
  exit: { opacity: 0, transition: transition(0.2) },
}

export const panel: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.995 },
  visible: { opacity: 1, y: 0, scale: 1, transition: transition(0.25) },
  exit: { opacity: 0, y: 4, scale: 0.995, transition: transition(0.2) },
}
