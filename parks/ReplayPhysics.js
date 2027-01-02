// SI units. Home is the origin, centre field is -Z. No reference to the league RNG.
import {Vector3 as V,CatmullRomCurve3} from 'three';
export const HZ=120, dt=1/HZ, B=27.432/Math.SQRT2;
export const bases=[new V(),new V(B,0,-B),new V(0,0,-2*B),new V(-B,0,-B)];
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=t=>clamp(t)**2*(3-2*clamp(t));
export const mix=(a,b,t)=>a+(b-a)*t;
const {PI,sin,cos}=Math;
// speed km/h, spin rpm, spin axis components
export const pitches={
  fourSeam:[150,2350,1,.08],twoSeam:[146,2100,.74,.64],cutter:[143,2380,.78,-.41],
  slider:[135,2430,-.18,-.7],sweeper:[128,2560,.05,-1],curve:[119,2650,-.96,-.35],
  change:[131,1500,.28,.72],splitter:[139,1150,-.22,.34],fork:[134,920,-.54,.18],sinker:[144,1860,.29,.88],knuckle:[110,70,.02,0]
};
export function pitchSpin(kind,dir=-1){
  const [,rpm,lift,run]=pitches[kind];
  // Pitch velocity is +Z. A negative X spin axis gives positive Magnus lift.
  return new V(-lift*rpm,run*rpm*dir,0);
}
export const pitchForms=[
  // slot height, lateral release, leg lift, stride, tempo
  [1.48,.32,.39,.87,1.02],[1.34,.46,.32,.91,.98],[1.02,.71,.25,.85,1.04],
  [.52,.64,.18,.78,1.1],[1.43,.33,.47,.95,1.22],[1.22,.52,.13,.81,.86],
  [1.31,.4,.06,.66,.73],[1.4,.35,.56,1.02,1.17],[1.23,.49,.21,.74,.91],[1.08,.62,.42,.9,1.14]
];
export const batForms=[
  // stance yaw, lift, load, launch angle, spread
  [.3,.11,.34,.14,.28],[-.24,.17,.42,.1,.22],[.31,.38,.6,.25,.24],[0,0,.27,.08,.33],
  [.08,.43,.52,.17,.22],[-.08,.24,.62,.32,.27],[0,.1,.22,.02,.29],[.15,.08,.39,.12,.36],
  [-.17,.28,.4,.19,.21],[.26,.05,.28,.09,.32],[-.21,.14,.51,.23,.3],[.04,.32,.43,.28,.26]
];
export function fenceAt(dim,angle){
  const curve=new CatmullRomCurve3([dim.left,dim.leftCenter,dim.center,dim.rightCenter,dim.right].map((r,i)=>{
    const a=(i-2)*PI/8;return new V(r*sin(a),0,-r*cos(a));
  }));
  let lo=0,hi=1,p;
  for(let i=0;i<20;i++){
    const t=(lo+hi)/2;p=curve.getPoint(t);
    if(Math.atan2(p.x,-p.z)<angle)lo=t;else hi=t;
  }
  return p.length();
}
export function sample(path,t){
  const k=clamp(t*HZ,0,path.length-1),i=Math.floor(k);
  return path[i].clone().lerp(path[Math.min(i+1,path.length-1)],k-i);
}
// Semi-implicit integration. Quadratic drag and spin lift use air-relative velocity.
export function flight(start,velocity,seconds,{spin=new V(),wind=new V(),bounce=.43,friction=5,
  groundContact=true,knuckle=false,wall=Infinity,height=0,phase=0}={}){
  const p=start.clone(),v=velocity.clone(),air=new V(),a=new V(),path=[p.clone()];
  let onGround=false;
  for(let i=1;i<=Math.round(seconds*HZ);i++){
    air.copy(v).sub(wind);
    a.crossVectors(spin,air).multiplyScalar(.000071).addScaledVector(air,-.00345*air.length());
    a.y-=9.81;
    if(knuckle){a.x+=9*sin(i*.27+phase);a.y+=7*cos(i*.19+phase)}
    v.addScaledVector(a,dt);
    if(onGround)v.multiplyScalar(Math.max(0,1-friction*dt/Math.max(.01,v.length())));
    p.addScaledVector(v,dt);
    if(groundContact&&p.y<=.037){
      p.y=.037;
      if(!onGround){v.y=Math.abs(v.y)*bounce;v.x*=.89;v.z*=.89}
      if(v.y<.48){onGround=true;v.y=0}
    }
    const r=Math.hypot(p.x,p.z);
    if(!path.fence&&r>=wall){
      path.fence={time:i*dt,point:p.clone(),clear:p.y>height+.037};
      if(!path.fence.clear){
        const n=new V(p.x/r,0,p.z/r);v.addScaledVector(n,-1.43*v.dot(n));p.addScaledVector(n,wall-r);
      }
    }
    path.push(p.clone());
  }
  return path;
}
export function aimed(a,b,speed,opts={}){
  const delta=b.clone().sub(a),duration=Math.max(1,Math.round(delta.length()/speed*1.03*HZ))/HZ;
  const velocity=delta.clone().divideScalar(duration);
  velocity.y+=4.905*duration;
  let path;
  for(let i=0;i<8;i++){
    path=flight(a,velocity,duration,{...opts,groundContact:i===7});
    velocity.addScaledVector(b.clone().sub(path.at(-1)),1/duration);
  }
  path.duration=duration;return path;
}
const positions={'1루수':[18,-21],'2루수':[10,-32],'유격수':[-10,-32],'3루수':[-18,-21],
  '좌익수':[-41,-71],'중견수':[0,-88],'우익수':[41,-71]};
