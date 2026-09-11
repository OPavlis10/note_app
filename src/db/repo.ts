import { db } from './db'
import type { Attachment, AttachmentKind, Note, Subject, SubjectColorKey } from './types'

const uid = () => crypto.randomUUID()

/* ---------- Předměty ---------- */

export async function createSubject(input: { name: string; color: SubjectColorKey; icon: string }) {
  const count = await db.subjects.count()
  const subject: Subject = {
    id: uid(),
    name: input.name.trim() || 'Nový předmět',
    color: input.color,
    icon: input.icon,
    order: count,
    createdAt: Date.now(),
  }
  await db.subjects.add(subject)
  return subject
}

export async function updateSubject(id: string, patch: Partial<Pick<Subject, 'name' | 'color' | 'icon'>>) {
  await db.subjects.update(id, patch)
}

/** Uloží nové pořadí; `orderedIds` je kompletní seznam id v cílovém pořadí. */
export async function reorderSubjects(orderedIds: string[]) {
  await db.transaction('rw', db.subjects, async () => {
    await Promise.all(orderedIds.map((id, order) => db.subjects.update(id, { order })))
  })
}

/** Smaže předmět včetně jeho poznámek a jejich příloh. */
export async function deleteSubject(id: string) {
  await db.transaction('rw', db.subjects, db.notes, db.attachments, async () => {
    const noteIds = await db.notes.where('subjectId').equals(id).primaryKeys()
    await db.attachments.where('noteId').anyOf(noteIds).delete()
    await db.notes.bulkDelete(noteIds)
    await db.subjects.delete(id)
  })
}

/* ---------- Poznámky ---------- */

export async function createNote(subjectId: string) {
  const now = Date.now()
  const note: Note = {
    id: uid(),
    subjectId,
    title: '',
    content: '',
    plainText: '',
    tags: [],
    createdAt: now,
    updatedAt: now,
    favorite: false,
  }
  await db.notes.add(note)
  return note
}

export async function updateNote(
  id: string,
  patch: Partial<Pick<Note, 'title' | 'content' | 'plainText' | 'tags' | 'favorite'>>,
) {
  await db.notes.update(id, { ...patch, updatedAt: Date.now() })
}

/** Změna příznaku oblíbené nemění datum poslední úpravy. */
export async function setFavorite(id: string, favorite: boolean) {
  await db.notes.update(id, { favorite })
}

export async function deleteNote(id: string) {
  await db.transaction('rw', db.notes, db.attachments, async () => {
    await db.attachments.where('noteId').equals(id).delete()
    await db.notes.delete(id)
  })
}

/* ---------- Přílohy ---------- */

export function attachmentKind(file: File): AttachmentKind | null {
  const name = file.name.toLowerCase()
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf'
  if (
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    name.endsWith('.docx')
  )
    return 'docx'
  if (file.type === 'image/png' || file.type === 'image/jpeg' || /\.(png|jpe?g)$/.test(name)) return 'image'
  return null
}

export async function addAttachment(noteId: string, file: File, kind: AttachmentKind) {
  const attachment: Attachment = {
    id: uid(),
    noteId,
    name: file.name,
    mimeType: file.type || mimeFor(kind),
    kind,
    size: file.size,
    // Blob se ukládá přímo; File je podtřída Blob, ale pro jistotu vytvoříme čistý Blob
    blob: new Blob([await file.arrayBuffer()], { type: file.type || mimeFor(kind) }),
    createdAt: Date.now(),
  }
  await db.attachments.add(attachment)
  return attachment
}

export async function deleteAttachment(id: string) {
  await db.attachments.delete(id)
}

function mimeFor(kind: AttachmentKind) {
  switch (kind) {
    case 'pdf':
      return 'application/pdf'
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    default:
      return 'image/png'
  }
}
