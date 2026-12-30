// node tests/calc.test.js — 간단 계산기: 식 풀기, 공식이 본문의 계산 예와 맞는지, 본문 링크가 맞는 자리인지
globalThis.window = globalThis;
require('../web/data/data.js');
require('../web/js/eq.js');
require('../web/js/search.js');
const assert = require('assert');
const C = require('../web/js/calc.js');
const S = window.KRCSearch;
const near = (a, b, tol, msg) => assert(Math.abs(a - b) <= tol, `${msg || ''} ${a} ≠ ${b}`);

// 1) 일반 계산
for (const [q, a] of [['1+2*3', 7], ['(1+2)×3', 9], ['10÷4', 2.5], ['2^3^2', 512], ['-2^2', -4], ['√16+1', 5], ['√(9+16)', 5], ['1,234.5*2', 2469], ['50%', 0.5], ['200*15%', 30], ['200+10%', 220], ['200-10%', 180], ['200+10%*3', 200.3], ['100+50%+10', 160], ['2(3+4)', 14], ['2π', 2 * Math.PI], ['1/3000', 1 / 3000], ['3−5', -2], ['5²', 25], ['1e3+1', 1001], ['1+2=', 3], ['--3', 3], ['2*-3', -6], ['.5+.5', 1], ['2^-1', 0.5]]) near(C.evaluate(q), a, 1e-9, q);
for (const q of ['', '1+', '(1+2', '1/0', 'abc', '1..2', '√(-1)', '1,2', ')', 'alert(1)']) assert.throws(() => C.evaluate(q), undefined, q);
assert.strictEqual(C.fmtFull(C.evaluate('0.1+0.2')), '0.3');
assert.strictEqual(C.fmtFull(1234567.5), '1,234,567.5');

// 2) 공식 = 본문의 계산 예
const by = (id) => C.LIST.find((c) => c.id === id);
const run = (id, raw, mode) => { const c = by(id), r = C.read(c, mode, raw); assert.deepStrictEqual([r.bad, r.left], [{}, []], id); const o = c.run(r.v, mode); assert(!o.error, o.error); return Object.fromEntries(o.rows.map((x) => [x[0], x[1]])); };
// 제2편 5.5.9 라) 토공 저수로: 저폭 3.5, 수심 0.6, 1/3000, n 0.035 → A 2.64㎡, V 0.314m/s
let r = run('manning', { b: '3.5', h: '0.6', m: '1.5', I: '1/3000', n: '0.035' }, 'Q');
near(r['통수단면적 A'], 2.64, 0.001); near(r['유속 V'], 0.314, 0.001);
near(run('manning', { b: '3.5', Q: String(r['유량 Q']), m: '1.5', I: '1/3000', n: '0.035' }, 'h')['수심 h'], 0.6, 1e-6, '수심은 유량의 거꾸로');
near(run('manning', { b: '2', h: '1', I: '0.001', n: '0.015' }, 'Q')['유량 Q'], 2 * Math.pow(0.5, 2 / 3) * Math.sqrt(0.001) / 0.015, 1e-9, '직사각형');
// 제2편 5.5.9: f 0.75, rt 46.96 → 0.0979㎥/s/ha
near(run('rational', { C: '0.75', I: '46.96', A: '1/100' })['첨두홍수량 Q'], 0.0979, 0.0001);
// 제1편 4.2.1: V 30, F 750 → Stevenson 0.81, Molitor 0.80, SMB 0.71 / R 0.70 → Hf 1.77 → 2.0
r = run('freeboard', { F: '750', K: '0.1', H: '20', R: '0.70' }, 'n');
near(r['Stevenson식'], 0.81, 0.005); near(r['Molitor식'], 0.80, 0.005); near(r['SMB식'], 0.71, 0.005);
assert.strictEqual(r['여유고 Hf'], 2);
near(r['지진 반파고 He'], 0.1 / (2 * Math.PI) * Math.sqrt(9.8 * 20), 1e-9);
near(run('freeboard', { F: '750', K: '0.1', H: '20', R: '0.70' }, 'y')['여유고 Hf'], 0.7 + r['지진 반파고 He'] + 1.5, 1e-9);
// 제1편 5.4.9: kW·HP 식
r = run('pump', { Q: '0.5*60', H: '12', p: '0.8', t: '0.95', e: '1.15' });
near(r['소요동력'], 0.163 * 30 * 12 * 1.15 / 0.76, 1e-9); near(r['소요마력'] / r['소요동력'], 0.222 / 0.163, 1e-9);
// 제1편 4.5.6: 세 방향이 서로 맞는지
const Q = run('weir', { L: '40', H: '1.2' }, 'Q')['최대배제량 Q'];
near(Q, 2 * 40 * Math.pow(1.2, 1.5), 1e-9); near(run('weir', { Q: String(Q), H: '1.2' }, 'L')['월류언장 L'], 40, 1e-9); near(run('weir', { Q: String(Q), L: '40' }, 'H')['월류수심 H'], 1.2, 1e-9);
// 제5편 7.2.2: 연속형 Kraven은 경사 3/400에서 이어지고(3.0m/s), Rziha는 20(H/L)^0.6
near(run('tc', { L: '4000', H: '30' })['연속형 Kraven'], 4000 / 3 / 60, 0.02);
near(run('tc', { L: '4000', H: '30.01' })['연속형 Kraven'], 4000 / 3 / 60, 0.02);
near(run('tc', { L: '1000', H: '10' })['Kraven'], 1000 / 3.5 / 60, 1e-9);
near(run('tc', { L: '1000', H: '10' }).Rziha, 1000 / (20 * Math.pow(0.01, 0.6)) / 60, 1e-9);

// 3) 잘못 넣은 값은 알려 준다
assert(C.read(by('manning'), 'Q', { I: '3000' }).bad.I && C.read(by('pump'), undefined, { p: '80' }).bad.p && C.read(by('manning'), 'Q', { h: '-1' }).bad.h && C.read(by('manning'), 'Q', { h: 'ㄱ' }).bad.h);
assert(C.read(by('manning'), 'Q', {}).left.length === 4);

// 4) 본문 자리: 공식·표가 그 블록에 있는지
const sec = (id) => window.KRC_DATA.vols.flatMap((v) => v.sections).find((s) => s.id === id);
const AT = { manning: /V=1\/n·R/, rational: /0\.2778CIA/, tc: /Tc=L\/W1/, pump: /0\.163·Q·H/, weir: /H\^\(3\/2\)/, freeboard: /Hf = R \+ He \+ 1\.0/ };
for (const c of C.LIST) {
  assert(AT[c.id].test(S.plainText(sec(c.src[0]).blocks[c.src[1]])), c.id + ': 공식 자리');
  for (const [id, bi, name] of c.tables) { const b = sec(id).blocks[bi]; assert(b.t === 'table' && /계수|효율/.test(b.caption), c.id + ': ' + name); }
}

// 5) 단위·검색
const u = (g, a, b) => { const l = C.UNITS.find((x) => x[0] === g)[1], f = (n) => l.find((x) => x[0] === n)[1]; return f(a) / f(b); };
near(u('면적', 'ha', '평'), 3025, 1e-6); near(u('유량', '㎥/s', '㎥/min'), 60, 1e-9); near(u('압력', 'kgf/㎠', '수두 m'), 10, 1e-9);
assert(C.find('계산기').all && C.find('합리식').list[0].id === 'rational' && C.find('펌프 동력 계산').list[0].id === 'pump' && C.find('여유고').list[0].id === 'freeboard');
assert(!C.find('배수갑문') && !C.find('콘크리트 계산') && !C.find('수리계산서'));
console.log('OK');
