import * as T from 'three';
// Keep presentation randomness independent from the season's random source.
function noise(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
const {PI,sin,cos}=Math, V=T.Vector3, clamp=t=>Math.max(0,Math.min(1,t));
function paint(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'));
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
export function createFaceTexture({skinHex='#f2c9a5',hairHex='#30231d',eyeHex='#251b19',expression='focus'}={}){
  return paint(512,256,c=>{
    c.fillStyle=skinHex;c.fillRect(0,0,512,256);
    c.fillStyle=hairHex;c.fillRect(0,0,163,190);c.fillRect(349,0,163,190);
    const shade=c.createLinearGradient(0,130,0,165);
    shade.addColorStop(0,'#34192765');shade.addColorStop(1,'#34192700');c.fillStyle=shade;c.fillRect(0,130,512,50);
    c.lineCap='round';c.strokeStyle=eyeHex;
    for(const d of [-1,1]){
      const x=256+d*36,y=159,shock=expression==='shocked';
      const oval=(x,y,w,h,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()};
      const closed=expression==='happy'||expression==='wink'&&d===1;
      c.lineWidth=5;
      if(!closed){
        oval(x,y,16,shock?15:12,'white');oval(x-d*2,y,shock?5:9,shock?7:12,eyeHex);oval(x-4,y-5,3,3,'white');
      }
      c.beginPath();c.moveTo(x-16,y);c.quadraticCurveTo(x,y-(closed?16:25),x+16,y);c.stroke();
      const angle=expression==='focus'?6:shock?-5:1;
      c.beginPath();c.moveTo(x-d*15,y-21+angle);c.lineTo(x+d*16,y-21-angle);c.stroke();
    }
  });
}
function mark(c,x,y,size,opts){
  const [ink,edge,path]=opts.monogram||[opts.teamAccent||'#ffdc65','#171923'];
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.translate(-50,-50);
  c.fillStyle=path?'#'+ink:ink;c.strokeStyle=path?'#'+edge:edge;c.lineWidth=6;c.lineJoin='round';
  if(path){const p=new Path2D(path);c.stroke(p);c.fill(p,'evenodd')}
  else {c.textAlign='center';c.textBaseline='middle';c.font='900 90px serif';c.fillText(opts.logoText||'S',50,56,95)}
  c.restore();
}
export function createUniformTexture({primaryHex='#1b263b',secondaryHex='#fff',accentHex='#facc15',pantsHex='#f1f5f9',pinstripe=true,chestText='SEOUL',playerName='KIM',number=34,kit}={}){
  return paint(512,256,c=>{
    c.fillStyle=primaryHex;c.fillRect(0,0,512,256);
    c.fillStyle=pantsHex;c.fillRect(0,164,512,92);
    for(const x of [0,255,510]){c.fillStyle=accentHex;c.fillRect(x,164,4,92)}
    if(pinstripe){
      c.globalAlpha=.5;c.fillStyle=kit?.pin||secondaryHex;
      for(let x=0;x<512;x+=kit?.spacing*2||18)c.fillRect(x,0,2,164);
      c.globalAlpha=1;
    }
    c.fillStyle=accentHex;c.fillRect(127,0,2,160);
    c.fillStyle=secondaryHex;c.textAlign='center';c.textBaseline='middle';
    c.font='italic 900 34px serif';c.fillText(chestText,128,118,161);
    c.font='bold 20px sans-serif';c.fillText(String(playerName).toUpperCase(),384,89,132);
    c.font='900 52px sans-serif';c.fillText(String(number),384,128,109);
  });
}
function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
function mesh(g,geo,color,x=0,y=0,z=0,props={}){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.62,...props}));
  m.position.set(x,y,z);g.add(m);return m;
}
function oval(g,col,x,y,z,a,b,d,props){
  const m=mesh(g,new T.SphereGeometry(1,24,16),col,x,y,z,props);m.scale.set(a,b,d);return m;
}
const box=(g,col,x,y,z,a,b,d,props)=>mesh(g,new T.BoxGeometry(a,b,d),col,x,y,z,props);
function release(root){
  const set=new Set();
  root.traverse(o=>{if(o.geometry)set.add(o.geometry);if(o.material){set.add(o.material);if(o.material.map)set.add(o.material.map)}});
  set.forEach(o=>o.dispose());root.removeFromParent();root.clear();
}
// Pitch and swing poses face +Z, so the player's anatomical right is
// local -X. Other action clips use their original screen-space convention.
const leftX=role=>role==='pitcher'||role==='batter'?1:-1;
export function createChibiPlayer(opts={}){
  const {role='batter',handedness='R',teamPrimary:shirt='#1b263b',teamSecondary:ink='#fff',teamAccent:trim='#facc15',skinHex:skin='#f2c9a5',kit}=opts;
  const root=new T.Group(),bat=role==='batter',runner=role==='runner',catcher=role==='catcher',helmet=bat||runner||catcher;
  const cap=opts.helmetHex||shirt,dir=leftX(role)*(handedness==='L'?1:-1);
  const torsoGroup=group(root,'torso',0,.56),headGroup=group(root,'head',0,1.12);
  torsoGroup.scale.y=.9;
  const jersey=createUniformTexture({...opts,primaryHex:shirt,secondaryHex:ink,accentHex:trim});
  const capsule=new T.CapsuleGeometry(.24,.2,10,32);
  // Keep lettering out of the polar caps on the capsule.
  const {position,uv}=capsule.attributes;
  for(let i=0;i<uv.count;i++)uv.setY(i,.5+position.getY(i)/.68);
  mesh(torsoGroup,capsule,'white',0,0,0,{map:jersey}).rotation.y=-PI/2;
  const belt=group(torsoGroup,'belt',0,-.105);
  mesh(belt,new T.TorusGeometry(.242,.024,8,32),'#171928').rotation.x=PI/2;
  box(belt,'#d6cebe',0,0,.25,.078,.056,.03,{metalness:.55,roughness:.24});
  for(const a of [.68,-.68,2.4,-2.4])box(belt,shirt,.249*sin(a),0,.249*cos(a),.024,.061,.03).rotation.y=a;
  for(const d of [-1,1]){
    oval(torsoGroup,kit?.sleeve||shirt,d*.225,.105,0,.1,.117,.127);
    oval(torsoGroup,kit?.cuff||trim,d*.255,.055,0,.078,.022,.112);
    mesh(torsoGroup,new T.PlaneGeometry(.105,.105),'white',d*.32,.11,0,{map:paint(128,128,c=>mark(c,64,64,116,opts)),transparent:true}).rotation.y=d*PI/2;
  }
  let expression=opts.expression||'focus';
  const face=oval(headGroup,'white',0,0,0,.41,.355,.38,{map:createFaceTexture(opts),roughness:.68});
  face.rotation.y=-PI/2;
  const gear=group(headGroup,helmet?'helmet':'cap');
  const finish={roughness:helmet?.28:.67,metalness:helmet?.08:0};
  const dome=mesh(gear,new T.SphereGeometry(.418,36,20,0,2*PI,0,.54*PI),cap,0,.032,0,finish);
  const random=noise(opts.seed||31);
  if(bat&&opts.seed%3===0){
    dome.material.map=paint(512,256,c=>{
      c.fillStyle='white';c.fillRect(0,0,512,256);
      c.fillStyle='#321a0db0';
      for(let i=0;i<95;i++)c.fillRect(163+random()*37,196+random()*59,random()*5,random()*12);
    });
  }
  dome.scale.set(1.065,.94,1);
  if(!helmet)oval(gear,trim,0,.424,0,.033,.018,.033);
  if(!catcher){
    oval(gear,kit?.brim||cap,0,-.01,.305,.39,.027,.26,{roughness:.3}).rotation.x=.12;
    const patch=mesh(gear,new T.SphereGeometry(.422,20,12,PI*.41,PI*.18,PI*.286,PI*.185),'white',0,.032,0,
      {map:paint(192,192,c=>mark(c,96,96,175,opts)),transparent:true,depthWrite:false});
    patch.scale.copy(dome.scale);
  }
  for(const d of runner?[-1,1]:bat?[-dir]:[]){
    oval(gear,cap,d*.404,-.064,.035,.062,.144,.112,finish);
    oval(gear,'#191826',d*.463,-.065,.04,.007,.034,.032);
  }
  const leftHand=group(root,'leftHand',leftX(role)*.34,.6,.12),rightHand=group(root,'rightHand',-leftX(role)*.34,.6,.12);
  const main=handedness==='L'?leftHand:rightHand,off=handedness==='L'?rightHand:leftHand;
  for(const h of [leftHand,rightHand])oval(h,bat||runner?'#f6efdf':skin,0,0,0,.121,.12,.122);
  if(bat){
    const profile=[[0,0],[.04,.01],[.04,.035],[.022,.055],[.022,.3],[.033,.52],[.047,.72],[.048,.94],[.041,.96],[0,.97]];
    const geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),20);
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,geo.attributes.position.getY(i)/.97);
    const map=paint(128,256,c=>{
      c.fillStyle='#dfb57c';c.fillRect(0,0,128,256);c.fillStyle='#85481635';
      for(let i=0;i<128;i+=6)c.fillRect(i,0,2,256);
      c.fillStyle='#8143216b';
      for(let i=0;i<38;i++)c.fillRect(random()*128,18+random()*66,random()*9,1);
      c.fillStyle=trim;c.fillRect(0,117,128,8);c.fillStyle='#292432';c.fillRect(0,173,128,83);
      c.fillStyle='#ffffff40';for(let i=175;i<256;i+=9)c.fillRect(0,i,128,2);
    });
    if(opts.metallicBat)map.dispose();
    mesh(main,geo,opts.metallicBat?'#cbd5e1':'white',0,-.235,0,opts.metallicBat?{metalness:.55,roughness:.24}:{map,roughness:.39}).name='bat';
    main.position.set(.37*dir,.77,.32);main.rotation.z=-.36*dir;
    off.position.set(.31*dir,.61,.32);
  }else if(runner){
    const mitt=group(leftHand,'slidingMitt');
    oval(mitt,cap,0,0,.07,.14,.13,.23);box(mitt,trim,0,.07,-.05,.236,.075,.06);
  }else{
    const glove=group(off,catcher?'catchersMitt':'glove',0,0,.095);
    oval(glove,'#64351f',0,0,0,.18,.17,.083);
    mesh(glove,new T.TorusGeometry(.148,.052,10,24),'#8d4b28',0,0,.045);
    for(let i=-3;i<=3;i++)box(glove,'#d59356',.15*sin(i*.4),.15*cos(i*.4),.095,.014,.065,.012).rotation.z=-i*.4;
  }
  if(catcher){
    const mask=group(gear,'mask',0,-.086,.415),wire='#677684';
    mesh(mask,new T.TorusGeometry(.286,.017,10,32),wire).scale.y=.94;
    for(const y of [-.17,-.084,.098])box(mask,wire,0,y,.014,.53,.021,.025);
    for(const x of [-.095,.095])box(mask,wire,x,0,.02,.017,.52,.026);
    box(mask,trim,0,-.24,0,.188,.066,.055);box(mask,cap,0,-.32,0,.128,.111,.033);
    mesh(gear,new T.TorusGeometry(.419,.027,8,32,PI),trim).rotation.y=PI/2;
    oval(torsoGroup,cap,0,.014,.134,.275,.228,.151);
    for(let i=0;i<4;i++)box(torsoGroup,i%2?cap:trim,0,.13-.08*i,.26,.35-i*.025,.056,.054);
    for(const d of [-1,1])oval(torsoGroup,cap,d*.25,.17,0,.102,.065,.15);
  }
  function shoe(d){
    const g=group(root,'cleat',d*.18,.035,.04);
    const body=mesh(g,new T.SphereGeometry(1,20,12,0,PI*2,0,PI/2),cap);
    body.scale.set(.15,.135,.24);
    const toe=mesh(g,new T.SphereGeometry(1,20,10,PI*.18,PI*.64,0,PI/2),'#fcfaf4');
    toe.scale.set(.152,.137,.244);
    oval(g,'#1b1c25',0,0,0,.15,.022,.24);
    for(let i=0;i<3;i++)box(g,trim,0,.138-.005*i,.03*i,.1,.014,.014);
    for(const z of [-.12,.12])for(const x of [-.07,0,.07])
      mesh(g,new T.ConeGeometry(.016,.033,6),'#afb9c9',x,-.026,z,{metalness:.6}).rotation.x=PI;
    if(catcher){box(g,cap,0,.16,.113,.17,.2,.11);oval(g,trim,0,.26,.12,.105,.082,.082)}
    return g;
  }
  const leftFoot=shoe(leftX(role)),rightFoot=shoe(-leftX(role));
  const parts={headGroup,torsoGroup,leftHand,rightHand,leftFoot,rightFoot};
  const pose=Object.values(parts).map(o=>[o,o.position.clone(),o.rotation.clone()]);
  let squat=false;
  function resetPose(){squat=false;for(const [o,p,r] of pose){o.position.copy(p);o.rotation.copy(r)}}
  function setCatcherStance(on=true){
    resetPose();if(!on)return;squat=true;
    torsoGroup.position.set(0,.38,-.02);torsoGroup.rotation.x=.24;
    headGroup.position.set(0,.89,.12);headGroup.rotation.x=-.08;
    leftFoot.position.x=-.26;rightFoot.position.x=.26;
    off.position.set(-dir*.12,.5,.45);main.position.set(dir*.26,.34,-.06);
  }
  if(catcher)setCatcherStance();
  return {root,role,handedness,parts,resetPose,setCatcherStance,
    setExpression(next){if(next===expression)return;expression=next;face.material.map.dispose();face.material.map=createFaceTexture({...opts,expression})},
    updateIdle(t){const bob=.016*sin(t*3.4);torsoGroup.position.y=(squat?.38:.56)+bob;headGroup.position.y=(squat?.89:1.12)+bob},
    dispose(){release(root)}};
}

