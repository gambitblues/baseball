// Run from the project root with node tests/reactions.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = require('../reactions.js');
const pack = require('../art-pack.js');
globalThis.ART = pack;
const Face = require('../face.js');
const onDisk = file => path.join(__dirname, '..', file);

const heads = fs.readdirSync(onDisk('photos/face')).filter(x => x.endsWith('.webp'));
assert.equal(heads.length, Object.values(pack.faces).reduce((a,b)=>a+b,0) * pack.ages.length);
const moods = ['joy', 'anger', 'hurt'];
for (const name of heads) {
  const variants = new Set();
  for (const mood of moods) {
    const bytes = fs.readFileSync(onDisk('photos/emotion/' + mood + '/' + name));
    assert.equal(bytes.toString('ascii',8,12), 'WEBP');
    variants.add(bytes.toString('base64'));
  }
  assert.equal(variants.size, moods.length);
}
for (const age of [24,36,58]) {
  const base = Face.svg('강준호p22', 'uni', {letter:'S',no:9,age});
  for (const mood of moods) {
    const svg = R.portrait(base, mood);
    assert.ok(svg.includes('/emotion/' + mood + '/'));
    assert.equal(svg.replace('/emotion/' + mood + '/', '/face/'), base);
  }
}
assert.equal(R.portrait(Face.blank(), 'hurt'), Face.blank());
assert.equal(R.visit({k:'old'}), 'hurt');
assert.equal(R.visit({k:'old',v:0,r:'웃으면서'}), 'joy');
assert.equal(R.visit({k:'bench',v:1,r:'문을 조금 세게 닫았어요.'}), 'anger');
assert.equal(R.visit({k:'bench',v:1,r:'고개를 끄덕이고 바로 배팅 연습장으로 갔어요.'}), '');
assert.equal(R.visit({k:'ana',o:[['yes','future']]}), '');
assert.equal(R.call('라커 문 닫는 소리가 여기까지 들렸어요.'), 'anger');
assert.equal(R.call('귀가 빨개졌어요.'), 'joy');
console.log(heads.length*moods.length, 'expression assets, face identity and dialogue checks passed');
