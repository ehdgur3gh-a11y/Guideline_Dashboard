// node tests/data.test.js — 원문 서식이 데이터·화면 글에 제대로 옮겨졌는지 (위·아래첨자, 각도, 각주, 빠졌던 절)
globalThis.window = globalThis;
require('../web/data/data.js');
require('../web/js/eq.js');
require('../web/js/search.js');
const assert = require('assert');
const D = window.KRC_DATA;
const S = window.KRCSearch;
const sec = (id) => D.vols.flatMap((v) => v.sections).find((s) => s.id === id);
const para = (id, needle) => sec(id).blocks.find((b) => b.t === 'p' && b.text.includes(needle));

// 1) 위첨자: 제1편 6.5.7 물받이 길이 공식 — 지수가 본문 글자로 붙어 '4.05H0.316'이 되면 안 된다
const lf = para('1-6.5.7', '4.05');
assert(lf.runs.some((r) => r.sup === '0.316') && lf.runs.some((r) => r.sub === '50'), '지수·아래첨자 run');
assert.strictEqual(S.plainText(lf).includes('H^(0.316)'), true, '복사·검색 글에서는 H^(0.316)');

// 2) 아래첨자: 표 4.2.1 셀 'Hf+hw+he' — 화면에서는 H_f, 복사 글은 Hf 그대로
const t421 = sec('1-4.2.1').blocks.find((b) => b.t === 'table' && /비월류부/.test(b.caption || ''));
const cell = t421.cells.find((c) => c.runs && c.text.startsWith('Hf'));
assert(cell.runs.some((r) => r.sub === 'w'), '셀 안 아래첨자');
assert(S.plainText(cell).startsWith('Hf+hw+he'), '셀 글은 아래첨자를 붙여 쓴 형태');

// 3) 단위 지수는 ³로, 검색에서는 3과 같게
assert(D.vols.some((v) => v.sections.some((s) => s.blocks.some((b) => b.t === 'p' && /m³/.test(b.text)))), 'm³ 표기');
assert.strictEqual(S.norm('㎥ m³ L₁'), '㎥m3l1');

// 4) 위첨자 o·。 = 각도
assert(para('1-4.5.6', '12.5°'), '12.5°');
assert(para('4-4.5.1', '2.5°'), '2.5°');

// 5) 첨자 run에는 앞뒤 빈칸이 없고, 한글 구절이 통째로 첨자가 되지 않는다
let runs = 0;
for (const v of D.vols) for (const s of v.sections) for (const b of s.blocks) {
  for (const r of (b.runs || []).concat(b.t === 'table' ? b.cells.flatMap((c) => c.runs || []) : [])) {
    if (!r || typeof r !== 'object' || r.eq != null) continue;
    const t = r.sup != null ? r.sup : r.sub;
    runs++;
    assert(t === t.trim() && t.length > 0, `빈칸 없는 첨자: ${s.id} ${JSON.stringify(t)}`);
    assert(!/[가-힣]{3}/.test(t), `한글 구절 첨자: ${s.id} ${t}`);
  }
}

// 6) 검토에서 되살린 내용: 제3편 4.9.4 배수로 절, 제7편 2.8 각주
assert(sec('3-4.9.4') && sec('3-4.9.4').title === '배수로', '3-4.9.4');
assert(para('7-2.8', 'KS A 0110'), '각주');
// 7) 장·참고문헌·부록 표지 글이 그림으로 섞이지 않는다, 수식 빈칸 기호(`)만 남은 칸이 없다 (검토 30차)
for (const v of D.vols) for (const s of v.sections) for (const b of s.blocks) {
  if (b.t === 'fig' && b.caption) assert(!/^(참고문헌|부록)$/.test(b.caption.replace(/\s/g, '')) && !/^\s*제\s*\d+\s*장\s*\n/.test(b.caption), '표지 글: ' + s.id);
  if (b.t === 'table') assert(!b.cells.some((c) => c.text.trim() === '`'), '빈칸 기호: ' + s.id);
}
console.log('첨자 run', runs, '개 · 절', D.vols.reduce((n, v) => n + v.sections.length, 0), '개');
console.log('OK');

