// 디자인 쪽에서 온 것을 합치기 전에: node tests/handoff.cjs origin/design [견줄 곳=origin/main]
// 디자인 파일만 바뀌었는지, 게임이 쓰는 class와 id가 남아 있는지 본다. 합치지는 않는다
const {execFileSync}=require('child_process'),path=require('path'),root=path.join(__dirname,'..'),git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:1e9}),ref=process.argv[2]||'HEAD',base=process.argv[3]||'origin/main';let bad=0;const no=(...a)=>{bad++;console.log('✗',...a)};
const OK=/^(skin\.css|art-pack\.js|photos\/|parks\/|play\/|ball\.webp|broadcast\.js|panels\.js|reactions\.js|tests\/(broadcast|reactions)\.cjs|bolt\.webp|fonts\/|docs\/(DESIGN|DESIGN_HANDOFF)\.md)/,from=git('merge-base',ref,base).trim(),files=git('diff','--name-status','--no-renames',from,ref).trim().split('\n').filter(Boolean).map(l=>l.split('\t'));
console.log('바뀐 파일',files.length);for(const [k,f] of files){if(!OK.test(f))no('디자인 파일이 아님. 규칙과 글은 main 것을 지킨다:',f);else if(k==='D'&&!/^photos\//.test(f))no('지운 파일:',f)}
const show=(r,f)=>{try{return git('show',`${r}:${f}`)}catch{return ''}},css=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/url\([^)]*\)/g,''),names=(s,re)=>new Set([...css(s).matchAll(re)].map(m=>m[1])),C=/\.([a-zA-Z][\w-]*)/g,I=/#([a-zA-Z][\w-]*)(?=[\s{.,:>\[])/g,V=/(--[\w-]+)\s*:/g,a=show(base,'skin.css'),b=show(ref,'skin.css');
if(!b)no('skin.css가 없음');else{for(const [n,re] of [['class',C],['id',I],['변수',V]]){const B=names(b,re),gone=[...names(a,re)].filter(x=>!B.has(x));if(gone.length)no(`skin.css에서 사라진 ${n}:`,gone.join(' '))}if((b.match(/\{/g)||[]).length!==(b.match(/\}/g)||[]).length)no('skin.css 괄호가 안 맞음');if(!/prefers-reduced-motion/.test(b))no('움직임 줄이기 설정이 사라짐')}
// main에서도 같은 파일이 바뀌었으면 하나씩 맞춘다
const mine=new Set(git('diff','--name-only',from,base).trim().split('\n'));const both=files.map(f=>f[1]).filter(f=>mine.has(f));if(both.length)console.log('양쪽에서 바뀐 파일(눈으로 맞출 것):',both.join(', '));
console.log('넘겨받기 문제',bad);if(bad)process.exit(1);
