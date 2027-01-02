// 휴대폰에서 앱처럼: 홈 화면에 넣기, 뒤로 가기, 인터넷 없이 열기. 게임 규칙은 모른다
(() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  let top = false; try { top = self === self.top; } catch (e) {}
  const web = /^https?:$/.test(location.protocol), app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  root.classList.toggle('app', app);
  // 뒤로 가기: 화면 끝에서 밀거나 뒤로 단추를 누르면 전 단계로 간다. 갈 곳이 없으면 한 번 더 눌러야 나간다.
  // 브라우저에서 열었을 때도 켠다. 꺼 두면 게임 밖 빈 화면으로 나가 버린다
  // 홈 화면에 넣은 아이폰에서는 켜지 않는다. 아이폰은 기록을 쌓는 순간의 화면을 찍어 두었다가 밀 때 그 사진을 보여 준다.
  // 그래서 밀면 빈 화면이 떴다. 기록이 없으면 아이폰이 끼어들지 않고 turn.js의 밀기만 남는다
  if (top && navigator.standalone !== true) {
    const guard = () => { try { if (!history.state || history.state.g !== 1) history.pushState({g: 1}, ''); } catch (e) {} };
    let bye = 0;
    addEventListener('pointerup', () => { if (!bye) guard(); }); addEventListener('keydown', () => { if (!bye) guard(); });
    addEventListener('popstate', e => {
      if (e.state && e.state.g === 1) return;
      const b = [...document.querySelectorAll('#card .go[data-a="back"],#card .go[data-a="cancel"]')].at(-1);
      if (b) { b.click(); return guard(); }
      if (globalThis.__back && globalThis.__back()) return guard();
      const t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.textContent = '한 번 더 누르면 나가요'; document.body.append(t);
      bye = setTimeout(() => { bye = 0; t.remove(); guard(); }, 2000);
    });
  }
  if (!top || !web) return;
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { if (app) r.active.postMessage('all'); }).catch(() => {});
  if (app) {
    // 오래 안 열어도 저장이 지워지지 않게 부탁한다
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    return;
  }
  const phone = matchMedia('(pointer:coarse)').matches, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const box = document.createElement('div'); box.id = 'install'; box.hidden = true;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'go'; b.innerHTML = '<span>홈 화면에 앱으로 넣기</span>';
  const p = document.createElement('p'); p.hidden = true; p.setAttribute('role', 'status'); p.textContent = '공유 단추를 누르고 ‘홈 화면에 추가’를 골라 주세요.';
  box.append(b, p); $('desk').append(box);
  let ask = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (phone) box.hidden = false; });
  addEventListener('appinstalled', () => { box.hidden = true; });
  if (apple && phone) box.hidden = false;
  b.addEventListener('click', async () => { if (!ask) { p.hidden = false; return; } const q = ask; ask = null; q.prompt(); try { await q.userChoice; } catch (e) {} box.hidden = true; });
})();
