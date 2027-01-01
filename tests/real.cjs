// 게임 속 리그가 진짜 리그처럼 움직이는지. 기준은 data/real.json(docs/DATA.md)
const Sim=require('../sim.js'),fs=require('fs');
const N=+process.argv[2]||16,mean=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))},L=p=>Math.log(p/(1-p));
const out={};const put=(k,v)=>(out[k]=out[k]||[]).push(v);const dev={bat:{K:[],BB:[],HR:[]},pit:{K:[],BB:[],HR:[]}};const nz={bat:{K:[],BB:[],HR:[]},pit:{K:[],BB:[],HR:[]}};
for(let i=0;i<N;i++){const G=require('./boot.cjs').boot(i*991+7,i%16).G;while(G.day<144)Sim.day(G);const ps=Object.values(G.ps),b=ps.filter(p=>p.t>=0&&!('O' in p.x)),q=ps.filter(p=>p.t>=0&&'O' in p.x),S=(a,k)=>a.reduce((s,p)=>s+(p.x[k]||0),0);
 const pa=S(b,'PA'),ab=S(b,'AB'),h=S(b,'H'),hr=S(b,'HR'),o=S(q,'O');const av={K:S(b,'K')/pa,BB:S(b,'BB')/pa,HR:hr/pa};
 put('K',av.K);put('BB',av.BB);put('HR',av.HR);put('avg',h/ab);put('BABIP',(h-hr)/(ab-S(b,'K')-hr));put('slg',(h+S(b,'D')+2*S(b,'T')+3*hr)/ab);put('ERA',S(q,'ER')*27/o);put('SB',S(b,'SB')/2304);put('SBp',S(b,'SB')/(S(b,'SB')+S(b,'CS')));
 put('D',S(b,'D')/(h-hr));put('T',S(b,'T')/(h-hr));put('SV',S(q,'SV')/1.6);put('HD',S(q,'HD')/1.6);
 const Q=b.filter(p=>p.x.PA>=446),st=q.filter(p=>p.x.GS>=15);put('규정타석',Q.length/1.6);put('타율1위',Math.max(...Q.map(p=>p.x.H/p.x.AB)));put('홈런1위',Math.max(...b.map(p=>p.x.HR)));put('타점1위',Math.max(...b.map(p=>p.x.RBI)));put('도루1위',Math.max(...b.map(p=>p.x.SB)));
 put('규정이닝',q.filter(p=>p.x.O>=432).length/1.6);put('최다이닝',Math.max(...q.map(p=>p.x.O))/3);put('이닝/선발',S(st,'O')/3/S(st,'GS'));put('다승',Math.max(...q.map(p=>p.x.W)));put('탈삼진1위',Math.max(...q.map(p=>p.x.K)));put('세이브1위',Math.max(...q.map(p=>p.x.SV)));put('홀드1위',Math.max(...q.map(p=>p.x.HD)));
 const w=G.teams.map(t=>t.w/(t.w+t.l)).sort((a,b)=>b-a);put('1위승률',w[0]);put('꼴찌승률',w.at(-1));put('주전나이',mean(b.filter(p=>p.x.PA>=350).map(p=>p.age)));
 for(const [k,a,mn] of [['bat',b,350],['pit',q,300]])for(const p of a){const n=k==='bat'?p.x.PA:p.x.O+p.x.H+p.x.BB;if(n<mn)continue;for(const m of ['K','BB','HR']){dev[k][m].push(L((p.x[m]+.5)/(n+1))-L(av[m]));nz[k][m].push(1/(n*av[m]*(1-av[m])))}}}
const R=fs.existsSync(__dirname+'/../data/real.json')?JSON.parse(fs.readFileSync(__dirname+'/../data/real.json')).check:{};let bad=0;
for(const k in out){const m=mean(out[k]),r=R[k],ok=!r||m>=r[0]&&m<=r[1];if(!ok)bad++;console.log(ok?' ':'✗',k.padEnd(8),m.toFixed(3),'±'+sd(out[k]).toFixed(3),r?`진짜 ${r[0]}~${r[1]}`:'')}
for(const k in dev)for(const m in dev[k]){const s=Math.sqrt(Math.max(0,sd(dev[k][m])**2-mean(nz[k][m]))),r=R[k+m],ok=!r||s>=r[0]&&s<=r[1];if(!ok)bad++;console.log(ok?' ':'✗',`실력 차이 ${k} ${m}`,s.toFixed(3),r?`진짜 ${r[0]}~${r[1]}`:'')}
console.log('진짜 리그와 다른 것',bad);if(bad)process.exit(1);
