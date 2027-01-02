import * as T from 'three';
// Shapes the basic solids cannot give: a broad, slightly square head, a fitted cap, a curved
// brim, a jersey with shoulders and a seat, and a shoe with a sole.
const {sin,cos,abs,sign,PI}=Math,pow=(v,e)=>sign(v)*abs(v)**e;
// Horizontal rings in part-local space. The exponent flattens the cheeks and
// rounds the corners independently of the silhouette in side view.
function rings(rows,n,exponent=1,front=.5,span=1){
  const pos=[],uv=[],indices=[];
  rows.forEach(([y,w,d,v],j)=>{
    for(let i=0;i<=n;i++){
      const u=i/n,a=(u-.5)*span*2*PI;
      pos.push(w*pow(sin(a),exponent),y,d*pow(cos(a),exponent));
      uv.push((u-.5+front),v??j/(rows.length-1));
      const k=j*(n+1)+i;
      if(j&&i)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
    }
  });
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return seam(geo);
}

export function faceShape(){
  // Diamond study, fitted to the fixed head pivot and catcher cage.
  const rows=[[-.36,0,0],[-.355,.13,.12],[-.344,.233,.2],[-.323,.31,.264],
    [-.293,.364,.314],[-.252,.397,.338],[-.199,.41,.35],[-.13,.416,.355],
    [-.063,.416,.355],[.018,.41,.35],[.12,.38,.323],[.2,.32,.28],[.29,0,0]];
  return rings(rows.map(([y,w,d])=>[y,w,d,.5+y*.96]),48,.84);
}

export function shell(patch=false){
  const rows=[[-.018,.432,.389],[-.01,.45,.405]];
  for(let i=0;i<=15;i++){
    const a=i*PI/30,r=cos(a)**.81;
    rows.push([.012+.402*sin(a),.458*r,.415*r]);
  }
  // The embroidery follows the same meridians as the shell.
  if(!patch)return rings(rows,48,.92);
  const strip=rows.slice(3,10);
  return rings(strip.map(([y,w,d],j)=>[y,w+.004,d+.004,j/(strip.length-1)]),12,.92,.5,.159);
}

export function tailor(){
  const rows=[[-.296,0,0],[-.289,.13,.093],[-.266,.208,.157],[-.24,.244,.188],
    [-.209,.254,.202],[-.166,.258,.21],[-.127,.254,.208],[-.119,.269,.218],
    [-.099,.284,.229],[-.047,.289,.232],[.05,.28,.224],[.139,.258,.21],
    [.193,.239,.191],[.239,.18,.15],[.267,0,0]];
  const geo=rings(rows.map(([y,w,d])=>[y,w,d,.5+y/.68]),32,.94);
  // Keep the club and number at quarter and three-quarter UVs.
  const uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)-.25);
  return geo;
}

export function waistband(){
  return rings([[-.034,.252,.207],[-.03,.269,.22],[-.021,.272,.222],[.023,.272,.222],[.032,.266,.218],[.034,.253,.205]],32,.93);
}

export function shoe(sole=false){
  return rings(sole?
    [[-.033,0,0],[-.032,.143,.263],[-.025,.154,.281],[-.007,.159,.29],[.002,.155,.283]]:
    [[-.002,.156,.285],[.027,.154,.282],[.064,.143,.262],[.095,.121,.221],
     [.121,.086,.158],[.136,.046,.083],[.14,0,0]],24,.81);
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
  const x=.449*sin(a),z=.129+(.257+reach*v)*cos(a);
  const y=-droop*sin(a)**2*(.5+.8*v*out)+.006*sin(PI*v)*c-.027*v*out-(under?.023*(.5+.5*c):0);return [x,y,z];
}
export function brimLine(reach,wide,droop){
  return new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>{const p=edge(.03+i/32*.94,1,0,reach,wide,droop);return new T.Vector3(p[0],p[1]-.014,p[2])})),28,.0068,5);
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
