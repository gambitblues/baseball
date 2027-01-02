// 저장 칸 셋. 하는 판은 ui.js가 누를 때마다 저절로 저장하고, 여기는 따로 남겨 두는 판이다. 한 판이 1MB를 넘어 IndexedDB에 둔다
const Saves = (() => {
  const N = 3, DB = 'winter20', list = Array(N).fill(null); let db = null, ok = true, read = false;
  const open = () => db || (db = new Promise((yes, no) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('slot', {keyPath: 'n'}); q.onsuccess = () => yes(q.result); q.onerror = () => no(q.error); }));
  const run = async (mode, f) => { const d = await open(); return new Promise((yes, no) => { const t = d.transaction('slot', mode), q = f(t.objectStore('slot')); t.oncomplete = () => yes(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  // 처음에 한 번: 칸마다 무엇이 들어 있는지
  const load = async () => { try { for (let n = 1; n <= N; n++) { const x = await run('readonly', o => o.get(n)); list[n - 1] = x ? x.meta : null; } } catch (e) { ok = false; } read = true; return list; };
  const put = async (n, meta, z) => { await run('readwrite', o => o.put({n, meta, z})); list[n - 1] = meta; };
  const get = async n => { const x = await run('readonly', o => o.get(n)); return x && x.z; };
  return {N, list, load, put, get, ok: () => ok, read: () => read};
})();
