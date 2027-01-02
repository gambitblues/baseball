// 인터넷이 없어도 열리게 파일을 챙겨 둔다. 코드는 늘 새것부터, 그림은 챙겨 둔 것부터. 그림은 이름이 같아도 바뀔 수 있어서 열 때마다 지문을 견준다
const BOX = 'winter-2', own = u => u.origin === location.origin;
const put = async (req, res) => { if (res && res.status === 200) try { await (await caches.open(BOX)).put(req, res.clone()); } catch (x) {} return res; };
const fresh = url => fetch(new Request(url, {cache: 'no-cache'}));
// 게임을 열 때: 지난번과 지문이 달라진 파일은 챙겨 둔 것을 버린다. 그러면 새 그림을 받는다
let ready = Promise.resolve();
const sweep = async () => { try {
  const box = await caches.open(BOX), list = await (await fresh('files.json')).json(), was = await box.match('files-seen'), seen = was ? await was.json() : null; if (!list || !Object.keys(list).length) return;
  if (seen) { const old = Object.keys(seen).filter(f => seen[f] !== list[f] && !/\.(js|css|html)$/.test(f)); await Promise.all(old.map(f => box.delete(f))); }
  await box.put('files-seen', new Response(JSON.stringify(list)));
} catch (x) {} };
self.addEventListener('install', e => e.waitUntil((async () => {
  const res = await fresh('./'), t = await res.clone().text(); await put('./', res);
  await Promise.all([...t.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|webp|webmanifest|png))"/g)].map(async m => { const code = /\.(js|css)$/.test(m[1]); try { const r = await fresh(m[1]); if (code && r.status !== 200) throw 0; await put(m[1], r); } catch (x) { if (code) throw Error(m[1]); } }));          // 코드가 하나라도 빠지면 이번 설치는 없던 일로 하고 다음에 다시 한다
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('winter-') && k !== BOX) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !own(u)) return;
  const code = e.request.mode === 'navigate' || /\.(js|css|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('files.json'), key = e.request.mode === 'navigate' ? './' : e.request;
  if (e.request.mode === 'navigate') e.waitUntil(ready = sweep());
  e.respondWith((async () => {
    if (!code) await Promise.race([ready, new Promise(ok => setTimeout(ok, 2500))]);
    const old = await caches.match(key); if (!code && old) return old;
    try { const net = fresh(e.request.url).then(r => put(key, r)); return await (old ? Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]) : net); } catch (x) { return old || Response.error(); }
  })());
});
// 홈 화면에 넣은 사람에게는 그림까지 모두. files.json에는 파일마다 지문이 있어 바뀐 것만 다시 받는다
let busy = false;
self.addEventListener('message', e => { if (e.data !== 'all' || busy) return; busy = true; e.waitUntil((async () => {
  try { const box = await caches.open(BOX), was = await box.match('files-had'), had = was ? await was.json() : {}, list = await (await fresh('files.json')).json();
    for (const f in list) if (had[f] !== list[f] || !await box.match(f)) try { const r = await fresh(f); if (r.status === 200) { await box.put(f, r); had[f] = list[f]; await box.put('files-had', new Response(JSON.stringify(had))); } } catch (x) { if (x && x.name === 'QuotaExceededError') break; }          // 하나가 안 와도 나머지는 받는다
  } catch (x) {} busy = false; })()); });
