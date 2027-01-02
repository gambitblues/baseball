// All team kits, home/away roles, postseason and older saves.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const Face = require('../face'), Lg = require('../league'), Year = require('../season');
const {CLUBS:names} = require('../data');
const ART = require('../art-pack');
const Days = {short:String, game:(s, d)=>d};
const {match} = vm.runInNewContext(fs.readFileSync(require.resolve('../broadcast'), 'utf8') + '\nBroadcast', {Face, Lg, Year, Days, ART});
const s = {G:{names, teams:[{log:[]}], ps:{}}, step:'day', se:{}};
// The batter's side is independent of the throwing hand, even in the same play.
for(const throws of ['R','L'])for(const bats of ['R','L','S']){
  const e={t:'hr',mine:true,home:1,op:1,id:1,v:2,fin:[2,0],inn:6};
  const state={...s,G:{...s.G,ps:{1:{bats},2:{throws}}},se:{today:{clip:Year.CLIP(e),d:4,play:e}}};
  const m=match(state);
  assert.equal(m.throwLeft,throws==='L');
  assert.equal(m.batLeft,bats==='S'?throws==='R':bats==='L');
  e.throwLeft=false;e.batLeft=true;
  assert.equal(match(state).throwLeft,false);
  assert.equal(match(state).batLeft,true);
}
const shots = new Set();
for (const t of ['hr','k','sp','sv','sb','cs','e','go','dp','bk']) {
  for (const mine of [true,false]) {
    if (!mine && ['dp','bk'].includes(t)) continue;
    for (const home of [0,1]) {
      const e = {t, mine, home, op:1, fin:[6,5], inn:9, th:true, pos:t==='dp'?'2루수':'유격수'};
      const clip = Year.CLIP(e);
      s.se.today = {clip, d:4, play:e};
      const m = match(s);
      assert.equal(m.cuts[0][0], mine === ['hr','sb'].includes(t) ? 'S' : 'T');
      assert.equal(m.field, m.cuts[0][0]);
      assert.equal(m.bat, m.cuts[1][0]);
      assert.equal(m.dome, !!home);
      assert.equal(m.type, t);
      assert.equal(m.visitor, home ? 'S' : 'T');
      assert.equal(m.host, home ? 'T' : 'S');   // 전광판은 홈 팀 것
      assert.ok(fs.existsSync(__dirname + '/../' + m.stadium));
      assert.notEqual(m.cuts[1][0], m.cuts[0][0]);
      assert.equal(m.score.join(), home?'5,6':'6,5');
      assert.ok(m.tense);
      if (t==='sp'||t==='sv') assert.doesNotMatch(m.result,/삼진/);
      for (const [,shot] of m.cuts) shots.add(shot);
    }
  }
}
// 배트 불꽃이 그려진 그림은 쓰지 않는다. 홈런은 베이스를 도는 그림으로
assert.equal(shots.size,11);
assert.ok(!shots.has('homer'));
for (const camera of ['plate','indoor','field']) shots.add(camera);
for (const name of names) for (const shot of shots) {
  const file = __dirname + '/../photos/game/' + Face.letter(name) + '-' + shot + '.webp';
  assert.equal(fs.readFileSync(file).toString('ascii',8,12),'WEBP');
}
s.step='fall';
s.ps={last:{op:1,scene:{clip:'hr-h'}},today:{h:1,a:0,sc:[1,4]}};
assert.equal(match(s).cuts[2][0],'S');
assert.equal(match(s,'menu'),undefined);
s.step='month';
s.G.teams[0].log.push([7,1,1,4,3]);
s.se.scene={d:7,clip:'k-a'};
assert.equal(match(s).result,'마운드 승부');
assert.equal(match(s).score.join(),'3,4');
console.log('Broadcast roles, scores and 224 broadcast assets passed');

