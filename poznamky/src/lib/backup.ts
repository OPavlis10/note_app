import { db } from '../db/db'

/** Převede Blob (obsah přílohy) na base64 řetězec, aby šel poslat v JSONu. */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve((reader.result as string).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export interface VysledekZalohy {
  ok: boolean
  message: string
}

/**
 * Přečte všechny předměty, poznámky a přílohy z IndexedDB a pošle je
 * na zálohovací endpoint nasazený na Vercelu.
 *
 * Adresa endpointu a tajný klíč se čtou z proměnných prostředí Vite
 * (soubor .env.local, který se do gitu ani do zipu nedostane).
 */
export async function zalohovatVse(): Promise<VysledekZalohy> {
  const backupUrl = import.meta.env.VITE_BACKUP_URL as string | undefined
  const backupSecret = import.meta.env.VITE_BACKUP_SECRET as string | undefined

  if (!backupUrl) {
    return { ok: false, message: 'Záloha není nastavená (chybí VITE_BACKUP_URL v .env.local).' }
  }

  const [subjects, notes, attachments] = await Promise.all([
    db.subjects.toArray(),
    db.notes.toArray(),
    db.attachments.toArray(),
  ])

  // Pozor: Vercel Functions mají limit 4,5 MB na velikost požadavku.
  // Pro běžný počet poznámek s menšími přílohami to stačí; pokud bys měl
  // hodně velké PDF nebo obrázky, bude potřeba přílohy nahrávat zvlášť.
  const attachmentsSerialized = await Promise.all(
    attachments.map(async (a) => ({
      id: a.id,
      noteId: a.noteId,
      name: a.name,
      mimeType: a.mimeType,
      kind: a.kind,
      size: a.size,
      createdAt: a.createdAt,
      blobBase64: await blobToBase64(a.blob),
    })),
  )

  const payload = {
    exportedAt: new Date().toISOString(),
    subjects,
    notes,
    attachments: attachmentsSerialized,
  }

  try {
    const response = await fetch(backupUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(backupSecret ? { 'X-Backup-Secret': backupSecret } : {}),
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      return { ok: false, message: `Záloha selhala (HTTP ${response.status}).` }
    }
    return { ok: true, message: 'Záloha byla uložena.' }
  } catch (error) {
    console.error('Záloha selhala:', error)
    return { ok: false, message: 'Záloha selhala (nejde se připojit k serveru).' }
  }
}
