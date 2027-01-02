import * as T from 'three';
import {seatFans} from './Crowd.js';

// Continue the existing outfield and backstop stands into foul ground for
// oblique cameras. One instanced crowd and one material for all side sections.
export function closeBowl(builder){
  const {root,cfg}=builder;
  const blocks=[],colors=[],fans=[];
  const dummy=new T.Object3D();
  for(const side of [-1,1]){
    const pole=(side<0?cfg.dimensions.left:cfg.dimensions.right)/Math.SQRT2;
    const line=[[pole,-pole],[pole+2,-pole+11],[50,-26],[24,4],[9,18],[0,18]];
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[x,z]=line[i],length=Math.hypot(x-a,z-b);
      const dx=(x-a)/length,dz=(z-b)/length;
      const place=(u,y,v,width,h,depth)=>{
        dummy.position.set(side*(a+dx*u+dz*v),y,b+dz*u-dx*v);
        dummy.rotation.y=Math.atan2(-dz,side*dx);
        dummy.scale.set(width,h,depth);dummy.updateMatrix();return dummy.matrix.clone();
      };
      const block=(y,v,h,color,depth)=>{
        blocks.push(place(length/2,y,v,length+.7,h,depth));colors.push(color);
      };
      block(1.42,.3,2.84,cfg.palette.wallColor,.64);
      block(2.84,.3,.1,'#d7b375',.71);
      for(let row=0;row<10;row++){
        const v=1+row*.88,y=3+row*.45;
        block(y-.36,v,.71,'#254263',.98);
        for(let j=.4;j<length;j+=.69)if(Math.floor(j)%13!==0){
          fans.push(place(j,y+.34,v,.66,.64,1));
        }
      }
    }
  }
  outfield(builder,blocks,colors,fans);
  const seats=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),blocks.length);
  blocks.forEach((matrix,i)=>{seats.setMatrixAt(i,matrix);seats.setColorAt(i,new T.Color(colors[i]))});
  const crowd=seatFans(fans,77);
  root.add(seats,crowd);
}

// Twelve rows that follow the fence from foul pole to foul pole and turn the corner behind it.
function outfield({cfg},blocks,colors,fans){
  const d=cfg.dimensions,wall=d.wallHeight,o=new T.Object3D();
  const r=[d.left,d.leftCenter,d.center,d.rightCenter,d.right].map((v,j)=>{const a=(j-2)*Math.PI/8;return new T.Vector3(v*Math.sin(a),0,-v*Math.cos(a))});
  const line=new T.CatmullRomCurve3(r).getPoints(40),tail=(p,s)=>[1,2,3].map(k=>new T.Vector3(p.x+s*k*1.1,0,p.z+k*6));
  const path=[...tail(line[0],-1).reverse(),...line,...tail(line.at(-1),1)];
  const out=path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=b.clone().sub(a).setY(0).normalize();return new T.Vector3(t.z,0,-t.x)});
  for(let row=0;row<12;row++){
    const y=wall+.35+row*.86,off=1.7+row*1.72;
    for(let i=1;i<path.length;i++){
      const a=path[i-1].clone().addScaledVector(out[i-1],off),b=path[i].clone().addScaledVector(out[i],off),mid=a.clone().lerp(b,.5),len=a.distanceTo(b),yaw=Math.atan2(a.z-b.z,b.x-a.x);
      if(Math.abs(mid.x)<14.6&&mid.z<-60)continue;
      const inner=i<4||i>path.length-4;if(inner&&row<5)continue;
      o.rotation.set(0,yaw,0);o.position.set(mid.x,(y-.5)/2,mid.z);o.scale.set(len+.5,y-.5+.5,1.78);o.updateMatrix();blocks.push(o.matrix.clone());colors.push('#29496a');
      const n=Math.floor(len/1.06);
      for(let k=0;k<n;k++){if(i%5===2&&k===0)continue;const p=a.clone().lerp(b,(k+.5)/n);o.position.set(p.x,y+.42,p.z);o.scale.set(1.02,.98,1);o.updateMatrix();fans.push(o.matrix.clone())}
    }
  }
}

