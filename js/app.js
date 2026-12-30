/* 조사설계실무요령 대시보드 — 화면 (해시 라우팅, 외부 라이브러리 없음) */
(function () {
  'use strict';
  const D = window.KRC_DATA;
  const S = window.KRCSearch;
  const E = window.KRCEq;
  const idx = new S.Index(D, window.KRC_FIGWORDS);
  const esc = S.escapeHtml;
  const app = document.getElementById('app');
  const ORG = '한국농어촌공사';
  // 기능 스위치 — ask: 질문 답변 화면(원문 발췌·AI 답변). 지금은 꺼 둔다(2026-11-25 결정).
  // true로 바꾸면 홈 버튼, 결과 탭, 자동완성, 결과 오른쪽 카드에 질문 입구가 다시 나타난다.
  const FEATURES = { ask: false };
  // 오프라인(sw.js): 올릴 때 tools/publish_gh_pages.sh가 true로 바꾼다. 개발·사내 서버에서는 고친 파일이 바로 보이게 끈다
  const OFFLINE = true;
  const PDF_MB = { 1: 19, 2: 8, 3: 1.3, 4: 24, 5: 3.5, 6: 6.4, 7: 2.5 };   // web/pdf/<편>.pdf 크기(원문 쪽 '크게 보기'의 PDF 단추에 알림)
  const SOURCE_LINE = '데이터 출처: 한국농어촌공사 조사설계실무요령 — ' + summarizeYears();

  /* ---------------- 아이콘 ---------------- */
  const I = {
    search: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    spark: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/></svg>',
    ask: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M9.5 9a2.5 2.5 0 1 1 3.2 2.4c-.5.2-.7.6-.7 1.1M12 14.5v.01"/></svg>',
    copy: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    doc: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/></svg>',
    link: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    print: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
    up: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
    flow: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M6.5 8v5h11v3"/></svg>',
    table: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/></svg>',
    list: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    img: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/></svg>',
    text: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18L9 6l5 12M5.8 14h6.4M15 18l3-7 3 7M15.9 16h4.2"/></svg>',
    info: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7A5A00" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.5"/></svg>',
    phone: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h3l2 5-2.5 1.8a12 12 0 0 0 5.7 5.7L16 13l5 2v3a3 3 0 0 1-3.2 3A16.5 16.5 0 0 1 3 6A3 3 0 0 1 6 3z"/></svg>',
    star: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    starOn: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    calc: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/></svg>',
    bookmark: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    back: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    dots: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
    outline: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    share: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/></svg>',
    x: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    clock: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    book: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
    home: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/></svg>',
    cube: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>',
    dam: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6 20l4-11h4l4 11"/><path d="M3 14c2-1.3 3.5-1.3 5 0"/></svg>',
    check: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  };
  const fac = (d) => `<svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const FACILITIES = [
    ['저수지', '1-ch4', '<path d="M4 30h32"/><path d="M14 30l6-16h6l6 16"/><path d="M4 22c2-1.5 4-1.5 6 0s4 1.5 6 0"/><path d="M4 26c2-1.5 4-1.5 6 0s4 1.5 6 0"/>'],
    ['양수장', '1-ch5', '<rect x="6" y="16" width="16" height="16" rx="1"/><path d="M6 16l8-6 8 6"/><path d="M22 24h6v-12h6"/><path d="M31 9l3 3-3 3"/>'],
    ['취입보', '1-ch6', '<path d="M4 22c3-2 6-2 9 0"/><path d="M4 27c3-2 6-2 9 0"/><rect x="15" y="18" width="6" height="14" rx="1"/><path d="M23 28c3-2 6-2 9 0s4 1.5 4 1.5"/><path d="M4 32h32"/>'],
    ['용수로', '1-ch7', '<path d="M6 12v18h28V12"/><path d="M10 12v14h20V12"/><path d="M12 20c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 4-1.5"/>'],
    ['배수개선', '2-ch1', '<path d="M4 26h20"/><path d="M8 26v-6h12v6"/><path d="M24 22h8v12"/><path d="M28 30l4 4 4-4"/><path d="M12 13c1.5-2.5 2.5-4 2.5-4S17 12 17 13.5a2.5 2.5 0 0 1-5 0z"/>'],
    ['경지정리', '3-ch1', '<rect x="6" y="8" width="12" height="10"/><rect x="22" y="8" width="12" height="10"/><rect x="6" y="22" width="12" height="10"/><rect x="22" y="22" width="12" height="10"/>'],
    ['방조제', '4-ch4', '<path d="M4 9c2.5-2 5-2 7.5 0s5 2 7.5 0 5-2 7.5 0 5 2 7.5 0"/><path d="M4 15c2.5-2 5-2 7.5 0s5 2 7.5 0 5-2 7.5 0 5 2 7.5 0"/><path d="M4 20h32"/><path d="M4 25h32v9H4z"/><path d="M16 25v9M28 25v9"/>'],   // 위에서 본 모양: 바다 · 둑 · 간척 농지(저수지 그림과 헷갈리지 않게)
    ['배수갑문', '4-ch5', '<rect x="6" y="8" width="6" height="24"/><rect x="28" y="8" width="6" height="24"/><path d="M12 12h16v10H12z"/><path d="M20 6v6"/><path d="M12 28c3-2 5-2 8 0s5 2 8 0"/>'],
    ['담수호', '4-ch6', '<ellipse cx="20" cy="22" rx="15" ry="9"/><path d="M13 22c2-1.5 4-1.5 6 0s4 1.5 6 0"/><path d="M14 9l2 3M20 7v4M26 9l-2 3"/>'],
    ['수문(水文)', '5-ch1', '<path d="M12 22a7 7 0 1 1 3-13.3A8 8 0 0 1 30 12a5 5 0 0 1-1 10z"/><path d="M14 27l-2 4M21 27l-2 4M28 27l-2 4"/>'],
    ['품셈·적산', '6-ch1', '<rect x="9" y="5" width="22" height="30" rx="2"/><rect x="13" y="9" width="14" height="6"/><path d="M14 21h2M19 21h2M24 21h2M14 26h2M19 26h2M24 26h2M14 31h2M19 31h2M24 31h2"/>'],
    ['설계서·도면', '7-ch1', '<path d="M10 5h14l6 6v24H10z"/><path d="M24 5v6h6"/><path d="M14 18h12M14 23h12M14 28h8"/>'],
  ];

  function summarizeYears() {
    const by = {};
    D.vols.forEach((v) => { (by[v.year] = by[v.year] || []).push(v.id); });
    return Object.keys(by).sort((a, b) => b - a).map((y) => `제${by[y].join('·')}편 ${y}년`).join(', ') + ' 개정';
  }

  /* ---------------- 설정·도구 ---------------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장 불가 환경 */ } },
  };
  document.documentElement.dataset.scale = store.get('krc.scale', '0');

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), Math.max(1800, msg.length * 110));   // 긴 알림은 읽을 만큼 오래
  }
  async function copyText(text, msg) {
    // 사내망 http:// 주소에서는 브라우저가 클립보드 API를 막는다(https·localhost만 허용) → 예전 방식으로 복사하고, 그것도 안 되면 알린다
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch (e) {
      const back = document.activeElement;   // 복사 뒤 초점을 누른 단추로 되돌린다(임시 글상자를 지우면 초점이 맨 앞으로 간다)
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      ta.remove();
      if (back && back.isConnected && back.focus) back.focus({ preventScroll: true });
    }
    toast(ok ? (msg || '복사했습니다') : '복사하지 못했습니다 — 글을 직접 선택해 복사하세요');
  }
  const volOf = (s) => D.vols.find((v) => v.id === s.vol);
  /* ---------------- 원문 쪽 창: 본문 옆(넓은 화면)·화면 전체(태블릿·폰)에 원문 쪽 그림 ---------------- */
  const canPane = (s) => !!(s && s.pdf && volOf(s).pdf_img);
  const pad3 = (n) => String(n).padStart(3, '0');
  const pane = { s: null, lo: 0, hi: 0, cur: 0 };
  // '크게 보기': 쪽 하나를 화면 가득. 폭 880px(맞춤) → 원본 1,100px → 1,650px
  const DETAIL_W = [880, 1100, 1650];
  const detail = { fig: '', p: 0, z: 0, back: null };
  // 넓은 화면에서는 열어 둔 상태를 기억해 다른 절로 가도 계속 보여 준다(폰은 화면을 가리므로 누를 때만)
  const paneWanted = () => wide(1100) && store.get('krc.pdfpane', '0') === '1';
  /** 절이 걸친 PDF 쪽: 이 절 시작 쪽 ~ 다음 절 시작 쪽(최대 8쪽) */
  function sectionRange(s) {
    const secs = volOf(s).sections;
    let end = s.pdf;
    for (let i = s.order + 1; i < secs.length; i++) if (secs[i].pdf) { end = Math.max(s.pdf, secs[i].pdf); break; }
    return [s.pdf, Math.min(end, s.pdf + 7)];
  }
  /** 쪽 이름: 인쇄 쪽(목차 쪽 번호와 같은 것)을 먼저, PDF 쪽을 뒤에 */
  // 인쇄 쪽: 쪽 그림 아래 번호를 읽어 둔 편(vol.printed)은 그 값, 아니면(제5·6편) 절 쪽과 PDF 쪽의 차이로 계산
  function printedAt(s, p) {
    const v = volOf(s);
    if (v && v.printed) return v.printed[p - 1] || 0;
    const x = s.page && !s.pdf_approx ? p - (s.pdf - s.page) : 0;
    return x > 0 ? x : 0;
  }
  function pageLabel(s, p) {
    const printed = printedAt(s, p);
    return printed > 0 ? `인쇄 ${printed}쪽 · PDF ${p}쪽` : `PDF ${p}쪽`;
  }
  const printedOf = (s, p) => printedAt(s, p) || p;
  function paneEl() { return app.querySelector('.pdfpane'); }
  function setToggle(on) {
    app.querySelectorAll('[data-act="pdf-toggle"]').forEach((b) => {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('on', on);
      b.querySelector('span').innerHTML = `원문 쪽<span class="lg"> ${on ? '닫기' : '보기'}</span>`;   // 폰 단추 줄에서는 '원문 쪽'만
    });
  }
  function paneFigures() {
    const s = pane.s, v = volOf(s), im = v.pdf_img;
    const out = [];
    for (let p = pane.lo; p <= pane.hi; p++) {
      out.push(`<figure class="pp-page" data-page="${p}"><button type="button" class="pp-zoomable" data-act="pp-detail" data-page="${p}" aria-label="${esc(pageLabel(s, p))} 크게 보기"><img src="pdf-img/${v.id}/${pad3(p)}.webp" width="${im.w}" height="${im.h}" loading="lazy" decoding="async" alt="원문 ${esc(pageLabel(s, p))}"></button><figcaption>${esc(pageLabel(s, p))}${p === s.pdf ? ' · 이 절 시작' : ''}</figcaption></figure>`);
    }
    return out.join('');
  }
  function paneSetCur(p) {
    pane.cur = p;
    const el = paneEl();
    if (!el) return;
    const s = pane.s;
    el.querySelector('[data-pp="label"]').textContent = `제${s.vol}편 · ${pageLabel(s, p)}${s.pdf_approx ? ' · 쪽은 앞 절 기준 어림값' : ''}`;
    el.querySelector('[data-act="pp-prev"]').disabled = p <= 1;
    el.querySelector('[data-act="pp-next"]').disabled = p >= volOf(s).pdf_pages;
    el.querySelectorAll('.pp-page').forEach((f) => f.classList.toggle('cur', +f.dataset.page === p));
  }
  function paneScrollTo(p, smooth) {
    const el = paneEl();
    if (!el) return;
    const body = el.querySelector('.pp-body');
    const fig = body.querySelector(`.pp-page[data-page="${p}"]`);
    if (fig) {
      const top = fig.offsetTop - body.offsetTop - 8;
      if (smooth && body.scrollTo) { pane.autoScroll = Date.now() + 800; body.scrollTo({ top, behavior: 'smooth' }); } else body.scrollTop = top;
    }
    paneSetCur(p);
  }
  function paneEnsure(p) {   // p쪽이 창에 없으면 앞뒤로 이어 붙인다
    const total = volOf(pane.s).pdf_pages;
    p = Math.max(1, Math.min(total, p));
    if (p < pane.lo || p > pane.hi) {
      pane.lo = Math.min(pane.lo, p);
      pane.hi = Math.max(pane.hi, p);
      paneEl().querySelector('.pp-body').innerHTML = paneFigures();
    }
    return p;
  }
  function openPane(s, focusPage) {
    const main = app.querySelector('main.page');
    if (!main || !canPane(s)) return;
    closePane(true);
    const [a, b] = sectionRange(s);
    const f = focusPage || a;
    Object.assign(pane, { s, lo: Math.min(a, f), hi: Math.max(b, f), cur: f });
    const modal = !wide(1100);
    const el = document.createElement('aside');
    el.className = 'pdfpane';
    el.setAttribute('aria-label', '원문 쪽');
    if (modal) { el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); }
    el.innerHTML = `<div class="pp-resize" role="separator" aria-orientation="vertical" aria-label="원문 창 폭 조절 (←·→, Home은 기본 폭)" aria-valuemin="${PANE_MIN}" tabindex="0" title="끌어서 폭 조절 · 두 번 누르면 기본 폭"></div>
      <div class="pp-head">
        <div class="pp-title"><strong>원문 쪽</strong><span class="muted" data-pp="label"></span></div>
        <span class="pp-tools">
          <button type="button" class="icon-btn" data-act="pp-prev" aria-label="이전 쪽">‹</button>
          <button type="button" class="icon-btn" data-act="pp-next" aria-label="다음 쪽">›</button>
          <button type="button" class="btn pp-detail" data-act="pp-detail" title="지금 보는 쪽을 크게 봅니다">크게 보기</button>
          <button type="button" class="icon-btn" data-act="pp-close" aria-label="원문 쪽 닫기">✕</button>
        </span>
      </div>
      <p class="pp-hint">쪽을 누르면 크게 볼 수 있습니다</p>
      <div class="pp-body">${paneFigures()}</div>`;
    main.appendChild(el);
    main.classList.add('with-pdf');
    paneApplyWidth();
    const grip = el.querySelector('.pp-resize');
    grip.addEventListener('pointerdown', paneResizeStart);
    grip.addEventListener('dblclick', () => { store.set('krc.pdfpaneW', '0'); paneApplyWidth(); });
    grip.addEventListener('keydown', paneResizeKey);
    // 창 높이가 바뀌면(크기 바꾸기·최대화·브라우저 확대) 쪽 맞춤 폭을 다시 — 원문 창 높이를 직접 지켜본다
    if (window.ResizeObserver) {
      let lastH = 0;
      new ResizeObserver((entries) => {
        const h = Math.round(entries[0].contentRect.height);
        if (Math.abs(h - lastH) > 1) { lastH = h; paneApplyWidth(); }
      }).observe(el);
    }
    document.documentElement.classList.toggle('pdf-modal', modal);
    const body = el.querySelector('.pp-body');
    const manual = () => { pane.manualUntil = Date.now() + 4000; };
    body.addEventListener('wheel', manual, { passive: true });
    body.addEventListener('touchstart', manual, { passive: true });
    body.addEventListener('keydown', manual);
    body.addEventListener('scroll', () => {   // 보고 있는 쪽을 머리줄에 표시
      const top = body.scrollTop + body.offsetTop + 40;
      let cur = pane.lo;
      body.querySelectorAll('.pp-page').forEach((fig) => { if (fig.offsetTop <= top) cur = +fig.dataset.page; });
      if (cur !== pane.cur) paneSetCur(cur);
    }, { passive: true });
    paneScrollTo(f);
    requestAnimationFrame(() => paneScrollTo(f));   // 그림 자리 높이가 잡힌 뒤 한 번 더
    setToggle(true);
    if (modal) { pushLayer('pane'); el.querySelector('[data-act="pp-close"]').focus(); }
    requestAnimationFrame(markWide);   // 본문 폭이 줄었으니 '옆으로 밀어 보세요' 안내를 다시
  }
  /* 원문 창 폭 — 기본은 '쪽 하나가 창 높이에 통째로 들어가는 가장 큰 폭', 왼쪽 가장자리를 끌면 바꾸고 기억(두 번 누르면 기본) */
  const PANE_MIN = 300;
  // 원문 창 최대 폭: 화면의 60%이되, 목차·여백(약 330px)과 본문(최소 560px)이 들어갈 자리는 남긴다 — 1100~1400px 노트북에서 본문이 폰보다 좁아지지 않게
  const paneMax = () => Math.max(PANE_MIN, Math.min(Math.round(window.innerWidth * 0.6), window.innerWidth - 330 - 560));
  function paneFitWidth() {
    const el = paneEl();
    const im = volOf(pane.s).pdf_img;
    const head = el.querySelector('.pp-head').offsetHeight;
    const capEl = el.querySelector('.pp-page figcaption');
    const cap = (capEl ? capEl.offsetHeight : 38) + 4, pad = 28, border = 2, scrollbar = 14;   // 쪽 아래 글줄, 창 안쪽 여백, 테두리, 스크롤 막대
    const availH = window.innerHeight - 24 - head - pad - cap - border;
    return Math.round(availH * (im.w / im.h) + pad + border + scrollbar);
  }
  function paneApplyWidth() {
    const el = paneEl();
    if (!el || !wide(1100)) { if (el) el.style.flexBasis = ''; return; }
    const saved = +store.get('krc.pdfpaneW', '0');
    let w = 0;
    for (let i = 0; i < 2; i++) {   // 폭이 바뀌면 머리줄 높이도 바뀌므로 한 번 더 맞춘다
      w = Math.max(PANE_MIN, Math.min(paneMax(), saved || paneFitWidth()));
      el.style.flexBasis = `${w}px`;
      if (saved) break;
    }
    const h = el.querySelector('.pp-resize');
    if (h) { h.setAttribute('aria-valuenow', String(w)); h.setAttribute('aria-valuemax', String(paneMax())); }
  }
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { paneModeSync(); paneApplyWidth(); }, 120); });
  /* 창 크기가 1100px를 넘나들면(창 줄이기, 태블릿 돌리기) 원문 창 방식도 맞춘다.
     옆 창 → 좁아짐: 전체 화면으로 덮지 않고 닫는다(단추로 다시 연다). 전체 화면 → 넓어짐: 옆 창으로 다시 연다. */
  function paneModeSync() {
    const el = paneEl();
    if (!el || detailEl()) return;
    const wasModal = el.getAttribute('role') === 'dialog';
    const nowModal = !wide(1100);
    if (wasModal === nowModal) return;
    const { s, cur } = pane;
    closePane(true);
    if (nowModal) { setToggle(false); return; }
    dropLayer('pane');
    openPane(s, cur);
  }
  function paneResizeStart(e) {
    const el = paneEl();
    if (!el || e.button !== 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    document.documentElement.classList.add('pp-resizing');
    const right = el.getBoundingClientRect().right;
    const move = (ev) => {
      const w = Math.max(PANE_MIN, Math.min(paneMax(), Math.round(right - ev.clientX)));
      el.style.flexBasis = `${w}px`;
      handle.setAttribute('aria-valuenow', String(w));
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('pp-resizing');
      store.set('krc.pdfpaneW', String(Math.round(el.getBoundingClientRect().width)));
      markWide();
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up, { once: true });
    handle.addEventListener('pointercancel', up, { once: true });
  }
  function paneResizeKey(e) {   // 키보드: ←·→ 40px씩, Home=기본 폭
    const el = paneEl();
    if (!el) return;
    if (e.key === 'Home') { store.set('krc.pdfpaneW', '0'); paneApplyWidth(); e.preventDefault(); return; }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const w = Math.max(PANE_MIN, Math.min(paneMax(), el.getBoundingClientRect().width + (e.key === 'ArrowLeft' ? 40 : -40)));
    store.set('krc.pdfpaneW', String(Math.round(w)));
    paneApplyWidth();
  }

  /* 겹쳐 뜨는 창(폰의 원문 쪽 창, 크게 보기)은 폰·브라우저의 '뒤로'로 닫힌다.
     열 때 같은 주소로 기록을 하나 쌓고(hashchange가 안 나므로 화면은 다시 그리지 않는다), 뒤로 가면 popstate에서 닫는다.
     ✕로 닫으면 쌓았던 기록을 history.back()으로 거둔다. */
  const layers = [];   // 쌓은 겹창 이름: 'pane' | 'detail'
  function pushLayer(name) {
    try { history.pushState(Object.assign({}, history.state, { layer: name }), ''); layers.push(name); } catch (e) { /* 무시 */ }
  }
  function dropLayer(name) {   // ✕·Esc로 닫을 때: 쌓은 기록을 거둔다
    if (layers[layers.length - 1] === name) { layers.pop(); skipPop++; history.back(); }
  }
  let skipPop = 0;
  let afterPop = null;   // 겹창 기록을 거둔 뒤(뒤로 간 다음) 할 일 — 시트에서 다른 절·자리로 갈 때
  window.addEventListener('popstate', () => {
    if (skipPop) { skipPop--; if (afterPop) { const f = afterPop; afterPop = null; f(); } return; }
    const top = layers.pop();
    if (top === 'detail' && detailEl()) closeDetail();
    else if (top === 'pane' && paneEl()) { holdPlace(null, () => closePane()); }
    else if (top === 'sheet' && sheetEl()) { closeSheet(); }
  });

  /* 크게 보기: 쪽 하나를 화면 가득 — 이전·다음(←·→), 크기 3단계, PDF로 열기, 닫기(Esc) */
  const detailEl = () => app.querySelector('.pdfzoom');
  function detailShow() {
    const el = detailEl(), s = pane.s, v = volOf(s), p = detail.p;
    el.querySelector('[data-pz="label"]').textContent = `제${s.vol}편 · ${pageLabel(s, p)}`;
    const img = el.querySelector('img');
    img.src = `pdf-img/${v.id}/${pad3(p)}.webp`;
    img.alt = `원문 ${pageLabel(s, p)}`;
    img.style.width = detail.z ? `${DETAIL_W[detail.z]}px` : '';
    if (v.pdf_img) img.style.aspectRatio = `${v.pdf_img.w} / ${v.pdf_img.h}`;   // 그림을 받기 전에도 높이를 알아야 누른 곳으로 스크롤할 수 있다
    img.classList.toggle('fit', !detail.z);
    const pz = el.querySelector('.pz-pdf');
    pz.href = `pdf/${s.vol}.pdf#page=${p}`;
    // 편 PDF 전체를 받는다(제4편 24MB) — 폰 데이터로 모르고 받지 않게 크기를 알린다
    pz.title = `제${s.vol}편 원문 PDF 전체(약 ${PDF_MB[s.vol]}MB)를 새 창에서 엽니다`;
    pz.setAttribute('aria-label', `PDF로 열기 (약 ${PDF_MB[s.vol]}MB)`);
    el.querySelector('[data-act="pz-prev"]').disabled = p <= 1;
    el.querySelector('[data-act="pz-next"]').disabled = p >= v.pdf_pages;
    el.querySelector('[data-act="pz-out"]').disabled = detail.z === 0;
    el.querySelector('[data-act="pz-in"]').disabled = detail.z === DETAIL_W.length - 1;
    el.querySelector('.pz-body').scrollTop = 0;
  }
  // at: 누른 자리(쪽 안에서의 비율 [x, y]) — 폰에서 쪽을 누르면 그 자리를 가운데 두고 크게 연다
  function openDetail(p, from, z = 0, at = null) {
    if (!pane.s) return;
    closeDetail(true);
    Object.assign(detail, { fig: '', p, z, back: from || document.activeElement });
    const el = document.createElement('div');
    el.className = 'pdfzoom';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '원문 쪽 크게 보기');
    el.innerHTML = `<div class="pz-head">
        <div class="pp-title"><strong>원문 쪽 크게 보기</strong><span class="muted" data-pz="label"></span></div>
        <span class="pp-tools">
          <button type="button" class="icon-btn" data-act="pz-prev" aria-label="이전 쪽">‹</button>
          <button type="button" class="icon-btn" data-act="pz-next" aria-label="다음 쪽">›</button>
          <button type="button" class="icon-btn" data-act="pz-out" aria-label="축소">−</button>
          <button type="button" class="icon-btn" data-act="pz-in" aria-label="확대">+</button>
          <a class="btn pz-pdf" target="_blank" rel="noopener" title="원문 PDF를 새 창에서 엽니다" aria-label="PDF로 열기">PDF<span class="pz-pdf-l">로 열기</span></a>
          <button type="button" class="icon-btn" data-act="pz-close" aria-label="크게 보기 닫기">✕</button>
        </span>
      </div>
      <div class="pz-body"><img decoding="async" alt=""></div>`;
    app.appendChild(el);
    document.documentElement.classList.add('pdf-detail');
    pushLayer('detail');
    detailShow();
    if (at) {
      const body = el.querySelector('.pz-body'), img = el.querySelector('img');
      const ir = img.getBoundingClientRect(), br = body.getBoundingClientRect();
      body.scrollLeft = ir.left - br.left + at[0] * ir.width - body.clientWidth / 2;
      body.scrollTop = ir.top - br.top + at[1] * ir.height - body.clientHeight / 2;
    }
    el.querySelector('[data-act="pz-close"]').focus({ preventScroll: true });
  }
  /* 본문 그림 크게 보기: 화면 맞춤 → 1.8배 → 3배(PC는 1.5·2.2배). 폰은 본문에서 이미 화면 폭이라 누른 자리를 가운데 두고 한 단계 크게 연다 */
  const FIG_Z = () => (wide(700) ? [1, 1.5, 2.2] : [1, 1.8, 3]);
  function figSize(at) {
    const el = detailEl(), body = el.querySelector('.pz-body'), img = el.querySelector('img');
    const r0 = img.getBoundingClientRect(), b0 = body.getBoundingClientRect();
    const mid = at || [(b0.left + body.clientWidth / 2 - r0.left) / r0.width, (b0.top + body.clientHeight / 2 - r0.top) / r0.height];
    const cs = getComputedStyle(body), room = body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    img.style.width = `${Math.round(Math.min(room, 1100) * FIG_Z()[detail.z])}px`;
    const r = img.getBoundingClientRect(), b = body.getBoundingClientRect();
    body.scrollLeft += r.left + mid[0] * r.width - b.left - body.clientWidth / 2;
    body.scrollTop += r.top + mid[1] * r.height - b.top - body.clientHeight / 2;
    el.querySelector('[data-act="pz-out"]').disabled = detail.z === 0;
    el.querySelector('[data-act="pz-in"]').disabled = detail.z === 2;
  }
  function openFigure(key, cap, from, at) {
    const f = FIGS[key];
    if (!f) return;
    closeDetail(true);
    Object.assign(detail, { fig: key, z: wide(700) ? 0 : 1, back: from });
    const el = document.createElement('div');
    el.className = 'pdfzoom figzoom';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '그림 크게 보기');
    el.innerHTML = `<div class="pz-head">
        <div class="pp-title"><strong>${esc(cap)}</strong></div>
        <span class="pp-tools">
          <button type="button" class="icon-btn" data-act="pz-out" aria-label="축소">−</button>
          <button type="button" class="icon-btn" data-act="pz-in" aria-label="확대">+</button>
          <button type="button" class="icon-btn" data-act="pz-close" aria-label="크게 보기 닫기">✕</button>
        </span>
      </div>
      <div class="pz-body" tabindex="0"><img src="${figSrc(key)}" width="${f[0]}" height="${f[1]}" alt="${esc(cap)}"></div>`;
    app.appendChild(el);
    document.documentElement.classList.add('pdf-detail');
    pushLayer('detail');
    figSize(at || [0.5, 0]);
    el.querySelector('[data-act="pz-close"]').focus({ preventScroll: true });
  }
  /* 3D로 보기(js/model3d.js — 처음 누를 때 받는다): 원문 단면을 입체로 돌려 보고, 부위를 누르면 설명과 관련 절 */
  const HAS_3D = new Set(['4-4.4.1/5', '4-5.6.1/2', '1-4.3.2/9', '4-7.3.1/2', '4-4.8.7/9', '4-4.8.7/17', '4-4.8.7/25', '4-5.9.3/69', '4-5.9.1/22',
    '1-4.1.10/52', '1-4.1.10/78', '1-4.2.3/100', '1-4.3.6/2', '1-4.5.6/38', '1-4.6.5/104', '1-5.7.2/3', '4-7.3.2/3', '4-5.9.1/17']);
  /* 3D 그림 모아 보기(#/3d): [열쇠, 이름, 한 줄 설명, 꼬리표, 찾을 때 함께 볼 말]. 한 창에서 바꿔 보는 장면들은 한 장으로 묶는다. 작은 그림은 img/3d/ */
  const M3_LIST = [
    ['저수지·댐', [
      ['1-4.1.10/52', '필댐 — 균일형과 코어형', '제체 속 필터와 배수층이 어떻게 이어지는지', '형식 2가지', '흙댐 어스필댐 제당 심벽 코어 필터'],
      ['1-4.2.3/100', '댐 속 드레인 네 가지', '비탈끝·수평·직립·복합 드레인의 자리', '형식 4가지', '배수층 필터 토우드레인 침윤선'],
      ['1-4.3.2/9', '표면차수벽 댐', '프린스부터 차수벽, 받치는 죤까지 층별로', '', 'cfrd 콘크리트 차수벽 프린스 석괴댐'],
      ['1-4.3.6/2', 'CFRD와 CFGD', '암석으로 쌓은 댐과 자갈·모래로 쌓은 댐 비교', '형식 2가지', '표면차수벽 댐 사력재 암석재 죤'],
      ['1-4.5.6/38', '측수로형 물넘이', '웨어를 옆으로 넘은 물이 모여 내려가는 길', '', '여수로 여수토 웨어 급경사수로 지배단면'],
      ['1-4.6.5/104', '취수탑', '수위가 내려가면 어느 취수공을 여는지', '차례대로 움직임', '취수공 취수시설 온수취수']]],
    ['양수장', [
      ['1-5.7.2/3', '펌프 흡입수조', '도수로가 넓어지며 흡입수조로 이어지는 모양', '형식 2가지', '양수장 배수장 흡수조 흡수정 흡입관 도수로']]],
    ['방조제·방수제', [
      ['4-4.4.1/5', '방조제', '피복석 아래 필터, 성토, 바닥까지 15개 부위', '', '피복공 사석 매트 단면'],
      ['4-4.8.7/9', '끝막이 공법 세 가지', '점고·점축·병행식으로 막는 차례와 물살', '차례대로 움직임', '최종 물막이 점고식 점축식 병행식'],
      ['4-7.3.1/2', '방수제', '앞비탈부터 뒷비탈까지 20개 부위의 이름', '', '제방 둑마루 소단 표준단면'],
      ['4-7.3.2/3', '방수제 형식 세 가지', '도로를 어디에 두는지, 사석을 함께 쓰는지', '형식 3가지', '복단면형 단일단면형 토제 토석혼성제']]],
    ['배수갑문·통선문·어도', [
      ['4-5.6.1/2', '배수갑문', '문이 오르면 물이 어디로 빠지는지', '문 여닫기', '수문 문비 문주 기둥 바닥판'],
      ['4-5.9.3/69', '통선문', '배가 바다에서 담수호로 들어가는 여섯 단계', '차례대로 움직임', '갑실 통선시간 갑문'],
      ['4-5.9.1/22', '갑문식 어도', '문을 여닫아 물고기를 올려 보내는 차례', '차례대로 움직임', '물고길 어도'],
      ['4-5.9.1/17', '계단식 어도', '물이 넘는 벽과 구멍, 두 형식 비교', '형식 2가지', '물고길 어도 전면월류형 아이스하바 아이스하버 노치 오리피스 잠공']]],
  ];
  const M3_ALL = M3_LIST.flatMap(([, list]) => list);
  /** 장면 열쇠(끝의 b·c·d, 끝막이의 다른 공법, 필댐의 코어형)가 든 모아 보기 항목 */
  const m3Item = (key) => M3_ALL.find((x) => x[0] === key) || M3_ALL.find((x) => x[0] === key.replace(/[b-d]$/, '')) || M3_ALL.find((x) => (window.KRC_3D && window.KRC_3D.MODELS[x[0]].GROUP || []).some((g) => g[0] === key));
  let m3Loading = null;
  function load3d() {
    if (window.KRC_3D) return Promise.resolve();
    if (!m3Loading) m3Loading = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'js/model3d.js?v=facd4e92b3'; const fail = () => { m3Loading = null; sc.remove(); rej(new Error('3d')); }; sc.onload = () => (window.KRC_3D ? res() : fail()); sc.onerror = fail; document.head.appendChild(sc); });
    return m3Loading;
  }
  /** 3D 자료를 받아(처음 한 번) 창을 연다. 받는 사이 다른 화면으로 갔으면 열지 않는다 */
  function go3d(key, cap, from) {
    const at = location.hash;
    load3d().then(() => {
      if (location.hash !== at || (from && !document.contains(from)) || detailEl()) return;
      if (!window.KRC_3D.MODELS[key]) { toast('없는 3D 그림 주소입니다 — 아래에서 골라 주세요'); return; }
      const it = m3Item(key);
      openModel(key, cap || it[1], from || app.querySelector(`.m3card[data-key="${it[0]}"]`));
    }, () => toast('3D 그림을 받지 못했습니다 — 인터넷 연결을 확인하고 다시 눌러 주세요'));
  }
  /** 3D 창. 본문의 '3D로 보기'에서는 그 그림만, 모아 보기(#/3d)에서는 앞뒤 그림으로 넘길 수 있다 */
  function openModel(key, cap, from) {
    closeDetail(true);
    const list = parseHash().parts[0] === '3d';
    Object.assign(detail, { fig: key, z: 0, back: from });
    const el = document.createElement('div');
    el.className = 'pdfzoom figzoom model3d';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '3D로 보기');
    el.innerHTML = `<div class="pz-head"><div class="pp-title"><strong aria-live="polite">${esc(cap)}</strong></div>
        <span class="pp-tools">${list ? `<button type="button" class="icon-btn m3-turn" data-act="m3-prev" aria-label="앞 그림">‹</button><button type="button" class="icon-btn m3-turn" data-act="m3-next" aria-label="다음 그림">›</button>` : ''}<button type="button" class="icon-btn" data-act="pz-close" aria-label="3D 보기 닫기">✕</button></span></div>
      <div class="m3"></div>`;
    app.appendChild(el);
    document.documentElement.classList.add('pdf-detail');
    if (history.state && history.state.layer === 'detail' && !layers.length) layers.push('detail');   // 3D 창을 연 채 새로 고침: 쌓아 둔 기록을 그대로 쓴다
    else pushLayer('detail');
    modelShow(key);
    el.querySelector('[data-act="pz-close"]').focus({ preventScroll: true });
  }
  function modelShow(key) {
    if (detail.kill) detail.kill();
    detail.fig = key;
    const el = detailEl(), box = el.querySelector('.m3'), list = !!el.querySelector('.m3-turn');
    box.classList.remove('m3-off');
    // 원문 그림 자리: 장면이 여럿인 그림은 열쇠 끝의 b·c·d를 뗀다
    const foot = (k) => {
      const [id, bi] = k.replace(/[b-d]$/, '').split('/'), s = idx.byId.get(id), div = document.createElement('div');
      div.className = 'm3-foot';
      div.innerHTML = (list ? `<a class="btn" href="#/s/${id}?at=${bi}">본문에서 보기 <small>${esc(s.num)}</small></a>` : `<a class="btn" href="#/3d">${I.cube}3D 그림 모아 보기</a>`) + `<button type="button" class="btn" data-act="m3-link" data-key="${k}">${I.link}주소 복사</button>`;
      box.querySelector('[data-m="panel"]').appendChild(div);
    };
    // 끝막이 공법처럼 창 안에서 다른 그림으로 바꾸면 제목과 돌아갈 단추도 그 그림으로
    detail.kill = window.KRC_3D.open(box, key, (k) => {
      const b = app.querySelector(`.fig3d[data-key="${k}"]`);
      detail.fig = k;
      if (b && !list) { detail.back = b; el.querySelector('.pp-title strong').textContent = b.dataset.cap; }
      foot(k);
    });
    foot(key);
  }
  /** 모아 보기에서 앞뒤 그림으로(끝에서는 처음으로 돌아간다). 닫으면 지금 보던 그림의 카드로 돌아온다 */
  function modelTurn(d) {
    const it = m3Item(detail.fig), n = M3_ALL[(M3_ALL.indexOf(it) + d + M3_ALL.length) % M3_ALL.length];
    detail.back = app.querySelector(`.m3card[data-key="${n[0]}"]`);
    detailEl().querySelector('.pp-title strong').textContent = n[1];
    modelShow(n[0]);
  }
  const m3Url = (key) => `${location.href.split('#')[0]}#/3d/${key}`;
  /** 카드 한 장: 누르면 바로 3D 창(새 탭으로도 열린다) */
  const m3Card = ([key, name, desc, tag]) => `<li><a class="m3card" href="#/3d/${key}" data-act="fig-3d" data-key="${key}" data-cap="${esc(name)}"><img src="img/3d/${key.replace('/', '_')}.webp" width="560" height="350" loading="lazy" decoding="async" alt=""><span class="b"><strong>${esc(name)}</strong><span class="d">${esc(desc)}</span><span class="m">제${key[0]}편 ${key.slice(2).split('/')[0]}${tag ? `<span class="tag info">${tag}</span>` : ''}</span></span></a></li>`;
  function view3d() {
    document.title = '3D 그림 — 조사설계실무요령';
    return topbar('', 'all', '3d') + `<main id="main" class="page"><div class="main m3-page">
      <div class="pagehead"><p class="eyebrow">FIGURES</p><h1>3D 그림</h1></div>
      <p class="muted m3-intro">원문의 단면 그림을 입체로 돌려 보고, 부위를 누르면 설명과 관련 절이 나옵니다.</p>
      ${M3_LIST.map(([g, list]) => `<section><h2>${g}</h2><ul class="m3cards">${list.map(m3Card).join('')}</ul></section>`).join('')}
      <p class="muted">색과 무늬, 물 높이, 길이 방향 모양은 이해를 돕기 위해 넣은 것입니다. 치수는 원문 그림과 본문에서 확인하세요.</p>
    </div></main>${bottomnav('3d')}`;
  }
  /** 찾은 말이 모두 그림 이름·설명에 들어 있으면 검색 결과 위에 3D 그림을 알린다('3D', '입체'면 모아 보기로) */
  function m3Hits(q) {
    const flat = (t) => t.toLowerCase().replace(/[\s·—,]/g, ''), ws = q.toLowerCase().split(/\s+/).filter(Boolean), about = ws.filter((w) => !/^(3d|3차원|입체|그림|모형|구조|구조도|단면|단면도|형식|종류)$/.test(w)), ask3d = ws.some((w) => /^(3d|3차원|입체)$/.test(w));
    if (!about.length) return ask3d ? { all: 1, list: [] } : null;
    const list = M3_ALL.filter((x) => { const t = flat(x[1] + x[4]); return about.every((w) => w.length > 1 && t.includes(flat(w))); });
    return list.length ? { list } : ask3d ? { all: 1, list: [] } : null;
  }
  function m3HitHtml(q) {
    const h = m3Hits(q);
    if (!h) return '';
    return `<p class="m3hit">${I.cube}<span class="k">3D 그림</span>${h.all ? `<a href="#/3d">모아 보기 (${M3_ALL.length}개)</a>` : h.list.slice(0, 3).map((x) => `<a href="#/3d/${x[0]}">${esc(x[1])}</a>`).join('') + (h.list.length > 3 ? '<a href="#/3d">더 보기</a>' : '')}</p>`;
  }
  function closeDetail(quiet) {
    const el = detailEl();
    if (detail.kill) { detail.kill(); detail.kill = null; }
    if (!el) return;
    el.remove();
    document.documentElement.classList.remove('pdf-detail');
    if (!quiet && detail.back && document.contains(detail.back)) detail.back.focus();
  }
  function detailGo(d) {
    if (detail.fig) return;
    const v = volOf(pane.s);
    detail.p = Math.max(1, Math.min(v.pdf_pages, detail.p + d));
    detailShow();
    paneScrollTo(paneEnsure(detail.p));   // 옆 창도 같은 쪽으로
  }

  function closePane(quiet) {
    closeDetail(true);
    const el = paneEl();
    if (el) el.remove();
    const main = app.querySelector('main.page');
    if (main) main.classList.remove('with-pdf');
    document.documentElement.classList.remove('pdf-modal');
    requestAnimationFrame(markWide);
    if (!quiet) {
      setToggle(false);
      const t = app.querySelector('[data-act="pdf-toggle"]');
      if (t) t.focus();
    }
  }
  /** 본문 블록 번호 → 원문 쪽 어림: 아는 쪽(절 시작, 쪽을 찾은 표·그림 제목, 다음 절 시작) 사이를 블록 차례로 나눈다 */
  function pageAtBlock(s, bi) {
    const anchors = [[0, s.pdf]];
    for (const [k, pg] of Object.entries(s.pdf_blocks || {})) anchors.push([+k, pg]);
    const [, end] = sectionRange(s);
    anchors.push([s.blocks.length, Math.max(end, s.pdf)]);
    anchors.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < anchors.length - 1; i++) {
      const [b0, p0] = anchors[i], [b1, p1] = anchors[i + 1];
      if (bi >= b0 && bi <= b1) {
        if (bi === b0) return p0;
        return Math.max(p0, Math.min(p1, Math.floor(p0 + ((p1 - p0) * (bi - b0)) / Math.max(1, b1 - b0))));
      }
    }
    return s.pdf;
  }
  /** 블록 a부터 b 앞까지가 놓인 원문 쪽의 범위 [앞, 뒤] — 앞뒤로 쪽을 아는 가장 가까운 블록 사이 */
  function pageSpan(s, a, b) {
    const pb = s.pdf_blocks || {}, ks = Object.keys(pb).map(Number).sort((x, y) => x - y);
    const lo = ks.filter((k) => k < a).pop(), hi = ks.find((k) => k >= b);
    const p0 = lo != null ? pb[lo] : s.pdf;
    const next = volOf(s).sections.slice(s.order + 1).find((x) => x.pdf);
    return [p0, Math.max(p0, hi != null ? pb[hi] : next ? next.pdf : p0)];
  }
  // 맨 위로: 긴 절을 폰에서 한참 내려 읽은 뒤 목차·도구로 돌아가기 쉽게 (화면 한 장만큼 내려가면 나타난다 — 두 장이던 때는 단추가 없는 줄 알았다는 말이 있었다)
  const topBtn = document.createElement('button');
  topBtn.type = 'button'; topBtn.className = 'totop'; topBtn.hidden = true;
  topBtn.setAttribute('aria-label', '맨 위로'); topBtn.title = '맨 위로';
  topBtn.innerHTML = `${I.up}<span>맨 위</span>`;
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const h = app.querySelector('h1:not(.sr)'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });
  document.body.appendChild(topBtn);
  let topTick = 0;
  window.addEventListener('scroll', () => {
    if (topTick) return;
    topTick = requestAnimationFrame(() => { topTick = 0; topBtn.hidden = window.scrollY < window.innerHeight; });
  }, { passive: true });

  // 본문을 내려 읽으면 원문 창도 그 쪽으로 따라간다. 원문 창을 직접 넘기거나 굴리면 잠시(4초) 따라가지 않는다.
  let followTimer = 0;
  window.addEventListener('scroll', () => {
    if (followTimer) return;
    followTimer = setTimeout(() => {
      followTimer = 0;
      const el = paneEl();
      if (!el || !pane.s || !wide(1100) || Date.now() < (pane.manualUntil || 0)) return;
      const line = window.innerHeight * 0.3;   // 화면 위쪽 30% 높이에 걸친 블록을 '읽는 자리'로
      let bi = null;
      for (const b of app.querySelectorAll('.content [data-bi]:not([data-act])')) {
        const r = b.getBoundingClientRect();
        if (r.bottom >= line) { bi = +b.dataset.bi; break; }
      }
      if (bi == null) return;
      const p = pageAtBlock(pane.s, bi);
      if (p !== pane.cur) paneScrollTo(paneEnsure(p), true);
    }, 150);
  }, { passive: true });

  /** 머리 단추: 원문 쪽 창을 여닫는다. 쪽 그림이 없는 편은 예전처럼 PDF를 새 창으로 */
  function pdfToggle(s, page) {
    if (!canPane(s)) return pdfLink(s, page);
    return `<button type="button" class="btn" data-act="pdf-toggle" data-page="${page}" aria-pressed="false">${I.doc}<span>원문 쪽<span class="lg"> 보기</span></span></button>`;
  }

  /** 원문 쪽 보기: 편 PDF(web/pdf/<편>.pdf)를 새 창에서 그 쪽으로. PDF가 없거나 쪽을 못 찾은 절은 단추만 흐리게 */
  function pdfLink(s, page) {
    if (!page) return `<button type="button" class="btn" disabled title="원문 PDF에서 이 절의 쪽을 찾지 못했습니다">${I.doc}원문 쪽 보기</button>`;
    return `<a class="btn" href="pdf/${s.vol}.pdf#page=${page}" target="_blank" rel="noopener" title="원문 PDF ${page}쪽을 새 창에서 엽니다 (편마다 처음 한 번 PDF를 받습니다)">${I.doc}원문 쪽 보기</a>`;
  }
  // 번호 없는 장(참고문헌·부록)은 제목만, 부록 안의 절은 본문 절과 번호가 겹치므로 '부록'을 앞에 붙인다
  const secLabel = (s) => { const t = [s.num, s.title].filter(Boolean).join(' '); return s.chapter === 'app' && s.level > 1 ? '부록 ' + t : t; };
  /** 그 블록(표·문단)이 실제로 있는 인쇄 쪽 — 확실할 때만(쪽을 찾은 블록이거나, 앞뒤로 쪽을 찾은 블록이 같은 쪽일 때). 모르면 0 */
  function blockPage(s, bi) {
    const pb = s.pdf_blocks || {};
    let pg = pb[bi] || 0;
    if (!pg) {
      const ks = Object.keys(pb).map(Number).sort((a, b) => a - b);
      const lo = ks.filter((k) => k < bi).pop(), hi = ks.find((k) => k > bi);
      const p0 = lo != null ? pb[lo] : s.pdf_approx ? 0 : s.pdf;
      if (p0 && hi != null && pb[hi] === p0) pg = p0;
    }
    return pg ? printedAt(s, pg) : 0;
  }
  /** 쪽 표기: 그 자리의 쪽을 알면 'p.428', 모르면 절 시작 쪽 'p.421~' */
  const pageRef = (s, bi) => { const p = bi != null && bi !== '' ? blockPage(s, +bi) : 0; return p ? `p.${p}` : s.page ? `p.${s.page}~` : ''; };
  function citation(s, extra, bi) {
    const v = volOf(s), pg = pageRef(s, bi);
    return `${ORG}, 조사설계실무요령 제${v.id}편 ${v.name}(${v.year}), ${secLabel(s)}${extra ? ', ' + extra : ''}${pg ? ', ' + pg : ''}`;
  }
  function parseHash(hash) {
    const raw = (hash != null ? hash : location.hash).replace(/^#/, '') || '/';
    const qi = raw.indexOf('?');
    let path = qi < 0 ? raw : raw.slice(0, qi);
    try { path = decodeURIComponent(path); } catch (e) { /* 깨진 % 표기는 그대로 둔다 */ }   // 질의 부분은 URLSearchParams가 한 번만 푼다
    return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(qi < 0 ? '' : raw.slice(qi + 1)) };
  }
  const q2 = (q) => encodeURIComponent(q || '');
  const numTag = (n) => (n ? `<span class="num">${esc(n)}</span>` : '');   // 참고문헌·부록처럼 번호 없는 장은 태그를 그리지 않는다
  const canShare = () => !!navigator.share && window.matchMedia('(pointer: coarse)').matches;   // 손가락 기기에서만 '공유'
  const wide = (px) => window.matchMedia(`(min-width: ${px + 1}px)`).matches;
  const chapterSection = (vol, ch) => idx.byId.get(`${vol}-ch${ch}`);

  /* ---------------- 공통 조각 ---------------- */
  function searchForm(q, scope, big) {
    const opt = (v, l) => `<option value="${v}"${scope === v ? ' selected' : ''}>${l}</option>`;
    return `<form class="searchbar" role="search" data-form="search" autocomplete="off">
      <div class="sbox">
        <label class="sr" for="scope-${big ? 'h' : 't'}">검색 범위</label>
        <select id="scope-${big ? 'h' : 't'}" name="scope">${opt('all', '통합')}${opt('title', '제목')}${opt('body', '본문')}${opt('table', '표')}</select>
        <label class="sr" for="q-${big ? 'h' : 't'}">검색어 또는 절 번호</label>
        <input id="q-${big ? 'h' : 't'}" name="q" type="search" value="${esc(q || '')}" placeholder="${!wide(420) ? '검색어·절 번호' : !wide(700) ? '검색어 또는 절 번호' : FEATURES.ask ? '검색어, 절 번호 또는 질문을 입력하세요' : '검색어나 절 번호를 입력하세요 (문장으로 써도 됩니다)'}" spellcheck="false" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="ac-${big ? 'h' : 't'}" aria-autocomplete="list">
        <button type="submit" aria-label="검색">${I.search}<span class="bt">검색</span></button>
      </div>
      <div class="ac" id="ac-${big ? 'h' : 't'}" role="listbox" hidden></div>
    </form>`;
  }
  const scaleBtn = `<button type="button" class="btn" data-act="scale">${I.text}글자 크기</button>`;
  const scaleBtnM = `<button type="button" class="icon-btn scale-m" data-act="scale" aria-label="글자 크기" title="글자 크기">${I.text}</button>`;   // 폰 전용
  function topbar(q, scope, active, tabs, cls) {
    const nav = (href, label, key) => `<a href="${href}"${active === key ? ` aria-current="${key === 'toc' ? 'true' : 'page'}"` : ''}>${label}</a>`;   // 목차 링크는 제1편으로 가므로 다른 절에서는 'page'가 아니다
    return `<header class="topbar${cls ? ' ' + cls : ''}"><div class="in">
      <a class="brand" href="#/">조사설계실무요령</a>${scaleBtnM}
      ${searchForm(q, scope, false)}
      <nav class="nav" aria-label="주 메뉴">${nav('#/terms', '용어', 'terms')}${nav('#/flow', '업무 흐름', 'flow')}${nav('#/fac', '시설정보', 'fac')}${nav('#/toc', '목차', 'toc')}${nav('#/tables', '표 모음', 'tables')}${nav('#/3d', '3D 그림', '3d')}${nav('#/calc', '계산기', 'calc')}${nav('#/saved', '저장 목록', 'saved')}${scaleBtn}</nav>
    </div>${tabs || ''}</header>`;
  }
  function bottomnav(active) {
    const a = (href, icon, label, key, extra = '') => `<a href="${href}"${active === key ? ` aria-current="${key === 'toc' ? 'true' : 'page'}"` : ''}${extra}>${icon}${label}</a>`;
    // 목차: 본문을 읽는 중이면 제1편 첫 장으로 가 버리지 않고 지금 편의 목차를 펼쳐 현재 절로 데려간다
    // 검색: 어느 화면에서든 검색칸으로(그 화면에 검색칸이 보이면 거기, 아니면 첫 화면 검색칸)
    // 하단 탭(검토 8차): 홈(검색) → 용어 → 업무 흐름 → 시설정보 — 처음엔 검색, 모르는 말은 용어, 할 일은 업무 흐름, 내 지구는 시설정보
    // 목차·표 모음·저장 목록은 홈 바로가기와 본문 머리줄 '차례'로
    return `<nav class="bottomnav" aria-label="하단 메뉴">${a('#/', I.home, '홈', 'home')}${a('#/terms', I.book.replace(/18/g, '22'), '용어', 'terms')}${a('#/flow', I.flow, '업무 흐름', 'flow')}${a('#/fac', I.dam, '시설정보', 'fac')}</nav>`;
  }
  function resultTabs(q, active, nResults, nTables) {
    const t = (href, label, key) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
    return `<nav class="tabs" aria-label="결과 보기">${FEATURES.ask ? t(`#/ask?q=${q2(q)}`, `${I.ask} 질문 답변`, 'ask') : ''}${t(`#/search?q=${q2(q)}`, `검색 결과${nResults != null ? ' ' + nResults.toLocaleString('ko-KR') : ''}`, 'search')}${t(`#/tables?q=${q2(q)}`, `표${nTables != null ? ' ' + nTables : ''}`, 'tables')}</nav>`;
  }
  /** 표 제목에 검색어가 들어간 표. 드문 키워드를 많이 덮는 표가 먼저, 흔한 낱말('기준')만 맞는 표는 뺀다 */
  function tablesMatching(q) {
    const r = q ? idx.search(q) : null;
    const groups = r ? r.groups : [];
    // 검색어가 있는데 원문에 있는 키워드가 하나도 없으면('zzzz') 표도 없다 — 거르지 않고 전부 보여 주던 버그
    if (q && q.trim() && !groups.length) return { list: [], alts: r ? r.alts : [] };
    const needInformative = groups.some((g) => g.informative);
    // '수로 유속'에 덤으로 붙는 구절 '수로유속' — 차례에는 더하되 거르는 문턱에는 넣지 않는다(넣으면 '허용평균 최대유속' 표가 빠진다)
    const phrase = new Set(groups.filter((g) => groups.filter((o) => o !== g && o.nalts.some((a) => a.length < g.nalts[0].length && g.nalts[0].includes(a))).length >= 2));
    const out = [];
    for (const s of idx.sections) s.blocks.forEach((b, bi) => {
      if (b.t !== 'table' || !b.caption || /^\s*\[그림/.test(b.caption)) return;   // 표로 그린 그림('[그림 …] 흐름도')은 표 모음에서 뺀다
      let score = 0, base = 0, informative = false;
      if (groups.length) {
        for (const g of groups) if (g.nalts.some((a) => S.hasWord(b.caption, a))) { score += g.idf; if (!phrase.has(g)) base += g.idf; informative = informative || g.informative; }
        if (!score || (needInformative && !informative)) return;
      }
      out.push({ s, bi, caption: b.caption, score, base });
    });
    if (groups.length > 1) {
      // 여러 키워드 중 가장 흔한 것 하나만 맞는 표(최고 점수의 절반 미만)는 뺀다
      const best = out.reduce((m, t) => Math.max(m, t.base), 0);
      // 찾는 말 전체의 1/3도 못 덮는 표도 뺀다('흡입수조 크기'에 '지역규모별 급수량' 표가 뜨지 않게)
      const need = groups.reduce((n, g) => n + (phrase.has(g) ? 0 : g.idf), 0) * 0.34;
      for (let i = out.length - 1; i >= 0; i--) if (out[i].base < best * 0.5 || out[i].base < need) out.splice(i, 1);
    }
    if (groups.length) out.sort((x, y) => y.score - x.score);   // 같은 점수는 원문 차례 유지(안정 정렬)
    return { list: out, alts: r ? r.alts : [] };
  }

  /* 최근 본 절 (이 기기에만 저장, 최대 6개) — 현장에서 같은 절을 다시 찾는 수고를 줄인다 */
  const recentGet = () => store.get('krc.recent', '').split(',').filter((id) => id && idx.byId.has(id));
  function recentAdd(id) {
    const list = [id, ...recentGet().filter((x) => x !== id)].slice(0, 6);
    store.set('krc.recent', list.join(','));
  }
  // 최근 검색어(이 기기에만) — 빈 검색칸을 누르면 보여 준다
  const rqGet = () => { try { const v = JSON.parse(store.get('krc.rq', '[]')); return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x) : []; } catch (e) { return []; } };
  const rqAdd = (q) => { const t = q.trim().slice(0, 60); if (!t) return; store.set('krc.rq', JSON.stringify([t, ...rqGet().filter((x) => x !== t)].slice(0, 10))); };
  const rqDel = (q) => store.set('krc.rq', JSON.stringify(rqGet().filter((x) => x !== q)));
  /* 저장 목록 (☆, 이 기기에만, 최대 200개) — 절·표·시설과 짧은 메모
     krc.saved: 열쇠를 쉼표로 이은 것 — 절은 '1-4.2.1'(처음부터 쓰던 꼴), 표는 't:1-7.3.5/83', 시설은 'f:4481010021'
     krc.savedx: {열쇠: {t 이름, s 딸린 글, k 시설 구분, m 메모}} — 표는 제목을 함께 적어 두어 자료를 다시 만들어 자리(블록 번호)가 바뀌어도 찾고,
     시설은 이름을 적어 두어 시설 자료(400KB)를 받지 않고도 목록을 그린다 */
  const SAVE_MAX = 200;
  const savedX = () => { try { const v = JSON.parse(store.get('krc.savedx', '{}')); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };
  const savedKeys = () => store.get('krc.saved', '').split(',').filter(Boolean);
  const isSec = (k) => !/^[tf]:/.test(k);
  /** 저장한 표의 지금 자리: 적어 둔 블록이 그 제목의 표가 아니면 같은 절에서 제목으로 다시 찾는다 */
  function savedTable(k, x) {
    const [id, bi] = k.slice(2).split('/'), sec = idx.byId.get(id);
    if (!sec) return null;
    const cap = S.norm((x && x.t) || ''), is = (b) => b && b.t === 'table';
    const same = (b) => is(b) && (!cap || S.norm(b.caption || '') === cap || (!b.caption && cap === S.norm(tableName(sec, b))));
    const at = same(sec.blocks[+bi]) ? +bi : sec.blocks.findIndex(same);
    return at >= 0 ? { s: sec, bi: at, b: sec.blocks[at] } : is(sec.blocks[+bi]) ? { s: sec, bi: +bi, b: sec.blocks[+bi] } : null;
  }
  const tableName = (sec, b) => (b.caption || `${secLabel(sec)}의 표`).replace(/\s+/g, ' ').trim();
  const savedAll = () => { const x = savedX(); return savedKeys().filter((k) => (isSec(k) ? idx.byId.has(k) : k[0] === 't' ? savedTable(k, x[k]) : x[k])); };
  const savedGet = () => savedAll().filter(isSec);
  /** 넣고 빼기. 돌려주는 값: true 넣음, false 뺌, null 그만둠(가득 참·메모 지우기 취소) */
  function savedToggle(key, meta) {
    const list = savedKeys(), x = savedX();
    if (list.includes(key)) {
      if (x[key] && x[key].m && !window.confirm('적어 둔 메모도 함께 지워집니다. 지울까요?')) return null;
      delete x[key];
      store.set('krc.savedx', JSON.stringify(x));
      store.set('krc.saved', list.filter((k) => k !== key).join(','));
      return false;
    }
    if (list.length >= SAVE_MAX) { toast(`저장은 ${SAVE_MAX}개까지 됩니다 — 저장 목록에서 안 쓰는 것을 지워 주세요`); return null; }
    if (meta) { x[key] = meta; store.set('krc.savedx', JSON.stringify(x)); }
    store.set('krc.saved', [key, ...list].join(','));
    // 브라우저가 자리를 비울 때 저장한 것부터 지우지 않게 부탁한다(들어주지 않아도 저장은 된다)
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* 옛 브라우저 */ }
    return true;
  }
  const memoGet = (key) => (savedX()[key] || {}).m || '';
  function memoSet(key, text) {
    const x = savedX(), m = text.trim().slice(0, 500);
    x[key] = Object.assign({}, x[key]);
    if (m) x[key].m = m; else delete x[key].m;
    if (!Object.keys(x[key]).length) delete x[key];
    store.set('krc.savedx', JSON.stringify(x));
  }
  // 저장 단추: 절·표·시설이 같이 쓴다. 표·시설은 이름(data-t)·딸린 글(data-s)·구분(data-k)을 함께 적는다
  const saveBtnFor = (key, meta, what = '') => { const on = savedKeys().includes(key); return `<button type="button" class="btn save${on ? ' on' : ''}" data-act="save" data-id="${esc(key)}"${meta ? ` data-t="${esc(meta.t)}"${meta.s ? ` data-s="${esc(meta.s)}"` : ''}${meta.k ? ` data-k="${esc(meta.k)}"` : ''}` : ''}${what ? ` aria-label="${esc(what)} 저장"` : ''} aria-pressed="${on}">${on ? I.starOn : I.star}<span>${on ? '저장됨' : '저장'}</span></button>`; };
  const saveBtn = (s) => saveBtnFor(s.id);
  const saveTableBtn = (s, bi) => { const b = s.blocks[bi], t = tableName(s, b); return saveBtnFor(`t:${s.id}/${bi}`, { t }, t); };
  /** 메모 칸: 글이 있으면 글(누르면 고치기), 없으면 '메모 쓰기' */
  const memoHtml = (key, name) => { const m = memoGet(key); return `<div class="memo" data-key="${esc(key)}" data-name="${esc(name || '')}">${m ? `<button type="button" class="memo-t" data-act="memo" aria-label="${esc(name ? name + ' ' : '')}메모 고치기: ${esc(m)}"><span class="k">메모</span><span class="tx">${esc(m)}</span></button>` : `<button type="button" class="linklike memo-add" data-act="memo"${name ? ` aria-label="${esc(name)} 메모 쓰기"` : ''}>+ 메모</button>`}</div>`; };
  function memoEdit(box) {
    const key = box.dataset.key, was = memoGet(key);
    box.innerHTML = `<label><span class="sr">${esc(box.dataset.name)} 메모</span><textarea rows="2" maxlength="500" placeholder="메모 (이 기기에만 저장)">${esc(was)}</textarea></label><span class="memo-b"><button type="button" class="btn primary" data-act="memo-ok">저장</button><button type="button" class="btn" data-act="memo-no">취소</button></span>`;
    const ta = box.querySelector('textarea');
    const fit = () => { ta.style.height = 'auto'; ta.style.height = `${Math.min(260, ta.scrollHeight + 2)}px`; };
    box.dataset.was = was;
    ta.addEventListener('input', () => { fit(); memoSet(key, ta.value); });   // 치는 대로 적어 둔다 — 저장을 누르지 않고 다른 화면으로 가도 남게(취소하면 되돌린다)
    ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); fit();
  }
  function memoDone(box, save) {
    memoSet(box.dataset.key, save ? box.querySelector('textarea').value : box.dataset.was);
    const tmp = document.createElement('div');
    tmp.innerHTML = memoHtml(box.dataset.key, box.dataset.name);
    const n = tmp.firstChild;
    box.replaceWith(n);
    n.querySelector('button').focus();
    if (save) toast('메모를 저장했습니다');
  }
  const secLi = (id, extra = '') => { const s = idx.byId.get(id); return `<li><a href="#/s/${id}">${numTag(s.num)}<span class="t">${esc(s.title)}</span><span class="muted">제${s.vol}편</span></a>${extra}</li>`; };
  /** 저장한 것 하나: 이름·딸린 글·주소 */
  function savedItem(k, x) {
    if (isSec(k)) { const s = idx.byId.get(k); return { name: [s.num, s.title].filter(Boolean).join(' '), sub: `제${s.vol}편 ${s.volName}`, href: `#/s/${k}`, html: `${numTag(s.num)}<span class="t">${esc(s.title)}</span>` }; }
    if (k[0] === 't') { const t = savedTable(k, x), name = tableName(t.s, t.b); return { name, sub: `제${t.s.vol}편 ${secLabel(t.s)}`, href: `#/t/${t.s.id}/${t.bi}`, html: `<span class="t">${esc(name)}</span>` }; }
    return { name: x.t, sub: x.s || '', href: `#/fac?${new URLSearchParams(Object.assign(x.k ? { t: x.k } : {}, { q: x.t, id: k.slice(2) }))}`, html: `<span class="t">${esc(x.t)}</span>` };
  }
  const SAVE_HOWTO = '본문·표·시설 카드의 ☆ 저장을 누르면 여기에 모입니다. 저장한 것에는 메모도 적을 수 있습니다(이 기기에만 저장).';
  /* 저장 화면: 저장한 절·표·시설(메모, 지우기) + 최근 본 절 */
  function viewSaved() {
    document.title = '저장 목록 — 조사설계실무요령';
    const x = savedX(), all = savedAll(), recent = recentGet();
    const group = (label, keys) => (keys.length ? `<section class="recent mine svg" aria-label="저장한 ${label}"><h2 class="svh">${label} <span class="muted">${keys.length}</span></h2><ul>${keys.map((k) => { const it = savedItem(k, x[k]); return `<li><div class="sv"><a href="${esc(it.href)}">${it.html}<span class="muted">${esc(it.sub)}</span></a><button type="button" class="icon-btn" data-act="unsave" data-id="${esc(k)}" aria-label="${esc(it.name)} 저장 지우기" title="저장 지우기">${I.x}</button></div>${memoHtml(k, it.name)}</li>`; }).join('')}</ul></section>` : '');
    return topbar('', 'all', 'saved') + `<main id="main" class="page"><div class="main saved-page">
      <div class="pagehead"><p class="eyebrow">SAVED</p><h1>저장 목록</h1>${all.length ? `<button type="button" class="btn" data-act="saved-copy" title="이름·메모·주소를 글로 복사합니다">${I.copy}목록 복사</button>` : ''}</div>
      ${all.length ? group('절', all.filter(isSec)) + group('표', all.filter((k) => k[0] === 't' && !isSec(k))) + group('시설', all.filter((k) => k[0] === 'f' && !isSec(k))) : `<p class="muted">아직 저장한 것이 없습니다. ${SAVE_HOWTO}</p>`}
      <div class="head" style="display:flex;align-items:baseline;justify-content:space-between;gap:8px"><h2 style="margin:8px 0 0;font-size:1.25rem">최근 본 절</h2>${recent.length ? '<button type="button" class="linklike" data-act="recent-clear" aria-label="최근 본 절 모두 지우기">지우기</button>' : ''}</div>
      <section class="recent mine recent-list">${recent.length ? `<ul>${recent.map((id) => secLi(id)).join('')}</ul>` : '<p class="muted">아직 본 절이 없습니다.</p>'}</section>
      <div data-slot="offline"></div>
    </div></main>${bottomnav('saved')}`;
  }
  const siteUrl = (href) => `${location.origin}${location.pathname}${href}`;
  function savedText() {
    const x = savedX(), all = savedAll();
    return ['조사설계실무요령 저장 목록', ...[['절', isSec], ['표', (k) => /^t:/.test(k)], ['시설', (k) => /^f:/.test(k)]].flatMap(([label, f]) => { const ks = all.filter(f); return ks.length ? ['', `[${label}]`, ...ks.flatMap((k) => { const it = savedItem(k, x[k]), m = memoGet(k); return [`- ${it.name} (${it.sub})`, ...(m ? [`  메모: ${m.replace(/\n/g, '\n  ')}`] : []), `  ${siteUrl(it.href)}`]; })] : []; })].join('\n');
  }

  /* ---------------- 전체 목차 (7개 편의 장) ---------------- */
  // '목차'를 누르면 제1편 제1장으로만 가던 것 — 7개 편을 한눈에 보고 장으로 바로 간다(폰에서도)
  function viewToc(params) {
    document.title = '전체 목차 — 조사설계실무요령';
    const set = params.has('v') ? new Set(params.get('v').split(',').map(Number)) : null;
    return topbar('', 'all', 'toc') + `<main id="main" class="page"><div class="main toc-page">
      <div class="pagehead"><p class="eyebrow" aria-hidden="true">CONTENTS</p><h1>전체 목차</h1><span class="muted">7개 편 · 장을 누르면 그 장의 절이 나옵니다</span></div>
      <div class="tocgrid">${D.vols.map((v) => {
        const chs = v.sections.filter((x) => x.level === 1);
        return `<details class="tocvol"${(set ? set.has(v.id) : wide(1100)) ? ' open' : ''}><summary><span class="vt">제${v.id}편 ${esc(v.name)}</span><span class="muted">${v.year}년 · ${chs.filter((c) => /^제\d+장$/.test(c.num)).length}개 장</span></summary>
          <ul class="children">${chs.map((c) => `<li><a href="#/s/${c.id}">${c.num ? `<span class="cn">${esc(c.num)}</span>` : ''}${esc(c.title)}<span class="muted" style="margin-left:auto">${c.page ? 'p.' + c.page : ''}</span></a></li>`).join('')}</ul></details>`;
      }).join('')}</div>
      <p class="toc-more"><a href="#/tables">표 모음 →</a><a href="#/3d">3D 그림 →</a><a href="#/calc">계산기 →</a><a href="#/terms">용어 사전 →</a></p>
    </div></main>${bottomnav('')}`;
  }

  /* ---------------- 간단 계산기 (#/calc) — 셈은 js/calc.js, 여기는 화면만 ---------------- */
  const CALC = window.KRCCalc;
  // 넣은 값은 주소에 적는다(뒤로 와도, 링크를 보내도 그대로): #/calc?c=manning&w=h&b=3.5&…  일반 계산은 e=식
  const calcParams = () => parseHash().params;
  const calcLog = () => { try { const v = JSON.parse(store.get('krc.calc', '[]')); return Array.isArray(v) ? v.filter((x) => Array.isArray(x)).slice(0, 10) : []; } catch (e) { return []; } };
  function calcPut(p) { try { history.replaceState(history.state, '', `#/calc?${p}`); } catch (e) { /* 아이폰은 30초에 100번 넘게 바꾸면 막는다 — 주소만 늦게 바뀐다 */ } }
  function calcLogHtml() {
    const log = calcLog();
    return log.length ? `<div class="chead"><h2>지난 계산</h2><button type="button" class="linklike" data-act="calc-clear" aria-label="지난 계산 모두 지우기">지우기</button></div><ul>${log.map(([q, a]) => `<li><button type="button" data-act="calc-again" data-e="${esc(q)}"><span>${esc(q)}</span><strong>= ${esc(a)}</strong></button></li>`).join('')}</ul>` : '';
  }
  const KEYS = [['C', 'AC', '모두 지우기'], ['(', '(', '괄호 열기'], [')', ')', '괄호 닫기'], ['÷', '÷', '나누기'], ['7'], ['8'], ['9'], ['×', '×', '곱하기'], ['4'], ['5'], ['6'], ['−', '−', '빼기'], ['1'], ['2'], ['3'], ['+', '+', '더하기'], ['0'], ['.', '.', '소수점'], ['B', '⌫', '한 글자 지우기'], ['=', '=', '계산'], ['√', '√', '제곱근'], ['^', 'xʸ', '거듭제곱'], ['π', 'π', '원주율'], ['%', '%', '퍼센트']];
  function viewCalc(params) {
    const c = CALC.LIST.find((x) => x.id === params.get('c')), id = c ? c.id : params.get('c') === 'unit' ? 'unit' : '';
    const name = c ? c.title : id ? '단위 바꾸기' : '일반 계산';
    document.title = `${c || id ? `${name} — ` : ''}계산기 — 조사설계실무요령`;
    const chips = [['', '일반 계산'], ...CALC.LIST.map((x) => [x.id, x.name]), ['unit', '단위 바꾸기']];
    let body = '';
    if (c) {
      const mode = c.modes ? (c.modes.find((m) => m[0] === params.get('w')) || c.modes[0])[0] : '';
      const sec = idx.byId.get(c.src[0]);
      body = `<div class="calc2"><form class="ccard cform" data-c="${c.id}" data-w="${mode}" autocomplete="off">
          ${c.modes ? `<div class="cmodes" role="group" aria-label="구할 값">${c.modes.map(([k, l]) => `<button type="button" data-act="calc-mode" data-w="${k}" aria-pressed="${k === mode}">${esc(l)}</button>`).join('')}</div>` : ''}
          ${c.fields(mode).map((f) => { const val = params.has(f.k) ? params.get(f.k) : f.def || ''; return `<div class="cf"><label for="cf-${f.k}">${esc(f.label)}${f.unit ? ` <span class="muted">(${esc(f.unit)})</span>` : ''}</label><input id="cf-${f.k}" name="${f.k}" value="${esc(val)}" maxlength="60" placeholder="${esc(/^[\d./]+$/.test(f.ph) ? `예: ${f.ph}` : f.ph)}" aria-describedby="ch-${f.k}"><p class="ch" id="ch-${f.k}" data-hint="${esc(f.hint || '')}">${esc(f.hint || '')}</p></div>`; }).join('')}
          <p class="cf-b"><button type="button" class="btn" data-act="calc-reset">지우기</button></p></form>
        <section class="ccard cout" aria-label="계산 결과"><div class="cres" aria-live="polite"></div>
          <div class="csrc"><p class="cfm">${esc(c.formula)}</p><p><a href="#/s/${c.src[0]}?at=${c.src[1]}">본문 식 보기 — 제${sec.vol}편 ${esc(secLabel(sec))}</a></p>${c.tables.map(([sid, bi, l]) => `<p><a href="#/t/${sid}/${bi}">${esc(l)} 표</a></p>`).join('')}</div></section></div>`;
    } else if (id) {
      const gi = Math.max(0, CALC.UNITS.findIndex((u) => u[0] === params.get('g'))), [g, us] = CALC.UNITS[gi], from = us.some((u) => u[0] === params.get('u')) ? params.get('u') : us[0][0];
      body = `<form class="ccard cunit" data-g="${esc(g)}" autocomplete="off"><div class="cmodes" role="group" aria-label="단위 종류">${CALC.UNITS.map((u) => `<button type="button" data-act="calc-unit" data-g="${esc(u[0])}" aria-pressed="${u[0] === g}">${esc(u[0])}</button>`).join('')}</div>
        <div class="curow"><label class="sr" for="cu-v">바꿀 값</label><input id="cu-v" value="${esc(params.has('v') ? params.get('v') : '1')}" maxlength="60"><label class="sr" for="cu-u">단위</label><select id="cu-u">${us.map((u) => `<option${u[0] === from ? ' selected' : ''}>${esc(u[0])}</option>`).join('')}</select></div><div class="cres" aria-live="polite"></div></form>`;
    } else {
      body = `<div class="calc2"><form class="ccard cplain" autocomplete="off"><label class="sr" for="ce">계산할 식</label><input id="ce" value="${esc(params.get('e') || '')}" maxlength="200" placeholder="예: (3.5+0.9)×0.6" autocapitalize="off" spellcheck="false"${matchMedia('(pointer: coarse)').matches ? ' inputmode="none"' : ''}>
          <p class="cans" aria-live="polite"></p><div class="ckeys">${KEYS.map(([k, l, a]) => `<button type="button" data-act="calc-key" data-k="${k}"${a ? ` aria-label="${a}"` : ''}${/[÷×−+=]/.test(k) ? ` class="${k === '=' ? 'eq' : 'op'}"` : ''}>${l || k}</button>`).join('')}</div></form>
        <section class="ccard clog" aria-label="지난 계산">${calcLogHtml()}</section></div>`;
    }
    return topbar('', 'all', 'calc') + `<main id="main" class="page"><div class="main calc-page">
      <div class="pagehead"><p class="eyebrow">CALCULATOR</p><h1>계산기</h1></div>
      <nav class="chips" aria-label="계산 종류">${chips.map(([k, l]) => `<a href="#/calc${k ? `?c=${k}` : ''}"${k === id ? ' aria-current="true"' : ''}>${l}</a>`).join('')}</nav>
      ${c ? `<h2 class="ctitle">${esc(c.title)}</h2>` : ''}${body}
      ${c ? '<p class="muted cnote">본문의 식에 넣은 값을 그대로 셈한 참고용 결과입니다. 식의 적용 조건과 계수는 본문에서 확인하세요. 칸에는 1/3000, 0.5*60 같은 식도 넣을 수 있습니다.</p>' : ''}
    </div></main>${bottomnav('')}`;
  }
  function calcSetup() {
    const on = app.querySelector('.chips [aria-current]');
    if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.offsetLeft - 60;   // 폰: 고른 종류가 보이게
    calcRun();
  }
  /** 넣은 값으로 다시 셈한다. keep: 주소는 그대로 */
  function calcRun() {
    const form = app.querySelector('.cform'), unit = app.querySelector('.cunit'), plain = app.querySelector('.cplain');
    if (form) {
      const c = CALC.LIST.find((x) => x.id === form.dataset.c), mode = form.dataset.w, raw = {};
      form.querySelectorAll('input').forEach((i) => { raw[i.name] = i.value; });
      const r = CALC.read(c, mode, raw), out = app.querySelector('.cres');
      form.querySelectorAll('input').forEach((i) => { const p = document.getElementById(`ch-${i.name}`), bad = r.bad[i.name]; i.toggleAttribute('aria-invalid', !!bad); if (bad) i.setAttribute('aria-invalid', 'true'); p.classList.toggle('bad', !!bad); p.textContent = bad || p.dataset.hint; });
      if (Object.keys(r.bad).length) { out.innerHTML = '<p class="muted">붉게 표시된 칸을 고치면 결과가 나옵니다.</p>'; return; }
      if (r.left.length) { out.innerHTML = `<p class="muted">${r.left.length > 3 ? '값을 넣으면 결과가 바로 나옵니다.' : `남은 값: ${esc(r.left.join(', '))}`}</p>`; return; }
      const o = c.run(r.v, mode);
      if (o.error) { out.innerHTML = `<p class="bad">${esc(o.error)}</p>`; return; }
      const row = ([l, v, u, main, note]) => `<div${main ? ' class="big"' : ''}><dt>${esc(l)}</dt><dd><strong>${esc(CALC.fmt(v))}</strong> ${esc(u || '')}${note ? `<small>${esc(note)}</small>` : ''}</dd></div>`;
      out.innerHTML = `<dl>${o.rows.map(row).join('')}</dl>${(o.notes || []).filter(Boolean).map((n) => `<p class="cwarn">${esc(n)}</p>`).join('')}<p><button type="button" class="btn" data-act="calc-copy">${I.copy}결과 복사</button></p>`;
      out.dataset.copy = [c.title, `식: ${c.formula}`, ...c.fields(mode).filter((f) => (raw[f.k] || '').trim()).map((f) => `${f.label} = ${raw[f.k].trim()}${f.unit ? ' ' + f.unit : ''}`), '→ 결과', ...o.rows.map(([l, v, u, , note]) => `${l} = ${CALC.fmt(v)}${u ? ' ' + u : ''}${note ? ` (${note})` : ''}`), ...(o.notes || []).filter(Boolean).map((n) => `※ ${n}`), `근거: 조사설계실무요령 제${idx.byId.get(c.src[0]).vol}편 ${secLabel(idx.byId.get(c.src[0]))}`].join('\n');
    } else if (unit) {
      const us = CALC.UNITS.find((u) => u[0] === unit.dataset.g)[1], from = us.find((u) => u[0] === unit.querySelector('select').value), out = unit.querySelector('.cres');
      let v;
      try { v = CALC.evaluate(unit.querySelector('input').value); } catch (e) { out.innerHTML = '<p class="muted">바꿀 값을 숫자나 식으로 넣으세요.</p>'; return; }
      out.innerHTML = `<dl>${us.filter((u) => u !== from).map((u) => `<div><dt>${esc(u[0])}</dt><dd><strong>${esc(CALC.fmtFull(Number((v * from[1] / u[1]).toPrecision(7))))}</strong></dd></div>`).join('')}</dl>`;
    } else if (plain) {
      const t = plain.querySelector('input').value.trim(), out = plain.querySelector('.cans');
      out.classList.remove('bad');
      if (!t) { out.textContent = ''; return; }
      try { out.textContent = `= ${CALC.fmtFull(CALC.evaluate(t))}`; } catch (e) { out.textContent = ''; }   // 치는 동안에는 덜 끝난 식을 나무라지 않는다
    }
  }
  let calcT = 0;
  const calcSoon = () => { clearTimeout(calcT); calcT = setTimeout(calcSave, 400); };   // 치는 동안에는 미룬다 — 주소를 너무 자주 바꾸면 브라우저가 막고, 그 뒤의 화면 이동까지 듣지 않는다
  function calcSave() {   // 넣은 값을 주소에
    clearTimeout(calcT); calcT = 0;
    if (parseHash().parts[0] !== 'calc' || !app.querySelector('.calc-page')) return;
    const form = app.querySelector('.cform'), unit = app.querySelector('.cunit'), plain = app.querySelector('.cplain'), p = new URLSearchParams();
    if (form) { p.set('c', form.dataset.c); if (form.dataset.w) p.set('w', form.dataset.w); form.querySelectorAll('input').forEach((i) => { const f = i.value.trim(); if (f !== i.defaultValue || f) p.set(i.name, f); }); } else if (unit) { p.set('c', 'unit'); p.set('g', unit.dataset.g); p.set('u', unit.querySelector('select').value); p.set('v', unit.querySelector('input').value.trim()); } else if (plain && plain.querySelector('input').value.trim()) p.set('e', plain.querySelector('input').value.trim());
    calcPut(p);
  }
  function calcEqual() {   // 일반 계산의 '=': 답을 지난 계산에 남기고 식 칸에 답을 넣어 이어서 셈하게
    const i = document.getElementById('ce'), q = i.value.trim(), out = app.querySelector('.cans');
    if (!q) return;
    let v;
    try { v = CALC.evaluate(q); } catch (e) { out.classList.add('bad'); out.textContent = `${e.message} — 식을 확인하세요`; return; }
    const a = CALC.fmtFull(v);
    if (a !== q) { store.set('krc.calc', JSON.stringify([[q, a], ...calcLog().filter((x) => x[0] !== q)].slice(0, 10))); app.querySelector('.clog').innerHTML = calcLogHtml(); }
    i.value = a; i.setSelectionRange(a.length, a.length);
    out.textContent = `${q.replace(/=$/, '')} =`;
    calcSave();
  }
  function calcKey(k) {
    const i = document.getElementById('ce');
    if (k === '=') { calcEqual(); return; }
    let [a, b] = [i.selectionStart, i.selectionEnd];
    if (a === null) a = b = i.value.length;
    if (k === 'C') i.value = '';
    else if (k === 'B') { if (a === b && a > 0) a--; i.value = i.value.slice(0, a) + i.value.slice(b); } else { i.value = i.value.slice(0, a) + k + i.value.slice(b); a += k.length; }
    if (k === 'C') a = 0;
    i.setSelectionRange(a, a);
    i.scrollLeft = i.scrollWidth;
    calcRun(); calcSoon();
  }
  app.addEventListener('input', (e) => { if (e.target.closest('.calc-page')) { calcRun(); calcSoon(); } });
  document.addEventListener('click', (e) => { if (calcT && e.target.closest && e.target.closest('a')) calcSave(); }, true);   // 다른 화면으로 가기 전에 마저 적어 둔다(뒤로 오면 그대로)
  app.addEventListener('submit', (e) => { if (e.target.closest('.calc-page')) { e.preventDefault(); if (e.target.matches('.cplain')) calcEqual(); } });
  /** 검색어에 맞는 계산기를 결과 위에 한 줄로 */
  function calcHitHtml(q) {
    const h = CALC.find(q);
    return h ? `<p class="m3hit">${I.calc}<span class="k">계산기</span>${h.all ? '<a href="#/calc">계산기 열기</a>' : h.list.map((c) => `<a href="#/calc?c=${c.id}">${esc(c.title)}</a>`).join('')}</p>` : '';
  }

  /* ---------------- 홈 ---------------- */
  function viewHome() {
    document.title = '조사설계실무요령';
    return `<header class="home-top"><div class="in">
        <a class="brand" href="#/">${ORG} <small>조사설계실무요령</small></a>
        <nav class="nav" aria-label="주 메뉴"><a href="#/terms">용어</a><a href="#/flow">업무 흐름</a><a href="#/fac">시설정보</a><a href="#/toc">목차</a><a href="#/tables">표 모음</a><a href="#/3d">3D 그림</a><a href="#/calc">계산기</a><a href="#/saved">저장 목록</a>${scaleBtn}</nav>${scaleBtnM}
      </div></header>
      <main id="main" class="home-main">
        <section class="hero" aria-label="검색">
          <div class="band"><div class="in"><p class="eyebrow">KRC · DESIGN GUIDELINE</p><h1>무엇을 찾으세요?</h1></div></div>
          <div class="in2"><div class="row">${searchForm('', 'all', true)}${FEATURES.ask ? `<a class="ask" href="#/ask" data-act="ask">${I.ask}질문하기</a>` : ''}</div>
          <p class="ex"><span class="sr">예: </span>${[['여유고', `#/search?q=${q2('여유고')}`], ['물넘이', `#/search?q=${q2('물넘이')}`], ['4.2.1', `#/search?q=${q2('4.2.1')}`], ['필댐의 여유고는?', `#/search?q=${q2('필댐의 여유고는?')}`]].map(([l, h]) => `<a class="tchip" href="${h}">${l}</a>`).join('')}</p></div>
        </section>
        <section class="facilities" aria-label="시설·분야로 찾기">
          <div class="head"><div><p class="eyebrow">BROWSE</p><h2>시설·분야로 찾기</h2></div><a href="#/flow">업무 흐름으로 보기 →</a></div>
          <div class="tiles">${FACILITIES.map(([n, id, d]) => `<a class="tile" href="#/s/${id}"><span class="ic">${fac(d)}</span>${n}</a>`).join('')}</div>
        </section>
        <nav class="homelinks" aria-label="바로가기"><a href="#/toc">${I.list}목차</a><a href="#/tables">${I.table || I.list}표 모음</a><a href="#/3d">${I.cube}3D 그림</a><a href="#/calc">${I.calc}계산기</a><a href="#/saved">${I.bookmark}저장 목록</a></nav>
      </main>
      <footer class="src">${esc(SOURCE_LINE)}</footer>${bottomnav('home')}`;
  }

  /* ---------------- 검색결과 ---------------- */
  function viewSearch(params) {
    const q = (params.get('q') || '').trim();   // 공유 링크에 붙은 앞뒤 빈칸은 떼고 보인다
    const scope = params.get('scope') || 'all';
    const page = Math.max(1, parseInt(params.get('page'), 10) || 1);   // 'page=x' 같은 잘못된 값은 1쪽
    const vols = new Set((params.get('v') || '').split(',').filter(Boolean).map(Number));
    document.title = q ? `‘${q}’ 검색 — 조사설계실무요령` : '검색 — 조사설계실무요령';
    if (!q.trim()) return topbar('', scope, null, '') + `<main id="main" class="page"><div class="main"><p class="empty">검색어를 입력하세요.</p></div></main>${bottomnav('home')}`;

    if (scope === 'title') return viewTitleSearch(q, scope);
    const r = idx.search(q, { vols, scope });
    const tables = tablesMatching(q).list;
    const numHits = scope === 'body' ? [] : idx.byNumber(q, vols.size ? vols : null);
    const perPage = 20;
    const listHits = r.hits.filter((hit) => !r.titleHits.includes(hit.s));   // 위 '제목 일치' 카드와 겹치지 않게
    const shown = listHits.slice(0, page * perPage);
    const volBoxes = D.vols.map((v) => {
      const c = r.counts[v.id] || 0;
      const checked = c > 0 && (!vols.size || vols.has(v.id));   // 0건인 편은 체크 없이 흐리게(눌린 것처럼 보이지 않게)
      return `<label><input type="checkbox" data-vol="${v.id}"${checked ? ' checked' : ''}${c ? '' : ' disabled'}> 제${v.id}편 ${v.name}<span class="c">${c}</span></label>`;
    }).join('');
    const notes = [`<span class="tag info">띄어쓰기·표기 차이 무시</span>`];
    if (r.synonyms.length) notes.push(`<span class="tag calc">동의어 포함: ${esc(r.synonyms.join(', '))}</span>`);
    if (r.terms.length && (r.terms.length > 1 || r.terms.join('') !== q.trim())) notes.push(`<span class="tag info">찾은 말: ${esc(r.terms.join(', '))}</span>`);
    // 폰: 안내는 한 줄, '편으로 좁히기'는 옆으로 미는 칩(한 편 고르기) — 결과가 첫 화면에 바로 보이게
    const swapSyn = new Set((r.swapped || []).flatMap((x) => x[1])), also = r.synonyms.filter((w) => !swapSyn.has(w));   // 바꿔 찾은 말은 아래 tells에서 따로 알린다
    const sumLine = also.length ? `<p class="sumline">‘${esc(also.join(', '))}’도 함께 찾았습니다</p>` : '';   // 결과 수는 위 머리표(RESULTS · N)에
    const vHref = (id) => `#/search?${new URLSearchParams(Object.assign({ q }, scope !== 'all' ? { scope } : {}, id ? { v: String(id) } : {}))}`;
    const one = vols.size === 1 ? [...vols][0] : 0;
    const vTotal = Object.values(r.counts).reduce((a, b) => a + b, 0);
    const vchips = Object.keys(r.counts).length > 1 ? `<nav class="chips vchips" aria-label="편으로 좁히기"><a href="${vHref(0)}"${vols.size ? '' : ' aria-current="true"'}>전체 <span>${vTotal}</span></a>${D.vols.filter((v) => r.counts[v.id]).map((v) => `<a href="${vHref(v.id)}"${one === v.id ? ' aria-current="true"' : ''}>제${v.id}편 ${esc(v.name)} <span>${r.counts[v.id]}</span></a>`).join('')}</nav>` : '';

    // 검색어 전체가 용어일 때만(낱말 하나일 때는 조사를 뗀 형태도) — '저수지 여유고'에서 '저수지' 정의가 뜨지 않게
    const defHit = scope === 'body' ? null : termFor(q, r.terms.length === 1 && !(r.missing || []).length ? r.terms : []);
    // 고쳐 읽은 오타와 원문에 없어 뺀 말은 반드시 알린다 — 모르면 엉뚱한 결과를 답으로 믿는다(동사 꼴은 알릴 것 없음)
    const missed = (r.missing || []).filter((w) => w.length > 1 && !/(하면|되면|으면|려면|해서|해야|하나|되나|나요|까요|가요|아요|어요|해요|인가|한가|는지|은지|한지|할지|하는|되는|있는|없는|하지|합니까|습니까|합니다|습니다|한다|된다|이다|하며|으며|하게|주세요|해줘|려줘)$/.test(w));
    const asTyped = (w) => { const i = q.toLowerCase().indexOf(w); return i >= 0 ? q.slice(i, i + w.length) : w; };   // 'bim'이 아니라 친 대로 'BIM'
    const tells = [
      ...(r.swapped || []).map(([w, by]) => `‘${esc(asTyped(w))}’ — 실무요령에는 없는 말이라 <strong>‘${esc(by.join(', '))}’</strong>${roOf(by[by.length - 1])} 찾았습니다.`),
      ...(r.fixed || []).map(([a, b]) => `‘${esc(a)}’ → <strong>‘${esc(b)}’</strong>${roOf(b)} 고쳐 찾았습니다.`),
      ...(missed.length && r.hits.length ? [`${missed.map((w) => `‘${esc(asTyped(w))}’`).join(', ')} — 실무요령에 없는 말이라 빼고 찾았습니다.`] : []),
    ];
    // 비슷한 원문 말: 결과가 있으면 알림 줄 끝에 한 줄로, 없으면 '찾지 못했습니다' 상자 맨 위에 단추로
    const dym = idx.didYouMean(q, GL.map((g) => g.t));
    const swapQ = (w, x) => { const i = q.toLowerCase().indexOf(w); return i >= 0 ? q.slice(0, i) + x + q.slice(i + w.length) : x; };
    const dymHref = (w, x) => `#/search?${new URLSearchParams(Object.assign({ q: swapQ(w, x) }, scope !== 'all' ? { scope } : {}))}`;
    if (r.hits.length) dym.forEach(([w, xs]) => tells.push(`‘${esc(asTyped(w))}’ 대신 혹시 ${xs.map((x) => `<a class="dym" href="${dymHref(w, x)}">${esc(x)}</a>`).join(' · ')}${josa(xs[xs.length - 1], '을', '를')} 찾으셨나요?`));
    const tellLine = tells.length ? `<p class="tell" role="status">${tells.join('<br>')}</p>` : '';
    const numCards = numHits.slice(0, 7).map((s) => `<a class="titlehit" href="#/s/${s.id}"><span class="k">절 번호</span><span class="t">${numTag(s.num)}<span class="tt">${esc(s.title)}</span></span><span class="path">${esc(idx.path(s).join(' › '))}${s.page ? ' · p.' + s.page : ''}</span></a>`).join('');
    const titleCards = r.titleHits.map((s) => `<a class="titlehit" href="#/s/${s.id}?q=${q2(q)}"${s.title_raw && s.title_raw !== s.title ? ` title="원문 표기 ‘${esc(s.title_raw)}’"` : ''}><span class="k">제목 일치</span><span class="t">${numTag(s.num)}<span class="tt">${S.highlight(s.title, r.alts)}</span></span><span class="path">${esc(idx.path(s).join(' › '))}${s.page ? ' · p.' + s.page : ''}</span></a>`).join('');
    const items = shown.map((hit) => {
      const s = hit.s;
      const snips = idx.snippets(hit, r.alts, 2).map((x) => `<span class="snip">${x.kind === 'table' || x.kind === 'cap' ? '<span class="k">[표]</span>' : x.kind === 'figword' ? '<span class="k">[그림]</span>' : ''}${x.html}</span>`).join('');
      return `<li><div class="body">
          <span class="path">${esc(idx.path(s).join(' › '))}${s.page ? ' · p.' + s.page : ''}</span>
          <span class="ttl">${numTag(s.num)}<a href="#/s/${s.id}?q=${q2(q)}">${S.highlight(s.title, r.alts)}</a></span>
          ${snips}
        </div><button type="button" class="icon-btn" data-act="cite" data-id="${s.id}" aria-label="출처 복사" title="출처 복사">${I.copy}</button></li>`;
    }).join('');
    // 시설은 찾았고 본문에만 없을 때: 큰 '결과 없음' 상자 대신 한 줄 — 찾던 것(시설)이 바로 보이게
    const emptyMini = `<p class="empty noresult-mini">실무요령 본문에는 ‘${esc(q)}’${josa(q, '이', '가')} 나오지 않습니다. <a href="#/terms?q=${q2(q)}">용어 사전에서 찾기</a></p>`;
    // 시설 이름('용천저수지')이면 맨 위에 시설정보 카드 — 시설 자료(445KB)는 결과가 없거나 시설 종류 말이 들어 있을 때만 받는다
    const wantFac = scope !== 'body' && (vTotal <= 3 || FAC_WORD.test(q));   // '성주댐'처럼 본문에 한두 번 스친 이름도 시설을 본다
    if (wantFac && !window.KRC_FAC) {
      loadFac().then(() => {
        const slot = app.querySelector('[data-slot="fachit"]');
        if (slot && (parseHash().params.get('q') || '').trim() === q) {
          const fh = facHitHtml(q);
          slot.outerHTML = fh;
          const nr = fh && app.querySelector('.noresult');   // 시설은 찾았으면 '본문에 없음'은 한 줄로 줄인다
          if (nr) nr.outerHTML = emptyMini;
        }
      }, () => { /* 못 받으면 카드 없이 */ });
    }
    const facSlot = wantFac ? (window.KRC_FAC ? facHitHtml(q) : '<div data-slot="fachit"></div>') : '';
    const facFound = !!facSlot && !facSlot.startsWith('<div data-slot');
    const nothing = !vTotal && !numCards && !defHit;
    const filteredOut = !r.hits.length && vTotal > 0;   // 고른 편에만 없을 때(옛 주소 등)
    const emptyHtml = `<section class="empty card noresult"><p class="big">실무요령 본문에서 ‘${esc(q)}’${josa(q, '을', '를')} 찾지 못했습니다</p>
        ${dym.length ? `<p class="dymq">혹시 이 말을 찾으셨나요?</p><p class="ex dyms">${dym.flatMap(([w, xs]) => xs.map((x) => `<a class="btn primary" href="${dymHref(w, x)}">${esc(swapQ(w, x))}</a>`)).slice(0, 4).join('')}</p>` : ''}
        <p class="muted">${dym.length ? '아니면 ' : ''}이렇게 찾아보세요 — 짧은 낱말, 절 번호, 다른 표기</p>
        <p class="ex">${['저수지', '물넘이', '여유고', '4.2.1'].map((x) => `<a class="tchip" href="#/search?q=${q2(x)}">${x}</a>`).join('')}</p>
        <p class="go"><a href="#/terms?q=${q2(q)}">${I.book}용어 사전에서 찾기</a><a href="#/fac?q=${q2(q)}">${I.dam}시설정보에서 찾기</a><a href="#/toc">${I.list}전체 목차</a></p></section>`;
    const more = listHits.length > shown.length ? `<a class="btn" style="align-self:center" href="#/search?${new URLSearchParams({ q, scope, v: [...vols].join(','), page: page + 1 })}">결과 더 보기 (${listHits.length - shown.length}개 남음)</a>` : '';

    return topbar(q, scope, null, resultTabs(q, 'search', r.hits.length, tables.length)) + `<main id="main" class="page">
      <aside class="filters" aria-label="검색 필터"><details${wide(700) ? ' open' : ''}><summary>편으로 좁히기${vols.size ? ` (${vols.size}개 선택)` : ''}</summary><fieldset><legend class="sr">편</legend>${volBoxes}</fieldset></details></aside>
      <div class="main">
        <div class="reshead"><p class="eyebrow">RESULTS · ${r.hits.length.toLocaleString('ko-KR')}</p><h1>‘${esc(q)}’ 검색 결과</h1></div>
        ${tellLine}${vchips}${sumLine}
        <div class="summary"><span class="muted">본문 ${r.total.toLocaleString('ko-KR')}문단에 나옴</span>${notes.join('')}</div>
        ${facSlot}${defHit ? defCard(defHit) : ''}${scope === 'body' ? '' : calcHitHtml(q) + m3HitHtml(q)}${numCards}${titleCards}
        ${items ? `<ol class="results">${items}</ol>${more}` : nothing ? (facFound ? emptyMini : emptyHtml) : filteredOut ? `<p class="empty card">고른 편에는 ‘${esc(q)}’${josa(q, '이', '가')} 없습니다. <a href="${vHref(0)}">전체 편에서 보기 (${vTotal}개 절)</a></p>` : ''}
      </div>
      <aside class="side">
        ${FEATURES.ask ? `<a class="card titlehit" style="background:var(--surface)" href="#/ask?q=${q2(q)}"><span class="k">${I.ask} 질문으로 찾기</span><span>${esc(q)}</span></a>` : ''}
        ${tables.length ? `<section class="card"><h2>검색어가 들어간 표</h2>${tables.slice(0, 5).map((t) => `<a class="lnk" href="#/t/${t.s.id}/${t.bi}"><span>${S.highlight(t.caption, r.alts)}</span><small>제${t.s.vol}편 › ${esc(t.s.chapter === 'app' && t.s.num ? '부록 ' + t.s.num : t.s.num)}${pageRef(t.s, t.bi) ? ' · ' + pageRef(t.s, t.bi) : ''}</small></a>`).join('')}${tables.length > 5 ? `<a class="lnk" href="#/tables?q=${q2(q)}">표 ${tables.length}개 모두 보기 →</a>` : ''}</section>` : ''}
      </aside>
    </main>${bottomnav('home')}`;
  }

  /* 조사 '로/으로': 받침이 있으면(ㄹ 빼고) '으로', 한글로 끝나지 않으면 '로' */
  function roOf(w) {
    const j = /[가-힣]$/.test(w || '') ? (w.charCodeAt(w.length - 1) - 0xAC00) % 28 : 0;
    return j && j !== 8 ? '으로' : '로';
  }
  /* 조사 '을/를'·'이/가': 한글로 끝나면 하나만, 숫자·영문으로 끝나면 '을(를)'처럼 둘 다 */
  function josa(w, a, b) {
    const t = String(w || '').trim();
    return !/[가-힣]$/.test(t) ? `${a}(${b})` : (t.charCodeAt(t.length - 1) - 0xAC00) % 28 ? a : b;
  }
  function viewTitleSearch(q, scope) {
    const n = S.norm(q);
    const list = idx.byNumber(q).concat(idx.sections.filter((s) => s.title && (s.normTitle.includes(n) || s.num.startsWith(q.trim()))));
    const all = [...new Map(list.map((s) => [s.id, s])).values()], uniq = all.slice(0, 100);
    return topbar(q, scope, null, resultTabs(q, 'search')) + `<main id="main" class="page"><div class="main">
      <div class="reshead"><p class="eyebrow">RESULTS · ${all.length.toLocaleString('ko-KR')}</p><h1>‘${esc(q)}’ 절 번호·제목 검색</h1></div>
      ${all.length > uniq.length ? `<p class="muted">앞의 ${uniq.length}개만 보여 줍니다. 낱말을 더 넣으면 좁혀집니다.</p>` : ''}
      ${uniq.length ? `<ol class="results">${uniq.map((s) => `<li><div class="body"><span class="path">${esc(idx.path(s).join(' › '))}${s.page ? ' · p.' + s.page : ''}</span><span class="ttl">${numTag(s.num)}<a href="#/s/${s.id}">${S.highlight(s.title, [q])}</a></span></div></li>`).join('')}</ol>` : '<p class="empty card">해당하는 절이 없습니다.</p>'}
    </div></main>${bottomnav('home')}`;
  }

  /* ---------------- 질문 답변 (서버 연결: 원문 발췌 또는 AI 답변, 서버가 없으면 근거 후보) ---------------- */
  let askCtl = null;
  function viewAsk(params) {
    const q = params.get('q') || '';
    document.title = '질문 답변 — 조사설계실무요령';
    if (!q.trim()) {
      return topbar('', 'all', null, '') + `<main id="main" class="page"><div class="main"><section class="card"><h2>질문하기</h2><p>위 검색창에 질문을 문장으로 입력하세요. 예: <a href="#/ask?q=${q2('물넘이 게이트가 없는 필댐의 여유고는 어떻게 정해?')}">물넘이 게이트가 없는 필댐의 여유고는 어떻게 정해?</a></p></section></div></main>${bottomnav('home')}`;
    }
    const r = idx.search(q);
    return topbar(q, 'all', null, resultTabs(q, 'ask', r.hits.length, tablesMatching(q).list.length)) + `<main id="main" class="page" data-ask="${esc(q)}">
      <div class="main">
        <ol class="steps" aria-label="진행 단계">
          <li class="wait" data-step="search">원문 검색</li><li class="wait" aria-hidden="true">—</li>
          <li class="wait" data-step="read">근거 찾기</li><li class="wait" aria-hidden="true">—</li>
          <li class="wait" data-step="answer">답변 작성</li>
        </ol>
        <div data-slot="notice"></div>
        <section class="card answer" aria-label="답변" aria-live="polite" aria-busy="true">
          <div class="ans-head"><span class="ans-label"><span data-slot="icon">${I.ask}</span> <span data-slot="label">답변</span></span><span class="tag info">참고용 — 설계 적용 전 원문 확인</span></div>
          <div data-slot="answer"><div class="sk" style="height:18px;width:92%"></div><div class="sk" style="height:18px;width:80%"></div><div class="sk" style="height:18px;width:60%"></div></div>
          <div data-slot="checks"></div>
          <div class="ans-tools" data-slot="tools" hidden>
            <button type="button" class="btn outline" data-act="copy-answer">${I.copy}답변 복사 (출처 포함)</button>
            <span style="flex:1 1 auto"></span>
            <span class="muted">이 답변이 맞나요?</span>
            <button type="button" class="btn" data-act="vote" data-vote="up">도움됨</button>
            <button type="button" class="btn" data-act="vote" data-vote="report">잘못된 답변 신고</button>
          </div>
        </section>
        <a href="#/search?q=${q2(q)}">키워드 검색결과 전체 보기 →</a>
      </div>
      <aside class="side ev-side" aria-label="근거 원문">
        <h2 style="margin:0;font-size:1.25rem">근거 원문 <span class="muted" data-slot="evcount"></span></h2>
        <ol class="evidence" data-slot="evidence"><li class="card"><div class="sk" style="height:16px;width:70%"></div><div class="sk" style="height:16px;width:90%"></div></li></ol>
        <section class="card" data-slot="citebox" hidden><h2>출처 표기 (복사 형식)</h2><p style="margin:0;color:var(--ink-2);font-size:.9375rem" data-slot="cite"></p></section>
      </aside>
    </main>${bottomnav('home')}`;
  }

  /** 답변 글 → HTML: 목록·문단, [n]은 근거로 이동하는 단추 */
  function formatAnswer(text) {
    const cite = (s) => esc(s).replace(/\[(\d+)\]/g, (_, n) => `<button type="button" class="cite" data-act="ev" data-n="${n}" aria-label="근거 ${n}">${n}</button>`);
    const lines = text.split('\n');
    let html = '', inList = false;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const li = /^[-•·*]\s+(.*)$/.exec(line);
      if (li) { if (!inList) { html += '<ul>'; inList = true; } html += `<li>${cite(li[1])}</li>`; continue; }
      if (inList) { html += '</ul>'; inList = false; }
      html += `<p>${cite(line)}</p>`;
    }
    return html + (inList ? '</ul>' : '');
  }

  function askFallback(main, q, reason) {
    const r = idx.search(q);
    const top = r.hits.slice(0, 5);
    const slot = (n) => main.querySelector(`[data-slot="${n}"]`);
    slot('notice').innerHTML = `<div class="notice">${I.info}<span><strong>${esc(reason)}</strong> 질문에서 찾은 키워드(${esc(r.terms.join(', '))})로 가장 관련 있는 원문 절을 보여 줍니다.</span></div>`;
    slot('label').textContent = '근거 후보';
    slot('answer').innerHTML = top.length ? `<p style="margin:0">오른쪽 근거 원문 ${top.length}곳을 확인하세요.</p>` : '<p style="margin:0">관련 원문을 찾지 못했습니다. 시설명이나 절 번호를 넣어 다시 질문해 주세요.</p>';
    renderEvidence(main, top.map((hit, i) => ({ n: i + 1, id: hit.s.id, path: idx.path(hit.s).join(' › '), num: hit.s.num, title: hit.s.title, page: hit.s.page, year: hit.s.year, vol: hit.s.vol, quoteHtml: idx.snippets(hit, r.alts, 2).map((x) => x.html).join('<br>') })), r.terms);
    setStep(main, 'search', 'done'); setStep(main, 'read', 'done', `근거 후보 ${top.length}곳`); setStep(main, 'answer', 'wait', '요약 없음');
    main.querySelector('.answer').setAttribute('aria-busy', 'false');
  }

  function setStep(main, step, state, label) {
    const el = main.querySelector(`[data-step="${step}"]`);
    if (!el) return;
    el.className = state === 'done' ? 'done' : state === 'run' ? 'run' : 'wait';
    const base = label || el.dataset.label || el.textContent.replace(/^\s*/, '');
    el.dataset.label = el.dataset.label || el.textContent;
    el.innerHTML = (state === 'done' ? I.check + ' ' : state === 'run' ? '<span class="dot" aria-hidden="true"></span>' : '') + esc(base);
  }

  function renderEvidence(main, list, keywords) {
    const box = main.querySelector('[data-slot="evidence"]');
    main.querySelector('[data-slot="evcount"]').textContent = list.length ? `${list.length}곳` : '';
    const kq = q2((keywords || []).join(' '));
    box.innerHTML = list.map((e) => `<li id="ev${e.n}" class="ev">
        <span style="display:flex;align-items:center;gap:8px"><span class="cite">${e.n}</span><span class="path">제${e.vol}편(${e.year})${e.page ? ' · p.' + e.page : ''}</span></span>
        <a class="ev-title" href="#/s/${e.id}?q=${kq}">${numTag(e.num)}${esc(e.title)}</a>
        <span class="path" style="font-size:.875rem">${esc(e.path)}</span>
        <span class="ev-quote">${e.quoteHtml || S.highlight(e.quote || '', keywords || [])}</span>
      </li>`).join('') || '<li class="muted">근거가 없습니다.</li>';
    const first = list[0] && idx.byId.get(list[0].id);
    const citebox = main.querySelector('[data-slot="citebox"]');
    if (first) { citebox.hidden = false; main.querySelector('[data-slot="cite"]').textContent = citation(first); }
  }

  async function startAsk(main) {
    const q = main.dataset.ask;
    if (askCtl) askCtl.abort();
    const ctl = askCtl = new AbortController();
    const slot = (n) => main.querySelector(`[data-slot="${n}"]`);
    const state = { answer: '', evidence: [], keywords: [], status: '', mode: '' };
    main._ask = state;
    setStep(main, 'search', 'run');
    let res;
    try {
      if (location.protocol === 'file:') throw new Error('file');
      res = await fetch('api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q }), signal: ctl.signal });
      if (!res.ok || !(res.headers.get('content-type') || '').includes('text/event-stream')) throw new Error('no server');
    } catch (e) {
      if (ctl.signal.aborted) return;
      return askFallback(main, q, '답변 서버에 연결되지 않았습니다.');
    }
    let frame = 0;
    const paint = () => { frame = 0; slot('answer').innerHTML = formatAnswer(state.answer) || '<div class="sk" style="height:18px;width:60%"></div>'; };
    const handlers = {
      stage(d) {
        if (d.step === 'search' && d.status === 'done') {
          state.keywords = d.keywords || [];
          setStep(main, 'search', 'done', `원문 검색 · ${state.keywords.join(', ')}`);
          setStep(main, 'read', 'done', `근거 ${d.found}곳`);
        }
        if (d.step === 'answer') setStep(main, 'answer', 'run', d.status === 'queued' ? '답변 대기 중 (다른 질문 처리 중)' : '답변 작성 중');
      },
      evidence(list) { state.evidence = list; renderEvidence(main, list, state.keywords); },
      delta(d) { state.answer += d.text; if (!frame) frame = setTimeout(paint, 40); },   // 배경 탭에서도 그려지도록 타이머 사용
      notice(d) { slot('notice').innerHTML = `<div class="notice">${I.info}<span>${esc(d.message)}</span></div>`; },
      check(c) {
        const bad = c.sentences.filter((s) => s.issues.some((i) => i.type !== 'no_ref'));
        if (!bad.length) return;
        slot('checks').innerHTML = `<div class="warnbox"><strong>근거 확인 필요</strong><ul>${bad.map((s) => `<li>${esc(s.text.replace(/\[\d+\]/g, '').slice(0, 80))} — ${s.issues.filter((i) => i.type !== 'no_ref').map((i) => (i.type === 'number_not_in_source' ? `수치 ${esc(i.detail)}이(가) 근거 원문에 없음` : `없는 근거 번호 [${esc(i.detail)}]`)).join(', ')}</li>`).join('')}</ul></div>`;
      },
      error(d) { if (d.code === 'model_interrupted') slot('notice').innerHTML = `<div class="notice">${I.info}<span>답변이 중간에 끊겼습니다. (${esc(d.message)})</span></div>`; },
      done(d) {
        state.status = d.status; state.mode = d.mode;
        if (frame) clearTimeout(frame);
        if (state.answer) paint();
        main.querySelector('.answer').setAttribute('aria-busy', 'false');
        if (d.status === 'answered') {
          setStep(main, 'answer', 'done', d.mode === 'excerpt' ? '원문 발췌 완료' : '답변 완료');
          slot('label').textContent = d.mode === 'excerpt' ? '원문 발췌' : 'AI 답변';
          if (d.mode === 'llm') slot('icon').innerHTML = I.spark;
          slot('tools').hidden = false;
        } else if (d.status === 'need_clarification') {
          setStep(main, 'answer', 'wait', '질문 확인 필요');
          slot('label').textContent = '질문을 좁혀 주세요';
          slot('answer').innerHTML = `<p style="margin:0 0 10px;font-size:1.125rem;font-weight:700">${esc(d.clarify)}</p><p class="muted" style="margin:0">근거가 여러 갈래로 나뉘어, 답을 지어내지 않고 먼저 확인합니다. 위 검색창에서 질문을 고쳐 다시 물어보세요.</p>`;
        } else if (d.status === 'no_evidence') {
          setStep(main, 'read', 'wait', '근거 없음'); setStep(main, 'answer', 'wait');
          slot('answer').innerHTML = '<p style="margin:0">실무요령 원문에서 근거를 찾지 못했습니다. 근거 없는 답은 만들지 않습니다. 시설명이나 절 번호를 넣어 다시 질문해 주세요.</p>';
          renderEvidence(main, [], []);
        } else {
          askFallback(main, q, '답변을 만들지 못했습니다.');
        }
      },
    };
    try {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let k;
        while ((k = buf.indexOf('\n\n')) >= 0) {
          const block = buf.slice(0, k); buf = buf.slice(k + 2);
          const ev = /^event: (.+)$/m.exec(block);
          const data = /^data: (.+)$/m.exec(block);
          if (ev && data && handlers[ev[1]]) handlers[ev[1]](JSON.parse(data[1]));
        }
      }
    } catch (e) {
      if (!ctl.signal.aborted && !state.status) askFallback(main, q, '답변을 받는 중 연결이 끊겼습니다.');
    }
  }

  /* ---------------- 본문 ---------------- */
  function chapterRun(s) {
    const v = volOf(s);
    let start = s.order;
    while (start > 0 && v.sections[start].level !== 1) start--;
    let end = start + 1;
    while (end < v.sections.length && v.sections[end].level !== 1) end++;
    return v.sections.slice(start, end);
  }
  function childrenOf(s) {
    const v = volOf(s);
    const out = [];
    for (let i = s.order + 1; i < v.sections.length; i++) {
      const x = v.sections[i];
      if (x.level <= s.level) break;
      if (x.level === s.level + 1) out.push(x);
    }
    return out;
  }
  /** run 하나 → HTML: 글 · 수식 · 위첨자(m³) · 아래첨자(h<sub>w</sub>) */
  const runHtml = (r, hl) => (typeof r === 'string' ? hl(r) : r.eq != null ? E.render(r.eq) : r.sup != null ? (/^[o。]$/.test(r.sup) ? '°' : `<sup>${hl(r.sup)}</sup>`) : `<sub>${hl(r.sub)}</sub>`);
  function renderRuns(b, alts) {
    const hl = (t) => (alts && alts.length ? S.highlight(t, alts) : esc(t));
    if (!b.runs) return hl(b.text);
    return b.runs.map((r) => runHtml(r, hl)).join('');
  }
  /** '부  안  댐'처럼 한 글자씩 띄운 셀은 붙여서 보여 준다 (원문 데이터는 그대로) */
  // 줄바꿈으로 쌓은 것은 세로로 쓴 한글('경⏎비')만 붙인다 — 'B⏎C⏎D' 같은 값 나열이 'BCD'로 붙지 않게
  const tidyCell = (t) => {
    const s = t.trim();
    if (s.includes('\n')) return /^(\d+\)\s*)?[가-힣]([ \t]*\n\s*[가-힣])+$/.test(s) ? s.replace(/\s+/g, '').replace(/^(\d+\))/, '$1 ') : t.split('\n').map((x) => (/^\S(\s+\S){2,}$/.test(x.trim()) ? x.replace(/\s+/g, '') : x)).join('\n');
    return /^\S(\s+\S){2,}$/.test(s) ? t.replace(/\s+/g, '') : t;
  };
  function renderTable(b, alts, extraAttrs) {
    const nb = (t) => t.replace(/(^|\n)([ \t]*[-◦○ㅇ•·ㆍ․∙▪□◇△※*①-⑮])(?:[ \t]+(?=\S)|(?=[가-힣]))/g, '$1$2\u00a0');   // 글머리표와 첫 낱말은 붙여 둔다 — 좁은 칸에서 '◦'만 한 줄을 차지하지 않게
    const hl = (t) => { t = nb(tidyCell(t)); return alts && alts.length ? S.highlight(t, alts) : esc(t); };
    // 셀 안 수식은 runs로 그린다 (수식 없는 셀은 글 그대로)
    const cellHtml = (c) => (c.runs ? c.runs.map((r) => runHtml(r, hl)).join('') : c.img && !c.text ? '<span class="cimg">(그림)</span>' : hl(c.text));   // 그림만 든 칸은 빈칸으로 보이지 않게
    const rows = [];
    b.cells.forEach((c) => { (rows[c.r] = rows[c.r] || []).push(c); });
    // 첫 줄은 열 제목(th) — 화면 읽기 프로그램이 칸을 읽을 때 열 제목을 함께 읽는다 (한 줄짜리 표는 제목줄이 없다)
    // 첫 줄 칸이 아래로 합쳐져 있으면(두 줄 머리) 그 줄 수까지 제목으로 — '조도계수' 아래 '최소치·표준치·최대치'도
    const span = rows[0] ? Math.max(...rows[0].map((c) => c.rs || 1)) : 1;
    const head = rows.length > 1 ? (span <= 3 && span < rows.length ? span : 1) : 0;
    const cell = (c, ri) => { const tag = ri < head ? 'th' : 'td'; return `<${tag}${tag === 'th' ? ' scope="col"' : ''}${c.rs > 1 ? ` rowspan="${c.rs}"` : ''}${c.cs > 1 ? ` colspan="${c.cs}"` : ''}>${cellHtml(c)}</${tag}>`; };
    return `<table class="data"${extraAttrs || ''}><tbody>${rows.map((r, ri) => r ? `<tr>${r.map((c) => cell(c, ri)).join('')}</tr>` : '').join('')}</tbody></table>`;
  }
  const FIG_CAP = /^\[그림\s*[\d.\-]+\]/;
  /* 본문 속 '[표 7.4.1]'·'[그림 7.4.1] 참조' → 그 표·그림으로 가는 링크.
     같은 편에서 그 번호의 제목이 한 절에만 있을 때만 잇는다(번호가 겹치면 엉뚱한 곳으로 가지 않게 글 그대로) */
  // 원문 표기는 [표 4.3.6]·[표 4-3-6]·<표 4.3.6>·〔그림 5.7.1〕·[표 2.9-ⓐ]가 섞여 있다 (이미 이스케이프된 글이라 <는 &lt;)
  const REF_RE = /(?:\[|〔|&lt;)\s*(표|그림)\s*(\d+(?:[.-]\d+)*(?:-[ⓐ-ⓩ])?)\.?\s*(?:\]|〕|&gt;)/g;
  const REF_CAP = /^\s*\[\s*(표|그림)\.?\s*(\d+(?:\.\d+)*(?:-[\dⓐ-ⓩ]+)?)\s*\]/;
  const REF_SENT = /^\s*\[[^\]]+\]\s*(은|는|와|과|에서|에|의|를|을|및|이|가|로|으로|참조)(\s|,|$)/;
  let refMap = null;
  const refNs = (s) => s.vol + (/-app-/.test(s.id) ? 'a' : '');   // 제4편 부록(설계 사례)은 번호를 따로 매긴다
  function refTargets() {
    if (refMap) return refMap;
    refMap = new Map();
    for (const v of D.vols) for (const s of v.sections) s.blocks.forEach((b, bi) => {
      // 제목 문단만 목적지로 — '[표 3.7.1]은 이상과 같은 …'처럼 표 번호로 시작하는 본문 문장은 빼고
      // 제목이 그림 조각에 붙어 있는 것([그림 4.4.1] 등)도 목적지다
      const c = b.t === 'table' ? b.caption : b.t === 'fig' ? (b.caption || '').trim() : b.t === 'p' && b.text.length < 80 && !REF_SENT.test(b.text) ? b.text : '';
      const m = c && c.match(REF_CAP);
      if (!m) return;
      const k = `${refNs(s)}|${m[1]} ${m[2]}`, list = refMap.get(k) || refMap.set(k, []).get(k);
      const prev = list.find((x) => x.id === s.id && bi - x.bi <= 3);   // 표와 그 앞뒤 제목 문단은 하나로
      if (!prev) list.push({ id: s.id, ch: s.chapter, bi, tbl: b.t === 'table' });
      else if (b.t === 'table' && !prev.tbl) Object.assign(prev, { bi, tbl: true });   // 표 앞 제목 문단보다 표 자체로
    });
    return refMap;
  }
  /** 가리키는 표·그림 찾기: ① 바로 앞에 「제1편 … 제7장 …」이 있으면 그 편 ② 이 절의 것 ③ 이 편에 하나뿐인 것
      ④ 제6편은 장 번호를 빼고 적는다 — 4.2절의 '[표 2.4]' = [표 4.2.4] */
  function refTo(s, bi, kind, num, before) {
    const map = refTargets();
    // 한 절에 같은 번호가 두 번 있으면(원문 1-7.3.5의 그림 7.3.4) 가리키는 글에서 가까운 것
    const get = (ns, n) => [...(map.get(`${ns}|${kind} ${n}`) || [])].sort((x, y) => (x.id === y.id ? Math.abs(x.bi - bi) - Math.abs(y.bi - bi) : 0));
    const one = (l) => (l.length && l.every((x) => x.id === l[0].id) ? l[0] : null);
    const other = /「\s*제\s*(\d)\s*편[^」]*?제\s*(\d+)\s*장[^」]*」\s*$/.exec(before.replace(/<[^>]+>/g, ''));
    if (other && +other[1] !== s.vol) {
      const l = num.split('.')[0] === other[2] ? get(other[1], num) : [];
      return one(l);
    }
    const dashed = /^\d+-\d+-\d+$/.test(num);
    const l = get(refNs(s), dashed ? num.replace(/-/g, '.') : num);
    const own = l.find((x) => x.id === s.id);
    if (own || dashed) return own || null;   // '4-2-9' 꼴은 옛 번호가 섞여 있어 이 절 안에 있을 때만
    if (l.length) return one(l);
    const m = /^(\d+)\.\d+(-[ⓐ-ⓩ])?$/.exec(num), up = s.num.split('.');
    if (!m || up.length < 2 || m[1] !== up[1] || typeof s.chapter !== 'number') return null;
    const c = get(refNs(s), `${s.chapter}.${num}`).filter((x) => x.ch === s.chapter);
    return c.find((x) => x.id === s.id) || one(c);
  }
  /* 「제5편 수문편 제7장 홍수유출량 산정」·「7.4.3 파고」처럼 편·장·절로 가리키는 곳 → 그 절(없으면 장, 편).
     원문에 번호가 틀린 곳이 있어 제목까지 맞을 때만 잇는다. '「제2편 농어촌용수편 …」'처럼 편 번호와 이름이 다르면 이름을 따른다 */
  const BREF_RE = /([「『“])([^」』”<]{2,90})([」』”])/g;
  const BREF_PART = /^\s*(?:제\s*(\d)\s*편\s*([^제\d,]{0,14}))?\s*(?:제\s*(\d+)\s*장\s*(\D{0,30}))?\s*(?:(\d+(?:\.\d+)+)\s*(.*))?$/;
  const VOL_WORDS = [[1, /농어촌용수/], [2, /배수개선/], [3, /경지정리/], [4, /간척/], [5, /수문/], [6, /품셈|적산/], [7, /설계도서|부록/]];
  const sameHead = (a, b) => {
    a = a.replace(/[\s·․‧,()]/g, ''); b = b.replace(/[\s·․‧,()]/g, '');
    if (!a || /^[~～∼-]/.test(a)) return true;   // '4.7.4～4.7.5'는 앞 번호로
    const n = Math.min(3, a.length, b.length);
    return a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3)) || a.includes(b) || b.includes(a) || (n === 3 && a.slice(-3) === b.slice(-3));
  };
  function partRef(s, part, vol0) {
    const m = BREF_PART.exec(part);
    if (!m || !(m[1] || m[3] || m[5])) return null;
    const [, vn, vname, cn, ctitle, num, stitle] = m;
    const named = vname && VOL_WORDS.find(([, re]) => re.test(vname.replace(/\s/g, '')));
    const vols = [...new Set([+vn || vol0 || s.vol, named && named[0]].filter(Boolean))];
    const vol = (vn && +vn) || vol0;
    for (const v of vols) if (num) {
      const t = idx.byId.get(`${v}-${num}`);
      if (t && (stitle.trim() || vn || cn) && sameHead(stitle, t.title)) return { v: vol, id: t.id };
      if (t && !stitle.trim() && !vn && !cn && !part.trim().includes(' ')) return { v: vol, id: t.id };
    }
    if (cn) for (const v of vols) {
      const t = chapterSection(v, +cn), ct = ctitle.trim().replace(/편$/, '');
      if (t && (ct ? sameHead(ct, t.title) : vn && num)) return { v: vol, id: t.id };
    }
    if (vn && !cn && !num && named) return { v: named[0], href: `#/toc?v=${named[0]}` };
    return null;
  }
  function linkRefs(html, s, bi) {
    if (/\[|〔|&lt;\s*[표그]/.test(html)) {
      html = html.replace(REF_RE, (all, kind, num, at, src) => {
        const t = refTo(s, bi, kind, num, src.slice(0, at));
        if (!t || (t.id === s.id && t.bi === bi)) return all;
        return `<a class="xref" href="#/s/${t.id}?at=${t.bi}">${all}</a>`;
      });
    }
    // '표 5.4.7 참조'처럼 괄호 없이 적은 것은 이 절 안에 그 표·그림이 있을 때만
    if (/(표|그림)\s?\d+\.\d+\.\d+/.test(html)) {
      html = html.replace(/(<a [\s\S]*?<\/a>)|(^|[\s(>,은는이가의을를])((표|그림)\s?(\d+\.\d+\.\d+))(?![\d.～~])/g, (all, a, pre, txt, kind, num) => {
        const t = !a && num && refTo(s, bi, kind, num, '');
        return t && t.id === s.id && t.bi !== bi ? `${pre}<a class="xref" href="#/s/${t.id}?at=${t.bi}">${txt}</a>` : all;
      });
    }
    if (/[「『“][^」』”]*(\d+\.\d|제\s*\d+\s*[편장])/.test(html) && !/-app-/.test(s.id)) {
      html = html.replace(BREF_RE, (all, o, body, c) => {
        let vol = 0, any = false;
        // 「제2장 예정지 조사, 제3장 현장조사」·「3.8.2 수준측량, 3.8.3 종․횡단 측량」은 하나씩
        const parts = body.split(/(,\s*(?=제\s*\d|\d+\.\d))/).map((x, i) => {
          if (i % 2) return x;
          const t = partRef(s, x, vol);
          if (!t) return x;
          if (t.v) vol = t.v;
          if (t.id === s.id) return x;
          any = true;
          const [, a0, a1, a2] = /^(\s*)([\s\S]*?)(\s*)$/.exec(x);
          return `${a0}<a class="xref" href="${t.href || `#/s/${t.id}`}">${a1}</a>${a2}`;
        });
        return any ? o + parts.join('') + c : all;
      });
    }
    return html;
  }
  /** 이어진 그림 조각(도형마다 따로 저장됨)과 그 사이 'YES'·'NO' 같은 짧은 글, 바로 뒤 '[그림 n] 제목'을 한 덩어리로 */
  function figureRun(blocks, i) {
    let j = i;
    const texts = [];
    while (j < blocks.length) {
      const b = blocks[j];
      if (b.t === 'fig') { if (b.caption) texts.push(b.caption.replace(/\s*\n\s*/g, ' ')); j++; continue; }
      if (b.t === 'p' && b.text.trim().length <= 4 && blocks[j + 1] && blocks[j + 1].t === 'fig') { texts.push(b.text.trim()); j++; continue; }
      break;
    }
    let caption = '', capAt = -1;
    if (blocks[j] && blocks[j].t === 'p' && isFigCap(blocks[j].text)) { caption = blocks[j].text.trim(); j++; }
    else {
      // 그림과 제목 사이에 '주)' 줄이 낀 곳(원문 그대로): 2줄까지 건너 제목을 찾는다. 주 줄은 그림 아래에 그대로 그린다
      let k = j;
      while (k < j + 2 && blocks[k] && blocks[k].t === 'p' && /^\s*(주\s*\)|※)/.test(blocks[k].text) && blocks[k].text.length < 160) k++;
      if (k > j && blocks[k] && blocks[k].t === 'p' && isFigCap(blocks[k].text)) { caption = blocks[k].text.trim(); capAt = k; }
    }
    return { end: j, texts, caption, capAt };
  }
  // 그림 제목 줄인가 — '[그림 4.2.7]와 같이 작성한다' 같은 문장은 제목이 아니다
  function isFigCap(t) { return FIG_CAP.test(t.trim()) && t.length < 80 && !REF_SENT.test(t); }
  /* 본문에 넣는 원문 그림(tools/build_figs.py → data/figs.js): "절/블록" → [가로, 세로, PDF 쪽, 1이면 한글 원본에서 되살린 그림] */
  const FIGS = window.KRC_FIGS || {};
  const figWords = (s, bi) => (window.KRC_FIGWORDS || {})[`${s.id}/${bi}`] || [];   // 구조 그림 속 부위 이름(tools/fig_words.json)
  /** 제목 문단에 그림을 넣는 절: 그 앞뒤에 따로 남은 '그림' 자리(같은 그림)를 걷는다. 그 안의 글자는 카드로 옮긴다 */
  function figOrphans(s) {
    const gone = new Set(), texts = {}, B = s.blocks;
    const take = (from, bi) => {
      const f = figureRun(B, from);
      if (f.caption || f.texts.some((t) => isFigCap(t))) return;   // 제목이 따로 있는 다른 그림
      for (let k = from; k < f.end; k++) gone.add(k);
      (texts[bi] = texts[bi] || []).push(...f.texts);
    };
    B.forEach((b, bi) => {
      if (!FIGS[`${s.id}/${bi}`]) return;
      // 표로 짠 그림 바로 앞의 빈 '그림' 자리 = 같은 그림의 선·화살표 조각(6곳): 그림 위에 빈 상자가 하나 더 뜨지 않게
      if (b.t === 'table') { for (let k = bi - 1; k >= 0 && B[k].t === 'fig' && !B[k].text && !(B[k].texts || []).length; k--) gone.add(k); return; }
      if (b.t !== 'p') return;
      if (B[bi + 1] && B[bi + 1].t === 'fig') take(bi + 1, bi);
      let first = -1;
      for (let k = bi - 1; k >= 0 && k >= bi - 6; k--) {
        if ((B[k].t === 'table' && B[k].caption) || (B[k].t === 'p' && isFigCap(B[k].text))) break;
        if (B[k].t === 'fig') first = k; else if (first >= 0) break;
      }
      if (first >= 0 && !gone.has(first)) take(first, bi);
    });
    return { gone, texts };
  }
  /** 그림 카드: 원문 그림 + 제목 + '크게 보기'·'원문 p.N'. extra는 그림 아래 접어 두는 글자·표 */
  function figCard(s, bi, caption, extra, hl) {
    const key = `${s.id}/${bi}`, [w, h, pg, saved] = FIGS[key];
    // PC 최대 폭 720px, 두 쪽짜리 흐름도는 높이 1,200px까지(인쇄 크기쯤). 작은 그림은 원래 크기보다 늘리지 않는다
    const max = Math.round(Math.min(720, w, (1200 * w) / h));
    const cap = caption.replace(/\s+/g, ' ').trim();
    return `<figure class="figcard${HAS_3D.has(key) ? ' has3d' : ''}" data-bi="${bi}"><button type="button" class="figimg" data-act="fig-zoom" data-key="${key}" data-cap="${esc(cap)}" aria-label="${esc(cap)} 크게 보기"><img src="${figSrc(key)}" width="${w}" height="${h}" style="max-width:min(100%,${max}px)" loading="lazy" decoding="async" alt="${esc(cap)}"></button>
      <figcaption><strong>${hl(cap)}</strong><span class="figbtns">${HAS_3D.has(key) ? `<button type="button" class="btn primary fig3d" data-act="fig-3d" data-key="${key}" data-cap="${esc(cap)}">3D로 보기</button>` : ''}<button type="button" class="btn figbig" data-act="fig-zoom" data-key="${key}" data-cap="${esc(cap)}">크게 보기</button>${canPane(s) ? `<button type="button" class="btn" data-act="pdf-at" data-page="${pg}" title="원문 쪽 창에서 이 그림이 있는 쪽을 엽니다">원문 p.${printedOf(s, pg)}</button>` : ''}</span></figcaption>${saved ? '<p class="fignote">원문 PDF에는 비어 있어 한글 원본에서 되살린 그림입니다.</p>' : ''}${extra || ''}</figure>`;
  }
  const figSrc = (key) => `fig/${key.split('-')[0]}/${key.replace('/', '_')}.webp`;
  const figTexts = (texts, open, hl) => (texts.length ? `<details class="figtext"${open ? ' open' : ''}><summary>그림 속 글자 ${texts.length}개 보기</summary><ul>${texts.map((t) => `<li>${hl(t)}</li>`).join('')}</ul></details>` : '');
  /** 그림 자리 상자: 제목 + '원문 n쪽에서 그림 보기' + 그림 속 글자 */
  function figBox(s, bi, caption, texts, exact, open, hl, end) {
    const [p0, p1] = pageSpan(s, bi, end || bi + 1);
    const sure = exact || (p0 === p1 ? p0 : 0);   // 쪽을 꼭 집어 모르면 앞뒤 문단의 쪽으로 범위를 적고, 그 사이 어림한 쪽을 연다
    const figPage = canPane(s) ? sure || pageAtBlock(s, bi) : 0;
    const where = sure ? `원문 ${printedOf(s, figPage)}쪽` : p1 - p0 <= 3 && printedAt(s, p0) && printedAt(s, p1) ? `원문 ${printedOf(s, p0)}~${printedOf(s, p1)}쪽` : '원문 쪽';
    const fh = figPage
      ? `<button type="button" class="fh fh-btn" data-act="pdf-at" data-page="${figPage}">${I.img}<span><strong>${caption ? hl(caption) : '그림'}</strong> <span class="go">${where}에서 그림 보기 →</span></span></button>`
      : `<div class="fh">${I.img}<span><strong>${caption ? hl(caption) : '그림'}</strong> <span class="muted">— 그림은 원문에서 확인하세요${s.page ? ` (이 절 p.${s.page}~)` : ''}</span></span></div>`;
    return `<div class="figph" data-bi="${bi}">${fh}${figTexts(texts, open, hl)}</div>`;
  }
  /** 표 틀로 그린 그림(흐름도 등): '[그림 …]' 제목이면서 칸 절반 넘게 비었거나, 제목 없이 40칸 넘게 80% 넘게 빈 표 */
  function tableIsFigure(b) {
    const n = b.cells.length;
    if (!n) return false;
    const empty = b.cells.filter((c) => !c.text.trim()).length / n;
    return (/^\s*\[그림/.test(b.caption || '') && empty > 0.5) || (!b.caption && n >= 40 && empty > 0.8);
  }
  /** 작은 소제목: 번호 + 짧은 이름뿐이고 바로 아래에 설명(번호 없는 글·표·그림)이 이어지는 줄. 나열 항목('1) … 2) …')은 아니다 */
  const ITEM_RE = /^(\d+\)|\(\d+\)|[가-하]\)|\([가-하]\)|[①-⑳]|[○ㅇ•·-]\s)/;
  function isSubHead(t, next) {
    if (!/^(\d+\)|\(\d+\)|[가나다라마바사아자차카타파하]\)|\([가나다라마바사아자차카타파하]\))\s*\S/.test(t) || t.length > 34 || /[.:=;,]$|다$|[함음임됨것]$|[:：=]/.test(t.trim())) return false;
    if (!next) return false;
    if (next.t !== 'p') return true;
    const n = (next.text || '').trim(), kind = (x) => (/^\d+\)/.test(x) ? 1 : /^\(\d+\)/.test(x) ? 2 : /^[가-하]\)/.test(x) ? 3 : /^\([가-하]\)/.test(x) ? 4 : ITEM_RE.test(x) ? 5 : 0);
    if (/^([가나다라마바사아자차카타파하]|\d+)\.\s/.test(n)) return false;   // 바로 윗단계 제목이 이어지면 나열의 마지막 항목일 뿐이다
    if (kind(n) && kind(n) < 5 && !/^\(?[1가]\)/.test(n)) return false;   // '다)' 다음 '2)'처럼 윗단계로 돌아가는 것도
    return kind(n) !== kind(t);
  }
  function renderBlocks(s, alts) {
    const out = [];
    const hl = (t) => (alts && alts.length ? S.highlight(t, alts) : esc(t));
    let skipTo = 0;
    const capUsed = new Set();   // 그림 상자 제목으로 이미 쓴 '[그림 …]' 문단(주 줄 뒤에 있던 것)
    const nAlts = (alts || []).map(S.norm);
    const hit = (texts) => texts.some((t) => nAlts.some((a) => a && S.hasWord(t, a)));   // 찾은 말이 접어 둔 글자 안에 있으면 펴 둔다
    const orphan = figOrphans(s);
    s.blocks.forEach((b, bi) => {
      if (bi < skipTo || capUsed.has(bi) || orphan.gone.has(bi)) return;
      const inline = FIGS[`${s.id}/${bi}`];
      const next = s.blocks[bi + 1];
      if (b.t === 'p') {
        if (b.caption_of_prev) return;   // 앞 표의 제목으로 옮겨 그렸다
        if (next && next.t === 'table' && next.caption && next.caption.trim() === b.text.trim()) return; // 표 제목은 표와 함께
        if (inline) { const texts = [...(orphan.texts[bi] || []), ...figWords(s, bi)]; out.push(figCard(s, bi, b.text, figTexts(texts, hit(texts), hl), hl)); return; }
        const t = b.text;
        if (/^\s*[.,]\s*$/.test(t)) return;   // 앞 글에서 떨어져 나온 마침표·쉼표 하나뿐인 줄(5곳)
        let cls = '';
        if (/^(\d+\)|\(\d+\)|[가-하]\)|\([가-하]\)|[①-⑳]|[○ㅇ•·-]\s)/.test(t)) cls = 'item';
        if (/^([가-하]|\d+)\.\s/.test(t) && t.length < 60) cls = 'sub';
        else if (cls && isSubHead(t, next)) cls = 'item sub2';   // '1) 댐 높이'처럼 이름만 있는 줄 — 긴 절을 훑을 때 눈에 걸리게 굵게
        out.push(`<p data-bi="${bi}"${cls ? ` class="${cls}"` : ''}>${linkRefs(renderRuns(b, alts), s, bi)}</p>`);
        const calc = CALC.LIST.find((c) => c.src[0] === s.id && c.src[1] === bi);   // 계산기가 있는 공식 바로 아래
        if (calc) out.push(`<p class="calclink"><a class="btn" href="#/calc?c=${calc.id}">${I.calc}이 식 계산하기</a></p>`);
      } else if (b.t === 'table') {
        if (b.rows * b.cols <= 1 && !b.caption) {
          const c = b.cells[0];   // 한 칸짜리 표 = 원문의 글상자. 수식·첨자가 있으면 runs로 그린다(수식 문법이 그대로 보이지 않게)
          if (c && c.text.trim()) out.push(`<div class="note" data-bi="${bi}">${linkRefs(c.runs ? c.runs.map((r) => runHtml(r, hl)).join('') : hl(c.text), s, bi)}</div>`);
          return;
        }
        if (tableIsFigure(b)) {
          const texts = b.cells.map((c) => S.plainText(c).replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
          if (inline) out.push(figCard(s, bi, b.caption, figTexts(texts, hit(texts), hl), hl));
          else out.push(figBox(s, bi, b.caption || '', texts, (s.pdf_blocks && s.pdf_blocks[bi]) || 0, hit(texts), hl));
          return;
        }
        const cards = tableCards(b, alts);   // 폰: 넓은 표는 카드로(전환 단추)
        const grid = `<figure${inline ? '' : ` data-bi="${bi}"`}${cards ? ` class="cardable${tview() === 'grid' ? ' as-grid' : ''}"` : ''}><figcaption><span>${inline ? '글자로 옮긴 표' : b.caption ? hl(b.caption) : '표'}</span>
          <span style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn" data-act="copy-table" data-id="${s.id}" data-bi="${bi}">${I.copy}표 복사</button>${cards ? tviewBtn() : ''}<a class="btn" href="#/t/${s.id}/${bi}">크게 보기</a>${saveTableBtn(s, bi)}${canPane(s) ? `<button type="button" class="btn" data-act="pdf-at" data-page="${(s.pdf_blocks && s.pdf_blocks[bi]) || pageAtBlock(s, bi)}" title="원문 쪽 창에서 이 표가 있는 쪽을 엽니다">${I.doc}원문</button>` : ''}</span></figcaption>
          <div class="tblwrap">${renderTable(b, alts)}</div>${cards}</figure>`;
        // 표로 짠 그림(흐름도·도면): 그림을 보이고, 찾기·복사에 쓰는 표는 그 아래 접어 둔다
        out.push(inline ? figCard(s, bi, b.caption, `<details class="figtext"${hit(b.cells.map((c) => S.plainText(c))) ? ' open' : ''}><summary>글자로 보기(표)</summary>${grid}</details>`, hl) : grid);
      } else if (b.t === 'fig') {
        const f = figureRun(s.blocks, bi);
        skipTo = f.end;
        if (f.capAt >= 0) capUsed.add(f.capAt);
        if (inline && f.caption) { const texts = [...f.texts, ...figWords(s, bi)]; out.push(figCard(s, bi, f.caption, figTexts(texts, hit(texts), hl), hl)); return; }
        // 원문 쪽 창이 있으면 그림 자리를 누르면 그 그림이 있는 쪽으로: 그림 제목 문단의 쪽, 없으면 앞뒤 문단의 쪽 사이(figBox)
        const pb = s.pdf_blocks || {};
        const exact = (f.capAt >= 0 && pb[f.capAt]) || (f.caption && pb[f.end - 1]) || 0;
        out.push(figBox(s, bi, f.caption, f.texts, exact, hit(f.texts), hl, f.end));
      }
    });
    return out.join('');
  }
  /* 옛 제도·기준 이름 알림(data/notices.js): 원문은 그대로 두고, 그 말이 나오는 절 위에 지금 이름을 알린다.
     제도가 바뀐 것(main)은 펼쳐서, 이름만 바뀐 것은 한 줄로 접어서 */
  const NOTICE = window.KRC_NOTICES;
  const yearTag = (v) => `<span class="yr">${v.year}년 개정판</span>`;
  function noticesOf(s) {
    if (!NOTICE || s.chapter === 'ref') return [];
    const t = s.normTitle + '\n' + s.normBody;
    return NOTICE.LIST.filter((n) => (n.ids || []).some((i) => s.id === i || s.id.startsWith(i + '.')) || (n.re.test(t) && !(n.unless && n.unless.test(t))))
      .map((n) => (n.list ? Object.assign({}, n, { old: [...new Set(s.paras.flatMap((p) => p[0].match(NOTICE_NAMES) || []).map((w) => w.replace(/\s+/g, ' ')))].filter((w, i, a) => a.findIndex((x) => S.norm(x) === S.norm(w)) === i).slice(0, 4).join(' · ') || '설계기준 · 시방서' }) : n));
  }
  // 한 묶음(KDS·KCS)으로 바뀐 기준은 그 절에 실제로 나온 이름을 적는다
  const NOTICE_NAMES = /하천\s*(?:설계|시설)\s*기준|하천공사\s*표준\s*시방서|댐\s*(?:설계|시설)\s*기준|콘크리트\s*구조\s*설계\s*기준|콘크리트\s*표준\s*시방서|도로교\s*(?:설계\s*기준|표준\s*시방서)|구조물\s*기초\s*설계\s*기준|항만\s*및\s*어항\s*설계\s*기준|항만시설물?\s*설계\s*기준/g;
  function noticeHtml(s) {
    const list = noticesOf(s);
    if (!list.length) return '';
    const v = volOf(s), main = list.some((n) => n.main), refs = [...new Set(list.flatMap((n) => n.ref))].map((k) => NOTICE.REFS[k]);
    const body = `<ul>${list.map((n) => `<li><span class="o">${esc(n.old)}</span><span class="n"><span class="sr">지금은 </span><span aria-hidden="true">→ </span><strong>${esc(n.now)}</strong>${n.when ? ` <span class="muted">${esc(n.when)}부터</span>` : ''}</span></li>`).join('')}</ul>
      <p class="muted">본문은 ${v.year}년 개정판 그대로입니다. 적용하기 전에 현행 내용을 확인하세요: ${refs.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join(' · ')} <span class="nw">(${esc(NOTICE.CHECKED)} 확인)</span></p>`;
    return `<details class="oldnote${main ? ' key' : ''}"${main ? ' open' : ''}><summary>${main ? '지금은 바뀐 제도가 나오는 절입니다' : `이름이 바뀐 ${list.every((n) => n.ref[0] === 'kcsc') ? '기준이' : list.some((n) => n.ref[0] === 'kcsc') ? '법령·기준이' : '법령·기관이'} 나옵니다`}</summary>${body}</details>`;
  }

  function viewReader(id, params) {
    const s = idx.byId.get(id);
    if (!s) document.title = '절을 찾을 수 없습니다 — 조사설계실무요령';
    if (!s) return topbar('', 'all', 'toc') + `<main id="main" class="page"><div class="empty card"><h1 class="nf">해당 절을 찾을 수 없습니다</h1><p>주소가 바뀌었거나 잘못 입력되었을 수 있습니다.</p><p><a href="#/toc">전체 목차 보기</a> · <a href="#/">처음으로</a></p></div></main>${bottomnav('toc')}`;
    const v = volOf(s);
    const q = params.get('q') || '';
    const alts = q ? idx.search(q).alts : [];
    document.title = `${s.num} ${s.title} — 조사설계실무요령`;
    recentAdd(s.id);
    // 이 절을 전에 한참 읽다 떠났으면 그 자리로 가는 한 줄(주소가 자리를 가리키거나 검색으로 왔으면 필요 없다)
    const pos0 = !q && !params.has('at') ? (posGet()[s.id] || [])[0] : 0;
    const resumeAt = pos0 > 3 && pos0 < s.blocks.length ? pos0 : 0;
    const chapters = v.sections.filter((x) => x.level === 1);
    const run = chapterRun(s);
    const curCh = run[0];
    const tocItems = chapters.map((c) => {
      const open = c === curCh;
      const inner = open ? run.slice(1).map((x) => `<li class="l${x.level}"><a href="#/s/${x.id}"${x === s ? ' aria-current="page"' : ''}>${esc(x.num)} ${esc(x.title)}</a></li>`).join('') : '';
      return `<li class="l1"><a href="#/s/${c.id}"${c === s ? ' aria-current="page"' : ''}>${esc(c.num)} ${esc(c.title)}</a>${inner ? `<ul>${inner}</ul>` : ''}</li>`;
    }).join('');
    const kids = childrenOf(s);
    const kidList = () => `<ul class="children">${kids.map((k) => `<li><a href="#/s/${k.id}">${numTag(k.num)}${esc(k.title)}<span class="muted" style="margin-left:auto">${k.page ? 'p.' + k.page : ''}</span></a></li>`).join('')}</ul>`;
    // 본문이 짧고 아래 절이 따로 있는 절(95곳, 예: 7.4 → 7.4.1~7.4.3): 본문 뒤에 세부 항목을 보여 준다 — 폰에서 '차례'를 열지 않아도 바로 가게
    const kidsAfter = s.blocks.length && kids.length ? `<nav class="subsecs" aria-label="이 ${s.level === 1 ? '장' : '절'}의 세부 항목"><h2>이 ${s.level === 1 ? '장' : '절'}의 세부 항목</h2>${kidList()}</nav>` : '';
    // 원문 머리말 줄에 제목과 함께 있던 글('기상자료 수집 :「제5편 … 3.2.2 기상자료」 참조', '다각측량(4급 기준점측량)') —
    // 제목만 남기면서 빠졌던 것을 보인다(제3편 3.3.1처럼 그것이 본문 전부인 절도 있다)
    const squash = (t) => (t || '').replace(/[\s‧․・ㆍ·.]/g, '');
    const rawT = s.title_raw && squash(s.title_raw) !== squash(s.title) ? s.title_raw.replace(/\s+/g, ' ').trim() : '';
    const ci = rawT.indexOf(':');
    const rawNote = !rawT ? '' : ci > 0 ? `<p class="note rawnote">${linkRefs(esc(rawT.slice(ci + 1).trim()), s, -1)}</p>` : '';
    const rawLine = rawT && ci <= 0 ? `<p class="muted rawtitle">원문 머리말: ${esc(rawT)}</p>` : '';
    const prev = v.sections[s.order - 1];
    const next = v.sections[s.order + 1];
    const path = idx.path(s);
    // 폰 머리줄: ← · 절 번호·제목 · 차례 · ⋯ (검색칸·목차·경로가 본문을 밀어내지 않게. 넓은 화면은 그대로)
    const rhead = `<header class="rhead"><button type="button" class="icon-btn" data-act="back" aria-label="뒤로">${I.back}</button><span class="rt">${esc([s.num, s.title].filter(Boolean).join(' '))}</span><button type="button" class="rbtn" data-act="outline" aria-haspopup="dialog">${I.outline}차례</button><span class="rmenu-wrap"><button type="button" class="icon-btn" data-act="rmenu" aria-label="이 절 메뉴" aria-controls="rmenu" aria-expanded="false">${I.dots}</button><div class="rmenu" id="rmenu" aria-label="이 절 메뉴" hidden><button type="button" data-act="cite" data-id="${s.id}">${I.copy}출처 복사</button>${canShare() ? `<button type="button" data-act="link">${I.share}공유</button>` : ''}<button type="button" data-act="find-in">${I.search}이 절에서 찾기</button><button type="button" data-act="linkcopy">${I.link}링크 복사</button><button type="button" data-act="save" data-id="${s.id}">${I.star || I.bookmark}${savedGet().includes(s.id) ? '저장에서 빼기' : '이 절 저장'}</button><button type="button" data-act="scale">${I.text}글자 크기</button><a href="#/saved">${I.bookmark}저장 목록</a><button type="button" data-act="search-jump">${I.search}새 검색</button></div></span></header>`;
    return topbar(q, 'all', 'toc', '', 'has-rhead') + rhead + `<main id="main" class="page">
      <nav class="toc" aria-label="목차"><details${wide(1100) ? ' open' : ''}>
        <summary>목차 — 제${v.id}편 ${esc(v.name)} · ${esc(curCh.num)} ${esc(curCh.title)}</summary>
        <label class="sr" for="volsel">편 선택</label>
        <select id="volsel" data-act="vol">${D.vols.map((x) => `<option value="${x.id}"${x.id === v.id ? ' selected' : ''}>제${x.id}편 ${x.name}</option>`).join('')}</select>
        <ul>${tocItems}</ul>
      </details></nav>
      <article class="article">
        <p class="path" style="margin:0"><span class="pfull">${esc(path.join(' › '))}<span class="pgm">${s.page ? ` · 원문 p.${s.page}~` : ''}</span></span><span class="pshort">${esc([...new Set([path[0] ? path[0].replace(/^(제\d+편).*$/, '$1') : '', path.length > 1 ? path[path.length - 1] : ''])].filter(Boolean).join(' · '))}${s.page ? ` · p.${s.page}` : ''}</span>${yearTag(v)}</p>
        <h1>${numTag(s.num)}<span class="tt">${esc(s.title)}</span></h1>${rawLine}
        <div class="toolbar">
          <span class="muted" style="margin-right:6px">${s.page ? `원문 p.${s.page}~` : s.page_between ? `원문 p.${s.page_between[0]}~${s.page_between[1]} 사이 (목차에 없는 절)` : s.pdf ? `원문 PDF ${s.pdf}쪽~` : '원문 쪽 정보 없음'}</span>
          <button type="button" class="btn outline" data-act="cite" data-id="${s.id}">${I.copy}출처 복사</button>
          ${saveBtn(s)}
          ${pdfToggle(s, s.pdf)}
          <span class="rmenu-wrap tmore"><button type="button" class="btn" data-act="rmenu" aria-label="이 절 메뉴" aria-controls="tmenu" aria-expanded="false">${I.dots}</button><div class="rmenu" id="tmenu" aria-label="이 절 메뉴" hidden><button type="button" data-act="find-in">${I.search}이 절에서 찾기</button><button type="button" data-act="link">${canShare() ? `${I.share}공유` : `${I.link}링크 복사`}</button><button type="button" data-act="print">${I.print}인쇄</button></div></span>
          ${q ? `<span class="hitnav" data-q="${esc(q)}"><span class="ht"><span class="hq">‘${esc(q)}’</span> <span class="hn"><strong data-hitpos>0</strong> / <span data-hittotal>0</span></span></span><button type="button" data-act="hit-prev" aria-label="이전 찾은 말">${I.up}</button><button type="button" data-act="hit-next" aria-label="다음 찾은 말">${I.down}</button><button type="button" class="hit-off" data-act="hit-off" aria-label="찾은 말 표시 끄기">${I.x}</button></span>` : ''}
        </div>
        ${noticeHtml(s)}${savedKeys().includes(s.id) ? memoHtml(s.id, s.title) : ''}
        ${resumeAt ? `<p class="resume"><a href="#/s/${s.id}?at=${resumeAt}">지난번 읽던 곳으로 ↓</a></p>` : ''}
        <div class="content">${rawNote}${s.blocks.length ? renderBlocks(s, alts) : (kids.length ? `<p class="muted">이 ${s.level === 1 ? '장' : '절'}은 아래 절로 이루어져 있습니다.</p>${kidList()}` : rawNote ? '' : '<p class="muted">이 절은 본문이 없습니다 — 아래 이전·다음 절로 이동하세요.</p>')}</div>${kidsAfter}
        <p class="print-cite">출처: ${esc(citation(s))}</p>
        <nav class="pager" aria-label="앞뒤 절">${prev ? `<a href="#/s/${prev.id}"><small>← 이전</small>${esc(prev.num)} ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#/s/${next.id}" style="text-align:right"><small>다음 →</small>${esc(next.num)} ${esc(next.title)}</a>` : ''}</nav>
      </article>
    </main>${bottomnav('toc')}`;
  }

  /* ---------------- 폰: 이 절 차례 시트 ---------------- */
  // 소제목: '가.'·'1.'(큰 갈래), '가)'·'1)'(작은 갈래). 표·그림 제목도 함께 — 긴 절을 가·나·다로 건너뛰게
  // (글자 '[가-하]'로 쓰면 모든 한글이 맞아 '주) …참조'까지 소제목이 된다 — 가나다 열네 자만)
  const HEAD_RE = /^(?:([가나다라마바사아자차카타파하]|\d{1,2})\.|([가나다라마바사아자차카타파하]|\d{1,2})\)|\((\d{1,2}|[가나다라마바사아자차카타파하])\))\s*(?=\S)/;
  function outlineItems(s) {
    const out = [];
    s.blocks.forEach((b, bi) => {
      if (b.t === 'p') {
        if (b.caption_of_prev) return;
        const t = S.plainText(b).replace(/\s+/g, ' ').trim();   // 수식이 있으면 한 줄 글로('d_2 Image 1 over 3 H' 문법이 보이지 않게)
        const m = HEAD_RE.exec(t);
        // 가.·1. → 1단, 1) → 2단, 가)·(1) → 3단 (원문 차례: 가. › 1) › 가) › (1))
        if (m) {
          const full = t.length >= 60;   // 이름이 아니라 문장인 항목: 줄여서 보인다(빼면 '다) → 마)'로 건너뛰어 헷갈린다)
          out.push({ bi, lv: m[1] ? 1 : m[2] && /\d/.test(m[2]) ? 2 : 4, par: !!m[3], label: full ? t.slice(0, 44).replace(/\s\S*$/, '') + '…' : t });
        }
        else if (/^\[그림\s*[\d.\-]+\]/.test(t) && t.length < 80) out.push({ bi, lv: 3, kind: 'fig', label: t });
      } else if (b.t === 'table' && b.caption) {
        out.push({ bi, lv: 3, kind: /^\s*\[그림/.test(b.caption) ? 'fig' : 'table', label: b.caption.replace(/\s*\n\s*/g, ' ') });
      }
    });
    // 큰 갈래(가.·1.)가 없는 절에서 (1)·(2)가 가장 큰 갈래면 한 단 올린다(제5편)
    if (!out.some((x) => x.lv <= 2)) out.forEach((x) => { if (x.par) x.lv = 1; });
    return out;
  }
  /** 보낼 주소: 본문을 읽다가 보내면 지금 보는 문단·표로 열리게(받는 이가 긴 절의 맨 위나 엉뚱한 일치에 내리지 않게) */
  function shareUrl() {
    const { parts } = parseHash();
    const base = location.href.replace(/#.*$/, '');
    if (parts[0] !== 's' || window.scrollY < 300) return parts[0] === 's' ? `${base}#/s/${parts[1]}` : location.href;
    const cur = app.querySelector('mark.cur'), r = cur && cur.getBoundingClientRect();
    const blk = r && r.top > 0 && r.top < window.innerHeight ? cur.closest('[data-bi]:not([data-act])') : null;
    return `${base}#/s/${parts[1]}?at=${blk ? blk.dataset.bi : readingBlock()}`;
  }
  /* 읽던 자리(이 기기에만): 절마다 마지막에 보던 문단 번호. 긴 절은 폰에서 80화면이 넘어, 새로 고치거나 다음 날 다시 열면 찾기 어렵다 */
  const posGet = () => { try { return JSON.parse(store.get('krc.pos', '{}')) || {}; } catch (e) { return {}; } };
  let posTimer = 0;
  window.addEventListener('scroll', () => {
    clearTimeout(posTimer);
    posTimer = setTimeout(() => {
      const { parts } = parseHash();
      if (parts[0] !== 's' || !app.querySelector('.content')) return;
      const p = posGet(), id = parts[1], bi = window.scrollY > window.innerHeight * 1.5 ? readingBlock() : 0;
      if (bi) p[id] = [bi, Date.now()]; else if (window.scrollY < 60 && p[id] && Date.now() - p[id][1] < 60000) delete p[id]; else return;
      const ks = Object.keys(p).sort((a, b) => p[b][1] - p[a][1]).slice(0, 40);
      store.set('krc.pos', JSON.stringify(Object.fromEntries(ks.map((k) => [k, p[k]]))));
    }, 400);
  }, { passive: true });
  /** 지금 읽는 자리(머리줄 바로 아래)의 블록 번호 */
  function readingBlock() {
    const line = 90;
    let bi = 0;
    for (const el of app.querySelectorAll('.content [data-bi]:not([data-act])')) {
      if (el.getBoundingClientRect().top > line) break;
      bi = +el.dataset.bi;
    }
    return bi;
  }
  /** 원문 창을 여닫으면 본문 폭이 바뀌어 읽던 자리가 밀려난다 → 보던 블록(또는 누른 단추)을 화면 같은 높이에 붙들어 둔다 */
  function holdPlace(el, fn) {
    const ref = (el && el.closest('[data-bi]:not([data-act])')) || [...app.querySelectorAll('.content [data-bi]:not([data-act])')].find((x) => x.getBoundingClientRect().bottom > 90);
    if (!wide(1100) || !ref) { fn(); return; }
    const y = ref.getBoundingClientRect().top;
    fn();
    const fix = () => { if (ref.isConnected) window.scrollBy(0, ref.getBoundingClientRect().top - y); };
    fix();
    requestAnimationFrame(fix);
  }
  /** 블록으로 이동: 그 블록이 그림 묶음 등에 들어가 따로 없으면 바로 앞 블록으로 */
  function goBlock(bi) {
    // (표 머리의 '표 복사' 단추도 data-bi를 달고 있어 :not([data-act])로 블록만 — 표 제목이 머리줄에 가리지 않게)
    let target = null;
    for (const el of app.querySelectorAll('.content [data-bi]:not([data-act])')) { if (+el.dataset.bi <= bi) target = el; else break; }
    if (!target) return;
    const head = app.querySelector('.rhead');
    const off = (head && head.offsetParent !== null ? head.offsetHeight : 0) + 12;
    window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - off);
    target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
    target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true });
  }
  const sheetEl = () => app.querySelector('.sheet-wrap');
  function closeMenu(focusBtn) {
    app.querySelectorAll('.rmenu:not([hidden])').forEach((m) => {
      m.hidden = true;
      const b = m.parentElement.querySelector('[data-act="rmenu"]');
      b.setAttribute('aria-expanded', 'false');
      if (focusBtn) b.focus();
    });
  }
  let sheetBack = null;
  function openSheet(tab) {
    const s = idx.byId.get(parseHash().parts[1]);
    if (!s) return;
    closeSheet(true);
    const items = outlineItems(s);
    if (!items.length) tab = 'toc';
    const cur = readingBlock();
    let ci = -1;
    items.forEach((it, i) => { if (it.bi <= cur) ci = i; });
    const v = volOf(s);
    const ch = chapterRun(s)[0];
    const icon = (k) => (k === 'table' ? I.table.replace(/22/g, '18') : k === 'fig' ? I.img.replace(/20/g, '18') : '');
    const tocList = app.querySelector('.toc ul');
    sheetBack = document.activeElement;
    const el = document.createElement('div');
    el.className = 'sheet-wrap';
    el.innerHTML = `<div class="sheet-bg" data-act="sheet-close"></div>
      <section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-t">
        <span class="grab" aria-hidden="true"></span>
        <div class="sheet-head"><h2 id="sheet-t">${esc([s.num, s.title].filter(Boolean).join(' '))}</h2><button type="button" class="icon-btn" data-act="sheet-close" aria-label="차례 닫기">${I.x}</button></div>
        <div class="seg" role="group" aria-label="차례 범위">
          <button type="button" id="st-in" aria-controls="sp-in" aria-pressed="${tab === 'in'}" data-act="sheet-tab" data-tab="in"${items.length ? '' : ' disabled'}>이 절 안${items.length ? '' : ' (소제목 없음)'}</button>
          <button type="button" id="st-toc" aria-controls="sp-toc" aria-pressed="${tab === 'toc'}" data-act="sheet-tab" data-tab="toc">목차 · 제${v.id}편</button>
        </div>
        <div class="sheet-body" id="sp-in" aria-labelledby="st-in"${tab === 'in' ? '' : ' hidden'}>
          <ol class="ol-in">${items.map((it, i) => `<li><a href="#" class="lv${it.lv}${it.kind ? ' k' : ''}" data-act="sheet-go" data-bi="${it.bi}"${i === ci ? ' aria-current="location"' : ''}>${icon(it.kind)}<span>${esc(it.label)}</span></a></li>`).join('')}</ol>
        </div>
        <div class="sheet-body" id="sp-toc" aria-labelledby="st-toc"${tab === 'toc' ? '' : ' hidden'}>
          <label class="sr" for="volsel2">편 선택</label>
          <select id="volsel2" data-act="vol">${D.vols.map((x) => `<option value="${x.id}"${x.id === v.id ? ' selected' : ''}>제${x.id}편 ${esc(x.name)}</option>`).join('')}</select>
          <ul class="ol-toc">${tocList ? tocList.innerHTML : ''}</ul>
          <p class="muted" style="margin:6px 4px;font-size:.9375rem">지금 보는 장: ${esc(ch.num)} ${esc(ch.title)}</p>
        </div>
      </section>`;
    app.appendChild(el);
    document.documentElement.classList.add('sheet-open');
    pushLayer('sheet');
    focusSheet(tab);
  }
  function focusSheet(tab) {
    const el = sheetEl();
    if (!el) return;
    const panel = el.querySelector(`#sp-${tab}`);
    const cur = panel.querySelector('[aria-current]');
    if (cur) cur.scrollIntoView({ block: 'center' });
    (cur || el.querySelector(`#st-${tab}`)).focus({ preventScroll: true });
  }
  function closeSheet(quiet) {
    const el = sheetEl();
    if (!el) return;
    el.remove();
    document.documentElement.classList.remove('sheet-open');
    if (!quiet && sheetBack && document.contains(sheetBack)) sheetBack.focus({ preventScroll: true });
  }

  /* ---------------- 폰: 넓은 표를 카드로 ---------------- */
  // 열 5개 이상, 본문 칸에 가로 병합이 없고 세로 병합은 첫 열만 — 한 줄을 카드 하나(열 제목: 값)로
  function cardModel(b) {
    if (!b.cols || b.cols < 5 || tableIsFigure(b)) return null;
    const nRows = b.cells.reduce((m, c) => Math.max(m, c.r + (c.rs || 1)), 0);
    // 머리 줄 수: 표 제목 줄(한 칸이 표 너비 전체) + 위 칸이 아래로 이어지거나(세로 병합) 묶음 제목(가로 병합)이 있는 줄까지 (최대 4줄)
    let hr = 1;
    const titleRow = (r) => { const rc = b.cells.filter((c) => c.r === r); return rc.length === 1 && (rc[0].cs || 1) >= b.cols; };
    // 자료 줄을 머리로 삼키지 않게: 첫 열 묶음 이름의 세로 병합('Gate1' 3행)은 머리로 세지 않고, 다음 줄의 칸이 대부분 값(숫자)이면 멈춘다
    const isNum = (t) => /^[-+−]?[\d,.]+\s*(%|m|㎝|㎜|㎡|㎥)?$|^[-－]$/.test(t.trim());
    const numRow = (r) => { const rc = b.cells.filter((c) => c.r === r && c.text.trim()); return rc.length > 0 && rc.filter((c) => isNum(c.text)).length / rc.length >= 0.3; };

    while (hr < 4) {
      if (titleRow(hr - 1)) { hr++; continue; }
      // 머리 칸이 아래로 이어지면('구분'이 두 줄) 그 줄은 숫자뿐이어도 머리(재현기간 50·100·200, 관리수위 -1.00·-1.20)
      const grows = b.cells.some((c) => c.r < hr && c.r + (c.rs || 1) > hr && !(c.r > 0 && c.c === 0));
      // 묶음 제목(가로 병합) 아래 줄: 첫 칸 '구 분'만 넓은 것은 이름 칸이 둘인 것뿐이다
      const group = b.cells.some((c) => c.r === hr - 1 && c.c > 0 && (c.cs || 1) > 1 && (c.cs || 1) < b.cols);
      if (grows || (group && !numRow(hr))) hr++; else break;
    }
    if (nRows - hr < 2 || b.cells.some((c) => c.r === 0 && c.c === 0 && /^[①-⑳]$/.test(c.text.trim()))) return null;   // 그림 범례('① 해성점토 …')는 표로
    const body = b.cells.filter((c) => c.r >= hr);
    if (body.some((c) => (c.cs || 1) > 1 || ((c.rs || 1) > 1 && c.c > 0 && !(c.c === b.cols - 1 && c.text.length < 60)))) return null;   // 끝 칸(비고)이 여러 행에 걸친 것은 괜찮다
    const head = Array.from({ length: b.cols }, () => []);
    b.cells.filter((c) => c.r < hr && !titleRow(c.r)).forEach((c) => {
      const t = tidyCell(S.plainText(c)).replace(/\s+/g, ' ').trim();
      for (let k = 0; k < (c.cs || 1); k++) if (t && !head[c.c + k].includes(t)) head[c.c + k].push(t);
    });
    const rows = [];
    body.forEach((c) => { for (let k = 0; k < (c.rs || 1); k++) { const ri = c.r + k - hr; (rows[ri] = rows[ri] || [])[c.c] = { c, cont: k > 0 }; } });
    // '표   고 (EL. m)'처럼 글자마다 띄운 열 제목은 붙여서('표고 (EL. m)')
    const tight = (t) => t.replace(/([가-힣])\s+(?=[가-힣](?:\s|\(|$))/g, '$1');
    return { head: head.map((h, i) => tight(h.join(' · ')) || `${i + 1}열`), rows: rows.filter(Boolean) };
  }
  function tableCards(b, alts) {
    const m = cardModel(b);
    if (!m) return '';
    const hl = (t) => { t = tidyCell(t); return alts && alts.length ? S.highlight(t, alts) : esc(t); };
    const val = (x) => (x ? (x.c.runs ? x.c.runs.map((r) => runHtml(r, hl)).join('') : hl(x.c.text)) : '');
    let prev = null;
    return `<ol class="tcards">${m.rows.map((row) => {
      let first = row[0];
      if (first && first.c.text.trim()) prev = first; else if (prev) first = { c: prev.c, cont: true };   // 이름 칸이 빈 둘째 행('Tetrapot' 아래 행)은 위 이름을 흐리게 이어 보인다
      const pairs = m.head.slice(1).map((h, i) => { const x = row[i + 1]; return x && x.c.text.trim() ? `<div><dt>${esc(h)}</dt><dd>${val(x)}</dd></div>` : ''; }).join('');
      return `<li><p class="tc-h"><span class="lab">${esc(m.head[0])}</span><strong${first && first.cont ? ' class="cont"' : ''}>${val(first) || '—'}</strong></p>${pairs ? `<dl>${pairs}</dl>` : ''}</li>`;
    }).join('')}</ol>`;
  }
  const tview = () => store.get('krc.tview', 'card');   // 폰에서 넓은 표를 볼 방식(카드/표), 기기에 기억
  const tviewBtn = () => `<button type="button" class="btn tview" data-act="tview">${tview() === 'card' ? '표로 보기' : '카드로 보기'}</button>`;

  /* ---------------- 표 모음·표 뷰어 ---------------- */
  function viewTables(params) {
    const q = params.get('q') || '';
    document.title = '표 모음 — 조사설계실무요령';
    const { list: all, alts } = tablesMatching(q);
    // 편으로 좁히기: 표 470개를 폰에서 한 줄로 내려 보지 않게 (편을 고르면 그 편의 표를 모두 보인다)
    const vsel = +params.get('v') || 0;
    const list = vsel ? all.filter((t) => t.s.vol === vsel) : all;
    const shown = list.slice(0, vsel ? 1000 : 300);
    const cnt = {};
    all.forEach((t) => { cnt[t.s.vol] = (cnt[t.s.vol] || 0) + 1; });
    const chipHref = (v) => `#/tables${q || v ? '?' + new URLSearchParams(Object.assign(q ? { q } : {}, v ? { v } : {})) : ''}`;
    const chips = Object.keys(cnt).length > 1 ? `<nav class="chips" aria-label="편으로 좁히기"><a href="${chipHref(0)}"${vsel ? '' : ' aria-current="true"'}>전체 <span>${all.length}</span></a>${D.vols.filter((v) => cnt[v.id]).map((v) => `<a href="${chipHref(v.id)}"${vsel === v.id ? ' aria-current="true"' : ''}>제${v.id}편 ${esc(v.name)} <span>${cnt[v.id]}</span></a>`).join('')}</nav>` : '';
    const byVol = {};
    shown.forEach((t) => { (byVol[t.s.vol] = byVol[t.s.vol] || []).push(t); });
    const tabs = q ? resultTabs(q, 'tables', null, list.length) : '';
    return topbar(q, 'table', 'tables', tabs) + `<main id="main" class="page"><div class="main tables-page">
      <div class="pagehead"><p class="eyebrow">TABLES</p><h1>${q ? `‘${esc(q)}’ 표` : '표 모음'}</h1></div>
      <p class="muted" style="margin:0">${q ? `표 제목에 ‘${esc(q)}’ — ${all.length.toLocaleString('ko-KR')}개` : `제목이 있는 표 ${all.length.toLocaleString('ko-KR')}개`}${list.length > shown.length ? ` (앞의 ${shown.length}개 표시 — 편을 고르면 모두 보입니다)` : ''}</p>
      ${chips}
      ${Object.keys(byVol).map((vid) => `<section><h2 style="font-size:1.25rem;margin:10px 0">제${vid}편 ${esc(D.vols.find((v) => v.id === +vid).name)}</h2><ul class="tbl-list">${byVol[vid].map((t) => `<li><a href="#/t/${t.s.id}/${t.bi}"><span>${alts.length ? S.highlight(t.caption, alts) : esc(t.caption)}</span><small>${esc(secLabel(t.s))}${pageRef(t.s, t.bi) ? ' · ' + pageRef(t.s, t.bi) : ''}</small></a></li>`).join('')}</ul></section>`).join('') || '<p class="empty card">해당하는 표가 없습니다.</p>'}
    </div></main>${bottomnav('tables')}`;
  }
  function tableToTSV(b) {
    const grid = [];
    b.cells.forEach((c) => { for (let dr = 0; dr < (c.rs || 1); dr++) for (let dc = 0; dc < (c.cs || 1); dc++) { (grid[c.r + dr] = grid[c.r + dr] || [])[c.c + dc] = dr || dc ? '' : S.plainText(c).replace(/\s*\n\s*/g, ' '); } });   // 수식 셀은 읽을 수 있는 글로
    // '=56.8m', '+ d2'처럼 =·+·-·@로 시작하는 글을 엑셀이 수식으로 읽지 않게 앞에 빈칸 (순수한 수 '-3.5'는 그대로)
    // '1:1.5'(경사)는 시각, '1/75'·'35-10-12'는 날짜, '(01)'은 -1로 바뀐다 → 이런 꼴은 ="…"로 보내 글 그대로 들어가게
    const safe = (t) => (/^\d+\s*:\s*\d+(\.\d+)?$|^\d{1,4}[/-]\d{1,2}([/-]\d{1,4})?$|^\(\d+(\.\d+)?\)$|^0\d+$/.test(t) ? `="${t}"` : /^[=@]/.test(t) || /^[+-](?!\d+(\.\d+)?$)/.test(t) ? ' ' + t : t);
    return grid.map((row) => Array.from({ length: b.cols }, (_, i) => safe((row && row[i]) || '')).join('\t'));
  }
  function viewTable(id, bi) {
    const s = idx.byId.get(id);
    const b = s && s.blocks[+bi];
    if (!b || b.t !== 'table') document.title = '표를 찾을 수 없습니다 — 조사설계실무요령';
    if (!b || b.t !== 'table') return topbar('', 'all', 'tables') + `<main id="main" class="page"><div class="empty card"><h1 class="nf">표를 찾을 수 없습니다</h1><p>${s ? `<a href="#/s/${s.id}">${esc(s.num)} ${esc(s.title)} 본문 보기</a> · ` : ''}<a href="#/tables">표 모음 보기</a></p></div></main>${bottomnav('tables')}`;
    document.title = `${b.caption || `${secLabel(s)}의 표`} — 조사설계실무요령`;
    const tvCards = tableCards(b, []);
    return topbar('', 'all', 'tables') + `<main id="main" class="page"><div class="main">
      <p class="path" style="margin:0"><span class="pfull">${esc(idx.path(s).join(' › '))} › ${esc(secLabel(s))}</span><span class="pshort">제${s.vol}편 · ${esc(secLabel(s))}</span>${pageRef(s, bi) ? ' · ' + pageRef(s, bi) : ''}${yearTag(volOf(s))}</p>
      <h1 class="tv-title">${esc(b.caption || `${secLabel(s)}의 표`)}</h1>
      <div class="toolbar tv-tools" style="border:0;margin:0;padding:0">
        <button type="button" class="btn outline" data-act="cite" data-id="${s.id}" data-bi="${bi}" data-extra="${esc(b.caption || '')}">${I.copy}출처 복사</button>
        <button type="button" class="btn" data-act="copy-table" data-id="${s.id}" data-bi="${bi}">엑셀로 복사</button>
        <button type="button" class="btn" data-act="csv" data-id="${s.id}" data-bi="${bi}">CSV 내려받기</button>
        ${tvCards ? tviewBtn() : ''}
        ${saveTableBtn(s, +bi)}
        <a class="btn" href="#/s/${s.id}?at=${+bi}">본문에서 보기</a>
        <button type="button" class="btn" data-act="link">${canShare() ? `${I.share}공유` : `${I.link}링크 복사`}</button>
        ${pdfToggle(s, (s.pdf_blocks && s.pdf_blocks[+bi]) || pageAtBlock(s, +bi))}
        <label class="btn tv-find">${I.search}<span class="sr">표 안에서 찾기</span><input data-act="tfilter" type="search" spellcheck="false" autocomplete="off" placeholder="표 안에서 찾기"></label>
      </div>
      ${savedKeys().includes(`t:${s.id}/${+bi}`) ? memoHtml(`t:${s.id}/${+bi}`, tableName(s, b)) : ''}
      ${FIGS[`${s.id}/${+bi}`] ? figCard(s, +bi, b.caption, '', esc) : ''}
      <p class="tv-count" role="status" aria-live="polite"></p>
      ${tvCards ? `<div class="tv-card cardable${tview() === 'grid' ? ' as-grid' : ''}">` : ''}<div class="tv-wrap">${renderTable(b, [], ' id="tv"')}</div>${tvCards}${tvCards ? '</div>' : ''}
      <p class="muted" style="margin:0;font-size:.9375rem">원문 표의 병합 셀을 그대로 옮겼습니다. 엑셀 복사·CSV에서 수식은 한 줄 글(예: D15F/D85B &lt; 5)로 바뀝니다.</p>
      <p class="print-cite">출처: ${esc(citation(s, b.caption, bi))}</p>
    </div></main>${bottomnav('tables')}`;
  }

  /* ---------------- 용어 사전 (web/data/glossary.js — 실무요령 원문 정의 + RAWRIS 용어) ---------------- */
  const GL = (window.KRC_TERMS && window.KRC_TERMS.terms) || [];
  const glByKey = new Map();
  GL.forEach((g) => {
    glByKey.set(S.norm(g.t), g);
    // '갈수위와 갈수량'·'설계수압 또는 설계내압'처럼 둘을 묶은 이름은 각각으로도 찾는다(먼저 있는 단독 용어가 이긴다).
    // '저수량'은 빼 둔다 — 여기서는 저수(低水)량이지만 찾는 사람은 대개 저수지 저수(貯水)량을 뜻한다
    g.t.split(/\s*(?:와|과|및|또는)\s+/).forEach((p) => { if (p !== g.t && p.length >= 2 && p !== '저수량' && !glByKey.has(S.norm(p))) glByKey.set(S.norm(p), g); });
    // 영문·한자 다른 이름도 찾는 말로 — 단 'k'·'H' 같은 한 글자 기호는 빼고(‘H’를 찾으면 평균파고가 뜨지 않게)
    if (g.alt && /[A-Za-z一-龥]/.test(g.alt) && g.alt.length <= 30 && g.alt.replace(/[^A-Za-z一-龥]/g, '').length >= 2) glByKey.set(S.norm(g.alt.replace(/\s*[:：].*$/, '')), g);
  });
  /** 검색어가 용어 하나와 같으면 그 용어 (조사를 뗀 형태로도) */
  function termFor(q, terms) {
    const cands = [q, ...(terms || [])].map((x) => S.norm(x || '')).filter(Boolean);
    for (const c of cands) if (glByKey.has(c)) return glByKey.get(c);
    return null;
  }
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const CHO_BASE = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
  function initialOf(t) {
    const c = (t || '').charCodeAt(0);
    if (c >= 0xAC00 && c <= 0xD7A3) { const ch = CHO[Math.floor((c - 0xAC00) / 588)]; return CHO_BASE[ch] || ch; }
    return 'A–Z';
  }
  const termSlug = (t) => encodeURIComponent(t);
  /** 정의 하나의 출처 링크 */
  function defSource(d) {
    if (d.ext === 'rawris') return `<a class="dsrc" href="${esc(window.KRC_TERMS.rawris)}" target="_blank" rel="noopener">RAWRIS 농업생산기반시설 용어 ↗</a>`;
    const s = idx.byId.get(d.id);
    if (!s) return '';
    return `<a class="dsrc" href="#/s/${s.id}${d.bi != null ? `?at=${d.bi}` : ''}">제${s.vol}편 ${esc(volOf(s).name)} › ${esc(secLabel(s))}${pageRef(s, d.bi) ? ' · ' + pageRef(s, d.bi) : ''} →</a>` + (d.also || []).map((x) => ' ' + defSource(x)).join('');   // 화살표만 다음 줄로 떨어지지 않게
  }
  /** 검색결과 맨 위 '용어 정의' 카드 */
  function defCard(g) {
    const [first, ...rest] = g.defs;
    const near = first.id ? GL.filter((x) => x !== g && x.defs.some((d) => d.id === first.id)).slice(0, 4) : [];
    return `<section class="defcard" aria-label="용어 정의">
      <p class="k">${I.book}용어 정의</p>
      <h2>${esc(g.t)}${g.alt ? ` <span class="alt">${esc(g.alt)}</span>` : ''}</h2>
      <p class="d">${esc(first.d)}</p>
      ${defSource(first)}
      ${rest.length ? `<details><summary>다른 정의 ${rest.length}개</summary>${rest.map((d) => `<div class="more"><p class="d">${esc(d.d)}</p>${defSource(d)}</div>`).join('')}</details>` : ''}
      <p class="rel">${near.length ? `<span class="muted">관련</span>${near.map((x) => `<a href="#/terms?t=${termSlug(x.t)}">${esc(x.t)}</a>`).join('')}` : ''}<a class="all" href="#/terms?t=${termSlug(g.t)}">용어 사전에서 보기 →</a></p>
    </section>`;
  }
  function viewTerms(params) {
    document.title = '용어 — 조사설계실무요령';
    const q = (params.get('q') || '').trim();
    const ini = params.get('i') || '';
    const focus = params.get('t') || '';
    const nq = S.norm(q);
    let list = GL;
    if (nq) list = list.filter((g) => S.norm(g.t).includes(nq) || S.norm(g.alt || '').includes(nq) || g.defs.some((d) => S.norm(d.d).includes(nq)));
    if (ini) list = list.filter((g) => initialOf(g.t) === ini);
    const inis = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ', 'A–Z'];
    const have = new Set(GL.map((g) => initialOf(g.t)));
    const href = (o) => `#/terms${Object.keys(o).length ? '?' + new URLSearchParams(o) : ''}`;
    const chips = `<nav class="chips ini" aria-label="첫 글자로 찾기"><a href="${href(q ? { q } : {})}"${ini ? '' : ' aria-current="true"'}>전체</a>${inis.filter((c) => have.has(c)).map((c) => `<a href="${href(Object.assign(q ? { q } : {}, { i: c }))}"${ini === c ? ' aria-current="true"' : ''}>${c}</a>`).join('')}</nav>`;
    const hl = (t) => (q ? S.highlight(t, [q]) : esc(t));
    const groups = [];
    list.forEach((g) => { const c = initialOf(g.t); if (!groups.length || groups[groups.length - 1].c !== c) groups.push({ c, items: [] }); groups[groups.length - 1].items.push(g); });
    const nOrig = GL.reduce((n, g) => n + g.defs.filter((d) => d.id).length, 0);
    return topbar('', 'all', 'terms') + `<main id="main" class="page"><div class="main terms-page">
      <div class="pagehead"><p class="eyebrow">GLOSSARY</p><h1>용어</h1><span class="muted">${GL.length}개 · 실무요령 원문 정의 ${nOrig}개 + RAWRIS 용어</span></div>
      <form class="tfind" data-form="terms" role="search"><label class="btn tv-find">${I.search}<span class="sr">용어 찾기</span><input name="q" type="search" value="${esc(q)}" placeholder="용어 찾기 (예: 조위, 이음, 수혜)" spellcheck="false" autocomplete="off" enterkeyhint="search"></label></form>
      ${chips}
      ${q && groups.length ? `<p class="tobody"><a href="#/search?q=${q2(q)}">본문에서 ‘${esc(q)}’ 찾기 →</a></p>` : ''}
      ${groups.length ? groups.map((gr) => `<section class="tgroup"><h2>${gr.c}</h2>${gr.items.map((g) => `<article class="term" id="term-${esc(g.t)}"${focus && focus === g.t ? ' data-focus="1"' : ''}>
        <h3>${hl(g.t)}${g.alt ? ` <span class="alt">${esc(g.alt)}</span>` : ''}</h3>
        ${g.defs.map((d) => `<div class="def"><p class="d">${hl(d.d)}</p>${defSource(d)}</div>`).join('')}
      </article>`).join('')}</section>`).join('') : (q ? `<p class="empty card">‘${esc(q)}’ 용어가 사전에 없습니다. <a href="#/search?q=${q2(q)}">본문에서 ‘${esc(q)}’ 찾기 →</a></p>` : '<p class="empty card">해당하는 용어가 없습니다.</p>')}
      <p class="muted" style="font-size:.9375rem">원문에서 ‘…을 말한다’ 꼴의 정의를 기계로 뽑아 한 번 걸렀습니다. 정의가 이상하면 원문 절에서 확인하세요.</p>
    </div></main>${bottomnav('terms')}`;
  }

  /* ---------------- 시설정보 (web/data/fac.js — 공공데이터포털 시설제원, 처음 열 때 불러온다) ---------------- */
  let facLoading = null, facFailAt = 0;
  function loadFac(force) {
    if (window.KRC_FAC) return Promise.resolve();
    // 방금(30초 안) 실패했으면 글자를 칠 때마다 다시 받으려 하지 않는다(오프라인에서 script가 쌓이지 않게) — '다시 시도'는 force
    if (!force && !facLoading && facFailAt && performance.now() - facFailAt < 30000) return Promise.reject(new Error('fac'));
    // 받았는데 자료가 없으면(중간 서버가 HTML을 돌려준 경우 등) 실패로 — 성공으로 보면 시설 화면이 끝없이 다시 그려져 멈춘다
    if (!facLoading) facLoading = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'data/fac.js?v=142398695d'; const fail = () => { facLoading = null; facFailAt = performance.now(); sc.remove(); rej(); }; sc.onload = () => (window.KRC_FAC ? res() : fail()); sc.onerror = fail; document.head.appendChild(sc); });
    return facLoading;
  }
  const FAC_WORD = /저수지|양수장|배수장|양배수장|취입보|방조제|관정|집수암거|하구둑/;   // '지구'는 흔한 말이라 빼서 쓸데없이 시설 자료(445KB)를 받지 않게
  // 검색어에서 시설 종류 말을 떼고 시설 이름과 맞춰 본다(이름이 같거나 그 이름으로 시작) — 검색 카드·자동완성이 같이 쓴다
  function facFind(q) {
    const F = window.KRC_FAC;
    if (!F) return null;
    // '하구둑'은 시설 이름의 일부('금강하구둑')라 떼지 않는다 — 떼면 같은 이름의 저수지 '금강'이 앞선다
    let name = S.norm(q.replace(/\s*(양배수장|양수장|배수장|저수지|취입보|방조제|관정|집수암거|지구)\s*$/, ''));
    if (name.length < 2) return null;
    const hits = [];
    const scan = () => F.types.forEach((t) => t.rows.forEach((r) => { const n = S.norm(r[1]); if (n === name || n.startsWith(name)) hits.push({ t, r, exact: n === name }); }));
    scan();
    // '어우보'·'탑정호'처럼 끝에 '보'·'호'를 붙여 부르는 이름(자료에는 '어우'·'탑정') — 못 찾았을 때만 떼고 다시
    if (!hits.length && name.length >= 3 && /[보호댐]$/.test(name)) { name = name.slice(0, -1); scan(); }
    const typeWord = facTypeWord(q);
    const half = /^(양수|배수)장$/.test(typeWord || '') ? typeWord.slice(0, 2) : '';   // '예산 양수장'이면 배수장보다 양수장 먼저
    const want = (h) => (typeWord ? (facTypeKey(typeWord) !== h.t.key ? 4 : !half || h.r[7] === half ? 0 : h.r[7] === '양배수' ? 1 : 2) : 0);
    // '예산 저수지'·'충남 예산군 저수지': 그 종류에 그런 이름이 없으면 소재지·지사로 찾는다(나주의 취입보 '예산'이 아니라)
    if (typeWord && !hits.some((h) => want(h) < 4)) {
      const t = F.types.find((x) => x.key === facTypeKey(typeWord)), toks = facTokens(q);
      let loc = toks.length ? t.rows.filter((r) => facMatch(toks, r)) : [];
      if (half) loc = loc.filter((r) => r[7] === half || r[7] === '양배수').sort((a, b) => (a[7] === half ? 0 : 1) - (b[7] === half ? 0 : 1));
      if (loc.length) return { name: q.replace(/\s*\S*(양배수장|양수장|배수장|저수지|취입보|방조제|관정|집수암거)\s*$/, (m, w) => m.replace(w, '')).trim(), hits: loc.map((r) => ({ t, r })), loc: true, sub: half };
    }
    if (!hits.length) return null;
    hits.sort((a, b) => want(a) - want(b) || (b.exact - a.exact));
    return { name, hits };
  }
  /* 시설 찾기 말 풀기: 빈칸으로 나눈 말이 모두 이름·주소·시도·시군구·지사 가운데 들어 있어야 맞음. '충남'·'전남' 같은 줄임말과 끝의 '저수지' 등은 풀어 준다 */
  const SIDO_ALIAS = { 충남: '충청남도', 충북: '충청북도', 경남: '경상남도', 경북: '경상북도', 전남: '전남광주', 전라남도: '전남광주', 광주광역시: '전남광주', 전북: '전북특별', 전라북도: '전북특별', 강원: '강원특별', 강원도: '강원특별', 제주도: '제주특별' };
  const FAC_KIND_RE = /(양배수장|양수장|배수장|저수지|취입보|방조제|관정|집수암거)$/;
  const facTypeWord = (q) => (q.trim().match(FAC_KIND_RE) || [])[1];
  const facTypeKey = (w) => (/양수장|배수장/.test(w) ? '양배수장' : w);
  const facTokens = (q) => q.split(/[\s,·]+/).map((t) => t.replace(FAC_KIND_RE, '')).filter(Boolean).map((t) => [S.norm(t), SIDO_ALIAS[t] ? S.norm(SIDO_ALIAS[t]) : '']);
  const facHay = new WeakMap();
  function facMatch(toks, r) {
    let h = facHay.get(r);
    if (h == null) { h = [r[1], r[2], r[3] + r[4], r[8] ? r[8] + '지사' : ''].map(S.norm).join('|'); facHay.set(r, h); }
    return toks.every(([a, b]) => h.includes(a) || (b && h.includes(b)));
  }
  // '성주댐'·'탑정호'·'어우보'처럼 부르는 이름: 그대로는 하나도 없을 때만 끝 글자를 떼고 찾는다
  function facQuery(q) {
    const toks = facTokens(q), any = (tk) => window.KRC_FAC.types.some((t) => t.rows.some((r) => facMatch(tk, r)));
    if (!toks.length || any(toks)) return toks;
    const cut = toks.map(([a, b]) => (a.length >= 3 && /[보호댐]$/.test(a) ? [a.slice(0, -1), b] : [a, b]));
    return any(cut) ? cut : toks;
  }
  const facKind = (h) => (h.t.key === '양배수장' && h.r[7] && h.r[7] !== '미상' ? `${h.r[7]}장` : h.t.label);
  function facHitHtml(q) {
    const found = facFind(q);
    if (!found) return '';
    const { name, hits } = found;
    const kind = facKind;
    const rows = hits.slice(0, 3).map((h) => `<a href="#/fac?${new URLSearchParams({ t: h.t.key, q: h.r[1], id: h.r[0] })}"><strong>${esc(h.r[1])}</strong> <span class="muted">${esc(kind(h))} · ${esc([h.r[3], h.r[4]].join(' '))}</span></a>`).join('');
    // 종류별로 바로 가기(숫자는 이름이 맞는 곳 수 — 목록은 주소에 든 곳까지 더 보여 줄 수 있다)('용천': 저수지 4 · 양배수장 4 · 관정 2 …)
    const byType = [];
    hits.forEach((h) => { const g = byType.find((x) => x.t === h.t); if (g) g.n++; else byType.push({ t: h.t, n: 1 }); });
    const more = hits.length > 3 || byType.length > 1 ? `<p class="types">${byType.map((g) => `<a href="#/fac?${new URLSearchParams({ t: g.t.key, q: name })}">${esc(g.t.label)} ${g.n.toLocaleString('ko-KR')} →</a>`).join('')}</p>` : '';
    if (found.loc) return `<section class="card fachit"><p class="k">${I.dam}시설정보에서 찾음 · ${esc(name)} ${esc(found.sub ? `${found.sub}장` : hits[0].t.label)} ${hits.length.toLocaleString('ko-KR')}곳</p><div class="rows">${rows}</div>${hits.length > 3 ? `<p class="types"><a href="#/fac?${new URLSearchParams({ t: hits[0].t.key, q: name, ...(found.sub ? { sub: found.sub } : {}) })}">${hits.length.toLocaleString('ko-KR')}곳 모두 보기 →</a></p>` : ''}</section>`;
    return `<section class="card fachit"><p class="k">${I.dam}시설정보에서 찾음 · ${hits.length.toLocaleString('ko-KR')}곳</p><div class="rows">${rows}</div>${more}</section>`;
  }
  const FAC_KEY_STAT = { 저수지: '총저수량', 양배수장: '수혜면적', 취입보: '수혜면적', 방조제: '제체 길이', 관정: '일 양수량', 집수암거: '매설 길이' };
  const fmtNum = (v) => (typeof v === 'number' ? v.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) : esc(String(v)));
  function viewFac(params) {
    document.title = '시설정보 — 조사설계실무요령';
    if (!window.KRC_FAC) {
      const done = () => {
        if (parseHash().parts[0] !== 'fac') return;
        const ae = document.activeElement;
        if (ae && ae.matches && ae.matches('input, textarea, select') && app.querySelector('main')) {   // 위 검색칸에 쓰는 중이면 본문만 바꾼다(글·자판 유지)
          const tmp = document.createElement('div');
          tmp.innerHTML = viewFac(parseHash().params);
          const nm = tmp.querySelector('main');
          if (nm) app.querySelector('main').replaceWith(nm);
          return;
        }
        render(location.hash);
        const fs = app.querySelector('[data-focus] summary');   // 링크로 온 시설 카드면 그 카드에 초점(화면도 거기로 내려가 있다)
        const h = fs || app.querySelector('h1'); if (h) { if (!fs) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      };
      loadFac().then(done, () => {   // 받지 못하면(오프라인 등) 멈춰 있지 않고 알리고 다시 시도
        const box = app.querySelector('.facload');
        if (box) box.innerHTML = '<p>시설 자료를 불러오지 못했습니다. 인터넷 연결을 확인하세요.</p><button type="button" class="btn" data-act="fac-retry">다시 시도</button>';
      });
      return topbar('', 'all', 'fac') + `<main id="main" class="page"><div class="main fac-page"><div class="pagehead"><p class="eyebrow">FACILITIES</p><h1>시설정보</h1></div><div class="facload boot" role="status">시설 자료를 불러오는 중…</div></div></main>${bottomnav('fac')}`;
    }
    const F = window.KRC_FAC;
    // 종류(t)가 없는 주소('#/fac?q=해포도'): 그 시설(id)이 든 종류, 아니면 이름·주소가 맞는 첫 종류로 — 늘 저수지로 열려 '없습니다'가 뜨지 않게
    const tk0 = facQuery((params.get('q') || '').trim()), id0 = params.get('id') || '';
    const type = F.types.find((t) => t.key === params.get('t'))
      || (id0 && F.types.find((t) => t.rows.some((r) => r[0] === id0)))
      || (tk0.length && F.types.find((t) => t.rows.some((r) => facMatch(tk0, r))))
      || F.types[0];
    const sido0 = params.get('sido') || '';
    const sidos = [...new Set(F.types.flatMap((t) => t.rows.map((r) => r[3])).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko'));
    const sido = sidos.includes(sido0) ? sido0 : '';   // 목록에 없는 시도(옛 이름 등)는 무시 — 고르기 칸과 결과가 어긋나지 않게
    const sggs = sido ? [...new Set(type.rows.filter((r) => r[3] === sido).map((r) => r[4]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ko')) : [];
    const sgg = sggs.includes(params.get('sgg') || '') ? params.get('sgg') : '';   // 시도 없이, 또는 그 종류에 없는 시군구는 무시
    const q = (params.get('q') || '').trim();
    const open = params.get('id') || '';
    const sub = type.key === '양배수장' ? params.get('sub') || '' : '';   // 양수장만·배수장만 (업무 흐름 '배수장 찾기')
    const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
    const toks = facQuery(q);   // '충남 예산군'·'예산지사'·'예당저수지'처럼 사람들이 쓰는 말 그대로
    const hit = (r) => (!sido || r[3] === sido) && (!sgg || r[4] === sgg) && facMatch(toks, r);
    const rows = type.rows.filter((r) => hit(r) && (!sub || r[7] === sub || r[7] === '양배수'));
    if (sub) rows.sort((a, b) => (a[7] === sub ? 0 : 1) - (b[7] === sub ? 0 : 1));   // '배수장'을 고르면 배수 전용을 먼저, 양배수 겸용은 뒤에
    const per = 50;
    // 주소의 시설(id)이 이 쪽 목록 밖이면 맨 앞으로 — 링크로 와서 열린 카드가 안 보이는 일이 없게(render가 그 카드로 내려 준다)
    const oi = open ? rows.findIndex((r) => r[0] === open) : -1;
    if (oi >= per) rows.unshift(rows.splice(oi, 1)[0]);   // 첫 쪽 밖이면 늘 맨 앞(더 보기로 쪽이 늘어도 순서가 바뀌지 않게)
    const shown = rows.slice(0, page * per);
    const ki = type.cols.findIndex(([n]) => n === FAC_KEY_STAT[type.key]);
    const P = F.present;
    const link = (o) => `#/fac?${new URLSearchParams(Object.assign({ t: type.key }, sido ? { sido } : {}, sgg ? { sgg } : {}, q ? { q } : {}, sub ? { sub } : {}, o))}`;
    const guideOf = (r) => (F.guide[type.key === '양배수장' ? (r[7] === '배수' ? '배수' : '양수') : type.key] || []).concat(type.key === '양배수장' && r[7] === '양배수' ? F.guide['배수'] : []);
    const BIZ_OF = { 저수지: 0, 양배수장: 0, 취입보: 0, 방조제: 3 };
    const bizOf = (r) => (type.key === '양배수장' && r[7] === '배수' ? 1 : BIZ_OF[type.key]);   // 배수장은 배수개선 흐름으로
    const card = (r) => {
      const stat = ki >= 0 && r[10][ki] != null ? `<small>${esc(type.cols[ki][0])}</small> ${fmtNum(r[10][ki])} ${type.cols[ki][1]}` : '';   // 무슨 값인지 이름과 함께
      const warn = new Set(r[11] || []);
      const specs = type.cols.map(([n, u], i) => (r[10][i] == null || r[10][i] === 0 || r[10][i] === '' ? '' : `<div${warn.has(i) ? ' class="warn"' : ''}><dt>${esc(n)}</dt><dd>${fmtNum(r[10][i])}${u ? ` <small>${esc(u)}</small>` : ''}${warn.has(i) ? ' <small class="wn">원자료 값 — 확인 필요</small>' : ''}</dd></div>`)).join('');
      const g = guideOf(r);
      return `<li${open === r[0] ? ' data-focus="1"' : ''}><details${open === r[0] ? ' open' : ''}><summary>
          <span class="fav" aria-hidden="true">${I.dam}</span><span class="fh"><strong>${esc(r[1])}</strong><span class="muted">${esc(type.label)}${r[7] ? `(${esc(r[7])})` : ''} · ${esc(r[6] || '')}</span>${stat ? `<span class="st">${stat}</span>` : ''}</span>
          <span class="muted fa">${esc(r[2])}${r[5] ? ` · ${esc(r[5])}년 준공` : ''}</span>
        </summary>
        <div class="fbody">
          ${specs ? `<dl class="spec">${specs}</dl>` : ''}
          ${r[8] || r[9] ? `<p class="fcall">${r[9] ? `<a class="btn" href="tel:${esc(r[9].replace(/[^\d]/g, ''))}">${I.phone}<span>${r[8] ? esc(r[8]) + '지사 ' : ''}<span class="nw">${esc(r[9])}</span></span></a>` : `<span class="muted">관리: ${esc(r[8])}지사</span>`}</p>` : ''}
          ${savedKeys().includes(`f:${r[0]}`) ? memoHtml(`f:${r[0]}`, r[1]) : ''}
          <div class="facts">${saveBtnFor(`f:${r[0]}`, { t: r[1], s: [type.key === '양배수장' && r[7] && r[7] !== '미상' ? `${r[7]}장` : type.label, r[3], r[4]].filter(Boolean).join(' · '), k: type.key }, r[1])}${g.map(([id, label]) => `<a class="btn outline" href="#/s/${id}">설계 기준: ${esc(label)}</a>`).join('')}${bizOf(r) != null ? `<a class="btn" href="#/flow?b=${bizOf(r)}">업무 흐름에서 보기</a>` : ''}<a class="btn" href="https://rawris.ekr.or.kr/selectFacList.do" target="_blank" rel="noopener" title="RAWRIS 시설 검색에서 시설명으로 찾아보세요">RAWRIS ↗</a></div>
          <p class="muted" style="margin:0;font-size:.875rem">표준코드 ${esc(r[0])} · 자료 기준 ${esc(F.dates[type.key] || '')}</p>
        </div></details></li>`;
    };
    return topbar('', 'all', 'fac') + `<main id="main" class="page"><div class="main fac-page">
      <div class="pagehead"><p class="eyebrow">FACILITIES</p><h1>시설정보</h1><span class="muted">농업생산기반시설 · 공사 관리 ${F.types.reduce((n, t) => n + t.rows.length, 0).toLocaleString('ko-KR')}곳 (시설제원 기준)</span></div>
      <details class="present"><summary><span class="pt">전국 ${P.total[0].toLocaleString('ko-KR')}곳 · 시설별 현황 <small>방조제 제외 · 통계연보 2024</small></span></summary>
      <nav class="chips present" aria-label="전국 현황 (통계연보 2024)"><span class="tot">전국(방조제 제외) <strong>${P.total[0].toLocaleString('ko-KR')}</strong></span>${P.rows.map(([n, all, krc]) => `<span>${esc(n)} <strong>${all.toLocaleString('ko-KR')}</strong><small>공사 ${krc.toLocaleString('ko-KR')}</small></span>`).join('')}</nav></details>
      <form class="facform" data-form="fac" role="search" aria-label="시설 찾기">
        <input type="hidden" name="t" value="${esc(type.key)}">${sub ? `<input type="hidden" name="sub" value="${esc(sub)}">` : ''}
        <label class="btn tv-find">${I.search}<span class="sr">시설명 또는 소재지</span><input name="q" type="search" value="${esc(q)}" placeholder="시설명·시군·지사 (예: 예당, 예산군)" spellcheck="false" autocomplete="off" enterkeyhint="search"></label>
        <div class="sel2">
          <label><span class="sr">시도</span><select name="sido" data-act="fac-sido"><option value="">시도 전체</option>${sidos.map((x) => `<option${x === sido ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
          <label><span class="sr">시군구</span><select name="sgg" data-act="fac-sgg"${sido ? '' : ' disabled'}><option value="">시군구 전체</option>${sggs.map((x) => `<option${x === sgg ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
        </div>
      </form>
      <nav class="chips" aria-label="시설 구분">${F.types.map((t) => {
        // 그 종류에 없는 시군구는 칩 숫자와 링크에서 뺀다(눌렀을 때 숫자와 목록이 같게)
        const tSgg = sgg && t.rows.some((r) => r[3] === sido && r[4] === sgg) ? sgg : '';
        const n = sido || sgg || q ? t.rows.filter((r) => (!sido || r[3] === sido) && (!tSgg || r[4] === tSgg) && facMatch(toks, r)).length : t.rows.length;
        return `<a href="${link(Object.assign({ t: t.key }, tSgg ? {} : { sgg: '' }))}"${t === type ? ' aria-current="true"' : ''}>${esc(t.label)} <span>${n.toLocaleString('ko-KR')}</span></a>`;
      }).join('')}</nav>
      ${type.key === '양배수장' ? `<nav class="chips" aria-label="양수·배수">${[['', '전체'], ['양수', '양수장'], ['배수', '배수장']].map(([k, l]) => `<a href="${link({ sub: k })}"${sub === k ? ' aria-current="true"' : ''}>${l}</a>`).join('')}</nav>` : ''}
      <p class="muted" style="margin:0">${esc([sido, sgg].filter(Boolean).join(' ') || '전국')} 공사 관리 ${esc(type.label)} <strong style="color:var(--ink)">${rows.length.toLocaleString('ko-KR')}곳</strong>${q ? ` · ‘${esc(q)}’` : ''}</p>
      ${rows.length ? `<ol class="faclist">${shown.map(card).join('')}</ol>${rows.length > shown.length ? `<a class="btn" style="align-self:center" href="${link({ page: page + 1 })}" data-act="fac-more">더 보기 (${(rows.length - shown.length).toLocaleString('ko-KR')}곳 남음)</a>` : ''}` : `<p class="empty card">조건에 맞는 시설이 없습니다 — ${sido ? '시도·시군구를 ‘전체’로 바꾸거나 ' : q ? '시설 이름이나 시군 이름만 넣어 보거나(예: 예당, 예산군) ' : ''}위에서 시설 구분을 바꿔 보세요. 시군 관리 시설은 <a href="https://rawris.ekr.or.kr/selectFacList.do" target="_blank" rel="noopener">RAWRIS 시설 검색 ↗</a>에서 찾을 수 있습니다.</p>`}
      <p class="muted" style="font-size:.875rem;margin:0">자료: ${esc(F.source)} — 공사가 관리하는 시설만 들어 있습니다(시군 관리 ${P.total[2].toLocaleString('ko-KR')}곳은 <a href="https://rawris.ekr.or.kr/selectFacList.do" target="_blank" rel="noopener">RAWRIS 시설 검색 ↗</a>). 현황: ${esc(P.source)}.</p>
    </div></main>${bottomnav('fac')}`;
  }

  /* ---------------- 업무 흐름 ---------------- */
  const BIZ = [1, 2, 3, 4];
  function flowSteps(vol) {
    const chs = D.vols.find((v) => v.id === vol).sections.filter((s) => s.level === 1 && typeof s.chapter === 'number');
    const s1 = [], s2 = [], s3 = [], also1 = [];
    chs.forEach((c) => {
      if (/개요/.test(c.title)) return;
      if (/예정지/.test(c.title)) s1.push(c);
      else if (/조사측량|현장조사/.test(c.title)) s2.push(c);
      else if (/관련법/.test(c.title)) also1.push(c);   // 문화재·사전환경성 협의는 설계가 아니라 초기 인허가 일 → 1단계에 함께
      else s3.push(c);
    });
    const chOf = (v, nums) => nums.map((n) => idx.byId.get(`${v}-ch${n}`)).filter(Boolean);
    // 수문 검토는 사업마다 다르다: 용수는 유출·필요수량·물수지, 배수개선은 홍수, 간척은 조석·담수호까지
    // 간척: 담수호 필요저수량을 물수지로 구하므로 장기유출·필요수량·물수지(4~6장)도 함께
    const HYD = { 1: [3, 4, 5, 6, 7, 8], 2: [3, 7, 8], 3: [3, 5, 7], 4: [3, 4, 5, 6, 7, 8, 9, 10] };
    // 순서는 원문 흐름도대로(제2편 [그림 1.1.1]: 현장조사 → 수문분석 → 배수계획 → 물량산출 → 공사비 적산) — 수문 결과(만수위·홍수량)로 시설 규모를 정한다
    return [
      { n: 1, title: '예정지 조사', items: s1, also: also1, own: true },
      { n: 2, title: '조사측량·현장조사', items: s2, own: true },
      { n: 3, title: '수문 검토', items: chOf(5, HYD[vol] || [3, 5, 6, 7, 8]), src: '제5편 수문' },
      { n: 4, title: '계획·시설 설계', items: s3, own: true, design: true },
      { n: 5, title: '적산', items: chOf(6, [1, 2, 3, 4, 5]), src: '제6편 품셈' },
      { n: 6, title: '설계서 작성', items: chOf(7, [1, 2, 3]), src: '제7편 부록' },
    ];
  }
  function viewFlow(params) {
    const bi = Math.min(Math.max(parseInt(params.get('b'), 10) || 0, 0), BIZ.length - 1);   // 'b=x'·'b=1.5'도 안전하게
    const vol = BIZ[bi];
    const v = D.vols.find((x) => x.id === vol);
    document.title = '업무 흐름 — 조사설계실무요령';
    const steps = flowSteps(vol);
    // 펼친 단계: 주소의 st=1,3 (펴고 접을 때 주소에 적어 둔다 — 뒤로 오면 그대로 펼쳐져 위치가 맞다)
    const openSet = params.has('st') ? new Set((params.get('st') || '').split(',').map(Number).filter(Boolean)) : null;
    // 단계마다: 할 일(장의 절 차례) · 흐름도 · 산출물 · 관련 용어 · 관련 시설
    const secsOf = (ch) => { const vv = volOf(ch); const out = []; for (let i = ch.order + 1; i < vv.sections.length && vv.sections[i].level > 1; i++) out.push(vv.sections[i]); return out; };
    // 흐름도: 절 제목('흐름도') + 본문 그림·표 제목('[그림 4.1.1] 침수분석 흐름도') — 제2~4편은 그림 제목에만 있다
    const flowCharts = (secs) => {
      const out = [], seen = new Set();
      secs.forEach((x) => {
        if (/흐름도|체계도/.test(x.title)) {
          // '7.1.1 흐름도'처럼 제목만으로는 무엇의 흐름도인지 모르면 위 절 제목을 붙인다
          let label = `${x.num} ${x.title}`;
          if (x.title.replace(/\s/g, '').length <= 8) {   /* '현장조사 흐름도'처럼 무엇의 흐름도인지 모르는 짧은 제목 */ const vv = volOf(x); for (let i = x.order - 1; i >= 0; i--) if (vv.sections[i].level < x.level && !/^개요$/.test(vv.sections[i].title)) { if (S.norm(x.title).includes(S.norm(vv.sections[i].title.replace(/^제\d+장\s*/, '')))) break; label = `${x.num} ${vv.sections[i].title.replace(/^제\d+장\s*/, '')} ${x.title}`; break; } }
          out.push({ id: x.id, label }); seen.add(x.id);
        }
        if (!seen.has(x.id)) x.blocks.forEach((b, bi) => {   // 제목이 흐름도인 절은 그 안의 같은 그림을 또 싣지 않는다
          const cap = (b.t === 'p' ? b.text : b.t === 'table' ? b.caption || '' : '').trim();
          if (/^\[그림[^\]]*\]/.test(cap) && /흐름도|체계도|흐름$/.test(cap) && cap.length < 70 && !seen.has(x.id + cap)) { out.push({ id: x.id, bi, label: cap.replace(/^\[그림[\s.]*/, '[').replace(/\s+/g, ' ') }); seen.add(x.id + cap); }
        });
      });
      return out;
    };
    const intro = v.sections.filter((x) => typeof x.chapter === 'number' && x.chapter === 1);
    const overall = flowCharts(intro).slice(0, 3);
    const FAC_OF = { 1: [['저수지', '저수지'], ['양배수장', '양수장', '양수'], ['취입보', '취입보']], 2: [['양배수장', '배수장', '배수']], 4: [['방조제', '방조제']] };
    const stepHtml = (st) => {
      const chs = st.items;
      const kids = chs.flatMap(secsOf);
      const todo = chs.length === 1 ? kids.filter((x) => x.level === 2) : [];
      // 흐름도·용어: 장마다 돌아가며 고른다 — 앞 장 것으로만 채워 양수장·취입보 흐름도가 숨던 것
      const byCh = (pick) => { const lists = chs.map((c) => pick([c, ...secsOf(c)])), out = []; for (let k = 0; out.length < 999 && lists.some((l) => l.length > k); k++) lists.forEach((l) => { if (l[k]) out.push(l[k]); }); return out; };
      const flows = byCh(flowCharts).slice(0, 8);
      // 산출물: 보고서·측량성과·결과 정리·제출 절 (마지막 것, 본문 글이 있는 절만 — 빈 절로 보내지 않게)
      const report = st.own ? kids.filter((x) => x.level === 2 && /보고서|성과|결과\s*정리|제출/.test(x.title) && !(x.blocks.length && x.blocks.every((b) => b.t === 'fig'))).slice(-1)[0] : null;
      let outName = report ? (/보고서/.test(report.title) ? report.title.replace(/(보고서).*$/, '$1') : report.title.replace(/\s*(작성|정리|제출)$/, '')) : '';
      const ids = new Set(chs.flatMap((c) => [c.id, ...secsOf(c).map((x) => x.id)]));
      if (report && outName.length < 5) outName = report.title;   // '보고서'만 남으면 절 제목 그대로
      // 관련 용어: 용어·정의 절에서 온 것을 먼저(가나다 순서대로 앞 8개만 고르면 수식 기호 같은 덜 중요한 말이 앞선다)
      // ('전양정의 결정'의 '정의'에 걸리지 않게 '용어' 또는 띄어 쓴 '정의'만)
      const fromGloss = (g) => (g.defs.some((d) => { const s = idx.byId.get(d.id); return s && /용어|(^|\s)정의/.test(s.title); }) ? 0 : 1);
      const termsIn = (secs) => { const set = new Set(secs.map((x) => x.id)); return GL.filter((g) => g.defs.some((d) => set.has(d.id))).sort((a, b) => fromGloss(a) - fromGloss(b)); };
      const terms = [...new Set(byCh(termsIn))].slice(0, 8);
      const facs = st.n === 1 || st.design ? FAC_OF[vol] || [] : [];
      const open = openSet ? openSet.has(st.n) : (st.n === 1 || wide(1100));
      const list = todo.length
        ? `<p class="lead">이 단계에서 할 일 (차례대로)</p><ol class="todo">${todo.map((x) => `<li><a href="#/s/${x.id}"><span class="n">${esc(x.num)}</span><span class="t">${esc(x.title)}</span>${x.page ? `<span class="muted">p.${x.page}</span>` : ''}</a></li>`).join('')}</ol>`
        : `<p class="lead">이 단계에서 볼 장</p><ol class="todo">${chs.map((c) => `<li><a href="#/s/${c.id}"><span class="n">${esc(c.num)}</span><span class="t">${esc(c.title)}</span>${c.page ? `<span class="muted">p.${c.page}</span>` : ''}</a></li>`).join('') || '<li class="muted">—</li>'}</ol>`;
      return `<li class="step${st.own ? '' : ' common'}"><details${open ? ' open' : ''}>
        <summary><span class="dot">${st.n}</span><span class="h"><strong>${st.title}</strong><span class="muted">${st.own ? `제${vol}편 ${esc(v.name)}` : st.src + ' (모든 사업 공통)'}${chs.length > 1 ? ` — ${esc(chs.map((c) => c.title.replace(/\s*\(.*\)$/, '')).join(', '))}` : chs[0] ? ` · ${esc(chs[0].num)}` : ''}</span></span><span class="muted cnt">${todo.length ? `할 일 ${todo.length}개` : `${chs.length}개 장`}</span></summary>
        <div class="sbody">
          ${list}
          ${flows.length ? `<p class="row flows"><span class="muted">흐름도</span>${flows.map((f) => `<a class="flowtag" href="#/s/${f.id}${f.bi ? `?at=${f.bi}` : ''}">${I.flow.replace(/22/g, '16')}${esc(f.label)}</a>`).join('')}</p>` : ''}
          ${st.also && st.also.length ? `<p class="row"><span class="muted">함께 볼 장</span>${st.also.map((c) => `<a class="tchip" href="#/s/${c.id}">${esc(c.num)} ${esc(c.title)}</a>`).join('')}</p>` : ''}
          ${report ? `<p class="row"><span class="muted">산출물</span><a class="out" href="#/s/${report.id}">${esc(outName)}</a></p>` : ''}
          ${terms.length ? `<p class="row"><span class="muted">용어</span>${terms.map((g) => `<a class="tchip" href="#/terms?t=${termSlug(g.t)}">${esc(g.t)}</a>`).join('')}</p>` : ''}
          ${facs.length ? `<p class="row"><span class="muted">시설정보</span>${facs.map(([k, label, sb]) => `<a class="tchip fac" href="#/fac?t=${encodeURIComponent(k)}${sb ? '&sub=' + encodeURIComponent(sb) : ''}">${esc(label)} 찾기 →</a>`).join('')}</p>` : ''}
        </div></details></li>`;
    };
    const matrix = BIZ.map((vid) => {
      const st = flowSteps(vid);
      const vv = D.vols.find((x) => x.id === vid);
      const cell = (items) => items.map((c) => `<a href="#/s/${c.id}">${esc(c.title)}</a>`).join(' · ') || '<span class="muted">—</span>';
      const own = st.filter((x) => x.own);
      return `<tr><th scope="row" style="background:var(--surface-2)">${esc(vv.name)}</th><td>${cell(own[0].items)}</td><td>${cell(own[1].items)}</td><td>${cell(own[2].items)}</td></tr>`;
    }).join('');
    return topbar('', 'all', 'flow') + `<main id="main" class="page"><div class="main flow-page">
      <div class="pagehead"><p class="eyebrow">WORKFLOW</p><h1>업무 흐름</h1><span class="muted">예정지 조사부터 설계서 작성까지 6단계</span></div>
      <div class="biz" role="group" aria-label="사업 유형">${BIZ.map((vid, i) => `<button type="button" aria-pressed="${i === bi}" data-act="biz" data-b="${i}">${esc(D.vols.find((x) => x.id === vid).name)}</button>`).join('')}</div>
      ${overall.length ? `<p class="row overall flows"><span class="muted">사업 전체 흐름도</span>${overall.map((f) => `<a class="flowtag" href="#/s/${f.id}${f.bi ? `?at=${f.bi}` : ''}">${I.flow.replace(/22/g, '16')}${esc(f.label)}</a>`).join('')}</p>` : ''}
      <p class="muted" style="margin:0;font-size:.9375rem">단계를 누르면 펼쳐집니다. 1·2·4단계는 사업별 편, 3·5·6단계는 모든 사업이 함께 쓰는 공통 편입니다.</p>
      <ol class="stepper">${steps.map(stepHtml).join('')}</ol>
      <details class="matrix"${wide(700) ? ' open' : ''}><summary><h2>한눈에 — 사업 × 단계</h2><span class="muted">펼쳐 보기</span></summary>
        <div class="tblwrap"><table class="data"><thead><tr><th scope="col">사업</th><th scope="col">1 예정지 조사</th><th scope="col">2 조사측량·현장조사</th><th scope="col">4 계획·시설 설계</th></tr></thead><tbody>${matrix}</tbody></table></div>
      </details>
    </div></main>${bottomnav('flow')}`;
  }

  /* ---------------- 라우터 ---------------- */
  let rendered = false;
  // 뒤로·앞으로 가기 때 보던 위치로 돌아가기.
  // 크롬은 주소의 #만 바뀌어도 popstate를 내므로 그것만으로는 '뒤로 가기'를 알 수 없다 → 화면마다 history.state에 번호를 달아
  // 번호가 있는 항목으로 돌아온 경우만 되돌린다. 위치는 화면을 떠날 때(다음 render 직전) 적어 둔다 — 스크롤 이벤트는
  // 창이 가려져 있으면 늦게 오거나 오지 않는다.
  const scrollMemo = new Map();
  let reloaded = (() => { try { return performance.getEntriesByType('navigation')[0].type === 'reload'; } catch (e) { return false; } })();   // 처음 한 번 그릴 때만 쓴다
  let curEntry = null;
  let entrySeq = Date.now();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  let lastSearchKey = null;
  let navHoldUntil = 0;   // 이 시각까지는 스크롤로 하단 탭을 숨기지 않는다(render가 정함)
  let lastPage = 1;   // 같은 검색에서 '더 보기'(쪽 늘림)일 때만 새로 나온 첫 항목으로 초점
  let curDepth = 0;   // 이 사이트 안에서 몇 번째 화면인지(기록마다 저장) — 폰 머리줄 '←'가 사이트 밖으로 나가지 않게
  let focusAfter = null;   // 다시 그린 뒤 초점을 둘 곳(편 고르기·사업 단추)
  function render(hash) {
    const { parts, params } = parseHash(typeof hash === 'string' ? hash : undefined);
    if (askCtl) { askCtl.abort(); askCtl = null; }   // 화면을 떠나면 진행 중인 답변 요청을 끊는다
    document.documentElement.classList.remove('nav-hidden', 'has-findbar');
    // 휴대폰 주소창·상태 표시줄 색: 홈은 청색 머리와 같게, 나머지는 미색 바탕과 같게
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', parts[0] ? '#F6F5F1' : '#00285A');   // 새 화면에서는 하단 탭을 다시 보인다(찾기 칸은 다시 그리면 없어진다)
    navHoldUntil = performance.now() + 700;   // 그린 직후 앱이 스스로 옮기는 스크롤(뒤로 위치 복원·찾은 말로 이동)에는 숨기지 않는다
    let html;
    switch (parts[0]) {
      case 'search': html = viewSearch(params); break;
      case 'ask':
        if (!FEATURES.ask) { location.replace(`#/search?q=${q2(params.get('q') || '')}`); return; }   // 꺼져 있으면 검색결과로
        html = viewAsk(params); break;
      case 's': html = viewReader(parts[1], params); break;
      case 't': html = viewTable(parts[1], parts[2]); break;
      case 'tables': html = viewTables(params); break;
      case 'flow': html = viewFlow(params); break;
      case 'terms': html = viewTerms(params); break;
      case 'fac': html = viewFac(params); break;
      case 'saved': html = viewSaved(); break;
      case 'toc': html = viewToc(params); break;
      case '3d': html = view3d(); break;
      case 'calc': html = viewCalc(params); break;
      default: html = viewHome();
    }
    // 떠나는 화면의 위치를 적고, 돌아온 화면(번호가 이미 있는 항목)이면 그 위치로
    let back = false, restoreTo = 0;
    if (typeof hash !== 'string') {
      if (curEntry != null) scrollMemo.set(curEntry, window.scrollY);
      const st = history.state;
      if (st && st.krc != null) { back = scrollMemo.has(st.krc); restoreTo = scrollMemo.get(st.krc) || 0; curEntry = st.krc; curDepth = st.depth || 0; }
      else { curEntry = ++entrySeq; curDepth = rendered ? curDepth + 1 : 0; try { history.replaceState({ krc: curEntry, depth: curDepth }, ''); } catch (e) { /* 무시 */ } }
    }
    document.documentElement.classList.remove('pdf-modal', 'pdf-detail', 'sheet-open', 'has-hitbar');
    if (detail.kill) { detail.kill(); detail.kill = null; }   // 열린 3D 그림판을 놓아준다
    // (화면 깊이는 기록마다 curDepth로 적는다)
    if (typeof hash !== 'string' && !(history.state && history.state.layer)) layers.length = 0;   // 앞 화면의 원문 창(폰 전체 화면)·크게 보기는 닫힌다
    // 같은 검색어에서 편 필터·'결과 더 보기'만 바뀐 경우: 맨 위로 튀지 않고, 펴 둔 필터와 초점을 그대로
    // 시설정보도 같은 조건에서 '더 보기'만 바뀌면 위치·초점 유지
    const searchKey = parts[0] === 'search' ? `${params.get('q') || ''}|${params.get('scope') || 'all'}`
      : parts[0] === 'fac' ? `fac|${['t', 'sido', 'sgg', 'q', 'sub'].map((k) => params.get(k) || '').join('|')}` : null;
    const same = searchKey != null && searchKey === lastSearchKey && typeof hash !== 'string' && !back;
    const keep = same ? {
      y: window.scrollY,
      filt: !!app.querySelector('.filters details[open]'),
      vol: document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.vol : null,
      count: app.querySelectorAll('ol.results > li, .faclist > li').length,
      more: (parseInt(params.get('page'), 10) || 1) > lastPage,
    } : null;
    lastSearchKey = searchKey;
    lastPage = parseInt(params.get('page'), 10) || 1;
    const tocWas = app.querySelector('.page > .toc');
    const tocTop = tocWas ? tocWas.scrollTop : 0;
    app.innerHTML = html;
    if (keep && keep.filt) { const d = app.querySelector('.filters details'); if (d) d.open = true; }
    window.scrollTo(0, keep ? keep.y : 0);
    acFits.length = 0;
    app.querySelectorAll('form[data-form="search"]').forEach(attachAutocomplete);
    // 화면이 바뀌면 화면 읽기 프로그램이 새 제목부터 읽도록 초점을 h1로 (첫 화면·시험 호출 제외)
    if (rendered && typeof hash !== 'string') {
      let after = focusAfter && app.querySelector(focusAfter);
      if (after && after.offsetParent === null) after = null;   // 숨은 칸(폰의 목차 등)이면 제목으로
      focusAfter = null;
      // 편 칩·필터를 바꾼 경우는 고른 칩에, '더 보기'면 새로 나온 첫 항목에
      const next = after || keep && (keep.vol ? app.querySelector(`[data-vol="${keep.vol}"]`) : keep.more ? app.querySelector(`ol.results > li:nth-child(${keep.count + 1}) .ttl a, .faclist > li:nth-child(${keep.count + 1}) summary`) : [...app.querySelectorAll('.vchips [aria-current], .chips [aria-current]')].find((x) => x.offsetParent !== null));
      const h1 = app.querySelector('h1');
      // 링크로 온 용어·시설 카드(data-focus)는 화면도 거기로 내려가니 초점도 거기에 — Tab이 맨 위로 튀지 않게
      const fz0 = !keep && !back && app.querySelector('[data-focus]');
      const fzt = fz0 && (fz0.querySelector('summary') || fz0);
      if (fzt && !next && fzt === fz0) fzt.setAttribute('tabindex', '-1');
      if (next) next.focus({ preventScroll: true });
      else if (fzt) fzt.focus({ preventScroll: true });
      else if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
    rendered = true;
    setupHits();
    markWide();
    // 왼쪽 차례(컴퓨터)를 지금 보는 절까지 내려 둔다. 보던 차례에서 골라 온 경우처럼 이미 보이면 그 자리 그대로
    const toc = app.querySelector('.page > .toc'), tocCur = toc && toc.querySelector('a[aria-current="page"]');
    if (tocCur && toc.scrollHeight > toc.clientHeight) {
      toc.scrollTop = tocTop;
      const y = tocCur.getBoundingClientRect().top - toc.getBoundingClientRect().top;
      if (y < 60 || y > toc.clientHeight - 60) toc.scrollTop += y - toc.clientHeight * 0.4;
    }
    const chip = app.querySelector('.chips [aria-current]');   // 고른 편 칩이 옆으로 밀려 안 보이지 않게
    if (chip) { const bar = chip.parentElement; bar.scrollLeft += chip.getBoundingClientRect().left - bar.getBoundingClientRect().left - (bar.clientWidth - chip.offsetWidth) / 2; }
    if (parts[0] === 's' || parts[0] === 't') {
      const ps = idx.byId.get(parts[1]);
      if (ps && paneWanted() && canPane(ps)) openPane(ps, parts[0] === 't' ? ((ps.pdf_blocks && ps.pdf_blocks[+parts[2]]) || pageAtBlock(ps, +parts[2] || 0)) : ps.pdf);
      const cur = !back && app.querySelector('mark.cur');   // 창이 열려 본문이 좁아지면 찾은 말이 밀려난다 → 다시 가운데로
      if (cur && paneEl()) cur.scrollIntoView({ block: 'center' });
    }
    if (back) { window.scrollTo(0, restoreTo); setTimeout(() => window.scrollTo(0, restoreTo), 0); }   // 글꼴·표가 자리 잡은 뒤 한 번 더
    else if (!keep) {   // 용어 사전 '#/terms?t=용어'·시설 카드 링크: 그 카드로('더 보기'로 다시 그릴 때는 제자리)
      const fz = app.querySelector('[data-focus]');
      if (parts[0] === 's' && params.has('at') && !(reloaded && (posGet()[parts[1]] || [])[0])) goBlock(parseInt(params.get('at'), 10) || 0);   // 본문 속 '[표 …]' 링크로 왔으면 그 표로
      else if (parts[0] === 's' && reloaded && !params.get('q') && (posGet()[parts[1]] || [])[0]) goBlock(posGet()[parts[1]][0]);   // 새로 고침(폰이 뒤에 둔 탭을 다시 받은 때 포함): 읽던 자리로
      else if (fz) { fz.scrollIntoView({ block: 'start' }); window.scrollBy(0, -8); fz.classList.add('flash'); }
    }
    reloaded = false;
    // '#/3d/절/그림'으로 왔으면 그 그림을 연다(뒤로 돌아온 때는 모아 보기만)
    if (parts[0] === '3d' && parts[2] && typeof hash !== 'string' && !back) {
      const key = `${parts[1]}/${parts[2]}`;
      go3d(key, null, app.querySelector(`.m3card[data-key="${key}"]`));
    }
    if (parts[0] === 'saved') offlineBox();
    if (parts[0] === 'calc') calcSetup();
    const askMain = typeof hash !== 'string' && app.querySelector('main[data-ask]');
    if (askMain) startAsk(askMain);
  }

  /* 화면보다 넓은 표: '옆으로 밀어 보기' 안내를 단다 (폰에서 표 오른쪽이 잘린 줄 모르고 지나치지 않게) */
  function markWide() {
    app.querySelectorAll('.content .tblwrap').forEach((w) => {
      w.parentElement.classList.toggle('wide-tbl', w.scrollWidth > w.clientWidth + 2);
    });
    app.querySelectorAll('.tv-wrap').forEach((w) => {   // 표 보기 화면
      w.classList.toggle('wide-tbl', w.scrollWidth > w.clientWidth + 2);
      // 머리가 두세 줄인 표: 줄마다 위 줄 높이만큼 내려 고정해야 겹치지 않는다
      let top = 0;
      w.querySelectorAll('tr').forEach((tr) => { const th = tr.querySelectorAll('th'); if (!th.length) return; th.forEach((c) => { c.style.top = `${top}px`; }); top += tr.getBoundingClientRect().height; });
    });
  }
  let wideTimer = 0;
  window.addEventListener('resize', () => { clearTimeout(wideTimer); wideTimer = setTimeout(markWide, 150); });

  /* ---------------- 본문 안 검색어 이동 ---------------- */
  let hitIdx = 0;
  // 보이는 강조만 센다 — 폰에서는 같은 표가 카드와 표로 두 번 그려지고 하나는 숨어 있다
  const visMarks = () => [...app.querySelectorAll('.content mark')].filter((m) => m.getClientRects().length);
  function setupHits() {
    const marks = visMarks();
    const tot = app.querySelector('[data-hittotal]');
    if (!tot) return;
    tot.textContent = marks.length;
    hitIdx = 0;
    if (!marks.length) {   // '0 / 0'과 누를 수 없는 화살표 대신 한 줄 안내
      const nav = tot.closest('.hitnav');
      nav.classList.add('none');
      nav.firstElementChild.textContent = `‘${nav.dataset.q}’ — 이 절 본문에는 없습니다`;
      nav.querySelectorAll('button').forEach((b) => b.remove());
    }
    if (marks.length) { hitIdx = bestHit(marks); moveHit(0); document.documentElement.classList.add('has-hitbar'); }
  }
  /** 검색에서 들어올 때 처음 보여 줄 곳: 맨 앞 일치가 아니라, 찾은 말이 가장 여러 가지 모인 문단·표(같으면 제목·소제목 먼저) */
  function bestHit(marks) {
    const by = new Map();
    marks.forEach((m, i) => {
      const b = m.closest('[data-bi]:not([data-act])') || m;
      const g = by.get(b) || by.set(b, { i, words: new Set(), head: 0 }).get(b);
      g.words.add(S.norm(m.textContent));
      if (m.closest('figcaption')) g.head = 0.9; else if (b.matches('p.sub')) g.head = Math.max(g.head, 0.8); else if (b.matches('p.sub2')) g.head = Math.max(g.head, 0.6);
    });
    let best = 0, top = -1;
    by.forEach((g) => { const sc = g.words.size + g.head; if (sc > top + 1e-9) { top = sc; best = g.i; } });
    return best;
  }
  let hitAt = 0;
  function moveHit(delta) {
    const marks = visMarks();
    if (!marks.length) return;
    marks.forEach((m) => m.classList.remove('cur'));
    const r = marks[hitIdx] && marks[hitIdx].getBoundingClientRect();
    // 찾은 말을 떠나 다른 데를 읽고 있었으면(차례로 옮겼거나 스크롤) 지금 화면에서 다음·이전 것으로 — 옛 자리로 되돌아가지 않게
    if (delta && r && performance.now() - hitAt > 900 && (r.bottom < 0 || r.top > window.innerHeight)) {
      const mid = window.innerHeight * 0.4, tops = marks.map((m) => m.getBoundingClientRect().top);
      const nx = delta > 0 ? tops.findIndex((t) => t > mid) : tops.reduce((a, t, i) => (t < mid ? i : a), -1);
      hitIdx = nx >= 0 ? nx : delta > 0 ? 0 : marks.length - 1;
    } else hitIdx = (hitIdx + delta + marks.length) % marks.length;
    hitAt = performance.now();
    marks[hitIdx].classList.add('cur');
    marks[hitIdx].scrollIntoView({ block: 'center', behavior: delta ? 'smooth' : 'auto' });
    const pos = app.querySelector('[data-hitpos]');
    if (pos) pos.textContent = hitIdx + 1;
  }

  /* ---------------- 자동완성 ---------------- */
  // 자판이 올라올 때 맞출 목록들 — 화면마다 새로 채운다(그릴 때마다 visualViewport에 귀를 다는 누수 방지)
  const acFits = [];
  if (window.visualViewport) visualViewport.addEventListener('resize', () => acFits.forEach((f) => f()));
  function attachAutocomplete(form) {
    const input = form.querySelector('input[name="q"]');
    const box = form.querySelector('.ac');
    let sel = -1;
    const opts = () => [...box.querySelectorAll('.opt')];
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); sel = -1; };
    function show(parts) {
      box.innerHTML = parts.join('');
      opts().forEach((o, i) => { o.id = `${box.id}-o${i}`; });   // 화면 읽기 프로그램이 ↑↓로 고른 항목을 읽도록
      box.hidden = false; input.setAttribute('aria-expanded', 'true'); input.removeAttribute('aria-activedescendant'); sel = -1;
      fit();
    }
    function update() {
      const q = input.value.trim();
      const big = wide(700);
      if (!q) {   // 빈 칸을 누르면: 최근 검색 · 저장한 것 (이 기기에만 남는 기록)
        const rq = rqGet().slice(0, big ? 6 : 4);
        const sx = savedX(), sv = savedAll().slice(0, big ? 3 : 2).map((k) => savedItem(k, sx[k]));
        if (!rq.length && !sv.length) return close();
        const parts = [];
        if (rq.length) {
          parts.push('<span class="grp" role="presentation">최근 검색</span>');
          rq.forEach((x) => parts.push(`<div class="optrow" role="none"><a class="opt" role="option" href="#/search?q=${q2(x)}">${I.clock}<span>${esc(x)}</span></a><button type="button" class="rq-del" data-rq="${esc(x)}" tabindex="-1" aria-hidden="true" title="최근 검색에서 지우기">${I.x}</button></div>`));
        }
        if (sv.length) {
          parts.push(`<span class="grp${rq.length ? ' sep' : ''}" role="presentation">저장한 것</span>`);
          sv.forEach((it) => parts.push(`<a class="opt" role="option" href="${esc(it.href)}">${it.html.replace('<span class="t">', '<span>')}<span class="where">${esc(it.sub.split(' ')[0].replace(/·$/, ''))}</span></a>`));
        }
        return show(parts);
      }
      const nq = S.norm(q);
      const parts = [];
      // 용어: 이름이 같거나 그 말로 시작하는 것 먼저 — 정의 첫머리를 바로 보여 준다(검색 버튼을 누르기 전에 답)
      if (nq.length >= 2) {
        const pre = GL.filter((g) => S.norm(g.t).startsWith(nq));
        const inc = GL.filter((g) => !S.norm(g.t).startsWith(nq) && S.norm(g.t).includes(nq));
        const th = [...pre.sort((a, b) => a.t.length - b.t.length), ...inc].slice(0, big ? 2 : 1);
        if (th.length) {
          parts.push('<span class="grp" role="presentation">용어</span>');
          th.forEach((g) => { const d = (g.defs[0] && g.defs[0].d) || ''; parts.push(`<a class="opt tm" role="option" href="#/terms?t=${termSlug(g.t)}">${I.book}<span class="tt"><strong>${S.highlight(g.t, [q])}</strong><span class="dsc">${esc(d.length > 64 ? d.slice(0, 62) + '…' : d)}</span></span></a>`); });
        }
      }
      const { sections, synonym } = idx.suggest(q, big ? 5 : 3);   // 폰: 자판이 화면 절반을 덮으므로 적게
      if (sections.length) {
        parts.push('<span class="grp" role="presentation">절 바로가기</span>');
        sections.forEach((s) => parts.push(`<a class="opt" role="option" href="#/s/${s.id}">${numTag(s.num)}<span>${S.highlight(s.title, [q])}</span><span class="where">제${s.vol}편${s.page ? ' · p.' + s.page : ''}</span></a>`));
      }
      // 시설: 시설 자료를 받아 둔 뒤에만(시설 종류 말을 치면 그때 받는다)
      if (FAC_WORD.test(q) && !window.KRC_FAC) loadFac().then(() => { if (document.activeElement === input && input.value.trim() === q) update(); }, () => {});
      // 시설 이름 앞부분만 맞는 것('양정'·'용수')이 늘 끼지 않게: 시설 말을 쳤거나, 이름이 똑같거나, 용어·절 후보가 없을 때만
      const ff0 = q.length >= 2 ? facFind(q) : null;
      const ff = ff0 && (FAC_WORD.test(q) || ff0.hits.some((h) => h.exact) || !parts.length) ? ff0 : null;
      if (ff) {
        parts.push(`<span class="grp${parts.length ? ' sep' : ''}" role="presentation">시설</span>`);
        ff.hits.slice(0, big ? 3 : 2).forEach((h) => parts.push(`<a class="opt" role="option" href="#/fac?${new URLSearchParams({ t: h.t.key, q: h.r[1], id: h.r[0] })}">${I.dam}<span><strong>${esc(h.r[1])}</strong> ${esc(facKind(h))}</span><span class="where">${esc([h.r[3], h.r[4]].join(' '))}</span></a>`));
      }
      // 표: 제목에 그 말이 든 표가 있으면 바로 — 기준값을 찾는 사람은 대개 표를 찾는다
      if (nq.length >= 2 && !/^[\d.\-]+$/.test(nq)) {
        const tl = tablesMatching(q).list;
        if (tl.length) {
          parts.push(`<span class="grp${parts.length ? ' sep' : ''}" role="presentation">표</span>`);
          tl.slice(0, big ? 2 : 1).forEach((t) => parts.push(`<a class="opt" role="option" href="#/t/${t.s.id}/${t.bi}">${I.table.replace(/22/g, '18')}<span>${S.highlight(t.caption.replace(/\s+/g, ' '), [q])}</span><span class="where">제${t.s.vol}편</span></a>`));
          if (tl.length > (big ? 2 : 1)) parts.push(`<a class="opt" role="option" href="#/tables?q=${q2(q)}">${I.table.replace(/22/g, '18')}<span>표 ${tl.length}개 모두 보기</span></a>`);
        }
      }
      parts.push(`<span class="grp${parts.length ? ' sep' : ''}" role="presentation">검색어</span>`);
      parts.push(`<a class="opt" role="option" href="#/search?q=${q2(synonym ? synonym.word : q)}">${I.search}<span>${esc(synonym ? synonym.word : q)}</span>${synonym ? `<span class="tag calc" style="margin-left:auto">동의어 ‘${esc(synonym.others.join('’, ‘'))}’도 함께 검색</span>` : ''}</a>`);
      if (FEATURES.ask && q.length >= 4) {
        parts.push('<span class="grp sep" role="presentation">질문으로 찾기</span>');
        parts.push(`<a class="opt" role="option" href="#/ask?q=${q2(q)}">${I.ask}<span>‘${esc(q)}’ 질문하기</span></a>`);
      }
      parts.push(`<div class="hint" role="presentation">${/\d/.test(q) ? '<span>절 번호로 바로 갑니다 (예: 4.5.6, 제1편 4.2.1)</span>' : '<span></span>'}` + '<span class="kbd">↑↓ 이동 · Enter 선택 · Esc 닫기</span></div>');
      show(parts);
    }
    // 목록을 누르는 동안 검색칸 초점을 지킨다(최근 검색 지우기 단추가 목록을 닫지 않게)
    box.addEventListener('mousedown', (e) => { if (e.target.closest('.rq-del')) e.preventDefault(); });
    // 목록에서 검색어(최근 검색 포함)를 고르면 최근 검색에 남긴다
    box.addEventListener('click', (e) => { const a = e.target.closest('a.opt'); const m = a && (a.getAttribute('href') || '').match(/^#\/search\?q=([^&]*)/); if (m) rqAdd(decodeURIComponent(m[1])); });
    box.addEventListener('click', (e) => {
      const d = e.target.closest('.rq-del');
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      rqDel(d.dataset.rq);
      input.focus();
      update();
    });
    // 폰 자판이 올라오면 보이는 높이(visualViewport)가 줄어든다 → 목록이 자판 밑으로 숨지 않게 그 안에서 스크롤
    function fit() {
      if (box.hidden) return;
      const vh = window.visualViewport ? visualViewport.height + visualViewport.offsetTop : innerHeight;
      const top = box.getBoundingClientRect().top;
      // 자판이 없을 때는 폰 하단 메뉴가 떠 있다 → 목록 끝 줄이 그 밑에 깔리지 않게 메뉴 위까지만
      const bn = document.querySelector('.bottomnav'), bt = bn && bn.offsetHeight && !document.documentElement.classList.contains('nav-hidden') ? bn.getBoundingClientRect().top : Infinity;
      box.style.maxHeight = Math.max(160, Math.min(vh, bt) - top - 8) + 'px';
    }
    acFits.push(fit);
    input.addEventListener('input', update);
    input.addEventListener('focus', () => update());
    input.addEventListener('blur', () => setTimeout(close, 150));
    input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;   // 한글 조합 중의 ↑↓·Enter는 글자 입력용
      if (box.hidden) { if (e.key === 'ArrowDown') { e.preventDefault(); update(); } return; }   // Esc로 닫은 뒤 ↓로 다시 연다
      const list = opts();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + list.length + 1) % (list.length + 1) - 0;
        if (sel === list.length) sel = -1;
        list.forEach((o, i) => o.setAttribute('aria-selected', String(i === sel)));
        if (list[sel]) input.setAttribute('aria-activedescendant', list[sel].id); else input.removeAttribute('aria-activedescendant');
        if (list[sel]) list[sel].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Delete' && sel >= 0 && list[sel] && list[sel].closest('.optrow')) {   // 고른 최근 검색을 Delete 키로 지운다
        e.preventDefault();
        const d = list[sel].closest('.optrow').querySelector('.rq-del');
        if (d) {   // 지운 뒤에도 같은 자리(또는 마지막) 항목을 고른 채로 — 다시 ↓를 누르지 않게
          const keep = sel;
          rqDel(d.dataset.rq); update();
          const nl = opts();
          if (!box.hidden && nl.length) { sel = Math.min(keep, nl.length - 1); nl.forEach((o, i) => o.setAttribute('aria-selected', String(i === sel))); input.setAttribute('aria-activedescendant', nl[sel].id); }
        }
      } else if (e.key === 'Enter' && sel >= 0 && list[sel]) {
        e.preventDefault();
        const href = list[sel].getAttribute('href');   // close()가 sel을 -1로 되돌리므로 먼저 읽는다
        const mq = href.match(/^#\/search\?q=([^&]*)/); if (mq) rqAdd(decodeURIComponent(mq[1]));
        close(); location.hash = href;
      } else if (e.key === 'Escape') {
        // 목록만 닫는다: 브라우저가 검색칸 글자를 지우거나, 옆의 원문 창까지 닫히지 않게
        e.preventDefault(); e.stopPropagation(); close();
      }
    });
  }

  // 찾기 칸을 닫고 초점은 보이는 ⋯ 단추로(폰은 머리줄, 넓은 화면은 본문 도구)
  function closeFindbar() {
    const b = app.querySelector('.findbar');
    if (b) b.remove();
    document.documentElement.classList.remove('has-findbar');
    const t = [...app.querySelectorAll('.rhead [data-act="rmenu"], .tmore [data-act="rmenu"]')].find((x) => x.offsetParent !== null);
    if (t) t.focus();
  }
  /* ---------------- 이벤트 ---------------- */
  // 폰: 아래로 내리면 하단 탭을 숨겨 읽을 자리를 넓히고, 위로 조금만 올리거나 맨 위·맨 끝에 닿으면 다시 보인다
  (() => {
    const root = document.documentElement;
    let lastY = window.scrollY, ticking = false;
    const set = (hide) => { if (root.classList.contains('nav-hidden') !== hide) root.classList.toggle('nav-hidden', hide); };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (wide(700) || root.classList.contains('sheet-open') || performance.now() < navHoldUntil) { set(false); lastY = window.scrollY; return; }
        const y = window.scrollY, dy = y - lastY;
        const atEnd = y + window.innerHeight >= root.scrollHeight - 8;
        if (y < 64 || atEnd) set(false);
        else if (dy > 10) set(true);   // 손가락 떨림(몇 px)에는 반응하지 않게
        else if (dy < -10) set(false);
        if (Math.abs(dy) > 10 || y < 64) lastY = y;
      });
    }, { passive: true });
    // 키보드로 하단 탭에 들어오면 늘 보이게
    document.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.bottomnav')) set(false); });
  })();
  app.addEventListener('submit', (e) => {
    const tf = e.target.closest('form[data-form="terms"], form[data-form="fac"]');
    if (tf) {   // 용어 찾기·시설 찾기: 칸의 값으로 주소를 바꾼다
      e.preventDefault();
      const p = new URLSearchParams();
      [...new FormData(tf).entries()].forEach(([k, val]) => { if (String(val).trim()) p.set(k, String(val).trim()); });
      const tw = tf.dataset.form === 'fac' && facTypeWord(p.get('q') || '');   // '예산 양수장'이라고 치면 양배수장에서 찾는다
      if (tw) { p.set('t', facTypeKey(tw)); if (/^(양수장|배수장)$/.test(tw)) p.set('sub', tw.slice(0, 2)); else p.delete('sub'); }
      location.hash = `#/${tf.dataset.form}?${p}`;
      return;
    }
    const fb = e.target.closest('form[data-form="findin"]');
    if (fb) {   // 같은 절을 그 말로 다시 그린다(주소에 q — 앞뒤 이동·끄기는 기존 막대로). 기록은 바꾸기만(뒤로가 길어지지 않게)
      e.preventDefault();
      const v = fb.q.value.trim();
      if (!v) { fb.q.focus(); return; }
      // 기록 항목은 그대로 두고 주소만 바꾼 뒤 다시 그린다(location.replace는 history.state를 지워 '뒤로' 깊이가 틀어진다)
      try { history.replaceState(history.state, '', `#/s/${fb.dataset.id}?q=${q2(v)}`); } catch (err) { /* 무시 */ }
      render(location.hash);
      // 다시 그리면 찾기 칸이 사라지므로 초점은 '다음 일치' 단추로(없으면 제목으로)
      const nx = app.querySelector('.hitnav [data-act="hit-next"]') || app.querySelector('h1');
      if (nx) { if (nx.tagName === 'H1') nx.setAttribute('tabindex', '-1'); nx.focus({ preventScroll: true }); }
      return;
    }
    const form = e.target.closest('form[data-form="search"]');
    if (!form) return;
    e.preventDefault();
    const q = form.q.value.trim();
    const scope = form.scope.value;
    if (!q) { form.q.focus(); return; }
    rqAdd(q);   // 최근 검색은 사용자가 직접 찾은 것만(공유 링크로 열린 검색은 남기지 않는다)
    const num = idx.byNumber(q);
    if (num.length === 1) { location.hash = `#/s/${num[0].id}`; return; }
    if (scope === 'table') location.hash = `#/tables?q=${q2(q)}`;
    else location.hash = `#/search?q=${q2(q)}&scope=${scope}`;
  });
  app.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-vol]')) {
      const { params } = parseHash();
      const boxes = [...app.querySelectorAll('[data-vol]')];
      const on = boxes.filter((b) => b.checked && !b.disabled).map((b) => b.dataset.vol);   // 결과 0인 편(흐린 칸)은 세지 않는다
      params.set('v', on.length === boxes.filter((b) => !b.disabled).length ? '' : on.join(','));
      params.delete('page');
      location.hash = `#/search?${params}`;
    } else if (t.matches('[data-act="fac-sido"], [data-act="fac-sgg"]')) {
      const f = t.form;
      if (t.matches('[data-act="fac-sido"]')) f.sgg.value = '';
      focusAfter = `[data-act="${t.dataset.act}"]`;
      f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    } else if (t.matches('[data-act="vol"]')) {
      const href = `#/s/${t.value}-ch1`;
      if (t.closest('.sheet')) {   // 차례 시트 안에서 고르면: 시트 기록을 거둔 뒤 이동(죽은 '뒤로' 기록이 남지 않게)
        closeSheet(true);
        if (layers[layers.length - 1] === 'sheet') { afterPop = () => { location.hash = href; }; dropLayer('sheet'); } else location.hash = href;
        return;
      }
      focusAfter = '#volsel';   // 키보드 ↑↓로 편을 넘길 때 초점이 제목으로 튀지 않게
      location.hash = href;
    }
  });
  // 펴고 접은 상태를 주소에 적어 둔다(업무 흐름 st=, 시설정보 id=) — 뒤로 돌아오면 그대로 펼쳐져 위치가 맞다
  app.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.matches && d.matches('.figtext')) { markWide(); return; }   // 접혀 있던 표는 펼 때 폭을 잰다
    const { parts, params } = parseHash();
    let changed = false;
    if (parts[0] === 'toc' && d.matches && d.matches('.tocvol')) {   // 펼친 편을 주소에 — 장을 보고 뒤로 오면 그대로 펼쳐져 있게
      params.set('v', [...app.querySelectorAll('.tocvol')].map((x, i) => (x.open ? i + 1 : 0)).filter(Boolean).join(',') || '0');
      changed = true;
    } else if (parts[0] === 'flow' && d.closest && d.closest('.stepper')) {
      params.set('st', [...app.querySelectorAll('.stepper > li')].map((li, i) => (li.querySelector('details').open ? i + 1 : 0)).filter(Boolean).join(','));
      changed = true;
    } else if (parts[0] === 'fac' && d.closest && d.closest('.faclist')) {
      const code = d.querySelector('.fbody .muted:last-child')?.textContent.match(/표준코드 (\S+)/);
      if (d.open && code) params.set('id', code[1]);
      else if (!d.open && code && params.get('id') === code[1]) {   // 닫은 카드가 주소의 그 카드일 때만 — 다른 카드가 열려 있으면 그것으로
        const other = [...app.querySelectorAll('.faclist details[open] .fbody .muted:last-child')].map((x) => (x.textContent.match(/표준코드 (\S+)/) || [])[1]).filter(Boolean)[0];
        if (other) params.set('id', other); else params.delete('id');
      }
      changed = true;
    }
    if (changed) { try { history.replaceState(history.state, '', `#/${parts.join('/')}?${params}`); } catch (err) { /* 무시 */ } }
  }, true);
  // ⋯ 메뉴: 초점이 메뉴 밖으로 나가면 닫는다(Tab으로 빠져나갈 때)
  app.addEventListener('focusout', (e) => {
    const w = e.target.closest && e.target.closest('.rmenu-wrap');
    // relatedTarget이 없으면(사파리는 누른 단추에 초점을 주지 않는다) 닫지 않는다 — 바깥 누르기·Esc로 닫힘
    if (w && e.relatedTarget && !w.contains(e.relatedTarget)) { const m = w.querySelector('.rmenu'); if (m && !m.hidden) closeMenu(); }
  });
  app.addEventListener('input', (e) => {
    if (!e.target.matches('[data-act="tfilter"]')) return;
    const n = S.norm(e.target.value);
    // 제목줄은 첫 줄 칸의 rowspan만큼(두 줄짜리 제목도 남긴다). 합친 칸(rowspan)이 있는 표는
    // 맞는 줄의 합친 칸이 시작하는 줄(앵커)도 보이고, 합친 칸 글에 맞으면 그 칸이 덮는 줄을 모두 보인다 — 칸이 옆으로 밀려 엉뚱한 열 밑에 서지 않게
    const trs = [...app.querySelectorAll('#tv tr')];
    const hr = trs.length > 1 ? Math.max(1, ...[...trs[0].cells].map((c) => c.rowSpan || 1)) : 0;
    const match = trs.map((tr, i) => i >= hr && (!n || S.norm(tr.textContent).includes(n)));
    const show = match.slice();
    if (n) trs.forEach((tr, i) => {
      if (i < hr) return;
      [...tr.cells].forEach((c) => { if (c.rowSpan > 1 && S.norm(c.textContent).includes(n)) for (let k = i; k < Math.min(trs.length, i + c.rowSpan); k++) show[k] = true; });
    });
    // 아래 줄부터 올라가며 — 앵커로 보이게 된 줄의 앵커도 이어서 보이게(엇갈린 합친 칸)
    if (n) for (let i = trs.length - 1; i >= hr; i--) { if (!match[i] && !show[i]) continue; for (let j = i - 1; j >= hr; j--) if ([...trs[j].cells].some((c) => c.rowSpan > i - j)) show[j] = true; }
    trs.forEach((tr, i) => { tr.classList.toggle('hide', i >= hr && !show[i]); });
    // 카드는 값만 비교(열 제목까지 보면 '평상시'처럼 제목 낱말로 찾을 때 모든 카드가 남는다)
    app.querySelectorAll('.tv-card .tcards > li').forEach((li) => { const vt = [...li.querySelectorAll('dd, .tc-h strong')].map((x) => x.textContent).join(' '); li.classList.toggle('hide', !!n && !S.norm(vt).includes(n)); });
    // 맞는 줄 수를 알려 준다(없으면 빈 표만 남아 고장처럼 보이던 것)
    const cnt = app.querySelector('.tv-count');
    if (cnt) { const m = match.filter(Boolean).length; cnt.textContent = !n ? '' : m ? `‘${e.target.value.trim()}’ 있는 줄 ${m}개` : `‘${e.target.value.trim()}’ 있는 줄이 없습니다`; }
  });
  app.addEventListener('click', (e) => {
    const openMenu = app.querySelector('.rmenu:not([hidden])');
    if (openMenu && !e.target.closest('.rmenu-wrap')) closeMenu();
    // 본문 속 '[표 …]' 링크를 같은 주소에서 다시 누르면 주소가 바뀌지 않아 아무 일도 없다 → 그 자리로 직접 간다
    const xr = e.target.closest('a.xref');
    if (xr && xr.getAttribute('href') === location.hash) {
      const at = new URLSearchParams(xr.getAttribute('href').split('?')[1] || '').get('at');
      if (at != null) { e.preventDefault(); goBlock(parseInt(at, 10) || 0); }
      return;
    }
    const m3 = e.target.closest('.model3d a[href^="#/"]');
    if (m3 && !(e.ctrlKey || e.metaKey || e.shiftKey)) {   // 3D 설명의 절 링크: 겹창 기록을 거둔 뒤 이동(시트의 목차 링크와 같다)
      e.preventDefault();
      const href = m3.getAttribute('href');
      closeDetail(true);
      if (layers[layers.length - 1] === 'detail') { afterPop = () => { location.hash = href; }; dropLayer('detail'); } else location.hash = href;
      return;
    }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (el.closest('.rmenu') && act !== 'rmenu') closeMenu(true);   // 고른 뒤 초점은 ⋯ 단추로
    if (act === 'outline') { openSheet('in'); return; }
    if (act === 'sheet-close') { closeSheet(); dropLayer('sheet'); return; }
    if (act === 'sheet-tab') {
      const key = el.dataset.tab, sh = sheetEl();
      sh.querySelectorAll('[data-act="sheet-tab"]').forEach((t) => t.setAttribute('aria-pressed', String(t === el)));
      sh.querySelectorAll('.sheet-body').forEach((pn) => { pn.hidden = pn.id !== `sp-${key}`; });
      focusSheet(key);
      return;
    }
    if (act === 'sheet-go') {
      e.preventDefault();
      const bi = +el.dataset.bi;
      closeSheet(true);
      if (layers[layers.length - 1] === 'sheet') { afterPop = () => goBlock(bi); dropLayer('sheet'); } else goBlock(bi);
      return;
    }
    if (el.closest('.sheet') && el.matches('a[href^="#/"]')) {   // 시트의 목차 링크: 시트 기록을 거둔 뒤 이동(뒤로 두 번 눌러야 하는 일 없게)
      e.preventDefault();
      const href = el.getAttribute('href');
      closeSheet(true);
      if (layers[layers.length - 1] === 'sheet') { afterPop = () => { location.hash = href; }; dropLayer('sheet'); } else location.hash = href;
      return;
    }
    if (act === 'rmenu') {
      const m = el.parentElement.querySelector('.rmenu');
      const open = m.hidden;
      m.hidden = !open; el.setAttribute('aria-expanded', String(open));
      if (open) m.querySelector('button, a').focus();
      return;
    }
    if (act === 'back') {
      if (history.state && history.state.depth > 0) history.back(); else location.hash = '#/';
      return;
    }
    if (act === 'find-in') {   // 이 절 안에서 찾기: 아래에 찾기 칸 → 찾은 말 강조·이동 막대(검색에서 들어올 때와 같은 것)
      const id = parseHash().parts[1];
      let bar = app.querySelector('.findbar');
      if (!bar) {
        bar = document.createElement('form');
        bar.className = 'findbar'; bar.dataset.form = 'findin'; bar.dataset.id = id;
        bar.setAttribute('role', 'search'); bar.setAttribute('aria-label', '이 절에서 찾기');
        bar.innerHTML = `<label class="sr" for="findin-q">이 절에서 찾을 말</label><input id="findin-q" name="q" type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="이 절에서 찾을 말"><button type="submit" class="btn primary">찾기</button><button type="button" class="icon-btn" data-act="findbar-close" aria-label="찾기 닫기">${I.x}</button>`;
        app.appendChild(bar);
      }
      bar.querySelector('input').focus();
      document.documentElement.classList.add('has-findbar');
      return;
    }
    if (act === 'findbar-close') { closeFindbar(); return; }
    if (act === 'linkcopy') { copyText(shareUrl(), '링크를 복사했습니다'); return; }
    if (act === 'fac-retry') { facLoading = null; facFailAt = 0; render(location.hash); const b = app.querySelector('.facload'); if (b) { b.setAttribute('tabindex', '-1'); b.focus(); } return; }
    if (act === 'fac-more') {   // 펴 둔 카드(주소의 id)를 그대로 두고 다음 50곳
      e.preventDefault();
      const { params } = parseHash();
      params.set('page', (parseInt(params.get('page'), 10) || 1) + 1);
      location.hash = `#/fac?${params}`;
      return;
    }
    if (act === 'hit-off') {   // 찾은 말 강조와 이동 막대를 걷는다(주소에서도 검색어를 뺀다)
      app.querySelectorAll('.content mark').forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
      const nav = app.querySelector('.hitnav'); if (nav) nav.remove();
      document.documentElement.classList.remove('has-hitbar');
      try { history.replaceState(history.state, '', `#/s/${parseHash().parts[1]}`); } catch (err) { /* 무시 */ }
      return;
    }
    if (act === 'tview') {
      const next = tview() === 'card' ? 'grid' : 'card';
      store.set('krc.tview', next);
      app.querySelectorAll('.cardable').forEach((f) => f.classList.toggle('as-grid', next === 'grid'));
      app.querySelectorAll('[data-act="tview"]').forEach((b) => { b.textContent = next === 'card' ? '표로 보기' : '카드로 보기'; });
      markWide();
      const tot = app.querySelector('[data-hittotal]');   // 찾은 말 수는 보이는 쪽(카드/표) 기준으로 다시
      if (tot) { const n = visMarks().length; tot.textContent = n; hitIdx = Math.min(hitIdx, Math.max(0, n - 1)); }
      return;
    }
    if (act === 'pdf-toggle' || act === 'pdf-at' || act.startsWith('pp-')) {
      const id = parseHash().parts[1];
      const ps = idx.byId.get(id);
      if (act === 'pdf-toggle') {
        if (paneEl()) { holdPlace(null, () => closePane()); dropLayer('pane'); if (wide(1100)) store.set('krc.pdfpane', '0'); }
        else { holdPlace(null, () => openPane(ps, +el.dataset.page || ps.pdf)); if (wide(1100)) store.set('krc.pdfpane', '1'); }
      } else if (act === 'pdf-at') {
        const pg = +el.dataset.page;
        pane.manualUntil = Date.now() + 4000;   // 그림·표로 간 쪽에 머물게
        if (!paneEl()) { holdPlace(el, () => openPane(ps, pg)); if (wide(1100)) store.set('krc.pdfpane', '1'); }
        else paneScrollTo(paneEnsure(pg));
      } else if (act === 'pp-close') {
        holdPlace(null, () => closePane());
        dropLayer('pane');
        if (wide(1100)) store.set('krc.pdfpane', '0');
      } else if (act === 'pp-prev' || act === 'pp-next') {
        pane.manualUntil = Date.now() + 4000;
        paneScrollTo(paneEnsure(pane.cur + (act === 'pp-next' ? 1 : -1)));
      } else if (act === 'pp-detail') {
        if (wide(1100)) openDetail(+el.dataset.page || pane.cur, el);
        else if (el.classList.contains('pp-zoomable')) {   // 폰·태블릿: 쪽을 누르면 원본 크기로, 누른 자리부터
          const r = el.getBoundingClientRect();
          const at = e.clientX || e.clientY ? [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] : [0.5, 0.15];
          openDetail(+el.dataset.page, el, 1, at);
        }
      }
      return;
    }
    if (act === 'recent-clear') {
      store.set('krc.recent', '');
      if (parseHash().parts[0] === 'saved') { render('#/saved'); const h = app.querySelector('h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }
      else { const sec = app.querySelector('.recent'); if (sec) sec.remove(); }
      toast('최근 본 절을 지웠습니다');
      return;
    }
    if (act === 'save') {
      const key = el.dataset.id, d = el.dataset;
      const on = savedToggle(key, d.t ? Object.assign({ t: d.t }, d.s ? { s: d.s } : {}, d.k ? { k: d.k } : {}) : null);
      if (on === null) return;
      app.querySelectorAll('[data-act="save"]').forEach((b) => {
        if (b.dataset.id !== key) return;
        b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
        b.innerHTML = b.classList.contains('btn') ? `${on ? I.starOn : I.star}<span>${on ? '저장됨' : '저장'}</span>` : `${I.star}${on ? '저장에서 빼기' : '이 절 저장'}`;
      });
      // 메모 칸: 저장하면 바로 적을 수 있게 단추 줄 아래에 (본문 속 표는 자리가 좁아 저장 목록·표 화면에서)
      const old = [...app.querySelectorAll('main .memo')].find((m) => m.dataset.key === key);
      if (!on && old) old.remove();
      const bar = on && !old && (el.closest('.facts') || (parseHash().parts[0] === 't' ? app.querySelector('.tv-tools') : isSec(key) ? app.querySelector('.article .toolbar') : null));
      if (bar) bar.insertAdjacentHTML(bar.classList.contains('facts') ? 'beforebegin' : 'afterend', memoHtml(key, d.t || ''));
      toast(on ? (wide(700) ? '저장했습니다 — 위 메뉴의 ‘저장 목록’에서 다시 열 수 있습니다' : '저장했습니다 — 홈의 ‘저장 목록’에서 다시 열 수 있습니다') : '저장을 지웠습니다');
      return;
    }
    if (act === 'memo') { memoEdit(el.closest('.memo')); return; }
    if (act === 'memo-ok' || act === 'memo-no') { memoDone(el.closest('.memo'), act === 'memo-ok'); return; }
    if (act === 'calc-key') { calcKey(el.dataset.k); return; }
    if (act === 'calc-copy') { copyText(app.querySelector('.cres').dataset.copy, '결과를 복사했습니다'); return; }
    if (act === 'calc-again') { const i = document.getElementById('ce'); i.value = el.dataset.e; calcRun(); calcSave(); return; }
    if (act === 'calc-clear') { store.set('krc.calc', '[]'); app.querySelector('.clog').innerHTML = ''; document.getElementById('ce').focus(); return; }
    if (act === 'calc-mode' || act === 'calc-reset' || act === 'calc-unit') {
      calcSave();
      const p = act === 'calc-reset' ? new URLSearchParams({ c: calcParams().get('c') }) : calcParams();
      if (act === 'calc-mode') { const q = calcParams(); q.set('w', el.dataset.w); calcPut(q); } else if (act === 'calc-unit') { p.set('c', 'unit'); p.set('g', el.dataset.g); p.delete('u'); calcPut(p); } else { if (calcParams().get('w')) p.set('w', calcParams().get('w')); calcPut(p); }
      const y = window.scrollY, sel = act === 'calc-reset' ? '.cform input' : `[data-act="${act}"][aria-pressed="true"]`;
      render(location.hash);
      window.scrollTo(0, y);
      const f = app.querySelector(sel);
      if (f) f.focus({ preventScroll: true });
      return;
    }
    if (act === 'figs-all') { figsAll(el); return; }
    if (act === 'saved-copy') { copyText(savedText(), '저장 목록을 복사했습니다'); return; }
    if (act === 'unsave') {
      if (savedToggle(el.dataset.id) === null) return;
      const btns = [...app.querySelectorAll('[data-act="unsave"]')], at = btns.indexOf(el);
      const y = window.scrollY;
      render('#/saved');
      window.scrollTo(0, y);
      const left = app.querySelectorAll('[data-act="unsave"]');
      const f = left[Math.min(at, left.length - 1)] || app.querySelector('h1');
      if (f) { if (f.tagName === 'H1') f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
      toast('저장을 지웠습니다');
      return;
    }
    if (act === 'search-jump') {
      const inp = [...app.querySelectorAll('form[data-form="search"] input[name="q"]')].find((x) => x.offsetParent !== null);
      e.preventDefault();
      if (inp) { window.scrollTo(0, 0); inp.focus(); inp.select(); return; }
      focusAfter = '.hero input[name="q"]';
      location.hash = '#/';
      return;
    }
    if (act === 'fig-3d') {
      if (el.tagName === 'A') { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); }
      go3d(el.dataset.key, el.dataset.cap, el);
      return;
    }
    if (act === 'fig-zoom') {
      const r = el.getBoundingClientRect(), onImg = el.classList.contains('figimg') && (e.clientX || e.clientY);
      const im = onImg ? el.querySelector('img').getBoundingClientRect() : r;
      openFigure(el.dataset.key, el.dataset.cap, el, onImg && !wide(700) ? [(e.clientX - im.left) / im.width, (e.clientY - im.top) / im.height] : null);
      return;
    }
    if (act === 'm3-prev' || act === 'm3-next') { modelTurn(act === 'm3-next' ? 1 : -1); return; }
    if (act === 'm3-link') { copyText(m3Url(el.dataset.key), '이 3D 그림의 주소를 복사했습니다'); return; }
    if (act.startsWith('pz-')) {
      if (act === 'pz-close') { closeDetail(); dropLayer('detail'); }
      else if (act === 'pz-prev' || act === 'pz-next') detailGo(act === 'pz-next' ? 1 : -1);
      else if (detail.fig) { detail.z = Math.max(0, Math.min(2, detail.z + (act === 'pz-in' ? 1 : -1))); figSize(); }
      else if (act === 'pz-in' || act === 'pz-out') { detail.z = Math.max(0, Math.min(DETAIL_W.length - 1, detail.z + (act === 'pz-in' ? 1 : -1))); detailShow(); }
      return;
    }
    if (act === 'scale') {
      const next = String((+store.get('krc.scale', '0') + 1) % 3);
      store.set('krc.scale', next); document.documentElement.dataset.scale = next;
      toast(['글자 크기: 보통', '글자 크기: 크게', '글자 크기: 아주 크게'][+next]);
    } else if (act === 'ask') {
      e.preventDefault();
      const input = app.querySelector('.hero input[name="q"]');
      const q = input && input.value.trim();
      location.hash = q ? `#/ask?q=${q2(q)}` : '#/ask';
    } else if (act === 'cite') {
      const s = idx.byId.get(el.dataset.id);
      if (s) copyText(citation(s, el.dataset.extra, el.dataset.bi), '출처를 복사했습니다');
    } else if (act === 'link') {
      // 폰: 공유 창(카카오톡·문자·메일)으로 바로 — 현장에서 링크를 복사해 붙여 넣는 수고를 던다. 취소하면 아무것도 안 함
      if (canShare()) navigator.share({ title: document.title, url: shareUrl() }).catch((err) => { if (err && err.name !== 'AbortError') copyText(shareUrl(), '링크를 복사했습니다'); });
      else copyText(shareUrl(), '링크를 복사했습니다');
    } else if (act === 'print') {
      window.print();
    } else if (act === 'copy-table' || act === 'csv') {
      const s = idx.byId.get(el.dataset.id);
      const b = s && s.blocks[+el.dataset.bi];
      if (!b) return;
      const lines = tableToTSV(b);
      if (act === 'copy-table') copyText(lines.join('\n'), '표를 복사했습니다 — 엑셀에 붙여 넣으세요');
      else {
        const csv = '﻿' + lines.map((l) => l.split('\t').map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        a.download = `${(b.caption || '표').replace(/[\\/:*?"<>|]/g, '').slice(0, 60)}.csv`;
        document.body.appendChild(a); a.click(); a.remove();
        toast('CSV 파일을 내려받습니다');
      }
    } else if (act === 'hit-prev' || act === 'hit-next') {
      moveHit(act === 'hit-next' ? 1 : -1);
    } else if (act === 'biz') {
      if (el.getAttribute('aria-pressed') === 'true') return;   // 이미 고른 사업: 다시 그리지 않는다(펼친 단계 유지)
      focusAfter = `[data-act="biz"][data-b="${el.dataset.b}"]`;   // 다시 그린 뒤에도 고른 단추에 초점
      location.hash = `#/flow?b=${el.dataset.b}`;
    } else if (act === 'ev') {
      const card = app.querySelector(`#ev${el.dataset.n}`);
      if (card) { card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); }
    } else if (act === 'copy-answer') {
      const main = app.querySelector('main[data-ask]');
      const st = main && main._ask;
      if (!st) return;
      const refs = st.evidence.map((ev) => { const s = idx.byId.get(ev.id); return `[${ev.n}] ${s ? citation(s) : ev.path}`; }).join('\n');
      copyText(`질문: ${main.dataset.ask}\n\n${st.answer.trim()}\n\n근거\n${refs}\n\n※ 조사설계실무요령 원문을 근거로 만든 참고용 답변입니다.`, '답변과 출처를 복사했습니다');
    } else if (act === 'vote') {
      const main = app.querySelector('main[data-ask]');
      fetch('api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: main ? main.dataset.ask : '', vote: el.dataset.vote }) }).catch(() => {});
      toast(el.dataset.vote === 'up' ? '알려 주셔서 고맙습니다' : '신고를 접수했습니다. 답변 개선에 쓰겠습니다');
      el.disabled = true;
    }
  });
  // 창을 좁게 열었다가 넓히면 접힌 목차·필터가 그대로 접혀 있고 넓은 화면에서는 제목줄(summary)이 숨어 빈 상자가 된다 → 넓어지면 펼친다
  [['(min-width: 1101px)', '.toc details'], ['(min-width: 701px)', '.filters details']].forEach(([q, sel]) => {
    const mq = window.matchMedia(q);
    const sync = () => { if (mq.matches) document.querySelectorAll(sel).forEach((d) => { d.open = true; }); };
    if (mq.addEventListener) mq.addEventListener('change', sync); else mq.addListener(sync);
  });

  // '본문 바로가기'는 주소의 # 를 바꾸면 화면이 바뀌므로(해시 라우팅) 초점만 옮긴다
  document.addEventListener('click', (e) => {
    const skip = e.target.closest && e.target.closest('a.skip');
    if (!skip) return;
    e.preventDefault();
    const m = document.getElementById('main');
    if (m) { m.setAttribute('tabindex', '-1'); m.focus(); }
  });
  // ⋯ 메뉴 안에서 ↑↓로 항목 이동(Home·End는 처음·끝)
  app.addEventListener('keydown', (e) => {
    const m = e.target.closest && e.target.closest('.rmenu');
    if (!m || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const items = [...m.querySelectorAll('button, a[href]')].filter((x) => x.offsetParent !== null);
    const i = items.indexOf(document.activeElement);
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    if (items[j]) { e.preventDefault(); items[j].focus(); }
  });
  document.addEventListener('keydown', (e) => {
    // 겹쳐 뜬 창(크게 보기, 폰의 원문 창) 안에서만 Tab이 돈다 — 뒤의 가려진 화면으로 초점이 빠지지 않게
    const dlg = detailEl() || app.querySelector('.sheet') || (document.documentElement.classList.contains('pdf-modal') ? paneEl() : null);
    if (dlg && e.key === 'Tab') {
      const items = [...dlg.querySelectorAll('button:not([disabled]), a[href], select, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
      if (items.length) {
        const first = items[0], last = items[items.length - 1];
        if (!dlg.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    if (e.key === 'Escape' && sheetEl()) { e.preventDefault(); closeSheet(); dropLayer('sheet'); return; }
    if (e.key === 'Escape' && app.querySelector('.rmenu:not([hidden])')) { e.preventDefault(); closeMenu(true); return; }
    if (e.key === 'Escape' && e.target.closest && e.target.closest('.findbar')) { e.preventDefault(); closeFindbar(); return; }
    if (detailEl()) {
      if (e.key === 'Escape') { e.preventDefault(); closeDetail(); dropLayer('detail'); }
      else if (!detail.fig && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); detailGo(e.key === 'ArrowRight' ? 1 : -1); }
      return;
    }
    // 검색칸·편 고르기 등에서 누른 Esc는 원문 창을 닫지 않는다
    if (e.key === 'Escape' && paneEl() && !e.defaultPrevented && !(e.target.closest && e.target.closest('input, select, textarea'))) { holdPlace(null, () => closePane()); dropLayer('pane'); if (wide(1100)) store.set('krc.pdfpane', '0'); }
  });
  /* ---------------- 오프라인 (sw.js) ---------------- */
  const CACHE = 'krc-guide-';
  const off = { ready: false, reg: null, busy: false };
  const figKeys = Object.keys(FIGS);
  async function figCount() {   // 담아 둔 본문 그림 수
    const names = (await caches.keys()).filter((k) => k.startsWith(`${CACHE}fig-`));
    return names.length ? (await (await caches.open(names[0])).keys()).length : 0;
  }
  /** 저장 목록 화면 아래 '인터넷 없이 보기' 상자 */
  async function offlineBox() {
    const slot = app.querySelector('[data-slot="offline"]');
    if (!slot || !OFFLINE || !('serviceWorker' in navigator)) return;
    let n = 0;
    try { n = await figCount(); } catch (e) { return; }
    if (!slot.isConnected || off.busy) return;
    const all = figKeys.length, done = n >= all;
    slot.innerHTML = `<section class="offbox"><h2>인터넷 없이 보기</h2>
      <p>${off.ready ? '<strong>준비됨</strong> — 본문·표·검색·용어·시설정보·3D 그림·계산기는 인터넷이 끊겨도 열립니다.' : '이 기기에 담는 중입니다. 잠시 뒤부터 인터넷이 끊겨도 열립니다.'}</p>
      <p class="muted">본문 그림은 ${done ? `${all}개를 모두 담았습니다.` : `본 것만 담습니다(${all}개 가운데 ${n}개).`} 원문 쪽도 본 것만 담습니다.</p>
      ${off.ready && !done ? `<button type="button" class="btn" data-act="figs-all">본문 그림 모두 담기 (약 ${FIG_MB}MB)</button>` : ''}<p class="offp" role="status"></p></section>`;
  }
  const FIG_MB = 18;   // web/fig 전체 크기
  async function figsAll(btn) {
    if (off.busy) return;
    off.busy = true; btn.disabled = true;
    const queue = figKeys.slice(), all = queue.length;
    let ok = 0, bad = 0;
    const say = (t) => { const p = app.querySelector('.offp'); if (p) p.textContent = t; };
    await Promise.all(Array.from({ length: 6 }, async () => {
      while (queue.length && bad < 8) {
        try { const r = await fetch(figSrc(queue.shift())); if (!r.ok) throw new Error(r.status); await r.blob(); ok++; } catch (e) { bad++; }
        if (ok % 10 === 0) say(`담는 중… ${ok} / ${all}`);
      }
    }));
    off.busy = false;
    if (bad) { btn.disabled = false; say(''); toast('그림을 다 담지 못했습니다 — 인터넷 연결을 확인하고 다시 눌러 주세요'); } else toast('본문 그림을 모두 담았습니다');
    setTimeout(offlineBox, 300);
  }
  function offlineBar(html) {   // 화면 아래 알림 막대(새 내용)
    let bar = document.querySelector('.offbar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'offbar'; bar.setAttribute('role', 'status'); document.body.appendChild(bar); }
    bar.innerHTML = html;
  }
  function useNew(reg) {
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    reg.waiting.postMessage('use-new');
  }
  async function offlineSetup() {
    if (!OFFLINE || !('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    try {
      const had = !!sw.controller;
      // 지난번에 받아 둔 새 내용이 있으면 여는 김에 바꾼다(쓰는 중에는 저절로 바꾸지 않는다)
      const before = had && await sw.getRegistration();
      if (before && before.waiting) { useNew(before); return; }
      const reg = off.reg = await sw.register('sw.js');
      sw.ready.then(() => { off.ready = true; offlineBox(); });
      const watch = (w) => { if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller && reg.waiting) offlineBar(`<span>새 내용이 올라왔습니다.</span><button type="button" class="btn primary" data-off="new">새로 고침</button><button type="button" class="btn" data-off="later">나중에</button>`); }); };
      watch(reg.installing);
      reg.addEventListener('updatefound', () => watch(reg.installing));
    } catch (e) { /* 등록하지 못하면 예전처럼 인터넷으로만 */ }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-off]');
    if (!b) return;
    const bar = b.closest('.offbar');
    if (b.dataset.off === 'new' && off.reg && off.reg.waiting) useNew(off.reg);
    if (bar) bar.remove();
  });
  window.addEventListener('offline', () => toast(OFFLINE && off.ready ? '인터넷이 끊겼습니다 — 담아 둔 내용으로 계속 볼 수 있습니다' : '인터넷이 끊겼습니다'));
  // 받지 못한 그림(담아 두지 않은 그림·원문 쪽): 깨진 그림 대신 까닭을 알리고, 연결되면 다시 받는다
  document.addEventListener('error', (e) => {
    const im = e.target;
    if (!im || im.tagName !== 'IMG' || !/^(fig|pdf-img)\//.test(im.getAttribute('src') || '')) return;
    const box = im.closest('button, .pz-body, figure') || im.parentElement;
    if (box) { box.classList.add('noimg'); box.dataset.noimg = navigator.onLine === false ? '인터넷이 끊겨 이 그림을 받지 못했습니다' : '그림을 받지 못했습니다'; }
  }, true);
  document.addEventListener('load', (e) => { const im = e.target; if (im && im.tagName === 'IMG') { const b = im.closest('.noimg'); if (b) b.classList.remove('noimg'); } }, true);
  window.addEventListener('online', () => document.querySelectorAll('.noimg img').forEach((im) => { const u = im.getAttribute('src'); im.removeAttribute('src'); im.setAttribute('src', u); }));

  window.addEventListener('hashchange', render);
  render();
  offlineSetup();
  window.KRCApp = { render, index: idx };   // 점검·디버깅용
})();
