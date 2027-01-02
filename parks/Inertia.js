import {Quaternion,Vector3 as V} from 'three';
// Inertial blending. Each pose is computed from scratch, so changing from one action to the
// next used to snap. When a part jumps further than a body can move in a tick, the gap is kept
// as an offset and let go on a critically damped spring: the part keeps the speed it had,
// gathers pace and settles, instead of leaving at full speed. Nothing else is touched, so the
// bat still meets the ball and a throw still leaves the hand on the exact tick.
const q=new Quaternion(),v=new V(),was=new V(),TAU=.034,one=new Quaternion();
export class Inertia{
  constructor(){this.map=new Map()}
  nodes(p){return [p.root,...Object.values(p.parts)]}
  forget(players){for(const p of players)for(const o of this.nodes(p))this.map.delete(o)}
  // Give every part its computed pose back before the next pose is built on top of it.
  restore(players){
    for(const p of players)for(const o of this.nodes(p)){
      const s=this.map.get(o);if(s&&s.live){o.position.copy(s.p);o.rotation.copy(s.e)}
    }
  }
  // During hitstop the picture is frozen: put the shown pose back.
  hold(players){
    for(const p of players)for(const o of this.nodes(p)){const s=this.map.get(o);if(s&&s.live){o.position.copy(s.shown);if(o===p.root)o.rotation.y=s.face;else o.quaternion.copy(s.turned)}}
  }
  apply(players,dt){
    for(const p of players)for(const o of this.nodes(p)){
      let s=this.map.get(o);
      const root=o===p.root;
      if(!s){this.map.set(o,{p:o.position.clone(),q:o.quaternion.clone(),e:o.rotation.clone(),yaw:0,face:o.rotation.y,shown:o.position.clone(),turned:o.quaternion.clone(),off:new V(),vel:new V(),go:new V(),spin:new Quaternion(),from:new Quaternion(),age:0,tau:TAU,yaw0:0,live:false});continue}
      const gap=v.copy(o.position).sub(s.p).length(),turn=2*Math.acos(Math.min(1,Math.abs(s.q.dot(o.quaternion))));
      s.p.copy(o.position);s.q.copy(o.quaternion);s.e.copy(o.rotation);
      if(gap>(root?.2:.09)||turn>.3){
        // Start again from what was on screen a moment ago, at the speed it was moving.
        s.off.copy(s.shown).sub(o.position);s.vel.copy(s.go).clampLength(0,9);
        s.yaw=s.yaw0=Math.atan2(Math.sin(s.face-o.rotation.y),Math.cos(s.face-o.rotation.y));s.spin.copy(s.turned).multiply(q.copy(o.quaternion).invert());if(s.spin.w<0)s.spin.set(-s.spin.x,-s.spin.y,-s.spin.z,-s.spin.w);s.from.copy(s.spin);
        // A long way to go takes a little longer.
        s.age=0;s.tau=Math.max(TAU,.024*s.off.length(),.0125*2*Math.acos(Math.min(1,s.spin.w)));s.live=true;
      }
      if(s.live){
        const w=1/s.tau,e=Math.exp(-w*dt);s.age+=dt;
        was.copy(s.vel).addScaledVector(s.off,w);s.off.addScaledVector(was,dt).multiplyScalar(e);s.vel.addScaledVector(was,-w*dt).multiplyScalar(e);
        const k=(1+w*s.age)*Math.exp(-w*s.age);s.yaw=s.yaw0*k;s.spin.copy(one).slerp(s.from,k);
        if(k<.004&&s.off.lengthSq()<1e-6)s.live=false;
      }
      // The root only ever turns about the vertical, and the rest of the code reads that angle.
      if(s.live){o.position.add(s.off);if(root)o.rotation.y+=s.yaw;else o.quaternion.premultiply(s.spin)}
      if(dt>0)s.go.copy(o.position).sub(s.shown).divideScalar(dt);
      s.shown.copy(o.position);s.turned.copy(o.quaternion);s.face=o.rotation.y;
    }
  }
}
