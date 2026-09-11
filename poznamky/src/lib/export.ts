import TurndownService from 'turndown'
import type { Note } from '../db/types'
import { safeFileName } from './format'

/* ---------- Markdown ---------- */

function createTurndown() {
  const td = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '_',
  })
  // Podtržení nemá v Markdownu ekvivalent; zachováme ho jako HTML značku
  td.addRule('underline', {
    filter: 'u',
    replacement: (content) => `<u>${content}</u>`,
  })
  td.addRule('strike', {
    filter: ['s', 'del'],
    replacement: (content) => `~~${content}~~`,
  })
  // Položky seznamu s jednou mezerou za odrážkou (výchozí turndown používá tři)
  td.addRule('listItem', {
    filter: (node) => node.nodeName === 'LI' && node.getAttribute('data-type') !== 'taskItem',
    replacement: (content, node, options) => {
      const text = content.replace(/^\n+/, '').replace(/\n+$/, '\n').replace(/\n/gm, '\n  ')
      let prefix = `${options.bulletListMarker} `
      const parent = node.parentNode as HTMLElement | null
      if (parent && parent.nodeName === 'OL') {
        const start = parent.getAttribute('start')
        const index = Array.prototype.indexOf.call(parent.children, node)
        prefix = `${(start ? Number(start) : 1) + index}. `
      }
      return prefix + text + (node.nextSibling && !text.endsWith('\n') ? '\n' : '')
    },
  })
  // Zaškrtávací seznam TipTapu: <li data-type="taskItem" data-checked="true">
  td.addRule('taskItem', {
    filter: (node) => node.nodeName === 'LI' && node.getAttribute('data-type') === 'taskItem',
    replacement: (content, node) => {
      const checked = (node as HTMLElement).getAttribute('data-checked') === 'true'
      const text = content.replace(/^\s+|\s+$/g, '').replace(/\n/g, '\n  ')
      return `- [${checked ? 'x' : ' '}] ${text}\n`
    },
  })
  return td
}

/**
 * TipTap obaluje text položek seznamu do <p>, což by v Markdownu vytvořilo
 * volné (blank-line) seznamy. Jediný odstavec v položce proto rozbalíme.
 */
function unwrapListParagraphs(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('li').forEach((li) => {
    const paragraphs = Array.from(li.children).filter((c) => c.nodeName === 'P')
    if (paragraphs.length === 1 && li.children.length <= 2) {
      const p = paragraphs[0]
      while (p.firstChild) li.insertBefore(p.firstChild, p)
      p.remove()
    }
  })
  return doc.body.innerHTML
}

export function noteToMarkdown(note: Note) {
  const td = createTurndown()
  const body = td.turndown(unwrapListParagraphs(note.content || ''))
  const title = note.title.trim() || 'Bez názvu'
  const tags = note.tags.length ? `\n\nŠtítky: ${note.tags.map((t) => `#${t}`).join(' ')}` : ''
  return `# ${title}${tags}\n\n${body}\n`
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportMarkdown(note: Note) {
  const md = noteToMarkdown(note)
  downloadBlob(new Blob([md], { type: 'text/markdown;charset=utf-8' }), `${safeFileName(note.title)}.md`)
}

/* ---------- PDF ---------- */

/**
 * Export do PDF přes tiskový dialog prohlížeče v izolovaném iframe.
 * Výsledek je vektorový (text zůstává vyhledávatelný) a nevyžaduje další knihovnu.
 */
export function exportPdf(note: Note) {
  const title = note.title.trim() || 'Bez názvu'
  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const doc = iframe.contentDocument
  if (!doc) return
  doc.open()
  doc.write(`<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>
  @page { margin: 20mm; }
  body { font-family: Inter, -apple-system, 'Segoe UI', sans-serif; color: #1f1d1a; font-size: 11pt; line-height: 1.55; }
  h1.title { font-size: 22pt; margin: 0 0 4pt; letter-spacing: -0.01em; }
  .meta { color: #6b655e; font-size: 9pt; margin-bottom: 18pt; }
  h1 { font-size: 18pt; margin: 18pt 0 6pt; }
  h2 { font-size: 14pt; margin: 16pt 0 5pt; }
  h3 { font-size: 12pt; margin: 14pt 0 4pt; }
  p { margin: 0 0 8pt; }
  ul, ol { padding-left: 18pt; margin: 0 0 8pt; }
  ul[data-type='taskList'] { list-style: none; padding-left: 0; }
  ul[data-type='taskList'] li::before { content: '☐ '; }
  ul[data-type='taskList'] li[data-checked='true']::before { content: '☑ '; }
  ul[data-type='taskList'] input { display: none; }
  ul[data-type='taskList'] li > label, ul[data-type='taskList'] li > div { display: inline; }
  blockquote { border-left: 2pt solid #d8d3cb; margin: 0 0 8pt; padding-left: 10pt; color: #55504a; }
  pre { background: #f2efea; border: 1px solid #e3ded6; border-radius: 4pt; padding: 8pt; font-size: 9.5pt; white-space: pre-wrap; }
  code { font-family: Menlo, Consolas, monospace; font-size: 9.5pt; }
  a { color: #4a4eb3; }
  hr { border: 0; border-top: 1px solid #ddd; margin: 12pt 0; }
  img { max-width: 100%; }
</style></head>
<body>
  <h1 class="title">${escapeHtml(title)}</h1>
  <div class="meta">${note.tags.length ? 'Štítky: ' + note.tags.map(escapeHtml).join(', ') : ''}</div>
  ${note.content || '<p></p>'}
</body></html>`)
  doc.close()

  const cleanup = () => setTimeout(() => iframe.remove(), 500)
  const win = iframe.contentWindow
  if (!win) return cleanup()
  win.addEventListener('afterprint', cleanup)
  // Krátká prodleva, aby se stihly načíst styly
  setTimeout(() => {
    win.focus()
    win.print()
  }, 150)
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}
