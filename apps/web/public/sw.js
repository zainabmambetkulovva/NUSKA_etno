/* global self */
// Makes the site installable as an app. It caches nothing and has no fetch
// handler (an empty one only slows navigation): pages, prices and stock are
// always fresh from the server.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
