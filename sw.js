// 인터넷이 없어도 열리게 파일을 챙겨 둔다. 코드는 늘 새것부터, 그림은 챙겨 둔 것부터
const BOX = 'winter-1', own = u => u.origin === location.origin;
const put = async (req, res) => { if (res && res.status === 200) await (await caches.open(BOX)).put(req, res.clone()); return res; };
const fresh = url => fetch(new Request(url, {cache: 'no-cache'}));
self.addEventListener('install', e => e.waitUntil((async () => {
  const res = await fresh('./'), t = await res.clone().text(); await put('./', res);
  await Promise.all([...t.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|webp|webmanifest|png))"/g)].map(m => fresh(m[1]).then(r => put(m[1], r)).catch(() => {})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('winter-') && k !== BOX) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !own(u)) return;
  const code = e.request.mode === 'navigate' || /\.(js|css|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('files.json'), key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const old = await caches.match(key); if (!code && old) return old;
    try { const net = fresh(e.request.url).then(r => put(key, r)); return await (old ? Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]) : net); } catch (x) { return old || Response.error(); }
  })());
});
// 홈 화면에 넣은 사람에게는 그림까지 모두. files.json에는 파일마다 지문이 있어 바뀐 것만 다시 받는다
let busy = false;
self.addEventListener('message', e => { if (e.data !== 'all' || busy) return; busy = true; e.waitUntil((async () => {
  try { const box = await caches.open(BOX), was = await box.match('files-had'), had = was ? await was.json() : {}, list = await (await fresh('files.json')).json();
    for (const f in list) if (had[f] !== list[f]) { const r = await fresh(f); if (r.status === 200) { await box.put(f, r); had[f] = list[f]; await box.put('files-had', new Response(JSON.stringify(had))); } }
  } catch (x) {} busy = false; })()); });