// Each venue keeps its own playing surface through a change of sides.
s.step = 'day';
const surfaces = new Set();
for (const [i, name] of names.entries()) {
  const venue = Lg.of(name);
  const op = i || 1, home = i ? 0 : 1;
  for (const mine of [true, false]) {
    const play = {t:'hr', mine, op, home, fin:[5,4], inn:9};
    s.se.today = {clip:Year.CLIP(play), d:4, play};
    const m = match(s);
    if(venue.look==='islands'){
      assert.ok(m.park.startsWith('제주'));
      assert.equal(m.home,'제주');
    }
    assert.ok(Number.isInteger(m.batSeed) && Number.isInteger(m.fieldSeed));
    assert.equal(m.batSeed,match(s).batSeed);
    assert.equal(m.look,venue.look);
    assert.equal(m.turf, 'parks/' + venue.look + '-turf.webp');
    assert.equal(m.stadium, 'parks/' + venue.look + '-game.webp');
    const data = fs.readFileSync(__dirname + '/../' + m.turf);
    assert.equal(data.toString('ascii',8,12),'WEBP');
    surfaces.add(data.toString('base64'));
  }
}
assert.equal(surfaces.size, 16);
console.log('16 distinct home surfaces passed');

// One compact mark for the score strip and one full crest for club pages.
for (const prefix of ['club','mark']) {
  const marks = names.map(n => fs.readFileSync(__dirname + '/../photos/' + prefix + '-' + Face.letter(n) + '.svg', 'utf8'));
  assert.equal(new Set(marks).size, 16);
  for (const [i,svg] of marks.entries()) {
    const letter=Face.letter(names[i]);
    assert.ok(svg.includes('viewBox='));
    assert.ok(svg.includes(ART.kit(letter,'home').base),prefix+' palette '+letter);
  }
}
for (const scene of ['agent','signing','draft','rookie','champion','podium','locker','live']) {
  const image = fs.readFileSync(__dirname + '/../photos/rooms/' + scene + '.webp');
  assert.equal(image.toString('ascii',8,12),'WEBP');
}
console.log('32 team marks and 8 scene assets passed');

