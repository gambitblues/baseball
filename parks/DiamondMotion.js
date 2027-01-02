import {Vector3 as V,Quaternion} from 'three';
import {clamp,ease,mix,bases,B} from './ReplayPhysics.js';
const {PI,sin,cos}=Math,up=new V(0,1,0);
export const world=part=>part.getWorldPosition(new V());
export const hand=p=>p.handedness==='L'?p.parts.leftHand:p.parts.rightHand;
export const mitt=p=>p.handedness==='L'?p.parts.rightHand:p.parts.leftHand;
export function reach(p,part,target,weight=1){
  part.position.lerp(p.root.worldToLocal(target.clone()),clamp(weight));
}
export function look(p,target,amount=1){
  const v=p.root.worldToLocal(target.clone()).sub(p.parts.headGroup.position);
  p.parts.headGroup.rotation.y=clamp(Math.atan2(v.x,v.z),-.94,.94)*amount;
  p.parts.headGroup.rotation.x=-clamp(Math.atan2(v.y,Math.hypot(v.x,v.z)),-.28,.44)*amount;
}

// The virtual hip drives the capsule. The shoulder turn lags it during the stride.
export function windup(p,t,plan){
  const {form:[height,lateral,lift,stride,tempo],dir:d,release}=plan;
  const {torsoGroup:body,headGroup:head,leftFoot,rightFoot}=p.parts;
  const foot=d>0?rightFoot:leftFoot,pivot=d>0?leftFoot:rightFoot;
  const u=t/tempo,k=ease((u-.07)/.4),step=ease((u-.43)/.43),turn=ease((u-.64)/.35);
  const shoulders=ease((u-.76)/.24),follow=ease((t-tempo)/.24),recover=ease((t-tempo-.24)/.49);
  const drive=(1-recover)*step,load=k*(1-step),bend=follow*(1-recover);
  p.root.position.set(0,0,-18.44+stride*.73*drive);
  body.position.set(d*(.13*load-.09*drive),.56+.05*load-.1*drive,0);
  body.rotation.set(.16*drive+.59*bend,d*(.85*k-1.46*turn)*(1-recover),d*((1.36-height)*.58*drive+.12*bend));
  head.position.set(body.position.x,1.12+.05*load-.1*drive-.15*bend,.16*drive+.22*bend);
  head.rotation.set(-.04-.18*bend,-.06*d*load,0);
  // Keep the back cleat planted until the front foot takes the weight.
  foot.position.set(-.18*d,.035+lift*load,.04+stride*.27*drive+.19*load);
  foot.rotation.set(-.52*load,-.29*d*step,0);
  pivot.position.set(.18*d+.12*d*bend,.035+.28*bend,.04-stride*.73*drive+.47*bend);
  pivot.rotation.set(.83*bend,d*.45*drive,0);
  mitt(p).position.set(-d*(.15+.23*step),.65+.18*load-.19*turn,.29+.26*step-.43*turn);
  const h=hand(p);
  h.position.set(d*(.19+.37*step),.65+.25*k+.17*step,.26-.59*step);
  reach(p,h,release,shoulders);
  h.position.lerp(new V(-.36*d,.43,.49),follow).lerp(new V(.34*d,.6,.12),recover);
  if(t>=tempo&&t<tempo+.04)reach(p,h,release,1-ease((t-tempo)/.04));
  mitt(p).position.lerp(new V(-.34*d,.6,.12),recover);
}

