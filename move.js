// 저장 옮기기: 한 판을 글자로 바꿔 파일이나 복사로 내보내고, 다른 기기에서 다시 읽는다. 서버는 쓰지 않는다
const Move = (() => {
  const HEAD = 'WINTER20:', MAX = 30e6;
  const pipe = async (data, S) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(S)).arrayBuffer());
  const b64 = u => { let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); };
  const un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const pack = async q => HEAD + b64(await pipe(new TextEncoder().encode(JSON.stringify(q)), new CompressionStream('gzip')));
  // 게임이 만든 글에는 아래 몇 가지 꾸밈만 있다. 다른 것이 섞인 파일은 열지 않는다
  const clean = v => typeof v === 'string' ? !/[<>]/.test(v.replace(/<\/?(?:b|br|i|p|small)>/g, '')) && !/["'`]\s*on\w+\s*=/i.test(v) : !v || typeof v !== 'object' || Object.entries(v).every(([k, x]) => !/[<>"'`]/.test(k) && clean(x));
  const unpack = async text => {
    const t = String(text).replace(/\s+/g, ''), i = t.indexOf(HEAD); if (i < 0) throw Error('not');
    const u = await pipe(un64(t.slice(i + HEAD.length)), new DecompressionStream('gzip')); if (u.length > MAX) throw Error('big');
    const q = JSON.parse(new TextDecoder().decode(u)); if (!q || typeof q !== 'object' || !q.step || !q.G || !clean(q)) throw Error('bad'); return q;
  };
  const ok = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
  let top = false; try { top = self === self.top; } catch (e) {}
  // 휴대폰은 공유 창, 컴퓨터는 내려받기. 다른 사이트 틀 안에서는 둘 다 막혀 있다
  const canFile = () => top;
  const send = async (text, name) => {
    const f = new File([text], name + '.txt', {type: 'text/plain'});
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({files: [f]})) { try { await navigator.share({files: [f], title: name}); return 'share'; } catch (e) { if (e.name === 'AbortError') return ''; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return 'down';
  };
  return {pack, unpack, clean, ok, canFile, send};
})();
