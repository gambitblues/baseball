// 기록이 서로 맞는지: 이닝과 평균자책, OPS, WHIP처럼 계산으로 나오는 값
const {PEOPLE}=require('../data.js');let bad=0;const no=(...a)=>{bad++;console.log(...a)};
for(const p of PEOPLE){const g=Object.fromEntries(p.st);const ip=+(g['이닝']||0),inn=Math.floor(ip)+(ip%1>.05?Math.round((ip%1)*10)/3:0);const era=+(g['평균자책']||g['2군 평균자책']||0);
 if(era){const er=Math.round(era*inn/9);if(Math.abs(er*9/inn-era)>.006)no(p.n,'평균자책',era,'이닝',ip)}
 if(g.WHIP){const r=Math.round(+g.WHIP*inn);if(Math.abs(r/inn-g.WHIP)>.006)no(p.n,'WHIP')}
 if(p.st.length!==6||p.yr.length!==3||!p.ym)no(p.n,'기록이 빠짐');
 for(const t of [...p.yr,p.ym])for(const a of t.match(/(?<![\d.])\.\d+/g)||[])if(a.length!==4)no(p.n,'타율 표기',t)}
console.log('기록 문제',bad);if(bad)process.exit(1);
