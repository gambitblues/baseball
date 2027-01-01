const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const url='file://'+__dirname+'/../index.html';let bad=0;
const run=async(i,W,shots)=>{const c=await b.newContext({viewport:{width:W,height:W>800?800:844}});await c.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message,(e.stack||'').split('\n')[1])});await p.goto(url);
let rnd=i*7+3;const R=n=>(rnd=(rnd*1103515245+12345)&0x7fffffff,(rnd>>>12)%n);let k=0,last='';
for(;k<520;k++){const t=await p.innerText('#card');if(/undefined|null|NaN|\[object/.test(t)){bad++;console.log('BAD',(t.match(/[^]{0,80}(undefined|null|NaN|\[object)[^]{0,60}/)||[])[0])}
const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(over>0){bad++;console.log('넘침',W,over)}
const h=await p.evaluate(()=>(document.querySelector('#card h1,#card h2,#card .night,#card .say')?.innerText||'v').slice(0,12));
if(shots&&h!==last){await p.screenshot({path:`shots/p${W}-${k}.png`,fullPage:W<800&&/위/.test(h)});last=h}
if(/처음부터 다시 하기/.test(t))break;
const sp=await p.locator('.spot:enabled').count();if(sp&&R(3)===0)await p.locator('.spot:enabled').nth(R(sp)).click();
const bs=p.locator('#card .go:enabled');const texts=await bs.allInnerTexts();let j=R(texts.length);if(/겨울 끝내기/.test(texts[j])&&texts.length>1)j=0;await bs.nth(j).click()}
if(k>=520){bad++;console.log('끝나지 않음',i)}await c.close()};
await Promise.all([run(1,390,1),run(2,1100,1),run(3,720,0),...[...Array(7)].map((_,i)=>run(i+10,360,0))]);console.log('10판, 문제',bad);await b.close();if(bad)process.exit(1)})()
