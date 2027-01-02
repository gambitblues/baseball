// Who looks where? Throws, catches and bystanders, measured in degrees against the ball. Run from the repository root.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  const page=await b.newPage();page.on('pageerror',e=>{console.log('ERR',e.message);process.exitCode=1});
  await page.addScriptTag({path:'art-pack.js'});await page.addScriptTag({path:'parks/players.min.js'});
  const out=await page.evaluate(()=>{
    const V=Player3D.bases[0].constructor,deg=x=>x*180/Math.PI,acc={},worst={};
    const gap=(p,to,head)=>{const r=p.root.position,a=Math.atan2(to.x-r.x,to.z-r.z)-p.root.rotation.y-(head?p.parts.headGroup.rotation.y+(p.parts.torsoGroup.rotation.y||0)*0:0);return Math.abs(deg(Math.atan2(Math.sin(a),Math.cos(a))))};
    const put=(k,v,tag)=>{const o=acc[k]=acc[k]||[0,0,0,0];o[0]++;o[1]+=v;if(v>o[2]){o[2]=v;worst[k]=tag}if(v>75)o[3]++};
    const cases=[];for(const pos of ['1루수','2루수','3루수','유격수'])for(const t of ['go','dp','e','out'])cases.push([t,pos,0,t==='out'?1:0]);for(const pos of ['좌익수','중견수','우익수']){cases.push(['fly',pos,0,1]);for(const h of [1,2])cases.push(['hit',pos,h,1])}cases.push(['sb'],['cs'],['hr'],['e','중견수']);
    for(const [type,fieldPos,hitBases,run] of cases)for(let i=0;i<4;i++){
      if(type==='dp'&&fieldPos==='1루수')continue;
      const d=new Player3D.ReplayDirector({type,fieldPos,hitBases,runCount:run,onBase:run?[type==='out'?3:i%2+2]:[],flyError:type==='e'&&fieldPos==='중견수',look:['river','tower','gate','pear'][i],bat:'T',field:'B',host:'B',homeKit:'home',inning:8,batSeed:39+i*7,fieldSeed:91+i*3,throwLeft:i%2===0,batLeft:i%3===0},ART,false,false),p=d.plan;
      const tag=type+' '+(fieldPos||'')+' '+(hitBases||'')+' #'+i,at=[];const ev=(t,k,f)=>at.push([t,k,f]);
      const thrower=p.touch?d.catcher:d.primary,end=p.throw?.at(-1),from=p.throw?.[0],recv=p.outfield||p.relay||p.touch||p.toSecond?d.pivot:d.first;
      if(p.throw&&!p.solo){ev(p.throwAt-.01,'던지는 사람 몸',()=>gap(thrower,end));ev(p.bag-.06,'받는 사람 몸',()=>gap(recv,from));ev(p.bag-.06,'받는 사람 얼굴',()=>gap(recv,from,1))}
      if(p.relay){ev(p.relayAt-.01,'중계하는 사람 몸',()=>gap(d.pivot,p.relay.at(-1)));ev(p.relayAt+p.relay.duration-.06,'1루에서 받는 사람 몸',()=>gap(d.first,p.relay[0]));ev(p.relayAt+p.relay.duration-.06,'1루에서 받는 사람 얼굴',()=>gap(d.first,p.relay[0],1))}
      if(p.pick&&!d.m.flyError)ev(p.hit+p.pick.time-.05,'타구를 잡는 사람 몸',()=>gap(d.primary,p.batted[0]));
      at.sort((a,b)=>a[0]-b[0]);let n=0,f=0;
      while(d.time<p.end-.02&&f++<1400){d.step(1/60);d.rig.update(d,1/60);while(at[n]&&d.time>=at[n][0]){put(at[n][1],at[n][2](),tag);n++}
        if(f%12===0&&d.time>p.hit+.5&&d.time<p.end-.7&&d.ball.visible)for(const [k,q] of Object.entries({투수:d.pitcher,포수:d.catcher,...d.field})){const still=!q.last||q.last.distanceTo(q.root.position)<.05;q.last=q.root.position.clone();if(still)put('서 있는 '+(q===d.pitcher?'투수':q===d.catcher?'포수':/익수|견수/.test(k)?'외야수':'내야수')+' 얼굴',gap(q,d.ball.position,1),tag)}}
      d.dispose();
    }
    return Object.entries(acc).map(([k,o])=>`${k}: ${o[0]}번, 평균 ${(o[1]/o[0]).toFixed(0)}도, 가장 큼 ${o[2].toFixed(0)}도(${worst[k]}), 75도 넘음 ${(o[3]/o[0]*100).toFixed(0)}%`);
  });
  console.log(out.join('\n'));await b.close();
  const bad=out.filter(x=>/(받는|던지는|중계하는|잡는)/.test(x)&&+x.match(/75도 넘음 (\d+)/)[1]>2||/서 있는/.test(x)&&+x.match(/75도 넘음 (\d+)/)[1]>12);
  if(bad.length){console.log('다른 데를 봄:\n'+bad.join('\n'));process.exitCode=1}
})();
