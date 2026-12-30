/* 인터넷이 끊겨도 열리게: 화면·본문 자료·시설 자료·글꼴을 기기에 담아 둔다(서비스 워커).
   - 올릴 때 tools/publish_gh_pages.sh가 아래 세 줄(BUILD·CORE·IMG)을 채운다. 채우지 않은 이 파일(개발·사내 서버)은 app.js가 등록하지 않는다.
   - CORE: 한 벌로 담는다. 하나라도 받지 못하면 새 벌을 버리고 쓰던 벌을 그대로 쓴다 → 새것과 옛것이 섞이지 않는다.
   - 본문 그림(fig/)과 원문 쪽(pdf-img/): 한 번 본 것만 담는다. PDF는 담지 않는다.
   - 새 벌은 받아만 두고 기다린다. 쓰는 사람이 '새로 고침'을 누르거나 다음에 열 때 바뀐다(app.js의 offlineSetup). */
const BUILD = '';
const CORE = [];
const IMG = { fig: '', 'pdf-img': '' };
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
