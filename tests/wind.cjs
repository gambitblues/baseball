// 바람이 센 구장: 평균은 그대로, 날마다 흔들리고, 외야 쪽 바람에 홈런이 더 나오는지
const S=require('../sim.js'),L=require('../league.js'),R=require('../rules.js'),{boot}=require('./boot.cjs');let bad=0;const no=(...a)=>{bad++;console.log('✗',...a)},mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const windy=Object.keys(L.T).filter(k=>L.T[k].wind);if(windy.join()!=='제주')no('바람 구장',windy);
const G=boot(3,1).G,h=G.names.findIndex(n=>L.city(n)==='제주'),r=R.rng(77),g=[],out=[],inn=[],calm=[];G.cal=1;
for(let i=0;i<700;i++){const a=(h+1+i%15)%16,hr=t=>Object.values(G.ps).filter(p=>p.t===t&&!('O' in p.x)).reduce((s,p)=>s+p.x.HR,0),b=hr(h)+hr(a),q=S.game(G,h,a,r),n=hr(h)+hr(a)-b;g.push(q.gust);(q.gust>1.1?out:q.gust<.9?inn:calm).push(n);if(S.game(G,a,h,r).gust)no('바람 없는 구장에 바람')}
const sd=Math.sqrt(mean(g.map(x=>(x-mean(g))**2)));if(Math.abs(mean(g)-1)>.03)no('평균',mean(g));if(sd<.13||sd>.21)no('흔들림',sd);if(Math.min(...g)<.69||Math.max(...g)>1.31)no('범위');if(!(mean(out)>mean(calm)&&mean(calm)>mean(inn)))no('바람과 홈런',mean(out),mean(calm),mean(inn));
console.log('외야 쪽 바람',mean(out).toFixed(2),'잔잔한 날',mean(calm).toFixed(2),'맞바람',mean(inn).toFixed(2),'(경기당 홈런) 바람 문제',bad);if(bad)process.exit(1);
