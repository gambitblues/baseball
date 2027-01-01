// 열여섯 팀 어느 곳을 맡아도 기자 질문이 깨지지 않는지
const {boot}=require('./boot.cjs'),Y=require('../season.js'),M=require('../media.js'),T=require('../trade.js');let n=0,bad=0;
for(let t=0;t<16;t++){const s=boot(t+3,t);for(let m=0;m<6;m++){try{s.step='office';M.ask(s);Y.begin(s);while(s.se.on)Y.step(s);s.step='month';const q=M.ask(s);if(q)n++;if(s.se.card)Y.decide(s,s.se.card.k==='draft'?'all':s.se.card.o.at(-1)[0]);if(s.rf)T.fillin(s,null)}catch(e){bad++;console.log('✗',s.G.names[0],e.message)}}}
console.log('기자 질문',n,'문제',bad)
if(bad)process.exit(1)