export const TRAIL_PRESETS={
  fastball:['#f0f9ff',.72,.055],breaking:['#38bdf8',.78,.06],power_pitch:['#fb7185',.85,.072],
  bat_normal:['#eef5fa',.12],bat_power:['#eef5fa',.17],hit_normal:['#f4f8ff',.26,.031],homerun:['#f4f8ff',.34,.037]
};
for(const [k,[color,opacity,width]] of Object.entries(TRAIL_PRESETS))TRAIL_PRESETS[k]={color,opacity,width};
class Ribbon{
  constructor(scene,n){
    this.points=[];this.n=n;
    const geo=new T.BufferGeometry(),index=[];
    this.xyz=new T.BufferAttribute(new Float32Array(n*6),3);
    const color=new T.BufferAttribute(new Float32Array(n*8),4);
    for(let i=0;i<2*n;i++){
      color.setXYZW(i,1,1,1,(1-i/(2*n))**2);
      if(i%2===0&&i<2*n-2)index.push(i,i+1,i+2,i+2,i+1,i+3);
    }
    geo.setIndex(index);geo.setAttribute('position',this.xyz);geo.setAttribute('color',color);
    this.mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));
    this.mesh.frustumCulled=false;scene.add(this.mesh);this.clear();
  }
  clear(){this.active=false;this.mesh.visible=false;this.points.length=0}
  start(key='fastball'){
    this.clear();this.active=true;
    const p=TRAIL_PRESETS[key]||TRAIL_PRESETS.fastball;
    this.mesh.material.color.set(p.color);this.mesh.material.opacity=p.opacity;this.width=p.width;
  }
  stop(){this.active=false}
  push(dt,pair){
    if(!this.active||!pair){
      if((this.mesh.material.opacity-=dt*4)<=0)this.clear();
      return;
    }
    this.points.unshift(pair);if(this.points.length>(this.limit||this.n))this.points.pop();
    let i=0;
    for(const [a,b] of this.points){this.xyz.setXYZ(i++,a.x,a.y,a.z);this.xyz.setXYZ(i++,b.x,b.y,b.z)}
    this.xyz.needsUpdate=true;this.mesh.geometry.setDrawRange(0,(i-2)*3);this.mesh.visible=i>=4;
  }
  dispose(){release(this.mesh)}
}
export class BatRibbonTrail extends Ribbon{
  constructor(scene,{maxSamples=7}={}){super(scene,maxSamples)}
  start(power=false){super.start(power?'bat_power':'bat_normal')}
  update(dt,h,{baseY=.17,tipY=.73}={}){
    this.push(dt,this.active&&h&&[h.localToWorld(new V(0,baseY,0)),h.localToWorld(new V(0,tipY,0))]);
  }
}
export class BallTrailEffect extends Ribbon{
  constructor(scene,{maxPoints=28}={}){super(scene,maxPoints)}
  start(key){
    super.start(key);this.last=null;
    this.limit=key==='hit_normal'||key==='homerun'?Math.min(6,this.n):this.n;
  }
  update(dt,p,cam){
    if(!this.active||!p||!cam)return this.push(dt);
    const d=p.clone().sub(this.last||p);
    if(this.last&&d.lengthSq()<.00001)return;
    this.last=p.clone();
    const side=d.cross(cam.position.clone().sub(p)).normalize().multiplyScalar(this.width||.055);
    this.push(dt,[p.clone().sub(side),p.clone().add(side)]);
  }
}
export class ImpactVFXPool{
  constructor(scene){
    this.random=noise(2789);this.root=group(scene,'effects');this.pool=[];
    this.geos=[new T.SphereGeometry(.084,7,5),new T.BoxGeometry(.038,.105,.04),new T.RingGeometry(.16,.18,30)];
  }
  emit(kind,pos,color,life){
    let item=this.pool.find(i=>!i.mesh.visible);
    if(!item){
      if(this.pool.length>=96)item=this.pool.shift();
      else item={mesh:new T.Mesh(this.geos[kind],new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide})),v:new V()};
      this.pool.push(item);this.root.add(item.mesh);
    }
    const m=item.mesh;m.visible=true;m.geometry=this.geos[kind];m.material.color.set(color);
    m.position.copy(pos);m.rotation.set(0,0,0);m.scale.setScalar(1);
    Object.assign(item,{kind,life,age:0,size:1});item.v.set(0,0,0);return item;
  }
  spawnDust(pos,{count=7,color='#dec2a0',spread=1.3,scale=1}={}){
    for(let i=0;i<count;i++){
      const p=this.emit(0,pos,color,.4+this.random()*.24);p.size=scale;
      p.v.set((this.random()-.5)*spread,this.random()*.65,.12);
    }
  }
  spawnContactBurst(pos,{sweetSpot=false}={}){
    const color=sweetSpot?'#ffce42':'#fff';
    this.emit(2,pos,color,.23).size=sweetSpot?4:2;
    if(sweetSpot)this.emit(2,pos,'white',.17).size=2;
    for(let i=0;i<(sweetSpot?14:7);i++){
      const p=this.emit(1,pos,color,.28),a=i*2.4;
      p.v.set(sin(a),cos(a),.12).multiplyScalar(2+this.random()*3);p.mesh.rotation.z=-a;
    }
  }
  update(dt,cam){
    for(const p of this.pool){
      const m=p.mesh;if(!m.visible)continue;
      const t=(p.age+=dt)/p.life;if(t>=1){m.visible=false;continue}
      if(p.kind===2&&cam)m.quaternion.copy(cam.quaternion);
      p.v.multiplyScalar(Math.exp(-3*dt));if(p.kind===1)p.v.y-=dt*7;
      m.position.addScaledVector(p.v,dt);m.material.opacity=(1-t)*(p.kind?.94:.42);
      m.scale.setScalar(p.size*(p.kind===2?.2+Math.sqrt(t):p.kind===1?1-t:1+2*t));
    }
  }
  dispose(){for(const p of this.pool)p.mesh.material.dispose();this.geos.forEach(g=>g.dispose());this.root.removeFromParent();this.root.clear();this.pool=[]}
}
const world=o=>o.getWorldPosition(new V());
function sides(p,hand=p.handedness){
  const {leftHand:l,rightHand:r,leftFoot:f,rightFoot:b,torsoGroup:body,headGroup:head}=p.parts;
  const x=leftX(p.role);
  return hand==='L'?[x,l,r,b,f,body,head]:[-x,r,l,f,b,body,head];
}
export class BaseballMotionController{
  constructor(vfx){this.vfx=vfx;this.jobs=new Map()}
  play(p,duration,frame,finish,trail){
    this.stopRun(p);p.setExpression('focus');
    this.jobs.set(p,{duration,frame,finish,trail,elapsed:0});
  }
  stopRun(p,reset=true){
    const job=this.jobs.get(p);if(!job)return;
    job.trail?.stop();this.jobs.delete(p);if(reset)p.resetPose();
  }
  playPitch(p,{handedness,duration=.92,onRelease}={}){
    const [d,h,g,f,b,body,head]=sides(p,handedness);
    this.play(p,duration,(t,last)=>{
      const wind=sin(PI*clamp(t/.64)),fire=clamp((t-.62)/.14),hold=clamp((1-t)/.24);
      body.rotation.y=d*(.7*clamp(t/.45)-1.4*fire)*hold;body.rotation.x=fire*hold*.32;
      head.position.y=1.12+wind*.05-fire*hold*.09;
      f.position.set(-.18*d,.035+wind*.36,.04+.48*clamp(t/.64)*hold);f.rotation.x=-wind*.54;
      b.position.z=.04-.2*hold*fire;
      h.position.set(d*(.34+(.23*clamp(t/.55)-.65*fire)*hold),.6+(.45*clamp(t/.6)+.16*sin(PI*fire)-.34*fire)*hold,.12+(-.37*clamp(t/.6)+.9*fire)*hold);
      g.position.set(-.34*d,.6+.19*wind,.12+.32*wind);
      if(last<.64&&t>=.64)this.vfx?.spawnDust(world(f));
      if(last<.7&&t>=.7)onRelease?.(world(h));
    });
  }
  playSwing(p,{handedness,swingType='normal',batTrail,onImpactWindow}={}){
    const [d,h,g,f,,body]=sides(p,handedness),power=swingType==='power';
    this.play(p,power?.58:.48,(t,last)=>{
      const cut=clamp((t-.2)/.4),arc=sin(PI*cut),hold=clamp((1-t)/.4),wind=sin(PI*clamp(t/.4));
      f.position.y=.035+.15*wind;
      body.rotation.y=d*(-.35*wind+.86*cut)*hold;
      h.position.set(d*(.37-.72*cut*hold),.77+(.21*cut-.23*arc)*hold,.32+.18*arc);
      h.rotation.set(1.57*arc,0,d*(-.36+.72*cut*hold));
      g.position.copy(h.position).add(new V(0,-.17,0).applyQuaternion(h.quaternion));
      if(last<.2&&t>=.2)batTrail?.start(power);
      if(last<.4&&t>=.4){this.vfx?.spawnDust(world(f));onImpactWindow?.(h.localToWorld(new V(0,.61,0)))}
      if(t>=.61)batTrail?.stop();
    },null,batTrail);
  }
  startRun(p,{speed=1}={}){
    const [,r,l,f,b,body,head]=sides(p,'R');
    this.play(p,Infinity,(t,last)=>{
      const phase=t*speed*14.5,s=sin(phase),c=cos(phase);
      body.rotation.set(.24,s*.23,-s*.06);head.position.set(0,1.12+.05*Math.abs(c),.06);
      for(const [sign,foot,hand] of [[1,f,l],[-1,b,r]]){
        foot.position.set(-.18*sign,.035+Math.max(0,c*sign)*.2,.04+sign*s*.34);
        foot.rotation.x=-sign*s*.58;hand.position.z=.1-sign*s*.31;
      }
      if(Math.floor(t*speed*5)>Math.floor(last*speed*5))this.vfx?.spawnDust(world(c>0?b:f),{count:2,scale:.7});
    });
  }
  playSlide(p,{style='feet',duration=.95,onBaseTouch,onComplete}={}){
    const [,r,l,f,b,body,head]=sides(p,'R'),dive=style==='head';
    this.play(p,duration,(t,last)=>{
      const k=sin(PI/2*Math.min(1,t/.2,(1-t)/.28));
      body.position.set(0,.56-.32*k,(dive?.12:-.25)*k);body.rotation.x=(dive?1.44:-1.16)*k;
      head.position.set(0,1.12-(dive?.74:.58)*k,(dive?.54:-.62)*k);head.rotation.x=(dive?-.36:.38)*k;
      f.position.set(-.18,.035+.12*k,.04+(dive?-.66:.66)*k);f.rotation.x=(dive?1.1:-1.15)*k;
      b.position.set(.18,.035+.12*k,.04+(dive?-.72:.12)*k);b.rotation.x=dive?1.1*k:0;
      for(const h of [r,l])h.position.set(h===r?.25:-.22,.6-(dive?.48:.17)*k,.12+(dive?.82:-.28)*k);
      if(t>.16&&t<.72&&Math.floor(t*duration*20)>Math.floor(last*duration*20))this.vfx?.spawnDust(world(p.root),{count:4,scale:1.25});
      if(last<.54&&t>=.54)onBaseTouch?.();
    },onComplete);
  }
  playCatcherReceive(p,{intensity=1}={}){
    const [,,mitt,,,body]=sides(p);
    this.play(p,.24,t=>{
      const k=sin(PI*t);mitt.position.z=.45-.14*k*intensity;mitt.position.y=.5+.03*k;body.rotation.x=.24-.1*k*intensity;
    },()=>p.setCatcherStance());
  }
  update(dt){
    if(dt<=0)return;
    for(const [p,j] of [...this.jobs]){
      const scale=j.duration===Infinity?1:j.duration,last=j.elapsed/scale;
      j.elapsed=Math.min(j.duration,j.elapsed+dt);j.frame(j.elapsed/scale,last);
      if(j.elapsed>=j.duration&&this.jobs.get(p)===j){this.stopRun(p);j.finish?.()}
    }
  }
}
// The camera impulse uses elapsed presentation time, even during hitstop.
// A fast push and a smaller second settling pulse keep the plate readable.
export function contactFeedback(age,strength){
  const power=clamp(strength),hold=.032+.043*power;
  const pulse=(start,duration)=>{
    const t=clamp((age-start)/duration);
    return 16*t*t*(1-t)*(1-t);
  };
  const zoom=1+(.014+.024*power)*(pulse(0,.082)+.19*pulse(.082,.105));
  return {hold,zoom};
}
export class BaseballJuiceSystem{
  constructor(scene){
    this.random=noise(740);this.vfx=new ImpactVFXPool(scene);this.motion=new BaseballMotionController(this.vfx);
    this.batTrail=new BatRibbonTrail(scene);this.ballTrail=new BallTrailEffect(scene);this.hitstopTimer=this.trauma=0;
  }
  triggerPitch(p,o={}){this.motion.playPitch(p,{...o,onRelease:v=>{this.ballTrail.start(o.pitchType);o.onRelease?.(v)}})}
  triggerSwing(p,o={}){this.hand=sides(p,o.handedness)[1];this.motion.playSwing(p,{...o,batTrail:this.batTrail})}
  triggerContact(pos,{quality,strength}={}){
    const hr=quality==='homerun';
    this.impactPower=strength??(hr?1:quality==='sweet'?.535:0);
    this.impactAge=0;
    this.hitstopTimer=contactFeedback(0,this.impactPower).hold;
    this.ballTrail.start(hr?'homerun':'hit_normal');
  }
  triggerCatcherReceive(p,o){this.ballTrail.stop();this.motion.playCatcherReceive(p,o);this.trauma=.14}
  startRun(p,o){this.motion.startRun(p,o)}
  stopRun(p,reset){this.motion.stopRun(p,reset)}
  triggerSlide(p,o){this.trauma=.18;this.motion.playSlide(p,o)}
  step(rawDt,camera,ballPos){
    const dt=Math.max(0,rawDt),simDt=Math.max(0,dt-this.hitstopTimer);
    this.hitstopTimer=Math.max(0,this.hitstopTimer-dt);
    const jiggle=()=>this.trauma**2*(2*this.random()-1);
    const shake={x:.22*jiggle(),y:.16*jiggle(),roll:.014*jiggle()};
    if(this.impactAge<.187){
      this.impactAge+=dt;
      shake.zoom=contactFeedback(this.impactAge,this.impactPower).zoom;
    }
    this.trauma=Math.max(0,this.trauma-dt*2.4);
    this.motion.update(simDt);
    if(simDt)this.batTrail.update(simDt,this.hand);
    this.ballTrail.update(dt,ballPos,camera);this.vfx.update(dt,camera);
    return {simDt,shake};
  }
  dispose(){this.motion.jobs.clear();this.batTrail.dispose();this.ballTrail.dispose();this.vfx.dispose()}
}

