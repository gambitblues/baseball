// Only revealed situations and dialogue are used. This module never reads player attributes.
const Reactions = (() => {
  const arrival = {sorry:'hurt', old:'hurt', home:'hurt', money:'anger',
    role:'joy', mgr3:'anger', ow3:'joy'};
  // [first, second, third answer]. An empty slot keeps the regular portrait.
  const reply = {
    bench:['joy','','hurt'], sorry:['joy','',''], old:['joy','joy','hurt'],
    home:['joy','joy','hurt'], money:['','joy','anger'], meal:['joy','joy',''],
    role:['joy','joy',''], baby:['joy','hurt','joy'], ana:['joy','',''],
    sct:['joy','',''], dev:['joy','joy'], pr:['joy','joy','joy'],
    adm:['joy','',''], ops:['joy','joy',''], mgr1:['joy','',''],
    mgr2:['','',''], mgr3:['joy','',''], ow1:['joy','joy',''],
    ow2:['','','joy'], ow3:['joy','joy','joy'], ow4:['','','']
  };
  function visit(c) {
    if (!c.r) return arrival[c.k] || '';
    if (c.v == null) return '';
    // A choice can have different outcomes. Read only the actual answer.
    if (c.k === 'bench' && c.v === 1) return c.r.includes('세게 닫') ? 'anger' : '';
    if (c.k === 'sorry' && c.v === 0 && c.r.includes('굳었')) return 'hurt';
    return reply[c.k]?.[c.v] || '';
  }
  function call(text) {
    if (/라커 문|전구 값/.test(text)) return 'anger';
    if (/귀가 빨개|고기를 세 번|듣고 싶었습니다/.test(text)) return 'joy';
    return '';
  }
  function portrait(svg, mood) {
    if (!['joy','anger','hurt'].includes(mood)) return svg;
    return svg.replace('href="photos/face/', 'href="photos/emotion/' + mood + '/');
  }
  return {visit, call, portrait};
})();
if (typeof module !== 'undefined') module.exports = Reactions;
