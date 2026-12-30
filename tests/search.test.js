// node tests/search.test.js — 검색 엔진 동작 확인
globalThis.window = globalThis;
require('../web/data/data.js');
require('../web/data/figs.js');   // 브라우저와 같게: 그림 속 이름도 검색
require('../web/js/eq.js');   // 브라우저와 같게: 수식은 글로 풀어 검색
require('../web/js/search.js');
const assert = require('assert');
const idx = new KRCSearch.Index(window.KRC_DATA, window.KRC_FIGWORDS);
const t0 = Date.now();
const r = idx.search('여유고');
console.log('여유고: 절', r.hits.length, '문단', r.total, '편별', r.counts, `${Date.now() - t0}ms`);
console.log('  제목 일치:', r.titleHits.map((s) => `${s.vol}편 ${s.num} ${s.title}`));
assert(r.titleHits.some((s) => s.vol === 4 && s.num === '4.5.3'), '제4편 4.5.3 여유고(원문 "여 유 고")가 제목 일치로 나와야 함');
const r2 = idx.search('물넘이');
const r2b = idx.search('여수토');
console.log('물넘이: 동의어', r2.synonyms, '절', r2.hits.length, '| 여수토: 절', r2b.hits.length);
assert(r2.synonyms.includes('여수토'));
assert.strictEqual(r2.hits.length, r2b.hits.length, '동의어끼리는 같은 결과');
const n = idx.byNumber('4.2.1');
console.log('4.2.1 바로가기:', n.map((s) => `${s.vol}편 ${s.title}`));
assert(n.some((s) => s.vol === 1 && s.title === '제당 규모 결정'));
const q = idx.search('물넘이 게이트가 없는 필댐의 여유고는 어떻게 정해?');
console.log('질문 →', q.terms, '절', q.hits.length, '상위', q.hits.slice(0, 3).map((h) => `${h.s.vol}편 ${h.s.num}`));
assert(q.hits.slice(0, 5).some((h) => h.s.vol === 1 && h.s.num === '4.2.1'), '질문형에서 4.2.1이 상위 5위 안');
const sg = idx.suggest('물넘');
console.log('자동완성 물넘:', sg.sections.map((s) => `${s.num} ${s.title}`), sg.synonym);
const snip = idx.snippets(r.hits[0], r.alts)[0];
console.log('미리보기:', snip.html.slice(0, 120));
assert(snip.html.includes('<mark>'));
assert(!KRCSearch.highlight('<b>여유고</b>', ['여유고']).includes('<b>'), 'HTML 이스케이프');
// 두 글자 낱말은 띄어 쓴 두 낱말에 걸리지 않는다('하여 유수'의 여유, '통해 일'의 해일) — 검토 30차
const cross = (w) => idx.search(w).hits.filter((h) => !idx.snippets(h, [w], 1).some((x) => x.html.includes('<mark>')) && !h.s.normTitle.includes(w));
for (const w of ['여유', '해일', '지수']) assert.strictEqual(cross(w).length, 0, w + ': 강조할 곳이 없는 결과');
assert(idx.search('여유').hits.length < 70 && idx.search('해일').hits.length < 12, '띄어 쓴 두 낱말에 걸리지 않음');
assert(!KRCSearch.highlight('고려하여 유수를', ['여유']).includes('<mark>') && KRCSearch.highlight('여 유 고', ['여유고']).includes('<mark>'), '강조도 같은 규칙');
// 원문에 없는 현장 말은 원문 용어로 찾고, 바꿔 찾았다고 알린다
for (const [w, o] of [['내용연수', '내구연한'], ['수리계산서', '수리계산'], ['예정공정표', '공정계획'], ['토지보상', '용지보상'], ['역사이펀', '잠관'], ['블래니', 'blaney']]) {
  const r = idx.search(w);
  assert(r.hits.length && r.swapped.some((x) => x[0] === w && x[1].includes(o)), w + ' → ' + o);
}
for (const [w, id] of [['단위도', '5-7.3.1'], ['단가산출서', '6-4.2'], ['전동기 출력 계산', '1-5.4.9'], ['선의 종류', '7-2.9'], ['블래니 크리들', '5-5.1.3']]) assert.strictEqual(idx.search(w).hits[0].s.id, id, w);
assert.deepStrictEqual(idx.search('물넘이').swapped, [], '원문에 있는 말은 바꿔 찾았다고 하지 않는다');
// 원문에 없는 말은 비슷한 원문 말을 '혹시?'로 묻는다(저절로 고친 말·원문에 있는 말·현장 말은 묻지 않는다) — 검토 34차
for (const [q, want] of [['여유구', '여유고'], ['물넘기', '물넘이'], ['펌프 용랑', '용량'], ['배수갑믄', null], ['여유고', null], ['스마트팜', null], ['드론 측량', null], ['성주댐', null], ['1234', null], ['', null]]) {
  const d = idx.didYouMean(q, ['여유고', '물넘이', '조도계수']);
  assert(want ? d.length && d[0][1][0] === want : !d.length, q + ' → ' + JSON.stringify(d));
}
assert(idx.search('제잡비율').hits.length, '제잡비율');
console.log('OK');
