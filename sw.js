// ponytail: stale-while-revalidate for everything; bump V only to purge old files.
const V = 'phd-v2';
const FILES = [
  './', 'index.html', 'jozve-amar.html', 'jozve-riazi.html', 'jozve-eslami.html', 'jozve-mabani.html',
  'jozve-mis-km.html', 'jozve-zaban.html', 'loghat-zaban.html',
  'index.v2.html', 'jozve-amar.v2.html', 'jozve-mabani.v2.html', 'jozve-eslami.v2.html', 'jozve-mis-km.v2.html', 'barname.html',
  'app.js', 'manifest.webmanifest', 'icon.svg', 'icon-512.png', 'DanaVF.woff',
  ...['1403', '1404', '1405'].flatMap(y => ['q', 'a', 'zq', 'za'].map(n => `${y}/${n}.pdf`)),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
