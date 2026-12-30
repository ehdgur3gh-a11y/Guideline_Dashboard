/* 검색 엔진
   1) 키워드 뽑기: 문장이든 낱말이든 조사·어미·기능어를 걷어 내고 키워드 묶음을 만든다
   2) BM25: 드문 키워드(여유고·물받이)는 크게, 흔한 키워드(방법·설계)는 작게 친다
   3) 제목·장 제목 가중치, 시설 사전(양수장 → 제1편 제5장 …)으로 순위 보정
   띄어쓰기 무시, 동의어 확장, 절 번호 바로가기 포함. 외부 라이브러리 없음. */
(function (global) {
  'use strict';

  // 동의어 사전 — 같은 대상을 가리키는 표기. 낱말 하나가 그룹의 어느 것과 같으면 그룹 전체로 찾는다.
  // 근거: 원문 괄호 표기('속도랑(암거)', '수준점(B.M)', '간접공사비(제경비)'), 표준 용어 변경(법면→비탈면, 성토→흙쌓기),
  //       현장에서 흔히 쓰는 말(집수면적, 에이프런, 캐비테이션). 뜻이 둘인 낱말(수문=水門·水文, 제정=堤頂·制定)은 넣지 않는다.
  // 결정(2026-11-25): 계획홍수량과 설계홍수량은 원문에서 구분해 쓰므로 묶지 않는다.
  // 고친 뒤: node tests/eval_search.js, node tests/eval_paraphrase.js 로 점수가 떨어지지 않는지 확인
  const SYNONYMS = [
    // 시설·구조
    ['물넘이', '여수토', '여수로'],
    ['물받이', '에이프런', 'apron'],
    ['여유고', '여유높이'],
    ['둑마루', '댐마루'],
    ['만수위', '관리수위', 'fwl', 'f.w.l', 'fsl', 'f.s.l'],
    ['홍수위', 'hwl', 'h.w.l'],
    ['사수위', 'dwl', 'd.w.l'],
    ['필터', '휠터'],
    ['피복석', '피복사석', '사면보호사석'],
    ['암거', '속도랑'],
    ['흄관', '원심력철근콘크리트관'],
    ['가물막이', '가제당', 'coffer'],
    ['게이트', 'gate'],
    ['임펠러', '회전차'],
    ['공동현상', '캐비테이션', 'cavitation'],
    ['통수단면', '유수단면'],
    ['침윤선', '침투선', '포화선'],
    // 토공·측량·조사
    ['사면', '비탈면', '법면'],
    ['성토', '흙쌓기'],
    ['절토', '흙깎기'],
    ['터파기', '땅파기'],
    ['되메우기', '되메움'],
    ['땅고르기', '정지공사', '정지계획', '정지고', '정지토량', '정지표고'],   // 整地 — 낱말 '정지'만 넣으면 '예정지'에 걸린다
    ['수준점', 'bm', 'b.m'],
    ['측점', '거리표'],
    ['시추', '보링'],
    ['표준관입시험', 'spt', 'n치'],
    // 수문
    ['유역면적', '집수면적'],
    ['유달시간', '도달시간', '집중시간'],
    ['재현기간', '재현빈도'],
    ['첨두홍수량', '첨두유량'],
    ['퇴사량', '퇴적토사량', '토사유입량'],
    ['유량곡선', '수위유량곡선', 'rating'],
    ['가능최대홍수량', 'pmf'],
    ['가능최대강수량', 'pmp'],
    ['평균해면', '평균해수면', 'msl', 'm.s.l'],
    // 적산·경제성
    ['노임', '노무비', '노임단가', '시중노임'],
    ['간접공사비', '제경비', '간접비'],
    ['레미콘', '레디믹스트콘크리트'],
    ['일위대가', '단가산출'],
    ['내부투자수익율', '내부투자수익률', '내부수익률', 'irr'],
    // 그 밖
    ['원격감시', 'tm/tc', '원격제어'],
    ['양수량', '토출량', '펌프용량'],
    ['크기', '규모'],
  ];
  // 한쪽 방향 별칭: 현장 말·약어·소리 나는 대로 적은 외래어 → 원문 용어 (거꾸로는 넓히지 않는다 — '농도'를 찾을 때 '농로'까지 뒤지지 않게)
  const ALIAS = Object.assign(Object.create(null), {
    'tc': ['유달시간', '도달시간'], 'es': ['물가변동'], '에스컬레이션': ['물가변동'], 'npsh': ['캐비테이션', '흡입성능'], 'ttp': ['피복석', '피복사석'], '테트라포드': ['피복석', '피복사석'],
    '티센': ['thiessen'], '티센법': ['thiessen'], '펜만': ['penman'], '매닝': ['manning'], '맨닝': ['manning'], '메닝': ['manning'], '테르자기': ['terzaghi'], '스톱로그': ['stoplog'],
    '워터햄머': ['수격'], '워터해머': ['수격'], '수충격': ['수격'], '피뢰침': ['낙뢰'], '모터': ['전동기', '원동기', '소요동력'], '흡수정': ['흡입수조'], '흡입정': ['흡입수조'], '콘관': ['흄관', '콘크리트관'],
    '농로': ['농도'], '물고기길': ['어도'], '전봇대': ['전주'], '전신주': ['전주'], '겉흙': ['표토'], '모내기': ['이앙'], '트랙터': ['농기계'], '필지': ['경구'], '밀물': ['조석'], '썰물': ['조석'], '갯벌': ['간석지'],
    '토량변화율': ['체적의변화율', '체적환산계수'], '토량환산계수': ['체적환산계수'], '암거배수': ['속도랑배수'], '바닥높이': ['바닥표고'], '백호': ['굴삭기'], '백호우': ['굴삭기'], '포크레인': ['굴삭기'], '굴착기': ['굴삭기'],
    '내용연수': ['내구연한'], '내구연수': ['내구연한'], '수리계산서': ['수리계산'], '구조계산서': ['구조계산'], '예정공정표': ['공정계획'], '공정표': ['공정계획'],
    '매설깊이': ['피복토의두께', '토피두께'], '매설심도': ['피복토의두께', '토피두께'], '이음길이': ['이음및정착길이'], '겹이음': ['이음및정착길이'], '비용편익비': ['b/c'], '비용편익': ['b/c'],
    '토질주상도': ['지질주상도'], '토지보상': ['용지보상', '용지매수'], '유지관리도로': ['관리용도로'], '제잡비': ['제경비', '간접공사비'], '제잡비율': ['제경비', '간접공사비'],
    '역사이펀': ['잠관'], '역사이폰': ['잠관'], '역싸이펀': ['잠관'], '단위도': ['단위유량도'], '단위도법': ['단위유량도'], '조직용수량': ['수로손실'],
    '제수밸브': ['제수변'], '공기밸브': ['공기변'], '에어밸브': ['공기변', '공기밸브'], '단가산출서': ['단가산출', '일위대가'], '일위대가표': ['일위대가'], '수량산출서': ['수량산출'],
    '블래니': ['blaney'], '블레니': ['blaney'], '블레이니': ['blaney'], '크리들': ['criddle'], '레이어': ['layer'],
    '협잡물': ['부유물', '쓰레기'], 'pvc관': ['염화비닐관'], '수변전': ['변전', '전기설비'], '수변전설비': ['변전', '전기설비'], '클라크': ['clark'], '견적서': ['견적'], '개폐기': ['권양기'], '여방수로': ['물넘이'], '체크밸브': ['역류방지'], '역류방지밸브': ['역류방지'], '선행하중': ['프리로딩'],
    '하천점용': ['점용'], '하천점용허가': ['점용'], '점용허가': ['점용'], '재해영향평가': ['재해영향'], '주민설명회': ['의향조사'], '자리수': ['소수'], '자릿수': ['소수'],
    '캐드': ['cad'], '스케일': ['축척'], '색깔': ['색상'], '글자': ['문자'], '글씨': ['문자'],
  });
  // 여러 낱말로 된 표현 → 원문 용어 (질문을 띄어쓰기 없이 비교). 예: '펌프 용량' → 양수량
  // 셋째 값이 true면 표현을 이루는 낱말(관·매설·깊이)은 빼고 원문 용어로만 찾는다 — 낱말 하나하나는 매설계기·기준점 매설에 걸린다
  const PHRASES = [
    [['펌프용량', '펌프의용량'], '양수량'],
    [['콘크리트치기'], '타설'],
    [['전동기출력', '원동기출력', '모터출력', '전동기동력', '원동기동력', '모터동력', '펌프동력', '펌프의동력', '전동기용량', '모터용량'], '소요동력'],
    [['수로벽높이', '수로벽의높이', '수로벽체높이'], '측벽'],
    [['관매설깊이', '관의매설깊이', '관로매설깊이', '관매설심도', '관로매설심도'], '피복토', true],
    [['선의종류', '선종류', '선굵기', '선의두께'], '선의굵기'],
  ];

  // 시설·분야 사전 — 질문에 이 낱말이 있으면 해당 장(편-ch장)을 우선한다.
  const FACILITY = {
    '저수지': ['1-ch4'], '필댐': ['1-ch4'], '제당': ['1-ch4'], '댐': ['1-ch4'], '물넘이': ['1-ch4'], 'cfrd': ['1-ch4'],
    '양수장': ['1-ch5'], '펌프': ['1-ch5', '2-ch5'],
    '취입보': ['1-ch6'], '물받이': ['1-ch6'],
    '용수로': ['1-ch7'], '조절지': ['1-ch7'],
    'tm/tc': ['1-ch8'], '물관리자동화': ['1-ch8'],
    '배수개선': ['2-ch1', '2-ch4', '2-ch5'], '침수': ['2-ch4'], '외수위': ['2-ch4', '5-ch8'], '배수장': ['2-ch5'], '배수문': ['2-ch5'],
    '경지정리': ['3-ch1', '3-ch3', '3-ch4'], '구획': ['3-ch4'], '땅고르기': ['3-ch4'],
    '간척': ['4-ch1'], '방조제': ['4-ch4'], '끝막이': ['4-ch4'], '설계고조위': ['4-ch4'], '배수갑문': ['4-ch5'], '담수호': ['4-ch6'], '방수제': ['4-ch7'],
    '필요수량': ['5-ch5'], '유효우량': ['5-ch5'], '증발산': ['5-ch5'], '환경용수': ['5-ch5'], '물수지': ['5-ch6'], '필요저수량': ['5-ch6'],
    '홍수량': ['5-ch7'], '홍수유출량': ['5-ch7'], '합리식': ['5-ch7'], 'pmp': ['5-ch7'], '갈수량': ['5-ch4'], '홍수추적': ['5-ch8'], '조석': ['5-ch10'],
    '품셈': ['6-ch1'], '단가': ['6-ch4'], '단가표': ['6-ch4'], '노무비': ['6-ch2', '6-ch5'], '노임': ['6-ch2', '6-ch5'], '원가': ['6-ch5'], '관리비': ['6-ch5'], '표준시장단가': ['6-ch1'],
    '설계서': ['7-ch1'], '도면': ['7-ch2'], '표제란': ['7-ch2'], '시방서': ['7-ch3'],
  };

  // 낱말 끝에서 떼어 낼 조사·어미 (긴 것부터)
  const ENDINGS = ['하나요', '인가요', '할까요', '되나요', '했나요', '합니까', '입니까', '해야', '하는', '하면', '해서', '하기', '해요',
    '에서는', '으로는', '에서', '으로', '이란', '이랑', '하고', '까지', '부터', '에게', '이야', '이에요',
    '은', '는', '이', '가', '을', '를', '의', '에', '로', '와', '과', '도', '만', '야', '요', '해', '할', '한', '된', '될'];
  // 뜻이 거의 없는 낱말 (조사·어미를 뗀 뒤 기준)
  const STOP = new Set(['어떻게', '어떤', '무엇', '뭐', '뭐야', '언제', '몇', '왜', '어디', '누가', '할', '때', '점', '것', '수', '등', '및',
    '위한', '대한', '관련', '알려줘', '알려', '주세요', '정', '정해', '정하', '정하나', '구하는', '구하', '적어', '좀', '그', '이것', '저', '나', '우리',
    '하나', '있', '없', '되', '하', '해', '함', '경우', '방법은', '무엇을', '얼마', '얼마나']);

  // 위·아래첨자 숫자(m³, L₁)는 보통 숫자로 비교한다 — 'm3'로 찾아도 'm³'가 걸리게 (글자 수는 그대로)
  const SCRIPT_CH = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-', '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  const norm = (s) => (s || '').replace(/률/g, '율').toLowerCase().replace(/\s+/g, '').replace(/[⁰¹²³⁴-⁹⁺⁻₀-₉]/g, (c) => SCRIPT_CH[c]);
  // 두 글자 낱말은 띄어 쓴 앞뒤 낱말의 끝·처음에 걸리기 쉽다('자연 수위'의 연수, '하여 유수'의 여유) — 두 글자 넘는 낱말 뒤의 빈칸을 남긴 글에서 찾는다
  // ('여 유 고'처럼 한 자씩 띄운 말과, 줄이 바뀌며 갈라진 말은 그대로 이어서 본다)
  const TWO = /^[가-힣]{2}$/;
  const normSep = (s) => norm((s || '').replace(/([가-힣]{2})[^\S\n]+(?=[가-힣])/g, '$1\u0002'));
  /** 글에 낱말이 있는가 (표 제목 등 낱개 글용) */
  const hasWord = (text, a) => (TWO.test(a) ? normSep(text) : norm(text)).includes(a);
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // 글자 하나의 정규식: 숫자는 위·아래첨자 꼴도 ('m3' → m[3³₃]) — 찾기는 norm으로 맞추므로 강조도 같은 규칙이어야 한다
  const SCRIPT_OF = {};
  for (const [k, v] of Object.entries(SCRIPT_CH)) (SCRIPT_OF[v] = SCRIPT_OF[v] || []).push(k);
  SCRIPT_OF['율'] = ['률'];   // '할증률'로 찾아도 원문 '할증율'이 걸리고 강조되게
  const charRe = (ch) => (SCRIPT_OF[ch] ? `[${[ch, ...SCRIPT_OF[ch]].map(escapeRe).join('')}]` : escapeRe(ch));
  const termRe = (term) => Array.from(norm(term)).map(charRe).join('\\s*');
  /** 띄어쓰기가 끼어 있어도 맞도록: '여유고' → /여\s*유\s*고/ */
  const looseRe = (term) => new RegExp(termRe(term), 'gi');

  // 한 글자 낱말 뒤에서도 떼어도 되는 분명한 조사 ('폭과' → '폭'). '이'·'가'는 '높이'처럼 낱말의 일부일 수 있어 제외
  const CLEAR_JOSA = new Set(['과', '와', '은', '는', '을', '를', '의', '에', '도']);
  // 한 글자로도 뜻이 서는 말 — 두 글자 낱말은 이것일 때만 조사를 뗀다('폭과' → 폭, 그러나 '농도'·'속도'·'어도'·'정의'는 그대로)
  const ONE_CHAR = new Set('폭논밭댐보둑흙암물값표');
  const WHOLE = new Set(['단위도', '보도', '보은']);   // '보' + 조사가 아니라 그대로 한 낱말(보도블록, 보은군)
  // 소리가 비슷하거나 자판에서 이웃해 헷갈리는 글자끼리만 오타로 본다 — '대수층'을 '배수층', '슬래그'를 '슬래브'로 바꾸지 않게
  const NEAR = {
    cho: [[0, 1, 15], [3, 4, 16], [7, 8, 17], [9, 10], [12, 13, 14], [2, 5]],                                     // ㄱㄲㅋ ㄷㄸㅌ ㅂㅃㅍ ㅅㅆ ㅈㅉㅊ ㄴㄹ
    jung: [[1, 5, 3, 7], [10, 11, 15], [4, 8], [6, 12], [13, 18], [0, 4], [0, 2], [4, 6], [8, 12], [13, 17], [20, 19, 16], [18, 20, 19]],   // ㅐㅔㅒㅖ ㅙㅚㅞ ㅓㅗ ㅕㅛ ㅜㅡ ㅏㅓ ㅏㅑ ㅓㅕ ㅗㅛ ㅜㅠ ㅣㅢㅟ ㅡㅣㅢ
    jong: [[1, 2, 24, 3, 9], [7, 19, 20, 22, 23, 25], [17, 26, 18], [4, 5, 6], [8, 11, 15]],
  };
  const near = (k, a, b) => a === b || NEAR[k].some((g) => g.includes(a) && g.includes(b));
  function stripEnding(tok) {
    if (WHOLE.has(tok)) return tok;
    for (const e of ENDINGS) {
      if (!tok.endsWith(e)) continue;
      if (e === '로' && /(?:수|도|관|통|경|선|농|유|진|회)로$/.test(tok)) continue;   // '용수로'·'배수로'의 '로'는 조사가 아니다
      if (tok.length > e.length + 1 || (CLEAR_JOSA.has(e) && tok.length === 2 && ONE_CHAR.has(tok[0]))) return tok.slice(0, -e.length);
    }
    return tok;
  }

  /** 질의 → 키워드 묶음 목록. 각 묶음은 [원래 형태, 조사·어미를 뗀 형태] (같으면 하나) */
  /** 전각 문자(４.２.１, ＡＢ)를 보통 글자로 */
  const halfWidth = (s) => (s || '').replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/　/g, ' ');

  function parseQuery(q) {
    const raw = halfWidth(q).trim();
    const isQuestion = /[?？]$/.test(raw) || raw.split(/\s+/).length >= 3;
    const groups = [];
    const seen = new Set();
    // 마침표는 숫자 사이(4.2.1, 2.5m)에 있으면 남기고, 문장 부호일 때만 지운다
    // (정규식 뒤보기 '(?<!…)'는 iOS 16.3 이하에서 문법 오류라 화면 전체가 멈춘다 — 쓰지 않는다)
    const digit = (c) => c >= '0' && c <= '9';
    const cleaned = raw.replace(/(^|[^a-z])((?:[a-z]\.)+[a-z])(?![a-z])\.?/gi, (m, p, w) => p + w.replace(/\./g, '')).toLowerCase()
      .replace(/\./g, (m, i, t) => (digit(t[i - 1]) && digit(t[i + 1]) ? '.' : ' ')).replace(/[?？!,·"'“”‘’()[\]{}<>]/g, ' ');
    const toks = cleaned.split(/\s+/).filter(Boolean);
    for (const tok of toks) {
      const stripped = stripEnding(tok);
      if (STOP.has(tok) || STOP.has(stripped)) continue;
      const variants = [...new Set([tok, stripped])].filter((v) => v.length >= 1);
      // 'cn값'처럼 영문과 한글이 붙어 있으면 영문 부분도 후보로
      const latin = /^([a-z][a-z0-9/-]+)[가-힣]+$/.exec(stripped);   // 두 글자 이상만('cn값'→cn). 'n치'·'t값'의 n·t 한 글자는 본문 곳곳에 걸린다
      if (latin) variants.push(latin[1]);
      const key = variants.join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      groups.push(variants);
    }
    // 여러 낱말이면 붙여 쓴 형태도 하나의 키워드로 ('여 유 고' → 여유고, '설계 홍수량' → 설계홍수량)
    let phrase = null;
    if (toks.length > 1 && toks.length <= 4) {
      const joined = stripEnding(toks.join(''));
      if (joined.length >= 2 && !groups.some((g) => g.includes(joined))) phrase = [joined];
    }
    return { raw, terms: groups, phrase, isQuestion };
  }

  function expand(variants) {
    const alts = new Set(variants);
    const synonym = [];
    for (const v of variants) {
      if (ALIAS[v]) {
        if (v.length < 3 && /^[a-z]/.test(v)) alts.delete(v);   // 'tc'는 'TM/TC'에 걸리므로 원문 용어로만
        for (const w of ALIAS[v]) if (!alts.has(w)) { alts.add(w); synonym.push(w); }
      }
      for (const g of SYNONYMS) {
        if (g.some((w) => norm(w) === norm(v))) g.forEach((w) => { if (!alts.has(w)) { alts.add(w); synonym.push(w); } });
      }
    }
    return { term: variants[variants.length - 1], alts: [...alts], synonym };
  }

  function countIn(hay, needle) {
    if (!needle) return 0;
    let n = 0, i = hay.indexOf(needle);
    while (i >= 0) { n++; i = hay.indexOf(needle, i + needle.length); }
    return n;
  }

  const bodyFor = (s, a) => (TWO.test(a) ? s.sepBody : s.normBody);
  /** 강조할 자리인가: 두 글자 낱말이 띄어 쓴 두 낱말에 걸쳐 있으면 아니다(normSep과 같은 규칙) */
  const spans = (text, m) => /^[가-힣][^\S\n]+[가-힣]$/.test(m[0]) && /[가-힣]/.test(text[m.index - 1] || '');

  class Index {
    /** figWords: 그림 속 이름("절/블록" → [이름…], data/figs.js) — 글로 뽑히지 않는 구조 그림의 부위 이름으로도 그 절을 찾게 */
    constructor(data, figWords) {
      this.vols = data.vols;
      this.sections = [];
      this.byId = new Map();
      let lenSum = 0;
      for (const v of data.vols) {
        let chTitle = '', chId = '', l2Title = '';
        v.sections.forEach((s, i) => {
          s.vol = v.id; s.volName = v.name; s.year = v.year; s.order = i;
          if (s.level === 1) { chTitle = s.title; chId = `${v.id}-ch${s.chapter}`; l2Title = ''; }
          if (s.level === 2) l2Title = s.title;
          s.chapterId = chId;
          s.normPath = norm(`${v.name} ${chTitle} ${s.level === 3 ? l2Title : ''}`);
          s.paras = [];   // 검색 단위: [텍스트, 블록 번호, 종류]
          s.blocks.forEach((b, bi) => {
            if (b.t === 'p') { if (!b.caption_of_prev) s.paras.push([plainText(b), bi, 'p']); }   // 표 제목으로 옮긴 문단은 표 제목(cap)으로만 센다
            else if (b.t === 'table') {
              if (b.caption) s.paras.push([b.caption, bi, 'cap']);
              s.paras.push([b.cells.map(plainText).join(' '), bi, 'table']);
            } else if (b.t === 'fig' && b.caption) s.paras.push([b.caption, bi, 'fig']);
            const fw = figWords && figWords[`${s.id}/${bi}`];
            if (fw) s.paras.push([fw.join(', '), bi, 'figword']);
          });
          s.normTitle = norm(s.title);
          s.normParas = s.paras.map((p) => norm(p[0]));
          s.sepParas = s.paras.map((p) => normSep(p[0]));
          s.sepBody = s.sepParas.filter((_, i) => s.paras[i][2] !== 'figword').join('\u0001');
          s.normBody = s.normParas.filter((_, i) => s.paras[i][2] !== 'figword').join('\u0001');   // 그림 속 이름은 낱말 빈도(순위)에 넣지 않는다
          s.normFig = s.normParas.filter((_, i) => s.paras[i][2] === 'figword').join('\u0001');
          lenSum += s.normBody.length;
          this.sections.push(s);
          this.byId.set(s.id, s);
        });
      }
      this.avgLen = lenSum / Math.max(1, this.sections.length);
      this.dfCache = new Map();
    }

    /** 원문 낱말 목록(낱말 → 횟수). 붙여 쓴 말을 가르거나 오타를 고칠 때만 한 번 만든다 */
    get vocab() {
      if (this._vocab) return this._vocab;
      const m = new Map();
      const add = (text, w) => { for (const x of norm((text || '').replace(/\s+/g, '|')).split(/[^가-힣a-z0-9]+/)) if (x.length >= 2 && x.length <= 10) { m.set(x, (m.get(x) || 0) + w); const y = stripEnding(x); if (y !== x && y.length >= 2) m.set(y, (m.get(y) || 0) + w); } };
      for (const s of this.sections) { add(s.title, 5); for (const p of s.paras) add(p[0], p[2] === 'cap' ? 3 : 1); }
      for (const [w, n] of m) if (n < 2) m.delete(w);
      for (const g of SYNONYMS) for (const w of g) if (!m.has(norm(w))) m.set(norm(w), 3);
      for (const w of Object.keys(ALIAS)) if (!m.has(norm(w))) m.set(norm(w), 3);
      return (this._vocab = m);
    }

    /** '저수지여유고'처럼 붙여 쓴 말 → 원문 낱말로 가른다. 원문에 낱말로 있으면 그대로 */
    split(variants) {
      const w = norm(stripEnding(variants[0]));
      if (w.length < 3) return [variants];
      const V = this.vocab;
      if (V.has(norm(variants[0])) || V.has(w)) return [variants];
      const out = [];
      let unknown = 0;
      for (const run of (w.match(/[a-z][a-z0-9/-]*|\d[\d.,:%]*(?:년|일|월|등)?|[가-힣]+/g) || [])) {   // 한글과 숫자·영문의 경계에서 먼저 나눈다
        if (!/[가-힣]/.test(run)) { out.push(run); continue; }
        const L = run.length, best = Array(L + 1).fill(null);
        best[0] = { c: 0, p: [], u: 0 };
        for (let j = 1; j <= L; j++) for (let i = Math.max(0, j - 10); i < j; i++) {
          const x = run.slice(i, j);
          const n = V.get(x) || (x.length === 1 && ONE_CHAR.has(x) ? 3 : 0);
          if (!best[i]) continue;
          const c = best[i].c + (n ? 12 - Math.log(n) : 14 + 4 * x.length);   // 조각이 적고, 자주 쓰는 낱말일수록 좋다
          if (!best[j] || c < best[j].c) best[j] = { c, p: [...best[i].p, x], u: best[i].u + (n ? 0 : x.length) };
        }
        out.push(...best[L].p);
        unknown += best[L].u;
      }
      const parts = out.filter((x) => !STOP.has(x) && (x.length > 1 || ONE_CHAR.has(x)));
      if (parts.length < 2 || unknown > w.length * 0.4) return [variants];   // 절반 가까이 모르는 말이면 가르지 않는다(없는 말은 없다고)
      const groups = parts.map((x) => [...new Set([x, stripEnding(x)])]);
      if (this.df([w]) > 0) groups.push([w]);   // 원문에 붙은 꼴 그대로도 나오면 구절 일치로 더한다
      return groups;
    }

    /** 원문에 없는 말이고, 자모 하나만 다른 원문 낱말이 있으면 그 말로 ('방조재' → 방조제) */
    fixTypo(variants, fixed) {
      const w = variants[variants.length - 1];
      if (!/^[가-힣]{3,}$/.test(w) || this.df(expand(variants).alts.map(norm)) > 0) return variants;
      const code = (s) => Array.from(s).flatMap((ch) => { const c = ch.charCodeAt(0) - 0xAC00; return [Math.floor(c / 588), Math.floor(c / 28) % 21, c % 28]; });
      const a = code(w);
      let best = null, bn = 0;
      for (const [x, n] of this.vocab) {
        if (x.length !== w.length || n <= bn || !/^[가-힣]+$/.test(x) || stripEnding(x) !== x) continue;   // '하상의'처럼 조사가 붙은 꼴로는 고치지 않는다
        const b = code(x);
        let d = 0;
        for (let i = 0; i < a.length && d < 2; i++) if (a[i] !== b[i]) d += near(['cho', 'jung', 'jong'][i % 3], a[i], b[i]) || (i % 3 === 1 && w.length >= 4) ? 1 : 2;   // 네 글자 넘는 말은 모음 하나쯤 아무렇게나 틀려도 헷갈릴 다른 말이 드물다
        if (d === 1) { best = x; bn = n; }
      }
      if (!best) return variants;
      fixed.push([w, best]);
      return [best];
    }

    /** 원문에 없는 말과 비슷한 원문 낱말(많아야 n개) — '여유구' → 여유고, '물넘기' → 물넘이. 고쳐 찾지는 않고 '혹시?'로만 묻는다
        extra: 용어 사전 이름처럼 더 견줄 말 */
    nearWords(word, extra = [], n = 3) {
      const w0 = norm(word), forms = [...new Set([w0, norm(stripEnding(w0))])].filter((w) => /^[가-힣]{2,12}$/.test(w));   // '배소로'처럼 '로'가 조사가 아닌 말도 있어 둘 다
      if (!forms.length) return [];
      const jamo = (s) => Array.from(s).flatMap((ch) => { const c = ch.charCodeAt(0) - 0xAC00; return [['cho', Math.floor(c / 588)], ['jung', Math.floor(c / 28) % 21], ['jong', c % 28]].filter((x) => x[0] !== 'jong' || x[1]); });
      const cost = (a, b) => (a[0] === b[0] ? (a[1] === b[1] ? 0 : near(a[0], a[1], b[1]) ? 0.5 : 1) : 2);
      const out = new Map();
      const put = (x, d, freq) => { const o = out.get(x); if (!o || d < o.d) out.set(x, { x, d, freq }); };
      const tryWord = (w, A, max, x, freq) => {
        if (x === w0 || Math.abs(x.length - w.length) > 1 || !/^[가-힣]{2,}$/.test(x)) return;
        if (x.length >= 3 && w.length === x.length + 1 && w.startsWith(x)) { put(x, 1, freq); return; }   // 끝에 한 글자가 더 붙은 말
        const B = jamo(x);
        if (Math.abs(A.length - B.length) > max) return;
        let prev = B.map((_, j) => j + 1); prev.unshift(0);
        for (let i = 1; i <= A.length; i++) {
          const row = [i];
          let low = i;
          for (let j = 1; j <= B.length; j++) { row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost(A[i - 1], B[j - 1])); if (row[j] < low) low = row[j]; }
          if (low > max) return;
          prev = row;
        }
        if (prev[B.length] <= max) put(x, prev[B.length], freq);
      };
      // 이름으로 쓰는 말(용어 사전·동의어·시설)은 흔한 말로 친다 — '물넘이'처럼 '이'로 끝나는 이름이 조사로 잘려 빠지지 않게
      const names = new Set([...extra, ...SYNONYMS.flat(), ...Object.keys(FACILITY)].map(norm));
      const words = [...[...names].map((x) => [x, 40]), ...[...this.vocab].filter(([x, f]) => f >= 3 && !names.has(x) && stripEnding(x) === x)];
      for (const w of forms) {
        const A = jamo(w), max = w.length === 2 ? 0.5 : w.length === 3 ? 1 : w.length < 6 ? 1.5 : 2;
        for (const [x, f] of words) tryWord(w, A, max, x, f);
      }
      // 가까운 것 먼저, 같으면 길이·첫 글자가 같은 것, 자주 나오는 것 — 찾으면 결과가 나오는 말만
      const list = [...out.values()].sort((p, q) => p.d - q.d || (q.x.length === w0.length) - (p.x.length === w0.length) || (q.x[0] === w0[0]) - (p.x[0] === w0[0]) || q.freq - p.freq).slice(0, 8);
      const got = [];
      for (const { x } of list) { if (got.length >= n) break; if (!got.some((y) => y.startsWith(x)) && (extra.some((t) => norm(t) === x) || this.search(x).hits.length)) got.push(x); }
      return got;
    }

    /** '혹시 이 말을 찾으셨나요?' — 원문에 없는 낱말마다 [친 낱말, 비슷한 말들]. 저절로 고쳐 찾았거나 바꿔 찾은 말은 묻지 않는다 */
    didYouMean(q, extra) {
      const pq = parseQuery(q), fixed = [];
      const out = [];
      for (const v of pq.terms) {
        const g = expand(v);
        if (v[0].length < 2 || g.synonym.length || this.df(v.map(norm)) > 0) continue;
        fixed.length = 0;
        this.split(v).forEach((x) => this.fixTypo(x, fixed));
        if (fixed.length) continue;
        const near = this.nearWords(v[0], extra);
        if (near.length) out.push([v[0], near]);
      }
      return out;
    }

    /** 키워드 묶음이 들어 있는 절 수 (제목·본문) */
    df(alts) {
      const key = alts.join('|');
      if (this.dfCache.has(key)) return this.dfCache.get(key);
      let n = 0;
      for (const s of this.sections) if (alts.some((a) => s.normTitle.includes(a) || bodyFor(s, a).includes(a))) n++;
      if (!n) for (const s of this.sections) if (s.normFig && alts.some((a) => s.normFig.includes(a))) n++;   // 본문에는 없고 그림 속에만 있는 이름
      this.dfCache.set(key, n);
      return n;
    }

    /** 장·절 경로 (예: 제1편 농어촌용수 › 제4장 저수지 › 4.2 코어형 필댐) */
    path(s) {
      const v = this.vols.find((x) => x.id === s.vol);
      const parts = [`제${s.vol}편 ${s.volName}`];
      const ch = v.sections.find((x) => x.level === 1 && x.chapter === s.chapter && x.order <= s.order);
      // 부록('app')·참고문헌('ref')은 장 번호가 없으므로 제목만
      if (ch && ch !== s) parts.push(typeof ch.chapter === 'number' ? `제${ch.chapter}장 ${ch.title}` : ch.title);
      if (s.level === 3) {
        const pnum = s.num.split('.').slice(0, 2).join('.');
        for (let i = s.order - 1; i >= 0; i--) {
          const x = v.sections[i];
          if (x.level === 2 && x.num === pnum) { parts.push(`${x.num} ${x.title}`); break; }
          if (x.level === 1) break;
        }
      }
      return parts;
    }

    /** 절 번호 바로가기 (예: '4.2.1', '제1편 4.2.1') */
    byNumber(q, volFilter) {
      const m = halfWidth(q).trim().match(/^(?:제?\s*(\d)\s*편\s*)?(\d+\.\d+(?:\.\d+)?)$/);
      if (!m) return [];
      const vol = m[1] ? +m[1] : null;
      return this.sections.filter((s) => s.num === m[2] && (!vol || s.vol === vol) && (!volFilter || volFilter.has(s.vol)));
    }

    /** 자동완성 후보 */
    suggest(q, limit = 6) {
      q = halfWidth(q);
      const n = norm(q);
      if (!n) return { sections: [], synonym: null };
      const numHit = /^\d/.test(n) || /^제\d/.test(n);   // '4.2', '제1' → 절·장 번호로
      const list = [];
      for (const s of this.sections) {
        if (s.level === 1 && !s.title) continue;
        if (numHit ? norm(s.num).startsWith(n) : s.normTitle.includes(n)) list.push(s);
      }
      // 부록(사례)·참고문헌 절은 본문 절 뒤로 — '배수문'을 치면 제4편 부록의 영산강 사례보다 본문 설계 절이 먼저
      const side = (s) => (typeof s.chapter === 'number' ? 0 : 1);
      list.sort((a, b) => (side(a) - side(b)) || (a.normTitle.indexOf(n) - b.normTitle.indexOf(n)) || (a.level - b.level) || (a.vol - b.vol));
      let synonym = null;
      for (const g of SYNONYMS) {
        // 낱말을 다 쳤거나 3글자 이상 쳤을 때만 — '양수'에 '양수량' 동의어를, '여'에 '여수토' 동의어를 띄우면 헷갈린다
        const w = g.find((x) => norm(x) === n || ((n.length >= 3 || (n.length === 2 && !list.length)) && norm(x).startsWith(n)));
        if (w) { synonym = { word: w, others: g.filter((x) => x !== w) }; break; }
      }
      // 현장 말('농로')·오타('방조재')·붙여 쓴 말('저수지여유고')은 원문 말로 바꿔 제목을 찾는다
      if (!list.length && !synonym && n.length >= 2) {
        const fixed = [], w = ALIAS[n] || this.split([n]).map((v) => this.fixTypo(v, fixed)[0]).filter((x) => x !== n && x.length > 1);
        const hit = (s) => w.filter((o) => s.normTitle.includes(norm(o))).length;
        for (const s of this.sections) if (s.title && hit(s)) list.push(s);
        list.sort((a, b) => (hit(b) - hit(a)) || (side(a) - side(b)) || (a.level - b.level));
      }
      // 친 말로는 제목이 없고 동의어로는 있으면('에이프런' → 물받이) 동의어 제목을 보여 준다
      if (!list.length && synonym) {
        const others = synonym.others.map(norm);
        for (const s of this.sections) if (s.title && others.some((o) => s.normTitle.includes(o))) { list.push(s); if (list.length >= limit) break; }
      }
      return { sections: list.slice(0, limit), synonym };
    }

    /** 본문 검색. 반환: { terms, isQuestion, synonyms, titleHits, hits:[{s, score, paraIdx}], counts:{vol:절 수}, paraCounts:{vol:문단 수}, total(문단), alts, groups } */
    search(q, opts = {}) {
      const pq = parseQuery(q);
      const fixed = [];   // 고쳐 읽은 오타 [친 말, 원문 말] — 화면에 알린다
      pq.terms = pq.terms.flatMap((v) => this.split(v)).map((v) => this.fixTypo(v, fixed));
      if (pq.phrase && this.df([norm(pq.phrase[0])]) > 0) {
        // 글자를 한 자씩 띄어 쓴 경우('여 유 고')는 붙인 형태만, 아니면 붙인 형태를 키워드로 하나 더(구절 일치 가산)
        if (pq.terms.every((t) => t[0].length === 1)) pq.terms = [pq.phrase];
        else pq.terms.push(pq.phrase);
      }
      // '조도계수 표'의 '표'는 찾을 말이 아니라 '표를 찾는다'는 뜻 — 표 제목이 맞는 절을 올린다
      const wantTable = pq.terms.length > 1 && pq.terms.some((v) => v[0] === '표');
      if (wantTable) pq.terms = pq.terms.filter((v) => v[0] !== '표');
      // 여러 낱말 표현(PHRASES)이 질문에 있으면 원문 용어를 키워드로 더한다
      const nq = norm(halfWidth(q));
      const groups = pq.terms.map(expand);
      for (const [phr, target, only] of PHRASES) {
        const said = phr.find((x) => nq.includes(norm(x)));
        if (!said) continue;
        if (only) for (let i = groups.length - 1; i >= 0; i--) if (groups[i].alts.some((a) => norm(said).includes(norm(a)))) { groups.splice(i, 1); pq.terms.splice(i, 1); }
        if (groups.some((g) => g.alts.some((a) => norm(a) === norm(target)))) continue;   // 이미 같은 키워드가 있음('펌프용량'을 붙여 쓴 경우)
        const g = expand([target]);
        // '동의어 포함'에는 원문 용어(양수량)를 보이고, 사용자가 쓴 표현(펌프용량)은 뺀다
        g.synonym = g.alts.filter((a) => !phr.some((x) => norm(x) === norm(a)));
        pq.terms.push([target]);
        groups.push(g);
      }
      const volFilter = opts.vols && opts.vols.size ? opts.vols : null;
      const bodyOnly = opts.scope === 'body';   // 검색 범위 '본문': 제목·경로 가중치 없이 본문 글만
      const N = this.sections.length;
      const k1 = 1.2, b = 0.75;
      const all = groups.map((g, gi) => {
        const alts = g.alts.map(norm).filter(Boolean);
        const df = this.df(alts);
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const chapters = new Set(alts.flatMap((a) => FACILITY[a] || []));
        // 화면에 보일 키워드: 원래 낱말이 원문에 있으면 그대로('물넘이'), 없으면 조사를 뗀 형태('여유고는' → '여유고')
        const variants = pq.terms[gi];
        const dfOrig = variants.length > 1 ? this.df([norm(variants[0])]) : 0;
        const dfStrip = this.df([norm(variants[variants.length - 1])]);
        const term = variants.length > 1 && dfOrig >= dfStrip * 0.8 ? variants[0] : variants[variants.length - 1];
        const swapped = df > 0 && g.synonym.length > 0 && this.df(variants.map(norm)) === 0;   // 친 말은 원문에 없고 별칭·동의어로만 찾은 것
        return { ...g, term, nalts: alts, df, idf, chapters, swapped };
      });
      const missing = all.filter((g) => !g.df).map((g) => g.term);   // 원문에 없는 말
      const G = all.filter((g) => g.df > 0);
      // 흔한 낱말(절의 30% 이상에 나오는 것)만으로는 결과를 만들지 않는다
      const informative = G.filter((g) => g.df < N * 0.3);
      const needInformative = informative.length > 0;
      const maxIdf = G.reduce((m, g) => m + g.idf, 0) || 1;

      const counts = {};      // 편별 일치 절 수
      const paraCounts = {};  // 편별 일치 문단 수
      const hits = [];
      const titleHits = [];
      let total = 0;
      for (const s of this.sections) {
        let score = 0, matchedIdf = 0, informativeHit = false, matched = false, titleAll = G.length > 0 && !missing.length;
        const paraScore = new Map();
        for (const g of G) {
          const inTitle = !bodyOnly && g.nalts.some((a) => s.normTitle.includes(a));
          const inPath = !bodyOnly && g.nalts.some((a) => s.normPath.includes(a));
          const tf = g.nalts.reduce((m, a) => Math.max(m, countIn(bodyFor(s, a), a)), 0) || (s.normFig && g.nalts.some((a) => s.normFig.includes(a)) ? 1 : 0);
          titleAll = titleAll && inTitle;
          if (!tf && !inTitle) {   // 장·절 경로에 있는 말도 맞은 것으로 친다(제4장 방조제 › '제체의 침하')
            if (inPath) { matchedIdf += g.idf; score += g.idf * 0.6; }
            continue;
          }
          matched = true;
          matchedIdf += g.idf;
          if (g.df < N * 0.3) informativeHit = true;
          const tfn = tf ? (tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * s.normBody.length) / this.avgLen)) : 0;
          score += g.idf * (tfn + (inTitle ? 2.2 : 0) + (inPath ? 0.6 : 0));
          if (g.chapters.has(s.chapterId)) score += 1.2;
          s.normParas.forEach((np, i) => { if (g.nalts.some((a) => (TWO.test(a) ? s.sepParas[i] : np).includes(a))) paraScore.set(i, (paraScore.get(i) || 0) + g.idf); });
        }
        if (!matched || (needInformative && !informativeHit)) continue;
        if (wantTable) for (const g of G) if (s.paras.some((p, i) => p[2] === 'cap' && g.nalts.some((a) => (TWO.test(a) ? s.sepParas : s.normParas)[i].includes(a)))) score += g.idf * 1.5;
        // 키워드를 많이 덮을수록 가산 (드문 키워드 비중 기준)
        score *= 0.3 + 0.7 * (matchedIdf / maxIdf);   // 평가 세트로 비교해 고른 값 (0.5/0.5·거듭제곱보다 좋음)
        // 참고문헌·부록(설계 사례 보고서)은 본문 기준보다 뒤에
        if (s.chapter === 'app' || s.chapter === 'ref') score *= 0.7;
        const stub = (i) => (s.paras[i][2] === 'p' && s.normParas[i].length < 25 ? 1 : 0);   // '가. 허드슨 공식' 같은 짧은 머리글은 문장 뒤로
        const uniq = [...paraScore.keys()].sort((x, y) => (paraScore.get(y) - paraScore.get(x)) || (stub(x) - stub(y)) || (x - y));
        counts[s.vol] = (counts[s.vol] || 0) + 1;
        paraCounts[s.vol] = (paraCounts[s.vol] || 0) + Math.max(uniq.length, 1);
        if (volFilter && !volFilter.has(s.vol)) continue;
        total += Math.max(uniq.length, 1);
        if (titleAll && s.level > 1) titleHits.push(s);
        hits.push({ s, score, paraIdx: uniq });
      }
      hits.sort((x, y) => y.score - x.score || x.s.vol - y.s.vol || x.s.order - y.s.order);
      titleHits.sort((x, y) => hits.findIndex((h) => h.s === x) - hits.findIndex((h) => h.s === y));
      return {
        missing, fixed, swapped: G.filter((g) => g.swapped).map((g) => [g.term, g.synonym.filter((w) => this.df([norm(w)]) > 0)]), terms: G.map((g) => g.term), isQuestion: pq.isQuestion,
        synonyms: [...new Set(G.flatMap((g) => g.synonym))],
        titleHits: titleHits.slice(0, 3), hits, counts, paraCounts, total,
        alts: G.flatMap((g) => g.alts),
        groups: G.map((g) => ({ nalts: g.nalts, idf: g.idf, informative: g.df < N * 0.3 })),
      };
    }

    /** 결과 하나의 미리보기 문장 (최대 n개) */
    snippets(hit, alts, n = 2) {
      const s = hit.s;
      const out = [];
      for (const i of hit.paraIdx) {
        const [text, , kind] = s.paras[i];
        out.push({ html: highlight(cut(text, alts), alts), kind });
        if (out.length >= n) break;
      }
      return out;
    }
  }

  /** 검색어 주변만 잘라내기 */
  function cut(text, alts, radius = 70) {
    let pos = -1;
    for (const a of alts) {
      const re = looseRe(a);
      let m = re.exec(text);
      while (m && m[0] && spans(text, m)) { re.lastIndex = m.index + 1; m = re.exec(text); }
      if (m && (pos < 0 || m.index < pos)) pos = m.index;
    }
    if (pos < 0 || text.length <= radius * 2) return text.length > radius * 2 ? text.slice(0, radius * 2) + '…' : text;
    const start = Math.max(0, pos - radius);
    return (start > 0 ? '…' : '') + text.slice(start, pos + radius) + (pos + radius < text.length ? '…' : '');
  }

  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** 검색어를 <mark>로 감싸고 나머지는 이스케이프한다.
   *  원래 글에서 찾은 뒤 조각마다 이스케이프 — 이스케이프한 뒤 찾으면 't'가 '&lt;' 안을 맞혀 '&l<mark>t</mark>;'처럼 깨진다 */
  function highlight(text, alts) {
    text = text || '';
    const terms = (alts || []).filter((a) => norm(a).length > 0).sort((a, b) => norm(b).length - norm(a).length);
    if (!terms.length) return escapeHtml(text);
    const re = new RegExp(terms.map(termRe).join('|'), 'gi');
    let out = '', last = 0, m;
    while ((m = re.exec(text))) {
      if (!m[0]) { re.lastIndex++; continue; }
      if (spans(text, m)) { re.lastIndex = m.index + 1; continue; }
      out += escapeHtml(text.slice(last, m.index)) + `<mark>${escapeHtml(m[0])}</mark>`;
      last = m.index + m[0].length;
    }
    return out + escapeHtml(text.slice(last));
  }

  /** 문단·셀의 글: 수식은 HWP 수식 스크립트 대신 읽을 수 있는 한 줄 글로 ('I over2' → 'I/2'). eq.js가 없으면 원래 글 */
  const SUP_CH = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', o: '°', '。': '°' };   // 위첨자 o·。 = 각도
  /** 위첨자 글 → ³처럼 (모든 글자를 바꿀 수 있을 때만, 아니면 '^(…)') */
  const supText = (t) => ([...t].every((c) => SUP_CH[c]) ? [...t].map((c) => SUP_CH[c]).join('') : `^(${t})`);
  function plainText(b) {
    const E = global.KRCEq;
    if (!b.runs || (!(E && E.toText) && b.runs.some((r) => r.eq != null))) return b.text;
    return b.runs.map((r) => {
      if (typeof r === 'string') return r;
      if (r.eq != null) return ' ' + E.toText(r.eq) + ' ';
      if (r.sup != null) return supText(r.sup);
      return r.sub;                                   // 아래첨자는 글자 그대로 (hw, L1)
    }).join('').replace(/ {2,}/g, ' ').trim();
  }

  global.KRCSearch = { Index, plainText, parseQuery, norm, hasWord, highlight, escapeHtml, SYNONYMS, PHRASES, FACILITY };
})(typeof window !== 'undefined' ? window : globalThis);
