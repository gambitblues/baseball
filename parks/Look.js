import * as T from 'three';
// The finish of the players: soft studio light, a warm edge, cloth and lacquer that read apart,
// and a background that falls out of focus in close shots. The field keeps its own light.
export function studioLight(renderer){
  const scene=new T.Scene(),geo=new T.SphereGeometry(10,32,16),n=geo.attributes.position,col=[];
  const sky=new T.Color('#dcecff'),mid=new T.Color('#fff3e2'),low=new T.Color('#c79a78'),c=new T.Color();
  for(let i=0;i<n.count;i++){const y=n.getY(i)/10;c.copy(mid).lerp(y>0?sky:low,Math.min(1,Math.abs(y)*1.25));col.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  // Two soft boxes give helmets and eyes their highlight.
  const box=(x,y,z,w,h,v)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(v,v*.96,v*.88),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);scene.add(m)};
  box(-4,6,5,4,3,9);box(6,3,-3,2,5,7);box(-5,3,-5,3,4,8);box(3,5,6,2,2,4);
  const gen=new T.PMREMGenerator(renderer),env=gen.fromScene(scene,.035);gen.dispose();
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  return env;
}
const RIM=`
  float edge=1.-saturate(dot(normalize(normal),normalize(vViewPosition)));
  outgoingLight+=diffuseColor.rgb*vec3(1.,.9,.76)*(pow(edge,2.6)*uRim+uFill);
  outgoingLight+=vec3(1.,.59,.22)*pow(edge,3.)*uRim*(.12+.85*smoothstep(-.3,.75,normal.y-normal.x*.6));
  #include <opaque_fragment>`;
export function finish(root,env){
  root.traverse(o=>{
    const m=o.material;if(!m?.isMeshStandardMaterial||m.userData.done)return;m.userData.done=true;
    const shiny=m.roughness<.4,metal=m.metalness>.3;
    m.envMap=env;m.envMapIntensity=metal?1:shiny?.36:.19;
    if(shiny&&!metal)m.roughness=Math.max(.29,m.roughness);
    // The club artwork has peachier skin than the old face texture.
    if(m.userData.skin)m.color.multiply(new T.Color('#fff0e2'));
    const rim=m.userData.skin?.7:.56,fill=m.userData.skin?.085:.026;
    m.onBeforeCompile=s=>{
      s.uniforms.uRim={value:rim};s.uniforms.uFill={value:fill};
      s.fragmentShader='uniform float uRim;uniform float uFill;\n'+s.fragmentShader.replace('#include <opaque_fragment>',RIM);
    };
    m.customProgramCacheKey=()=>'player-finish';
  });
}
// Close shots: the park goes soft behind the player. Shrinking and enlarging works in every browser.
const small=()=>{const c=document.createElement('canvas');c.width=160;c.height=90;return c};
let soft,keep,mid;
export function softBackground(out,source,horizon){
  soft??=small();keep??=Object.assign(document.createElement('canvas'),{width:960,height:540});
  const s=soft.getContext('2d'),k=keep.getContext('2d');
  // Two low-pass steps suppress shimmer in the moving crowd. Players and the
  // ball are drawn separately at full resolution by ReplayDirector.closeUp.
  mid??=Object.assign(document.createElement('canvas'),{width:320,height:180});
  const m=mid.getContext('2d');
  m.clearRect(0,0,320,180);m.imageSmoothingQuality='high';m.drawImage(source,0,0,320,180);
  s.clearRect(0,0,160,90);s.imageSmoothingQuality='high';s.drawImage(mid,0,0,160,90);
  out.drawImage(source,0,0,960,540);
  k.globalCompositeOperation='source-over';k.clearRect(0,0,960,540);k.imageSmoothingQuality='high';k.drawImage(soft,0,0,960,540);
  // Sharp again on the ground near the feet.
  const y=Math.max(.15,Math.min(.95,horizon)),g=k.createLinearGradient(0,540*y,0,540*Math.min(1,y+.3));
  g.addColorStop(0,'#000');g.addColorStop(.35,'#000c');g.addColorStop(.75,'#0003');g.addColorStop(1,'#0000');k.globalCompositeOperation='destination-in';k.fillStyle=g;k.fillRect(0,0,960,540);
  out.drawImage(keep,0,0);
}
export function grade(c){
  const g=c.createRadialGradient(480,250,250,480,270,620);g.addColorStop(0,'#0a143000');g.addColorStop(1,'#0a14305c');
  c.save();c.globalCompositeOperation='soft-light';c.fillStyle='#ffd69b30';c.fillRect(0,0,960,540);c.restore();c.fillStyle=g;c.fillRect(0,0,960,540);
}
