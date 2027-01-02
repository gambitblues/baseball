import * as T from 'three';
import {square,brimLine,brim as brimShape,tailor,shoe as shoeShape} from './Sculpt.js';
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
export function createFaceTexture({skinHex='#f2c9a5',hairHex='#30231d',eyeHex='#251b19',expression='focus',brow=1}={}){
  return paint(512,512,c=>{
    c.scale(1,2);
    c.fillStyle=skinHex;c.fillRect(0,0,512,256);
    // A little warmth in the cheeks, so the head reads as soft vinyl.
    for(const d of [-1,1]){const g=c.createRadialGradient(256+d*58,186,2,256+d*58,186,36);g.addColorStop(0,'#f0805a22');g.addColorStop(1,'#f0805a00');c.fillStyle=g;c.fillRect(0,130,512,110)}
    c.fillStyle=hairHex;for(const s of [0,1]){c.save();if(s){c.translate(512,0);c.scale(-1,1)}c.beginPath();c.moveTo(0,0);c.lineTo(166,0);c.lineTo(166,150);c.quadraticCurveTo(168,172,158,178);c.quadraticCurveTo(146,182,140,172);c.quadraticCurveTo(128,196,96,200);c.lineTo(0,204);c.fill();c.fillStyle='#ffffff10';for(let i=0;i<9;i++)c.fillRect(8+i*17,120,3,70);c.fillStyle=hairHex;c.restore()}
    const shade=c.createLinearGradient(0,128,0,159);
    shade.addColorStop(0,'#50251681');shade.addColorStop(1,'#5a2a1400');c.fillStyle=shade;c.fillRect(163,126,186,34);
    c.lineCap='round';c.lineJoin='round';
    for(const d of [-1,1]){
      const x=256+d*28,y=159,shock=expression==='shocked';
      const closed=expression==='happy'||expression==='wink'&&d===1;
      c.strokeStyle='#17110f';
      if(closed){c.lineWidth=5.5;c.beginPath();c.moveTo(x-13,y+4);c.quadraticCurveTo(x,y-15,x+13,y+4);c.stroke()}
      else{
        const w=shock?13:15,h=shock?13:9;
        c.save();c.translate(x,y);c.scale(d,1);c.rotate(shock?0:-.13);
        c.beginPath();c.ellipse(0,0,w,h,0,0,2*PI);c.fillStyle='#fff8e9';c.fill();c.clip();
        const iris=c.createLinearGradient(0,-h,0,h);
        iris.addColorStop(0,eyeHex);iris.addColorStop(1,'#784025');
        c.fillStyle=iris;c.beginPath();c.ellipse(-3,-1,9,h+1,0,0,2*PI);c.fill();
        c.fillStyle='#1d1110';c.beginPath();c.arc(-3,-1,5,0,2*PI);c.fill();
        c.fillStyle='white';c.beginPath();c.arc(-3-d*3,-3,2.2,0,2*PI);c.fill();
        c.restore();
        c.lineWidth=3.4;c.beginPath();c.moveTo(x-d*w,y+1);
        c.quadraticCurveTo(x-d*6,y-h-5,x+d*(w+1),y-h*.7);c.stroke();
      }
      const tilt=expression==='focus'?4.6:shock?-4:closed?0:2;
      c.strokeStyle=hairHex;c.lineWidth=[4,5.5,6.5][brow];
      c.beginPath();c.moveTo(x-d*14,y-17+tilt);
      c.quadraticCurveTo(x+d*8,y-18-tilt,x+d*18,y-16-tilt+brow);c.stroke();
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
    c.fillStyle='#180e1c30';
    for(let y=12;y<160;y+=5)for(const x of [123,132])c.fillRect(x,y,1,3);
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
  const m=mesh(g,new T.SphereGeometry(1,14,9),col,x,y,z,props);m.scale.set(a,b,d);return m;
}
const box=(g,col,x,y,z,a,b,d,props)=>mesh(g,new T.BoxGeometry(a,b,d),col,x,y,z,props);
function release(root){
  const set=new Set();
  root.traverse(o=>{if(o.geometry)set.add(o.geometry);if(o.material){set.add(o.material);if(o.material.map)set.add(o.material.map);if(o.material.bumpMap)set.add(o.material.bumpMap)}});
  set.forEach(o=>o.dispose());root.removeFromParent();root.clear();
}
export const BAT=1.26;
// Pitch and swing poses face +Z, so the player's anatomical right is
// local -X. Other action clips use their original screen-space convention.
const leftX=role=>role==='pitcher'||role==='batter'?1:-1;
// Creases pulled from the shoulders and gathered at the belt.
function folds(){
  const r=noise(91);
  const tex=paint(512,256,c=>{
    c.fillStyle='#808080';c.fillRect(0,0,512,256);c.lineCap='round';
    for(let i=0;i<46;i++){const x=r()*512,y=i%2?118+r()*34:40+r()*60,w=3+r()*7,l=18+r()*36,d=(r()-.5)*34;for(const [o,s] of [[0,'#d0d0d055'],[w*.9,'#30303055']]){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x+o,y);c.quadraticCurveTo(x+o+d*.5,y+l*.5,x+o+d,y+l);c.stroke()}}
    for(let y=0;y<256;y+=3){c.fillStyle=y%2?'#8c8c8c18':'#74747418';c.fillRect(0,y,512,1)}
  });
  tex.colorSpace=T.NoColorSpace;return tex;
}
// Bake the weave once. Each player owns its texture and can dispose it safely.
let wovenCap;
function capTexture(){
  if(!wovenCap){
    wovenCap=paint(512,256,c=>{
      c.scale(.5,.5);
      c.fillStyle='white';c.fillRect(0,0,1024,512);
      for(let y=0;y<512;y+=4)for(let x=(y/4%2)*2;x<1024;x+=4){c.fillStyle=(x+y)%8?'#00000012':'#00000007';c.fillRect(x,y,2,2)}
      for(let i=0;i<6;i++){const x=(i+.25)*1024/6;c.fillStyle='#0000004d';c.fillRect(x-2,0,4,512);c.fillStyle='#ffffff';c.fillRect(x+2,0,2,512);c.fillStyle='#00000030';for(let y=0;y<512;y+=12){c.fillRect(x-11,y,3,7);c.fillRect(x+9,y,3,7)}}
    }).image;
  }
  const tex=new T.CanvasTexture(wovenCap);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex;
}

// Deform a tapered sleeve in player space. The animated hand stays authoritative.
function sleeve(root,body,hand,side,color){
  const geo=new T.CylinderGeometry(.074,.094,1,10,5,true);
  geo.translate(0,.5,0);
  const pos=geo.attributes.position,rest=pos.clone();
  const arm=mesh(root,geo,color,0,0,0,{roughness:.75});
  arm.frustumCulled=false;arm.castShadow=arm.receiveShadow=true;
  const start=new V(),axis=new V(),bend=new V(),q=new T.Quaternion(),up=new V(0,1,0),v=new V();
  arm.updateMatrixWorld=function(force){
    start.set(side*.274,.045,0).multiply(body.scale).applyQuaternion(body.quaternion).add(body.position);
    axis.subVectors(hand.position,start);
    const length=axis.length();
    this.visible=length>.11;
    if(this.visible){
      axis.normalize();q.setFromUnitVectors(up,axis);
      bend.set(side*.045,-.095,-.04).addScaledVector(axis,-bend.dot(axis)).multiplyScalar(Math.min(1,length*2));
      for(let i=0;i<pos.count;i++){
        const t=rest.getY(i);
        v.set(rest.getX(i),0,rest.getZ(i)).applyQuaternion(q).add(start)
          .addScaledVector(axis,t*length).addScaledVector(bend,4*t*(1-t));
        pos.setXYZ(i,v.x,v.y,v.z);
      }
      pos.needsUpdate=true;geo.computeVertexNormals();
    }
    T.Mesh.prototype.updateMatrixWorld.call(this,force);
  };
}

export function createChibiPlayer(opts={}){
  const {role='batter',handedness='R',teamPrimary:shirt='#1b263b',teamSecondary:ink='#fff',teamAccent:trim='#facc15',skinHex:skin='#f2c9a5',kit}=opts;
  const root=new T.Group(),bat=role==='batter',runner=role==='runner',catcher=role==='catcher',helmet=bat||runner||catcher;
  const cap=opts.helmetHex||shirt,dir=leftX(role)*(handedness==='L'?1:-1);
  const torsoGroup=group(root,'torso',0,.56),headGroup=group(root,'head',0,1.12);
  headGroup.scale.setScalar(1.12);
  torsoGroup.scale.y=1.01;
  const jersey=createUniformTexture({...opts,primaryHex:shirt,secondaryHex:ink,accentHex:trim});
  const capsule=new T.CapsuleGeometry(.24,.2,6,24);
  // Keep lettering out of the polar caps on the capsule.
  const {position,uv}=capsule.attributes;
  for(let i=0;i<uv.count;i++)uv.setY(i,.5+position.getY(i)/.68);
  tailor(capsule);
  mesh(torsoGroup,capsule,'white',0,0,0,{map:jersey,bumpMap:folds(),bumpScale:1.3,roughness:.82}).rotation.y=-PI/2;
  const belt=group(torsoGroup,'belt',0,-.105);
  mesh(belt,new T.TorusGeometry(.244,.034,6,24),'#171928').rotation.x=PI/2;
  box(belt,'#d6cebe',0,0,.25,.083,.065,.03,{metalness:.55,roughness:.24});
  for(const a of [.68,-.68,2.4,-2.4])box(belt,shirt,.249*sin(a),0,.249*cos(a),.024,.061,.03).rotation.y=a;
  for(const d of [-1,1]){
    // A short sleeve that hangs from the shoulder and opens at the cuff.
    const arm=mesh(torsoGroup,new T.CylinderGeometry(.078,.112,.17,14,1,true),kit?.sleeve||shirt,d*.232,.09,0,{side:T.DoubleSide,roughness:.82});arm.rotation.z=d*.62;arm.castShadow=arm.receiveShadow=true;
    oval(torsoGroup,kit?.sleeve||shirt,d*.185,.158,0,.088,.075,.094,{roughness:.82});
    const cuff=mesh(arm,new T.TorusGeometry(.112,.0105,5,14),kit?.cuff||trim,0,-.083,0);cuff.rotation.x=PI/2;
    mesh(torsoGroup,new T.PlaneGeometry(.105,.105),'white',d*.32,.11,0,{map:paint(128,128,c=>mark(c,64,64,116,opts)),transparent:true}).rotation.y=d*PI/2;
  }
  let expression=opts.expression||'focus';
  const face=mesh(headGroup,square(new T.SphereGeometry(1,36,22)),'white',0,0,0,{map:createFaceTexture(opts),roughness:.68});
  face.material.userData.skin=true;
  face.scale.set(.385,.35,.412);face.rotation.y=-PI/2;
  if(!helmet)for(const d of [-1,1])oval(headGroup,skin,d*.392,-.06,.07,.034,.064,.046).material.userData.skin=true;
  const gear=group(headGroup,helmet?'helmet':'cap');
  const finish={roughness:helmet?.31:.78,metalness:helmet?.08:0};
  const dome=mesh(gear,square(new T.SphereGeometry(.418,36,13,0,2*PI,0,helmet?.56*PI:.53*PI),.8,0),cap,0,.032,0,finish);
  const random=noise(opts.seed||31);
  if(bat&&opts.seed%3===0){
    dome.material.map=paint(512,256,c=>{
      c.fillStyle='white';c.fillRect(0,0,512,256);
      c.fillStyle='#321a0db0';
      for(let i=0;i<95;i++)c.fillRect(163+random()*37,196+random()*59,random()*5,random()*12);
    });
  }
  if(!helmet){
    // Six panels, double stitching and a woven face. White keeps the club colour underneath.
    dome.material.map=capTexture();
  }
  dome.scale.set(1.045,helmet?.98:.93,1.0);
  if(!helmet)oval(gear,trim,0,.424,0,.033,.018,.033);
  if(!catcher){
    const shade=mesh(gear,brimShape(helmet?.2:.27,1.2,helmet?.05:.085),kit?.brim||cap,0,.02,0,{roughness:helmet?.28:.62});shade.castShadow=shade.receiveShadow=true;
    if(!helmet)mesh(gear,brimLine(.27,1.2,.085),kit?.cuff||trim,0,.02,0,{roughness:.6});
    const patch=mesh(gear,square(new T.SphereGeometry(.4235,12,8,PI*.375,PI*.25,PI*.225,PI*.262),.8,0),'white',0,.032,0,
      {map:paint(192,192,c=>mark(c,96,96,175,opts)),transparent:true,depthWrite:false});
    patch.scale.copy(dome.scale);
  }
  for(const d of runner?[-1,1]:bat?[-dir]:[]){
    oval(gear,cap,d*.404,-.064,.035,.062,.144,.112,finish);
    oval(gear,'#191826',d*.463,-.065,.04,.007,.034,.032);
  }
  const leftHand=group(root,'leftHand',leftX(role)*.34,.6,.12),rightHand=group(root,'rightHand',-leftX(role)*.34,.6,.12);
  sleeve(root,torsoGroup,leftHand,leftX(role),kit?.sleeve||shirt);
  sleeve(root,torsoGroup,rightHand,-leftX(role),kit?.sleeve||shirt);
  const main=handedness==='L'?leftHand:rightHand,off=handedness==='L'?rightHand:leftHand;
  for(const h of [leftHand,rightHand])oval(h,bat||runner?'#f6efdf':skin,0,0,0,.137,.137,.137).material.userData.skin=true;
  if(bat){
    const profile=[[0,0],[.05,.008],[.06,.026],[.053,.046],[.032,.07],[.03,.3],[.042,.48],[.066,.68],[.078,.82],[.08,.92],[.074,.953],[.05,.966],[0,.97]];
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
    // Big hands and a big head want a big bat. BAT stretches it about the grip, so the sweet spot stays in step.
    const stick=mesh(main,geo,opts.metallicBat?'#cbd5e1':'white',0,-.235*BAT,0,opts.metallicBat?{metalness:.55,roughness:.24}:{map,roughness:.32});stick.name='bat';stick.scale.y=BAT;stick.castShadow=stick.receiveShadow=true;
    main.position.set(.37*dir,.77,.32);main.rotation.z=-.36*dir;
    off.position.set(.31*dir,.61,.32);
  }else if(runner){
    const mitt=group(leftHand,'slidingMitt');
    oval(mitt,cap,0,0,.07,.14,.13,.23);box(mitt,trim,0,.07,-.05,.236,.075,.06);
  }else if(role!=='mate'){
    const glove=group(off,catcher?'catchersMitt':'glove',0,0,.095);
    if(catcher){
      oval(glove,'#3b2117',0,0,0,.2,.19,.09);
      mesh(glove,new T.TorusGeometry(.158,.06,8,24),'#5b321f',0,0,.045);
      oval(glove,'#2a1610',0,-.01,.05,.12,.115,.03);
      for(let i=-6;i<=6;i++)box(glove,'#c98b52',.17*sin(i*.42),.17*cos(i*.42),.1,.012,.05,.012).rotation.z=-i*.42;
    }else{
      // Palm, four fingers, thumb and a laced web.
      const hide=kit?.glove||'#9a5a2c',dark='#5f3318',side=off===leftHand?1:-1;
      oval(glove,hide,0,-.035,0,.165,.135,.075);oval(glove,dark,0,-.02,.055,.11,.095,.03);
      for(let i=0;i<4;i++){const a=(i-1.1)*.25*side,f=mesh(glove,new T.CapsuleGeometry(.04,.13,3,10),hide,Math.sin(a)*.15,.085+Math.cos(a)*.05,.02);f.rotation.set(.34,0,-a);f.castShadow=true;
        box(glove,'#efbc77',f.position.x+.017*sin(a),f.position.y+.033,.071,.058,.011,.011).rotation.z=-a;
      }
      const thumb=mesh(glove,new T.CapsuleGeometry(.044,.1,3,10),hide,-.155*side,.035,.035);thumb.rotation.set(.3,0,.72*side);
      const web=box(glove,dark,-.085*side,.125,.03,.07,.1,.022);web.rotation.z=.3*side;
      for(let i=0;i<3;i++)box(glove,'#e0aa68',-.085*side,.095+i*.03,.046,.07,.007,.008).rotation.z=.3*side;
      box(glove,'#e0aa68',0,-.13,.03,.14,.012,.05);
    }
  }
  if(catcher){
    const mask=group(gear,'mask',0,-.08,0),wire=cap;
    // Curved bars that follow the face, with padding behind and a hinge on the helmet.
    const bar=(pts,r=.016,c=wire)=>{const m=mesh(mask,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),14,r,6),c,0,0,0,{metalness:.5,roughness:.32});m.castShadow=true;return m};
    const arc=(y,w,z)=>Array.from({length:13},(_,k)=>{const a=(k/12-.5)*2*w;return [.452*sin(a),y-.02*cos(a),z*cos(a)]});
    bar(arc(.135,1.02,.462));bar(arc(.043,1.06,.478));bar(arc(-.153,1.0,.47));bar(arc(-.205,.8,.44),.016);
    for(const x of [-.279,0,.279])bar([[x*.95,.15,.455-x*x*.86],[x,.03,.49-x*x*.85],[x*.98,-.1,.49-x*x*.85],[x*.86,-.205,.438-x*x*.7]],.013);
    for(const d of [-1,1]){bar([[d*.3,.16,.36],[d*.395,.03,.29],[d*.385,-.1,.28],[d*.3,-.205,.325]],.014);oval(mask,cap,d*.402,.07,.14,.035,.07,.07)}
    oval(mask,cap,0,-.27,.385,.145,.055,.07,{roughness:.6});oval(mask,trim,0,-.255,.43,.07,.022,.03);
    oval(torsoGroup,cap,0,.014,.151,.275,.228,.151);
    for(let i=0;i<4;i++)box(torsoGroup,i%2?cap:trim,0,.13-.08*i,.287,.35-i*.025,.056,.054);
    for(const d of [-1,1])oval(torsoGroup,cap,d*.25,.17,0,.102,.065,.15);
  }
  // Dye one continuous upper. Two intersecting shells flicker at the toe.
  const leather=paint(256,128,c=>{
    c.fillStyle=cap;c.fillRect(0,0,256,128);
    c.fillStyle='#fcfaf4';c.fillRect(27,0,74,128);
    c.fillStyle='#12162438';
    for(let y=0;y<128;y+=4)for(const x of [29,98])c.fillRect(x,y,1,2);
  });
  function shoe(d){
    const g=group(root,'cleat',d*.18,.035,.04);
    const body=mesh(g,shoeShape(),'white',0,.012,.02,{map:leather,roughness:.43});body.scale.set(.168,.155,.272);body.castShadow=body.receiveShadow=true;
    const sole=mesh(g,shoeShape(),'#f3efe4',0,-.006,.022,{roughness:.7});sole.scale.set(.176,.03,.281);
    oval(g,'#1b1c25',0,-.014,.02,.165,.014,.262);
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
