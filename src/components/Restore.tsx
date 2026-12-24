import { useRef, useState } from 'react'
import { parseState } from '../lib/storage.ts'
import type { AppState } from '../lib/types.ts'
import { Dialog } from './Dialog.tsx'

export function RestoreButton({ onRestore }: { onRestore: (state: AppState) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [found, setFound] = useState<AppState | null>(null)
  const [error, setError] = useState('')
  return (
    <div className="stack">
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          const state = parseState(await file.text().catch(() => ''))
          setFound(state?.ready ? state : null)
          setError(state?.ready ? '' : 'That file is not a backup from this app, or it is damaged. Nothing was changed.')
        }}
      />
      <button type="button" className="secondary" onClick={() => input.current?.click()}>Load a backup</button>
      {error && <p className="error" role="alert">{error}</p>}
      {found && (
        <Dialog title="Use this backup?" onClose={() => setFound(null)}>
          <p>
            This backup has {found.logs.length} logged {found.logs.length === 1 ? 'activity' : 'activities'} and {found.goals.length}{' '}
            {found.goals.length === 1 ? 'goal' : 'goals'}. It replaces what is in the app now.
          </p>
          <div className="actions">
            <button type="button" className="secondary" onClick={() => setFound(null)}>Cancel</button>
            <button
              type="button"
              className="primary"
              onClick={() => {
                onRestore(found)
                setFound(null)
              }}
            >
              Use this backup
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
