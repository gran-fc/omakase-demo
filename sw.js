// 画面の部品（ページ・絵・アイコン）だけを端末に置く。撮った写真や声は置かない・送らない。
// 版を上げると、古い版の置き場は消える（activate で削除）。
const V = 'omakase-demo-v7-20261204o2';
const FILES = ['./',
  'index.html',
  'gran.html',
  'gallery.html',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-512.png',
  'fonts/ShipporiMincho-Regular.woff2',
  'fonts/ShipporiMincho-Medium.woff2',
  'fonts/ShipporiMincho-Bold.woff2',
  'fonts/NotoSansJP-Regular.woff2',
  'fonts/NotoSansJP-Medium.woff2',
  'fonts/NotoSansJP-Bold.woff2',
  'img/rec_avatar_top.webp',
  'img/rec_avatar_shop.webp',
  'img/rec_home1.webp',
  'img/rec_home2.webp',
  'img/rec_list_a.webp',
  'img/rec_list_b.webp',
  'img/rec_list_c.webp',
  'img/rec_list_d.webp',
  'img/rec_list_e.webp',
  'img/rec_list_f.webp',
  'img/rec_detail_1.webp',
  'img/rec_detail_2.webp',
  'img/rec_detail_3.webp',
  'img/satsuei_01.webp',
  'img/satsuei_02.webp',
  'img/satsuei_03.webp',
  'img/satsuei_04.webp',
  'img/satsuei_05.webp',
  'img/P06.jpg',
  'img/P25.jpg',
  'img/P30c.jpg',
  'img/P33a.jpg',
  'img/P36.jpg',
  'img/sample.jpg',
  'img/ba_before.jpg',
  'img/ba_after.jpg',
  'img/logo_sample.svg',
  'img/d01_nemu_fv.webp',
  'img/d01_nemu_sq.webp',
  'img/d02_miel_fv.webp',
  'img/d02_miel_sq.webp',
  'img/d03_suiface_fv.webp',
  'img/d03_suiface_sq.webp',
  'img/d04_nagi_fv.webp',
  'img/d04_nagi_sq.webp',
  'img/d05_lilas_fv.webp',
  'img/d05_lilas_sq.webp',
  'img/d06_sera_fv.webp',
  'img/d06_sera_sq.webp',
  'img/d07_irolash_fv.webp',
  'img/d07_irolash_sq.webp',
  'img/d08_ecru_fv.webp',
  'img/d08_ecru_sq.webp',
  'img/d09_etoile_fv.webp',
  'img/d09_etoile_sq.webp',
  'img/d10_hadanote_fv.webp',
  'img/d10_hadanote_sq.webp'];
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
  // ページ（HTML）は、いつもサーバーに新しい版がないか確かめる。つながらないときだけ端末にある版を出す。
  // 写真やアイコンは、端末にある版をすぐ出す。無いときだけサーバーから取って置く。
  // v4 では写真が取れなかったときにページ（index.html）を写真の代わりに返していたため、写真の場所が白くなるおそれがあった。v5 ではページを返すのはページの読み込みのときだけにした。
  const isPage = e.request.mode === 'navigate' || /\.html$/i.test(u.pathname) || u.pathname.endsWith('/');
  const net = () => fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
    .then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(e.request.url, c)); } return r; });
  if (isPage) {
    e.respondWith(net().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || net()).catch(() => fetch(e.request)));
  }
});
