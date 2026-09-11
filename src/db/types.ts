/**
 * Datový model aplikace.
 * Všechny entity používají UUID jako primární klíč a časy jako Unix ms.
 */

export type SubjectColorKey =
  | 'rose'
  | 'amber'
  | 'olive'
  | 'teal'
  | 'sky'
  | 'indigo'
  | 'plum'
  | 'stone'

export interface Subject {
  id: string
  /** Název předmětu, například „Matematická analýza" */
  name: string
  /** Klíč barvy z připravené palety (viz palette.ts) */
  color: SubjectColorKey
  /** Klíč ikony z připravené sady (viz icons.ts) */
  icon: string
  /** Pořadí v postranním panelu, 0 = první */
  order: number
  createdAt: number
}

export interface Note {
  id: string
  subjectId: string
  title: string
  /** Formátovaný obsah jako HTML (výstup editoru TipTap) */
  content: string
  /** Čistý text obsahu pro fulltextové vyhledávání; odvozený z content */
  plainText: string
  tags: string[]
  createdAt: number
  updatedAt: number
  favorite: boolean
}

export type AttachmentKind = 'pdf' | 'docx' | 'image'

export interface Attachment {
  id: string
  noteId: string
  /** Původní název souboru včetně přípony */
  name: string
  /** MIME typ, například application/pdf */
  mimeType: string
  kind: AttachmentKind
  /** Velikost v bajtech */
  size: number
  /** Obsah souboru uložený přímo v IndexedDB */
  blob: Blob
  createdAt: number
}

/** Souhrn předmětu pro postranní panel */
export interface SubjectSummary {
  noteCount: number
  lastUpdatedAt: number | null
}

export type SortMode = 'updated' | 'title'