const wardrobe = new Set();
for (const n of names) {
  const letter = Face.letter(n);
  for (const style of ['home','road','alt']) {
    const kit = ART.kit(letter,style);
    assert.notEqual(kit.body,kit.ink);
    for(const key of ['brim','trim','pin','cuff','sleeve','frontNumber'])
      assert.match(kit[key],/^#[0-9a-f]{6}$/i,letter+' '+style+' '+key);
    for (const suffix of [style, style+'-back', style==='home' ? 'uni' : style+'-uni']) {
      const data = fs.readFileSync(__dirname + '/../photos/wear/' + letter + '-' + suffix + '.webp');
      assert.equal(data.toString('ascii',8,12),'WEBP');
      wardrobe.add(data.toString('base64'));
    }
  }
}
assert.equal(wardrobe.size,144);
for (const mine of [false,true]) {
  for (const [day,op,expected] of [[4,1,'home'],[5,1,'alt'],[5,2,'alt'],[5,8,'home']]) {
    const play={t:'hr',home:1,mine,op,fin:[3,1],v:'pitcher'};
    s.G.ps.pitcher={no:21};
    s.se.today={d:day,clip:Year.CLIP(play),play};
    const m=match(s);
    assert.equal(m.homeKit,expected);
    assert.equal(m.pitcherNo,21);
  }
}
console.log('48 jerseys, backs, portrait variants and kit rotation passed');
s.G.ps.pitcher.n='강유진';
s.G.ps.hitter={n:'이하늘',pos:'외야수',no:54};
for(const type of ['hr','k','dp','go','sb']){
  const play={t:type,pos:type==='dp'?'2루수':'유격수',home:1,mine:true,op:1,fin:[4,3],id:type==='k'?'pitcher':'hitter',
    v:type==='hr'?'pitcher':'hitter',p:'pitcher'};
  s.se.today={d:3,clip:Year.CLIP(play),play};
  const m=match(s);
  assert.equal(m.batterNo,type==='sb'?undefined:54);
  assert.equal(m.pitcherName,'강유진');   // 수비와 도루 장면도 누가 던졌는지 적는다
  delete play.p;if(['go','sb'].includes(type))assert.equal(match(s).pitcherName,undefined);   // 옛 기록
}

// One scalable contour per club, including the counters of B, P and R.
const contours = new Set();
for (const name of names) {
  const [face,welt,path] = ART.monograms[Face.letter(name)];
  for (const color of [face,welt]) assert.match(color,/^[0-9a-f]{6}$/i);
  assert.match(path,/^M.*Z$/);
  contours.add(path);
}
assert.equal(contours.size,16);
console.log('16 distinct helmet monograms passed');
// 유니폼에 찍힌 번호는 옷감 색과 견준다(design.cjs는 옷 뒤의 판만 볼 수 있다). 큰 글자라 어두운 테두리까지 쳐서 2.8
{
  const L = h => { const v = [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255).map(x => x<=.03928 ? x/12.92 : ((x+.055)/1.055)**2.4); return .2126*v[0]+.7152*v[1]+.0722*v[2]; };
  for (const t of Object.keys(ART.clubs)) {
    const {base} = ART.kit(t,'home');
    const face=L('#'+ART.monograms[t][0]);
    assert.ok((face+.05)/(L(base)+.05)>=4.5 || (L('#'+ART.monograms[t][1])+.05)/(L(base)+.05)>=4.5,t+' helmet');
    const fabrics=['home','road','alt'].map(k=>ART.kit(t,k).body);
    assert.equal(new Set(fabrics).size,3,t+' fabric variants');
  }
  for (const t in ART.clubs) for (const k of ['home','road','alt']) { const {body,ink} = ART.kit(t,k), a = L(body), b = L(ink); assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05) >= 2.8, t+' '+k); }
}
console.log('유니폼 번호 48벌 읽힘');

// The standalone replay bundle must follow the simulation's host park, including asymmetric gaps.
const stadium = vm.runInNewContext(fs.readFileSync(__dirname+'/../parks/stadium.min.js','utf8')+'\nStadium3D',{});
const configs=stadium.STADIUM_CONFIGS;
assert.equal(Object.keys(configs).length,16);
const cameraFiles=new Set(),panoramas=new Set();
for(const venue of Object.values(Lg.T)){
  const cfg=configs[venue.look],d=cfg.dimensions;
  assert.equal(cfg.name,ART.location(venue.park));
  assert.equal(cfg.type,venue.dome?'dome':'outdoor');
  assert.deepEqual([d.left,d.leftCenter,d.center,d.rightCenter,d.right,d.wallHeight],[...venue.d,venue.w]);
  assert.ok(['#183254','#1B4332'].includes(cfg.palette.batterEyeColor));
  assert.ok(['stripes','checker','radial','artificial'].includes(cfg.ground.turfType));
  const sky=fs.readFileSync(__dirname+'/../parks/skies/'+venue.look+'.webp');
  assert.equal(sky.toString('ascii',8,12),'WEBP');
  assert.equal(sky.toString('ascii',12,16),'VP8 ');
  assert.deepEqual([sky.readUInt16LE(26),sky.readUInt16LE(28)],[1904,816]);
  panoramas.add(sky.toString('base64'));
  assert.ok(cfg.backdrops.length);
  for(const key of cfg.backdrops)assert.equal(typeof stadium.BACKDROP_MODULES[key],'function');
  for(const view of ['bat','pitch']){
    const data=fs.readFileSync(__dirname+'/../parks/'+venue.look+'-'+view+'.webp');
    assert.equal(data.toString('ascii',8,12),'WEBP');
    cameraFiles.add(data.toString('base64'));
  }
}
assert.equal(panoramas.size,16);
assert.equal(cameraFiles.size,32);
console.log('16 stadium profiles, two broadcast angles per park passed');

