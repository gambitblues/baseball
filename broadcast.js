// Reuse the highlight chosen by Year. Clip suffixes describe our role, not the venue.
const Broadcast = (() => {
  const get = id => document.getElementById(id);
  const plays = {
    hr:['run','홈런'], k:['miss','헛스윙 삼진'], bk:['block','만루 블로킹'],
    sv:['pitch','세이브'], sp:['pitch','선발 호투'], cs:['throw','도루 저지'],
    sb:['slide','도루 성공'], e:['error','송구 실책'], dp:['double','병살타'],
    go:['dive','다이빙 캐치'], hit:['run','안타'], fly:['run','뜬공'], walk:['run','밀어내기'], out:['run','땅볼 득점'], pitch:['pitch','마운드 승부']
  };
  const legacy = {hr:'hr', k:'pitch', block:'bk', steal:'cs', safe:'sb', err:'e', dp:'dp', out:'go'};
  // Regular-season days carry four to six plays in order (season.js scenes). `at` picks one of them.
  // The postseason carries up to nine; after skipping several days the plays come from all of them (a reel).
  const sequence = s => { if (!s || (s.tab || 'now') !== 'now') return null; const a = s.step === 'day' ? s.se.watch && s.se.today ? Year.watched(s.se.today) : s.se.today?.plays : s.step === 'fall' ? (s.ps.live ? s.ps.today : s.ps.last)?.plays : null; return a?.length ? a : null; };
  // While the text relay runs, nothing plays by itself: live.js asks for one scene at a time.
  let solo = null, seenAll = false;
  const watching = s => !!s && !!(s.step === 'day' ? s.se?.watch : s.step === 'fall' ? s.ps?.watch : 0);
  // Honour recorded sides first. Older saves only have a player id.
  function isLeft(side,fallback){
    if(side==='L'||side===true)return true;
    if(side==='R'||side===false)return false;
    return fallback;
  }
  // The player card and the replay must agree: Sim.hands gives 'RL' (throws right, bats left), S for switch.
  const handOf = (p,i) => typeof Sim!=='undefined' && p?.r ? Sim.hands(p)[i] : undefined;
  function match(s, page, at) {
    if (!s || page || (s.tab || 'now') !== 'now') return;
    const fall = s.step === 'fall', ps = s.ps;
    const q = fall ? (ps.live ? ps.today : ps.last)?.scene :
      s.step === 'month' ? s.se.scene : s.step === 'day' ? s.se.today : null;
    const list = at == null ? null : sequence(s);
    if (!q?.clip && !list) return;
    const day = fall ? ps.today : s.step === 'day' ? q : null;
    const row = !fall && s.G.teams[0].log.find(r => r[0] === q.d);
    const e = list?.[at] || q?.play || (!fall && s.se.evs?.find(x => x.d === q.d && Year.CLIP(x) === q.clip)) || {};
    const op = e.op ?? (day ? day.h || day.a : fall ? ps.last.op : row?.[1]);
    const home = e.home ?? (day ? day.h === 0 : row?.[2]);
    const relay = watching(s), more = !relay && !!list && at < list.length - 1;
    // The board shows a running score until the last play of the game on screen.
    const live = !!list && (relay ? !['sp','sv'].includes(e.t) : more || !fall && e.d != null && e.d !== q.d);
    const final = live && e.sc || e.fin || (row && row.slice(3,5));
    const score = final ? (home ? [final[1],final[0]] : final) : day?.sc;
    if (!op || !score) return;
    // In a sequence the side comes from the play itself: batting plays are ours when `mine`, fielding plays the reverse.
    const [code, side] = list ? ['', (['hr','hit','fly','walk','out','sb'].includes(e.t) ? !e.mine : e.mine) ? 'h' : 'a'] : q.clip.split('-');
    const defense = side === 'h' ? 0 : op, offense = defense ? 0 : op;
    const type = e.t || legacy[code];
    // What the board says until the play is over. The new score must not be read before the hit is seen.
    const before = live && e.sc && e.run ? e.sc.map((v, k) => v - (k === (offense === 0 ? 0 : 1) ? e.run : 0)) : null, prior = before && (home ? [before[1], before[0]] : before);
    const [shot, label] = plays[type];
    const runner = type === 'cs' || type === 'sb';
    const atBat = ['hr','hit','fly','walk','out'].includes(type), attacking = atBat || ['sb','k'].includes(type);
    const hero = type === 'k' ? defense : attacking ? offense : defense;
    const city = team => ART.location(Lg.show(Lg.city(s.G.names[team])));
    const kit = team => Face.letter(s.G.names[team]);
    const player = s.G.ps[['cs','bk'].includes(type) ? e.c : e.id]?.n;
    const prefix = e.off ? '끝내기 ' : e.turn ? '역전 ' : e.tie ? '동점 ' : '';
    const hitLabel = type==='hit' ? (e.n ? e.h>1 ? '적시 '+e.h+'루타' : '적시타' : e.h>1 ? e.h+'루타' : '안타') : type==='fly' ? (e.n ? '희생플라이' : '외야 뜬공') : type==='walk' ? (e.hb ? '밀어내기 사구' : '밀어내기 볼넷') : null;
    const result = prefix + (hitLabel || (type==='k' && Number.isInteger(e.i) && globalThis.__shape?.look((e.d ?? 0)*131 + (home ? 0 : op), e.i) ? '루킹 삼진' : type === 'hr' && e.n === 4 ? '만루 홈런' : e.cg ? '완투' : label));
    const close = Math.abs(score[0] - score[1]) <= 1;
    const tense = !!(prefix || e.full || e.n === 4 && type === 'hr' || close && (fall || e.inn >= 7 || type === 'sv'));
    const venue = Lg.of(s.G.names[home ? 0 : op]);
    const pitcher = ['dp','go','e','sb','cs'].includes(type) ? e.p : atBat ? e.v : ['k','bk','sp','sv'].includes(type) ? e.id : null;
    const batter = atBat ? e.id : ['k','bk','go','dp'].includes(type) ? e.v : null;
    const hitter = s.G.ps[batter], thrower = s.G.ps[pitcher];
    const defender=atBat?null:s.G.ps[runner?e.c:e.id],baseRunner=runner?s.G.ps[e.id]:null;
    const throwLeft=isLeft(e.throwLeft??handOf(thrower,0)??thrower?.throwLeft??thrower?.throws??thrower?.hand,
      equipmentSeed(kit(defense),pitcher)%5===0);
    const bats=e.batLeft??handOf(hitter,1)??hitter?.batLeft??hitter?.bats??hitter?.hand;
    const batLeft=bats==='S'?!throwLeft:isLeft(bats,equipmentSeed(kit(offense),batter)%3===0);
    const person=p=>p?{name:p.n,no:p.no}:undefined;
    const host=kit(home ? 0 : op), visitor=kit(home ? op : 0);
    // Keep similarly coloured road and alternate tops apart.
    const alt=ART.kit(host,'alt').body, road=ART.kit(visitor,'road').body;
    const channel=(hex,i)=>parseInt(hex.slice(i,i+2),16);
    const clash=Math.hypot(...[1,3,5].map(i=>channel(alt,i)-channel(road,i)))<115;
    const weather = !fall && s.se.m === 3 && !venue.dome ? 'rain' : 'game';
    return {
      topSpeed:thrower?.r && globalThis.__found ? globalThis.__found.topVelo(thrower) : undefined,
      pitchKind:thrower?.r && globalThis.__found ? globalThis.__found.thrown(thrower,Y0+s.y,[s.y,list?e.d??q.d:q?.d,at,type,batter??e.id].join(':'),type==='k') : undefined,
      gust:day?.gust,runCount:e.n,hitBases:e.h,mates:(()=>{const own=e.off?offense:s.ps?.champ??offense,T=s.G.teams[own];return T?[...Object.values(T.bat||{}),...(T.bench||[])].filter(i=>i!==batter).map(i=>s.G.ps[i]).filter(Boolean).slice(0,9).map(person):[]})(),off:!!e.off,title:!!(fall && !more && !relay && s.ps.champ!==undefined && s.ps.champ!==null && !s.ps.live && s.ps.last?.name===Year.STEP[2]),titleBat:defense!==s.ps?.champ,titleName:s.ps?.champ!==undefined&&s.ps.champ!==null?s.G.names[s.ps.champ].split(' ').at(-1):'',titleTone:s.ps?.champ!==undefined&&s.ps.champ!==null?'#'+ART.clubs[Face.letter(s.G.names[s.ps.champ])][1]:'',looking:type==='k' && Number.isInteger(e.i) && !!globalThis.__shape && globalThis.__shape.look((e.d ?? 0)*131 + (home ? 0 : op), e.i),onBase:e.on,full:!!e.full,catchPlayer:person(s.G.ps[e.c]),runPlayer:person(baseRunner),
      defender:e.pos&&defender?person(defender):undefined,
      skills:{pitch:thrower?.r?.k,control:thrower?.r?.b,speed:(baseRunner||hitter)?.r?.s,
        defense:defender?.r?.d,arm:defender?.r?.d,experience:((defender?.age||25)-25)/5},
      throwLeft,batLeft,
      pitcherNo: thrower?.no, batterNo: hitter?.no,
      pitcherName: thrower?.n, batterName: hitter?.n,
      // Season lines for the name cards, exactly as the record book has them.
      batterLine: hitter?.x?.PA ? [['타율',Sim.f3(Sim.avg(hitter.x))],['홈런',String(hitter.x.HR)],['타점',String(hitter.x.RBI)]] : [],
      pitcherLine: thrower?.x?.O ? [['ERA',Sim.era(thrower.x).toFixed(2)],['승',String(thrower.x.W)],['삼진',String(thrower.x.K)]] : [],
      intro: hitter ? [hitter.n,hitter.pos] : [city(offense),'공격'],
      mound: thrower ? thrower.n : city(defense),
      homeKit: !fall && !clash && Number.isInteger(e.d ?? q.d) && ((e.d ?? q.d)+1)%6===0 ? 'alt' : 'home',
      night:fall || !!venue.dome || venue.look==='science',
      batSeed:equipmentSeed(kit(offense),batter??hitter?.n),
      fieldSeed:equipmentSeed(kit(defense),pitcher??thrower?.n), inning:e.inn||1,
      fieldPos:e.pos, flyError:type==='e' && e.th===false,
      pivotName:s.G.ps[e.sec]?.n, pivotNo:s.G.ps[e.sec]?.no,
      type, look:venue.look, park: ART.location(venue.park), turf: 'parks/' + venue.look + '-turf.webp', stadium: 'parks/' + venue.look + '-' + weather + '.webp',
      visitor, field: kit(defense), bat: kit(offense), host, dome: !!venue.dome,
      cuts: [[kit(defense), 'eyes'], [kit(offense), runner ? 'run' : 'batter'], [kit(attacking ? offense : defense), shot]],
      stamp: fall ? '가을야구' : Days.short(Days.game(s, list ? e.d ?? q.d : q.d)),
      away: city(home ? op : 0), home: city(home ? 0 : op), score, prior, close, tense, live, more, order: list ? [at, list.length] : null,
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
      c.fillStyle=k.pin;
      c.globalAlpha=.44;
      for(let i=x;i<x+w;i+=step) {
        c.fillRect(i,y,Math.max(.7,w/65),h);
        if(k.cut==='twin') c.fillRect(i+step*.36,y,.75,h);
      }
      c.globalAlpha=1;
    }
    if(k.cut==='raglan'){
      c.fillStyle=k.sleeve;
      c.beginPath();
      c.moveTo(x,y); c.lineTo(x+w*.3,y); c.lineTo(x,y+h*.5);
      c.moveTo(x+w,y); c.lineTo(x+w*.7,y); c.lineTo(x+w,y+h*.5);
      c.fill();
    }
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
    const key=team===m.bat?m.batSeed:m.fieldSeed;
    const dirt=c.createRadialGradient(x+w*.7,y+h*.7,0,x+w*.7,y+h*.7,w*.23);
    dirt.addColorStop(0,'#a354304a'); dirt.addColorStop(1,'#94472600');
    c.fillStyle=dirt; c.fillRect(x,y,w,h);
    for(let j=0;j<14;j++){
      const u=Math.sin(key+j*13),v=Math.cos(key+j*19);
      c.fillStyle='#71361461'; c.fillRect(x+w*(.7+.16*u),y+h*(.7+.14*v),w*.026,h*.023);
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
  // Build a fixed reverse-angle plate once per replay from the host's park.
  function diamond(park,bg,m){
    const surface=document.createElement('canvas');
    surface.width=960; surface.height=540;
    const g=surface.getContext('2d',{alpha:false});
    if(!g) return;
    const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
    const line=(path,width,color)=>{
      g.lineWidth=width; g.strokeStyle=color; g.stroke(new Path2D(path));
    };
    const label=(text,x,y,size,color)=>{
      g.fillStyle=color; g.font='900 '+size+'px sans-serif'; g.textAlign='center';
      g.fillText(text,x,y);
    };
    g.drawImage(park,0,0,900,m.dome?320:215,0,0,960,264);
    rect(0,0,960,264,'#c5eaff14');
    if(m.night && !m.dome){
      const sky=g.createLinearGradient(0,0,0,265);
      sky.addColorStop(0,'#071640d9');sky.addColorStop(1,'#1019434f');
      rect(0,0,960,265,sky);
      for(const x of [57,903]){
        const glow=g.createRadialGradient(x,94,1,x,94,106);
        glow.addColorStop(0,'#fff');glow.addColorStop(.27,'#dbf5ffb0');glow.addColorStop(1,'#50abff00');
        rect(x-106,-12,212,212,glow);
      }
    }
    // Crowd and outfield wall follow the curve toward the foul poles.
    g.save();
    g.clip(new Path2D('M0 219Q480 295 960 219V340H0Z'));
    g.drawImage(bg,0,0,960,122,0,217,960,104);
    line('M0 219Q480 295 960 219',9,'#194d79');
    line('M0 284Q480 319 960 284',6,'#346e8f');
    g.restore();
    rect(0,312,960,39,'#14365b');
    rect(0,311,960,3,'#f0c147');
    rect(0,346,960,6,'#882f21');
    for(let x=0;x<960;x+=48)rect(x,315,1,32,'#07172866');
    const club=ART.clubs[m.host][0].toUpperCase();
    for(const x of [107,853])label(club,x,337,17,'#c8dfec');
    for(const x of [290,670])label('◆   '+m.park,x,337,14,'#bbdbef');
    rect(0,350,960,98,'#647f42');
    // Short perspective strips, sampled away from the mound and foul lines.
    for(let y=0;y<94;y+=2){
      const w=145+y*.42;
      g.drawImage(bg,480-w/2,277+y*.65,w,1,0,350+y,960,2);
    }
    rect(0,350,960,94,'#5573404d');
    for(let j=0;j<7;j++){
      const x=j*160;
      g.fillStyle='#d7ff9a15';
      g.fill(new Path2D('M'+x+' 350h68l'+(x-370)*.2+' 94h-82Z'));
    }
    const dirt=(path,x,y,w,h)=>{
      g.save(); g.clip(new Path2D(path));
      g.drawImage(bg,178,462,604,72,x,y,w,h);
      rect(x,y,w,h,'#efa46222'); g.restore();
    };
    dirt('M0 366H960V392Q480 359 0 392Z',0,366,960,26);
    dirt('M398 391C398 373 562 373 562 391S398 409 398 391',396,374,168,32);
    dirt('M0 447Q480 406 960 447V540H0Z',0,416,960,124);
    rect(461,386,38,3,'#fff2db');
    const lime='#fff9e7';
    line('M0 399L386 458M960 399L574 458',4,lime);
    line('M151 460H418L376 524H8ZM542 460H809L952 524H584Z',6,lime);
    g.fillStyle=lime; g.fill(new Path2D('M435 473H525V482L480 493L435 482Z'));
    if(m.stadium.includes('-rain'))rect(0,0,960,540,'#29436147');
    rect(386,270,188,86,'#183254');
    return surface;
  }
  // The mark shares the head transform. Keep the brim and highlights clear.
  const capPaths = new Map();
  function monogram(c,team,helmet){
    const [face,edge,outline]=ART.monograms[team];
    if(!capPaths.has(team)) capPaths.set(team,new Path2D(outline));
    const path=capPaths.get(team);
    c.save();
    c.translate(helmet?-14:0,-104);
    const width = (helmet ? .268 : .29) * (team==='W' ? 1.16 : 1);
    c.transform(width,-.007,helmet ? -.019 : 0,.32,0,0);
    c.translate(-50,-50);
    c.lineJoin='round';
    c.save();
    c.translate(0,2);
    c.strokeStyle='#050c225e';
    c.lineWidth=11;
    c.stroke(path);
    c.restore();
    c.strokeStyle='#'+edge;
    c.lineWidth=7;
    c.stroke(path);
    c.fillStyle='#'+face;
    c.fill(path,'evenodd');
    c.restore();
  }
  // Read-only, deterministic surface variation. No random draws from the season.
  function equipmentSeed(team,player) {
    let h=37;
    for(const ch of team+'/'+(player??'')) h=(Math.imul(h,31)+ch.charCodeAt(0))>>>0;
    return h;
  }
  // Cache the dielectric GGX specular lobe for each curved surface in local UV space.
  const highlights=new Map();
  function highlight(roughness){
    if(highlights.has(roughness))return highlights.get(roughness);
    const tile=document.createElement('canvas');
    tile.width=128; tile.height=96;
    const ctx=tile.getContext('2d'),pixels=ctx.createImageData(128,96);
    const a=roughness**4;
    const visibility=t=>2*t/(t+Math.sqrt(a+(1-a)*t*t));
    for(let y=0;y<96;y++)for(let x=0;x<128;x++){
      const u=(x-64)/65,v=(y-48)/49,z=Math.sqrt(Math.max(0,1-u*u-v*v));
      const nl=-.54*u-.72*v+.436*z;
      if(nl<=0 || z<.01)continue;
      const nh=(-.54*u-.72*v+1.436*z)/Math.sqrt(2.872);
      const lobe=.04*a*visibility(nl)*visibility(z)/(4*z*(1+(a-1)*nh*nh)**2);
      const k=(y*128+x)*4;
      pixels.data.set([255,250,231,Math.round(178*lobe/(lobe+.28))],k);
    }
    ctx.putImageData(pixels,0,0);highlights.set(roughness,tile);
    return tile;
  }
  function action(c, bg, m, time, reverse, moundView, actors) {
    const {field,bat} = m, type = m.type==='hit'?'hr':m.type==='fly'||m.type==='out'?'go':m.type==='walk'?'sp':m.type;
    const arm=m.throwLeft?-1:1,box=m.batLeft?-1:1;
    // Reverse angle looks out from home. Mirror only the pose, never the jersey.
    const fromPlate=x=>480-box*(x-480);
    const bend=arm*({fourSeam:1,twoSeam:10,slider:-12,change:9,splitter:3,curve:-5,cutter:-6,sweeper:-18,sinker:12,fork:2}[m.pitchKind]||0);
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
      if(w>=15)c.drawImage(highlight(.64),-1,-1,2,2);
      c.restore();
    }
    function stroke(x,y,X,Y,width,color) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y);
      c.lineCap='round'; c.lineWidth=width; c.strokeStyle=color; c.stroke();
    }
    // Stable marks move with each piece of equipment, including through cuts.
    const seed=m.batSeed??equipmentSeed(bat,m.batterName??m.batterNo);
    const wear=.42+.58*unit((m.inning||1)/9);
    function flecks(key,x,y,w,h,count,color,size=1){
      let n=key|1;
      const next=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
      for(let j=0;j<count;j++){
        const a=next()*Math.PI*2,r=next(),z=(.24+next())*size;
        oval(x+w*r*Math.cos(a),y+h*r*Math.sin(a),1.6*z,z*.67,color,-.6+next()*.4);
      }
    }
    function batFinish(x,y,X,Y){
      const length=Math.hypot(X-x,Y-y);
      c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
      for(let i=0;i<6;i++)stroke(16+i*4,-4,19+i*4,4,1.3,'#ffe4b591');
      for(let i=0;i<4;i++)stroke(.58*length+i*3,-5+i*3,length-3-i*2,-4+i*3,.65,'#7f401e72');
      flecks(seed,.81*length,0,16,5,22,'#64301a85',1.16);
      stroke(.69*length,4,.73*length,-3,1.4,'#fff0bcab');
      stroke(.87*length,-5,.91*length,2,1.2,'#573426a1');
      c.restore();
    }
    function shadow(x,y,w,h,opacity){
      c.save();c.translate(x,y);c.scale(w,h);
      const a=c.createRadialGradient(0,0,0,0,0,1);
      a.addColorStop(0,'#160f20');a.addColorStop(.75,'#231522e0');a.addColorStop(1,'#2c172000');
      c.globalAlpha*=opacity;c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore();
    }
    // Integrate a short shutter interval along the actual flight path.
    function ball(x,y,r,dx=0,dy=0) {
      actors?.track(x,y);
      if(dx || dy){
        for(let i=10;i>0;i--){
          const t=i/10;
          c.globalAlpha=.24*(1-t);
          oval(x-dx*t,y-dy*t,r*(1-.25*t),r*(1-.25*t),'#fffcf1');
        }
        c.globalAlpha=1;
        if(time<1.36)haze(x,y,r*2.1,'#fff6ce77');
      }
      gloss(x,y,r,r,'white');
      c.save();
      c.translate(x,y); c.rotate(.55+time*16); c.scale(r,r);
      if(r>6){
        flecks(seed,.22,.22,.41,.34,13,'#99634090',.095);
        stroke(-.44,-.26,-.2,-.47,.085,'#8f654782');
        for(let j=-2;j<=2;j++){
          const y=j*.23,u=.42+y*y*.6;
          stroke(-u-.09,y-.06,-u+.09,y+.06,.052,'#8d2634');
          stroke(u-.09,y+.06,u+.09,y-.06,.052,'#8d2634');
        }
      }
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
    function player(team,x,y,scale,tilt,stride,lift,back,arms,mask=false,helmet=team===bat,pose=1) {
      c.save();
      c.translate(x,y); c.scale(scale,scale);
      const k=ART.kit(team,styleFor(m,team)), color=k.base;
      const dirtKey=helmet?seed:(m.fieldSeed||71);
      shadow(32,0,87,13,.46);
      shadow(7,1,55,7,.34);
      for(const d of [-1,1]) {
        const dx=d*(23+stride), dy=-9-(d*pose<0?lift:0);
        shadow(dx,0,26,4+Math.abs(dy+9)*.06,.56/(1+Math.abs(dy+9)/11));
        c.save(); c.translate(dx,dy); c.scale(d,1);
        const shoe='M-23 7Q-24 -13 -6 -13Q23 -12 25 6Q16 12 -23 7';
        shape(shoe,color);
        shape(shoe,ramp(0,-14,0,9,'#fff8','#fff0','#050926ac'));
        shape('M2 8Q-3 -2 7 -11Q23 -7 25 6Q20 9 2 8',ramp(0,-11,0,9,'#fff','#e7ebf8','#888fa5'));
        stroke(-20,8,21,8,2,'#111a32');
        c.restore();
      }
      c.translate(0,-21); c.rotate(tilt*pose);
      gloss(0,-3,29,19,'#f2f5ff');
      c.save();
      c.beginPath(); c.ellipse(0,-28,35,33,0,0,2*Math.PI); c.clip();
      cloth(c,k,-35,-53,70,59);
      if(scale>.8){
        c.save();c.globalAlpha=wear;
        const side=dirtKey%2?1:-1;
        flecks(dirtKey,side*21,-14,12,9,21,'#9047256e',1.9);
        flecks(dirtKey+5,-side*24,-32,7,5,10,'#be804c77',1);
        c.restore();
      }
      for(const d of [-1,1]){
        if(k.cut==='pipe') stroke(24*d,-39,24*d,-9,1,k.trim);
        stroke(22*d,-39,22*d,-9,1,'#fff5');
      }
      oval(0,-28,35,33,ramp(-35,0,35,0,'#10173099','#fff1','#17122a99'));
      c.restore();
      shape('M-30 -10Q0 -4 30 -10',null,'#10182f',5);
      for(const d of [-1,1]){
        gloss(d*32,-25,10,12,k.sleeve);
        if(k.cut!=='plain') stroke(d*25,-17,d*37,-16,1.6,k.trim);
        if(k.cut==='double') stroke(d*24,-21,d*39,-20,1.6,k.cuff);
        stroke(d*24,-7,d*21,8,k.classic?1:2,k.classic?k.base:k.trim);
      }
      oval(0,-45,34,10,'#0b102453');
      if(!back && !mask) shape('M-12 -43L0 -35L12 -43',null,k.trim,2.5);
      patch(c,team,back?-32:32,-25,7);
      const number=helmet ? m.batterNo : m.pitcherNo;
      const surname=helmet ? m.batterName : m.pitcherName;
      const word=(label,sz,y,width,font='',ink=k.ink)=>{
        c.font=font+'900 '+sz+'px sans-serif';
        c.fillStyle=ink; c.textAlign='center'; c.strokeStyle=k.body;
        c.lineWidth=1.8;
        c.strokeText(label,0,y,width);
        c.fillText(label,0,y,width);
      };
      if(back){
        if(surname) word(surname,8,-32,42);
        word(String(number??team),22,-13,42);
      }else if(!mask){
        stroke(0,-35,0,-11,1,k.trim);
        if(k.lettering==='crest'){
          c.save(); c.translate(6,-33); c.scale(.14,.14);
          c.fillStyle=k.ink; c.fill(new Path2D(ART.monograms[team][2]),'evenodd'); c.restore();
        }else{
          // Leave the batter's raised arm clear of the wordmark.
          c.save();
          if(helmet) c.translate(-5,0);
          const width=helmet?39:50;
          if(k.lettering==='arch'){
            const label=k.name.toUpperCase(), step=width/label.length;
            for(let i=0;i<label.length;i++){
              const x=(i-(label.length-1)/2)*step;
              c.save(); c.translate(x,-22+x*x/115); c.rotate(x/62);
              word(label[i],10,0,step*.94); c.restore();
            }
          }else{
            const block=k.lettering==='block';
            word(block?k.name.toUpperCase():k.name,block?11:13,-21,width,block?'':'italic ');
          }
          c.restore();
        }
        if(number!=null && helmet){
          c.save(); c.translate(13,0); word(String(number),8,-12,16,'',k.frontNumber); c.restore();
        }
      }else{
        for(let i=0;i<3;i++) stroke(-18,-28+i*8,18,-28+i*8,7,'#101c34');
      }
      c.save();
      c.translate(0,-12);c.scale(pose,1);
      const head='M-55 -79Q-57 -49 -45 -40C-30 -27 30 -27 45 -40Q57 -49 55 -79Z';
      shape(head,back?ramp(0,-79,0,-30,'#130f18','#45312a','#231821'):skin);
      shape(head,ramp(-56,-51,52,-38,'#5c2b2b6b','#fff4c938','#39152979'));
      shape(head,ramp(0,-78,0,-31,'#170d248f','#250b1100','#1f0c1933'));
      if(back){
        shape('M-54 -63Q-30 -48 -18 -56L-20 -51L9 -57L6 -53Q41 -56 54 -65L55 -79H-55Z','#221c27a8');
      }else{
        shape('M-55 -77L55 -78L54 -54Q13 -59 -51 -44Z','#6c392340');
        for(const d of [-1,1]){
          oval(d*20,-56,10,8,'#fff8ef');
          oval(d*18-(helmet?3:0),-56,6,8,'#382134');
          oval(d*18-(helmet?5:2),-59,2.3,2.3,'white');
          stroke(d*9,-63,d*30,-68,4,'#30222a');
        }
      }
      const cap='M-59 -79C-60 -118 -36 -136 0 -136S60 -118 59 -79Q0 -69 -59 -79';
      shape(cap,color,'#091632',1);
      shape(cap,k.classic ? ramp(0,-136,0,-75,'#f7edd936','#fff0','#09090d90') :
        ramp(0,-136,0,-75,'#c8edff47','#fff0','#050920ae'));
      shape(cap,ramp(-59,-95,59,-95,'#060f2699','#fff0','#050c2580'));
      c.save();c.clip(new Path2D(cap));
      c.drawImage(highlight(helmet ? .32 : .63),-61,-139,122,91);
      if(helmet && scale>.8){
        c.globalAlpha=wear;
        stroke(-46,-99,-37,-104,1,'#f4edde6b');
        stroke(-45,-96,-41,-99,.65,'#fff7eb80');
        if(seed%3===0){
          const x=back?-35:36;
          flecks(seed,x,-96,13,17,36,'#24150fc2',2.75);
          flecks(seed+1,x-2,-96,9,12,14,'#97562380',1.65);
          flecks(seed+4,x-4,-104,6,6,7,'#f8d59883',.78);
        }
      }
      c.restore();
      shape('M0 -136Q-29 -120 -24 -76M0 -136Q29 -120 24 -76',null,'#06132e61',1);
      if(!helmet) oval(0,-136,5,2,color);
      haze(-20,-115,k.classic?37:26,k.classic?'#fff5df44':'#fffad671');
      if(!helmet && !k.classic) oval(-24,-121,10,2,'#fffee24f',-.38);
      shape('M-57 -78Q0 -69 57 -78',null,'#ffffff66',1.4);
      if(helmet){
        shape(cap,ramp(-30,-131,15,-70,'#fff4ce44','#24293911','#080b22aa'));
        if(!k.classic) oval(-31,-121,10,2.5,'#fffde679',-.45);
        if(back) shape('M-55 -78L-81 -72Q-74 -67 -44 -72Z',k.brim,'#091632',1.4);
        gloss(back?-50:49,-70,11,19,color);
        oval(back?-53:52,-70,4,7,'#101426');
      }
      if(back && !helmet){
        shape('M55 -79Q78 -77 74 -74L48 -75Z',k.brim);
        shape('M-13 -75Q0 -94 13 -75Z','#231923');
        stroke(-13,-75,13,-75,4,color);
      }else if(!back){
        const bill=helmet ? 'M-55 -79Q-11 -87 46 -79L51 -74Q-10 -76 -72 -69Q-82 -70 -55 -79' :
          'M-56 -78Q-5 -88 56 -78Q68 -75 64 -71Q0 -74 -64 -71Q-68 -75 -56 -78';
        shape(bill,k.brim,'#13152a',1.5);
        shape(bill,ramp(0,-83,0,-70,'#fff2','#09102e99'));
        c.save();c.clip(new Path2D(bill));c.drawImage(highlight(.29),-64,-87,121,16);c.restore();
        if(k.capEdge) shape("M-55 -79Q-7 -87 46 -79",null,k.capEdge,1.7);
        c.save();c.scale(pose,1);monogram(c,team,helmet);c.restore();
      }
      if(mask){
        const cage='M-47 -70L-37 -31Q0 -17 37 -31L47 -70M-47 -67H47M-42 -49H42M-18 -66V-26M18 -66V-26';
        shape(cage,null,'#12182f',5);
        shape(cage,null,'#b8c1cc',1.4);
      }
      c.restore();
      c.scale(pose,1);arms();
      c.restore();
    }

    // A moving introduction, followed by the pitch and a cut on release.
    if(time<0){
      const ease=unit(1+time/1.45);
      c.drawImage(seats(bg),80,0,165,42,0,0,960,210);
      c.fillStyle='#163944'; c.fillRect(0,205,960,155);
      c.fillStyle=ramp(0,225,0,321,'#09171f','#163032','#223b3c'); c.fillRect(0,226,960,94);
      c.save();
      c.beginPath(); c.rect(0,227,960,94); c.clip();
      for(const x of [40,230,560,922]) stroke(x,220,x,321,10,'#0d232b');
      for(const x of [108,183,612]){
        player(bat,x,354,.56,.08,0,0,false,()=>{},false,false);
      }
      c.fillStyle='#10202a55'; c.fillRect(0,227,960,94);
      c.restore();
      c.fillStyle='#327765'; c.fillRect(0,316,960,52);
      stroke(0,316,960,316,10,'#123e38');
      stroke(0,313,960,313,2,'#69ae90');
      for(const x of [6,222,509,720,954])stroke(x,317,x,368,5,'#0b443f');
      c.fillStyle='#eee6c9'; c.font='italic 900 23px sans-serif'; c.textAlign='center';
      for(const x of [114,480,846]) c.fillText(ART.clubs[m.host][0].toUpperCase(),x,350);
      c.drawImage(bg,0,311,960,64,0,368,960,172);
      c.drawImage(bg,204,462,552,70,0,427,960,113);
      stroke(20,488,920,488,6,'#fff9df');
      stroke(0,209,960,209,3,'#49726b');
      stroke(60,208,224,208,22,ART.kit(bat,styleFor(m,bat)).base);
      c.fillStyle='white'; c.font='900 14px sans-serif';
      c.fillText(m.park,142,213);
      if(actors)return actors.draw(c,"intro",time);
      const drift=32*(1-ease)**2;
      player(field,754+drift,461,1.61,-.13,16,0,false,()=>{
        gloss(-47,-20,17,17,skin);glove(-59,-22);
      },true);
      player(bat,372+drift,461,2.1,-.08+.04*arc(ease),11,0,false,()=>{
        const tip=88-17*arc(ease);
        stroke(47,-28,tip,-161,10,'#582616');
        stroke((47+tip)/2,-94,tip,-161,16,ramp(tip-7,0,tip+8,0,'#6f351e','#ffd186','#fff0ce','#b46d34'));
        batFinish(47,-28,tip,-161);
        stroke(24,-27,47,-33,18,ART.kit(bat,styleFor(m,bat)).base);
        gloss(51,-43,15,15,skin);gloss(45,-24,16,16,skin);
      },false,true,-box);
      haze(151,20,450,'#ffeaaa36');
      return;
    }
    const wallShot=actors?.homer&&time>=actors.cut;
    if(!wallShot && reverse && time>=.94 && ['hr','k','go','dp','e'].includes(type) &&
       (type==='hr'||type==='k'||time<=1.68)){
      c.drawImage(reverse,0,0);
      globalThis.Player3D?.drawAmbient(c,m.look,time,false);
      const travel=unit((time-.94)/.42), after=unit((time-1.36)/.58);
      if(actors)actors.draw(c,"bat",time);
      else {
      for(const [x,y,z] of [[54,387,.36],[288,373,.31],[606,371,.31],[916,383,.36]]){
        player(field,x+after*15,y,z,-.12,5,0,false,()=>glove(-42,-21));
      }
      player(field,480,392,.61,-.37*(1-travel),12,22*(1-travel),false,()=>{
        glove(40,-29); gloss(-49,-22-60*(1-travel),16,16,skin);
      },false,false,arm);
      const turn=unit((time-(type==='k'?1.31:1.19))/.38);
      const swing=turn*turn*(3-2*turn);
      const lean=.07-.38*swing+.09*arc(swing);
      const pivot=704-35*swing;
      player(bat,fromPlate(pivot),497,1.68,lean,16,15*arc(travel),true,()=>{
        // The barrel passes right across the plate, then foreshortens on the follow-through.
        const hand=-62+119*swing, y=-41-8*arc(swing);
        const angle=t=>-1.7-3.58*t;
        const shaft=t=>{
          const a=angle(t);
          const finish=unit((t-.47)/.53);
          return [hand+134*Math.cos(a),y+117*Math.sin(a)-202*finish];
        };
        if(swing>0 && swing<1){
          for(let i=1;i<=9;i++){
            const [x1,y1]=shaft(unit(swing-i*.013));
            stroke(hand,y,x1,y1,14,'rgba(255,231,175,'+(.14-i*.014)+')');
          }
        }
        const [x1,y1]=shaft(swing);
        stroke(hand,y,x1,y1,9,'#773923');
        stroke((hand+x1)/2,(y+y1)/2,x1,y1,17,'#e7b666');
        stroke((hand+x1)/2-2,(y+y1)/2-2,x1-2,y1-2,5,'#fff0b7');
        batFinish(hand,y,x1,y1);
        stroke(swing>.5?24:-24,-27,hand,y,19,ART.kit(bat,styleFor(m,bat)).base);
        gloss(hand,y,18,18,skin); gloss(hand+8*Math.cos(angle(swing)),y+8*Math.sin(angle(swing)),16,16,skin);
      },false,true,-box);
      }
      if(!after || type==='k'){
        const t=type==='k'?(time-.94)/.42:travel;
        ball(482-arm*33*(1-t)+bend*arc(unit(t)),338+48*t*t+250*unit(t-1),5+11*t*t,2*arm*t,16*t);
      }else{
        const fly=type==='hr';
        ball(482-241*after,386-(fly?645:80)*after+230*after*after,15-11*after,-20,fly?-44:9);
      }
      if(after>0){
        for(let i=0;i<13;i++){
          c.globalAlpha=.23*(1-after);
          oval(fromPlate(607+8*i-81*after),484-arc(after)*(8+3*(i%4)),6+17*after,4+10*after,'#ffce94');
        }
        c.globalAlpha=1;
      }
      return;
    }
    if(wallShot || time>1.68 && ['dp','go','e','cs','sb'].includes(type)) {
      const u=unit((time-1.68)/1.32), run=unit(u/.54), relay=unit((u-.54)/.46);
      const steal=type==='cs'||type==='sb', dive=type==='go';
      // Cut to the bag. A throw to second beats the runner only on a caught stealing.
      c.drawImage(bg,0,0,960,196,0,0,960,222);
      c.drawImage(seats(bg),0,0,960,143);
      haze(164,66,499,'#ffeca62e');
      c.drawImage(bg,0,311,960,65,0,222,960,318);
      c.save();
      c.beginPath();
      c.ellipse(490,389,640,102,0,0,Math.PI*2);
      c.clip();
      c.drawImage(bg,236,462,450,70,0,285,960,210);
      c.restore();
      oval(490,375,53,17,'white');
      if(actors?.fielding)return actors.drawFielding(c,ball);
      if(actors)actors.draw(c,"bag",time);
      else {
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
      }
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
    if(moundView){
      c.drawImage(moundView,0,0);
      globalThis.Player3D?.drawAmbient(c,m.look,time,true);
    }else{
      c.drawImage(bg,0,0,960,540);
      c.drawImage(seats(bg),0,0,960,126);
      haze(164,66,499,'#ffeca62e');
      c.fillStyle='#183254';c.fillRect(387,111,186,106);
    }
    const wind=unit(time/.58), fire=unit((time-.58)/.36), pitch=unit((time-.94)/.42);
    const hit=unit((time-1.36)/.48), swing=['hr','k','go','dp','e'].includes(type);
    const turn=swing?unit((time-(type==='k'?1.31:1.19))/.36):0;
    const block=type==='bk'?pitch:0;
    if(!actors){
    player(field,480+24*block,236,.64,.32*block,8,0,false,()=>glove(0,-13+28*block),true);
    player(bat,480+box*(91-13*turn),248,.87,-.18+.34*turn,9,12*arc(wind),false,()=>{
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
      batFinish(x,y,X,Y);
      gloss(x,y,17,17,skin); gloss(x+14,y+5,16,16,skin);
    },false,true,box);
    }
    // Rosin bag and chalk stay on the mound. The short plume trails the throwing hand.
    shadow(359,469,22,4,.48);
    shape('M340 468L346 459Q357 455 369 461L375 469Q357 474 340 468Z',ramp(0,457,0,472,'#fffdf1','#e3ddcf','#a29181'));
    flecks(41,360,471,32,6,26,'#fff7d7ad',1.2);
    // Release point is transformed with the pitching shoulder.
    let origin;
    if(actors){
      actors.draw(c,"pitch",time);
      origin=actors.hand();
      if(!pitch)ball(origin.x,origin.y,9);
      flecks(m.fieldSeed||31,origin.x,origin.y,16,12,16,'#fff9e6ad',1.3);
    }else player(field,198+59*fire,468-30*fire,1.78,-.22*wind+.74*fire,11*fire,52*arc(unit(time/.93)),true,()=>{
      const x=50+27*arc(fire)-32*fire+42*pitch, y=-26-78*wind-28*arc(fire)-12*fire+76*pitch;
      glove(-44,-27-18*wind+19*fire);
      gloss(x,y,18,18,skin);
      flecks(m.fieldSeed||31,x-1,y-5,12,9,18,'#fff9e6ac',1.35);
      if(fire>0&&pitch<1){
        c.save(); c.globalAlpha=.72*arc((fire+pitch)*.5);
        flecks(m.fieldSeed||31,x-13*fire,y+19*fire,7+24*fire,7+25*fire,28,'#fff9e6ae',1.35);
        c.restore();
      }
      origin=c.getTransform().transformPoint({x:x+7-42*pitch,y:y-10-76*pitch});
      if(!pitch)ball(x+7,y-10,9);
    },false,false,arm);
    if(pitch>0 && !hit) {
      const tx=type==='bk'?503:485, ty=type==='bk'?231:189;
      ball(origin.x+(tx-origin.x)*pitch-bend*arc(pitch),origin.y+(ty-origin.y)*pitch-22*arc(pitch),15-8*pitch,12,-12);
    } else if(hit && swing && type!=='k') {
      const homer=type==='hr';
      ball(485+(homer?405:480)*hit,189+(homer?-310:172)*hit-85*arc(hit),8+10*hit,38,((homer?-310:172)-85*Math.PI*Math.cos(Math.PI*hit))*.08);
    }
  }
  // One venue and two fixed camera plates. Use the shipped renders on ordinary days
  // and on devices where WebGL2 would fall back to a software rasterizer.
  // Park, players and cameras share one bundle. A failed download is tried again on the next replay.
  let engine, frames;
  function stadiumEngine(){
    return engine ||= new Promise(resolve=>{
      const script=document.createElement('script');
      script.src='parks/players.min.js';
      script.onload=()=>resolve(globalThis.Player3D);
      script.onerror=()=>{script.remove();engine=null;resolve(null)};
      document.head.append(script);
    });
  }
  async function prepareStadium(m){
    const weather=m.stadium.includes('-rain')?'rain':m.night&&!m.dome&&m.look!=="science"?'night':'game';
    const key=m.look+weather;
    if(frames?.key===key)return;
    const pair=frames={key,panorama:pic('parks/skies/'+m.look+'.webp')};
    const api=stadiumEngine();
    const views=['bat','pitch'];
    await Promise.all(views.map(async view=>{
      const img=pic('parks/'+m.look+'-'+view+'.webp');
      try{
        await img.decode();
        const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
        const g=canvas.getContext('2d');g.drawImage(img,0,0);
        if(weather!=='game'){
          g.fillStyle=weather==='rain'?'#29436147':'#07193970';g.fillRect(0,0,960,540);
        }
        pair[view]=canvas;
      }catch{} // The original 2D camera remains available for old offline packs.
    }));
    const lib=await api;
    if(!lib||frames!==pair)return;
    const cfg=lib.STADIUM_CONFIGS[m.look];
    if(!cfg)return;
    // Restore exact sRGB after lossy WebP decoding and any weather tint.
    for(const view of views){
      const g=pair[view]?.getContext('2d');
      if(!g)continue;
      g.fillStyle=cfg.palette.batterEyeColor;
      if(view==='bat')g.fillRect(394,275,172,80);
      else g.fillRect(388,111,184,105);
    }
    if(pair.bat&&pair.pitch&&(weather==='game'||weather===cfg.timeOfDay))return;
    let rig;
    try{
      rig=new lib.BroadcastRig(true);
      rig.loadStadium(m.look,weather,pair.panorama);
      pair.bat=rig.frame('bat');pair.pitch=rig.frame('pitch');
    }catch(error){console.warn('구장 화면을 못 만들어 그림으로 보여 준다',error.message)}finally{rig?.dispose()}
  }
  let raf, backdrop, actors;
  function stopMotion() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    actors?.dispose(); actors=null;
    get('motion')?.remove();
    get('matchup')?.remove();
  }
  function animate() {
    // Only the flat replay needs the old backdrop.
    if (!backdrop?.naturalWidth && !globalThis.Player3D || manual()) return;
    const canvas = document.createElement('canvas');
    canvas.width = 960; canvas.height = 540; canvas.id = 'motion';
    canvas.setAttribute('aria-hidden','true');
    const c = canvas.getContext('2d',{alpha:false});
    if (!c) return;
    get('tv').append(canvas);
    const m = current;
    const park=get('camera')?.firstElementChild;
    const moundView=frames?.pitch;
    const reverse=frames?.bat || (park?.naturalWidth && ['hr','hit','fly','out','k','go','dp','e'].includes(m.type) ? diamond(park,backdrop,m) : null);
    const bar=document.createElement('div');
    bar.id='matchup';
    const number=m.batterNo==null?'':('#'+m.batterNo+' ');
    for(const text of [number+m.intro[0],m.intro[1],'투수 '+m.mound]){
      const part=document.createElement('span');
      part.textContent=text;
      bar.append(part);
    }
    get('tv').append(bar);
    if(globalThis.Player3D?.ReplayDirector){
      try{actors=new Player3D.ReplayDirector({...m,panorama:frames?.panorama},ART,true,!!seq.repeat)}
      catch(error){if(error.message!=='No accelerated field')console.warn('3D field unavailable',error)}
    } // Otherwise the canvas replay below stays available.

    const start = performance.now();
    let previous=start;
    let last = start-1000/60;
    function next(now) {
      if (current !== m || manual()) return stopMotion();
      if (now-last >= 1000/60-.5) {
        const elapsed=(now-start)/1000;
        if(elapsed>=1.45 && bar.isConnected) bar.remove();
        if(actors?.render){
          try{
            const time=actors.step(Math.max(0,(now-previous)/1000));
            if(time>=0&&bar.isConnected)bar.remove();
            actors.render(c);
          }catch(error){
            console.warn('Field replay unavailable',error);
            actors.dispose();actors=null;
          }
        }else if(actors){
          c.save();
          try{
            const time=actors.step((now-previous)/1000);
            const {x,y,roll}=actors.shake;
            c.translate(480+x*36,270+y*36);c.rotate(roll);
            const zoom=(actors.shake.zoom??1)+Math.abs(roll)*2+Math.abs(x+y)*.15;
            c.scale(zoom,zoom);c.translate(-480,-270);
            action(c,backdrop,m,time,reverse,moundView,actors);
          }catch(error){
            console.warn('Player replay unavailable',error);
            actors.dispose();actors=null;
          }finally{c.restore()}
        }
        previous=now;
        if(!actors){
          let time=elapsed-1.45;
          const age=time-1.36;
          c.save();
          if(age>=0&&['hr','hit','fly','out','go','dp','e'].includes(m.type)&&globalThis.Player3D?.contactFeedback){
            const {hold,zoom}=Player3D.contactFeedback(age,m.type==='hr'?1:.18);
            time=1.36+Math.max(0,age-hold);
            c.translate(480,270);c.scale(zoom,zoom);c.translate(-480,-270);
          }
          action(c,backdrop,m,time,reverse,moundView);
          c.restore();
        }
        last += Math.max(1,Math.floor((now-last+.5)*60/1000))*1000/60;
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
    if (current.prior && get('score').children[2]) get('score').children[2].lastChild.nodeValue = (index < 3 ? current.prior : current.score).join(' : ');
    button.textContent = index === 3 && !current.more ? '다시 보기' : manual() ? '다음 장면' : '건너뛰기';
    // More plays from the same game follow after a short hold on the result.
    if (index === 3 && current.more && !manual()) timer = setTimeout(advance, 1500);
    if (index === 3 && solo) { button.textContent = '계속'; timer = setTimeout(endSolo, 1400); return; }
    if (index === 3 && !current.more) seq.done = true;
    if (index < 3 && !manual()) {
      const times = current.tense ? [1250,1750,750] : [950,1400,520];
      if (index === 2) {
        timer = setTimeout(() => {
          animate();
          const long = ['dp','go','e','cs','sb','hit','fly','out'].includes(current.type);
          timer = setTimeout(() => cut(3), raf ? (actors?.duration ? 1000*actors.duration : actors?.homer ? 4680 : long ? 4450 : 3390) : 0);
        }, times[index]);
      } else timer = setTimeout(() => cut(index + 1), times[index]);
    }
  }
  let seq = {key: '', i: 0}, held = null;
  function restage(i, last) {
    const list = held && sequence(held[0]);
    if (!list) return cut(last ? 3 : 0);
    seq.i = Math.min(i, list.length - 1);
    seq.done = !!last;
    current = null;
    show(...held);
    if (last) cut(3);
  }
  function advance() {
    if (current?.more) restage(seq.i + 1);
  }
  function endSolo() {
    clearTimeout(timer);
    const done = solo?.done; solo = null;
    if (held) show(...held);
    done?.();
  }
  // Show one scene, then hide and call back. null cancels without calling back.
  function playOne(s, i, done) {
    if (!s) { clearTimeout(timer); solo = null; if (held) show(...held); return false; }
    solo = {i, done}; current = null; seq = {key:'', i:0}; show(s, '');
    if (!current) { solo = null; return false; }
    return true;
  }
  function replay() {
    if (!current) return;
    if (solo) return frame < 3 ? cut(3) : endSolo();
    if (frame < 3 && manual()) return cut(frame + 1);
    if (frame === 3 && current.more) return advance();
    // The button restarts a finished game, or jumps from any earlier cut to the final result.
    if (frame === 3) {seq.repeat=true;restage(0)} else restage(Infinity, true);
  }
  const pic = src => {
    const img = new Image();
    img.alt = '';
    img.src = src;
    return img;
  };
  const game = (kit, view) => pic('photos/game/' + kit + '-' + view + '.webp');
  function show(s, page) {
    const relay = watching(s), list = !page && (!relay || solo) && sequence(s), key = !list ? '' : s.step === 'fall' ? 'f' + s.y + ':' + s.ps.st + ':' + (s.ps.live ? s.ps.today.i : 'end') : s.y + ':' + s.se.today.d + (s.se.today.reel ? 'r' : '');
    // Opening another page and coming back keeps the place; a finished game stays on its last result.
    if (s && !list && !page && (s.tab || "now")==="now" && seq.key)seq={key,i:0};
    if (key && key !== seq.key) seq = {key, i: seenAll && !relay ? 99 : 0, done: seenAll && !relay};
    if (!relay) seenAll = false;
    held = [s, page];
    if (list && !relay) seq.i = Math.min(seq.i, list.length - 1);
    const first = list && (relay || seq.i) ? 2 : 0;
    const m = relay ? list && match(s, page, Math.min(solo.i, list.length - 1)) : list ? match(s, page, seq.i) : match(s, page), tv = get('tv'), clip = get('clip'), board = get('score');
    tv.hidden = board.hidden = !m;
    if (!m) {
      clearTimeout(timer);
      stopMotion();
      current = null;
      frames = null;
      get('camera')?.remove();
      clip.replaceChildren();
      return;
    }
    if (JSON.stringify(current) === JSON.stringify(m)) return;
    clearTimeout(timer);
    if(!list)seq.repeat=false;
    current = m;
    board.classList.toggle('close', m.close);
    board.replaceChildren(...[m.stamp + (m.live ? ' ' + m.inning + '회' : ' 종료'), m.away, (frame < 3 && m.prior || m.score).join(' : '), m.home].map((value,i) => {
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
    const stills=shots.map((image,i)=>{
      const frame=document.createElement('div');
      frame.className='still';
      frame.append(image);
      const layer=fabricLayer(m,...m.cuts[i]);
      if(layer) frame.append(layer);
      return frame;
    });
    clip.replaceChildren(...stills,call);
    get('camera')?.remove();
    const camera = document.createElement('div');
    camera.id = 'camera';
    const park = pic(m.stadium), plate = game(m.bat, m.dome ? 'indoor' : 'plate'), field = game(m.field, 'field');
    const sign=document.createElement('canvas');
    sign.width=1000;sign.height=563;sign.className='fabric sign';
    const eye=sign.getContext('2d');
    eye.fillStyle=getComputedStyle(tv).getPropertyValue('--sign').trim() || '#183254';eye.fillRect(402,210,194,90);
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
    cut(manual() || list && seq.done ? 3 : first);
    if (!manual()) {
      clearTimeout(timer);
      stadiumEngine();
      prepareStadium(m);
      backdrop ||= pic('photos/rooms/live.webp');
      // Don't spend the first cut waiting for cold images. Skip failed cameras.
      // One picture that never answers must not hold the broadcast, and the field does not need them all.
      const late = new Promise(resolve => setTimeout(resolve, 6000));
      Promise.race([Promise.allSettled([park,plate,turf,field,...shots].map(img => img.decode())), late]).then(() => {
        if (current !== m || frame !== first || list && seq.done) return;
        cut(globalThis.Player3D || park.naturalWidth && plate.naturalWidth ? first : 3);
      });
    }
  }
  return {engine: stadiumEngine, match, show, replay, solo: playOne, seen: () => { seenAll = true; }};
})();
