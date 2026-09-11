import * as pdfjs from 'pdfjs-dist'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { IconButton } from '../ui/IconButton'

// Worker se sdílí mezi všemi instancemi prohlížeče a zakládá se až při prvním použití
function ensureWorker() {
  if (!pdfjs.GlobalWorkerOptions.workerPort) {
    pdfjs.GlobalWorkerOptions.workerPort = new Worker(new URL('../../lib/pdfWorker.ts', import.meta.url), { type: 'module' })
  }
}

interface PdfViewerProps {
  blob: Blob
}

const ZOOM_STEPS = [0.6, 0.8, 1, 1.25, 1.5, 2, 2.5]

/**
 * Vestavěný prohlížeč PDF (pdf.js): listování stránek a přiblížení.
 * Komponenta se načítá líně, pdf.js se tak nedostane do hlavního balíčku.
 */
export default function PdfViewer({ blob }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null)
  const [page, setPage] = useState(1)
  const [zoomIdx, setZoomIdx] = useState(2)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    let loaded: PDFDocumentProxy | null = null
    setDoc(null)
    setPage(1)
    setError(null)
    ensureWorker()
    blob
      .arrayBuffer()
      .then((data) => pdfjs.getDocument({ data }).promise)
      .then((d) => {
        if (cancelled) {
          void d.loadingTask.destroy()
          return
        }
        loaded = d
        setDoc(d)
      })
      .catch(() => !cancelled && setError('PDF se nepodařilo otevřít.'))
    return () => {
      cancelled = true
      void loaded?.loadingTask.destroy()
    }
  }, [blob])

  useEffect(() => {
    if (!doc || !canvasRef.current) return
    let task: RenderTask | null = null
    let cancelled = false
    const canvas = canvasRef.current
    doc.getPage(page).then((p) => {
      if (cancelled) return
      const scale = ZOOM_STEPS[zoomIdx]
      const dpr = window.devicePixelRatio || 1
      const viewport = p.getViewport({ scale })
      canvas.width = Math.floor(viewport.width * dpr)
      canvas.height = Math.floor(viewport.height * dpr)
      canvas.style.width = `${Math.floor(viewport.width)}px`
      canvas.style.height = `${Math.floor(viewport.height)}px`
      task = p.render({ canvas, viewport, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined })
      task.promise.catch(() => {
        /* zrušené vykreslení při rychlém listování */
      })
    })
    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [doc, page, zoomIdx])

  if (error) return <p className="px-3 py-2 text-sm text-danger">{error}</p>

  const total = doc?.numPages ?? 0

  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface-2">
      <div className="flex items-center gap-1 border-b border-line bg-surface px-2 py-1.5">
        <IconButton size="sm" label="Předchozí stránka" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
          <ChevronLeft className="h-4 w-4" />
        </IconButton>
        <span className="min-w-20 text-center text-sm tabular-nums text-ink-2">
          {doc ? `${page} / ${total}` : 'Načítám…'}
        </span>
        <IconButton size="sm" label="Další stránka" disabled={page >= total} onClick={() => setPage((p) => Math.min(total, p + 1))}>
          <ChevronRight className="h-4 w-4" />
        </IconButton>
        <span className="flex-1" />
        <IconButton size="sm" label="Oddálit" disabled={zoomIdx === 0} onClick={() => setZoomIdx((z) => Math.max(0, z - 1))}>
          <Minus className="h-4 w-4" />
        </IconButton>
        <span className="min-w-12 text-center text-sm tabular-nums text-ink-2">{Math.round(ZOOM_STEPS[zoomIdx] * 100)} %</span>
        <IconButton
          size="sm"
          label="Přiblížit"
          disabled={zoomIdx === ZOOM_STEPS.length - 1}
          onClick={() => setZoomIdx((z) => Math.min(ZOOM_STEPS.length - 1, z + 1))}
        >
          <Plus className="h-4 w-4" />
        </IconButton>
      </div>
      <div className="max-h-[70vh] overflow-auto p-3">
        <canvas ref={canvasRef} className="mx-auto block rounded-[4px] bg-white shadow-soft" />
      </div>
    </div>
  )
}
