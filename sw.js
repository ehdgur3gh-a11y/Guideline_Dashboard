/* 인터넷이 끊겨도 열리게: 화면·본문 자료·시설 자료·글꼴을 기기에 담아 둔다(서비스 워커).
   - 올릴 때 tools/publish_gh_pages.sh가 아래 세 줄(BUILD·CORE·IMG)을 채운다. 채우지 않은 이 파일(개발·사내 서버)은 app.js가 등록하지 않는다.
   - CORE: 한 벌로 담는다. 하나라도 받지 못하면 새 벌을 버리고 쓰던 벌을 그대로 쓴다 → 새것과 옛것이 섞이지 않는다.
   - 본문 그림(fig/)과 원문 쪽(pdf-img/): 한 번 본 것만 담는다. PDF는 담지 않는다.
   - 새 벌은 받아만 두고 기다린다. 쓰는 사람이 '새로 고침'을 누르거나 다음에 열 때 바뀐다(app.js의 offlineSetup). */
const BUILD = 'bc7dfeed61';
const CORE = ['','css/app.css?v=f27f2de257','data/data.js?v=9a9107ff7c','data/fac.js?v=142398695d','data/figs.js?v=603e24d018','data/glossary.js?v=968d646364','data/notices.js?v=aa856952f3','fonts/KRCSans-Bold.woff2','fonts/KRCSans-Regular.woff2','img/3d/1-4.1.10_52.webp','img/3d/1-4.2.3_100.webp','img/3d/1-4.3.2_9.webp','img/3d/1-4.3.6_2.webp','img/3d/1-4.5.6_38.webp','img/3d/1-4.6.5_104.webp','img/3d/1-5.7.2_3.webp','img/3d/4-4.4.1_5.webp','img/3d/4-4.8.7_9.webp','img/3d/4-5.6.1_2.webp','img/3d/4-5.9.1_17.webp','img/3d/4-5.9.1_22.webp','img/3d/4-5.9.3_69.webp','img/3d/4-7.3.1_2.webp','img/3d/4-7.3.2_3.webp','img/hero-mobile.jpg','img/hero-wide.jpg','img/icon-180.png','img/icon-180.png?v=b3c367b6d4','img/icon-192.png','img/icon-32.png','img/icon-32.png?v=8773a8ec1c','img/icon.svg','img/icon.svg?v=1676542e05','img/krc-mark.png','img/krc-mark.png?v=9ac382f366','js/app.js?v=4df522b5db','js/calc.js?v=d957b0153f','js/eq.js?v=571f4a7001','js/model3d.js?v=facd4e92b3','js/search.js?v=423bcc360a','js/splash.js?v=3e6eab046a','manifest.webmanifest'];
const IMG = { fig: 'b0f4fa3040', 'pdf-img': '8dc19692ae' };
const PRE = 'krc-guide-';
const CORE_NAME = `${PRE}core-${BUILD}`;
const imgName = (dir) => `${PRE}${dir}-${IMG[dir]}`;
const MAX = { fig: 2000, 'pdf-img': 400 };   // 원문 쪽은 쪽당 약 60KB → 많아야 25MB쯤, 넘으면 먼저 담은 것부터 지운다
const root = new URL('./', self.location).href;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CORE_NAME);
    try {
      const old = (await caches.keys()).filter((k) => k.startsWith(`${PRE}core-`) && k !== CORE_NAME);
      const one = async (path) => {
        const url = root + path;
        // 주소에 ?v=<내용 해시>가 붙은 파일은 바뀌지 않았으면 쓰던 벌에서 옮긴다(본문 자료 1MB를 다시 받지 않게)
        if (path.includes('?v=')) for (const k of old) { const hit = await (await caches.open(k)).match(url); if (hit) { await cache.put(url, hit); return; } }
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok || res.redirected) throw new Error(`${res.status} ${path}`);
        // 막 올린 직후 옛 index.html이 오면 새 파일과 맞지 않는다 → 이번에는 그만두고 다음에 다시
        if (path === '' && !(await res.clone().text()).includes(CORE.find((p) => p.startsWith('js/app.js')))) throw new Error('index.html이 아직 옛것');
        await cache.put(url, res);
      };
      const queue = CORE.slice();
      await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await one(queue.shift()); }));
    } catch (err) { await caches.delete(CORE_NAME); throw err; }
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = new Set([CORE_NAME, imgName('fig'), imgName('pdf-img')]);
    await Promise.all((await caches.keys()).filter((k) => k.startsWith(PRE) && !keep.has(k)).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'use-new') self.skipWaiting(); });

async function image(req, dir) {
  const cache = await caches.open(imgName(dir));
  const hit = await cache.match(req.url);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.status === 200) {
    const copy = res.clone();
    cache.put(req.url, copy).then(async () => { const ks = await cache.keys(); for (let i = 0; i < ks.length - MAX[dir]; i++) await cache.delete(ks[i]); }).catch(() => { /* 자리가 없으면 담지 않는다 */ });
  }
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(root)) return;
  const path = req.url.slice(root.length).replace(/#.*$/, '');
  const dir = path.startsWith('fig/') ? 'fig' : path.startsWith('pdf-img/') ? 'pdf-img' : '';
  if (dir) { e.respondWith(image(req, dir)); return; }
  if (/^(pdf|api)\//.test(path) || path === 'sw.js') return;
  const page = req.mode === 'navigate' && /^(index\.html)?(\?|$)/.test(path);
  e.respondWith((async () => {
    const cache = await caches.open(CORE_NAME);
    return (await cache.match(page ? root : req.url)) || fetch(req);
  })());
});
