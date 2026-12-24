import { getDocument, GlobalWorkerOptions, PDFDataRangeTransport, type PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker&url'
import { readPart } from './books.ts'

GlobalWorkerOptions.workerSrc = workerUrl
const asset = (path: string) => new URL(`pdfjs/${path}/`, document.baseURI).href

export interface OpenPdf {
  doc: PDFDocumentProxy
  close: () => void
}

/** Open a stored PDF. Only the parts of the file that a page needs are read. */
export async function openPdf(id: string, size: number): Promise<OpenPdf> {
  let fail: (e: unknown) => void = () => {}
  const failed = new Promise<never>((_, reject) => (fail = reject))
  const range = new PDFDataRangeTransport(size, null)
  range.requestDataRange = (begin, end) => {
    readPart(id, begin, end - begin).then((bytes) => range.onDataRange(begin, bytes), fail)
  }
  const task = getDocument({
    range,
    rangeChunkSize: 512 * 1024,
    disableAutoFetch: true,
    disableStream: true,
    cMapUrl: asset('cmaps'),
    iccUrl: asset('iccs'),
    standardFontDataUrl: asset('standard_fonts'),
    wasmUrl: asset('wasm'),
  })
  const close = () => void task.destroy().catch(() => {})
  try {
    return { doc: await Promise.race([task.promise, failed]), close }
  } catch (e) {
    close()
    throw e
  } finally {
    failed.catch(() => {})
  }
}

export async function drawCover(doc: PDFDocumentProxy): Promise<string> {
  const page = await doc.getPage(1)
  const base = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: 132 / base.width })
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(viewport.width)
  canvas.height = Math.round(Math.min(viewport.height, 264))
  await page.render({ canvas, viewport }).promise
  return canvas.toDataURL('image/jpeg', 0.7)
}