// Check the shipped offline player bundle without requiring GPU access in league CI.
const fakeContext=new Proxy({}, {get(o,k){
  if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop(){}});
  return ()=>{};
}});
const suite=vm.runInNewContext(fs.readFileSync(__dirname+'/../parks/players.min.js','utf8')+'\nPlayer3D',{
  document:{createElement:()=>({getContext:()=>fakeContext})},Path2D:class{}
});
for(const handedness of ['L','R']){
  const roster=['batter','pitcher','catcher','runner','fielder'].map(role=>
    suite.createChibiPlayer({role,handedness,monogram:ART.monograms.T}));
  const [bat,pitcher,catcher,runner,fielder]=roster;
  const scene=bat.root.clone(false);
  for(const p of roster)scene.add(p.root);
  const juice=new suite.BaseballJuiceSystem(scene);
  const events=[];
  const step=(count,dt=.017)=>{for(let i=0;i<count;i++)juice.step(dt,null)};
  assert.ok(bat.parts[handedness==='R'?'rightHand':'leftHand'].getObjectByName('bat'));
  assert.ok(catcher.root.getObjectByName('mask'));
  assert.ok(runner.root.getObjectByName('slidingMitt'));
  assert.ok(fielder.root.getObjectByName('glove'));
  juice.triggerPitch(pitcher,{onRelease:()=>events.push('release')});
  juice.triggerSwing(bat,{swingType:'power',onImpactWindow:()=>events.push('contact')});
  step(4,.29);
  assert.deepEqual(events,['contact','release']);
  juice.triggerContact(bat.root.position,{quality:'homerun'});
  assert.equal(juice.step(.05,null).simDt,0);
  assert.ok(Math.abs(juice.step(.05,null).simDt-.025)<1e-6);
  juice.triggerCatcherReceive(catcher);
  step(18);
  assert.equal(catcher.parts.headGroup.position.y,.89);
  for(const style of ['head','feet']){
    juice.startRun(runner);step(12);
    juice.triggerSlide(runner,{style,onBaseTouch:()=>events.push(style),onComplete:()=>events.push('done')});
    step(65);
    assert.equal(runner.parts.headGroup.position.y,1.12);
  }
  assert.deepEqual(events.slice(2),['head','done','feet','done']);
  juice.dispose();roster.forEach(p=>p.dispose());assert.equal(scene.children.length,0);
}
console.log('Five SD roles, both hands, event timing, hitstop and disposal passed');

// Fielding uses the existing motion clock, including short jobs and reentrant throws.
for(const handedness of ['R','L']){
  const f=suite.createChibiPlayer({role:'fielder',handedness});
  const scene=f.root.clone(false);
  scene.add(f.root);
  f.root.position.set(3,2,1);
  const j=new suite.BaseballJuiceSystem(scene);
  assert.equal(suite.attachFieldingActions(j),j);
  const events=[];
  const point=v=>assert.ok(v.toArray().every(Number.isFinite));
  const release=pos=>{point(pos);events.push('release')};
  const complete=()=>events.push('done');
  for(const kind of ['DiveCatch','JumpCatch','WallJumpCatch']){
    for(const success of [false,true]){
      events.length=0;
      j.ballTrail.start();j.startRun(f);j.step(.1);
      const side=handedness==='R'?'right':'left';
      j['trigger'+kind](f,{side,catchSuccess:success,wallBackZ:.45,
        onWallKick:pos=>{point(pos);assert.ok(pos.z>1);events.push('kick')},
        onCatch:(pos,ok)=>{
          point(pos);assert.equal(ok,success);events.push('catch');
          assert.equal(j.ballTrail.active,!success);
          if(kind==='DiveCatch')assert.equal(pos.x>3,side==='right');
          if(success)assert.ok(j.hitstopTimer>0);
        },onComplete:complete});
      j.step(1.3);j.step(.3);
      assert.deepEqual(events,kind==='WallJumpCatch'?['kick','catch','done']:['catch','done']);
      assert.equal(f.parts.headGroup.position.y,1.12);
    }
  }
  events.length=0;
  j.triggerDoublePlayPivot(f,{pivotDir:handedness==='R'?'left':'right',
    onBagTouch:pos=>{point(pos);events.push('bag')},onRelease:release,onComplete:complete});
  for(let i=0;i<60;i++)j.step(1/60);
  assert.deepEqual(events,['bag','release','done']);
  events.length=0;
  j.triggerJumpCatch(f,{onCatch:()=>j.triggerQuickThrow(f,{onRelease:release,onComplete:complete}),
    onComplete:()=>assert.fail('replaced jump completed')});
  j.step(.9);j.step(.7);
  assert.deepEqual(events,['release','done']);
  assert.throws(()=>j.triggerQuickThrow(f,{duration:0}),/duration/);
  j.dispose();f.dispose();assert.equal(scene.children.length,0);
}
console.log('Five fielding actions, misses, skipped frames and chained throws passed');

