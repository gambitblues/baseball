async function bake({arc,i,venue,team,club,mark}){
const emblem=new Image;emblem.src=mark;await emblem.decode()
const {dome,d,w}=venue,output={},base='#'+club[1],accent='#'+club[2]
const {sin,cos,PI,abs,hypot,sqrt,min,max,floor}=Math
let seed=1,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
let c,g,terrain
function init(x,y){c=document.createElement('canvas');c.width=x;c.height=y;g=c.getContext('2d');seed=781+i*903;g.lineJoin='round'}
const save=k=>output[k]=c.toDataURL('image/webp',.96).split(',')[1]
const rect=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)}
const line=(x,y,X,Y,t,n=1)=>{g.strokeStyle=t;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
const path=(s,f,t,n=1)=>{let p=new Path2D(s);if(f){g.fillStyle=f;g.fill(p)}if(t){g.lineWidth=n;g.strokeStyle=t;g.stroke(p)}return p}
const oval=(x,y,w,h,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fill()}
const grad=(y,h,...colors)=>{let t=g.createLinearGradient(0,y,0,y+h);colors.forEach((v,j)=>t.addColorStop(j/(colors.length-1),v));return t}
const ink=(txt,x,y,size,t)=>{g.textAlign='center';g.font='900 '+size+'px sans-serif';g.fillStyle=t;g.fillText(txt,x,y)}
function bloom(x,y,r,v){let t=g.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,v);t.addColorStop(1,'#fff0');rect(x-r,y-r,r*2,r*2,t)}
const night=dome||i===7,sea=[1,4,11,12,13,15].includes(i)
function sky(){
 rect(0,0,900,415,night?grad(0,220,'#172c57','#4c71a2','#eca185'):grad(0,205,'#419fe2','#88d1f3','#ffeccf'))
 bloom(213,66,157,'#fffcd978')
 for(let j=0;j<9;j++){
  let x=rnd()*990-40,y=12+rnd()*82,s=8+rnd()*17
  g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=night?.16:.68
  path('M-4 0Q-3.6 -.3 -2 -.32Q-1.6 -1.27 -.6 -.91C0 -2 1 -1.32 1.14 -.87Q2 -.98 2.4 -.32L4 0Z',grad(-1.4,1.45,'#fff','#eef8ff','#c8e6f4'));g.restore()
 }
 for(let n=0;n<2;n++){
  let s='M-20 224'
  for(let x=-20;x<940;x+=30){let y=155+22*n+17*cos(x/78+i)+12*sin(x/43+i*.74)+8*rnd();s+=' L'+x+' '+y}
  path(s+'V257H-20Z',n?'#639da7':'#91b4cb')
 }
 if(i===15){
  path('M-30 196Q153 163 256 120L337 96 399 61 421 61 447 54 470 63 490 63 568 110Q684 150 926 179V227H0Z',grad(55,136,'#7096b3','#5488a4','#4a887b'))
  path('M447 54L421 61 399 61 337 96 262 122 159 156 331 123 398 87 387 98Z M463 66L504 102 562 119 500 85Z','#bcd7d754')
  path('M0 162Q99 105 182 150T371 163Q444 132 580 162T745 151Q857 116 940 145V225H0Z',grad(129,65,'#79af6a','#32786a'))
 }
 if(sea){
  rect(0,182,900,110,grad(182,95,'#77cad5','#2b9ebb','#53c3b6'))
  for(let j=0;j<280;j++)rect(900*rnd(),183+78*rnd(),2+rnd()*21,1.3,'#cefaff70')
 }
 if(i===15){
  path('M0 179L70 179 107 198 163 204 174 216 201 219 213 230H0Z M900 157L850 163 811 180 752 185 715 200H900Z','#355663','#95e8e8',3)
  for(let j=0;j<60;j++)oval(rnd()*139,199+rnd()*28,5+rnd()*23,5+rnd()*10,['#2e4652','#4c6670','#253a47'][j%3])
  for(let x of [603,730,282]){
   let y=x===730?227:203
   path('M'+x+' '+y+'l-14 0 14 -26Z m4 0v-18l9 18Z','#fff7dc');rect(x-15,y+2,30,3,'#234561')
  }
  g.save();g.translate(112,196)
  path('M-12 0L-6 -51H6L12 0Z','#fff9e4','#405473',1.5);rect(-10,-26,20,10,'#ef653d');rect(-11,-52,22,4,'#2b5061')
  rect(-6,-64,12,12,'#fff9c3');path('M-10 -64L0 -72 10 -64Z','#db543e');bloom(0,-57,19,'#ffe07fbd');g.restore()
 }else{
  const rural=[5,6,8,9,10,14].includes(i)
  for(let j=0;j<2;j++){
   for(let x=-15;x<920;){
    let width=12+rnd()*36,y=sea?186:233,h=(rural?11:30)+rnd()*(rural?36:94),z=y-h
    if(rural)z-=22*sin(x/87+i)
    const face=night?'#3d5780':j?'#89b3ca':'#a9c9dc'
    rect(x,z,width,y-z,face);rect(x,z,width*.29,y-z,night?'#303f65':'#7097b6')
    rect(x,z,width,3,'#d9e7ed');rect(x+width*.55,z-5,width*.3,5,face)
    for(let Y=z+6;Y<y-3;Y+=7)for(let X=x+width*.34;X<x+width-3;X+=6)rect(X,Y,3.6,3,night&&rnd()<.4?'#fbe4a6':'#466d926a')
    x+=width+rnd()*14
   }
  }
  if(i===1||i===11){
   for(let x=-100;x<920;x+=213){
    path('M'+x+' 211q106 -104 213 0',null,i===1?'#d76448':'#eef3f5',6)
    for(let j=0;j<12;j++){const X=x+j*18;line(X,211,X,211-52*sin(PI*j/12),'#ecdfce',2)}
    rect(x,209,213,7,'#476881');rect(x,216,10,28,'#d5e2e3')
   }
  }
  if([3,5,9].includes(i)){
   for(let x of [115,292,643,811]){
    g.save();g.translate(x,213)
    rect(-51,-39,102,64,'#a43d26')
    for(let j=-44;j<50;j+=19)rect(j,-36,11,33,'#43665c')
    path('M-76 -53Q-46 -42 -12 -72L12 -72Q46 -42 76 -53L58 -34H-58Z','#254459','#374754',2)
    line(-62,-34,62,-34,'#f5ce8d',4);g.restore()
   }
  }
  if(i===7||i===0||i===10){const x=i===10?675:244;rect(x-5,57,10,145,'#e1e2eb');rect(x-2,22,4,60,'#b25242');oval(x,76,24,10,'#416b8d');rect(x-14,61,28,11,'#f4f4ea');bloom(x,21,12,'#ff9481')}
  if(i===13||i===4)for(let x of [217,691]){
   line(x,207,x,107,'#ee8a53',8);line(x,108,x+124,144,'#ee8a53',5);line(x+107,142,x+107,190,'#344862',2)
  }
  if(i===2){rect(0,170,900,18,'#f1f1ec');for(let j=0;j<900;j+=32)rect(j,174,24,8,'#304f72');rect(0,185,900,4,'#cf5245')}
 }
 // Silhouettes beyond the outfield stand.
 if(i===0||i===1){
  const x=i===1?662:402
  path('M'+(x-22)+' 201l12 -138 11 -40 10 42 14 136Z','#6390af')
  path('M'+(x-21)+' 201l11 -138 11 -40 -1 178Z','#b4d8eb')
  for(let j=0;j<17;j++)rect(x-9-j*.5,63+j*7,18+j,.9,'#ebf9ff')
 }
 if(i===2){
  for(let x=5;x<900;x+=114){rect(x,211,106,29,'#ebebe0');rect(x,218,106,5,'#1a6398');for(let j=0;j<5;j++)rect(x+5+j*20,215,13,9,'#295a78')}
  rect(0,240,900,6,'#334967')
 }
 if(i===4||i===11||i===12||i===13){
  rect(0,199,900,54,'#4894ac')
  for(let j=0;j<90;j++)rect(900*rnd(),202+rnd()*48,rnd()*28,1,'#9ee4de')
  if(i===11)for(let x of [176,584]){
   rect(x,114,9,125,'#e5e6de');for(let j=-4;j<=4;j++)line(x,119,x+j*42,217,'#d1f3f6',1.5)
  }
  if(false)path('M141 207Q177 175 242 194L286 209 309 190 327 190 316 203 316 213 285 212 249 204Q178 226 141 207','#21405a')
  if(i!==12)rect(0,216,900,7,'#535471')
 }
 if([6,8,10].includes(i)){
  for(let k=0;k<2;k++){
   const x=190+(i%3)*190+95*k,y=95+21*k
   path('M0 219L'+(x-141)+' '+(y+65)+'l92 -39 49 -26 48 23 94 55L900 218V252H0Z',k?'#537d80':'#648daa')
  }
  for(let x=0;x<900;x+=9){
   const h=rnd()*40;path('M'+x+' 234l8 -'+h+' 9 '+h+'Z','#315e61')
  }
 }
 if(i===5)for(let x=0;x<900;x+=21){rect(x,184,16,11,'#82939e');rect(x,195,21,36,'#6a7f8a');rect(x,195,21,2,'#b8b9ad')}
 if(i===9)for(let x=0;x<900;x+=85)path('M'+x+' 208l45 -22 46 22h-90Z','#163757','#a8b1ad',2)
 if(i===14)for(let j=0;j<320;j++)oval(900*rnd(),184+rnd()*46,4+rnd()*7,5+rnd()*8,j%2?'#fff7e6':'#d9eadc')
  if(i===3){
  rect(257,147,386,75,'#667985')
  for(let j=0;j<2;j++){
   const y=144-j*34
   rect(316+j*27,y-28,268-j*54,33,'#9a4532')
   for(let n=0;n<11-j*2;n++)rect(328+j*24+n*22,y-26,12,22,'#305665')
   g.save();g.translate(450,y-26);g.scale(1-.13*j,1)
   path('M-196 -16Q-149 -6 -80 -35H80Q149 -6 196 -16L155 3H-155Z','#233f56','#486578',4)
   rect(-155,2,310,5,'#e4ac6d');g.restore()
  }
 }
 if(i===12){
  path('M0 163Q116 125 264 163Q403 140 592 166Q773 113 900 158V231H0Z','#6296a3')
  rect(0,172,900,65,grad(172,65,'#74c9d2','#37889b'))
  g.save();g.translate(189,170)
  path('M-110 4C-112 -25 -73 -36 -37 -23Q32 1 65 -15Q60 -36 33 -48Q82 -50 82 -27Q94 -51 126 -49Q110 -37 92 -16Q65 25 -42 15L-82 13Z','#23506b')
  path('M-109 4Q-78 11 -48 0L-39 15L-90 11Z M-45 -10Q-23 10 6 7L-20 22Z','#d5eeee')
  oval(-84,-8,3,3,'#fff')
  for(let j=0;j<15;j++){const x=rnd()*270-123;oval(x,12+rnd()*13,rnd()*21,3,'#edfffa99')}
  for(let d of [-1,1])path('M-63 -29q'+(-14*d)+' -43 '+(-39*d)+' -21',null,'#e4fbff',3)
  g.restore()
 }
 if(i===13){
  for(let x of [340,576,795]){
   const y=x===795?85:141
   path('M'+x+' '+y+'l-5 64h10Z','#eceff1','#78a6b2',1)
   g.save();g.translate(x,y);g.rotate(.08*x)
   for(let n=0;n<3;n++){g.rotate(2*PI/3);path('M-2 0L-5 -18 0 -63 2 -9Z','#f8fcfd','#85a7ba',1)}
   oval(0,0,4,4,'#f6d8bc');g.restore()
  }
 }
 if(i===14)for(let x of [135,312,600,750]){
  for(let j=0;j<23;j++){
   const X=x+rnd()*94-47,Y=149+rnd()*60
   for(let n=0;n<5;n++)oval(X+cos(n*1.257)*5,Y+sin(n*1.257)*5,4,4,'#fff6ed')
   oval(X,Y,2,2,'#efbc5a')
  }
 }
 for(let j=0;j<125;j++){
  const x=rnd()*900,y=247+rnd()*22-(sea?0:rnd()*24),r=rnd()*19+9
  oval(x,y,r,r,grad(y-r,2*r,i===14&&j%3===0?'#fff8ea':'#72af71','#235765'))
 }
 if(dome){
  rect(0,0,900,400,'#1d34613b')
  // Distinct roof trusses and ribbon windows in each covered park.
  if(i===2){
   for(let x=0;x<930;x+=148){
    path('M'+x+' 186q74 -81 148 0',null,'#182e49',8)
    rect(x,186,142,22,'#cadce9');rect(x,203,142,5,'#dc4745')
    for(let k=0;k<8;k++)rect(x+8+k*17,188,12,10,'#31537c')
   }
  }
  if(i===4){
   for(let x of [137,593]){
    path('M'+x+' 222v-73l97 -19 62 12 -145 21v60Z','#de934f','#f1c17b',2)
    line(x+94,131,x+105,204,'#314860',2);rect(x+96,183,19,11,'#e87a4d')
   }
   for(let x=12;x<900;x+=49)rect(x,205,46,17,['#3c7f92','#be6751','#e5b15c'][x%3])
  }
  if(i===6){
   path('M0 193L128 143 196 163 307 104 394 163 549 121 602 147 692 99 900 193V251H0Z','#496e87')
   path('M222 149L307 104 349 134 305 123 281 141 284 129Z M609 143L692 99 772 136 698 119 681 140 677 119Z','#deebf2')
   for(let x=0;x<900;x+=11)path('M'+x+' 235l9 -'+(23+rnd()*52)+' 12 51Z','#22485a')
  }
  if(i===11){
   for(let x of [148,627]){
    path('M'+x+' 231v-88h18v88Z','#e7ebea')
    for(let k=-4;k<=4;k++)line(x+8,148,x+k*36,214,'#e9f8ff',2)
   }
   rect(0,211,900,6,'#f1eaec')
  }
  for(let x=0;x<=900;x+=90){rect(x-5,110,10,270,'#243b5b');rect(x-3,110,3,270,'#7297b1')}
  for(let j=0;j<3;j++)rect(0,231+39*j,900,7,'#263d5e')
  path('M0 0H900V190Q450 86 0 190Z',grad(0,195,'#233b5b','#435b7b','#223954'))
  for(let j=0;j<=4;j++)path('M0 '+(190-j*36)+'q450 -104 900 0',null,'#93b6d5',3)
  for(let x=0;x<950;x+=[56,0,84,0,104,0,68,0,0,0,0,96][i]){
   const y=138+52*((x-450)/450)**2
   line(x,y,x+(450-x)*({0:.47,2:.14,4:.68,6:.35,11:.06}[i]),0,'#172b43',9);line(x,y,x+(450-x)*({0:.47,2:.14,4:.68,6:.35,11:.06}[i]),0,'#8caec4',3)
   line(x,y,x+56,y-35,'#b0cbdd',2)
  }
  rect(0,270,900,180,grad(270,180,'#214f69','#123357'))
 }else rect(0,0,900,240,'#b6eaff0a')
}
function lamps(){
 for(const x of dome?[77,264,636,823]:[53,847]){
  const y=dome?150+30*((x-450)/450)**2:73
  if(!dome)for(const d of [-1,1]){
   line(x+5*d,y+20,x+14*d,270,'#46627c',5);line(x+6*d,y+20,x+15*d,270,'#ecf3ed',2)
   for(let n=0;n<9;n++)line(x+d*(6+n),y+25+n*19,x-d*(7+n),y+44+n*19,'#546d86',1.8)
  }
  g.save();g.translate(x,y)
  path('M-42 -13H42L23 25H-23Z','#283f5d','#819eac',3)
  for(let j=0;j<5;j++)for(let n=0;n<12-j;n++){
   const X=(n-(11-j)*.5)*6.5,Y=j*7-9;oval(X,Y,2.4,2.4,night?'#fff':'#d4e8ed')
  }
  if(night){bloom(0,2,88,'#c3f2ffbb');bloom(0,3,40,'#ffffffcf')}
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
  const u=(X-w/2)/(close?.6+Y/h:1),v=Y+(i%5-2)*X*.16
  const a=cos((u+(i%3-1)*Y*.22)/(16+i%5*2))
  const b=cos(v/(12+i%4*3))
  const mowing=[a,a*.7+b*.35,b,cos((u+Y*.52)/22)][i%4]
  const f=.645+.42*nl+spec+z*(soil?.18:.09)+(soil?.017*sin(X*.056+Y*.26):.052*Math.tanh(mowing*3.6))+.017*cos(X/13+sin(Y/17))+.019*sin(Y/89)
  for(let j=0;j<3;j++)pixels[o+j]=rgb[j]*f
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
 sky();lamps()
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
 if(night){rect(0,mid,900,1170-mid,'#1329551f');for(let x of [55,845])bloom(x,370,282,'#d6eaff34')}
}
grounds(false);save('game')
if(!dome){
 rect(0,0,900,1170,'#1b335852');bloom(53,73,70,'#e0f8ffcd');bloom(847,73,70,'#e0f8ffcd');save('rain')
}
grounds(true);save('clear')
return output
}
