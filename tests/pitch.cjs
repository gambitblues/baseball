// 구종: 투수마다 서너 개, 비중의 합은 100, 평생 그대로, 중계는 그 안에서만, 카드와 중계의 속도가 같은지
const Found=require('../found.js'),fs=require('fs'),{boot}=require('./boot.cjs'),Y=require('../season.js');let bad=0;const no=(...a)=>{bad++;if(bad<15)console.log('✗',...a)};
const src=fs.readFileSync(__dirname+'/../parks/ReplayPhysics.js','utf8'),km={};src.match(/export const pitches=\{([^}]*)\}/)[1].replace(/(\w+):\[(\d+)/g,(_,k,v)=>km[k]=+v);
for(const k of new Set([...Object.keys(km),...Object.keys(Found.PITCH)]))if(!Found.PITCH[k]||km[k]-km.fourSeam!==Found.PITCH[k][1])no('카드와 중계의 속도 차이가 다름',k,km[k],Found.PITCH[k]);
const lab=fs.readFileSync(__dirname+'/../parks/ReplayDirector.js','utf8').match(/const labels=\{([^}]*)\}/)[1];for(const k in Found.PITCH)if(!lab.includes(`${k}:'${Found.PITCH[k][0]}'`))no('이름이 다름',k);
const cnt={},len={};let n=0,same=new Set();for(const q of [1,6,12]){const s=boot(q,q),P=Object.values(s.G.ps).filter(p=>'O' in p.x);for(const p of P){const a=Found.arsenal(p,2010),b=Found.pitches(p,2010);n++;len[a.length]=(len[a.length]||0)+1;if(a.length<3||a.length>4)no('개수',a.length);if(new Set(a.map(x=>x[0])).size!==a.length)no('겹침');if(a.reduce((t,x)=>t+x[1],0)!==100||a.some(x=>x[1]<1))no('비중',JSON.stringify(a));if(a[0][1]<40||a[0][1]>75||a.some((x,i)=>i&&x[1]>a[0][1]))no('직구 비중',JSON.stringify(a));for(const t of [['twoSeam','sinker'],['splitter','fork'],['slider','sweeper']])if(t.every(k=>a.some(x=>x[0]===k)))no('비슷한 공 둘',t);if(a.some(x=>x[0]==='sweeper'))no('2010년의 스위퍼');a.forEach(x=>cnt[x[0]]=(cnt[x[0]]||0)+1);same.add(JSON.stringify(a));
   const keep=JSON.stringify(a);p.pos=p.pos==='선발투수'?'불펜투수':'선발투수';p.r.k+=.5;p.age+=9;if(JSON.stringify(Found.arsenal(p,2019))!==keep)no('세월이 지나 바뀜');p.pos=p.pos==='선발투수'?'불펜투수':'선발투수';p.r.k-=.5;p.age-=9;
   const th={};for(let i=0;i<60;i++){const k=Found.thrown(p,2010,'x'+i,false);if(!a.some(x=>x[0]===k))no('없는 공을 던짐',k);th[k]=1}if(Found.thrown(p,2010,'a')!==Found.thrown(p,2010,'a'))no('같은 장면 다른 공');if(b.some(x=>x.v>Found.topVelo(p)))no('최고보다 빠름')}
 if(Found.arsenal(Object.values(s.G.ps).find(p=>!('O' in p.x))).length)no('타자의 구종')}
// 요즘 세대에는 스위퍼가 있다
{const s=boot(3,3);let k=0,m=0;for(const p of Object.values(s.G.ps).filter(p=>'O' in p.x)){delete p.pk;p.age=22;m++;if(Found.arsenal(p,2030).some(x=>x[0]==='sweeper'))k++}if(k/m<.05||k/m>.35)no('2030년의 스위퍼',k/m)}
// 삼진을 잡는 공은 변화구가 더 많다
{const s=boot(5,5);let a=0,b=0,m=0;for(const p of Object.values(s.G.ps).filter(p=>'O' in p.x))for(let i=0;i<12;i++){const f=k=>Found.PITCH[k][1]<-6;m++;a+=f(Found.thrown(p,2010,'q'+i,true));b+=f(Found.thrown(p,2010,'q'+i,false))}if(a<b*1.15)no('삼진 공',a/m,b/m);console.log('변화구 비율: 삼진',(a/m).toFixed(2),'그 밖',(b/m).toFixed(2))}
if((cnt.knuckle||0)/n>.02)no('너클이 흔함',cnt.knuckle);if(same.size<n*.5)no('조합이 단조로움',same.size,n);
console.log('투수',n,'개수',JSON.stringify(len),'구종',JSON.stringify(cnt),'구종 문제',bad);if(bad)process.exit(1);
