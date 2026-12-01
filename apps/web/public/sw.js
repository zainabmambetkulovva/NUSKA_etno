/* global self */
// Makes the site installable as an app. It caches nothing: pages, prices and
// stock are always fresh from the server.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
