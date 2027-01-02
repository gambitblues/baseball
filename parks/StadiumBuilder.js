import {install} from './Finish.js';
import * as T from 'three';
import {seatFans,adStrip,bigBoard} from './Crowd.js';
import {baseline,corner as gap,dirtArc} from './infield.mjs';
import {STADIUM_CONFIGS} from './stadiumConfigs.js';
import {paintSky,BACKDROP_MODULES} from './backdrops.js';
export {STADIUM_CONFIGS,BACKDROP_MODULES};
const {PI,cos,sin,atan2,hypot}=Math;
const EYES=['#183254','#1B4332'];

const rgb=h=>h.slice(1).match(/../g).map(x=>parseInt(x,16));
function texture(canvas,anisotropy=1){
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=anisotropy;
  return map;
}
function fieldMaterial(ground,soil,anisotropy){
  const size=soil?256:1024,canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size);
  const {turfType,dirtBase,dirtDust,turfDark,turfLight}=ground;
  const dark=rgb(soil?dirtBase:turfDark),light=rgb(soil?dirtDust:turfLight);
  const grain=new Uint8Array(size*size);
  let seed=731;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const idx=y*size+x;
    const n=(seed=seed*16807%2147483647)/2147483647-.5;
    const u=(x-size/2)/size*320,v=(y-size*.6875)/size*320;
    const band=t=>Math.tanh(5*cos(t*PI/8));
    let cut=0;
    if(!soil){
      if(turfType==='stripes')cut=band(u+.22*v);
      if(turfType==='checker')cut=band(u)*band(v);
      if(turfType==='radial')cut=band(hypot(u,v));
    }
    // Low frequency variation survives mip mapping at outfield distances.
    const mottling=sin(u*1.8+sin(v*2.4))*cos(v*1.6)+.5*sin(u*.66-v*.72);
    const t=soil?.16+.14*n+.055*mottling:.5+.42*cut+.067*mottling;
    for(let j=0;j<3;j++)img.data[idx*4+j]=dark[j]+(light[j]-dark[j])*t+n*(soil?34:turfType==='artificial'?11:21);
    img.data[idx*4+3]=255;grain[idx]=128+195*n;
  }
  ctx.putImageData(img,0,0);
  const map=texture(canvas,anisotropy),bumpMap=new T.DataTexture(grain,size,size,T.RedFormat);
  bumpMap.magFilter=T.LinearFilter;bumpMap.minFilter=T.LinearMipmapLinearFilter;
  bumpMap.generateMipmaps=true;bumpMap.anisotropy=anisotropy;bumpMap.needsUpdate=true;
  for(const layer of [map,bumpMap]){
    layer.wrapS=layer.wrapT=T.RepeatWrapping;
    if(soil)layer.repeat.set(3,3);
  }
  return new T.MeshStandardMaterial({map,bumpMap,bumpScale:soil?.022:.008,
    roughness:soil?.9:turfType==='artificial'?.74:.87,metalness:0});
}
function release(root){
  const resources=new Set();
  root.traverse(o=>{
    if(o.geometry)resources.add(o.geometry);
    if(o.isInstancedMesh)resources.add(o);
    for(const m of [].concat(o.material||[])){
      for(const value of Object.values(m))if(value?.isTexture)resources.add(value);
      resources.add(m);
    }
  });
  for(const item of resources)item.dispose();
  root.removeFromParent();
  root.clear();
}
// Opened straight from a folder, a photograph may be shown but not copied to the graphics card.
// The painted sky is used then.
function readable(img){
  try{const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(img,0,0,1,1);g.getImageData(0,0,1,1);return true}catch{return false}
}
export class StadiumBuilder {
  constructor(scene,lightingRig,renderer){
    this.scene=scene; this.lighting=lightingRig;this.renderer=renderer;
    this.anisotropy=Math.min(8,renderer?.capabilities.getMaxAnisotropy()||1);
    if(renderer){
      renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
      renderer.outputColorSpace=T.SRGBColorSpace;
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    }
    this.skies=new Map();
  }
  loadStadium(id,weather='game',panorama){
    const original=STADIUM_CONFIGS[id];
    if(!original)throw Error('Unknown stadium: '+id);
    if(!EYES.includes(original.palette.batterEyeColor))throw Error('Unsafe batter eye');
    for(const key of original.backdrops)if(!BACKDROP_MODULES[key])throw Error('Unknown backdrop: '+key);
    this.disposeCurrent();
    const cfg=this.cfg={...original,id,weather,palette:{...original.palette}};
    if(panorama?.naturalWidth){if(readable(panorama))cfg.panorama=panorama}
    else if(panorama){
      panorama.decode().then(()=>{
        if(this.cfg!==cfg||!this.root)return;
        if(!readable(panorama))return;
        cfg.panorama=panorama;
        for(const [view,sky] of this.skies){
          sky.image=paintSky(cfg,this.seed,view==='pitch');
          sky.needsUpdate=true;
        }
      }).catch(()=>{}); // Keep the procedural backdrop on a failed request.
    }
    const p=cfg.palette;
    if(cfg.type==='outdoor'&&weather==='rain'){
      Object.assign(p,{skyTop:'#48637D',skyHorizon:'#9EADB9',fogColor:'#8899AD',fogDensity:.003,sunIntensity:1.3});
    }else if(cfg.type==='outdoor'&&weather==='night'){
      cfg.timeOfDay='night';Object.assign(p,{skyTop:'#0A1635',skyHorizon:'#455677',sunColor:'#E3F3FF',sunIntensity:1.9});
    }
    this.seed=Object.keys(STADIUM_CONFIGS).indexOf(id)+101;
    this.root=new T.Group();this.root.name='stadium_'+id;
    this.materials=new Map();this.unitBox=new T.BoxGeometry();
    const {sun,hemi}=this.lighting;
    sun.color.set(p.sunColor);sun.intensity=p.sunIntensity*1.3;sun.castShadow=true;
    if(cfg.timeOfDay==='sunset')sun.position.set(-42,23,21);
    else sun.position.set(-26,44,25);
    hemi.color.set(p.skyTop).lerp(new T.Color('white'),.66);
    hemi.groundColor.set(cfg.ground.dirtBase);hemi.intensity=1.12;
    sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-38,right:38,top:40,bottom:-40,near:.5,far:140});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias=-.0004;sun.shadow.normalBias=.008;
    this.scene.fog=new T.FogExp2(p.fogColor,p.fogDensity);
    try{
      this.buildDiamond();this.buildWall();this.buildStands();install(this);this.scene.add(this.root);
      this.setView('bat');
    }catch(e){this.disposeCurrent();throw e}
    return cfg;
  }
  setView(view){
    if(!this.skies.has(view)){
      const sky=texture(paintSky(this.cfg,this.seed,view==='pitch'));
      sky.generateMipmaps=false;sky.minFilter=T.LinearFilter;
      this.skies.set(view,sky);
    }
    this.scene.background=this.skies.get(view);
  }
  mesh(geo,mat,x,y,z){
    if(typeof mat==='string'){
      if(!this.materials.has(mat))this.materials.set(mat,new T.MeshStandardMaterial({color:mat,roughness:.85}));
      mat=this.materials.get(mat);
    }
    const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);this.root.add(obj);
    return obj;
  }
  box(x,y,z,w,h,d,m){
    const o=this.mesh(this.unitBox,m,x,y,z);o.scale.set(w,h,d);return o;
  }
  buildDiamond(){
    const {ground}=this.cfg,white='#fffdf7';
    const grass=fieldMaterial(ground,false,this.anisotropy),soil=fieldMaterial(ground,true,this.anisotropy);
    // Layers lie millimetres apart. Push the grass back or the dirt blinks out from a low camera.
    Object.assign(grass,{polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:600});Object.assign(soil,{polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:300});
    const flat=(geo,m,x,y,z)=>{
      const o=this.mesh(geo,m,x,y,z);o.rotation.x=-PI/2;o.receiveShadow=true;return o;
    };
    flat(new T.PlaneGeometry(320,320),grass,0,0,-60);
    const disk=(x,z,r,y=.006)=>flat(new T.CircleGeometry(r,64),soil,x,y,z);
    // One continuous skin between the outfield arc and the grass diamond.
    // Offset the outer cut into foul territory perpendicular to the chalk.
    const [x,y]=dirtArc[dirtArc.length-1],lip=1.35/Math.SQRT2;
    const cut=new T.Shape(dirtArc.map(([x,y])=>new T.Vector2(x,y)));
    for(const [u,v] of [[x+lip,y-lip],[gap+lip,gap-lip],[gap-3,gap],
      [0,2*gap-3.5],[3-gap,gap],[-gap-lip,gap-lip],[-x-lip,y-lip]])cut.lineTo(u,v);
    cut.closePath();
    const skin=new T.ShapeGeometry(cut);
    // ShapeGeometry emits metre coordinates. Match the soil grain on the bags.
    const uv=skin.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/6,uv.getY(i)/6);
    flat(skin,soil,0,.005,0);
    for(const [x,z] of [[gap,-gap],[0,-2*gap],[-gap,-gap]]){
      disk(x,z,2.7);
      const base=this.box(x,.07,z,.457,.12,.457,white);base.rotation.y=PI/4;base.castShadow=true;
    }
    for(const d of [-1,1]){
      const lane=flat(new T.PlaneGeometry(1.6,baseline),soil,d*gap/2,.004,-gap/2);
      lane.rotation.order='YXZ';lane.rotation.y=-d*PI/4;
      const chalk=this.box(d*36,.017,-36,.085,.012,102,white);
      chalk.rotation.y=-d*PI/4;
      for(const side of [-1,1]){
        this.box(d*1.39+side*.99,.024,0,.056,.012,2.7,white);
        this.box(d*1.39,.024,side*1.32,2.04,.012,.056,white);
      }
    }
    disk(0,0,3.96);
    disk(0,-18.44,2.74);
    this.box(0,.023,-18.44,.61,.03,.152,white).castShadow=true;
    const plate=new T.Shape();
    plate.moveTo(-.216,.215);plate.lineTo(.216,.215);plate.lineTo(.216,0);
    plate.lineTo(0,-.216);plate.lineTo(-.216,0);plate.closePath();
    flat(new T.ShapeGeometry(plate),white,0,.026,0);
  }
  buildWall(){
    const {dimensions:d,palette:p,ground}=this.cfg;
    const ranges=[d.left,d.leftCenter,d.center,d.rightCenter,d.right];
    const anchors=ranges.map((r,j)=>{
      const a=(j-2)*PI/8;return new T.Vector3(r*sin(a),0,-r*cos(a));
    });
    const curve=new T.CatmullRomCurve3(anchors);
    const wall=d.wallHeight;
    const segment=(a,b,y,h,t,mat)=>{
      const mid=a.clone().lerp(b,.5);
      const obj=this.box(mid.x,y,mid.z,a.distanceTo(b)+.06,h,t,mat);
      obj.rotation.y=atan2(a.z-b.z,b.x-a.x);
      return obj;
    };
    const points=curve.getPoints(64);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      const panel=segment(a,b,wall/2,wall,.33,p.wallColor);panel.name='outfield-pad';panel.castShadow=true;
      segment(a,b,wall,.16,.38,'#ebae4b');
      segment(a.clone().multiplyScalar(.98),b.clone().multiplyScalar(.98),.003,.004,5,ground.warningTrack);
    }
    for(const a of [anchors[0],anchors[4]])this.box(a.x,10,a.z,.2,20,.2,'#ffc840');
    // Unlit sRGB, no fog, tone mapping, advertisements, particles or bloom in the sightline.
    const eye=new T.MeshBasicMaterial({color:p.batterEyeColor,toneMapped:false,fog:false});
    const height=Math.max(8,wall+4.5);
    const ribbon=[],uv=[],index=[],lit=this.cfg.timeOfDay==='night'?.6:.12;
    points.forEach((q,i)=>{for(const y of [wall*.36,wall*.86]){ribbon.push(q.x*.9965,y,q.z*.9965);uv.push(i/64*3,y<wall*.5?0:1)}if(i)index.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)});
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ribbon,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();
    const ads=adStrip(this.seed%8);this.mesh(geo,new T.MeshStandardMaterial({map:ads,roughness:.6,side:T.DoubleSide,emissive:'#fff',emissiveMap:ads,emissiveIntensity:lit}),0,0,0);
    const back=adStrip((this.seed+3)%8);back.repeat.set(2.7,1);
    const low=this.mesh(new T.PlaneGeometry(86,1),new T.MeshStandardMaterial({map:back,roughness:.5,emissive:'#fff',emissiveMap:back,emissiveIntensity:lit+.12}),0,1.02,17.5);low.rotation.y=PI;
    // The big board stands on the batter's eye.
    this.board=bigBoard();const by=height+5.6;
    this.box(0,by,-d.center-4,27,12.2,1.2,'#1b2c4b');
    this.mesh(new T.PlaneGeometry(25,10.9),new T.MeshBasicMaterial({map:this.board,toneMapped:false,fog:false}),0,by,-d.center-3.35);
    // Behind the fence. In front of it, a centre fielder going back would run through it.
    this.box(0,height/2,-d.center-1.1,29,height,.48,eye).name='batters-eye';
    this.box(0,2.9,18,10,5.8,.3,eye).name='backstop';
  }
  buildStands(){
    const {dimensions:d,palette:p}=this.cfg;
    const led=new T.MeshBasicMaterial({color:'#fffbdb',toneMapped:false});
    const places=[];
    for(const rear of [false,true]){
      const z=rear?21:-d.center-5,dir=rear?1:-1,s=rear?.38:1.04;
      const h=rear?2.5:d.wallHeight;
      if(rear||!this.bowl)this.box(0,h/2,z,230*s,h,.4,p.wallColor);
      for(const sign of [-1,1]){
        // The moving broadcast bends its own outfield seats round the fence (Perimeter.js).
        for(let r=0;r<(this.bowl&&!rear?0:9);r++){
          const y=h+s*(.62+r*.91),Z=z+dir*r*s*1.75;
          this.box(sign*66*s,y-.7*s,Z,110*s,s,1.85*s,'#29496a');
          for(let k=0;k<105;k++){
            const x=sign*(13+k*1.04)*s;
            if(k%22<2)continue;
places.push(new T.Matrix4().makeScale(1.02*s,.98*s,s).setPosition(x,y+.38*s,Z-dir*s*.1));
          }
        }
        // Keep the gate, observation deck, whale and setting sun clear of the truss.
        const span={gate:[56,72],science:[57,83],whale:[72,56],islands:[58,72]}[this.cfg.id];
        const X=sign*(span?.[sign*dir>0?0:1]??72)*s,Z=z+dir*(this.bowl&&!rear?27:18)*s;
        if(this.cfg.type!=='dome'){
          for(const dx of [-1,1]){
            this.box(X+dx*s,20*s,Z,s*.38,40*s,s*.42,'#62758b');
            for(let k=0;k<9;k++)this.box(X,(k*3+12)*s,Z,.22*s,3.75*s,.2*s,'#a8bbcc').rotation.z=dx*.58;
          }
          this.box(X,41*s,Z,13*s,7*s,s,'#294357');
          for(let row=0;row<4;row++)for(let col=-4;col<=4;col++)
            this.box(X+col*1.35*s,(39+row*1.35)*s,Z-dir*s,s,s,s,led).name='floodlamp';
        }
      }
    }
    this.root.add(seatFans(places,this.seed));
  }
  disposeCurrent(){
    if(!this.root)return;
    if([...this.skies.values()].includes(this.scene.background))this.scene.background=null;
    for(const sky of this.skies.values())sky.dispose();
    this.skies.clear();release(this.root);this.root=null;
    this.materials.clear();this.unitBox=null;this.cfg=null;
  }
}
export {StadiumBuilder as StadiumManager};