// 원문 쪽 보기 (web/pdf/<편>.pdf가 있을 때만): 알려진 쪽, GitHub 한 파일 100MB 제한
const fs = require('fs');
const path = require('path');
const pdfDir = path.join(__dirname, '..', 'web', 'pdf');
if (fs.existsSync(path.join(pdfDir, '1.pdf'))) {
  assert.strictEqual(sec('1-4.2.1').pdf, 115, '제1편 4.2.1 제당 규모 결정 = 인쇄 105쪽 = PDF 115쪽');
  assert.strictEqual(sec('1-4.2.1').pdf_blocks[25], 117, '[표 4.2.1]은 PDF 117쪽');
  assert.strictEqual(sec('5-1.2.1').pdf, 11, '제5편(모아찍기를 한 쪽씩으로 가른 편) 1.2.1');
  for (const f of fs.readdirSync(pdfDir)) assert(fs.statSync(path.join(pdfDir, f)).size < 95e6, 'GitHub 한 파일 100MB 제한: ' + f);
  const withPdf = D.vols.flatMap((v) => v.sections).filter((s) => s.pdf).length;
  assert(withPdf >= 1180, '원문 쪽을 찾은 절 ' + withPdf);
  console.log('원문 쪽 보기: 절', withPdf, '개에 PDF 쪽');
}
console.log('OK');

// 본문 옆 원문 쪽 창: 편마다 쪽 그림이 PDF 쪽 수만큼 있는가
if (fs.existsSync(path.join(__dirname, '..', 'web', 'pdf-img'))) {
  for (const v of D.vols) {
    if (!v.pdf_img) continue;
    const dir = path.join(__dirname, '..', 'web', 'pdf-img', String(v.id));
    const n = fs.readdirSync(dir).filter((f) => f.endsWith('.webp')).length;
    assert.strictEqual(n, v.pdf_pages, `제${v.id}편 쪽 그림 ${n}개 = PDF ${v.pdf_pages}쪽`);
  }
  assert(D.vols.every((v) => v.pdf_img), '모든 편에 쪽 그림');
  const figs = D.vols.flatMap((v) => v.sections).reduce((n, s) => n + Object.keys(s.pdf_blocks || {}).length, 0);
  assert(figs > 900, '쪽을 찾은 표·그림 제목 ' + figs);
  console.log('원문 쪽 그림: 7편 모두, 표·그림 제목', figs, '개에 쪽');
}

// 검토(원문 창 따라가기·부록 제목): 문단마다 원문 쪽, '5.3 2차원…'을 5.3.2로 잘못 읽던 것
if (fs.existsSync(path.join(__dirname, '..', 'web', 'pdf', '4.pdf'))) {
  const paraPages = D.vols.flatMap((v) => v.sections).reduce((n, s) => n + Object.keys(s.pdf_blocks || {}).length, 0);
  assert(paraPages > 10000, '문단·표·그림 → 원문 쪽 ' + paraPages);
  assert(D.vols.flatMap((v) => v.sections).every((s) => s.pdf), '모든 절에 원문 창 쪽(못 찾은 몇 절은 어림)');
  assert.strictEqual(sec('4-app-5.3').title, '2차원수치모형을 이용한 배수갑문부 흐름분석');
  assert.strictEqual(sec('4-app-5.4').title, '3차원수치모형을 이용한 배수갑문부 흐름분석');
  assert(!sec('4-app-5.3.2~2'), "'5.3.2~2' 같은 겹친 번호가 없어야");
  console.log('원문 창: 문단·표·그림', paraPages, '개에 쪽, 2차원/3차원 제목 OK');
}

