import type { VercelRequest, VercelResponse } from '@vercel/node'
import { put } from '@vercel/blob'

/**
 * Přijme JSON se zálohou poznámek a uloží ho do Vercel Blob úložiště
 * jako jeden soubor s časovým razítkem v názvu.
 *
 * Vyžaduje v nastavení projektu na Vercelu proměnné prostředí:
 *  - BLOB_READ_WRITE_TOKEN  (přidá se automaticky při vytvoření Blob úložiště)
 *  - BACKUP_SECRET          (libovolný vlastní řetězec, nastav ho ručně)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = req.headers.origin ?? ''
  if (origin.startsWith('http://localhost:') || origin === process.env.APP_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', origin)
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Backup-Secret')

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Metoda není povolená' })
    return
  }

  if (req.headers['x-backup-secret'] !== process.env.BACKUP_SECRET) {
    res.status(401).json({ error: 'Neplatný přístupový klíč' })
    return
  }

  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const blob = await put(`zalohy/poznamky-${timestamp}.json`, JSON.stringify(req.body), {
      access: 'private',
      contentType: 'application/json',
      addRandomSuffix: false,
    })
    res.status(200).json({ ok: true, url: blob.url })
  } catch (error) {
    console.error('Záloha selhala:', error)
    res.status(500).json({ error: 'Zálohu se nepodařilo uložit' })
  }
}
