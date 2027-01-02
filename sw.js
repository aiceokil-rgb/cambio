/* Duriup Câmbio — 새 판은 [업데이트]를 누를 때 들어가고, 인터넷이 없어도 계산기가 열리게 [KIL 1224·1227].
 * v 와 아래 "내용" 줄은 site/build_site.py 가 도장 찍는다(손으로 고치지 않음). 원본 docs/web/sw.js.
 * v = docs/web/novidades.json 맨 앞 판. 화면이 바뀌었는데 판을 안 올리면 빌드가 멈춘다.
 * 화면 파일만 다룬다. 시세·세율(다른 주소 서버)은 건드리지 않음 — 저장 시세와 그 시각 표시는 화면(calculadora.html)이 한다. */
// 내용 cambio-bed23009f9   (옛 방식으로 켜 둔 화면은 이 글자를 보고 "새 버전" 띠를 띄움)
importScripts('/kit/dk-sw.js?v=1810');
dkSW({
  app: 'cambio', v: '1.7.10',
  // 페이지가 실제로 부르는 주소 그대로(?v 포함)
  shell: ["/", "/index.html", "/kit/duriup-kit.js?v=1810", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/qr-site.svg", "/privacidade/", "/baixar/"],
  old: function (k) { return /^cambio-[0-9a-f]{10}$/.test(k); }, // 옛 판 캐시만 지움(cambio-data 는 남김)
  live: function (u) { return u.pathname === '/vet.json'; }      // 다달이 바뀌는 자료 — 판에 묶지 않음(아래에서 처리)
});

// vet.json: 인터넷 먼저, 끊기면 마지막으로 받은 것
var DATA = 'cambio-data';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(DATA).then(function (c) { return c.add(new Request('/vet.json', { cache: 'reload' })); }).catch(function () {}));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname !== '/vet.json') return; // 그 밖은 dk-sw 몫
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (r) {
    if (r.ok) { var cp = r.clone(); e.waitUntil(caches.open(DATA).then(function (c) { return c.put('/vet.json', cp); }).catch(function () {})); }
    return r;
  }).catch(function () { return caches.match('/vet.json').then(function (m) { return m || Response.error(); }); }));
});
