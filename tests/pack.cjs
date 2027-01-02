// 링크로 보여 줄 판을 만든다: 잔그림 800여 장을 묶음 파일로 바꿔 한 폴더에 모은다. node tests/pack.cjs 나갈폴더
// 게임 코드는 그대로다. pack.js가 사진 주소를 묶음 속 그림으로 바꿔 줄 뿐이다
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),out=process.argv[2];if(!out){console.log('나갈 폴더를 적어 주세요');process.exit(1)}
const walk=d=>fs.readdirSync(path.join(root,d)).flatMap(f=>fs.statSync(path.join(root,d,f)).isDirectory()?walk(d+'/'+f):/\.webp$/.test(f)?[d+'/'+f]:[]),cp=f=>{fs.mkdirSync(path.dirname(path.join(out,f)),{recursive:true});fs.copyFileSync(path.join(root,f),path.join(out,f))};fs.mkdirSync(path.join(out,'pack'),{recursive:true});
const G={face:[...walk('photos/wear'),...walk('photos/face')],joy:walk('photos/emotion/joy'),anger:walk('photos/emotion/anger'),hurt:walk('photos/emotion/hurt')},game=walk('photos/game'),L=[...new Set(game.map(f=>path.basename(f)[0]))].sort();for(let i=0;i<L.length;i+=4)G['game'+(i/4+1)]=game.filter(f=>L.slice(i,i+4).includes(path.basename(f)[0]));
for(const k in G)fs.writeFileSync(path.join(out,'pack',k+'.json'),'['+G[k].map(f=>JSON.stringify([f,fs.readFileSync(path.join(root,f)).toString('base64')])).join(',\n')+']');
fs.writeFileSync(path.join(out,'pack.js'),`// 묶음 속 사진을 꺼내 주소를 바꿔 준다(tests/pack.cjs가 만든 파일)
(() => {
  const url = {}, P = /^photos\\/(face|wear|emotion|game)\\//, fix = e => { for (const k of ['href', 'src']) { const v = e.getAttribute && e.getAttribute(k); if (v && url[v]) e.setAttribute(k, url[v]); } };
  const all = () => document.querySelectorAll('image[href^="photos/"],img[src^="photos/"]').forEach(fix);
  new MutationObserver(L => { for (const m of L) { if (m.type === 'attributes') fix(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) { fix(n); n.querySelectorAll('image,img').forEach(fix); } } }).observe(document, {childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'src']});
  const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'); Object.defineProperty(HTMLImageElement.prototype, 'src', {...d, set(v) { d.set.call(this, url[v] || v); }});
  const load = async k => { for (let i = 0; i < 3; i++) try { const a = await (await fetch('pack/' + k + '.json')).json(); for (const [f, b] of a) { const s = atob(b), u = new Uint8Array(s.length); for (let j = 0; j < s.length; j++) u[j] = s.charCodeAt(j); url[f] = URL.createObjectURL(new Blob([u], {type: 'image/webp'})); } all(); return; } catch (e) { await new Promise(r => setTimeout(r, 1500)); } };
  (async () => { for (const k of ${JSON.stringify(Object.keys(G).sort((a,b)=>(a==='face'?0:/game/.test(a)?1:2)-(b==='face'?0:/game/.test(b)?1:2)))}) await load(k); })();
})();
`);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('<title>','<meta name="robots" content="noindex,nofollow">\n<title>').replace('<script src="data.js">','<script src="pack.js"></script><script src="data.js">');fs.writeFileSync(path.join(out,'index.html'),html);
const js=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>f!=='pack.js');for(const f of [...js,'skin.css','app.css','stats.css','live.css','home.css','app.webmanifest','sw.js',...fs.readdirSync(path.join(root,'icons')).map(f=>'icons/'+f),'ball.webp','bolt.webp',...fs.readdirSync(path.join(root,'parks')).filter(f=>f!=='skies').map(f=>'parks/'+f),...(fs.existsSync(path.join(root,'parks/skies'))?fs.readdirSync(path.join(root,'parks/skies')).map(f=>'parks/skies/'+f):[]),...fs.readdirSync(path.join(root,'photos')).filter(f=>/\./.test(f)&&f[0]!=='.').map(f=>'photos/'+f),...fs.readdirSync(path.join(root,'photos/rooms')).map(f=>'photos/rooms/'+f)])cp(f);
console.log(JSON.stringify({js,pack:Object.keys(G).map(k=>[k,(fs.statSync(path.join(out,'pack',k+'.json')).size/1e6).toFixed(1)+'MB'])}));
fs.writeFileSync(path.join(out,'.nojekyll'),'');fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
// 홈 화면에 넣은 사람이 받아 둘 목록. 지문이 바뀐 파일만 다시 받는다(sw.js)
const all=(d='')=>fs.readdirSync(path.join(out,d)).filter(f=>f!=='.git').flatMap(f=>fs.statSync(path.join(out,d,f)).isDirectory()?all(d+f+'/'):[d+f]),hash=f=>require('crypto').createHash('sha1').update(fs.readFileSync(path.join(out,f))).digest('hex').slice(0,10);fs.writeFileSync(path.join(out,'files.json'),JSON.stringify(Object.fromEntries(all().filter(f=>!['sw.js','files.json','index.html','.nojekyll','robots.txt','NOTICE.md','README.md'].includes(f)).map(f=>[f,hash(f)]))));
