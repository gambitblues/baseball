// Optional integration check, run from the repository root with Playwright.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:640,height:360}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addScriptTag({path:'art-pack.js'});
    await page.addScriptTag({path:'parks/players.min.js'});
    const fs=require('node:fs')
    const skies=Object.fromEntries(Object.values(require('../league.js').T).map(({look})=>[
      look,'data:image/webp;base64,'+fs.readFileSync('parks/skies/'+look+'.webp','base64')
    ]))
    const checks=await page.evaluate(async skies=>{
      const cv=document.createElement('canvas');cv.width=960;cv.height=540;
      const ctx=cv.getContext('2d');
      const stats={maxPlayers:0,clips:0,shots:new Set(),draws:0};
      const plays=['hr','go','dp','sb','cs','sv','k','bk','sp','e','e','hr','hit','hit','fly','out','walk'];
      const parks=['tower','river','rail','gate','harbor','castle','peak','science','ridge','hanok','sun','bridge','whale','crane','pear','islands'];
      for(const [i,type] of plays.entries()){
        const look=parks[i%16],panorama=new Image()
        panorama.src=skies[look]
        if(i%2===0)await panorama.decode()
        const record=Object.freeze({type,look,panorama,bat:'T',field:'B',host:'B',homeKit:'home',inning:8,
          fieldPos:i===10?'중견수':i===2?'2루수':'유격수',flyError:i===10,batSeed:39+i,fieldSeed:91+i,full:i===0||i===7||i===16,hitBases:i===13?2:1,runCount:i>11&&i<16?1:undefined,onBase:i>11&&i<16?[3]:[],
          throwLeft:i%2===0,batLeft:i%3===0});
        const d=new Player3D.ReplayDirector(record,ART,false,i===12);
        await panorama.decode()
        if(d.builder.cfg.panorama!==panorama)throw Error('Stale panorama '+look)
        stats.maxPlayers=Math.max(stats.maxPlayers,d.players.length);
        const before=d.scene.children.length;
        const p=d.plan;
        let held=false,zoomed=false;
        for(let n=0;n<700&&d.time<p.end;n++){
          d.step(n%5===0?.047:1/60);
          d.rig.update(d,.02);
          stats.shots.add(d.rig.name);
          if(d.contactPlay&&d.time===p.hit){
            held=true;
            if(d.ball.position.distanceTo(p.contact)>.001)throw Error('Missed contact '+type);
            if(!zoomed&&d.camera.zoom>1&&i===0){d.render(ctx);stats.draws++}
          }
          if(d.camera.zoom>1)zoomed=true;
          if(d.time>p.hit+.2&&d.camera.zoom!==1)throw Error('Stuck zoom '+type);
          for(const actor of d.players){
            for(const part of [actor.root,...Object.values(actor.parts)]){
              if(!part.position.toArray().every(Number.isFinite))throw Error('Invalid pose '+type);
            }
          }
          if(!d.ball.position.toArray().every(Number.isFinite))throw Error('Invalid ball '+type);
          if(n===71&&[0,2,4,7,10,15].includes(i)){d.render(ctx);stats.draws++}
        }
        if(held!==d.contactPlay||zoomed!==d.contactPlay)throw Error('Wrong impact '+type);
        if(d.time<p.end)throw Error('Replay did not finish '+type);
        d.dispose();stats.clips++;
        if(d.scene.children.length!==3||before<=3)throw Error('Scene leak '+type+' '+d.scene.children.length);
      }
      return {...stats,shots:[...stats.shots]};
    },skies);
    console.log(checks);
    assert.equal(checks.clips,17);assert.equal(checks.maxPlayers,13);
    assert.ok(checks.shots.length>=10);assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