export function swingPose(p,t,plan,type,looking){
  const {stance:[yaw,lift,load,angle,spread],side,hit,contact}=plan;
  const d=-side;
  const swings=['hr','hit','fly','out','go','dp','e','k','bk'].includes(type)&&!looking;
  const miss=type==='k'||type==='bk',time=t-hit-(miss?.068:0);
  const {torsoGroup:body,headGroup:head,leftFoot,rightFoot}=p.parts;
  const ready=ease((time+.49)/.25),plant=ease((time+.25)/.14);
  const hips=swings?ease((time+.19)/.28):0,cut=swings?ease((time+.13)/.26):0;
  const finish=swings?ease((time-.06)/.29):0,leg=ready*(1-plant);
  p.root.position.set(.96*side,0,.02);p.root.rotation.y=d*PI/2;
  const front=d>0?leftFoot:rightFoot,back=d>0?rightFoot:leftFoot;
  front.position.set(d*(spread+.095*plant),.035+lift*leg,d*yaw*.4);
  front.rotation.y=.45*d*plant;
  back.position.set(-d*spread,.035+.033*hips,-d*yaw*.4);back.rotation.y=.92*d*hips;
  body.position.set(d*(-.08*leg+.105*hips),.55-.055*plant,.036);
  body.rotation.set(.11+(.73-contact.y)*.28, d*(yaw-load*ready+1.18*hips),-.15*d*finish);
  head.position.set(body.position.x,1.1-.06*plant,.096);
  head.rotation.y=d*(1.05-.55*finish);head.rotation.x=.08*plant;
  // Solve the knob and both grips from the barrel axis, using the mesh's sweet spot.
  const h=hand(p),g=mitt(p);
  const sweep=(cut-.5)*2.9;
  const axis=new V(d*sin(sweep),angle*sin(sweep),cos(sweep)).normalize();
  const stand=new V(-d*(.31+load*.22),.94,.23).normalize();
  const active=swings?ease((time+.16)/.145):0;
  stand.lerp(axis,active).lerp(new V(.61*d,.75,-.43),finish).normalize();
  const aim=p.root.worldToLocal(contact.clone());aim.y+=miss?.24:0;
  const grip=aim.addScaledVector(stand,-.61);
  // Follow a circular hand path, pinning the barrel exactly at impact.
  h.position.set(-.36*d,.75+.08*ready,.39);
  const arc=new V(.33*d*sin(sweep),contact.y+(miss?.24:0)+.14*finish,.36*cos(sweep)+.06);
  h.position.lerp(arc,active).lerp(grip,active*(1-ease(Math.abs(time)/.064)));
  h.position.lerp(new V(.38*d,.91,.18),finish);
  h.quaternion.setFromUnitVectors(up,stand);
  g.position.copy(h.position).addScaledVector(stand,-.16);
}

export function chase(p,from,to,elapsed,total,face){
  const k=clamp(elapsed/total),u=k*k*(2-k);
  p.root.position.copy(from).lerp(to,u);
  const heading=Math.atan2(to.x-from.x,to.z-from.z);
  p.root.rotation.y=heading+Math.atan2(sin(face-heading),cos(face-heading))*ease((k-.6)/.4);
}
export function gait(p,time,speed,lean=0){
  const {leftFoot,rightFoot,leftHand,rightHand,torsoGroup:body,headGroup:head}=p.parts;
  const stride=clamp(speed/7),phase=time*15.5,s=sin(phase),c=cos(phase);
  body.rotation.set(.32*stride,.23*s*stride,lean-.06*s);
  body.position.y=.55+.065*Math.abs(c)*stride;head.position.set(-lean*.32,body.position.y+.55,.1*stride);
  for(const [foot,h,d] of [[leftFoot,leftHand,1],[rightFoot,rightHand,-1]]){
    foot.position.set(-d*.16,.035+Math.max(0,c*d)*.21*stride,.04+d*s*.37*stride);
    foot.rotation.x=-d*s*.61*stride;
    h.position.set(-.33*d,.58+.1*Math.abs(s),.1-d*s*.35*stride);
  }
}

// Rounding follows a quadratic through the inside corner; a straight sprint
// continues through first. Braking distance is v²/(2μg).
export function runningRoute(distance,round=true){
  const a=bases[1],b=bases[2],corner=27.432,dir=a.clone().normalize();
  if(!round||distance<corner-3)return dir.multiplyScalar(distance);
  if(distance>corner+3)return a.clone().lerp(b,(distance-corner)/corner);
  const k=(distance-corner+3)/6;
  const start=dir.multiplyScalar(corner-3),end=a.clone().lerp(b,3/corner);
  const mid=a.clone().setX(B+.8);
  return start.multiplyScalar((1-k)**2).addScaledVector(mid,2*k*(1-k)).addScaledVector(end,k*k);
}
export function runThrough(p,t,speed,round){
  const distance=speed*(t-.44*(1-Math.exp(-t/.44)));
  const here=runningRoute(distance,round),next=runningRoute(distance+.25,round);
  p.root.position.copy(here);p.root.rotation.y=Math.atan2(next.x-here.x,next.z-here.z);
  gait(p,t,speed*(1-Math.exp(-t/.44)),round?.32*clamp(1-Math.abs(distance-27.432)/4):0);
  return distance;
}
export function slideRoute(p,t,touch,friction,head){
  const remaining=touch-t,brake=friction*1.35,slide=.38;
  const v=7.9,start=3.7,dist=v*slide-.5*brake*slide*slide;
  const progress=clamp((slide-remaining)/slide),offset=head?1.04:.79;
  const total=27.432-start-offset-dist;
  const run=clamp(t/(touch-slide));
  const distance=start+total*(.65*run+.35*run*run)+v*slide*progress-.5*brake*(slide*progress)**2;
  p.root.position.copy(bases[1]).lerp(bases[2],distance/27.432);
  p.root.rotation.y=-3*PI/4;
  if(remaining>slide)gait(p,t,7.9);
  else if(remaining<-.24)p.root.position.lerp(bases[2],ease((-remaining-.24)/.28));
}
