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
  c.save();c.globalAlpha=a;c.translate(480,word==='홈런'?430:150);c.scale(s,s);c.font=`italic 900 78px ${F}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle='#4a2500';c.lineWidth=18;c.strokeText(word,0,0);c.strokeStyle='#fff6d8';c.lineWidth=9;c.strokeText(word,0,0);
  const g=c.createLinearGradient(0,-38,0,38);g.addColorStop(0,'#fff3a6');g.addColorStop(.48,'#ffc928');g.addColorStop(.52,'#f29a0b');g.addColorStop(1,'#ffd860');c.fillStyle=g;c.fillText(word,0,0);c.restore();
}
