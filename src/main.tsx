import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/overpass/wght.css'
import fontFile from '@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2?url'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js')
      const { active } = await navigator.serviceWorker.ready
      const built = [...document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>('script[src], link[rel=stylesheet]')].map(
        (el) => ('src' in el ? el.src : el.href),
      )
      active?.postMessage([...new Set(['./', './manifest.webmanifest', './icon-192.png', new URL(fontFile, document.baseURI).href, ...built])])
    } catch {
      // The app works without it, only not offline.
    }
  })
}
