const dateFmt = new Intl.DateTimeFormat('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('cs-CZ', { hour: '2-digit', minute: '2-digit' })

/** „dnes 14:05", „včera", „3. 9. 2026" */
export function formatRelative(ts: number, now = Date.now()) {
  const d = new Date(ts)
  const today = new Date(now)
  const sameDay = d.toDateString() === today.toDateString()
  if (sameDay) return `dnes ${timeFmt.format(d)}`
  const yesterday = new Date(now - 86_400_000)
  if (d.toDateString() === yesterday.toDateString()) return 'včera'
  return dateFmt.format(d)
}

export function formatDateTime(ts: number) {
  return `${dateFmt.format(new Date(ts))} ${timeFmt.format(new Date(ts))}`
}

export function formatTime(ts: number) {
  return timeFmt.format(new Date(ts))
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} kB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

/** Skloňování: 1 poznámka, 2 poznámky, 5 poznámek */
export function pluralNotes(n: number) {
  if (n === 1) return '1 poznámka'
  if (n >= 2 && n <= 4) return `${n} poznámky`
  return `${n} poznámek`
}

/** Bezpečný název souboru z názvu poznámky */
export function safeFileName(title: string, fallback = 'poznamka') {
  const base = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_ ]+/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase()
  return base || fallback
}
