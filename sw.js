// 画面の部品（ページ・絵・アイコン）だけを端末に置く。撮った写真や声は置かない・送らない。
// 版を上げると、古い版の置き場は消える（activate で削除）。
const V = 'omakase-demo-v4-20261201';
const FILES = ['./', 'index.html', 'gran.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'img/P06.jpg', 'img/P25.jpg', 'img/P30c.jpg', 'img/P33a.jpg', 'img/P36.jpg', 'img/sample.jpg', 'img/ba_before.jpg', 'img/ba_after.jpg', 'img/logo_sample.svg'];
// 見本の動画（img/sample_reel.mp4）は置かない。動画は途中から読む取り方（Range）をするので、ここを通さずにそのまま取る。
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.headers.has('range') || /\.(mp4|mov|m4v|webm)$/i.test(u.pathname)) return;
  // いつもサーバーに新しい版がないか確かめる（ブラウザの一時置き場は通さない）。つながらないときだけ端末にある版を出す。
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
    .then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
