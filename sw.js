/* Duriup Câmbio — 인터넷이 없어도 계산기가 열리게 [KIL 1224 ok].
 * VERSION 은 site/build_site.py 가 파일 내용으로 도장 찍는다(손으로 고치지 않음). 원본 docs/web/sw.js.
 * 화면 파일만 다룬다. 시세·세율(다른 주소 서버)은 건드리지 않음 — 저장 시세와 그 시각 표시는 화면(calculadora.html)이 한다. */
var VERSION = 'cambio-483032bc8c';
var SHELL = ["/", "/kit/duriup-kit.js?v=1421", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/qr-site.svg", "/privacidade/", "/baixar/", "/vet.json"];
var WAIT = 4000; // 신호가 약하면 4초 뒤 저장해 둔 화면으로
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('cambio-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url), nav = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname === '/sw.js') return;
  var key = nav ? u.pathname : e.request.url; // 화면은 ?src= 꼬리표를 떼고 한 벌만
  var saved = function () {
    return caches.match(key).then(function (m) { return m || (nav ? caches.match('/') : undefined); });
  };
  // 인터넷 먼저(새 판이 바로 보임), 안 되면 저장한 것. redirect:manual = /privacidade → /privacidade/ 같은 옮김은 브라우저에 맡김
  var net = fetch(nav ? e.request.url : e.request, nav ? { cache: 'no-cache', redirect: 'manual', credentials: 'same-origin' } : { cache: 'no-cache' }).then(function (r) {
    if (r.ok && r.type === 'basic') { var cp = r.clone(); e.waitUntil(caches.open(VERSION).then(function (c) { return c.put(key, cp); }).catch(function () {})); }
    return r;
  });
  e.respondWith(new Promise(function (done, fail) {
    var over = false, end = function (r) { if (!over) { over = true; clearTimeout(tm); done(r); } };
    var tm = setTimeout(function () { saved().then(function (m) { if (m) end(m); }); }, WAIT);
    net.then(end, function () { saved().then(function (m) { end(m || Response.error()); }, fail); });
  }));
});
