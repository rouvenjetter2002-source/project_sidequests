/* Aufräum-Datei: Diese Seite braucht keinen Service Worker. Falls ein alter auf diesem Gerät sitzt, löscht diese Datei ihn samt Zwischenspeicher. */
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) await caches.delete(k)
      await self.registration.unregister()
      for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url)
    })(),
  )
})
