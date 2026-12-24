import { type TouchEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useBack } from '../lib/back.ts'
import type { Book } from '../lib/books.ts'
import { type OpenPdf, openPdf } from '../lib/pdf.ts'
import { Line } from './Icon.tsx'

const MAX_ZOOM = 5
// Larger canvases fail or use too much memory on some phones.
const MAX_PIXELS = 16_000_000
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

interface Pinch {
  distance: number
  zoom: number
  /** Where the fingers are on the screen, and on the page as a share of its size. */
  x: number
  y: number
  shareX: number
  shareY: number
}

export default function Reader({ book, onPage, onClose }: { book: Book; onPage: (id: string, page: number) => void; onClose: () => void }) {
  const [pdf, setPdf] = useState<OpenPdf | null>(null)
  const [failed, setFailed] = useState(false)
  const [page, setPage] = useState(book.lastPage)
  const [typed, setTyped] = useState(String(book.lastPage))
  const [zoom, setZoom] = useState(1)
  const [box, setBox] = useState({ width: 0, height: 0 })
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [drawn, setDrawn] = useState(0)
  const view = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const pinch = useRef<Pinch | null>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const lastTap = useRef(0)
  useBack(onClose)

  useEffect(() => {
    let gone = false
    let opened: OpenPdf | null = null
    openPdf(book.id, book.size).then(
      (p) => {
        opened = p
        if (gone) p.close()
        else setPdf(p)
      },
      () => !gone && setFailed(true),
    )
    return () => {
      gone = true
      opened?.close()
    }
  }, [book.id, book.size])

  // Follow rotation, folding and split screen.
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setBox({ width: entry.contentRect.width, height: entry.contentRect.height }))
    watch.observe(view.current!)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (!pdf || !box.width) return
    let stop = () => {}
    let gone = false
    const draw = async () => {
      const p = await pdf.doc.getPage(page)
      if (gone) return
      const base = p.getViewport({ scale: 1 })
      const width = box.width * zoom
      const height = (width * base.height) / base.width
      const sharp = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (width * height)))
      const viewport = p.getViewport({ scale: (width / base.width) * sharp })
      // Draw out of sight, so that the page never flashes white.
      const next = document.createElement('canvas')
      next.width = Math.floor(viewport.width)
      next.height = Math.floor(viewport.height)
      setSize({ width, height })
      const task = p.render({ canvas: next, viewport })
      stop = () => task.cancel()
      await task.promise
      if (gone || !canvas.current) return
      canvas.current.width = next.width
      canvas.current.height = next.height
      canvas.current.getContext('2d')!.drawImage(next, 0, 0)
      next.width = 0
      setDrawn(page)
      p.cleanup()
    }
    draw().catch((e) => {
      if (!gone && e?.name !== 'RenderingCancelledException') setFailed(true)
    })
    return () => {
      gone = true
      stop()
    }
  }, [pdf, page, zoom, box.width])

  const go = useCallback(
    (to: number) => {
      const next = clamp(to, 1, book.pages)
      setTyped(String(next))
      if (next === page) return
      setPage(next)
      onPage(book.id, next)
      view.current?.scrollTo(0, 0)
    },
    [book.id, book.pages, onPage, page],
  )

  // Keep the same spot of the page under the fingers after zooming.
  useLayoutEffect(() => {
    const p = pinch.current
    if (!p || !view.current || !size.width) return
    view.current.scrollTo(p.shareX * size.width - p.x, p.shareY * size.height - p.y)
    pinch.current = null
  }, [size])

  const holdAt = (clientX: number, clientY: number, distance = 1): Pinch => {
    const v = view.current!.getBoundingClientRect()
    const c = canvas.current!.getBoundingClientRect()
    return {
      distance,
      zoom,
      x: clientX - v.left,
      y: clientY - v.top,
      shareX: (clientX - c.left) / (c.width || 1),
      shareY: (clientY - c.top) / (c.height || 1),
    }
  }
  const zoomTo = (next: number, hold: Pinch) => {
    const to = clamp(next, 1, MAX_ZOOM)
    pinch.current = to === zoom ? null : hold
    setZoom(to)
  }
  const middle = () => {
    const v = view.current!.getBoundingClientRect()
    return holdAt(v.left + v.width / 2, v.top + v.height / 2)
  }
  const apart = (e: TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)

  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      swipe.current = null
      pinch.current = holdAt((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2, apart(e))
    } else if (e.touches.length === 1) {
      swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
  }
  const scaleNow = useRef(1)
  const onTouchMove = (e: TouchEvent) => {
    const p = pinch.current
    if (e.touches.length !== 2 || !p || !canvas.current) return
    scaleNow.current = clamp((p.zoom * apart(e)) / p.distance, 1, MAX_ZOOM) / p.zoom
    canvas.current.style.transformOrigin = `${p.shareX * 100}% ${p.shareY * 100}%`
    canvas.current.style.transform = `scale(${scaleNow.current})`
  }
  const onTouchEnd = (e: TouchEvent) => {
    if (pinch.current && e.touches.length < 2 && canvas.current) {
      canvas.current.style.transform = ''
      zoomTo(zoom * scaleNow.current, pinch.current)
      scaleNow.current = 1
      return
    }
    const from = swipe.current
    swipe.current = null
    if (!from || e.touches.length) return
    const { clientX: x, clientY: y } = e.changedTouches[0]
    const [dx, dy] = [x - from.x, y - from.y]
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const now = Date.now()
      if (now - lastTap.current < 300) {
        lastTap.current = 0
        zoomTo(zoom > 1 ? 1 : 2.5, holdAt(x, y))
      } else lastTap.current = now
    } else if (zoom === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) {
      go(page + (dx < 0 ? 1 : -1))
    }
  }

  return (
    <div className="reader">
      <header>
        <button type="button" className="icon-button" aria-label="Close PDF" onClick={onClose}><Line name="back" /></button>
        <h1>{book.title}</h1>
        <button type="button" className="icon-button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => zoomTo(zoom / 1.5, middle())}><Line name="minus" /></button>
        <button type="button" className="icon-button" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => zoomTo(zoom * 1.5, middle())}><Line name="plus" /></button>
      </header>
      <div ref={view} className="sheet" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
        {failed ? (
          <p className="error" role="alert">This page could not be shown. Close the PDF and try again, or remove it and add it once more.</p>
        ) : (
          <canvas
            ref={canvas}
            role="img"
            aria-label={`Page ${page} of ${book.pages}`}
            data-drawn={drawn}
            style={{ width: size.width, height: size.height, marginBlock: Math.max(0, (box.height - size.height) / 2) }}
          />
        )}
        {!failed && drawn !== page && <p className="loading" role="status">Opening page {page}</p>}
      </div>
      <footer>
        <button type="button" className="secondary" disabled={page <= 1} onClick={() => go(page - 1)}>Previous</button>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            go(Number.parseInt(typed, 10) || page)
            ;(document.activeElement as HTMLElement | null)?.blur()
          }}
        >
          <input
            type="text"
            inputMode="numeric"
            enterKeyHint="go"
            aria-label="Page number"
            value={typed}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setTyped(e.target.value.replace(/\D/g, '').slice(0, 5))}
            onBlur={() => go(Number.parseInt(typed, 10) || page)}
          />
          <span>of {book.pages}</span>
        </form>
        <button type="button" className="secondary" disabled={page >= book.pages} onClick={() => go(page + 1)}>Next</button>
      </footer>
    </div>
  )
}
