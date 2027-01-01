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
    const pitcher = type==='hr' ? e.v : ['k','bk','sp','sv'].includes(type) ? e.id : null;
    const host=kit(home ? 0 : op), visitor=kit(home ? op : 0);
    // Keep dark navy and red alternates apart from similar road jerseys.
    const clash = {T:'G',W:'G',G:'TWOER',N:'H'}[host]?.includes(visitor);
    const weather = !fall && s.se.m === 3 && !venue.dome ? 'rain' : 'game';
    return {
      pitcherNo: s.G.ps[pitcher]?.no,
      homeKit: !fall && !clash && Number.isInteger(q.d) && (q.d+1)%6===0 ? 'alt' : 'home',
      type, park: venue.park, turf: 'parks/' + venue.look + '-turf.webp', stadium: 'parks/' + venue.look + '-' + weather + '.webp',
      visitor, field: kit(defense), bat: kit(offense), host, dome: !!venue.dome,
      cuts: [[kit(defense), 'eyes'], [kit(offense), runner ? 'run' : 'batter'], [kit(attacking ? offense : defense), shot]],
      stamp: fall ? '가을야구' : Days.short(Days.game(s, q.d)),
      away: city(home ? op : 0), home: city(home ? 0 : op), score, close, tense,
      byline: [e.inn && e.inn + '회' + (offense === (home ? 0 : op) ? '말' : '초'), city(hero), player].filter(Boolean).join(' '),
      result
    };
  }
  // Articulated replay in a fixed 16:9 space. The play is already over in the simulation.
  // Use the fixture's day, not the current calendar or the attacking side.
  const styleFor = (m,team) => team===m.host ? m.homeKit : 'road';
  const badges = new Map();
  function cloth(c,k,x,y,w,h) {
    c.fillStyle=k.body;
    c.fillRect(x,y,w,h);
    if(k.spacing){
      const step=w*k.spacing/115;
      c.fillStyle=k.ink;
      c.globalAlpha=.44;
      for(let i=x;i<x+w;i+=step) {
        c.fillRect(i,y,Math.max(.7,w/65),h);
        if(k.cut==='twin') c.fillRect(i+step*.36,y,.75,h);
      }
      c.globalAlpha=1;
    }
    c.fillStyle=k.trim;
    c.beginPath();
    if(k.cut==='sash'){
      c.moveTo(x,y+h); c.lineTo(x+w,y); c.lineTo(x+w,y+h*.18); c.lineTo(x,y+h*1.18);
    }else if(k.cut==='wave'){
      c.moveTo(x,y+h*.62); c.quadraticCurveTo(x+w*.36,y+h,x+w,y+h*.66);
      c.quadraticCurveTo(x+w*.44,y+h*1.16,x,y+h*.8);
    }else if(['yoke','wing'].includes(k.cut)){
      c.moveTo(x,y); c.lineTo(x+w,y); c.lineTo(x+w,y+h*.27);
      c.lineTo(x+w*.5,y+h*.1); c.lineTo(x,y+h*.27);
    }
    c.fill();
  }
  function patch(c,team,x,y,r){
    const emblem=badges.get(team);
    if(!emblem?.naturalWidth) return;
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2);
    c.fillStyle='white'; c.fill();
    c.strokeStyle='#122546'; c.lineWidth=r*.13; c.stroke();
    c.drawImage(emblem,x-r,y-r,2*r,2*r);
  }
  // Visible fabric in each illustrated pose. Masks leave gloves, faces and belts clear.
  const poses={
    plate:['M350 208Q345 189 359 181L371 176Q367 190 392 192L397 204Z',347,175,51,36,381,183,6],
    batter:['M82 168Q113 165 152 172Q173 183 163 211Q158 179 93 186Z',81,165,86,46,151,184,9],
    homer:['M57 103Q61 99 70 101L73 119L103 117L109 130L64 139Q63 127 57 121Z',56,100,55,39,63,112,6],
    pitch:['M101 124Q117 133 129 111L151 120L143 147Q119 148 101 124Z',100,110,52,37,114,128,5],
    run:['M58 137L68 116Q90 125 120 129L107 154Q84 152 58 137Z',57,115,64,39,72,128,5],
    dive:['M49 125L59 106L97 116L82 133Q66 134 49 125Z',48,105,50,29,63,118,5],
    double:['M77 111L82 87L125 89L125 113Q104 118 77 111Z',76,85,51,30,86,99,5],
    error:['M74 163L82 141L113 136L122 161Z',73,135,51,30,109,149,5],
    miss:['M94 114L123 106Q113 113 114 128L95 132Z M100 152L145 143L148 154L104 153Z',91,105,59,50,104,121,5],
    throw:['M54 137L64 114L78 117L68 140Z',53,112,27,29,66,125,5],
    block:['M45 146L54 133L59 139L53 152Z',44,133,16,21,51,143,4],
  };
  function fabricLayer(m,team,view){
    if(view==='indoor') view='plate';
    if(!poses[view]) return;
    const wide=view==='plate';
    const [path,x,y,w,h,px,py,r]=poses[view];
    const layer=document.createElement('canvas');
    layer.className='fabric';
    layer.width=wide?1000:440; layer.height=wide?563:440;
    const c=layer.getContext('2d');
    if(!c) return;
    const k=ART.kit(team,styleFor(m,team));
    c.scale(2,2);
    c.save(); c.clip(new Path2D(path));
    cloth(c,k,x,y,w,h);
    const piping={
      plate:'M370 176Q347 183 355 210', batter:'M90 164L99 176L113 165M99 176V190',
      homer:'M91 114L96 139',pitch:'M133 110L139 122L127 149',
      run:'M85 115L98 130L89 155', dive:'M85 107L76 121L63 136',
      double:'M94 85L104 93L100 120M104 93L113 85',error:'M95 133L104 142L107 165',
      miss:'M132 140L128 157'
    }[view];
    if(piping){
      c.strokeStyle=k.ink;
      c.lineWidth=1.7;
      c.stroke(new Path2D(piping));
    }
    const shade=c.createLinearGradient(x,y,x+w,y+h*.3);
    shade.addColorStop(0,'#07123388'); shade.addColorStop(.45,'#fff3'); shade.addColorStop(1,'#1a133c55');
    c.fillStyle=shade; c.fillRect(x,y,w,h); c.restore();
    const paint=()=>patch(c,team,px,py,r);
    const badge=badges.get(team);
    if(badge?.complete) paint();
    else badge?.addEventListener('load',paint,{once:true});
    return layer;
  }
  const unit = n => Math.max(0,Math.min(1,n));
  // Soften distant seats once. Never filter the full frame during playback.
  let source, stands;
  function seats(bg) {
    if (bg !== source) {
      stands = document.createElement('canvas');
      stands.width=320; stands.height=42;
      stands.getContext('2d').drawImage(bg,0,0,960,126,0,0,320,42);
      source=bg;
    }
    return stands;
  }
  function action(c, bg, m, time) {
    const {type,field,bat} = m;
    const arc = n => Math.sin(Math.PI*n);
    c.lineJoin='round';
    function oval(x,y,w,h,color,angle=0) {
      c.beginPath();
      c.ellipse(x,y,w,h,angle,0,2*Math.PI);
      c.fillStyle = color;
      c.fill();
    }
    function ramp(x,y,X,Y,...colors) {
      const g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    }
    function haze(x,y,r,color) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);
      g.addColorStop(1,'#fff0');
      oval(x,y,r,r,g);
    }
    function shape(path,fill,edge,width=1) {
      const p=new Path2D(path);
      if(fill){c.fillStyle=fill; c.fill(p);}
      if(edge){c.lineWidth=width; c.strokeStyle=edge; c.stroke(p);}
    }
    function gloss(x,y,w,h,color,angle=0) {
      c.save();
      c.translate(x,y); c.rotate(angle); c.scale(w,h);
      const light=c.createRadialGradient(-.38,-.54,.03,-.04,-.1,1.12);
      light.addColorStop(0,'#fff8da8c');
      light.addColorStop(.55,'#fff8e000');
      light.addColorStop(.84,'#271b384f');
      light.addColorStop(1,'#0c112980');
      oval(0,0,1,1,color);
      oval(0,0,1,1,light);
      c.restore();
    }
    function stroke(x,y,X,Y,width,color) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y);
      c.lineCap='round'; c.lineWidth=width; c.strokeStyle=color; c.stroke();
    }
    // Integrate a short shutter interval along the actual flight path.
    function ball(x,y,r,dx=0,dy=0) {
      if(dx || dy){
        for(let i=10;i>0;i--){
          const t=i/10;
          c.globalAlpha=.24*(1-t);
          oval(x-dx*t,y-dy*t,r*(1-.25*t),r*(1-.25*t),'#fffcf1');
        }
        c.globalAlpha=1;
        haze(x,y,r*2.1,'#fff6ce77');
      }
      gloss(x,y,r,r,'white');
      c.save();
      c.translate(x,y); c.rotate(.55+time*16); c.scale(r,r);
      shape('M-.68 -.64Q-.16 0 -.68 .64M.68 -.64Q.16 0 .68 .64',null,'#bb3a39',.105);
      c.restore();
    }
    const skin = '#ffc496';
    function glove(x,y) {
      c.save(); c.translate(x,y); c.rotate(-.22);
      for(let i=-2;i<=2;i++){
        const dx=i*8,dy=-5+Math.abs(i)*3;
        gloss(dx,dy,8,20,'#8d4423',i*.26);
        stroke(dx-2,dy-12,dx+1,dy-13,1.8,'#ffce84');
      }
      gloss(0,8,21,14,'#9e5029');
      oval(1,0,14,13,ramp(0,-13,0,12,'#26121a','#633021','#a0562c'));
      gloss(-16,5,8,17,'#b56632',-.59);
      c.setLineDash([2,3]);
      shape('M-11 10 Q9 23 18 2M-17 -11 Q2 -24 17 -9',null,'#ffce87',1.5);
      c.restore();
    }
    function player(team,x,y,scale,tilt,stride,lift,back,arms,mask=false) {
      c.save();
      c.translate(x,y); c.scale(scale,scale);
      const k=ART.kit(team,styleFor(m,team)), color=k.base;
      oval(24,0,73,11,'#23162965',.07);
      oval(9,1,51,5,'#1e112943');
      for(const d of [-1,1]) {
        const dx=d*(23+stride), dy=-9-(d<0?lift:0);
        c.save(); c.translate(dx,dy); c.scale(d,1);
        const shoe='M-23 7Q-24 -13 -6 -13Q23 -12 25 6Q16 12 -23 7';
        shape(shoe,color);
        shape(shoe,ramp(0,-14,0,9,'#fff8','#fff0','#050926ac'));
        shape('M2 8Q-3 -2 7 -11Q23 -7 25 6Q20 9 2 8',ramp(0,-11,0,9,'#fff','#e7ebf8','#888fa5'));
        stroke(-20,8,21,8,2,'#111a32');
        c.restore();
      }
      c.translate(0,-21); c.rotate(tilt);
      gloss(0,-3,29,19,'#f2f5ff');
      c.save();
      c.beginPath(); c.ellipse(0,-28,35,33,0,0,2*Math.PI); c.clip();
      cloth(c,k,-35,-36,70,42);
      oval(0,-28,35,33,ramp(-35,0,35,0,'#10173099','#fff1','#17122a99'));
      c.restore();
      shape('M-30 -10Q0 -4 30 -10',null,'#10182f',5);
      for(const d of [-1,1]){
        gloss(d*32,-25,10,12,k.sleeve);
        stroke(d*25,-17,d*37,-16,3,k.trim);
        stroke(d*24,-7,d*21,8,2,k.trim);
      }
      oval(0,-38,34,15,'#0b102453');
      patch(c,team,back?-32:32,-25,7);
      c.fillStyle=k.ink; c.textAlign='center'; c.font='italic 900 20px sans-serif';
      const label=back && m.pitcherNo!=null ? String(m.pitcherNo) : team;
      c.strokeStyle=k.body;
      c.lineWidth=2;
      c.strokeText(label,0,-13);
      c.fillText(label,0,-13);
      const head='M-55 -79Q-57 -49 -45 -40C-30 -27 30 -27 45 -40Q57 -49 55 -79Z';
      shape(head,back?ramp(0,-79,0,-30,'#130f18','#45312a','#231821'):skin);
      shape(head,ramp(-56,-51,52,-38,'#5c2b2b6b','#fff4c938','#39152979'));
      shape(head,ramp(0,-78,0,-31,'#170d248f','#250b1100','#1f0c1933'));
      if(!back){
        for(const d of [-1,1]){
          oval(d*20,-56,10,9,'#fff8ef');
          oval(d*18,-56,6,8,'#382134');
          oval(d*18-2,-59,2.3,2.3,'white');
          stroke(d*9,-63,d*30,-68,4,'#30222a');
        }
      }
      const cap='M-59 -79C-60 -118 -36 -136 0 -136S60 -118 59 -79Q0 -69 -59 -79';
      shape(cap,color,'#091632',1);
      shape(cap,ramp(0,-136,0,-75,'#c8edff47','#fff0','#050920ae'));
      shape(cap,ramp(-59,-95,59,-95,'#060f2699','#fff0','#050c2580'));
      shape('M0 -136Q-29 -120 -24 -76M0 -136Q29 -120 24 -76',null,'#06132e61',1);
      oval(0,-136,5,2,color);
      haze(-20,-115,26,'#fffad671');
      oval(-24,-121,10,2,'#fffee24f',-.38);
      shape('M-57 -78Q0 -69 57 -78',null,'#ffffff66',1.4);
      if(back){
        shape('M55 -79Q78 -77 74 -74L48 -75Z',color);
        shape('M-13 -75Q0 -94 13 -75Z','#231923');
        stroke(-13,-75,13,-75,4,color);
      }else{
        shape('M-56 -78Q-5 -88 56 -78Q68 -75 64 -71Q0 -74 -64 -71Q-68 -75 -56 -78',color,'#13152a',2);
        c.font='italic 900 29px sans-serif'; c.fillStyle='white'; c.fillText(team,0,-87);
      }
      if(mask){
        const cage='M-47 -70L-37 -31Q0 -17 37 -31L47 -70M-47 -67H47M-42 -49H42M-18 -66V-26M18 -66V-26';
        shape(cage,null,'#12182f',5);
        shape(cage,null,'#b8c1cc',1.4);
      }
      arms();
      c.restore();
    }

    if(time>1.68 && ['dp','go','e','cs','sb'].includes(type)) {
      const u=unit((time-1.68)/1.32), run=unit(u/.54), relay=unit((u-.54)/.46);
      const steal=type==='cs'||type==='sb', dive=type==='go';
      // Cut to the bag. A throw to second beats the runner only on a caught stealing.
      c.drawImage(bg,0,0,960,196,0,0,960,222);
      c.drawImage(seats(bg),0,0,960,143);
      haze(164,66,499,'#ffeca62e');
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
        ball(920-(920-end)*run,steal?80+246*run:328-80*arc(run)+(dive?95*run:0),12,-24,steal?14:(dive?5:0)-13*Math.cos(Math.PI*run));
      } else if(type==='dp') {
        if(relay<.56) ball(360+705*relay,320-64*arc(relay/.56),12,38,-18*Math.cos(Math.PI*relay/.56));
        else ball(762-(relay-.56)*1350,320+360*(relay-.56),12,-72,20);
      } else if(!steal&&!dive) {
        ball(360+660*relay,320-420*relay,12,70,-40);
      }
      return;
    }
    c.drawImage(bg,0,0,960,540);
    c.drawImage(seats(bg),0,0,960,126);
    haze(164,66,499,'#ffeca62e');
    const wind=unit(time/.58), fire=unit((time-.58)/.36), pitch=unit((time-.94)/.42);
    const hit=unit((time-1.36)/.48), swing=['hr','k','go','dp','e'].includes(type);
    const turn=swing?unit((time-(type==='k'?1.31:1.19))/.36):0;
    const block=type==='bk'?pitch:0;
    player(field,480+24*block,236,.64,.32*block,8,0,false,()=>glove(0,-13+28*block),true);
    player(bat,571-13*turn,248,.87,-.18+.34*turn,9,12*arc(wind),false,()=>{
      const x=-33-9*arc(turn), y=-25-22*arc(turn);
      const angleAt=t=>-.78-4.46*Math.sin(1.45*t)+.49*arc(t);
      const angle=angleAt(turn);
      const X=x+128*Math.cos(angle), Y=y+128*Math.sin(angle);
      if(turn>0 && turn<1){
        for(let i=12;i>0;i--){
          const a=angleAt(unit(turn-.082*i/12));
          c.globalAlpha=.21*(1-i/13);
          stroke(x,y,x+128*Math.cos(a),y+128*Math.sin(a),15,'#ffe1a3');
        }
        c.globalAlpha=1;
      }
      stroke(x,y,X,Y,10,'#44251e');
      const nx=8*Math.sin(angle),ny=-8*Math.cos(angle);
      stroke((x+X)/2,(y+Y)/2,X,Y,17,ramp(X-nx,Y-ny,X+nx,Y+ny,'#864627','#efb465','#fff2b8','#b97134'));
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
    if(swing && type!=='k' && Math.abs(time-1.36)<.105){
      const fade=unit(1-Math.abs(time-1.36)/.105);
      c.globalAlpha=fade;
      haze(485,189,72,'#fff0a9ef');
      oval(485,189,45,2,'#fffbd3b8',-.2);
      c.globalAlpha=1;
    }
    if(pitch>0 && !hit) {
      const tx=type==='bk'?503:485, ty=type==='bk'?231:189;
      ball(origin.x+(tx-origin.x)*pitch,origin.y+(ty-origin.y)*pitch-22*arc(pitch),15-8*pitch,12,-12);
    } else if(hit && swing && type!=='k') {
      const homer=type==='hr';
      ball(485+(homer?405:480)*hit,189+(homer?-310:172)*hit-85*arc(hit),8+10*hit,38,((homer?-310:172)-85*Math.PI*Math.cos(Math.PI*hit))*.08);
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
      if (letter) {
        const badge=pic('photos/mark-' + letter + '.svg');
        badges.set(letter,badge);
        span.prepend(badge);
      }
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
    const frames=shots.map((image,i)=>{
      const frame=document.createElement('div');
      frame.className='still';
      frame.append(image);
      const layer=fabricLayer(m,...m.cuts[i]);
      if(layer) frame.append(layer);
      return frame;
    });
    clip.replaceChildren(...frames,call);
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
    const jersey=fabricLayer(m,m.bat,m.dome?'indoor':'plate');
    if(jersey) camera.append(jersey);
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
