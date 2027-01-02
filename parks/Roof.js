// Projected ceiling in the same 960 x 540 reference space as paintSky.
export function ceiling(c,id,deck){
 const palettes={
  tower:['#0c172b','#425779','#8acaff'],
  rail:['#131c2d','#475263','#f6bd78'],
  harbor:['#062334','#336979','#5ee9df'],
  peak:['#142642','#778aa5','#e6faff'],
  bridge:['#151941','#43497d','#9aafff']
 };
 const [dark,light,edge]=palettes[id];
 c.save();c.scale(1,deck/150);c.beginPath();c.rect(0,0,960,150);c.clip();
 const gradient=c.createLinearGradient(0,0,0,150);
 gradient.addColorStop(0,dark);gradient.addColorStop(.68,light);gradient.addColorStop(1,dark);
 c.fillStyle=gradient;c.fillRect(0,0,960,150);
 const stroke=(path,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(path))};
 function beam(path,w=7){
  stroke(path,'#020b19aa',w+3);stroke(path,light,w);stroke(path,edge,1.2);
 }
 function bar(x,y,u,v,w=7){beam('M'+x+' '+y+'L'+u+' '+v,w)}
 function ellipse(rx,ry,y,w){
  const p=new Path2D();p.ellipse(480,y,rx,ry,0,0,Math.PI*2);
  c.strokeStyle=dark;c.lineWidth=w+4;c.stroke(p);
  c.strokeStyle=edge;c.lineWidth=w*.4;c.stroke(p);
 }
 function lamp(x,y,size){
  const glow=c.createRadialGradient(x,y,0,x,y,size);
  glow.addColorStop(0,'#ffffffcf');glow.addColorStop(.22,edge+'6a');glow.addColorStop(1,edge+'00');
  c.fillStyle=glow;c.fillRect(x-size,y-size,size*2,size*2);
  c.fillStyle='#fffceb';c.fillRect(x-10,y-1.6,20,3.2);
 }
 if(id==='tower'){
  // Contiguous cladding, radial steel spokes, illuminated compression rings.
  for(let x=-1300;x<=2260;x+=112)bar(x,161,480,-56,4);
  for(let i=0;i<4;i++)ellipse(230+i*190,57+i*36,-28,7);
  for(let i=0;i<17;i++){const t=i*Math.PI/16;lamp(480+520*Math.cos(t),-25+129*Math.sin(t),42)}
 }else if(id==='rail'){
  // Parallel roof tracks and long, riveted railway arches.
  for(let x=-900;x<1900;x+=47)bar(x,-10,480+(x-480)*.37,160,2);
  for(let k=0;k<3;k++){
   const y=k*46+64;
   for(const dy of [0,17])beam('M-20 '+(y+dy)+'q500 -174 1000 0',5);
   for(let x=0;x<970;x+=43){
    const h=x=>y-87+87*((x-480)/500)**2;
    bar(x,h(x),x+21,h(x+21)+17,2);bar(x+21,h(x+21)+17,x+43,h(x+43),2);
   }
  }
  for(let x=0;x<960;x+=100)lamp(x+30,96+50*((x-480)/480)**2,46);
 }else if(id==='harbor'){
  // Diamond lattice and suspended twin light gantries.
  for(let x=-240;x<1160;x+=54)for(const s of [-1,1])bar(x,-5,x+155*s,150,3);
  for(const x of [184,776]){
   for(const d of [-94,94])bar(x+d,0,x+d,73,8);
   c.fillStyle=dark;c.fillRect(x-112,65,224,32);
   for(let dx=-90;dx<=90;dx+=30)for(let y=73;y<=89;y+=8)lamp(x+dx,y,25);
  }
  for(const y of [114,128])bar(0,y,960,y,6);
 }else if(id==='peak'){
  // Folded opaque panels with alternating light and dark faces.
  for(let i=-1;i<9;i++){
   const x=i*120,y=i%2?53:17;
   const shape='M'+x+' 150L'+(x+60)+' '+y+'L'+(x+120)+' 150Z';
   c.fillStyle=i%2?'#8eb9dc59':'#051f3f72';c.fill(new Path2D(shape));
   beam(shape,4);bar(x+60,y,x+60,-5,5);bar(x+60,y,x+60,150,2);
   bar(x+60,y,x-60,70-y,3);lamp(x+60,y+9,52);
  }
 }else{
  // Repeating double-wave span for the ocean dome.
  for(let x=0;x<960;x+=32)bar(x,0,x,150,1);
  for(let j=0;j<4;j++){
   const y=j*37+6;
   for(let k=0;k<2;k++)beam('M'+(480*k)+' '+y+'c160 116 320 -116 480 0',6);
  }
  for(let x=0;x<960;x+=60)lamp(x,90+31*Math.sin(x*Math.PI/240),46);
 }
 c.restore();
}
