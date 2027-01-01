// Reuse the highlight chosen by Year. Clip suffixes describe our role, not the venue.
const Broadcast = (() => {
  const get = id => document.getElementById(id);
  const plays = {
    hr:['homer','홈런'], k:['miss','헛스윙 삼진'], bk:['block','만루 블로킹'],
    sv:['pitch','세이브'], sp:['pitch','선발 호투'], cs:['throw','도루 저지'],
    sb:['slide','도루 성공'], e:['error','송구 실책'], dp:['double','병살타'],
    go:['dive','다이빙 캐치'], pitch:['pitch','마운드 승부']
  };
  const legacy = {hr:'hr', k:'pitch', block:'bk', steal:'cs', safe:'sb', err:'e', dp:'dp', out:'go'};
  function match(s, page) {
    if (!s || page || (s.tab || 'now') !== 'now') return;
    const fall = s.step === 'fall', ps = s.ps;
    const q = fall ? (ps.live ? ps.today : ps.last)?.scene :
      s.step === 'month' ? s.se.scene : s.step === 'day' ? s.se.today : null;
    if (!q?.clip) return;
    const day = fall ? ps.today : s.step === 'day' ? q : null;
    const row = !fall && s.G.teams[0].log.find(r => r[0] === q.d);
    const e = q.play || (!fall && s.se.evs?.find(x => x.d === q.d && Year.CLIP(x) === q.clip)) || {};
    const op = e.op ?? (day ? day.h || day.a : fall ? ps.last.op : row?.[1]);
    const home = e.home ?? (day ? day.h === 0 : row?.[2]);
    const final = e.fin || (row && row.slice(3,5));
    const score = final ? (home ? [final[1],final[0]] : final) : day?.sc;
    if (!op || !score) return;
    const [code, side] = q.clip.split('-');
    const defense = side === 'h' ? 0 : op, offense = defense ? 0 : op;
    const type = e.t || legacy[code];
    const [shot, label] = plays[type];
    const runner = type === 'cs' || type === 'sb';
    const attacking = ['hr','sb','k'].includes(type);
    const hero = type === 'k' ? defense : attacking ? offense : defense;
    const city = team => Lg.show(Lg.city(s.G.names[team]));
    const kit = team => Face.letter(s.G.names[team]);
    const player = s.G.ps[['cs','bk'].includes(type) ? e.c : e.id]?.n;
    const prefix = e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : '';
    const result = prefix + (type === 'hr' && e.n === 4 ? '만루 홈런' : e.cg ? '완투' : label);
    const close = Math.abs(score[0] - score[1]) <= 1;
    const tense = !!(prefix || e.full || e.n === 4 && type === 'hr' || close && (fall || e.inn >= 7 || type === 'sv'));
    const venue = Lg.of(s.G.names[home ? 0 : op]);
    const weather = !fall && s.se.m === 3 && !venue.dome ? 'rain' : 'game';
    return {
      type, park: venue.park, turf: 'parks/' + venue.look + '-turf.webp', stadium: 'parks/' + venue.look + '-' + weather + '.webp',
      visitor: kit(home ? op : 0), field: kit(defense), bat: kit(offense), host: kit(home ? 0 : op), dome: !!venue.dome,
      cuts: [[kit(defense), 'eyes'], [kit(offense), runner ? 'run' : 'batter'], [kit(attacking ? offense : defense), shot]],
      stamp: fall ? '가을야구' : Days.short(Days.game(s, q.d)),
      away: city(home ? op : 0), home: city(home ? 0 : op), score, close, tense,
      byline: [e.inn && e.inn + '회' + (offense === (home ? 0 : op) ? '말' : '초'), city(hero), player].filter(Boolean).join(' '),
      result
    };
  }
  // Articulated replay in a fixed 16:9 space. The play is already over in the simulation.
  const colors = {
    T:'#1a3070', S:'#105e93', F:'#7e1938', N:'#493071', L:'#113ba1', P:'#006067',
    B:'#623427', W:'#152249', G:'#b61e31', H:'#542a78', E:'#252342', D:'#007595',
    O:'#132944', R:'#294578', A:'#116c43', K:'#15458e'
  };
  const unit = n => Math.max(0,Math.min(1,n));
  function action(c, bg, m, time) {
    const {type,field,bat} = m;
    const arc = n => Math.sin(Math.PI*n);
    function oval(x,y,w,h,color,angle=0) {
      c.beginPath();
      c.ellipse(x,y,w,h,angle,0,2*Math.PI);
      c.fillStyle = color;
      c.fill();
    }
    function gloss(x,y,w,h,color,angle) {
      const light = c.createRadialGradient(x-w*.3,y-h*.55,0,x,y,Math.max(w,h));
      light.addColorStop(0,'#ffffff68');
      light.addColorStop(.5,'#ffffff00');
      light.addColorStop(1,'#060c2d85');
      oval(x,y,w,h,color,angle);
      oval(x,y,w,h,light,angle);
    }
    function stroke(x,y,X,Y,width,color) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y);
      c.lineCap='round'; c.lineWidth=width; c.strokeStyle=color; c.stroke();
    }
    function ball(x,y,r,dx=0,dy=0) {
      stroke(x,y,x-dx,y-dy,r*1.4,'#fff9');
      gloss(x,y,r,r,'white');
      oval(x-r*.36,y-r*.3,r*.11,r*.5,'#b52832',.4);
    }
    const skin = '#ffc796';
    function glove(x,y) {
      for(let i=-2;i<=2;i++) gloss(x+i*7,y-4+Math.abs(i)*3,9,18,'#984722',i*.24);
      gloss(x,y+7,20,13,'#bc6531');
      oval(x,y,12,9,'#5a2b1a');
    }
    function player(team,x,y,scale,tilt,stride,lift,back,arms,mask=false) {
      c.save();
      c.translate(x,y); c.scale(scale,scale);
      const color = colors[team] || '#153e75';
      oval(6,0,58,9,'#1f140b66');
      for(const d of [-1,1]) {
        const dx = d*(21+stride), dy = -9-(d<0?lift:0);
        gloss(dx,dy,23,11,color,d*.09);
        oval(dx+d*12,dy+1,10,8,'#ecf3ff');
      }
      c.translate(0,-21); c.rotate(tilt);
      gloss(0,-3,29,19,'#f2f5ff');
      gloss(0,-28,35,33,color);
      stroke(-22,-10,22,-10,4,'#10182f');
      c.fillStyle='#fff'; c.textAlign='center'; c.font='italic 900 24px sans-serif';
      c.fillText(team,0,-20);
      gloss(0,-66,57,39,back?'#342434':skin);
      if(!back){
        for(const d of [-1,1]){
          oval(d*19,-61,11,15,'white');
          oval(d*15,-62,5,12,'#12223c');
          oval(d*15-1,-67,2,3,'white');
          stroke(d*7,-72,d*29,-81,5,'#312133');
        }
      }
      gloss(0,-96,59,39,color);
      gloss(back?-22:0,-79,back?39:62,10,color);
      if(!back){
        c.font='italic 900 29px sans-serif'; c.fillStyle='white'; c.fillText(team,0,-91);
      }
      if(mask){
        for(let i=0;i<3;i++)stroke(-46,-65+i*15,46,-65+i*15,4,'#283349');
        for(const d of [-1,1])stroke(39*d,-77,30*d,-27,5,'#283349');
      }
      arms();
      c.restore();
    }
    c.drawImage(bg,0,0,960,540);
    if(time>1.68 && ['dp','go','e','cs','sb'].includes(type)) {
      const u=unit((time-1.68)/1.32), run=unit(u/.54), relay=unit((u-.54)/.46);
      const steal=type==='cs'||type==='sb', dive=type==='go';
      // Cut to the bag. A throw to second beats the runner only on a caught stealing.
      c.drawImage(bg,0,0,960,196,0,0,960,222);
      c.drawImage(bg,0,283,960,35,0,222,960,318);
      c.save();
      c.beginPath();
      c.ellipse(490,389,640,102,0,0,Math.PI*2);
      c.clip();
      c.drawImage(bg,236,396,450,68,0,285,960,210);
      c.restore();
      oval(490,375,53,17,'white');
      if(steal){
        const slide=unit(u/(type==='sb'?.51:.83));
        player(bat,890-345*slide,385,1.24,-1.1*slide,11,7,false,()=>{
          gloss(-44,-28,17,17,skin); gloss(42,-26,16,16,skin);
        });
      }
      const x=steal?423:210+202*run;
      player(field,x,375,1.44,dive?1.07*run:.23*run-.38*arc(relay),12,18*arc(run*3)**2,false,()=>{
        glove(56,-10);
        gloss(-48,-28-58*arc(relay),17,17,skin);
      });
      if(type==='dp') player(field,822,366,1.08,-.18,10,0,false,()=>glove(-48,-32));
      if(run<1) {
        const end=dive?490:504;
        ball(920-(920-end)*run,steal?80+246*run:328-80*arc(run)+(dive?95*run:0),12,55,steal?-36:0);
      } else if(type==='dp') {
        if(relay<.56) ball(360+705*relay,320-64*arc(relay/.56),12,54,0);
        else ball(762-(relay-.56)*1350,320+360*(relay-.56),12,-72,20);
      } else if(!steal&&!dive) {
        ball(360+660*relay,320-420*relay,12,70,-40);
      }
      return;
    }
    const wind=unit(time/.58), fire=unit((time-.58)/.36), pitch=unit((time-.94)/.42);
    const hit=unit((time-1.36)/.48), swing=['hr','k','go','dp','e'].includes(type);
    const turn=swing?unit((time-(type==='k'?1.31:1.19))/.36):0;
    const block=type==='bk'?pitch:0;
    player(field,480+24*block,236,.64,.32*block,8,0,false,()=>glove(0,-13+28*block),true);
    player(bat,571-13*turn,248,.87,-.18+.34*turn,9,12*arc(wind),false,()=>{
      const x=-33-9*arc(turn), y=-25-22*arc(turn);
      const angle=-.78-4.46*Math.sin(1.45*turn);
      const X=x+128*Math.cos(angle), Y=y+128*Math.sin(angle);
      stroke(x,y,X,Y,10,'#44251e');
      stroke((x+X)/2,(y+Y)/2,X,Y,17,'#efbd74');
      gloss(x,y,17,17,skin); gloss(x+14,y+5,16,16,skin);
    });
    // Release point is transformed with the pitching shoulder.
    let origin;
    player(field,198+59*fire,468-30*fire,1.78,-.22*wind+.74*fire,11*fire,52*arc(unit(time/.93)),true,()=>{
      const x=50+27*arc(fire)-32*fire+42*pitch, y=-26-78*wind-28*arc(fire)-12*fire+76*pitch;
      glove(-44,-27-18*wind+19*fire);
      gloss(x,y,18,18,skin);
      origin=c.getTransform().transformPoint({x:x+7-42*pitch,y:y-10-76*pitch});
      if(!pitch)ball(x+7,y-10,9);
    });
    if(pitch>0 && !hit) {
      const tx=type==='bk'?503:485, ty=type==='bk'?231:189;
      ball(origin.x+(tx-origin.x)*pitch,origin.y+(ty-origin.y)*pitch-22*arc(pitch),15-8*pitch,4,18);
    } else if(hit && swing && type!=='k') {
      const homer=type==='hr';
      ball(485+(homer?405:480)*hit,189+(homer?-310:172)*hit-85*arc(hit),8+10*hit,74,homer?-56:25);
    }
  }
  let raf, backdrop;
  function stopMotion() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    get('motion')?.remove();
  }
  function animate() {
    if (!backdrop?.naturalWidth || manual()) return;
    const canvas = document.createElement('canvas');
    canvas.width = 960; canvas.height = 540; canvas.id = 'motion';
    canvas.setAttribute('aria-hidden','true');
    const c = canvas.getContext('2d',{alpha:false});
    if (!c) return;
    get('tv').append(canvas);
    const start = performance.now(), m = current;
    let last = -100;
    function next(now) {
      if (current !== m || manual()) return stopMotion();
      if (now-last >= 32) {
        action(c, backdrop, m, (now-start)/1000);
        last = now;
      }
      raf = requestAnimationFrame(next);
    }
    next(start);
  }
  let current, timer, frame = 0;
  const manual = () => matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  function cut(index) {
    clearTimeout(timer);
    const tv = get('tv'), button = get('again');
    stopMotion();
    frame = index;
    tv.dataset.shot = ['park','plate','duel','result'][index];
    button.textContent = index === 3 ? '다시 보기' : manual() ? '다음 장면' : '건너뛰기';
    if (index < 3 && !manual()) {
      const times = current.tense ? [1250,2350,1200] : [950,1850,750];
      if (index === 2) {
        timer = setTimeout(() => {
          animate();
          const long = ['dp','go','e','cs','sb'].includes(current.type);
          timer = setTimeout(() => cut(3), raf ? (long ? 3000 : 1840) : 0);
        }, times[index]);
      } else timer = setTimeout(() => cut(index + 1), times[index]);
    }
  }
  function replay() {
    if (!current) return;
    cut(frame === 3 ? 0 : manual() ? frame + 1 : 3);
  }
  const pic = src => {
    const img = new Image();
    img.alt = '';
    img.src = src;
    return img;
  };
  const game = (kit, view) => pic('photos/game/' + kit + '-' + view + '.webp');
  function show(s, page) {
    const m = match(s, page), tv = get('tv'), clip = get('clip'), board = get('score');
    tv.hidden = board.hidden = !m;
    if (!m) {
      clearTimeout(timer);
      stopMotion();
      current = null;
      get('camera')?.remove();
      clip.replaceChildren();
      return;
    }
    if (JSON.stringify(current) === JSON.stringify(m)) return;
    clearTimeout(timer);
    current = m;
    board.classList.toggle('close', m.close);
    board.replaceChildren(...[m.stamp + ' 종료', m.away, m.score.join(' : '), m.home].map((value,i) => {
      const span = document.createElement('span');
      span.textContent = value;
      const letter = i === 1 ? m.visitor : i === 3 ? m.host : '';
      if (letter) span.prepend(pic('photos/mark-' + letter + '.svg'));
      return span;
    }));
    clip.className = m.tense ? 'tense' : '';
    const call = document.createElement('div');
    call.className = 'call';
    for (const value of [m.byline, m.result]) {
      const line = document.createElement('b');
      line.textContent = value;
      call.append(line);
    }
    const shots = m.cuts.map(pair => game(...pair));
    clip.replaceChildren(...shots, call);
    get('camera')?.remove();
    const camera = document.createElement('div');
    camera.id = 'camera';
    const park = pic(m.stadium), plate = game(m.bat, m.dome ? 'indoor' : 'plate'), field = game(m.field, 'field'), sign = game(m.host, 'field');
    sign.className = 'sign';
    const venue = document.createElement('b');
    venue.textContent = m.park;
    const duel = document.createElement('b');
    duel.textContent = m.byline;
    const turf = pic(m.turf);
    camera.append(park, plate, turf, field, sign, venue, duel);
    tv.prepend(camera);
    get('again').hidden = false;
    cut(manual() ? 3 : 0);
    if (!manual()) {
      clearTimeout(timer);
      backdrop ||= pic('photos/rooms/live.webp');
      // Don't spend the first cut waiting for cold images. Skip failed cameras.
      Promise.all([park,plate,turf,field,sign,...shots].map(img => img.decode())).then(() => {
        if (current === m && frame === 0) cut(0);
      }).catch(() => { if (current === m && frame === 0) cut(3); });
    }
  }
  return {match, show, replay};
})();
