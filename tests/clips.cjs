// 경기 장면: 파일이 다 있는지, 글과 장면이 같은 일인지, 공격·수비 편이 맞는지, 휴대폰으로 받을 만한 크기인지
const fs=require('fs'),R=require('../rules.js');let bad=0;const no=(...a)=>{bad++;console.log(...a)};
const SAY={k:/삼진|완투|퀄리티|삼자범퇴|한 점도 못|첫 승/,hr:/홈런/,out:/아웃|타구를 두 개나 잡/,err:/송구/,steal:/저지|도루하다 잡/,safe:/도루를 세 개/},used=new Set();
for(const p of R.D.PEOPLE)for(const d of ['L','M','gone','no'])for(const w of [0,1,2]){if(d==='M'&&w===0||d==='no'&&w!==0)continue;const s={deal:{[p.id]:d},w:{[p.id]:w}},c=R.nightClip(s,p.id),t=R.nightText(s,p.id);if(!t)no(p.n,d,w,'글 없음');if(!c){if(/홈런!|저지!/.test(t))no('장면이 빠짐:',t);continue}used.add(c);
 const [k,side]=c.split('-');if(!SAY[k].test(t))no('글과 장면이 다름',c,t);const pitcher=p.pos!=='외야수'&&d!=='M'||['jh','mg'].includes(p.id),us=R.ours(d),field=p.id==='so'||p.id==='mj'&&d==='M'||k==='hr'&&0?!us:us;if(k!=='hr'&&side!==(field?'h':'a'))no('편이 바뀜',c,t)}
let sum=0;for(const c of used)for(const e of ['mp4','webm','webp']){const f=`${__dirname}/../play/${c}.${e}`;if(!fs.existsSync(f))no('파일 없음',c+'.'+e);else{const z=fs.statSync(f).size;sum+=z;if(z>700e3)no('너무 큼',c+'.'+e,z)}}
for(const f of ['park-clear','park-game','park-rain','ball','bolt'])if(!fs.existsSync(`${__dirname}/../${f}.webp`))no('그림 없음',f);
console.log('장면',used.size,'개,',(sum/1e6).toFixed(1)+'MB, 문제',bad);if(bad)process.exit(1);
