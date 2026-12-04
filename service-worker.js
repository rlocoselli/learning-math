const CACHE = 'learning-studio-shell-v1';
const SHELL = [
  '/', '/index.html', '/games.html', '/chess.html', '/brain.html', '/privacy.html',
  '/styles.css', '/app.js', '/french-curriculum.js', '/site-shell.js', '/auth.js',
  '/arithmetic-game.js', '/games.js', '/chess-game.js', '/brain-games.js',
  '/vendor/chess.js/chess.js', '/assets/app/icon-192.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(request).then(response => response || caches.match('/index.html'))));
    return;
  }
  if (!SHELL.includes(url.pathname)) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
