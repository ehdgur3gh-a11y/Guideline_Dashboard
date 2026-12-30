// node tests/notices.test.js — 옛 제도·기준 이름 알림(data/notices.js)이 맞는 절에만 붙는지. data.js나 notices.js를 고치면 돌린다
globalThis.window = globalThis;
require('../web/data/data.js');
require('../web/js/eq.js');
require('../web/js/search.js');
require('../web/data/notices.js');
const assert = require('assert');
const S = window.KRCSearch, N = window.KRC_NOTICES;
const secs = new S.Index(window.KRC_DATA).sections.filter((s) => s.chapter !== 'ref');
const has = (n, s) => (n.ids || []).some((i) => s.id === i || s.id.startsWith(i + '.')) || (() => { const t = s.normTitle + '\n' + s.normBody; return n.re.test(t) && !(n.unless && n.unless.test(t)); })();
const of = (id) => N.LIST.filter((n) => has(n, secs.find((s) => s.id === id)));
for (const n of N.LIST) {
  const label = n.old || String(n.re);
  assert(!n.re.global, label + ': g가 붙으면 test가 번갈아 틀린다');
  assert(secs.some((s) => has(n, s)), label + ': 걸리는 절이 없다(본문이 바뀌었거나 식이 틀림 — norm은 률을 율로 바꾼다)');
  assert(n.now && n.ref.length && n.ref.every((r) => N.REFS[r] && /^https:/.test(N.REFS[r][1])), label + ': 지금 이름·근거');
  assert(n.old || n.list, label + ': 옛 이름');
}
assert(of('2-6.2.1').some((n) => n.main && /사전환경성검토/.test(n.old)), '제2편 6.2 사전환경성검토');
assert(of('1-3.4.7').some((n) => /조수/.test(n.old)));
assert(!of('1-5.4.9').some((n) => n.main));
const all = secs.filter((s) => N.LIST.some((n) => has(n, s))), main = secs.filter((s) => N.LIST.some((n) => n.main && has(n, s)));
console.log(`알림이 붙는 절 ${all.length}/${secs.length}, 펼친 알림 ${main.length}`);
assert(all.length < secs.length * 0.3 && main.length < 30, '너무 많은 절에 붙는다');
console.log('OK');
