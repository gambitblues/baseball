import {ready,pickup,stretchAtFirst,brakeAndTag,strideThroughBag,runOut} from './Footwork.js';
import {closeBowl} from './Perimeter.js';
export * from './FieldingReplay.js';
export {windup,swingPose,world,hand} from './DiamondMotion.js';
export * from './ReplayPhysics.js';
import * as T from 'three';
import {StadiumBuilder,STADIUM_CONFIGS,drawAmbient} from './StadiumBuilder.js';
import {createChibiPlayer,BaseballJuiceSystem} from './BaseballPlayerSuite.js';
import {attachFieldingActions} from './BaseballFieldingAddon.js';
import {planPlay,fenceAt,bases,B,defense,dt,sample,ease,clamp} from './ReplayPhysics.js';
import {windup,swingPose,slideRoute,runThrough,reach,hand,mitt,world,look,gait,chase} from './DiamondMotion.js';
import {leadAndReturn,takeBase,supportAssignments,supportMotion} from './TeamMovement.js';
import {BroadcastCamera} from './BroadcastCamera.js';
import {Inertia} from './Inertia.js';
import {nameCard,pitchTag,call} from './Graphics.js';
import {studioLight,finish,softBackground,grade} from './Look.js';
const V=T.Vector3,SOFT=['hero','dugout'];
const labels={fourSeam:'포심',twoSeam:'투심',slider:'슬라이더',change:'체인지업',splitter:'스플리터',curve:'커브',cutter:'커터',sweeper:'스위퍼',fork:'포크',sinker:'싱커',knuckle:'너클'};
const breaking=['slider','curve','sweeper','cutter'];
const ground=(v,y=0)=>v.clone().setY(y);
const aim=(p,v)=>p.root.rotation.y=Math.atan2(v.x-p.root.position.x,v.z-p.root.position.z);

// Box panels and trusses share geometry. Batch them once, independent of the replay camera.
function batch(root){
  const groups=new Map();
  for(const obj of root.children){
    if(obj.isInstancedMesh||obj.geometry?.type!=='BoxGeometry')continue;
    if(!groups.has(obj.material))groups.set(obj.material,[]);
    groups.get(obj.material).push(obj);
  }
  for(const [mat,items] of groups){
    if(items.length<3)continue;
    const mesh=new T.InstancedMesh(items[0].geometry,mat,items.length);
    items.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);root.remove(o)});
    mesh.castShadow=items.some(o=>o.castShadow);root.add(mesh);
  }
}
// 2 everything, 1 no soft background, 0 no shadows and a smaller picture. Drops when frames run late
// and stays down for the rest of the visit.
let cached,expiry,quality=2;
function teardown(){
  if(!cached)return;
  const {builder,renderer,sun}=cached;
  builder.disposeCurrent();sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();cached=null;
}
function venue(m,hardwareOnly){
  clearTimeout(expiry);
  if(cached?.renderer.getContext().isContextLost())teardown();
  if(!cached){
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:hardwareOnly});
    if(!context)throw Error('No accelerated field');
    const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    const scene=new T.Scene(),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();
    scene.add(sun,hemi,sun.target);
    const builder=new StadiumBuilder(scene,{sun,hemi},renderer);
    cached={renderer,scene,sun,builder,env:studioLight(renderer)};
  }
  const {builder,renderer}=cached;
  const weather=m.stadium?.includes('-rain')?'rain':m.night&&!m.dome?'night':'game';
  if(cached.key!==m.look+weather){
    builder.loadStadium(m.look,weather,m.panorama);
    batch(builder.root);
    closeBowl(builder);
    cached.key=m.look+weather;
  }
  const small=innerWidth<700||navigator.hardwareConcurrency<=4;
  renderer.setSize(...(quality<1?[640,360]:small?[768,432]:[960,540]),false);
  renderer.shadowMap.enabled=quality>0;
  return cached;
}
function shadow(){
  const mesh=new T.Mesh(new T.PlaneGeometry(1.45,.98),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v; void main(){gl_FragColor=vec4(.075,.04,.08,.58*(1.-smoothstep(.05,.49,length(v-.5))));}'
  }));
  mesh.rotation.x=-Math.PI/2;return mesh;
}
function baseball(){
  const ball=new T.Mesh(new T.SphereGeometry(.072,24,16),new T.MeshStandardMaterial({color:0xffffff,emissive:0x575757,roughness:.78}));
  const pts=[];
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32;
    pts.push(new V(Math.cos(a),Math.sin(a),.72*Math.sin(2*a)).normalize().multiplyScalar(.072));
  }
  ball.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),80,.0035,5,true),new T.MeshBasicMaterial({color:0xa22c29})));
  return ball;
}
function disposeMesh(root){
  root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});root.removeFromParent();
}
function detail(player){
  const small=[];
  player.root.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry;
    if(g.type==='ConeGeometry'||g.type==='BoxGeometry'&&g.parameters.height<.075)small.push(o);
    else if(g.type==='SphereGeometry'||g.type==='CapsuleGeometry')o.castShadow=true;
    o.receiveShadow=true;
  });
  player.small=small;
  player.shadow=shadow();
}

