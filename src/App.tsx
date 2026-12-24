import { useState } from 'react'
import { Goals } from './components/Goals.tsx'
import { Line } from './components/Icon.tsx'
import { Settings } from './components/Settings.tsx'
import { Setup } from './components/Setup.tsx'
import { Today } from './components/Today.tsx'
import { useStore } from './lib/useStore.ts'

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'goals', label: 'Goals' },
  { id: 'setup', label: 'Setup' },
] as const

export default function App() {
  const { state, today, update, problem } = useStore()
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('today')
  const [adding, setAdding] = useState(false)

  const warning = problem && (
    <p className="banner" role="alert">
      {problem === 'save'
        ? 'This browser is not letting the app save. New activity will be lost when you close it.'
        : 'Your saved data could not be read. It was set aside, and you can load a backup.'}
    </p>
  )

  if (!state.ready) {
    return (
      <>
        {warning}
        <Setup
          today={today}
          onDone={(next) => {
            // Ask the browser not to clear the data when space runs low.
            void navigator.storage?.persist?.().catch(() => false)
            update(() => next)
            setTab('today')
          }}
        />
      </>
    )
  }

  return (
    <div className="app">
      {warning}
      {tab === 'today' && (
        <Today
          state={state}
          today={today}
          update={update}
          onAddGoal={() => {
            setTab('goals')
            setAdding(true)
          }}
        />
      )}
      {tab === 'goals' && <Goals state={state} today={today} update={update} adding={adding} setAdding={setAdding} />}
      {tab === 'setup' && <Settings state={state} today={today} update={update} />}
      <nav aria-label="Main">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            <Line name={t.id} />
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
