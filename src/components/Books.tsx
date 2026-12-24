import { useRef, useState } from 'react'
import type { Book } from '../lib/books.ts'
import type { Library } from '../lib/useBooks.ts'
import { Dialog } from './Dialog.tsx'
import { Line } from './Icon.tsx'

const sizeText = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0)} MB`)

export function Books({ library, onOpen }: { library: Library; onOpen: (book: Book) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [removing, setRemoving] = useState<Book | null>(null)
  const { books, adding, problems } = library
  return (
    <main className="page">
      <h1>PDFs</h1>
      {!books.length && !adding && <p>Add your training and nutrition PDFs. They are copied into the app and open without internet.</p>}
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])]
          e.target.value = ''
          void library.add(files)
        }}
      />
      <button type="button" className="primary" disabled={!!adding} onClick={() => input.current?.click()}>
        Add PDFs
      </button>
      {adding && (
        <div className="note" role="status">
          <p>Adding {adding.title}</p>
          <div className="bar"><i style={{ width: `${Math.round(adding.part * 100)}%` }} /></div>
        </div>
      )}
      {problems.map((p) => <p key={p} className="error" role="alert">{p}</p>)}
      <ul className="rows">
        {books.map((b) => (
          <li key={b.id} className="book">
            <button type="button" className="pick" onClick={() => onOpen(b)}>
              {b.cover ? <img src={b.cover} alt="" /> : <Line name="books" />}
              <span>
                <strong>{b.title}</strong>
                <small>{b.lastPage > 1 ? `Page ${b.lastPage} of ${b.pages}` : `${b.pages} ${b.pages === 1 ? 'page' : 'pages'}`}, {sizeText(b.size)}</small>
              </span>
            </button>
            <button type="button" className="icon-button" aria-label={`Remove ${b.title}`} onClick={() => setRemoving(b)}>
              <Line name="close" size={20} />
            </button>
          </li>
        ))}
      </ul>
      {removing && (
        <Dialog title="Remove this PDF?" onClose={() => setRemoving(null)}>
          <p>{removing.title} will be removed from the app. Your original file stays where it is.</p>
          <div className="actions">
            <button type="button" className="secondary" onClick={() => setRemoving(null)}>Keep it</button>
            <button
              type="button"
              className="danger"
              onClick={() => {
                library.remove(removing.id)
                setRemoving(null)
              }}
            >
              Remove
            </button>
          </div>
        </Dialog>
      )}
    </main>
  )
}
