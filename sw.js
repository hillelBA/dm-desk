const FILES = ["/dm-desk/assets/die-Cd4Ni1Yk.svg","/dm-desk/assets/journal-vhnofsT4.jpg","/dm-desk/assets/valley-CrTRTIj8.jpg","/dm-desk/assets/walnut-pvGay959.jpg","/dm-desk/assets/spine-BiYxn6jA.jpg","/dm-desk/assets/index-CpEo4MhO.css","/dm-desk/assets/storage-VYIIidQt.js","/dm-desk/assets/index-DL5AZESj.js","/dm-desk/index.html","/dm-desk/desk.svg","/dm-desk/desk.webmanifest"], BUILD_ID = "5c6c40c33ab28fad308a2b74c457756ed8cd4ff22499dcea39dfd316a644d2f6"
// Vite inserts an immutable list of build files and its cache name.
const base = new URL(self.registration.scope).pathname
const prefix = base === '/' ? 'dm-desk-shell-' : 'dm-desk-project-'+encodeURIComponent(base)+'-'
const name = prefix + BUILD_ID

self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(FILES)))
})

// Wait for existing sessions to close before retiring the previous shell.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const navigation = request.mode === 'navigate' && [base, base+'index.html'].includes(url.pathname)
  if (!navigation && !FILES.includes(url.pathname)) return
  event.respondWith((async () => {
    const cache = await caches.open(name)
    if (navigation) {
      // Development and preview can share the same local origin.
      try {
        const response = await fetch(request)
        if (response.ok) return response
      } catch { /* The local server may be stopped. */ }
    }
    return (await cache.match(navigation ? base+'index.html' : url.pathname)) ?? fetch(request)
  })())
})
