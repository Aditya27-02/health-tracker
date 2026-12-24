// Keeps the app itself on the phone so that it opens without a connection.
// Activity data never passes through here; it stays in the browser's storage.
const CACHE = 'app-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

// The page lists the files it loaded, since the first visit happens before this worker is active.
self.addEventListener('message', (event) => {
  if (!Array.isArray(event.data)) return
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      const urls = event.data.map((u) => new URL(u, self.registration.scope).href)
      await Promise.all(urls.map((u) => cache.add(u).catch(() => {})))
      for (const old of await cache.keys()) if (!urls.includes(old.url)) await cache.delete(old)
    }),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  const key = request.mode === 'navigate' ? self.registration.scope : request
  const saved = () => caches.match(key, { ignoreVary: true })
  // Pages come from the network first, so that updates arrive. Built files have unique names.
  event.respondWith(
    request.mode === 'navigate'
      ? fetch(request).catch(async () => (await saved()) ?? Response.error())
      : saved().then((hit) => hit ?? fetch(request)),
  )
})
