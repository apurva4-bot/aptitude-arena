// Newest version first. If there is no internet, the host is down, or it takes over 8 seconds, the saved version opens.
const C = 'arena-2', A = './assets/', FILES = ['./', A + 'app.js', A + 'index.css', A + 'cheetah.svg', A + 'yeseva-one-latin-400-normal.woff2', A + 'lexend-latin-wght-normal.woff2', A + 'figtree-latin-wght-normal.woff2', A + 'jetbrains-mono-latin-wght-normal.woff2', './icon.svg', './manifest.webmanifest', './py/worker.js', './py/skulpt.min.js', './py/skulpt-stdlib.js']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.allSettled(FILES.map(f => c.add(f))))) })
// An older saved copy is deleted only when the new one is complete enough to open the app
self.addEventListener('activate', e => e.waitUntil(caches.open(C).then(async c => { if (await c.match(A + 'app.js') && await c.match('./')) for (const k of await caches.keys()) if (k !== C) await caches.delete(k) }).then(() => clients.claim())))
const saved = async r => (await caches.match(r, { ignoreSearch: true, ignoreVary: true })) || (r.mode === 'navigate' ? caches.match('./', { ignoreVary: true }) : undefined)
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return
  let keep = Promise.resolve(); const net = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); keep = caches.open(C).then(c => c.put(e.request, k)).catch(() => { }) } return r })
  e.waitUntil(net.then(() => keep, () => { }))
  e.respondWith((async () => {
    const late = new Promise(f => setTimeout(f, 8000)), r = await Promise.race([net.catch(() => null), late])
    if (r && (r.ok || r.status < 400 || r.type === 'opaqueredirect')) return r
    return (await saved(e.request)) || r || net.catch(() => Response.error())
  })())
})