// 검토 6차: 한컴 전용 글자(빈칸으로 보임) 없음(알려진 4-5.9.2의 U+E04D 하나만), 장 표지 목차가 그림으로 끼지 않음, 목차 오타 제목 고침
{
  let pua = 0, tocFig = 0;
  const walk = (x) => {
    if (typeof x === 'string') { if (/[\u{F0000}-\u{FFFFD}]/u.test(x) || /[豈-﫿]/.test(x)) pua++; }
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === 'object') for (const k in x) if (k !== 'eq') walk(x[k]);
  };
  for (const v of window.KRC_DATA.vols) for (const s of v.sections) {
    walk(s.blocks);
    for (const b of s.blocks) if (b.t === 'fig' && b.caption && /^\s*제\s*\d+\s*장/.test(b.caption) && (b.caption.match(/\n\s*\d+\.\d+/g) || []).length >= 5) tocFig++;
  }
  assert.strictEqual(pua, 0, '한컴 전용·호환 한자 글자 ' + pua);
  assert.strictEqual(tocFig, 0, '장 표지 목차 그림 ' + tocFig);
  const t = (id) => window.KRC_DATA.vols.flatMap((v) => v.sections).find((s) => s.id === id);
  assert.strictEqual(t('4-4.8.8').title, '축조재료 및 장비');
  assert(!t('4-app-2.2'), '목록 항목이 절로 남음(4-app-2.2)');
  console.log('글자·목차 그림·제목 고침 OK');
}

// 검토 8차: 용어 사전·시설 자료
{
  require('../web/data/glossary.js');
  const T = window.KRC_TERMS.terms;
  assert(T.length >= 120, '용어 수 ' + T.length);
  const pr = T.find((g) => g.t === '프린스');
  assert(pr && pr.defs[0].id === '1-4.3.2', '프린스 정의 출처');
  assert(!T.some((g) => /^(여기서|위 식에서|다만)/.test(g.t)), '수식 기호 설명이 용어로 들어감');
  assert(T.every((g) => g.defs.every((d) => d.ext || D.vols.flatMap((v) => v.sections).some((s) => s.id === d.id))), '정의 출처 절이 없음');
  require('../web/data/fac.js');
  const F = window.KRC_FAC;
  const res = F.types.find((t) => t.key === '저수지');
  const yong = res.rows.find((r) => r[0] === '2671010056');
  assert(yong && yong[1] === '용천' && yong[4] === '기장군', '용천 저수지');
  assert.strictEqual(yong[10][res.cols.findIndex(([n]) => n === '유효저수량')], 115.29, '용천 유효저수량');
  assert(F.types.reduce((n, t) => n + t.rows.length, 0) > 14000, '시설 수');
  assert(!F.types.some((t) => t.rows.some((r) => r[3] === '광주광역시' || r[3] === '전라남도')), '옛 시도 이름이 남음');
  console.log('용어 사전·시설 자료 OK');
}

