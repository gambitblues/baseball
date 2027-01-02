import {Vector3 as V} from 'three';
import {bases,ease} from './ReplayPhysics.js';
const up=new V(0,1,0);
export class BroadcastCamera{
  constructor(camera){this.camera=camera;this.focus=new V();this.shots=new Set()}
  update(d,dt){
    const {plan:p,m,time:t,ball,primary,runner}=d;
    const h=t-p.hit,point=ball.position,cam=this.camera,second=bases[2];
    let name,eye,target,fov;
    const shot=(key,pos,aim,angle)=>{name=key;eye=pos;target=aim;fov=angle};
    const above=(x,y)=>x.clone().addScaledVector(up,y);
    // Half the time the pitch is seen from just behind the hitter.
    const behind=((m.batSeed||0)+(m.inning||1))%2===0&&!p.touch;
    if(t>-.35&&h<(d.contactPlay?.3:.55)&&behind){
      shot('batter',new V(-.62*p.side,1.5-.08*ease(t),4.55-.25*ease(t)),new V(.16*p.side,.98,-14),33);
    }else if(t<0){
      shot('dugout',new V(-2.9*p.side,1.08- .13*t,-1.55),new V(.45*p.side,.82,.23),31);
    }else if(p.partyAt&&t>p.partyAt){
      // Slow push towards the pile.
      const u=(t-p.partyAt)/(p.end-p.partyAt),c=p.party;
      if(m.title){const e=u*u*(3-2*u);shot('party',new V(c.x+.5-.9*e,.95+.45*e,c.z+7.1-1.0*e),new V(c.x,1.28+.5*e,c.z),40)}
      else shot('party',new V(c.x+2.9-1.5*u,1.35+.2*u,c.z+6.9-1.1*u),new V(c.x,1.3,c.z),38);
    }else if(p.flip&&m.type==='hr'&&h>=.2&&h<1.32){
      const r=d.hitter.root.position;shot('flip',new V(1.3,1.05,-5.4),new V(r.x*.62+.35*p.side,1.42,r.z*.5),40);
    }else if(t>(p.partyAt||p.end)-.68&&!(p.partyAt&&t>p.partyAt)){
      const star=['hr','hit','walk'].includes(m.type)?d.hitter:(m.type==='fly'||m.type==='out')&&p.scoreAt?d.runners[0]?.p||primary:m.type==='sb'?runner:m.type==='cs'?d.pivot:p.pick?primary:d.pitcher;
      this.subject=star;
      const root=star.root,aim=above(root.position,.85);
      // Three angles so the closing shot is not always the same.
      const [x,y,z,a]=[[1.04,1.26,3.25,31],[-1.5,.72,2.95,33],[.5,1.15,4.2,26]][((m.batSeed||0)+(m.fieldSeed||0)+(m.inning||0))%3];
      const pos=new V(x,y,z).applyQuaternion(root.quaternion).add(root.position);
      shot('hero',pos,aim,a);
    }else if(t<p.form[4]||(!d.contactPlay&&h<.19)){
      shot('center',new V(-1.25*(p.dir>0?1:-1),1.72,-23.1+.35*ease(t)),new V(-.1,.78,0),25.5-1.2*ease(t));
    }else if(h<.26){
      shot(d.repeat?'replay':'plate',new V(1.23*p.side,1.01,d.repeat?3.65:4.36),new V(.32*p.side,.78,-.68),29.5);
    }else if(m.type==='hr'||m.flyError){
      const out=p.batted.fence?.point||p.pick.point;
      const remaining=(p.batted.fence?.time||p.pick.time)-h;
      if(remaining<.89){
        const anchor=primary.root.position;
        const far=m.type==='hr'&&!p.near,home=anchor.clone().setY(0).normalize().multiplyScalar(-1);
        // A no-doubter is framed from behind the fielder with the ball in the picture.
        const low=(v,y)=>{v.y=Math.min(v.y,y);return v};
        if(far)shot('fence',above(anchor,2.3).addScaledVector(home,12),low(above(anchor,2.4).lerp(point,.25),4.1),48);
        else shot(m.type==='hr'?'fence':'outfield',above(anchor,2.8).add(new V(3.2,0,8.3)),low(above(anchor,1.75).lerp(point,m.type==='hr'?.16:.045),3),m.type==='hr'?42:37);
      }else{
        const direction=out.clone().setY(0).normalize();
        const eye=point.clone().addScaledVector(direction,-15).add(new V(-4,1,0));
        eye.y=Math.max(4,point.y*.72);
        shot('tracking',eye,point.clone(),39);
      }
    }else if(p.outfield){
      const remaining=p.pick.time-h,lead=d.runners.find(r=>r.scores);
      if(p.scoreAt&&lead&&t>p.scoreAt-.95){
        if(p.close)shot('home',new V(3.7,1.25,-3.9),above(lead.p.root.position,.5).lerp(new V(.2,.55,0),.68),36);
        else shot('home',new V(4.6,1.75,3.9),above(lead.p.root.position,.75).lerp(new V(0,.7,0),.55),35);
      }else if(remaining<.95){
        const anchor=primary.root.position;
        shot('outfield',above(anchor,2.7).add(new V(3.4,0,8.6)),above(anchor,1.2).lerp(point,ball.visible?.12:0),37);
      }else{
        const direction=p.pick.point.clone().setY(0).normalize();
        const eye=point.clone().addScaledVector(direction,-16).add(new V((m.batSeed||0)%2?-4:5,1,0));
        eye.y=Math.max(4.2,point.y*.8+2);
        shot('tracking',eye,point.clone(),40);
      }
    }else if(m.type==='out'&&t>p.scoreAt-.85&&d.runners[0]){
      shot('home',new V(4.6,1.75,3.9),above(d.runners[0].p.root.position,.75).lerp(new V(0,.7,0),.55),35);
    }else if(p.pick&&t<p.throwAt+.05){
      const a=p.pick.point;
      shot('infield',above(a,2.9).add(new V(3.6,0,7.7)),above(a,.68).lerp(point,.053),34);
    }else if(p.throw){
      const steal=!!p.touch,dp=m.type==='dp',first=!steal&&!p.toSecond&&(!dp||t>p.relayAt+.12);
      const dest=first?bases[1]:second;
      if(t<p.bag-.38&&steal){
        shot('runner',above(runner.root.position,1.84).add(new V(-4.8,0,4.2)),above(runner.root.position,.7),31);
      }else if(t<p.bag-.23&&!steal){
        shot('relay',above(point,5).add(new V(1,0,10)),point.clone().lerp(dest,.26),38);
      }else{
        shot(first?'first':'base',above(dest,2.05).add(new V(first?-3.9:-4.1,0,first?5.3:5.7)),
          above(dest,.83).lerp(point,.06),first&&m.type==='e'?38:32);
      }
    }else shot('catcher',new V(-2.65,1.05,-2.5),new V(0,.7,.61),34);
    const cut=this.name!==name;
    this.name=name;this.shots.add(name);
    const k=cut?1:1-Math.exp(-dt*13);
    cam.position.lerp(eye,k);this.focus.lerp(target,cut?1:1-Math.exp(-dt*19));
    cam.zoom=d.shake.zoom??1;
    cam.fov+=(fov-cam.fov)*k;cam.updateProjectionMatrix();cam.lookAt(this.focus);
    cam.rotateZ(d.shake.roll);cam.translateX(d.shake.x*.22);cam.translateY(d.shake.y*.2);
    cam.updateMatrixWorld();
    return cut;
  }
}
