// 그림 꾸러미: 적어 둔 파일이 다 있는지, 크기가 맞는지, 팀을 옮겨도 얼굴이 같은지
const fs=require('fs'),path=require('path'),root=process.argv[2]||path.join(__dirname,'..'),ART=require(path.join(root,'art-pack.js'));let bad=0;const no=(...a)=>{bad++;if(bad<20)console.log('✗',...a)};
// webp 크기를 머리말에서 읽는다
const size=f=>{const b=fs.readFileSync(f),k=b.toString('latin1',12,16);return k==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:k==='VP8L'?(v=>[1+(v&0x3fff),1+(v>>14&0x3fff)])(b.readUInt32LE(21)):[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]};
const see=(f,w,h)=>{const p=path.join(root,f);if(!fs.existsSync(p))return no('파일 없음',f);const [x,y]=size(p);if(Math.abs(x/y-w/h)>.02)no('비율이 다름',f,x+'x'+y);if(x<w/2)no('너무 작음',f,x+'x'+y)};
for(const g in ART.faces)for(let i=1;i<=ART.faces[g];i++)for(const a of ART.ages)see(`${ART.dir}face/${g}-${String(i).padStart(3,'0')}-${a}.webp`,400,400);for(const w of ART.wear)see(`${ART.dir}wear/${w}.webp`,400,400);
const L=require('../league.js'),T=Object.values(L.T);for(const t of T)for(const w of ['game','clear',...(t.dome?[]:['rain'])])see(`parks/${t.look}-${w}.webp`,900,1170);
// 규칙: 꾸러미가 찼다고 치고, 같은 사람이 팀만 바뀔 때
globalThis.ART={dir:'photos/',faces:{km:40,kf:10,fm:20,am:6},ages:['a','b','c'],wear:['T-uni','G-uni','T-cap','G-cap','T-train','office','plain','suit'],number:[50,75]};const F=require('../face.js'),f=s=>(s.match(/face\/[^.]+/)||[''])[0],a=F.svg('김민준p1','uni',{letter:'T',no:7,age:25}),b=F.svg('김민준p1','uni',{letter:'G',no:7,age:25}),c=F.svg('김민준p1','uni',{letter:'G',age:35});if(!f(a)||f(a)!==f(b))no('팀을 옮기니 얼굴이 바뀜',f(a),f(b));if(!/T-uni/.test(a)||!/G-uni/.test(b))no('유니폼이 안 바뀜');if(f(c).slice(0,-2)!==f(a).slice(0,-2)||!f(c).endsWith('-b'))no('나이 들며 다른 사람이 됨',f(c));if(!/>7<\/text>/.test(a))no('등번호 없음');if(/<image/.test(F.svg('x','uni',{letter:'B'})))no('옷이 없는 팀인데 사진을 씀');
for(let i=0;i<900;i++){const q=+f(F.svg('사람'+i,'plain',{age:20+i%50})).split('-')[1];if(!(q>=1&&q<=40)){no('얼굴 번호',q);break}}
globalThis.ART.faces={km:0};if(/<image/.test(F.svg('김민준p1','uni',{letter:'T'})))no('비어 있는데 사진을 씀');
{const c=fs.readFileSync(path.join(root,'skin.css'),'utf8');if(c.split('{').length!==c.split('}').length)no('skin.css 괄호가 안 맞음. 뒤의 규칙이 통째로 사라진다')}
console.log('그림 문제',bad);if(bad)process.exit(1);