// What lies beyond the seats stands in the same space as the field, so it turns with the camera.
// A dome gets an upper deck, a wall and a roof. An open park gets its skyline on a wide drum.
export function surround(builder){
  const {root,cfg,scene}=builder,group=new T.Group();group.name='surround';root.add(group);
  const basic=o=>new T.MeshBasicMaterial({fog:false,toneMapped:false,side:T.DoubleSide,...o});
  if(cfg.type==='dome'){
    const cz=-cfg.dimensions.center*.43,o=new T.Object3D(),seats=[],fans=[],N=96,R0=99;
    const ring=(r0,y0,r1,y1,mat,n=N)=>{const pos=[],uv=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a);pos.push(s*r0,y0,cz-c*r0,s*r1,y1,cz-c*r1);uv.push(i/n,0,i/n,1);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);group.add(m);return m};
    ring(R0-.6,0,R0-.6,11.4,basic({color:'#101d30'}));ring(R0-.8,11.2,R0-.8,13.6,basic({color:cfg.palette.wallColor}));ring(R0-.9,13.5,R0-.9,13.85,basic({color:'#e8f4ff'}));ring(R0-.9,11.1,R0-.9,11.3,basic({color:'#9fc4e6'}));
    for(let row=0;row<10;row++){
      const rad=R0+row*1.62,y=13.9+row*.98,n=Math.floor(rad*Math.PI*2/1.12);ring(rad-.8,y-.42,rad+.85,y-.42,basic({color:'#1b2c44'}),64);ring(rad-.8,y-1.4,rad-.8,y-.42,basic({color:'#223652'}),64);
      for(let k=0;k<n;k++){const a=k/n*Math.PI*2;if(k/n*44%1<.06)continue;o.position.set(Math.sin(a)*rad,y+.4,cz-Math.cos(a)*rad);o.rotation.set(0,-a,0);o.scale.set(1.04,.98,1);o.updateMatrix();fans.push(o.matrix.clone())}
    }
    const people=seatFans(fans,31);people.material.color.set('#a9b4c6');group.add(people);
    const top=R0+17,edge=24.5,rise=34;ring(top,13,top,edge+1,basic({color:'#1a2b44'}));
    // The roof: ribs to the crown, hoops, and a circle of lamps.
    const cv=document.createElement('canvas');cv.width=2048;cv.height=512;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#22344e');g.addColorStop(.55,'#2f4664');g.addColorStop(1,'#41597a');c.fillStyle=g;c.fillRect(0,0,2048,512);
    for(let i=0;i<=48;i++){const x=i*2048/48;c.fillStyle='#14233a';c.fillRect(x-7,0,14,512);c.fillStyle='#8299b4';c.fillRect(x-2,0,4,512)}
    for(let i=1;i<7;i++){const y=512-i*i*9-i*16;c.fillStyle='#8fa5bd';c.fillRect(0,y,2048,4)}
    for(let i=0;i<24;i++){const x=(i+.5)*2048/24,y=404,q=c.createRadialGradient(x,y,2,x,y,46);q.addColorStop(0,'#eef7ffb0');q.addColorStop(1,'#cfe4ff00');c.fillStyle=q;c.fillRect(x-46,y-46,92,92);c.fillStyle='#fbfeff';c.fillRect(x-15,y-5,30,10)}
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const pos=[],uv=[],ix=[],A=72,B=14;for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const t=j/B*Math.PI/2,a=i/A*Math.PI*2,r=top*Math.cos(t);pos.push(Math.sin(a)*r,edge+rise*Math.sin(t),cz-Math.cos(a)*r);uv.push(i/A,j/B);if(i&&j){const q=j*(A+1)+i;ix.push(q-A-2,q-1,q-A-1,q-A-1,q-1,q)}}
    const roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(pos,3));roof.setAttribute('uv',new T.Float32BufferAttribute(uv,2));roof.setIndex(ix);group.add(new T.Mesh(roof,basic({map})));
    return {ready:true,tone:new T.Color('#16263c'),update(){return true}};
  }
  const state={ready:false,tone:null,update(){
    if(state.ready)return true;const photo=cfg.panorama;if(!photo?.naturalWidth)return false;
    const W=1904,H=Math.round(W*photo.naturalHeight/photo.naturalWidth),cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(photo,0,0,W,H);
    if(cfg.weather==='rain'){c.fillStyle='#394e6585';c.fillRect(0,0,W,H)}else if(cfg.weather==='night'&&cfg.id!=='science'){c.fillStyle='#0a173891';c.fillRect(0,0,W,H)}
    // Above the photograph the sky goes on in its own colour.
    const d=c.getImageData(0,0,W,24).data,m=[0,0,0];for(let i=0;i<d.length;i+=4)for(let j=0;j<3;j++)m[j]+=d[i+j];const rgb=m.map(v=>Math.round(v/(d.length/4))),fade=c.createLinearGradient(0,0,0,H*.34);fade.addColorStop(0,`rgba(${rgb},1)`);fade.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=fade;c.fillRect(0,0,W,H*.34);
    // The picture, then the same picture in reverse. There is one sun, so the reverse has none.
    const two=document.createElement('canvas');two.width=W*2;two.height=H;const e=two.getContext('2d');e.drawImage(cv,0,0);
    const sun={islands:[.1,.685],hanok:[.665,.64]}[cfg.id];
    if(sun&&cfg.weather==='game'){const r=Math.round(H*.17),x=sun[0]*W,y=sun[1]*H,from=x+r*2.3,bit=document.createElement('canvas');bit.width=bit.height=r*2;const b=bit.getContext('2d');b.drawImage(cv,from-r,y-r,r*2,r*2,0,0,r*2,r*2);const q=b.createRadialGradient(r,r,r*.45,r,r,r);q.addColorStop(0,'#000');q.addColorStop(1,'#0000');b.globalCompositeOperation='destination-in';b.fillStyle=q;b.fillRect(0,0,r*2,r*2);c.drawImage(bit,x-r,y-r)}
    e.translate(W*2,0);e.scale(-1,1);e.drawImage(cv,0,0);
    const map=new T.CanvasTexture(two);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
    // The picture covers the whole outfield. Past the foul poles it runs in reverse, sized so that
    // both ends meet on the same pixel behind home.
    const R=250,span=94*Math.PI/180,tall=R*span*H/W*.9,base=-6,pos=[],uv=[],ix=[],A=120;
    for(let i=0;i<=A;i++){const a=(i/A-.5)*Math.PI*2,x=Math.sin(a)*R,z=-40-Math.cos(a)*R;pos.push(x,base,z,x,base+tall,z);const far=Math.abs(a),lap=far<=.5*span?far/span:.5+1.5*(far-.5*span)/(Math.PI-.5*span),u=(.5+Math.sign(a)*lap)/2;uv.push(u,0,u,1);if(i)ix.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
    const drum=new T.Mesh(g,basic({map,depthWrite:false}));drum.renderOrder=-5;drum.frustumCulled=false;group.add(drum);
    state.tone=new T.Color(`rgb(${rgb})`);state.ready=true;return true;
  }};
  return state;
}
