import { useEffect } from 'react'

/**
 * Globální klávesová zkratka. `combo` ve tvaru „mod+k" (mod = Ctrl, na Macu Cmd)
 * nebo „escape".
 */
export function useHotkey(combo: string, handler: (e: KeyboardEvent) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const parts = combo.toLowerCase().split('+')
    const key = parts[parts.length - 1]
    const needsMod = parts.includes('mod')
    const onKey = (e: KeyboardEvent) => {
      const modOk = needsMod ? e.ctrlKey || e.metaKey : !(e.ctrlKey || e.metaKey)
      if (modOk && e.key.toLowerCase() === key) {
        handler(e)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [combo, handler, enabled])
}
