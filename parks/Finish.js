import * as T from 'three';

function vinyl(tint){
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const ctx=c.getContext('2d'),pixels=ctx.createImageData(512,512);
 let seed=13;
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const dx=Math.min(x%256,255-x%256),dy=Math.min(y,511-y);
  const seam=Math.min(dx,dy);
  seed=(seed*16807)%2147483647;
  const v=202+seed/2147483647*21-100*Math.exp(-seam/3)+20*Math.exp(-((seam-12)**2)/36)
       -52*(y/512)**6+((dx===8||dx===247)&&y%7<4?24:0);
  const k=(y*512+x)*4;
  pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=v;pixels.data[k+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(c);map.anisotropy=4;
 return new T.MeshStandardMaterial({color:tint,map,bumpMap:map,bumpScale:.026,roughness:.59});
}
export function install(builder){
 const {cfg,root}=builder;
 const pad=vinyl(cfg.palette.wallColor),metal=new T.MeshStandardMaterial({color:'#91a6b7',roughness:.37,metalness:.42});
 const dark=cfg.timeOfDay==='night',inside=cfg.type==='dome';
 const lamp=new T.MeshStandardMaterial({color:'#fff7cd',emissive:'#ffedbf',emissiveIntensity:dark?9:2});
 const halo=document.createElement('canvas');halo.width=halo.height=128;
 const ctx=halo.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'#ffffffde');g.addColorStop(.25,'#fcefd993');g.addColorStop(1,'#fff0');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const glowMap=new T.CanvasTexture(halo);
 function glow(x,y,z,w,h,power,color){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,
    color,transparent:true,depthWrite:false,opacity:power,fog:false}));
   sprite.scale.set(w,h,1);sprite.position.set(x,y,z);root.add(sprite);
 }
 const lights=new Map();
 for(const o of [...root.children]){
  if(o.name==='outfield-pad')o.material=pad;
  if(o.name==='floodlamp'){
   o.material=lamp;
   const {x,y,z}=o.position,key=Math.sign(x)+'/'+z;
   if(!lights.has(key))lights.set(key,new T.Vector3());
   lights.get(key).add(o.position);
  }
  if(o.material?.map===builder.board){
    o.material.color.setScalar(dark?1.65:1.16);
    const {x,y,z}=o.position;
    for(const d of [-1,1]){
     glow(x+d*10,y+5.4,z+.17,11,5,dark?.76:.32,'#84dbff');
     builder.box(x+d*10,y+5.53,z+.02,5,.18,.24,lamp);
    }
    glow(x,y+5.5,z+.2,33,4,dark?.45:.2,'#79cbff');
   }
 }
 for(const v of lights.values()){
  v.divideScalar(36);
  const s=v.z<0?1.04:.38;
  glow(v.x,v.y,v.z-Math.sign(v.z)*s,37*s,26*s,dark?.92:.38,'#ffefd1');
 }
 // Place both recessed benches against the foul-side wall. Local +Z faces the diamond.
 for(const sign of [-1,1]){
  const group=new T.Group();
  group.position.set(sign*16.5,0,11);group.rotation.y=Math.atan2(-14*sign,-15);
  function box(x,y,z,w,h,d,mat){
   const o=builder.box(x,y,z,w,h,d,mat);
   o.castShadow=o.receiveShadow=true;group.add(o);return o;
  }
  const steel=new T.MeshStandardMaterial({color:'#354753',roughness:.42,metalness:.34});
  const bench=new T.MeshStandardMaterial({color:'#c18752',roughness:.57});
  const strip=new T.MeshStandardMaterial({color:'#f6ecd9',emissive:'#fff3ce',emissiveIntensity:inside||dark?2.1:.8});
  box(0,1.36,.11,13,2.72,.15,'#142438');
  box(0,2.62,1.34,13.4,.22,2.95,steel);
  box(0,2.63,2.83,13.44,.31,.1,pad);
  box(0,2.76,2.88,13.47,.047,.065,'#ecb15f');
  box(0,.15,1.28,13,.29,2.53,'#535d69');
  for(let x=-6;x<=6;x+=3){
   box(x,1.32,2.29,.085,2.36,.085,metal);
   box(x,.45,.74,.125,.54,.61,steel);
   if(x<6){
    box(x+1.5,2.49,1.1,2.25,.032,.09,strip);
    box(x+1.5,.78,.64,2.96,.11,.57,bench);
    for(const y of [1.07,1.29])box(x+1.5,y,.36,2.96,.17,.055,bench);
   }
  }
  for(let x=-6;x<6;x+=1.5){
   box(x+.75,.51,2.35,1.48,.92,.14,pad);
   box(x+.75,.98,2.35,1.5,.036,.15,metal);
  }
  const rail=builder.mesh(new T.CylinderGeometry(.088,.088,12.3,18),pad,0,1.14,2.36);
  rail.rotation.z=Math.PI/2;group.add(rail);
  // Flatten rigid pieces so ReplayDirector can instance the shared boxes.
  group.updateMatrix();
  for(const o of [...group.children]){
    o.applyMatrix4(group.matrix);
    root.add(o);
  }
 }
}
