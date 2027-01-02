// Off-ball movement is read-only. Base occupancy is inferred only for plays
// which explicitly record a force, a steal, loaded bases or scoring runners.
import {Vector3 as V} from 'three';
import {bases,defense,clamp,ease} from './ReplayPhysics.js';
import {gait,look,mitt} from './DiamondMotion.js';

const unit=(a,b)=>b.clone().sub(a).normalize();
const yaw=v=>Math.atan2(v.x,v.z);
const PI=Math.PI;
const turn=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
// On a hit everyone runs. The scoring runner is timed to touch the plate at `scoreAt`.
export function takeBase(p,index,t,leave,scoreAt,speed,stop=false){
  const step=(1.3+.22*index)*.9,home=(4-index)*27.432;
  const v=scoreAt?(home-step)/Math.max(.5,scoreAt-leave-.26):speed;
  leadAndReturn(p,index,t,leave,true,v,scoreAt?home-(stop?4:0):Math.min(home,27.432+3.2));
}
export function leadAndReturn(p,index,t,hit,homeRun,speed,limit=Infinity){
  const start=bases[index],end=bases[(index+1)%4],dir=unit(start,end);
  const lead=1.3+.22*index;
  const since=t-hit;
  const step=lead*(.45+.55*ease(t+.16));
  const advance=speed*Math.max(0,since-.26);
  const rounded=clamp((step+advance-25)/4);
  const next=unit(end,bases[(index+2)%4]);
  if(homeRun&&since>.26){
    const distance=Math.min(step+advance,limit===Infinity?limit:limit+(index===3||limit>40?4:0));
    const past=Math.max(0,distance-27.432);
    p.root.position.copy(start).addScaledVector(dir,Math.min(distance,27.432));
    if(past>0)p.root.position.addScaledVector(next,past);
    p.root.rotation.y=turn(yaw(dir),yaw(next),rounded);
    gait(p,since,speed,.23*Math.sin(rounded*PI));
    if(index===2&&past>27.432)p.root.position.copy(bases[0]).addScaledVector(next,past-27.432);
    if(index===3&&past>0){p.root.position.copy(end).addScaledVector(dir,past);p.root.rotation.y=yaw(dir)}
    return;
  }
  const returning=ease((since-.12)/.68);
  p.root.position.copy(start).addScaledVector(dir,step*(1-returning));
  p.root.rotation.y=turn(yaw(dir),yaw(dir)+PI,returning);
  if(returning>0&&returning<1)gait(p,since,4.8);
  else {
    p.updateIdle(t+index);
    p.parts.torsoGroup.rotation.x=.18*(1-returning);
    p.parts.leftFoot.position.x=-.26;p.parts.rightFoot.position.x=.26;
    look(p,new V(0,1,-18.44));
  }
}

// Cover assignments are clipped to the event's actual receiver. A shortstop
// backing up a throw must never replace the recorded player at second.
export function supportAssignments(plan){
  const out=[];
  if(!plan.batted&&!plan.touch)return out;
  const target=plan.batted?.fence?.point||plan.pick?.point||bases[2];
  for(const [pos,from] of Object.entries(defense)){
    if(pos===plan.pos||pos==='1루수'||pos===plan.pivot||plan.touch&&pos==='2루수')continue;
    const outfield=from.z< -50,deep=target.z< -52;
    let to,mode;
    if(deep&&outfield){
      to=from.clone().lerp(target,.39);mode='backup';
    }else if(deep){
      to=from.clone().lerp(target,.17);mode='cutoff';
    }else if(outfield){
      to=from.clone().lerp(target,.16);mode='charge';
    }else if(pos==='3루수'){
      to=bases[3].clone();mode='guard';
    }else{
      to=from.clone().lerp(bases[2],.34);mode='relay';
    }
    to.y=0;
    out.push({pos,from,to,mode,angle:yaw(unit(from,to)),travel:from.distanceTo(to)/6.6+.3});
  }
  return out;
}
export function supportMotion(d,t){
  const {plan,ball,field}=d;
  const elapsed=t-plan.hit-plan.reaction;
  for(const a of d.support){
    const p=field[a.pos];
    if(elapsed<=0){
      p.updateIdle(t);
      const set=ease(t/plan.form[4]);
      p.parts.torsoGroup.rotation.x=.21*set;
      mitt(p).position.y=.6-.24*set;
      continue;
    }
    const k=clamp(elapsed/a.travel),load=Math.sin(PI*k);
    p.root.position.copy(a.from).lerp(a.to,ease(k));
    const focus=unit(p.root.position,ball.position);
    p.root.rotation.y=turn(yaw(focus),a.angle,clamp(load*3));
    gait(p,elapsed,7*clamp(load*2));
    look(p,ball.position,.65);
    if(a.mode==='cutoff'||a.mode==='relay')mitt(p).position.y+=ease((k-.74)/.26)*.57;
    if(a.mode==='guard')mitt(p).position.z+=ease(k)*.36;
  }
}
