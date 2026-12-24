import { useCallback, useEffect, useRef, useState } from 'react'
import { type Book, BOOKS_KEY, deleteFile, looksLikePdf, parseBooks, removeStrays, storeFile, titleOf } from './books.ts'
import { newId } from './catalog.ts'

export interface Adding {
  title: string
  part: number
}

const load = () => {
  try {
    return parseBooks(localStorage.getItem(BOOKS_KEY))
  } catch {
    return []
  }
}

export function useBooks() {
  const [books, setBooks] = useState(load)
  const [adding, setAdding] = useState<Adding | null>(null)
  const [problems, setProblems] = useState<string[]>([])
  const current = useRef(books)
  const busy = useRef(false)

  const change = useCallback((next: Book[]) => {
    localStorage.setItem(BOOKS_KEY, JSON.stringify(next))
    current.current = next
    setBooks(next)
  }, [])

  useEffect(() => {
    if (!busy.current) void removeStrays(current.current)
  }, [])

  const add = async (files: File[]) => {
    if (busy.current || !files.length) return
    busy.current = true
    const found: string[] = []
    setProblems([])
    for (const file of files) {
      const title = titleOf(file.name)
      const id = newId()
      setAdding({ title, part: 0 })
      try {
        if (!(await looksLikePdf(file))) {
          found.push(`${title} is not a PDF, so it was not added.`)
          continue
        }
        if (current.current.some((b) => b.title === title && b.size === file.size)) {
          found.push(`${title} is already here.`)
          continue
        }
        await storeFile(id, file, (part) => setAdding({ title, part }))
        const { drawCover, openPdf } = await import('./pdf.ts')
        const { doc, close } = await openPdf(id, file.size)
        try {
          const cover = await drawCover(doc).catch(() => '')
          change([{ id, title, size: file.size, pages: doc.numPages, lastPage: 1, cover }, ...current.current])
        } finally {
          close()
        }
      } catch (e) {
        await deleteFile(id)
        const name = e instanceof Error ? e.name : ''
        found.push(
          name === 'PasswordException'
            ? `${title} is locked with a password. Add a copy without one.`
            : name === 'InvalidPDFException'
              ? `${title} is damaged and could not be opened.`
              : `${title} could not be added. Check that the phone has free space and try again.`,
        )
      }
    }
    setProblems(found)
    setAdding(null)
    busy.current = false
  }

  const remove = (id: string) => {
    change(current.current.filter((b) => b.id !== id))
    void deleteFile(id)
  }

  const setPage = useCallback(
    (id: string, lastPage: number) => change(current.current.map((b) => (b.id === id ? { ...b, lastPage } : b))),
    [change],
  )

  return { books, adding, problems, add, remove, setPage }
}

export type Library = ReturnType<typeof useBooks>