export class ReplayDirector{
  constructor(m,art,hardwareOnly=true,repeat=false){
    this.m=m;this.repeat=repeat;this.plan=planPlay(m,STADIUM_CONFIGS[m.look]);
    const {scene,builder,renderer}=venue(m,hardwareOnly);
    this.scene=scene;this.builder=builder;this.renderer=renderer;
    this.camera=new T.PerspectiveCamera(32,16/9,.12,490);
    this.rig=new BroadcastCamera(this.camera);
    this.players=[];this.field={};this.runners=[];
    this.juice=attachFieldingActions(new BaseballJuiceSystem(scene));
    this.ball=baseball();scene.add(this.ball);
    try{
      const add=(role,offense,pos,person={},left=false)=>{
        const team=offense?m.bat:m.field,kit=art.kit(team,team===m.host?m.homeKit:'road');
        // The same person always looks the same: everything here comes from the name.
        let h=2166136261;for(const ch of String(person.name||role+pos.x))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
        const look={skinHex:['#f4caa3','#eebb90','#f7d4b2','#e0a77b','#d1936a'][h%5],hairHex:['#2a1c17','#1b181c','#3d281d','#5a3a25'][(h>>>4)%4],brow:(h>>>7)%3};
        const p=createChibiPlayer({...look,role,kit,seed:offense?m.batSeed:m.fieldSeed,handedness:left?'L':'R',
          teamPrimary:kit.body,teamSecondary:kit.ink,teamAccent:kit.cuff,monogram:art.monograms[team],
          helmetHex:kit.base,chestText:kit.name,pinstripe:!!kit.spacing,playerName:person.name||'',number:person.no??''});
        {const w=.96+((h>>>10)%9)*.01,tall=.965+((h>>>14)%8)*.01;p.root.scale.set(w,tall,w)}
        this.players.push(p);detail(p);finish(p.root,cached.env);p.root.position.copy(pos);scene.add(p.root,p.shadow);return p;
      };
      this.pitcher=add('pitcher',false,new V(0,0,-18.44),{name:m.pitcherName,no:m.pitcherNo},m.throwLeft);
      this.hitter=add('batter',true,new V(.96*this.plan.side,0,0),{name:m.batterName,no:m.batterNo},m.batLeft);
      this.catcher=add('catcher',false,new V(0,0,.98),m.catchPlayer);
      this.catcher.root.rotation.y=Math.PI;
      const pivot=this.plan.pivot||'2루수';
      for(const [key,pos] of Object.entries(defense)){
        const info=key===m.fieldPos?m.defender:key===pivot?{name:m.pivotName,no:m.pivotNo}:{};
        this.field[key]=add('fielder',false,pos,info);
        aim(this.field[key],bases[0]);
      }
      this.primary=this.field[this.plan.pos];this.pivot=this.field[pivot];this.first=this.field['1루수'];
      this.contactPlay=!!this.plan.batted;this.support=supportAssignments(this.plan);
      if(this.plan.touch||m.type==='dp'){
        this.runner=add('runner',true,bases[1],m.runPlayer);
      }
      const occupied=m.full?3:m.type==='hr'?clamp((m.runCount||1)-1,0,3):0;
      if(this.plan.outfield||m.type==='out'){
        const on=(m.onBase||[]).filter(b=>b>0&&b<4).sort((a,b)=>b-a),score=m.runCount||0;
        on.forEach((base,i)=>this.runners.push({base,scores:i<score&&base>1,p:add('runner',true,bases[base],i?{}:m.runPlayer)}));
      }else for(let base=this.runner?2:1;base<=occupied;base++)this.runners.push({base,p:add('runner',true,bases[base])});
      this.inertia=new Inertia();this.builder.board?.userData.write(m);this.frameSun(new V(0,0,-9),24);this.time=-1.12;this.acc=0;this.slow=0;this.shake={x:0,y:0,roll:0};
      this.duration=this.plan.end+1.12+.14+(repeat?.57:0);
      this.position(this.time,this.time);
    }catch(e){this.dispose();throw e}
  }
  position(t,last){
    const {m,plan:p,juice:j,pitcher,hitter,catcher,ball,primary:f,pivot,runner}=this;
    const h=t-p.hit,rel=p.form[4],cross=x=>last<x&&t>=x;
    windup(pitcher,t,p);
    swingPose(hitter,t,p,m.type,m.looking);
    if(t<rel)ball.position.copy(world(hand(pitcher)));
    else ball.position.copy(sample(p.pitch,t-rel));
    if(cross(rel)){
      j.ballTrail.start(breaking.includes(p.kind)?'breaking':p.speed>=150?'power_pitch':'fastball');
      j.vfx.spawnDust(world(m.throwLeft?pitcher.parts.rightFoot:pitcher.parts.leftFoot),{count:4,scale:.48});
    }
    if(cross(p.hit-.105)&&['hr','hit','fly','out','go','dp','e','k','bk'].includes(m.type)&&!m.looking)j.batTrail.start(m.type==='hr');
    if(cross(p.hit+.13))j.batTrail.stop();
    if(cross(p.hit)){
      if(this.contactPlay){
        const exitSpeed=p.batted[1].distanceTo(p.batted[0])/dt;
        j.triggerContact(p.contact,{quality:m.type==='hr'?'homerun':'normal',strength:clamp((exitSpeed-24)/21)});
      }
      else if(m.type==='k'||m.type==='bk')hitter.setExpression('shocked');
    }
    if(h<.026){
      look(catcher,ball.position,.26);
      reach(catcher,mitt(catcher),new V(p.contact.x,p.contact.y,.48),ease((t-rel)/.38));
    }
    if(f&&h<p.reaction)ready(f,h,ball.position);
    if(this.contactPlay&&h>=0){
      ball.position.copy(sample(p.batted,h));if(p.outfield)this.outPlay(t,last,cross);else this.fieldPlay(t,last,cross);
      if(h>.39){
        const bat=this.dropped||hand(hitter).getObjectByName('bat');
        if(bat.parent===hand(hitter)){
          this.scene.attach(bat);this.dropped=bat;
          this.dropStart=bat.position.clone();this.dropRot=bat.quaternion.clone();
        }
        const k=clamp((h-.39)/.43);
        bat.position.copy(this.dropStart).add(new V(.56*p.side*k,.31*k,k*.25));bat.position.y=mixHeight(this.dropStart.y,k);
        bat.quaternion.copy(this.dropRot).slerp(new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,.66,0)),k);
        const run=h-.39;
        const start=hitter.root.position.clone();
        const angle=hitter.root.rotation.y;
        const round=m.type==='hr'||m.type==='hit'&&m.hitBases>1;
        const distance=runThrough(hitter,run,p.runSpeed,round);
        strideThroughBag(hitter,distance,round);
        if(!round&&distance>27.432)runOut(hitter,distance);
        const weight=ease(run/.31);
        hitter.root.position.lerp(start,1-weight);
        hitter.root.rotation.y=angle+(hitter.root.rotation.y-angle)*weight;
        hitter.parts.headGroup.rotation.y*=1-weight;
        if(m.type==='hr')look(hitter,ball.position,.6*weight);
        if(cross(p.hit+.52))j.vfx.spawnDust(hitter.root.position,{count:4,scale:.63});
      }
    }else if(h>=0){
      const target=new V(p.contact.x,p.contact.y,.48);
      ball.position.lerp(target,clamp(h/.026));
      if(cross(p.hit+.026))j.triggerCatcherReceive(catcher);
      if(h>.026)ball.visible=false;
      if(m.type==='bk'){
        const block=ease(h/.09)*(1-ease((h-.26)/.24));
        catcher.parts.torsoGroup.rotation.x=.24+.45*block;
        catcher.parts.headGroup.position.y=.89-.21*block;
        mitt(catcher).position.y=.5-.37*block;
      }
      if(p.touch)this.steal(t,last,cross);
    }
    if(p.touch&&h<0)slideRoute(runner,Math.max(0,t),p.touch,p.friction,m.type==='sb');
    if(runner&&m.type==='dp'){
      const touch=p.bag+.25;
      slideRoute(runner,Math.max(0,h),touch-p.hit,p.friction,false);
      if(cross(touch-.38))j.triggerSlide(runner,{duration:.7,style:'feet'});
    }
    if(p.outfield||m.type==='out')for(const r of this.runners)takeBase(r.p,r.base,t,m.type==='fly'?p.hit+p.pick.time-.2:p.hit,r.scores?p.scoreAt:0,p.runSpeed*.79);
    else for(const {base,p:extra} of this.runners)leadAndReturn(extra,base,t,p.hit,m.type==='hr',p.runSpeed*.79);
    supportMotion(this,t);
    if(h>0){this.attend(t);this.fenceIn()}
    if(cross(p.end-.68)){
      const star=['hr','hit','walk'].includes(m.type)?hitter:(m.type==='fly'||m.type==='out')&&p.scoreAt?this.runners[0]?.p||hitter:m.type==='sb'?runner:m.type==='cs'?pivot:f||pitcher;
      star.setExpression(m.type==='e'?'shocked':m.type==='hr'?'wink':'happy');
      j.ballTrail.stop();
    }
    if(t>=rel&&h<0&&p.spinAxis.lengthSq()){
      ball.setRotationFromAxisAngle(p.spinAxis,(t-rel)*p.rpm*Math.PI/30);
    }else ball.rotation.set(t*p.rpm*Math.PI/30,0,0);
  }
  // The fence is solid: no fielder's feet pass the edge of the warning track.
  fenceIn(){
    const dim=this.builder.cfg.dimensions;
    for(const q of Object.values(this.field)){
      const r=q.root.position;if(r.z>-45)continue;
      const len=Math.hypot(r.x,r.z),max=fenceAt(dim,Math.atan2(r.x,-r.z))-1;
      if(len>max){r.x*=max/len;r.z*=max/len}
    }
  }
  // Everyone watches the play. Receivers square up to the throw, throwers to their target,
  // and a covered bag keeps its foot while the body turns. checkFacing.cjs measures this.
  attend(t){
    const {plan:p,m,ball,primary:f,pivot,first,pitcher,catcher}=this,h=t-p.hit;
    if(ball.visible)this.focus=ball.position.clone();
    const focus=this.focus||bases[0],relayEnd=p.relay?p.relayAt+p.relay.duration:0;
    const receiver=p.touch||p.relay||p.outfield||p.toSecond?pivot:first;
    const face=(q,to,rate,head=.7)=>{
      const r=q.root.position,want=Math.atan2(to.x-r.x,to.z-r.z),now=q.yaw??q.root.rotation.y;
      const gap=Math.atan2(Math.sin(want-now),Math.cos(want-now));
      q.yaw=now+gap*(1-Math.exp(-dt*rate));q.root.rotation.y=q.yaw;
      if(q.bag){
        // Turn about the foot on the bag, not about the middle of the body.
        const c=Math.cos(q.yaw),s=Math.sin(q.yaw);
        r.set(q.bag.x+c*q.step,0,q.bag.z-s*q.step);
      }
      if(head)look(q,to,head);
    };
    for(const q of Object.values(this.field)){
      const r=q.root.position,ran=q.was&&q.was.distanceTo(r)>.014;
      q.was=r.clone();
      if(ran&&!q.atBase){q.yaw=undefined;continue}
      if(q===f&&p.pos){
        const at=p.pick?.time??p.batted?.fence?.time??0;
        if(m.type==='hr'||m.flyError||h<at+(m.type==='go'?.42:.06))continue;
        if(p.solo&&t>=p.throwAt&&t<p.bag)continue;
        if(!q.atBase){face(q,t<p.throwAt+.12?p.throw.at(-1):focus,t<p.throwAt+.12?17:8,t<p.throwAt-.16||t>p.throwAt+.3?.7:0);continue}
      }
      if(q===receiver&&p.throw&&t<p.bag+.06){face(q,t>p.throwAt-.5?p.throw[0]:focus,15,t<p.bag-.2?.7:.35);continue}
      if(p.relay&&q===pivot&&t<p.relayAt+.25){face(q,bases[1],19,0);continue}
      if(p.relay&&q===first){face(q,t>p.throwAt-.3&&t<relayEnd+.06?p.relay[0]:focus,13,t<relayEnd-.2?.7:.35);continue}
      if(p.touch&&q===pivot&&t<p.touch+.5)continue;
      face(q,focus,9);
    }
    if(this.contactPlay||p.touch){
      const back=ease((h-.16)/.3);
      if(back>0){pitcher.yaw=pitcher.yaw??pitcher.root.rotation.y;face(pitcher,focus,10,.8*back)}
      if(h>.45&&!(p.touch&&t<p.throwAt+.3)){catcher.yaw=catcher.yaw??catcher.root.rotation.y;face(catcher,focus,8)}
    }
  }
  // Base hits and caught flies: the outfielder runs the ball down and throws to second.
  outPlay(t,last,cross){
    const {plan:p,primary:f,pivot,first,juice:j,ball}=this;
    const h=t-p.hit,at=p.pick.time,target=p.pick.point,caught=this.m.type==='fly';
    const goal=ground(target);goal.z-=.36;
    const elapsed=h-p.reaction;
    if(elapsed>0&&h<at){
      const go=at-p.reaction-.08;
      chase(f,defense[p.pos],goal,elapsed,go,0);
      if(elapsed<go)gait(f,elapsed,7);
      look(f,ball.position,.55);
    }else if(h>=at&&!this.fielded){this.fielded=true;f.root.position.copy(goal);f.root.rotation.y=0;f.resetPose()}
    if(p.look==='dive'&&cross(p.hit+at-.264))j.triggerDiveCatch(f,{duration:.87,side:target.x<defense[p.pos].x?'left':'right'});
    if(!caught&&h-at>=0&&h-at<.17)pickup(f,h-at,false);
    reach(f,mitt(f),target,ease((h-at+.24)/.24)*(1-ease((h-at-.05)/.2)));
    if(cross(p.hit+at)){ball.visible=false;j.ballTrail.stop()}
    if(cross(p.throwAt-.167))j.triggerQuickThrow(f,{duration:.4});
    reach(f,hand(f),p.throw[0],ease((t-p.throwAt+.15)/.15)*(1-ease((t-p.throwAt)/.13)));
    this.cover(first,bases[1],h,1.5);
    this.cover(pivot,bases[2],h,Math.max(1.6,p.throwAt-p.hit));
    if(t>=p.throwAt){
      if(cross(p.throwAt)){ball.visible=true;j.ballTrail.start()}
      ball.position.copy(sample(p.throw,t-p.throwAt));
      reach(pivot,mitt(pivot),p.throw.at(-1),ease((t-p.bag+.19)/.19)*(1-ease((t-p.bag)/.18)));
      if(cross(p.bag)){ball.visible=false;j.ballTrail.stop()}
    }
  }
  fieldPlay(t,last,cross){
    const {plan:p,m,primary:f,pivot,first,juice:j,ball}=this;
    const h=t-p.hit,hr=m.type==='hr';
    const at=hr?p.batted.fence.time:p.pick.time;
    const target=hr?p.batted.fence.point:p.pick.point;
    const arrive=p.hit+at;
    const goal=ground(target);
    const jump=hr||m.flyError;
    if(hr)goal.multiplyScalar(1-1.05/goal.length());else goal.z-=.34;
    const lead=hr?(p.near?.775:.557):m.flyError?.337:m.type==='go'?.264:.08;
    const elapsed=h-p.reaction,runTime=at-lead-p.reaction;
    const side=target.x<defense[p.pos].x?-1:1;
    const start=goal.clone();
    if(m.type==='go')start.x-=side*1.13;
    if(elapsed>0&&h<at-lead){
      chase(f,defense[p.pos],start,elapsed,runTime,0);
      gait(f,elapsed,7);look(f,ball.position,.48);
    }else if(h>=at-lead){
      if(cross(arrive-lead)){
        f.root.position.copy(start);f.root.rotation.y=hr?Math.atan2(-goal.x,-goal.z):0;f.resetPose();
        if(hr&&!p.near){}
        else if(hr)j.triggerWallJumpCatch(f,{jumpHeight:clamp(this.builder.cfg.dimensions.wallHeight-1.3,1.1,1.75),catchSuccess:false,duration:1.6});
        else if(jump)j.triggerJumpCatch(f,{catchSuccess:false});
        else if(m.type==='go')j.triggerDiveCatch(f,{duration:.87,side:target.x<defense[p.pos].x?'left':'right'});
      }
      if(hr&&!p.near){
        // No chance: turn and follow it out.
        const r=f.root.position,want=Math.atan2(ball.position.x-r.x,ball.position.z-r.z),k=ease((h-at+lead)/.45),from=Math.atan2(-goal.x,-goal.z);
        f.root.rotation.y=from+Math.atan2(Math.sin(want-from),Math.cos(want-from))*k;
        f.parts.headGroup.rotation.x=-.5*k;
      }
      if(jump){
        if(cross(arrive))f.setExpression('shocked');
        if(h>at&&m.flyError)ball.position.add(new V(.5*(h-at),-Math.min(2.42,4.905*(h-at)**2),-4*(h-at)));
        return;
      }
      if(m.type==='go'&&h<at+.42){
        f.root.position.x=goal.x-side*1.13*(1-ease((h-at)/.42));
      }
      if(m.type!=='go'&&h-at<.17)pickup(f,h-at,side>0);
      const weight=ease((h-at+.19)/.19)*(1-ease((h-at)/.14));
      reach(f,mitt(f),target,weight);
      if(cross(arrive)){ball.visible=false;j.ballTrail.stop()}
      if(!p.solo){
        if(cross(p.throwAt-.167))j.triggerQuickThrow(f,{duration:.4});
        reach(f,hand(f),p.throw[0],ease((t-p.throwAt+.15)/.15)*(1-ease((t-p.throwAt)/.13)));
      }
    }
    if(jump)return;
    if(p.solo){
      // Unassisted: run to the bag with the ball in the glove.
      const from=goal,total=p.bag-p.throwAt,u=(t-p.throwAt)/total;
      if(u>=0&&u<1){chase(f,from,bases[1].clone().add(new V(.3,0,.1)),t-p.throwAt,total,Math.PI*.6);gait(f,t-p.throwAt,6.2)}
      else if(u>=1&&!f.home){f.home=true;f.resetPose()}
      if(t>=p.throwAt)ball.position.copy(f.root.position).setY(.8);
      return;
    }
    if(first!==f)this.cover(first,bases[1],h,(p.relayAt||p.throwAt)-p.hit);
    else if(t>=p.throwAt&&!p.toSecond){
      const u=ease((t-p.throwAt)/Math.max(.08,(p.relayAt||p.bag)-p.throwAt));
      f.root.position.copy(goal).lerp(bases[1],u);
    }
    if(p.relay||p.toSecond)this.cover(pivot,bases[2],h,p.bag-p.hit-.08);
    if(t>=p.throwAt){
      if(cross(p.throwAt)){ball.visible=true;j.ballTrail.start()}
      ball.position.copy(sample(p.throw,t-p.throwAt));
      const receiver=p.relay||p.toSecond?pivot:first;
      if(p.relay&&cross(p.bag-.058))j.triggerDoublePlayPivot(pivot,{duration:.81,pivotDir:p.pos==='2루수'?'left':'right'});
      if(m.type==='e'&&cross(p.bag-.33))j.triggerJumpCatch(receiver,{catchSuccess:false});
      if(m.type!=='e'){
        const stretch=ease((t-p.bag+.19)/.19)*(1-ease((t-p.bag)/.18));
        reach(receiver,mitt(receiver),p.throw.at(-1),stretch);
        if(!p.relay&&t>=p.bag-.24)stretchAtFirst(receiver,p.throw.at(-1),t-p.bag);
      }
      if(cross(p.bag)&&m.type!=='e'){ball.visible=false;j.ballTrail.stop()}
      if(m.type==='e'&&t>p.bag){
        const v=p.throw.at(-1).clone().sub(p.throw.at(-2)).multiplyScalar(120);
        ball.position.addScaledVector(v,t-p.bag);ball.position.y-=4.905*(t-p.bag)**2;
      }
      if(p.relay){
        reach(pivot,hand(pivot),p.relay[0],ease((t-p.relayAt+.12)/.12)*(1-ease((t-p.relayAt)/.16)));
        if(t>=p.relayAt){
          if(cross(p.relayAt)){ball.visible=true;j.ballTrail.start()}
          ball.position.copy(sample(p.relay,t-p.relayAt));
          const end=p.relayAt+p.relay.duration;
          if(t>end-.24)stretchAtFirst(first,p.relay.at(-1),t-end);
          if(cross(end)){ball.visible=false;j.ballTrail.stop()}
        }
      }
    }
  }
  cover(player,target,t,by){
    const from=defense[Object.keys(this.field).find(key=>this.field[key]===player)];
    const bag=target.clone();
    const step=target===bases[2]?-.36:.29;bag.x+=step;
    target=bag;
    if(t<by){chase(player,from,target,t,by,0);gait(player,t,6)}
    else if(!player.atBase){player.atBase=true;player.root.position.copy(target);player.resetPose();player.bag=target.clone();player.bag.x-=step;player.step=step}
  }
  steal(t,last,cross){
    const {plan:p,runner,catcher,pivot,juice:j,ball,m}=this;
    this.cover(pivot,bases[2],t,p.bag-.22);
    if(cross(p.throwAt-.2)){catcher.resetPose();j.triggerQuickThrow(catcher)}
    reach(catcher,hand(catcher),p.throw[0],ease((t-p.throwAt+.14)/.14)*(1-ease((t-p.throwAt)/.14)));
    if(t>=p.throwAt){
      if(cross(p.throwAt)){ball.visible=true;j.ballTrail.start()}
      ball.position.copy(sample(p.throw,t-p.throwAt));
      reach(pivot,mitt(pivot),ball.position,ease((t-p.bag+.13)/.13)*(1-ease((t-p.bag-.22)/.16)));
      if(cross(p.bag)){ball.visible=false;j.ballTrail.stop()}
      if(t>=p.bag&&t<p.bag+.42)reach(pivot,mitt(pivot),new V(.36,.17,.36-2*B),ease((t-p.bag)/.13)*(1-ease((t-p.bag-.22)/.17)));
    }
    if(t>=p.bag-.16)brakeAndTag(pivot,t-p.bag,m.type==='cs');
    const head=m.type==='sb';
    slideRoute(runner,Math.max(0,t),p.touch,p.friction,head);
    if(cross(p.touch-.38))j.triggerSlide(runner,{duration:.70,style:head?'head':'feet'});
    const evasive=clamp((t-p.touch+.38)/.38);
    if(head&&m.batSeed%2===0){
      // Hook around the tag but keep the lead mitt over the near edge.
      const hook=Math.sin(Math.PI*evasive);
      runner.root.position.x+=.29*hook;runner.root.position.z-=.29*hook;
      runner.parts.torsoGroup.rotation.z=.35*hook;
    }
    if(t>=p.touch&&t<p.touch+.14){
      const part=head?runner.parts.leftHand:runner.parts.leftFoot;
      reach(runner,part,ground(bases[2],.16),1-ease((t-p.touch)/.14));
    }
  }
  advance(){
    const last=this.time;
    this.inertia.restore(this.players);
    const {simDt,shake}=this.juice.step(dt,this.camera,this.ball.visible?this.ball.position:null);
    this.shake=shake;
    if(simDt){
      // Pin the impact frame to the exact sweet spot, even between fixed ticks.
      const hit=this.plan.hit;
      const impact=this.contactPlay&&last<hit&&last+simDt>=hit;
      this.time=impact?hit:last+simDt;
      this.position(this.time,last);
      if(impact)this.juice.hitstopTimer-=last+simDt-hit;
      this.juice.hand=hand(this.hitter);
      this.inertia.apply(this.players,simDt);
    }else this.inertia.hold(this.players);
  }
  step(seconds){
    const rate=this.repeat&&Math.abs(this.time-this.plan.hit)<.24?.5:1;
    this.acc+=seconds*rate;
    while(this.acc>=dt&&this.time<this.plan.end){this.advance();this.acc-=dt}
    this.delta=seconds;
    return this.time;
  }
  render(c){
    const old=this.rig.name;
    this.rig.update(this,this.delta||dt);
    const {camera,renderer,rig}=this;
    const pitch=['center','catcher'].includes(rig.name);
    // Tight shots show only the upper 150 px above the seats. Use the shallow skyline.
    const tight=this.builder.cfg.panorama&&['plate','replay'].includes(rig.name);
    this.builder.setView(pitch||tight?'pitch':'bat');
    if(rig.name==='hero'&&rig.subject)this.frameSun(rig.subject.root.position,4);
    else if(['batter','center','plate','replay','dugout','catcher'].includes(rig.name))this.frameSun(new V(0,0,rig.name==='center'?-10:-3),rig.name==='batter'||rig.name==='center'?15:6);
    else this.frameSun(rig.focus,18);
    const sky=this.scene.background;
    sky.repeat.y=rig.name==='tracking'?.54:tight?.85:1;
    // From behind the hitter the stands reach high, so lift the skyline over them.
    sky.offset.y=1-sky.repeat.y-(rig.name==='batter'&&this.builder.cfg.panorama&&this.builder.cfg.type!=='dome'?.1:0);
    const near=this.ball.position.distanceTo(camera.position);
    this.ball.scale.setScalar(clamp(near/12,1,2.55));
    for(const p of this.players){
      const dist=camera.position.distanceTo(p.root.position);
      // Camera-side occluders are outside the active broadcast shot.
      const plate=['plate','replay','batter'].includes(rig.name);
      p.root.visible=!(plate&&p===this.catcher)&&!(rig.name==='hero'&&p!==rig.subject&&dist<5);
      p.shadow.visible=p.root.visible;
      for(const mesh of p.small)mesh.visible=dist<9;
      p.shadow.position.copy(p.root.position);p.shadow.position.y=.026;
      p.shadow.scale.setScalar(1-.24*clamp(p.parts.torsoGroup.position.y-.56));
    }
    renderer.render(this.scene,camera);
    if(renderer.getContext().isContextLost())throw Error('Field context lost');
    c.drawImage(renderer.domElement,0,0,960,540);
    if(quality>1&&SOFT.includes(rig.name))this.closeUp(c);
    grade(c);this.graphics(c);
    if(['center','plate','replay'].includes(rig.name))drawAmbient(c,this.m.look,this.time+2,pitch);
    if(old===rig.name&&this.delta>.034&&this.delta<.4){
      if(++this.slow>8&&quality>0){this.slow=0;quality--;if(!quality){renderer.shadowMap.enabled=false;renderer.setSize(640,360,false)}}
    }else this.slow=Math.max(0,this.slow-.25);
  }
  // A tight shadow frame around what the camera looks at keeps the cap's shadow crisp on the face.
  frameSun(at,half){
    const sun=cached.sun,s=sun.shadow.camera;
    sun.target.position.copy(at).setY(0);sun.position.set(at.x-20,44,at.z+22);sun.target.updateMatrixWorld();
    if(this.sunHalf!==half){this.sunHalf=half;Object.assign(s,{left:-half,right:half,top:half,bottom:-half,near:.5,far:110});s.updateProjectionMatrix()}
  }
  graphics(c){
    const {m,plan:p,rig,time:t}=this,rel=p.form[4];
    if(['batter','center'].includes(rig.name)){
      const avg=m.batterLine,era=m.pitcherLine;
      // Stack the cards on the side the near player leaves free.
      const near=rig.name==='batter'?this.hitter:this.pitcher,sx=near.root.position.clone().setY(.8).project(this.camera).x>0?18:656;
      nameCard(c,sx,366,{role:'P',tone:'#d8453e',no:m.pitcherNo,name:m.pitcherName,rows:era||[]});
      nameCard(c,sx,446,{role:'B',tone:'#e08a1a',no:m.batterNo,name:m.batterName,rows:avg||[]});
    }
    if(p.known&&t>=rel&&t<p.hit+.5)pitchTag(c,labels[p.kind],Math.round(p.speed),(t-rel)/.5);
    const word={k:m.looking?'스트라이크 아웃':'헛스윙 삼진',bk:'헛스윙 삼진',hr:'홈런',walk:'볼넷',sb:'세이프',cs:'아웃'}[m.type],from=m.type==='hr'?p.hit+(p.batted?.fence?.time||1)+.1:p.touch?p.touch+.15:p.hit+.12;
    if(word)call(c,word,(t-from)/1.05);
  }
  // The park once without the players, softened, then the players alone on top.
  closeUp(c){
    const {camera,renderer,scene}=this,root=this.builder.root,sky=scene.background,seen=this.players.map(p=>p.root.visible),on=renderer.shadowMap.enabled;
    const near=this.players.filter(p=>p.root.visible&&p.root.position.distanceTo(camera.position)<9);
    if(!near.length)return;
    const shown=this.ball.visible;this.ball.visible=false;
    for(const p of near)p.root.visible=false;
    renderer.render(scene,camera);this.ball.visible=shown;
    const d=camera.getWorldDirection(new V()),v=new V(camera.position.x+d.x*400,0,camera.position.z+d.z*400).project(camera);
    softBackground(c,renderer.domElement,(1-v.y)/2);
    this.players.forEach((p,i)=>{p.root.visible=seen[i]&&near.includes(p)});
    const blobs=this.players.map(p=>p.shadow?.visible);this.players.forEach(p=>{if(p.shadow)p.shadow.visible=false});
    root.visible=false;scene.background=null;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0,0);
    renderer.render(scene,camera);c.drawImage(renderer.domElement,0,0,960,540);
    root.visible=true;scene.background=sky;renderer.shadowMap.autoUpdate=true;renderer.shadowMap.enabled=on;
    this.players.forEach((p,i)=>{p.root.visible=seen[i];if(p.shadow)p.shadow.visible=blobs[i]});
  }
  dispose(){
    this.juice.dispose();
    for(const p of this.players){p.dispose();if(p.shadow)disposeMesh(p.shadow)}
    disposeMesh(this.ball);if(this.dropped)disposeMesh(this.dropped);
    expiry=setTimeout(teardown,18000);
  }
}
function mixHeight(start,k){return .05+(start-.05)*(1-k*k)+.12*Math.sin(Math.PI*k)}