// Render once for each broadcast angle. Only the actors and weather move during the replay.
export class BroadcastRig {
  constructor(failIfMajorPerformanceCaveat=false){
    this.renderer=new T.WebGLRenderer({antialias:true,failIfMajorPerformanceCaveat});
    this.renderer.setSize(960,540,false);
    this.scene=new T.Scene();
    const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();
    this.scene.add(sun,hemi);
    this.builder=new StadiumBuilder(this.scene,{sun,hemi},this.renderer);
    this.camera=new T.PerspectiveCamera(360*Math.atan(270/764)/PI,960/540,.15,420);
  }
  loadStadium(id,weather,panorama){return this.builder.loadStadium(id,weather,panorama)}
  frame(view){
    const pitch=view==='pitch',cam=this.camera;
    this.builder.setView(view);
    cam.position.set(0,pitch?1.57:1.33,pitch?-23.35:7.5);
    cam.rotation.y=pitch?PI:0;
    cam.projectionMatrix.elements[9]=((pitch?188:348)-270)/270;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    this.renderer.render(this.scene,cam);
    if(this.renderer.getContext().isContextLost())throw Error('Stadium context lost');
    const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
    const c=canvas.getContext('2d');
    c.drawImage(this.renderer.domElement,0,0);
    const cfg=this.builder.cfg;
    c.textAlign='center';c.textBaseline='middle';
    c.font='bold '+(pitch?19:13)+'px sans-serif';
    for(const x of [184,776]){
      const y=pitch?194:356-382*cfg.dimensions.wallHeight/(cfg.dimensions.center+7.5);
      c.fillStyle='#f3f7ffcc';c.fillText(cfg.name,x,y,240);
      for(const d of [-1,1]){
        c.fillStyle='#e4c57b';c.fillRect(x+103*d-28,y-1,56,2);
      }
    }
    return canvas;
  }
  dispose(){
    this.builder.disposeCurrent();
    this.builder.lighting.sun.shadow.dispose();
    this.renderer.dispose();this.renderer.forceContextLoss();
  }
}
export function drawAmbient(c,id,t,pitch){
  const fx=STADIUM_CONFIGS[id].ambientVfx;
  c.save();
  const birds=fx==='sea_breeze_seagulls',mist=fx==='mountain_mist';
  for(let i=0;i<(birds?7:mist?4:22);i++){
    const x=(i%2?640:16)+(113*i+t*(birds?22:7))%287,y=12+(i*31+t*5)%(pitch?65:154);
    if(birds){
      const h=3*sin(5*t+i);
      c.beginPath();c.moveTo(x-7,y-h);c.quadraticCurveTo(x-3,y-3,x,y+1);
      c.quadraticCurveTo(x+3,y-3,x+7,y-h);c.lineWidth=1.5;c.strokeStyle='#f5ffffdb';c.stroke();
    }else{
      c.fillStyle=mist?'#ffffff20':fx.includes('petals')?'#ffcabdba':fx==='fireflies'?'#ffe87b':fx==='snow'?'#ffffffcf':'#ffffff59';
      c.beginPath();c.ellipse(x,y,mist?86:2,mist?6:1.2,mist?0:i+t,0,2*PI);c.fill();
    }
  }
  c.restore();
}
