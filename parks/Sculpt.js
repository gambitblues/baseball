import * as T from 'three';
// Shapes the basic solids cannot give: a broad, slightly square head, a fitted cap, a curved
// brim, a jersey with shoulders and a seat, and a shoe with a sole.
const {sin,cos,abs,sign,PI}=Math,pow=(v,e)=>sign(v)*abs(v)**e;
// Push a unit sphere towards a soft box. Ring order and UVs stay as they were.
export function square(geo,flat=.84,jaw=.055){
  const p=geo.attributes.position,r=Math.max(...[0,1,2].map(i=>abs(p.array[i])))||1;let big=0;
  for(let i=0;i<p.count;i++)big=Math.max(big,Math.hypot(p.getX(i),p.getY(i),p.getZ(i)));
  for(let i=0;i<p.count;i++){
    let x=p.getX(i)/big,y=p.getY(i)/big,z=p.getZ(i)/big;
    const n=abs(x)**2.92+abs(y)**2.92+abs(z)**2.92,k=n>0?n**(-1/2.92):1;
    x*=1+(k-1)*flat;y*=1+(k-1)*flat;z*=1+(k-1)*flat;
    // Cheeks full, chin gently narrower.
    const low=Math.max(0,-y),full=1+.05*sin(PI*Math.min(1,low*1.5))-jaw*low**2.2;
    p.setXYZ(i,x*full*big,y*big,z*full*big);
  }
  geo.computeVertexNormals();return seam(geo);
}
// Vertex normals split where the texture wraps. Average them so no line shows down the back.
function seam(geo){
  const p=geo.attributes.position,n=geo.attributes.normal,at=new Map();
  for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e3)).join();(at.get(k)||at.set(k,[]).get(k)).push(i)}
  for(const a of at.values())if(a.length>1){let x=0,y=0,z=0;for(const i of a){x+=n.getX(i);y+=n.getY(i);z+=n.getZ(i)}const l=Math.hypot(x,y,z)||1;for(const i of a)n.setXYZ(i,x/l,y/l,z/l)}
  return geo;
}
// Reach and thickness both run out at the temples, so the ends melt into the cap.
function edge(u,v,under,reach,wide,droop){
  const a=(u-.5)*2*wide,c=Math.max(0,cos((u-.5)*PI*.985)),out=c**.55;
  const x=.437*sin(a)*(1+.09*v*out),z=.392*cos(a)+reach*v*out;
  const y=-droop*sin(a)**2*(.5+.8*v*out)+.028*sin(PI*v)*c-.03*v*v*out-(under?.019*(.12+.88*c**.6):0);return [x,y,z];
}
export function brimLine(reach,wide,droop){
  return new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>{const p=edge(.03+i/32*.94,1,0,reach,wide,droop);return new T.Vector3(p[0],p[1]-.009,p[2])})),28,.0068,5);
}
// A real brim: springs from the front of the cap, reaches forward, droops at both ends, has an edge.
export function brim(reach=.27,wide=1.12,droop=.085){
  const A=24,R=4,pos=[],idx=[],uv=[],top=[];
  const point=(u,v,under)=>edge(u,v,under,reach,wide,droop);
  for(const under of [0,1])for(let i=0;i<=A;i++)for(let j=0;j<=R;j++){pos.push(...point(i/A,j/R,under));uv.push(i/A,j/R)}
  const at=(s,i,j)=>s*(A+1)*(R+1)+i*(R+1)+j;
  for(let i=0;i<A;i++)for(let j=0;j<R;j++){idx.push(at(0,i,j),at(0,i,j+1),at(0,i+1,j),at(0,i+1,j),at(0,i,j+1),at(0,i+1,j+1));idx.push(at(1,i,j),at(1,i+1,j),at(1,i,j+1),at(1,i+1,j),at(1,i+1,j+1),at(1,i,j+1))}
  for(let i=0;i<A;i++){const a=at(0,i,R),b=at(0,i+1,R),c=at(1,i,R),d=at(1,i+1,R);idx.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
// The jersey and trousers in one skin: sloped shoulders, a tucked waist, a full seat.
const SHAPE=[[-.34,.9],[-.27,1.19],[-.17,1.15],[-.105,1.01],[-.06,1.06],[.04,1.09],[.14,1.04],[.22,.91],[.3,.8],[.34,.8]];
export function tailor(geo){
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i);let k=1;for(let j=1;j<SHAPE.length;j++)if(y<=SHAPE[j][0]||j===SHAPE.length-1){const [a,b]=SHAPE[j-1],[c,d]=SHAPE[j],t=Math.min(1,Math.max(0,(y-a)/(c-a)));k=b+(d-b)*t*t*(3-2*t);break}
    p.setXYZ(i,p.getX(i)*k,y,p.getZ(i)*k*.96)}
  geo.computeVertexNormals();return seam(geo);
}
// Long low shoe with a rounded toe and a flat bottom.
export function shoe(){
  const g=new T.SphereGeometry(1,16,9),p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);y=y<0?y*.16:y*(1-.3*Math.max(0,z))*(1+.1*Math.max(0,-z));x*=.84+.17*Math.max(0,z)+.05*Math.max(0,-z);p.setXYZ(i,x,y,z)}
  g.computeVertexNormals();return seam(g);
}