// 타격 순간의 고리와 파편은 넣지 않는다
for (const f of ['../parks/BaseballPlayerSuite.js','../parks/players.min.js']) assert.ok(!/triggerContact\([^}]*spawnContactBurst/.test(fs.readFileSync(require.resolve(f),'utf8')), f);
for(const strength of [0,.5,1]){
  const {hold,zoom}=suite.contactFeedback(.041,strength);
  assert.ok(Math.abs(hold-(.032+.043*strength))<1e-8);
  assert.ok(zoom>1&&zoom<1.04);
  assert.equal(suite.contactFeedback(.19,strength).zoom,1);
}
for(const key of ['bat_normal','bat_power','hit_normal','homerun']){
  const {color,opacity}=suite.TRAIL_PRESETS[key];
  assert.ok(parseInt(color.slice(5),16)>=parseInt(color.slice(1,3),16)&&opacity<.36);
}
console.log('타격 파편 없음, 타구 강도별 정지와 카메라 복귀 확인');
// Match the spin-only displacement against a gravity/drag baseline at the
// same release velocity. Negative X is the throwing-arm side for an RHP.
const Vec=suite.bases[0].constructor;
const movement={};
for(const key of ['fourSeam','twoSeam','slider','change','splitter','curve','cutter','sweeper']){
  const trace=spin=>suite.flight(new Vec(0,1.6,-17),new Vec(0,2,40),.4,{spin}).at(-1);
  const none=trace(new Vec());
  const right=trace(suite.pitchSpin(key,-1)).sub(none),left=trace(suite.pitchSpin(key,1)).sub(none);
  assert.ok(Math.abs(right.x+left.x)<1e-6&&Math.abs(right.y-left.y)<1e-6);
  movement[key]=right;
}
assert.ok(movement.twoSeam.x<movement.fourSeam.x&&movement.fourSeam.x<0&&movement.twoSeam.y<movement.fourSeam.y);
assert.ok(movement.sweeper.x>movement.slider.x&&movement.slider.x>movement.cutter.x&&movement.cutter.x>0);
assert.ok(movement.splitter.y<movement.change.y&&movement.curve.y<movement.splitter.y);
assert.equal(suite.pitchForms.length,10);
const lowCurve=suite.planPlay({type:'bk',pitchKind:'curve',fieldSeed:2,batSeed:3,inning:9},configs.castle);
assert.ok(lowCurve.pitch.at(-1).distanceTo(lowCurve.contact)<.001);
assert.equal(suite.batForms.length,12);
for(const [i,cfg] of Object.values(configs).entries()){
  const input={fieldSeed:21*i,batSeed:i*7,inning:7,fieldPos:'유격수',gust:.7};
  for(const pitchKind of Object.keys(suite.pitches)){
    const play=suite.planPlay({...input,pitchKind,type:'hr'},cfg);
    assert.ok(play.pitch.at(-1).distanceTo(play.contact)<.001);
    assert.ok(play.batted.fence.clear);
    assert.ok(play.batted.fence.point.y>cfg.dimensions.wallHeight);
  }
  for(const type of ['sb','cs','dp','go','e']){
    const params=Object.freeze({...input,type});
    const a=suite.planPlay(params,cfg),b=suite.planPlay(params,cfg);
    assert.equal(a.bag,b.bag);
    assert.ok(a.throw.at(-1).distanceTo(b.throw.at(-1))<1e-8);
    if(a.touch)assert.equal(a.touch<a.bag,type==='sb');
    if(a.pick)assert.ok(a.pick.time<a.throwAt-a.hit);
    if(type==='dp')assert.ok(a.relayAt>a.bag);
  }
}
const wallHit=suite.flight(new Vec(0,1,0),new Vec(0,0,-15),.4,{wall:3,height:3});
assert.equal(wallHit.fence.clear,false);assert.ok(wallHit.at(-1).z> -3);
console.log('120 Hz trajectories, mirrored pitch movement, wall clearance and relay timing passed');
for(const throwLeft of [true,false])for(const batLeft of [true,false]){
  const pitcher=suite.createChibiPlayer({role:'pitcher',handedness:throwLeft?'L':'R'});
  const batter=suite.createChibiPlayer({role:'batter',handedness:batLeft?'L':'R'});
  const glove=throwLeft?pitcher.parts.rightHand:pitcher.parts.leftHand;
  assert.ok(glove.getObjectByName('glove'));
  const stride=throwLeft?pitcher.parts.rightFoot:pitcher.parts.leftFoot;
  const front=batLeft?batter.parts.rightFoot:batter.parts.leftFoot;
  const back=batLeft?batter.parts.leftFoot:batter.parts.rightFoot;
  for(let i=0;i<12;i++){
    const plan=suite.planPlay({type:'hr',throwLeft,batLeft,
      fieldSeed:i,batSeed:i,inning:1},configs.river);
    assert.equal(Math.sign(plan.release.x),throwLeft?1:-1);
    suite.windup(pitcher,plan.form[4]*.45,plan);
    assert.ok(stride.position.y>.035);
    suite.windup(pitcher,plan.form[4],plan);
    assert.ok(glove.position.x*plan.release.x<0);
    assert.ok(suite.world(suite.hand(pitcher)).distanceTo(plan.release)<1e-5);
    suite.swingPose(batter,plan.hit,plan,'hr');
    assert.equal(Math.sign(batter.root.position.x),batLeft?1:-1);
    assert.ok(suite.world(front).z<suite.world(back).z);
    const sweetSpot=suite.hand(batter).localToWorld(new Vec(0,.61*suite.BAT,0));
    assert.ok(sweetSpot.distanceTo(plan.contact)<1e-5);
  }
  pitcher.dispose();batter.dispose();
}
console.log('Both throwing hands and both batting sides align at release and contact');

// 구속은 선수 카드의 최고 구속을 넘지 않는다. 직구는 그 근처, 모르는 투수면 표시하지 않는다
for(const top of [138,147,156])for(const pitchKind of ['fourSeam','change','curve']){
  const v=[];for(let i=0;i<60;i++){const q=suite.planPlay({type:'k',pitchKind,fieldSeed:i*13,batSeed:i*7,inning:1+i%9,topSpeed:top},configs.castle);assert.ok(q.known&&q.speed<=top,pitchKind+' '+q.speed+' > '+top);v.push(q.speed)}
  const avg=v.reduce((a,b)=>a+b)/v.length;if(pitchKind==='fourSeam')assert.ok(avg>top-6&&avg<top-2.5,'직구 평균 '+avg);else assert.ok(avg<top-15,pitchKind+' '+avg);
}
assert.equal(suite.planPlay({type:'k',fieldSeed:3,batSeed:3},configs.castle).known,false);
console.log('구속이 선수 카드와 맞음');
