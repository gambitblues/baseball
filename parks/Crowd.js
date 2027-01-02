import * as T from 'three';
// Spectators with faces, sleeves and something in their hands. One atlas, one draw call per stand.
const SKIN=['#f4c8a2','#eab68c','#f7d3b4'],HAIR=['#2b1d17','#4b3022','#1c1a1e','#6a4630'];
let sheet;
function fan(c,i,rand){
  const pick=a=>a[Math.floor(rand()*a.length)],skin=pick(SKIN),hair=pick(HAIR),shirt=pick(['#f5f2ea','#274f8f','#c83a3a','#f0b93a','#4f9a72','#ef8a4b','#7b65b4','#3aa0c8','#e9e4d8','#22304f']),cap=pick(['#1d3c78','#b92f35','#f4f0e6','#e0a92e','#2f6b52','#1f2430']);
  const oval=(x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  // Seat back.
  c.fillStyle='#1f4d93';c.beginPath();c.roundRect(20,118,88,130,12);c.fill();c.fillStyle='#2e67b8';c.fillRect(26,124,76,10);
  const up=i%4===1,clap=i%4===2;
  c.fillStyle=shirt;c.beginPath();c.roundRect(34,132,60,100,24);c.fill();c.fillStyle='#00000022';c.beginPath();c.roundRect(34,196,60,36,14);c.fill();
  if(up){oval(24,116,13,26,shirt);oval(104,116,13,26,shirt);oval(20,86,13,13,skin);oval(108,86,13,13,skin);if(i%8===1){for(const x of [16,112]){c.fillStyle=pick(['#ffe15a','#ff6b6b','#69c8ff']);c.beginPath();c.roundRect(x-6,28,12,62,6);c.fill()}}}
  else if(clap){oval(42,166,12,22,shirt);oval(86,166,12,22,shirt);oval(57,160,12,12,skin);oval(72,160,12,12,skin)}
  else{oval(30,164,12,25,shirt);oval(98,164,12,25,shirt);oval(36,190,11,11,skin);oval(92,190,11,11,skin)}
  oval(64,92,41,39,skin);oval(64,104,36,22,'#0000000c');
  if(i%5!==3){c.fillStyle=cap;c.beginPath();c.ellipse(64,80,43,36,0,Math.PI,0);c.fill();c.fillStyle='#00000030';c.beginPath();c.ellipse(64,82,40,6,0,0,7);c.fill();oval(64,78,34,6,cap);c.fillStyle=hair;c.fillRect(21,80,8,20);c.fillRect(99,80,8,20)}
  else{c.fillStyle=hair;c.beginPath();c.ellipse(64,80,44,38,0,Math.PI,0);c.fill();c.fillRect(20,78,10,34);c.fillRect(98,78,10,34);c.beginPath();c.ellipse(64,76,34,11,0,0,7);c.fill()}
  c.fillStyle='#1a1311';for(const x of [51,77]){c.beginPath();c.ellipse(x,99,4,9,0,0,7);c.fill()}c.fillStyle='#fff';for(const x of [52,78]){c.beginPath();c.ellipse(x,95,1.8,3,0,0,7);c.fill()}
  c.strokeStyle='#7c3b2c';c.lineWidth=3;c.lineCap='round';c.beginPath();if(up||i%3===0){c.fillStyle='#9a3d34';c.ellipse(64,117,7,6,0,0,7);c.fill()}else{c.arc(64,112,6,.3,2.84);c.stroke()}
}
function atlas(){
  const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');let s=77;const rand=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<32;i++){g.save();g.translate(i%8*128,(i>>3)*256);g.beginPath();g.rect(0,0,128,256);g.clip();fan(g,i,rand);g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
// places: matrices whose +Z (or -Z) faces the field, one unit tall and half a unit wide.
// cheer: 0 still, .12 watching, 1 on their feet. Shared by every stand in the park.
export const FANS={time:{value:0},cheer:{value:.1}};
export function seatFans(places,seed=1){
  // Every stand shares one sheet. Disposing it only frees the copy on the graphics card.
  sheet??=atlas();
  const geo=new T.PlaneGeometry(1,2),n=places.length,cell=new Float32Array(n*2);
  const mat=new T.MeshStandardMaterial({map:sheet,alphaTest:.5,side:T.DoubleSide,roughness:.9,emissive:'#ffffff',emissiveMap:sheet,emissiveIntensity:.16});
  mat.onBeforeCompile=s=>{
    s.uniforms.fanTime=FANS.time;s.uniforms.cheer=FANS.cheer;
    s.vertexShader='attribute vec2 cell;uniform float fanTime,cheer;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  float beat=fanTime*(6.+cell.y*.9)+cell.x*2.1+cell.y*3.7+instanceMatrix[3].x*.9;\n  transformed.y+=cheer*(abs(sin(beat))*.62+.3*max(0.,sin(instanceMatrix[3].x*.16-fanTime*3.4)));\n  transformed.x+=cheer*.16*sin(beat*.5)*(position.y+1.);').replace('#include <uv_vertex>','#include <uv_vertex>\n  vMapUv=(uv+cell)*vec2(.125,.25);\n  #ifdef USE_EMISSIVEMAP\n  vEmissiveMapUv=vMapUv;\n  #endif');
  };
  mat.customProgramCacheKey=()=>'fans';
  const mesh=new T.InstancedMesh(geo,mat,n),tint=new T.Color();let s=seed*7919+13;const rand=()=>(s=s*16807%2147483647)/2147483647;
  places.forEach((m,i)=>{mesh.setMatrixAt(i,m);cell[i*2]=Math.floor(rand()*8);cell[i*2+1]=Math.floor(rand()*4);const v=.82+rand()*.2;mesh.setColorAt(i,tint.setRGB(v,v,v))});
  geo.setAttribute('cell',new T.InstancedBufferAttribute(cell,2));return mesh;
}
// Advertising. Every name here is made up.
const ADS=[['새벽우유','#ffffff','#1b57b5'],['두리은행','#ffe14d','#0e3f86'],['참새제과','#fff3df','#cc2f35'],['온누리항공','#ffffff','#1290a8'],['솔잎제약','#ffffff','#1f7d4f'],['구름통신','#15305e','#f4f6fa'],['바다건설','#ffffff','#22304f'],['햇살라면','#c3262c','#ffd33d']];
export function adStrip(offset=0){
  const c=document.createElement('canvas');c.width=2048;c.height=128;const g=c.getContext('2d');
  ADS.forEach((_,i)=>{const [t,ink,bg]=ADS[(i+offset)%ADS.length];g.fillStyle=bg;g.fillRect(i*256,0,256,128);g.fillStyle='#00000026';g.fillRect(i*256,0,3,128);g.fillStyle=ink;g.font='900 58px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,i*256+128,67,226)});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return t;
}
// The big board. Names and score come from the play on screen.
export function bigBoard(){
  const c=document.createElement('canvas');c.width=1024;c.height=448;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  t.userData.write=m=>{const g=c.getContext('2d'),f='"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';g.fillStyle='#0a1630';g.fillRect(0,0,1024,448);g.fillStyle='#16305f';g.fillRect(16,16,992,76);g.textBaseline='middle';g.textAlign='center';g.fillStyle='#dfe9ff';g.font='700 40px '+f;for(let i=1;i<=9;i++)g.fillText(i,300+i*58,56);g.fillText('점',930,56);
    const sc=m?.prior||m?.score||[0,0];[[m?.away||'원정',sc[0],150],[m?.home||'홈',sc[1],250]].forEach(([n,v,y])=>{g.fillStyle='#10234a';g.fillRect(16,y-44,992,88);g.textAlign='left';g.fillStyle='#fff';g.font='800 52px '+f;g.fillText(String(n).split(' ').at(-1),44,y,280);g.textAlign='center';g.fillStyle='#ffd84d';g.font='900 64px '+f;g.fillText(v,930,y);g.fillStyle='#8ea7d6';g.font='600 40px '+f;for(let i=1;i<=9;i++)if(i<(m?.inning||1))g.fillText('·',300+i*58,y)});
    g.fillStyle='#16305f';g.fillRect(16,318,992,112);g.fillStyle='#fff';g.font='700 46px '+f;g.fillText((m?.inning||1)+'회',110,374);g.fillStyle='#ffd84d';g.fillText([m?.batterName,m?.pitcherName].filter(Boolean).join('   대   '),600,374,760);t.needsUpdate=true};
  t.userData.write();return t;
}