// Transparent orthographic layer using the replay's existing 960 × 540 camera plates.
// Never feed animation events back into the completed game.
const pixel=(x,y,z=0)=>new V((x-480)/160,(270-y)/160,z);
export class ReplayPlayers{
  constructor(m,art,hardwareOnly=true){
    this.m=m;this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-3,3,1.6875,-1.6875,.1,30);
    this.camera.position.z=12;
    const canvas=document.createElement('canvas');
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:hardwareOnly});
    if(!context)throw Error('No accelerated player layer');
    this.renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    this.renderer.setSize(960,540,false);
    const sun=new T.DirectionalLight('#fff1d6',2.25),rim=new T.DirectionalLight('#c8dcff',1.4);
    sun.position.set(-4,7,3);rim.position.set(4,4,-3);
    this.scene.add(sun,rim,new T.HemisphereLight('#fffaff','#d1a588',1.72));
    this.juice=new BaseballJuiceSystem(this.scene);this.players=[];
    const add=role=>{
      const offense=role==='batter'||role==='runner',team=offense?m.bat:m.field;
      const kit=art.kit(team,team===m.host?m.homeKit:'road');
      const left=role==='pitcher'?m.throwLeft:role==='batter'&&m.batLeft;
      const p=createChibiPlayer({role,handedness:left?'L':'R',kit,seed:offense?m.batSeed:m.fieldSeed,teamPrimary:kit.body,teamSecondary:kit.ink,teamAccent:kit.cuff,
        monogram:art.monograms[team],helmetHex:kit.base,chestText:kit.name,pinstripe:!!kit.spacing,
        playerName:(offense?m.batterName:role==='pitcher'?m.pitcherName:null)||'',number:(offense?m.batterNo:role==='pitcher'?m.pitcherNo:null)??''});
      this.players.push(p);this.scene.add(p.root);return p;
    };
    this.pitcher=add('pitcher');this.batter=add('batter');this.catcher=add('catcher');
    this.swing=['k','hr','dp','e','go'].includes(m.type);
    if(['sb','cs'].includes(m.type))this.runner=add('runner');
    if(this.swing||this.runner)this.fielder=add('fielder');
    this.extras=[];
    if(this.swing)for(let i=0;i<3;i++){
      const clone=this.fielder.root.clone();this.scene.add(clone);this.extras.push({root:clone});
    }
    this.time=-1.45;this.ballPos=null;
  }
  step(rawDt){
    // Sample short events even when a presentation frame was dropped.
    let remaining=Math.min(5,rawDt);
    while(remaining>1/60){this.advance(1/60);remaining-=1/60}
    return this.advance(remaining);
  }
  advance(rawDt){
    const {juice:j,m:{type}}=this;
    // Set transforms before motion events sample the foot or hand in world space.
    if(this.time<0&&this.time+rawDt>=0){
      this.batter.resetPose();this.catcher.setCatcherStance();
    }
    const {simDt,shake}=j.step(rawDt,this.camera,this.ballPos);
    const last=this.time,t=this.time+=simDt;
    this.shake=shake;
    const crossed=s=>last<s&&t>=s;
    if(crossed(0))j.triggerPitch(this.pitcher,{duration:.94/.7});
    if(crossed(.94)&&this.swing){j.ballTrail.start();this.ballPos=null}
    const power=type==='hr';
    if(this.swing&&crossed((type==='k'?1.46:1.36)-.4*(power?.58:.48)))
      j.triggerSwing(this.batter,{swingType:power?'power':'normal'});
    if(crossed(1.36)){
      if(this.swing&&type!=='k')j.triggerContact(pixel(482,386,2),{quality:power?'homerun':'normal'});
      else j.triggerCatcherReceive(this.catcher,{intensity:type==='bk'?1.4:1});
    }
    if(crossed(1.68)&&(this.runner||['go','dp','e'].includes(type))){
      j.ballTrail.start();this.ballPos=null;
      if(this.runner){
        this.runner.root.position.copy(pixel(890,392,1));j.startRun(this.runner,{speed:1.18});
      }
      else j.startRun(this.fielder,{speed:.95});
    }
    if(this.runner&&crossed(type==='sb'?1.98:2.4))
      j.triggerSlide(this.runner,{style:type==='sb'?'head':'feet',duration:.7,onBaseTouch:()=>this.runner.setExpression(type==='sb'?'happy':'shocked')});
    if(crossed(2.39)){
      j.stopRun(this.fielder);
      if(this.runner||type==='go')j.ballTrail.stop();
    }
    if(t<0){this.batter.updateIdle(t);this.catcher.updateIdle(t)}
    return t;
  }
  draw(c,view,t){
    const {pitcher,batter,catcher,runner,fielder,extras,m:{type}}=this;
    if(this.view!==view){
      this.juice.vfx.pool.forEach(p=>p.mesh.visible=false);
      this.view=view;
    }
    for(const p of [...this.players,...extras])p.root.visible=false;
    const place=(p,x,y,h,yaw,z=0)=>{
      const o=p.root;o.visible=true;o.position.copy(pixel(x,y,z));o.scale.setScalar(h/248);o.rotation.y=yaw;
      c.save();c.translate(x,y);c.scale(h*.36,h*.047);
      const shadow=c.createRadialGradient(0,0,0,0,0,1);
      shadow.addColorStop(0,'#160c1abd');shadow.addColorStop(.62,'#210b1666');shadow.addColorStop(1,'#170a1800');
      c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
    };
    const arm=this.m.throwLeft?-1:1,bat=this.m.batLeft?-1:1;
    if(view==='intro'){
      place(batter,360-16*t,461,355,-.35*bat);place(catcher,730,462,296,-.56);
    }else if(view==='pitch'){
      place(pitcher,226+55*clamp(t/.94),460,288,PI-.48*arm,1);
      place(batter,480+99*bat,246,142,-.65*bat);place(catcher,480,239,128,0,-1);
      if(type==='bk')catcher.parts.leftHand.position.set(.27,.5-.38*clamp((t-.94)/.42),.45);
    }else if(view==='bat'){
      place(pitcher,480,392,99,.05*arm);
      place(batter,480-217*bat,494,305,2.04*bat,1);
      const stance=batter.parts;
      stance.headGroup.rotation.y=.68*bat;
      stance.torsoGroup.rotation.y=bat*(.89-.74*clamp((t-1.32)/.31));
      const front=bat>0?stance.leftFoot:stance.rightFoot,back=bat>0?stance.rightFoot:stance.leftFoot;
      front.position.z=-.15;back.position.z=.23;
      front.rotation.y=.52*bat;back.rotation.y=.24*bat;
      [fielder,...extras].forEach((p,i)=>place(p,[54,288,606,916][i],[387,373,371,383][i],i===0||i===3?58:49,0,-1));
    }else{
      const u=clamp((t-1.68)/1.32),run=clamp(u/.54),relay=clamp((u-.54)/.46);
      if(runner){
        const head=type==='sb',s=clamp(u/(head?.51:.83));
        place(runner,890-(head?267:300)*s,392,186,-1.38,1);
      }
      place(fielder,runner?423:210+202*run,375,214,1.04);
      const {leftHand,headGroup,torsoGroup,rightHand}=fielder.parts;
      leftHand.position.set(-.24,.38,.59);
      rightHand.position.y=.6+.45*sin(PI*relay);
      if(type==='go'){
        headGroup.position.set(0,1.12-.68*run,.5*run);torsoGroup.position.y=.56-.3*run;
        torsoGroup.rotation.x=1.36*run;leftHand.position.set(-.18,.14,.86);
      }
      if(type==='dp')place(extras[0],822,366,155,-.9);
    }
    this.renderer.render(this.scene,this.camera);
    if(this.renderer.getContext().isContextLost())throw Error('Player context lost');
    c.drawImage(this.renderer.domElement,0,0);
  }
  track(x,y){this.ballPos=pixel(x,y,2)}
  hand(){
    const pos=world(this.m.throwLeft?this.pitcher.parts.leftHand:this.pitcher.parts.rightHand);
    return {x:480+160*pos.x,y:270-160*pos.y};
  }
  dispose(){
    this.juice.dispose();this.players.forEach(p=>p.dispose());this.scene.clear();
    this.renderer.dispose();this.renderer.forceContextLoss();
  }
}
