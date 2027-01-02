async function bake({arc,i,venue,team,club,mark,landscape}){
const panorama=new Image
if(!venue.dome){panorama.src=landscape;await panorama.decode()}
const emblem=new Image;emblem.src=mark;await emblem.decode()
const {dome,d,w}=venue,output={},base='#'+club[1],accent='#'+club[2]
const {sin,cos,PI,abs,hypot,sqrt,min,max,floor}=Math
let seed=1,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
let c,g,terrain
function init(x,y){c=document.createElement('canvas');c.width=x;c.height=y;g=c.getContext('2d');seed=781+i*903;g.lineJoin='round'}
const save=k=>output[k]=c.toDataURL('image/png').split(',')[1]
const rect=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)}
const line=(x,y,X,Y,t,n=1)=>{g.strokeStyle=t;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
const path=(s,f,t,n=1)=>{let p=new Path2D(s);if(f){g.fillStyle=f;g.fill(p)}if(t){g.lineWidth=n;g.strokeStyle=t;g.stroke(p)}return p}
const oval=(x,y,w,h,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()}
const grad=(y,h,...colors)=>{let t=g.createLinearGradient(0,y,0,y+h);colors.forEach((v,j)=>t.addColorStop(j/(colors.length-1),v));return t}
const ink=(txt,x,y,size,t)=>{g.textAlign='center';g.font='900 '+size+'px sans-serif';g.fillStyle=t;g.fillText(txt,x,y)}
function bloom(x,y,r,v){let t=g.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,v);t.addColorStop(1,'#fff0');rect(x-r,y-r,r*2,r*2,t)}
const night=venue.look==='science',sunset=['hanok','islands'].includes(venue.look)
// Continuous indoor shell behind the roof truss. No exterior pixels in either overview.
function upperDeck(clear){
 rect(0,0,900,360,grad(94,240,'#0a162b','#374f69','#142b46'))
 const arc=(y,b)=>'M0 '+y+'q450 '+(2*b)+' 900 0'
 const rail=(y,b,color,width)=>path(arc(y,b),null,color,width)
 // Steel lattice and illuminated maintenance gallery following the roof line.
 for(let x=0;x<900;x+=30){
  const rim=x=>104+38*((x-450)/450)**2
  line(x,rim(x),x+15,rim(x+15)+22,'#758fa7',2)
  line(x+15,rim(x+15)+22,x+30,rim(x+30),'#b6cadd',2)
 }
 for(const y of [141,163]){
  rail(y,-38,'#0c192c',8);rail(y,-38,'#819ab4',2)
 }
 for(let x=0;x<900;x+=18){
  const y=144+31*((x-450)/450)**2
  rect(x,y,14,8,'#0c2036');rect(x,y,14,2,'#bceaff')
 }
 const top=181,bend=15
 g.save()
 g.clip(new Path2D(arc(top,bend)+'V340H0Z'))
 rect(0,top,900,164,'#295277')
 if(!clear)g.drawImage(fans[0],0,top-12,900,176)
 else for(let j=0;j<19;j++)rail(top+j*7,bend+j*.9,'#81a8c3',2)
 for(let x=0;x<900;x+=108){
  const X=x+(450-x)*.07
  line(x,top,X,320,'#233850',15)
  line(x,top,X,320,'#a7b5c7',8)
  for(let y=top;y<320;y+=5){
   const xx=x+(X-x)*(y-top)/139
   line(xx-4,y,xx+4,y,'#42536a',2)
  }
 }
 rect(0,top,900,142,grad(top,142,'#06162df5','#10244182','#132d4930','#06162d77'))
 rail(233,22,'#081c34',17);rail(232,22,base,10);rail(228,22,accent,2)
 for(let x=0;x<900;x+=45)rect(x,253-22*((x-450)/450)**2,34,2,'#cff6ff')
 g.restore()
 rail(top,bend,'#111e2d',8);rail(top,bend,'#8daabd',2)
 rail(290,29.5,'#102338',32)
}
function sky(clear){
 // Keep the original projection. Hide excess sky above the bowl.
 if(dome){
  upperDeck(clear)
  g.save();g.scale(1,.74)
  rect(0,0,900,400,'#1d34610d')
  path('M0 0H900V190Q450 86 0 190Z',grad(0,195,'#233b5b','#435b7b','#223954'))
  for(let j=0;j<=4;j++)path('M0 '+(190-j*36)+'q450 -104 900 0',null,'#93b6d5',3)
  for(let x=0;x<950;x+=[56,0,84,0,104,0,68,0,0,0,0,96][i]){
   const y=138+52*((x-450)/450)**2
   line(x,y,x+(450-x)*({0:.47,2:.14,4:.68,6:.35,11:.06}[i]),0,'#172b43',9);line(x,y,x+(450-x)*({0:.47,2:.14,4:.68,6:.35,11:.06}[i]),0,'#8caec4',3)
   line(x,y,x+56,y-35,'#b0cbdd',2)
  }
  g.restore()
 }else{
  const height=900*panorama.height/panorama.width
  g.drawImage(panorama,0,269-height,900,height)
  rect(0,0,900,240,'#b6eaff0a')
 }
}
function lamps(){
 for(const x of dome?[77,264,636,823]:night?[23,877]:sunset?[33,867]:[53,847]){
  const y=dome?101+26*((x-450)/450)**2:73
  if(!dome)for(const d of [-1,1]){
   line(x+5*d,y+20,x+14*d,270,'#46627c',5);line(x+6*d,y+20,x+15*d,270,'#ecf3ed',2)
   for(let n=0;n<9;n++)line(x+d*(6+n),y+25+n*19,x-d*(7+n),y+44+n*19,'#546d86',1.8)
  }
  g.save();g.translate(x,y)
  path('M-42 -13H42L23 25H-23Z','#283f5d','#819eac',3)
  for(let j=0;j<5;j++)for(let n=0;n<12-j;n++){
   const X=(n-(11-j)*.5)*6.5,Y=j*7-9;oval(X,Y,2.4,2.4,night?'#fff':'#d4e8ed')
  }
  if(night||dome||sunset){bloom(0,2,88,'#c3f2ffbb');bloom(0,3,40,'#ffffffcf')}
  g.restore()
 }
}
// Isotropic GGX on a seeded height field, baked at artwork resolution.
function surface(x,y,w,h,close=false){
 const img=g.createImageData(w,h), pixels=img.data
 const rough=[.69,.8,.63,.85][i%4]
 const noise=new Float32Array((w+1)*(h+1))
 for(let p=0;p<noise.length;p++)noise[p]=rnd()-.5
 const albedo=[[94,148,69],[106,151,68],[87,151,77],[109,150,63],[66,145,99],[100,152,76],[78,143,87],[88,154,97],[122,153,68],[111,149,68],[107,151,71],[73,146,95],[70,148,89],[99,157,81],[124,153,73],[94,154,77]][i]
 const clay=[[164,80,49],[177,84,54],[149,79,50],[174,92,54],[163,76,45],[174,100,61],[139,78,54],[173,93,60],[169,68,43],[143,78,55],[176,71,40],[164,85,55],[149,73,45],[177,94,58],[151,84,57],[170,79,47]][i]
 const layers=[]
 for(let soil=0;soil<2;soil++){
 const rgb=soil?clay:albedo,alpha=(soil?.86:rough)**4
 for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){
  const k=X+Y*(w+1),o=(X+Y*w)*4,z=noise[k],r=soil?.56:.28
  const dx=r*(z-noise[k+1]),dy=r*(z-noise[k+w+1]),nz=1/sqrt(1+dx*dx+dy*dy)
  const nl=max(0,(-.44*dx+.46*dy+.77)*nz),nh=max(0,(-.233*dx+.244*dy+.94)*nz)
  const G=t=>2*t/(t+sqrt(alpha+(1-alpha)*t*t))
  const spec=.04*alpha*G(nz)*G(nl)/(4*nz*(1+(alpha-1)*nh*nh)**2)
  const u=(X-w/2)/(.65+.53*Y/h),v=Y+(i%5-2)*X*.16
  const a=cos((u+(i%3-1)*Y*.22)/(16+i%5*2))
  const b=cos(v/(12+i%4*3))
  const mowing=[a,a*.7+b*.35,b,cos((u+Y*.52)/22)][i%4]
  // Broad wear patches, fine aggregate and cut direction have different scales.
  const patch=.019*sin(X*.089+sin(Y*.12)*2)*cos(Y*.165)+.013*sin(Y*.55+X*.19)
  const f=.664+.42*nl+spec+z*(soil?.14:.115)+patch+(soil?.019*sin(X*.056+Y*.26):.084*Math.tanh(mowing*3.6))+.025*cos(X/13+sin(Y/17))+.019*sin(Y/89)
  for(let j=0;j<3;j++)pixels[o+j]=(rgb[j]+(soil?[6,-2,3]:[11,0,2])[j])*f
  pixels[o+3]=255
 }
 const tile=document.createElement('canvas');tile.width=w;tile.height=h;tile.getContext('2d').putImageData(img,0,0)
 layers.push(g.createPattern(tile,'repeat'))
 }
 return layers
}
function board(y){
 const x=450
 rect(397,y-14,106,97,'#102543')
 rect(351,y-48,198,96,'#102234')
 rect(354,y-45,192,89,'#45627a');rect(358,y-41,184,81,base)
 path('M358 '+(y+9)+'l184 -45v18l-184 46Z',accent)
 for(let j=-39;j<40;j+=3)rect(358,y+j,184,1,'#010f2455')
 rect(355,y-44,190,2,'#a2f5ff')
 g.save();g.shadowBlur=14;g.shadowColor='#81e6ff';g.drawImage(emblem,410,y-40,80,80);g.restore()
 for(let d of [-1,1]){
  for(let j=0;j<4;j++)rect(433+d*63,y-12+j*7,33,2,j%2?'#8cd7e6':'#5786a2')
  bloom(450+d*90,y-41,night?48:18,'#82efffa8')
 }
}
function grounds(clear){
 init(900,1170)
 if(!terrain)terrain=surface(0,0,900,1050)
 const [grass,dirt]=terrain
 sky(clear);lamps()
 const mid=dome?465:349,top=dome?322:238
 const wall=[]
 for(let x=0;x<=900;x+=5){
  let u=x/450-1,p=2*u+2,a=min(3,floor(p)),f=p-a
  const offset=k=>[99,116,122,116,99][k]-d[k]
  wall.push(mid+56*u*u+4.7*((1-f)*offset(a)+f*offset(a+1))+(i%5-2)*4*sin(PI*f))
 }
 const edge=(delta)=>'M'+wall.map((p,j)=>j*5+' '+(p+delta)).join('L')
 const under=(s,color)=>path(s+'V1170H0Z',color)
 const curve='M0 '+top+' Q450 '+(top+63)+' 900 '+top
 under(curve,'#2d557c')
 g.save();g.clip(new Path2D(curve+'V680H0Z'))
 if(!clear)g.drawImage(fans[0],0,top-4,900,dome?192:181)
 else for(let y=top;y<mid+86;y+=8)rect(0,y,900,2,'#82b7da')
 for(let X=38;X<900;X+=118){
  line(X,top,X+(450-X)*.1,mid+90,'#284765',15)
  line(X,top,X+(450-X)*.1,mid+90,'#c5cbd3',9)
 }
 if(dome)path('M0 370Q450 437 900 370',null,'#304768',11)
 g.restore()
 path(curve,null,'#173954',11);path(curve,null,'#64c2e9',3)
 if(dome){
   path('M0 291Q450 350 900 291',null,base,27)
   for(let x of [140,746])ink(club[0].toUpperCase()+'   •   BASEBALL',x,313,13,'#e9f5ff')
  }
 board(dome?369:244)
 const fence=w*7
 under(edge(-fence),base)
 path(edge(-fence),null,'#ffce5b',3)
 for(let j=0;j<180;j+=8){
  const x=j*5,y=wall[j];line(x,y-fence+2,x,y,'#ffffff30',1)
  if(j%24===8)ink((j===80?d[2]+' M':club[0].toUpperCase()),x+22,y-5,min(fence*.45,12),'#fff9e4')
 }
 under(edge(0),'#88492f');under(edge(10),grass)
 for(const x of [7,893])rect(x-2,top-38,4,wall[x<450?1:179]-top+39,'#ffcf4b')
 const Y=dome?836:799,dy=dome?232:300,dx=dome?220:246
 const sx=(x,y)=>[450+x*dx*(1+.12*y),Y-dy+y*dy]
 const H=sx(0,1),B=sx(1,.49),C=sx(0,0),D=sx(-1,.49)
 const diamond=[H,B,C,D]
 const route=(p)=>'M'+p.map(k=>k.join(' ')).join('L')+'Z'
 const [left,right]=[arc[0],arc[arc.length-1]];
 path(route([...arc,[right[0]+5,right[1]+9],[B[0]+5,B[1]+9],H,[D[0]-5,D[1]+9],[left[0]-5,left[1]+9]]),dirt)
 const inside=[[450,Y-18],[B[0]-36,B[1]],[450,C[1]+35],[D[0]+36,D[1]]]
 path(route(inside),grass)
 for(const p of diamond)oval(...p,p===H?78:19,p===H?58:12,dirt)
 const mound=Y-dy*.615
 oval(450,mound,44,26,'#68322144');oval(450,mound-2,42,24,dirt);oval(450,mound-3,39,22,'#ffa95d40')
 rect(440,mound-5,20,4,'white')
 for(const p of [D,B]){
  const x=p[0]<450?0:900
  line(450,Y,p[0],p[1],dirt,18); const t=(x-450)/(p[0]-450);line(450+(x<450?-1:1)*53,Y+(p[1]-Y)*53/abs(p[0]-450),x,Y+(p[1]-Y)*t,'#fffbf0',2.2)
 }
 for(const [x,y] of [B,C,D]){oval(x+2,y+2,12,4,'#43271e88');path('M'+x+' '+(y-5)+'l11 5 -11 5 -11 -5Z','#fffffa')}
 path('M440 '+(Y-5)+'h20v7l-10 5 -10 -5Z','white')
 path('M402 '+(Y-16)+'h33v36h-33ZM465 '+(Y-16)+'h33v36h-33ZM432 '+(Y+21)+'v21h36v-21',null,'#fffdf2',2)
 // Occlusion under the fence and a soft falloff from the roof rim.
 g.save()
 g.clip(new Path2D(edge(0)+'V1170H0Z'))
 path(edge(0),null,'#15182638',12)
 path(edge(0),null,'#15182622',26)
 if(dome)rect(0,mid-10,900,144,grad(mid,126,'#13264652','#13264600'))
 else if(!night){
  g.translate(22,8)
  g.shadowColor='#101f3366';g.shadowBlur=14
  path('M340 304L560 304 590 411 369 411Z','#17253d29')
 }
 g.restore()
 // Near bowl and rails.
 const bowl='M-10 653 C128 872 241 983 450 983S772 872 910 653'
 under(bowl,'#9f5439')
 path(bowl,null,'#204266',5)
 g.save();g.translate(0,18)
 under(bowl,'#21486c')
 g.clip(new Path2D(bowl+'V1170H0Z'))
 if(!clear){
  g.drawImage(fans[1],0,705,900,234)
  g.drawImage(fans[2],0,916,900,249)
 }else for(let Y=680;Y<1170;Y+=27)rect(0,Y,900,8,'#456d94')
 for(const x of [125,326,574,775])line(x,1170,450,340,'#91a6b4',22)
 g.restore()
 for(let h=12;h<60;h+=13){g.save();g.translate(0,h);path(bowl,null,h===25?'#91acba':'#1e4567',14);g.restore()}
 for(const x of [1,-1]){
  g.save();g.translate(450,0);g.scale(x,1)
  path('M268 923L411 765 450 797 303 952Z','#172f4d','#6582a4',4)
  path('M269 904L411 755 452 773 299 941Z',base,'#aecce1',3)
  g.translate(356,857);g.rotate(-.82);g.scale(x,1);ink(club[0].toUpperCase(),0,0,16,'#fff')
  g.restore()
 }
 if(!clear){

  for(let j=-6;j<=6;j++){
   let x=450+j*48,y=983-110*(j/6)**2;line(x,y-36,x,y+14,'#1f31469c',2)
  }
  path('M162 837Q450 1056 738 837',null,'#1f314670',1.5)
 }
 const light=g.createLinearGradient(0,mid,900,1000)
 const tones=night?['#0f215433','#8affff08','#17285555']:sunset?['#ffb04745','#ff95621c','#4226544d']:dome?['#6493cb18','#ffffff05','#10275237']:['#ffebae22','#fffbde04','#16305a26']
 tones.forEach((color,j)=>light.addColorStop(j/2,color))
 rect(0,top,900,1170-top,light)
 if(night||dome||sunset){for(let x of [55,845])bloom(x,370,282,'#d6eaff34')}
}
grounds(false);save('game')
if(!dome){
 rect(0,0,900,1170,'#1b335852');bloom(53,73,70,'#e0f8ffcd');bloom(847,73,70,'#e0f8ffcd');save('rain')
}
grounds(true);save('clear')
if(dome)return output
init(1000,563);g.scale(10/9,1.12);sky();lamps()
g.drawImage(fans[0],0,232,900,95)
save("turf")
return output
}
