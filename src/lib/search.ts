import type { Note } from '../db/types'

export interface SearchHit {
  note: Note
  /** Skóre pro řazení výsledků, vyšší je lepší */
  score: number
  /** Úryvek textu kolem první shody */
  snippet: string
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

/**
 * Fulltextové vyhledávání v paměti: shoda v názvu váží víc než v obsahu,
 * diakritika a velikost písmen se ignorují. Všechna slova dotazu se musí najít.
 */
export function searchNotes(notes: Note[], query: string, limit = 30): SearchHit[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const hits: SearchHit[] = []
  for (const note of notes) {
    const title = fold(note.title)
    const body = fold(note.plainText)
    const tags = fold(note.tags.join(' '))
    let score = 0
    let ok = true
    for (const w of words) {
      const inTitle = title.includes(w)
      const inBody = body.includes(w)
      const inTags = tags.includes(w)
      if (!inTitle && !inBody && !inTags) {
        ok = false
        break
      }
      score += (inTitle ? 5 : 0) + (inTags ? 3 : 0) + (inBody ? 1 : 0)
    }
    if (!ok) continue
    hits.push({ note, score: score + note.updatedAt / 1e13, snippet: makeSnippet(note.plainText, words[0]) })
  }
  hits.sort((a, b) => b.score - a.score)
  return hits.slice(0, limit)
}

function makeSnippet(text: string, word: string, radius = 60) {
  const idx = fold(text).indexOf(word)
  if (idx < 0) return text.slice(0, radius * 2).trim()
  const start = Math.max(0, idx - radius)
  const end = Math.min(text.length, idx + word.length + radius)
  return (start > 0 ? '… ' : '') + text.slice(start, end).trim() + (end < text.length ? ' …' : '')
}

/** Rozdělí text na části tak, aby se shody daly obalit `<mark>`. */
export function splitHighlight(text: string, query: string): { part: string; hit: boolean }[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0 || !text) return [{ part: text, hit: false }]
  const folded = fold(text)
  // fold nemění délku textu (odstraňuje jen kombinující znaky), proto indexy sedí
  const ranges: [number, number][] = []
  for (const w of words) {
    let i = folded.indexOf(w)
    while (i >= 0) {
      ranges.push([i, i + w.length])
      i = folded.indexOf(w, i + w.length)
    }
  }
  if (folded.length !== text.length || ranges.length === 0) return [{ part: text, hit: false }]
  ranges.sort((a, b) => a[0] - b[0])
  const out: { part: string; hit: boolean }[] = []
  let pos = 0
  for (const [s, e] of ranges) {
    if (s < pos) continue
    if (s > pos) out.push({ part: text.slice(pos, s), hit: false })
    out.push({ part: text.slice(s, e), hit: true })
    pos = e
  }
  if (pos < text.length) out.push({ part: text.slice(pos), hit: false })
  return out
}
