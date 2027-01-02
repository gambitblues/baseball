// 휴대폰에서 앱처럼: 홈 화면에 넣기, 뒤로 가기, 인터넷 없이 열기. 게임 규칙은 모른다
(() => {
  const $ = id => document.getElementById(id), root = document.documentElement;
  let top = false; try { top = self === self.top; } catch (e) {}
  const web = /^https?:$/.test(location.protocol), app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  root.classList.toggle('app', app);
  if (!top || !web) return;
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { if (app) r.active.postMessage('all'); }).catch(() => {});
  if (app) {
    // 오래 안 열어도 저장이 지워지지 않게 부탁한다
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    // 뒤로 가기: 열린 화면부터 닫고, 닫을 것이 없으면 한 번 더 눌러야 나간다
    const guard = () => history.pushState({g: 1}, '');
    let bye = 0;
    guard();
    addEventListener('popstate', () => {
      const b = [...document.querySelectorAll('#card .go.main[data-a^="pg:"],#card .go[data-a="back"],#card .go[data-a="cancel"]')].at(-1);
      const at = document.body.dataset.page, club = document.querySelector('#bar [data-club]');
      if (at !== 'home' && b) { b.click(); return guard(); }
      if (at !== 'home' && club && club.textContent === '단장실') { club.click(); return guard(); }
      const t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.textContent = '한 번 더 누르면 나가요'; document.body.append(t);
      clearTimeout(bye); bye = setTimeout(() => { t.remove(); guard(); }, 2000);
    });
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