// 본문 속 원문 그림(tools/build_figs.py): 적힌 그림마다 자리(그림·표·제목 문단)와 파일이 있고, 남는 파일이 없다
require('../web/data/figs.js');
const FIGDIR = require('path').join(__dirname, '../web/fig');
const figFiles = new Set();
for (const [k, [w, h, p]] of Object.entries(window.KRC_FIGS)) {
  const [id, bi] = k.split('/');
  const b = sec(id) && sec(id).blocks[+bi];
  assert(b && (b.t !== 'p' || /^\s*\[그림/.test(b.text)), `그림 자리 ${k}`);
  assert(w > 0 && h > 0 && p > 0, `그림 크기·쪽 ${k}`);
  const f = `${id.split('-')[0]}/${id}_${bi}.webp`;
  assert(fs.existsSync(`${FIGDIR}/${f}`), `그림 파일 ${f}`);
  figFiles.add(f);
}
for (const v of fs.readdirSync(FIGDIR)) for (const f of fs.readdirSync(`${FIGDIR}/${v}`)) assert(figFiles.has(`${v}/${f}`), `쓰지 않는 그림 파일 ${v}/${f}`);
console.log('본문 그림 OK');

// 그림 속 이름(tools/fig_words.json → figs.js): 그림 자리에 붙고, 그 이름으로 그 절을 찾으며, 3D 부위 이름과 같다
{
  require('../web/js/eq.js'); require('../web/js/search.js');
  const FW = window.KRC_FIGWORDS, idx = new window.KRCSearch.Index(window.KRC_DATA, FW);
  for (const [k, w] of Object.entries(FW)) {
    const [id, bi] = k.split('/');
    assert(window.KRC_FIGS[k] && sec(id).blocks[+bi].t !== 'table', `그림 속 이름 자리 ${k}`);
    assert(w.length && w.every((x) => x.trim() === x && x), `그림 속 이름 ${k}`);
  }
  for (const [q, id] of [['문소란', '4-5.6.1'], ['비월류벽', '4-5.9.1'], ['앞비탈기슭', '4-7.3.1'], ['스킨플레이트', '1-4.6.5']]) {
    const h = idx.search(q).hits.slice(0, 3).map((x) => x.s.id);
    assert(h.includes(id), `그림 속 이름 검색 ${q} → ${h}`);
  }
  console.log('그림 속 이름 OK');
}

// 3D로 보기(web/js/model3d.js): 그림 자리와 app.js 목록이 맞고, 부위마다 단면·번호표가 있으며, 관련 절 링크가 실제 절(문단)을 가리킨다
{
  const read = (f) => fs.readFileSync(require('path').join(__dirname, '../web', f), 'utf8');
  require('../web/js/model3d.js');
  const M = window.KRC_3D.MODELS;
  const listed = [...read('js/app.js').match(/HAS_3D = new Set\(\[(.*?)\]\)/s)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  // 한 그림에 장면이 여럿이면 열쇠 끝에 b·c·d가 붙는다(그 그림의 첫 장면 창 안에서 바꿔 본다)
  const base = (k) => k.replace(/[b-d]$/, '');
  assert.deepStrictEqual(listed.sort(), Object.keys(M).filter((k) => base(k) === k).sort(), '3D 단추가 붙는 그림과 자료가 다름');
  Object.keys(M).forEach((k) => assert(k === base(k) || M[base(k)].GROUP.some((g) => g[0] === k), `3D 장면 ${k}`));
  // 모아 보기(#/3d): 모든 장면에 갈 수 있고 작은 그림이 있다
  const cards = [...read('js/app.js').match(/M3_LIST = \[(.*?)\n  \];/s)[1].matchAll(/\['(\d-[\d.]+\/\d+)', '/g)].map((m) => m[1]);
  assert(cards.length === new Set(cards).size && cards.length >= 15, `3D 모아 보기 ${cards.length}`);
  cards.forEach((k) => assert(M[k] && fs.existsSync(require('path').join(__dirname, '../web/img/3d', k.replace('/', '_') + '.webp')), `3D 작은 그림 ${k}`));
  Object.keys(M).forEach((k) => assert(cards.includes(k) || cards.some((c) => (M[c].GROUP || []).some((g) => g[0] === k)), `3D 모아 보기에 없음 ${k}`));
  const flat = (t) => t.replace(/\s/g, '');
  const goOk = (m, [to, title]) => {
    const [num, q] = to.split('?at='), t = sec(`${m.VOL}-${num}`);
    assert(t, `3D 링크 ${to}`);
    const real = q == null ? t.title : t.blocks[+q].text;
    assert(flat(real).includes(flat(title)), `3D 링크 제목 ${to} ${title} ≠ ${real}`);
  };
  // 표 안에 그림으로 든 것은 칸 글자가 없다 — 원문 그림에서 눈으로 읽은 이름
  const SEEN = {
    '1-4.3.6/2': '콘크리트표면차수벽|사력재|누수집수벽',
    '4-7.3.2/3': '피복공|둑마루폭|도로포장|안전시설|소단',
  };
  for (const [k, m] of Object.entries(M)) {
    assert(window.KRC_FIGS[base(k)], `3D 그림 자리 ${k}`);
    const [id, bi] = base(k).split('/'), words = (window.KRC_FIGWORDS[base(k)] || (SEEN[base(k)] || '').split('|')).map(flat);
    const all = flat(sec(id).blocks.map((b) => (b.text || '') + (b.cells || []).map((c) => c.text).join(' ')).join(' ')).toLowerCase();
    // 이름은 원문 것과 같아야 한다: 번호 붙은 범례(4.4.1 표, 5.6.2 그림)는 차례까지, 나머지는 그림 속 이름(fig_words)에 있는지
    const cells = k === '4-4.4.1/5' && sec(id).blocks[+bi].cells.map((c) => c.text.trim());
    m.PARTS.forEach(([n, name, color, desc, more, go], i) => {
      assert.strictEqual(n, i + 1);
      if (cells) { const at = cells.indexOf(String.fromCharCode(0x2460 + i)); assert(at >= 0 && flat(cells[at + 1]) === flat(name), `3D 부위 이름 ${n} ${name}`); }
      else if (k === '4-5.6.1/2') assert.strictEqual(words[i], flat(name), `3D 부위 이름 ${n} ${name}`);
      else assert(words.some((w) => w.replace(/\(.*$/, '') === flat(name).replace(/\(.*$/, '')) || all.includes(flat(name).replace(/\(.*$/, '').toLowerCase()) || /그림에는 /.test(more), `3D 부위 이름 ${k} ${name}`);
      assert(/^#[0-9A-F]{6}$/i.test(color) && desc.length > 10, `3D 부위 ${n}`);
      assert(m.BODY.some((b) => b.p === n), `3D 단면 없음 ${n}`);
      assert(m.LAB.some((l) => l[0] === n && m.BODY[l[5]] && m.BODY[l[5]].p === n), `3D 번호표 ${n}`);
      go.forEach((g) => goOk(m, g));
    });
    m.BODY.forEach((b) => { assert(!b.q2 || b.q2.length === b.q.length, `3D 앞뒤 단면 ${k}`); assert(b.p <= m.PARTS.length, `3D 부위 번호 ${k} ${b.p}`); });
    (m.GROUP || []).forEach(([g]) => assert(M[g] && M[g].GROUP, `3D 바꿔 보기 ${g}`));
    if (!m.N) { assert(m.PARTS.length, `3D 부위 ${k}`); continue; }
    // 차례대로 움직이는 그림: 단계 수·링크·바꿔 볼 그림이 맞고, 어느 순간에도 좌표가 깨지지 않는다
    assert(m.STEPS.length === m.N || (!m.STEPS.length && m.SAY && m.INFO), `3D 단계 ${k}`);
    m.GOTO.forEach((g) => goOk(m, g));
    for (let t = 0; t <= m.N + 1e-9; t += 0.125) for (const b of m.BODY) {
      const q = b.dyn ? b.dyn(t) : b.q || b.plan.flat();   // dyn이 null이면 아직 쌓이지 않은 층
      const v = [...(q || []), ...(b.off ? b.off(t, t) : [])];
      assert((!q || q.length >= 6) && v.every(Number.isFinite), `3D 좌표 ${k} ${t}`);
    }
  }
  // 통선문의 단계 이름은 본문의 ①~⑥ 그대로
  M['4-5.9.3/69'].STEPS.forEach(([t], i) => assert.strictEqual(flat(sec('4-5.9.3').blocks[72 + i].text), flat(`${String.fromCharCode(0x2460 + i)}:${t}`)));
  console.log('3D 그림 OK');
}
