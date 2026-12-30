/* 간단 계산기 — 셈만 맡는다(화면은 app.js의 viewCalc). 공식은 모두 실무요령 본문에 나온 것이고 src에 그 자리(절, 블록 번호)를 적는다.
   data.js를 다시 만들어 블록 번호가 바뀌면 tests/calc.test.js가 알려 준다. 고친 뒤 node tests/calc.test.js */
(function () {
  'use strict';
  const G = 9.8;   // 원문(제1편 4.2.1)이 쓰는 중력가속도

  /* ---------- 식 풀기: + − × ÷ ^ ( ) √ π %, '1,000'처럼 쉼표 든 수, 2(3+4)처럼 곱하기를 뺀 꼴. eval을 쓰지 않는다 ---------- */
  function evaluate(src) {
    let s = String(src).replace(/[\s=]+$/, '').replace(/[×✕xX·]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/[（]/g, '(').replace(/[）]/g, ')').replace(/pi/gi, 'π').replace(/sqrt|루트/gi, '√');
    s = s.replace(/\d{1,3}(?:,\d{3})+(?!\d)/g, (m) => m.replace(/,/g, ''));
    const tk = [], re = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([-+*/^()√π%]))/y;
    let i = 0;
    while (i < s.length) {
      re.lastIndex = i;
      const m = re.exec(s);
      if (!m) { if (/^\s*$/.test(s.slice(i))) break; throw new Error('읽을 수 없는 글자'); }
      tk.push(m[1] !== undefined ? parseFloat(m[1]) : m[2]);
      i = re.lastIndex;
    }
    if (!tk.length) throw new Error('빈 식');
    let p = 0;
    const need = (t) => { if (tk[p] !== t) throw new Error('괄호가 맞지 않음'); p++; };
    const sum = () => {
      let v = mul();
      while (tk[p] === '+' || tk[p] === '-') {
        const plus = tk[p++] === '+', at = p, r = mul(), pct = p === at + 2 && tk[at + 1] === '%';   // 200+10% = 220 (보통 계산기처럼 앞 값의 10%)
        const d = pct ? v * r : r;
        v = plus ? v + d : v - d;
      }
      return v;
    };
    const mul = () => {
      let v = sign();
      for (;;) {
        if (tk[p] === '*') { p++; v *= sign(); } else if (tk[p] === '/') { p++; const d = sign(); if (d === 0) throw new Error('0으로 나눌 수 없음'); v /= d; } else if (tk[p] === '(' || tk[p] === '√' || tk[p] === 'π') v *= pow();   // 2(3+4), 2π
        else return v;
      }
    };
    const sign = () => { if (tk[p] === '-') { p++; return -sign(); } if (tk[p] === '+') { p++; return sign(); } return pow(); };
    const pow = () => { const b = post(); if (tk[p] === '^') { p++; return Math.pow(b, sign()); } return b; };   // 2^3^2 = 2^9, -2^2 = -4
    const post = () => { let v = atom(); while (tk[p] === '%') { p++; v /= 100; } return v; };
    const atom = () => {
      const t = tk[p++];
      if (typeof t === 'number') return t;
      if (t === 'π') return Math.PI;
      if (t === '√') { const v = post(); if (v < 0) throw new Error('음수의 제곱근'); return Math.sqrt(v); }
      if (t === '(') { const v = sum(); need(')'); return v; }
      throw new Error('식이 끝나지 않음');
    };
    const v = sum();
    if (p < tk.length) throw new Error('식이 맞지 않음');
    if (!isFinite(v)) throw new Error('셀 수 없는 값');
    return v;
  }

  /** 일반 계산 답: 0.1+0.2 = 0.3이 되게 유효숫자 12자리, 천 단위 쉼표 */
  function fmtFull(v) {
    const n = Number(v.toPrecision(12));
    if (n !== 0 && (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-6)) return n.toExponential(6).replace(/\.?0+e/, 'e');
    return n.toLocaleString('en-US', { maximumFractionDigits: 12 });
  }
  /** 공식 답: 크기에 맞춰 소수 자리 */
  function fmt(v) {
    const a = Math.abs(v);
    if (a === 0) return '0';
    if (a < 1) return Number(v.toPrecision(3)).toLocaleString('en-US', { maximumFractionDigits: 8 });
    return v.toLocaleString('en-US', { maximumFractionDigits: a >= 1000 ? 1 : a >= 10 ? 2 : 3 });
  }

  /* ---------- 공식 ---------- */
  const trap = (b, h, m) => { const A = (b + m * h) * h, P = b + 2 * h * Math.sqrt(1 + m * m), T = b + 2 * m * h; return { A, P, T, R: A / P }; };
  const manningV = (R, I, n) => Math.pow(R, 2 / 3) * Math.sqrt(I) / n;
  /** 유량에 맞는 수심(두 쪽으로 나눠 좁히기) */
  function depthFor(Q, b, m, I, n) {
    const q = (h) => { const t = trap(b, h, m); return t.A * manningV(t.R, I, n); };
    let lo = 0, hi = 1;
    while (q(hi) < Q) { hi *= 2; if (hi > 1e4) return NaN; }
    for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (q(mid) < Q) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  const slope = { k: 'I', label: '수로 기울기 I', ph: '1/3000', max: 1, maxMsg: '기울기는 1/3000 또는 0.0003처럼 넣으세요' };

  const LIST = [
    { id: 'manning', name: '수로 유량', title: '수로의 유속·유량·수심 (Manning 공식)', words: '매닝 manning 등류 유속 유량 수심 통수 통수량 통수단면 수로 개거 용수로 배수로 조도계수 경심 윤변',
      src: ['1-7.3.5', 184], formula: 'Q = A·V,  V = (1/n)·R^(2/3)·I^(1/2)', tables: [['1-7.3.5', 83, '조도계수 (라이닝·개수로)'], ['2-5.5.10', 43, '조도계수 (배수로)'], ['1-7.3.5', 85, '조도계수 (관·암거)']],
      modes: [['Q', '유량 구하기'], ['h', '수심 구하기']],
      fields: (mode) => [{ k: 'b', label: '바닥 폭 b', unit: 'm', ph: '3.5', zero: true }, mode === 'h' ? { k: 'Q', label: '유량 Q', unit: '㎥/s', ph: '0.83' } : { k: 'h', label: '수심 h', unit: 'm', ph: '0.6' },
        { k: 'm', label: '옆면 기울기 1 : m', ph: '1.5', def: '0', hint: '직사각형 수로는 0', zero: true }, slope, { k: 'n', label: '조도계수 n', ph: '0.035', max: 0.5, maxMsg: '조도계수는 0.015처럼 1보다 훨씬 작은 값입니다' }],
      run(v, mode) {
        if (v.b === 0 && v.m === 0) return { error: '바닥 폭과 옆면 기울기 가운데 하나는 0보다 커야 합니다' };
        const h = mode === 'h' ? depthFor(v.Q, v.b, v.m, v.I, v.n) : v.h;
        if (!(h > 0)) return { error: '이 값으로는 수심을 구하지 못했습니다' };
        const t = trap(v.b, h, v.m), V = manningV(t.R, v.I, v.n), Q = t.A * V, Fr = V / Math.sqrt(G * t.A / t.T);
        return { rows: [mode === 'h' ? ['수심 h', h, 'm', 1] : ['유량 Q', Q, '㎥/s', 1], ['유속 V', V, 'm/s', 1], ['통수단면적 A', t.A, '㎡'], ['윤변 P', t.P, 'm'], ['경심 R = A/P', t.R, 'm'], ['프루드수 Fr', Fr, Fr < 1 ? '(상류)' : '(사류)']],
          notes: [V > 3 ? '유속이 3.0m/s를 넘습니다 — 본문은 현장타설 개거의 허용 최대 평균유속을 3.0m/s 이하로 정합니다.' : ''] };
      } },
    { id: 'rational', name: '홍수량', title: '첨두홍수량 (합리식)', words: '합리식 첨두 홍수량 첨두홍수량 유출계수 강우강도 배수량 rational',
      src: ['5-7.3.5', 3], formula: 'Q = 0.2778·C·I·A', tables: [['5-7.3.5', 10, '평균 유출계수']],
      fields: () => [{ k: 'C', label: '유출계수 C', ph: '0.75', max: 1, maxMsg: '유출계수는 1 이하입니다' }, { k: 'I', label: '강우강도 I', unit: 'mm/hr', ph: '46.96', hint: '유달시간을 지속기간으로 하는 강우강도' }, { k: 'A', label: '유역면적 A', unit: '㎢', ph: '0.2', hint: '100ha = 1㎢ — 20/100처럼 넣어도 됩니다' }],
      run: (v) => ({ rows: [['첨두홍수량 Q', 0.2778 * v.C * v.I * v.A, '㎥/s', 1], ['비유량 Q/A', 0.2778 * v.C * v.I, '㎥/s/㎢']], notes: [v.A > 10 ? '유역이 1,000ha(10㎢)를 넘습니다 — 본문(제2편 5.5.8)은 합리식의 한계를 일반적으로 1,000ha 이하로 봅니다.' : ''] }) },
    { id: 'tc', name: '유달시간', title: '유달시간 (홍수도달시간)', words: '유달시간 도달시간 홍수도달시간 집중시간 kraven 크라벤 rziha 르지하 california 캘리포니아 유하시간',
      src: ['5-7.2.2', 19], formula: 'Tc = L / V — 유속 V는 방법마다 다름', tables: [],
      fields: () => [{ k: 'L', label: '유로연장 L', unit: 'm', ph: '2500' }, { k: 'H', label: '고저차 H', unit: 'm', ph: '20', hint: '최상류 지점과 유역 출구의 높이 차' }],
      run(v) {
        const S = v.H / v.L;
        if (S > 1) return { error: '고저차가 유로연장보다 큽니다 — 단위(m)를 확인하세요' };
        const kc = S > 3 / 400 ? Math.min(4.5, 4.592 - 0.01194 / S) : Math.max(1.6, 35151.515 * S * S - 79.393939 * S + 1.6181818);
        const k = S >= 1 / 100 ? 3.5 : S > 1 / 200 ? 3.0 : 2.1, rz = 20 * Math.pow(S, 0.6), min = (V) => v.L / V / 60;
        return { rows: [['연속형 Kraven', min(kc), '분', 1, `V = ${fmt(kc)}m/s`], ['Kraven', min(k), '분', 0, `V = ${fmt(k)}m/s${S > 1 / 200 ? ' · 주로 1/200 이하에 적용' : ''}`], ['Rziha', min(rz), '분', 0, `V = ${fmt(rz)}m/s${S < 1 / 200 ? ' · 1/200 이상에 적용' : ''}`], ['California 도로국', 60 * Math.pow(0.869 * Math.pow(v.L / 1000, 3) / v.H, 0.385), '분', 0, '산간지역의 소유역'], ['평균경사 S', S, `(1/${Math.round(1 / S).toLocaleString('en-US')})`]],
          notes: ['경사가 크게 다른 구간은 나누어 셈한 뒤 더합니다(California 공식은 더하지 않고 가중평균). 본문의 Kraven 식은 Tc를 분으로 적었지만 L(m)÷W(m/s)는 초이므로 60으로 나누었습니다.'] };
      } },
    { id: 'pump', name: '펌프 동력', title: '펌프 소요동력', words: '펌프 동력 소요동력 축동력 전동기 원동기 출력 마력 kw 양수장 배수장 양정 펌프효율',
      src: ['1-5.4.9', 3], formula: 'R(kW) = 0.163·Q·H·γ·e / (ηp·ηt)', tables: [['1-5.4.9', 9, '펌프구경과 표준효율'], ['1-5.4.9', 17, '튜블러 펌프의 효율']],
      fields: () => [{ k: 'Q', label: '양수량 Q', unit: '㎥/min', ph: '30', hint: '㎥/s이면 0.5*60처럼 넣으세요' }, { k: 'H', label: '전양정 H', unit: 'm', ph: '12' }, { k: 'p', label: '펌프효율 ηp', ph: '0.80', max: 1, maxMsg: '효율은 0.80처럼 1 이하로 넣으세요' }, { k: 't', label: '전동장치효율 ηt', ph: '0.95', def: '1', max: 1, maxMsg: '효율은 0.95처럼 1 이하로 넣으세요', hint: '직결이면 1' }, { k: 'e', label: '여유계수 e', ph: '1.15', def: '1.15', hint: '원동기 1.1~1.2, 내연기관 1.15~1.25' }, { k: 'g', label: '물의 비중 γ', ph: '1.0', def: '1' }],
      run: (v) => { const x = v.Q * v.H * v.g * v.e / (v.p * v.t); return { rows: [['소요동력', 0.163 * x, 'kW', 1], ['소요마력', 0.222 * x, 'HP'], ['여유계수·전동장치효율을 뺀 축동력', 0.163 * v.Q * v.H * v.g / v.p, 'kW']], notes: [v.e < 1 ? '여유계수가 1보다 작습니다.' : '', '소요마력은 본문 식(0.222)의 값으로 미터마력(PS, 1PS = 0.7355kW)입니다.'] }; } },
    { id: 'weir', name: '물넘이', title: '물넘이 월류량 (Francis 공식)', words: '물넘이 여수로 월류 월류량 월류수심 월류언장 웨어 위어 francis 프란시스 유량계수 방류량',
      src: ['1-4.5.6', 19], formula: 'Q = C·L·H^(3/2)', tables: [],
      modes: [['Q', '월류량 구하기'], ['L', '월류언장 구하기'], ['H', '월류수심 구하기']],
      fields: (mode) => [{ k: 'Q', label: '최대배제량 Q', unit: '㎥/s', ph: '100' }, { k: 'L', label: '월류언장 L', unit: 'm', ph: '40' }, { k: 'H', label: '월류수심 H', unit: 'm', ph: '1.2' }].filter((f) => f.k !== mode).concat({ k: 'C', label: '유량계수 C', ph: '2.0', def: '2.0', hint: '소규모·표준형 마루는 2.0~2.1' }),
      run: (v, mode) => ({ rows: [mode === 'L' ? ['월류언장 L', v.Q / (v.C * Math.pow(v.H, 1.5)), 'm', 1] : mode === 'H' ? ['월류수심 H', Math.pow(v.Q / (v.C * v.L), 2 / 3), 'm', 1] : ['최대배제량 Q', v.C * v.L * Math.pow(v.H, 1.5), '㎥/s', 1]] }) },
    { id: 'freeboard', name: '필댐 여유고', title: '필댐의 여유고', words: '여유고 필댐 도파고 파고 대안거리 풍속 smb stevenson molitor 지진파고 댐높이 제당',
      src: ['1-4.2.1', 61], formula: 'Hf = R + He + 1.0 (물넘이 게이트가 있으면 1.5), 2.0m 이상', tables: [],
      modes: [['n', '게이트 없음'], ['y', '게이트 있음']],
      fields: () => [{ k: 'V', label: '설계풍속 V', unit: 'm/s', ph: '30', def: '30', hint: '관측자료가 없으면 원칙적으로 30' }, { k: 'F', label: '대안거리 F', unit: 'm', ph: '750' }, { k: 'K', label: '설계진도 K', ph: '0.1', zero: true, max: 1, maxMsg: '설계진도는 0.1처럼 넣으세요' }, { k: 'H', label: '만수위 때 저수지 수심 H', unit: 'm', ph: '20' }, { k: 't', label: '지진주기 τ', unit: '초', ph: '1', def: '1' }, { k: 'R', label: '채택할 도파고 R', unit: 'm', opt: true, ph: '비우면 세 식의 평균' }],
      run(v, mode) {
        const f = v.F / 1000, st = 0.75 + Math.sqrt(f) / 3 - Math.pow(f, 0.25) / 4, mo = 0.762 + 0.0612 * Math.sqrt(v.V * f) - 0.27 * Math.pow(f, 0.25), smb = 0.00086 * Math.pow(v.V, 1.1) * Math.pow(v.F, 0.45);
        const R = v.R === undefined ? (st + mo + smb) / 3 : v.R, He = 0.5 * v.K * v.t / Math.PI * Math.sqrt(G * v.H), add = mode === 'y' ? 1.5 : 1.0, sum = R + He + add;
        return { rows: [['여유고 Hf', Math.max(2, sum), 'm', 1, sum < 2 ? `R + He + ${add.toFixed(1)} = ${fmt(sum)}m → 최소 2.0m` : `R + He + ${add.toFixed(1)}`], ['도파고 R', R, 'm', 0, v.R === undefined ? '세 식의 평균' : '넣은 값'], ['지진 반파고 He', He, 'm'], ['Stevenson식', st, 'm'], ['Molitor식', mo, 'm'], ['SMB식', smb, 'm']],
          notes: ['본문의 계산 예는 여기에 SMB·Saville 도표에서 읽은 값까지 넣어 평균합니다. 도표 값을 함께 쓰려면 평균을 직접 내어 ‘채택할 도파고’에 넣으세요.'] };
      } },
  ];

  /* ---------- 단위 바꾸기: [이름, 기준 단위로 곱할 값] ---------- */
  const UNITS = [
    ['면적', [['㎡', 1], ['ha', 1e4], ['㎢', 1e6], ['평', 400 / 121]]],
    ['유량', [['㎥/s', 1], ['㎥/min', 1 / 60], ['㎥/hr', 1 / 3600], ['L/s', 0.001], ['㎥/일', 1 / 86400]]],
    ['부피', [['㎥', 1], ['천㎥', 1e3], ['백만㎥', 1e6], ['L', 0.001], ['ha·m', 1e4]]],
    ['동력', [['kW', 1], ['마력(PS)', 0.7355], ['영국마력(HP)', 0.7457]]],
    ['압력', [['kPa', 1], ['MPa', 1000], ['kgf/㎠', 98.0665], ['tf/㎡', 9.80665], ['수두 m', 9.80665]]],
  ];

  /** 넣은 글(식도 됨)을 값으로. 돌려주는 값: {v, bad:{칸: 까닭}, left:[아직 빈 칸]} */
  function read(calc, mode, raw) {
    const v = {}, bad = {}, left = [];
    calc.fields(mode).forEach((f) => {
      const t = String(raw[f.k] === undefined ? f.def || '' : raw[f.k]).trim();
      if (!t) { if (!f.opt) left.push(f.label); return; }
      let x;
      try { x = evaluate(t); } catch (e) { bad[f.k] = '숫자나 식으로 넣으세요'; return; }
      if (x < 0 || (x === 0 && !f.zero)) bad[f.k] = f.zero ? '0 이상이어야 합니다' : '0보다 커야 합니다';
      else if (f.max && x > f.max) bad[f.k] = f.maxMsg;
      else v[f.k] = x;
    });
    return { v, bad, left };
  }

  /** 검색어에 맞는 계산기(많아야 2개): 낱말이 모두 이름·찾을 말에 들어 있을 때. '계산기'만 치면 전체 */
  function find(q) {
    const ws = String(q).toLowerCase().split(/\s+/).filter(Boolean), about = ws.filter((w) => !/^(계산기?|계산식|공식|구하기|산정|간단)$/.test(w));
    const asked = about.length < ws.length;
    if (!about.length) return ws.some((w) => w === '계산기') ? { all: true, list: [] } : null;
    const hit = LIST.filter((c) => { const t = c.words.split(' '); return about.every((w) => t.includes(w) || (asked && t.some((x) => x.length > 1 && w.includes(x)))); });
    return hit.length ? { list: hit.slice(0, 2) } : null;
  }

  const api = { evaluate, fmt, fmtFull, LIST, UNITS, read, find };
  if (typeof window !== 'undefined') window.KRCCalc = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
