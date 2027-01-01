// Short transitions shared by primary defenders, covering players and runners.
// Each modifier owns its window and uses absolute targets, never accumulated offsets.
import {Vector3 as V} from 'three';
import {bases,ease,clamp} from './ReplayPhysics.js';
import {hand,mitt,look,reach} from './DiamondMotion.js';
const pulse=(t,inTime,peak,outTime)=>ease((t-inTime)/(peak-inTime))*(1-ease((t-peak)/(outTime-peak)));

export function ready(p,h,ball){
  const set=ease((h+.73)/.57),split=pulse(h,-.15,-.02,.11);
  const {torsoGroup:body,headGroup:head,leftFoot:l,rightFoot:r}=p.parts;
  body.position.y=.56-.092*set+.07*split;body.rotation.x=.26*set;
  head.position.set(0,1.12-.1*set+.06*split,.08*set);
  l.position.set(-.18-.083*set,.035+.065*split,.04);
  r.position.set(.18+.083*set,.035+.065*split,.04);
  mitt(p).position.set(-.31,.6-.22*set,.13+.24*set);
  hand(p).position.set(.32,.58-.09*set,.11+.17*set);
  look(p,ball,.42);
}
export function pickup(p,seconds,backhand){
  const down=pulse(seconds,-.21,0,.20),exchange=pulse(seconds,0,.115,.21);
  const {headGroup:head,torsoGroup:body,leftFoot:l,rightFoot:r}=p.parts;
  const side=backhand?1:-1;
  body.position.y=.56-.24*down;body.rotation.set(.52*down,.38*side*down,-.19*side*down);
  head.position.set(.13*side*down,1.12-.29*down,.21*down);head.rotation.x=.3*down;
  l.position.x=-.18-.16*down;r.position.x=.18+.16*down;
  hand(p).position.set(.34-.25*exchange,.6-.32*down,.12+.28*exchange);
  mitt(p).position.set(-.34+.28*exchange,.6-.22*down,.12+.25*exchange);
}
export function stretchAtFirst(p,goal,t){
  const load=pulse(t,-.24,0,.28);
  const {leftFoot:l,rightFoot:r,torsoGroup:body,headGroup:head}=p.parts;
  // The inside cleat stays on the bag while the glove-side foot reaches out.
  l.position.set(-.28-.24*load,.035,.06-.24*load);
  r.position.set(-.07,.035,.04);
  body.position.x=-.24*load;body.rotation.z=.31*load;head.position.x=-.36*load;
  mitt(p).position.set(-.34,.6,.12);
  reach(p,mitt(p),goal,load);
}
export function brakeAndTag(p,seconds,success){
  const crouch=pulse(seconds,-.16,.11,.41),sweep=pulse(seconds,0,.135,.34);
  const {torsoGroup:body,headGroup:head}=p.parts;
  body.position.set(.12*crouch,.56-.16*crouch,.08*crouch);
  body.rotation.set(.36*crouch,-.48*sweep,0);
  head.position.set(.2*crouch,1.12-.16*crouch,.21*crouch);
  head.rotation.x=.33*crouch;
  if(seconds>.36){
    const show=success?pulse(seconds,.36,.62,1.18):0;
    mitt(p).position.set(-.34-.16*show,.6+.79*show,.12);
    head.rotation.y=.5*show;
  }
}
export function strideThroughBag(p,distance,round){
  const {leftFoot:l,rightFoot:r,torsoGroup:body}=p.parts;
  const strike=pulse(distance,26.63,27.432,28.04);
  if(strike>0){
    const plant=round?l:r;
    reach(p,plant,bases[1].clone().setY(.165),strike);
    plant.rotation.x*=1-strike;
  }
  if(round&&distance>24&&distance<31){
    const bank=pulse(distance,24,27.4,31);
    body.rotation.z=.31*bank;
    p.parts.leftHand.position.x=-.34-.2*bank;
  }
}
export function runOut(p,distance){
  const over=clamp((distance-27.43)/4.6);
  const stop=ease(over);
  p.parts.torsoGroup.rotation.x=.32*(1-stop)-.16*Math.sin(Math.PI*stop);
  p.parts.headGroup.rotation.y=stop*1.05;
  if(over>=1){
    p.root.position.copy(bases[1]).addScaledVector(new V(1,0,-1).normalize(),4.6);
    p.parts.leftFoot.position.set(-.21,.035,.16);
    p.parts.rightFoot.position.set(.21,.035,-.1);
  }
}
