// 시험마다 같은 방법으로 출범하는 해를 만든다
globalThis.YEARS=globalThis.YEARS||+process.env.YEARS||5;
require('../media.js');require('../folk.js');require('../talk.js');require('../nod.js');require('../gen.js');require('../texts.js');require('../field.js');const R=require('../rules.js'),C=require('../career.js'),K=require('../club.js'),A=require('../abroad.js'),F=require('../found.js'),T=require('../trade.js');
const draft=(s,f)=>{F.roll(s);if(f)while(!F.over(s))f(s);F.lottery(s);A.firstHire(s)};
const hire=s=>{A.imports(s);let g=0;while(!s.im.done&&g++<40){const im=s.im;if(im.ph==='keep'){A.deal(s,'ok');continue}const c=im.list.find(c=>A.free(s,c,'full'));c?A.deal(s,'buy',c.id,'full'):A.deal(s,'ok')}};
const boot=(seed,t=0,spring=1)=>{const s=R.fresh(seed);s.of=C.open(s);C.take(s,t);K.settle(s);draft(s);hire(s);if(spring){C.depthUs(s);}return s};
module.exports={boot,draft,hire};
