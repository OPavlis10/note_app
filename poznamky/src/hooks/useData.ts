import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '../db/db'
import type { Attachment, Note, SortMode, SubjectSummary } from '../db/types'

/** Všechny předměty seřazené podle pořadí. */
export function useSubjects() {
  return useLiveQuery(() => db.subjects.orderBy('order').toArray(), [])
}

/** Všechny poznámky (pro vyhledávání a souhrny předmětů). */
export function useAllNotes() {
  return useLiveQuery(() => db.notes.toArray(), [])
}

/** Počet poznámek a datum poslední úpravy pro každý předmět. */
export function useSubjectSummaries(notes: Note[] | undefined) {
  return useMemo(() => {
    const map = new Map<string, SubjectSummary>()
    for (const n of notes ?? []) {
      const s = map.get(n.subjectId) ?? { noteCount: 0, lastUpdatedAt: null }
      s.noteCount += 1
      s.lastUpdatedAt = Math.max(s.lastUpdatedAt ?? 0, n.updatedAt)
      map.set(n.subjectId, s)
    }
    return map
  }, [notes])
}

/** Poznámky jednoho předmětu, filtrované podle štítku a seřazené. */
export function useSubjectNotes(subjectId: string | null, sort: SortMode, tag: string | null, favoritesOnly = false) {
  const notes = useLiveQuery(
    () => (subjectId ? db.notes.where('subjectId').equals(subjectId).toArray() : Promise.resolve([] as Note[])),
    [subjectId],
  )
  return useMemo(() => {
    if (!notes) return undefined
    const filtered = notes.filter((n) => (!tag || n.tags.includes(tag)) && (!favoritesOnly || n.favorite))
    filtered.sort((a, b) =>
      sort === 'title'
        ? (a.title || 'Bez názvu').localeCompare(b.title || 'Bez názvu', 'cs')
        : b.updatedAt - a.updatedAt,
    )
    return filtered
  }, [notes, sort, tag, favoritesOnly])
}

/** Štítky použité v předmětu (abecedně) a informace, zda má předmět oblíbené poznámky. */
export function useSubjectTags(subjectId: string | null) {
  const notes = useLiveQuery(
    () => (subjectId ? db.notes.where('subjectId').equals(subjectId).toArray() : Promise.resolve([] as Note[])),
    [subjectId],
  )
  return useMemo(() => {
    const set = new Set<string>()
    let hasFavorites = false
    for (const n of notes ?? []) {
      for (const t of n.tags) set.add(t)
      if (n.favorite) hasFavorites = true
    }
    return { tags: [...set].sort((a, b) => a.localeCompare(b, 'cs')), hasFavorites }
  }, [notes])
}

export function useNote(noteId: string | null): Note | undefined {
  return useLiveQuery(async () => (noteId ? await db.notes.get(noteId) : undefined), [noteId])
}

export function useAttachments(noteId: string | null): Attachment[] | undefined {
  return useLiveQuery(
    async () => (noteId ? await db.attachments.where('noteId').equals(noteId).sortBy('createdAt') : []),
    [noteId],
  )
}
