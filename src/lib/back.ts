import { App } from '@capacitor/app'
import { useEffect, useRef } from 'react'

const open: (() => void)[] = []

/** While mounted, the phone's back gesture runs this instead of anything opened earlier. */
export function useBack(handler: () => void, active = true) {
  const latest = useRef(handler)
  useEffect(() => {
    latest.current = handler
  })
  useEffect(() => {
    if (!active) return
    const run = () => latest.current()
    open.push(run)
    return () => void open.splice(open.indexOf(run), 1)
  }, [active])
}

export function listenForBack() {
  void App.addListener('backButton', () => {
    const run = open[open.length - 1]
    if (run) run()
    else void App.minimizeApp()
  })
}
