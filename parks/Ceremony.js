// Two days that are not a play: the first-round pick puts on the uniform, and a veteran says goodbye.
// Uses the same park, players and light as the broadcast.
import {Vector3 as V} from 'three';
import {ReplayDirector} from './ReplayDirector.js';
import {clamp,ease} from './ReplayPhysics.js';
import {gait} from './DiamondMotion.js';
import {plate,paper} from './Graphics.js';

const Z=-10,hop=(u,i)=>Math.abs(Math.sin(u*(5+i%3*.6)+i*1.7));
function hands(q,l,r,z=.12){q.parts.leftHand.position.set(-l[0],l[1],l[2]??z);q.parts.rightHand.position.set(r[0],r[1],r[2]??z)}
function clap(q,u,i){const k=.5+.5*Math.sin(u*13+i*2.1),x=.06+.22*k;hands(q,[x,.6+.03*k,.5],[x,.6+.03*k,.5]);q.root.position.y=.05*hop(u,i);q.parts.headGroup.rotation.z=.05*Math.sin(u*3+i)}
function bow(q,k){const {torsoGroup:b,headGroup:h}=q.parts;b.rotation.x=.5*k;h.rotation.x=.52*k;h.position.z=.42*k;h.position.y=1.12-.17*k;hands(q,[.34,.58-.1*k,.1+.2*k],[.34,.58-.1*k,.1+.2*k])}

export class Ceremony{
  constructor(m,art,hardwareOnly=true){
    this.m=m;this.bye=m.kind==='bye';this.length=this.bye?7.6:5.6;this.cue=this.bye?2.5:1.1;this.time=0;
    const d=this.d=new ReplayDirector({type:'hit',hitBases:1,fieldPos:'좌익수',off:true,inning:9,batSeed:m.seed||7,fieldSeed:(m.seed||7)+11,bat:m.team,field:m.team,host:m.team,homeKit:'home',look:m.look,dome:m.dome,night:this.bye,stadium:'',panorama:m.panorama,mates:[m.hero,...m.mates]},art,hardwareOnly);
    d.plan.partyAt=-9;d.ball.visible=false;[this.hero,...this.rest]=d.mates;
    for(const p of d.players){const on=d.mates.includes(p);p.root.visible=on;if(!on)p.root.position.y=-20;else{p.resetPose();p.setExpression('happy');p.parts.torsoGroup.scale.set(1,.9,1)}}
    d.graphics=c=>this.titles(c);d.rig.update=()=>this.shoot();d.step=()=>{};
  }
  step(dt){this.time=Math.min(this.length,this.time+dt);this.d.time=this.time;this.d.delta=0;(this.bye?this.farewell:this.debut).call(this,this.time)}
  get done(){return this.time>=this.length}
  render(c){this.d.render(c)}
  debut(u){
    const h=this.hero,walk=ease(u/1.15);h.resetPose();h.root.rotation.set(0,0,0);h.root.position.set(0,0,Z-2.6*(1-walk));
    if(u<1.15)gait(h,u,3.4);
    else if(u<2.45)bow(h,ease((u-1.25)/.35)*(1-ease((u-1.95)/.4)));
    else if(u<4.1){const y=hop(u-2.45,0)*.42*(1-ease((u-3.7)/.4)),up=ease((u-2.45)/.25);h.root.position.y=y;hands(h,[.34+.2*up,.6+1*up],[.34+.2*up,.6+1.05*up]);h.parts.leftFoot.position.y+=y*.25;h.parts.rightFoot.position.y+=y*.15;h.parts.headGroup.rotation.z=.08*Math.sin(u*9)}
    else{const w=ease((u-4.1)/.3);hands(h,[.34,.6],[.34+.24*w+.1*Math.sin(u*11)*w,.6+1*w]);h.parts.headGroup.rotation.z=-.08*w}
    this.rest.forEach((q,i)=>{q.resetPose();const s=i%2?1:-1,k=i>>1;q.root.position.set(s*(1.55+k*1.12),0,Z-1.1-(k%2)*.9);q.root.rotation.set(0,-s*.32,0);clap(q,u,i)});
  }
  farewell(u){
    const h=this.hero,walk=clamp(u/2.5),e=walk*(2-walk);h.resetPose();h.root.rotation.set(0,0,0);h.root.position.set(0,0,Z-5.4*(1-e));
    if(u<2.35){gait(h,u*.72,2.7);h.parts.headGroup.rotation.y=.3*Math.sin(u*1.7)}
    else if(u<4.75)bow(h,ease((u-2.6)/.6)*(1-ease((u-4)/.65))*1.1);
    else{const w=ease((u-4.75)/.45);h.root.rotation.y=.42*Math.sin((u-4.75)*1.5)*w;hands(h,[.34,.6],[.36+.24*w+.12*Math.sin(u*8.5)*w,.6+1.02*w]);h.parts.headGroup.rotation.z=-.07*w}
    this.rest.forEach((q,i)=>{q.resetPose();const s=i%2?1:-1,k=i>>1;q.root.position.set(s*(1.95+k*.12),0,Z+.5-k*1.5);q.root.rotation.set(0,-s*(1.15-.1*k),0);clap(q,u*.8,i)});
  }
  shoot(){
    const {d,time:u}=this,c=d.camera,k=ease(u/this.length);d.rig.name='party';
    if(this.bye){c.position.set(1.5-2.2*k,1.05+.25*k,Z+7.2-1.5*k);c.fov=38;c.lookAt(0,.84,Z-1.2*(1-k))}
    else{c.position.set(-.9+1.5*k,.95,Z+6.3-1.2*k);c.fov=38;c.lookAt(0,.84,Z)}
    c.updateProjectionMatrix();c.updateMatrixWorld();
  }
  titles(c){
    const {m,time:u}=this;if(!this.bye)paper(c,u-2.3,m.tone);
    if(!m.caption)plate(c,(u-this.cue)/.4,m.small,m.hero.name,m.line,m.tone);
  }
  dispose(){this.d.dispose()}
}
