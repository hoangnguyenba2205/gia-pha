// Cho phép xem gia phả khi mất mạng. Không đụng tới api.github.com (việc sửa luôn cần mạng).
const CACHE = 'gia-pha-v10';
const CORE = ['./', 'index.html', 'css/style.css', 'js/config.js', 'js/lunar.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'data/giapha.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.origin + url.pathname; // bỏ ?v=... để dùng chung một bản lưu
  if (url.pathname.includes('/photos/')) {
    // Ảnh không đổi theo tên file: lấy bản lưu trước, không có mới tải.
    e.respondWith(caches.match(key).then(hit => hit || fetch(req).then(res => { if (res.ok) caches.open(CACHE).then(c => c.put(key, res.clone())); return res; })));
    return;
  }
  // Dữ liệu và code: ưu tiên bản mới trên mạng, mất mạng thì dùng bản đã lưu.
  // no-cache: luôn hỏi lại GitHub Pages (Pages đặt max-age=600 nên trình duyệt hay giữ bản cũ 10 phút).
  e.respondWith(fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key).then(hit => hit || caches.match(url.origin + url.pathname.replace(/[^/]*$/, '') + 'index.html'))));
});
