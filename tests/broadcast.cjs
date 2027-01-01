// All team kits, home/away roles, postseason and older saves.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const Face = require('../face'), Lg = require('../league'), Year = require('../season');
const {CLUBS:names} = require('../data');
const Days = {short:String, game:(s, d)=>d};
const {match} = vm.runInNewContext(fs.readFileSync(require.resolve('../broadcast'), 'utf8') + '\nBroadcast', {Face, Lg, Year, Days});
const s = {G:{names, teams:[{log:[]}], ps:{}}, step:'day', se:{}};
const shots = new Set();
for (const t of ['hr','k','sp','sv','sb','cs','e','go','dp','bk']) {
  for (const mine of [true,false]) {
    if (!mine && ['dp','bk'].includes(t)) continue;
    for (const home of [0,1]) {
      const e = {t, mine, home, op:1, fin:[6,5], inn:9, th:true, pos:t==='dp'?'2루수':'유격수'};
      const clip = Year.CLIP(e);
      s.se.today = {clip, d:4, play:e};
      const m = match(s);
      assert.equal(m.cuts[0][0], mine === ['hr','sb'].includes(t) ? 'S' : 'T');
      assert.equal(m.field, m.cuts[0][0]);
      assert.equal(m.bat, m.cuts[1][0]);
      assert.equal(m.dome, !!home);
      assert.equal(m.host, home ? 'T' : 'S');   // 전광판은 홈 팀 것
      assert.ok(fs.existsSync(__dirname + '/../' + m.stadium));
      assert.notEqual(m.cuts[1][0], m.cuts[0][0]);
      assert.equal(m.score.join(), home?'5,6':'6,5');
      assert.ok(m.tense);
      if (t==='sp'||t==='sv') assert.doesNotMatch(m.result,/삼진/);
      for (const [,shot] of m.cuts) shots.add(shot);
    }
  }
}
assert.equal(shots.size,12);
for (const camera of ['plate','indoor','field']) shots.add(camera);
for (const name of names) for (const shot of shots) {
  const file = __dirname + '/../photos/game/' + Face.letter(name) + '-' + shot + '.webp';
  assert.equal(fs.readFileSync(file).toString('ascii',8,12),'WEBP');
}
s.step='fall';
s.ps={last:{op:1,scene:{clip:'hr-h'}},today:{h:1,a:0,sc:[1,4]}};
assert.equal(match(s).cuts[2][0],'S');
assert.equal(match(s,'menu'),undefined);
s.step='month';
s.G.teams[0].log.push([7,1,1,4,3]);
s.se.scene={d:7,clip:'k-a'};
assert.equal(match(s).result,'마운드 승부');
assert.equal(match(s).score.join(),'3,4');
console.log('Broadcast roles, scores and 240 broadcast assets passed');