export const defense=Object.fromEntries(Object.entries(positions).map(([key,[x,z]])=>[key,new V(x,0,z)]));
export function intercept(path,players,{reaction=.16,speed=7,reach=1.15}={}){
  for(let i=Math.ceil(reaction*HZ);i<path.length;i++){
    const p=path[i],t=i*dt-reaction;
    if(p.y>1.8)continue;
    const distance=speed*(t-.38*(1-Math.exp(-t/.38)))+reach;
    let best=null,min=Infinity;
    for(const [pos,from] of Object.entries(players)){
      const gap=Math.hypot(from.x-p.x,from.z-p.z);
      if(gap<=distance&&gap<min){min=gap;best={pos,time:i*dt,point:p.clone()}}
    }
    if(best)return best;
  }
}
export function planPlay(m,cfg){
  const seed=(m.fieldSeed??1)>>>0,bat=(m.batSeed??2)>>>0;
  const form=pitchForms[seed%10],stance=batForms[bat%12],kind=Object.hasOwn(pitches,m.pitchKind)?m.pitchKind:
    Object.keys(pitches)[(seed+bat+(m.inning||1))%Object.keys(pitches).length];
  // Looking out from home: first base is +X. A righty releases on
  // the third-base side and a right-handed hitter stands on that side.
  const [km,rpm]=pitches[kind],dir=m.throwLeft?1:-1,side=m.batLeft?1:-1;
  const fatigue=clamp(((m.inning||1)-5)/6)*.09,ability=m.skills||{};
  const wind=new V(0,0,cfg.type==='dome'?0:clamp(((m.gust||1)-1)*20,-8,8));
  const spread=clamp(1-(ability.control||0)*.09+fatigue,.72,1.35);
  const contact=new V(((bat%9)-4)*.038*spread,m.type==='bk'?.09:.55+(seed%7)*.051,-.21);
  const release=new V(form[1]*dir,form[0],-18.44+form[3]+.38);
  // topSpeed is the maximum printed on the player card. Fastballs sit about 3.5 under it and nothing exceeds it.
  const top=Number.isFinite(m.topSpeed)?m.topSpeed:null,wobble=((seed*7+bat*3+(m.inning||1))%10)*.5-2;
  const speed=top?clamp(top-3.5+(km-pitches.fourSeam[0])+wobble-fatigue*36,90,top):clamp(km+3*(ability.pitch||0)-fatigue*36,99,163);
  const spin=pitchSpin(kind,dir);
  const pitch=aimed(release,contact,speed/3.6,{wind,spin,knuckle:kind==='knuckle',phase:seed%11});
  const hit=form[4]+pitch.duration;
  const turf=cfg.ground,bounce=turf.turfType==='artificial'?.58:.43,friction=turf.turfType==='artificial'?3.8:5.4;
  const plan={kind,rpm,spinAxis:spin.normalize(),speed,known:!!top,pitch,hit,contact,release,form,stance,side,dir,wind,friction,
    throwSpeed:clamp(34+(ability.arm||0)*2,27,42),runSpeed:clamp(8.1+(ability.speed||0)*.5,6.6,9.5),
    reaction:clamp(.17-(ability.defense||0)*.025-(ability.experience||0)*.01+fatigue,.09,.33)};
  if(m.type==='hr'){
    const angle=((bat%101)-50)*.012,wall=fenceAt(cfg.dimensions,angle);
    for(let power=43;power<=69;power+=2){
      const theta=(29+seed%5)*PI/180;
      const v=new V(sin(angle)*cos(theta),sin(theta),-cos(angle)*cos(theta)).multiplyScalar(power);
      const path=flight(contact,v,7,{wind,spin:new V(-1750*cos(angle),0,-1750*sin(angle)),wall,height:cfg.dimensions.wallHeight});
      if(path.fence?.clear&&path.fence.point.y>cfg.dimensions.wallHeight+.55){
        plan.batted=path;plan.pos=angle<-.23?'좌익수':angle>.23?'우익수':'중견수';break;
      }
    }
    if(!plan.batted)throw Error('No valid home-run trajectory');
    plan.end=hit+plan.batted.fence.time+1.35;
  }else if(['dp','go','e'].includes(m.type)){
    const pos=defense[m.fieldPos]?m.fieldPos:'유격수',from=defense[pos];
    const fly=m.flyError,goal=from.clone();goal.x+=(bat%2?1:-1)*(fly?1:2.45);
    if(fly){
      goal.y=2.5;
      plan.batted=aimed(contact,goal,24,{wind});
      plan.pick={pos,point:goal,time:plan.batted.duration};
    }else{
      const velocity=goal.normalize().multiplyScalar(26+bat%5);velocity.y=-1.45;
      plan.batted=flight(contact,velocity,4,{wind,bounce,friction});
      plan.pick=intercept(plan.batted,{[pos]:from},{reaction:plan.reaction,speed:7,reach:m.type==='go'?1.25:.75});
      if(!plan.pick)throw Error('Unreachable recorded grounder');
    }
    const pick=plan.pick,dp=m.type==='dp',error=m.type==='e';
    plan.pos=pos;plan.pivot=['유격수','3루수'].includes(pos)?'2루수':'유격수';
    plan.throwAt=hit+pick.time+(m.type==='go'?.88:.34);
    const origin=pick.point.clone();origin.y=1.12;
    const target=bases[dp?2:1].clone();
    const deviation=clamp(.09-.018*(ability.defense||0)+fatigue,.04,.21);
    target.y=error?2.96:.92+deviation*sin(seed);
    target.x+=deviation*cos(seed);
    plan.throw=aimed(origin,target,plan.throwSpeed,{wind});
    plan.bag=plan.throwAt+plan.throw.duration;
    if(dp){
      plan.relayAt=plan.bag+.35;
      plan.relay=aimed(bases[2].clone().setY(1.32),bases[1].clone().setY(.92),plan.throwSpeed,{wind});
    }
    plan.end=fly?hit+pick.time+1.1:(dp?plan.relayAt+plan.relay.duration:plan.bag)+1.2;
  }else if(['sb','cs'].includes(m.type)){
    plan.throwAt=hit+clamp(.67-.032*(ability.defense||0),.54,.76);
    plan.throw=aimed(new V(0,1.21,.79),bases[2].clone().setY(.66),plan.throwSpeed,{wind});
    plan.bag=plan.throwAt+plan.throw.duration;plan.touch=plan.bag+(m.type==='sb'?-.12:.28)-clamp((plan.runSpeed-8.1)*.05,-.06,.06);plan.end=plan.bag+1.24;
  }else plan.end=hit+1.34;
  return plan;
}
