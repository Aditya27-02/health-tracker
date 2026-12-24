import { Capacitor } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'

/** A PDF the owner added. The file itself is in the app's private folder. */
export interface Book {
  id: string
  title: string
  size: number
  pages: number
  lastPage: number
  /** Small picture of the first page. */
  cover: string
}

export const BOOKS_KEY = 'health-tracker:books:v1'
const FOLDER = 'books'
const directory = Directory.Data
// In a browser (`npm run dev`) files are kept as text, and always read whole.
const onPhone = Capacitor.isNativePlatform()
// A multiple of 3, so that each piece is complete base64.
const PIECE = 3 * 1024 * 1024

export const pathOf = (id: string) => `${FOLDER}/${id}.pdf`

export function parseBooks(text: string | null): Book[] {
  try {
    const list: unknown = JSON.parse(text ?? '[]')
    if (!Array.isArray(list)) return []
    return list.filter(
      (b): b is Book =>
        typeof b === 'object' &&
        b !== null &&
        /^[\w-]{1,100}$/.test(b.id) &&
        typeof b.title === 'string' &&
        typeof b.cover === 'string' &&
        [b.size, b.pages, b.lastPage].every((n) => Number.isInteger(n) && n > 0) &&
        b.lastPage <= b.pages,
    )
  } catch {
    return []
  }
}

export const titleOf = (fileName: string) => fileName.replace(/\.pdf$/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').trim() || 'Untitled PDF'

export async function looksLikePdf(file: Blob): Promise<boolean> {
  const head = new TextDecoder('latin1').decode(await file.slice(0, 1024).arrayBuffer())
  return head.includes('%PDF-')
}

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

/** Copy a file into the app piece by piece, so that large PDFs do not fill the memory. */
export async function storeFile(id: string, file: Blob, onProgress: (part: number) => void) {
  const path = pathOf(id)
  for (let at = 0; at < file.size; at += PIECE) {
    const data = await toBase64(file.slice(at, at + PIECE))
    if (at === 0) await Filesystem.writeFile({ path, directory, data, recursive: true })
    else await Filesystem.appendFile({ path, directory, data })
    onProgress(Math.min(1, (at + PIECE) / file.size))
  }
  if (!onPhone) return
  const { size } = await Filesystem.stat({ path, directory })
  if (size !== file.size) throw new Error('The copy is incomplete')
}

export async function readPart(id: string, offset: number, length: number): Promise<Uint8Array> {
  const { data } = await Filesystem.readFile({ path: pathOf(id), directory, offset, length })
  if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer())
  const text = atob(data)
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i)
  return onPhone ? bytes : bytes.slice(offset, offset + length)
}

export const deleteFile = (id: string) => Filesystem.deleteFile({ path: pathOf(id), directory }).catch(() => {})

/** Remove copies that were cut off, for example when the app was closed during an import. */
export async function removeStrays(books: Book[]) {
  try {
    const { files } = await Filesystem.readdir({ path: FOLDER, directory })
    const known = new Set(books.map((b) => `${b.id}.pdf`))
    await Promise.all(files.filter((f) => !known.has(f.name)).map((f) => deleteFile(f.name.replace(/\.pdf$/, ''))))
  } catch {
    // Nothing has been added yet.
  }
}
