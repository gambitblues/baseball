// Broadcast graphics drawn over the picture: count, pitch, names. Our own shapes and colours.
const F='"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';
function panel(c,x,y,w,h,r=12){
  c.save();c.shadowColor='#06122e66';c.shadowBlur=12;c.shadowOffsetY=4;
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#2b7fd0');g.addColorStop(.5,'#175aa6');g.addColorStop(1,'#0f4185');
  c.fillStyle='#e9f4ff';c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.restore();c.fillStyle=g;c.beginPath();c.roundRect(x+3,y+3,w-6,h-6,r-3);c.fill();
  c.fillStyle='#ffffff2e';c.beginPath();c.roundRect(x+5,y+5,w-10,h*.36,r-5);c.fill();
}
const text=(c,t,x,y,size,color='#fff',align='left',weight=800,max)=>{c.font=`${weight} ${size}px ${F}`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y,max)};
export function nameCard(c,x,y,{role,no,name,tone,rows}){
  panel(c,x,y,286,74);c.fillStyle=tone;c.beginPath();c.roundRect(x+10,y+10,40,28,7);c.fill();text(c,role,x+30,y+25,19,'#fff','center',900);
  c.fillStyle='#f7fbff';c.beginPath();c.roundRect(x+56,y+10,220,28,7);c.fill();text(c,name||'',x+68,y+25,21,'#0f2c58','left',900,150);if(no!==undefined&&no!==null&&no!=='')text(c,'#'+no,x+266,y+25,17,'#4a6a97','right');
  rows.forEach(([k,v],i)=>{const q=x+14+i*88;text(c,k,q,y+55,14,'#cfe4ff','left',700);text(c,v,q+78,y+55,18,'#fff','right',900)});
}
export function pitchTag(c,name,speed,k){
  c.save();c.globalAlpha=Math.min(1,k*6);panel(c,370,462,220,54,14);text(c,name,386,490,21,'#fff','left',900,106);text(c,speed,540,490,27,'#ffe15a','right',900);text(c,'km',574,492,15,'#dcebff','right');c.restore();
}
// The call. Gold, bevelled, in and out quickly.
export function call(c,word,k){
  if(k<=0||k>=1)return;const s=k<.16?1.5-.5*(k/.16):1,a=k<.1?k/.1:k>.82?(1-k)/.18:1;
  c.save();c.globalAlpha=a;c.translate(480,/홈런$/.test(word)?430:150);c.scale(s,s);c.font=`italic 900 78px ${F}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle='#4a2500';c.lineWidth=18;c.strokeText(word,0,0);c.strokeStyle='#fff6d8';c.lineWidth=9;c.strokeText(word,0,0);
  const g=c.createLinearGradient(0,-38,0,38);g.addColorStop(0,'#fff3a6');g.addColorStop(.48,'#ffc928');g.addColorStop(.52,'#f29a0b');g.addColorStop(1,'#ffd860');c.fillStyle=g;c.fillText(word,0,0);c.restore();
}

// Paper from the roof: every scrap has its own fall, sway and spin.
export function paper(c,t,tone='#ffd24d'){
  if(t<=0)return;let s=71;const r=()=>(s=s*16807%2147483647)/2147483647,ink=['#fff','#ffd65a','#f3b63a','#fff7d6',tone];c.save();
  for(let i=0;i<150;i++){
    const x0=r()*1000-20,late=r()*1.5,v=92+r()*120,w=5+r()*6,sway=8+r()*22,turn=2+r()*6,p=r()*6.3,z=.7+r()*.9,k=t-late;if(k<0){r();continue}
    const y=((k*v*z)%590)-25,a=p+k*turn;c.fillStyle=ink[Math.floor(r()*5)];c.save();c.translate(x0+Math.sin(k*1.8+p)*sway,y);c.rotate(a*.6);c.scale(1,Math.cos(a));c.fillRect(-w*z/2,-w*z*.33,w*z,w*z*.66);c.restore();
  }
  c.restore();
}
export function champion(c,name,k,tone='#173a7a'){
  if(k<=0||!name)return;const a=Math.min(1,k),s=k<1?1.35-.35*(1-(1-k)**3):1,word=name+' 우승';
  c.save();c.globalAlpha=a;c.translate(480,470);c.scale(s,s);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';let size=84;c.font=`900 ${size}px ${F}`;const w=c.measureText(word).width;if(w>820){size*=820/w;c.font=`900 ${size}px ${F}`}
  c.strokeStyle='#0a1426';c.lineWidth=22;c.strokeText(word,0,4);c.strokeStyle=tone;c.lineWidth=15;c.strokeText(word,0,0);c.strokeStyle='#fff';c.lineWidth=6;c.strokeText(word,0,0);
  const g=c.createLinearGradient(0,-size/2,0,size/2);g.addColorStop(0,'#fffbe0');g.addColorStop(.5,'#ffd84f');g.addColorStop(.52,'#f2a91e');g.addColorStop(1,'#ffe68a');c.fillStyle=g;c.fillText(word,0,0);c.restore();
}

// A bucket of water over the hero: drops leave one hand, meet over his head and fall.
export function splash(c,from,to,k){
  if(k<=0||k>=1)return;let s=53;const r=()=>(s=s*16807%2147483647)/2147483647;c.save();
  for(let i=0;i<70;i++){const late=r()*.28,a=Math.min(1,Math.max(0,(k-late)/.34)),b=Math.max(0,(k-late-.34)/.38),x=from.x+(to.x-from.x)*a+(r()-.5)*(26+120*b),y=from.y+(to.y-from.y)*a-95*Math.sin(Math.PI*a)*(.6+.4*r())+190*b*b+(r()-.5)*26,z=2+r()*5;if(k<late){r();continue}
    c.globalAlpha=.85*Math.max(0,1-b*1.05);c.fillStyle=['#e8f8ff','#a9dcff','#7cc4f5'][i%3];c.beginPath();c.ellipse(x,y,z*.7,z*(1+b*1.6),0,0,6.3);c.fill()}
  c.restore();
}
// Lower third for a person: what happened, who, and one line about them.
export function plate(c,k,small,name,line,tone='#173a7a'){
  if(k<=0)return;const e=1-(1-Math.min(1,k))**3;c.save();c.globalAlpha=e;c.translate(-60*(1-e),0);
  c.shadowColor='#04102a88';c.shadowBlur=18;c.shadowOffsetY=6;c.fillStyle='#0b1730f0';c.beginPath();c.roundRect(40,404,420,112,16);c.fill();c.shadowColor='transparent';
  c.fillStyle=tone;c.beginPath();c.roundRect(40,404,12,112,[16,0,0,16]);c.fill();
  text(c,small,76,428,19,'#ffd65a','left',800,370);text(c,name,76,462,37,'#fff','left',900,370);text(c,line||'',76,496,18,'#cfe0f7','left',700,370);c.restore();
}
