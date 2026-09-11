import Dexie, { type EntityTable } from 'dexie'
import type { Attachment, Note, Subject } from './types'

/**
 * IndexedDB databáze aplikace. Indexy uvádějí jen pole, podle kterých
 * se dotazuje nebo řadí; ostatní pole (včetně Blob) se ukládají bez indexu.
 */
class PoznamkyDB extends Dexie {
  subjects!: EntityTable<Subject, 'id'>
  notes!: EntityTable<Note, 'id'>
  attachments!: EntityTable<Attachment, 'id'>

  constructor() {
    super('poznamky')
    this.version(1).stores({
      subjects: 'id, order, createdAt',
      notes: 'id, subjectId, updatedAt, title, favorite, *tags',
      attachments: 'id, noteId, createdAt',
    })
  }
}

export const db = new PoznamkyDB()
