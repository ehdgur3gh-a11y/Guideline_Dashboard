#!/usr/bin/env python3
"""data/*.json → web/data/data.js (window.KRC_DATA).

JSON을 JS 파일 하나로 묶어 두면 index.html을 서버 없이(파일 더블클릭) 열어도 동작한다.
사용법: python build_web_data.py <data 폴더> <web 폴더>
"""
import json
import os
import re
import sys
import unicodedata

# 원문이 부등호 자리에 꺾쇠(〈)를 쓴 곳: 'L〈 100m', 'Q〈30' → '<' (뒤에 숫자가 올 때만, '〈조 건〉' 같은 괄호는 그대로)
LT = re.compile(r'〈(?=\s?\d)')


# 한컴 전용 글자(사용자 정의 영역) → 보통 글자. 원문 쪽 그림으로 확인 (검토 6차)
PUA = {0xF0852: '“', 0xF0853: '”', 0xF0851: '’', 0xF02B1: '①', 0xF02B2: '②', 0xF02B3: '③', 0xF0810: '|'}
# 한자 호환 글자(兩·流 등 U+F900~FAFF) → 표준 한자 (보이는 모양은 같고, 표준 한자로 친 검색어와 맞게)
COMPAT_HANJA = re.compile('[豈-﫿]')


def tidy(x):
    if isinstance(x, str):
        x = x.translate(PUA)
        x = COMPAT_HANJA.sub(lambda m: unicodedata.normalize('NFC', m.group()), x)
        return LT.sub('<', x)
    if isinstance(x, list):
        return [tidy(i) for i in x]
    if isinstance(x, dict):
        return {k: (v.replace(chr(0xE04D), '|') if k == 'eq' else tidy(v)) for k, v in x.items()}   # U+E04D: 원문 283쪽 'EN|DN'의 세로줄
    return x


# 표 제목 문단: '[표 5.4.5] Suction Size of Pump', 표로 그린 그림의 제목 '[그림 2.2.2] … 흐름도'
# (문장 '[표 2.9-ⓐ]는 …을 따랐으며'는 아님)
TABLE_CAP = re.compile(r'^\s*\[(?:표|그림)\s*[\d.\-ⓐ-ⓩ]+\]\s*(?!(는|은|와|과|에|의|를|및)\s)\S')
stats = {'empty_table_to_fig': 0, 'caption_after': 0, 'toc_fig_hidden': 0, 'caption_over_unit': 0}
# 장 표지의 목차 글상자('제 2 장 / 예정지 조사 / 2.1 도상계획 / …')가 앞 장 끝에 그림으로 붙어 나온 것
TOC_LINE = re.compile(r'^\s*\d+(\.\d+)+\s*\S')
# 표 제목과 표 사이에 끼는 짧은 줄: '(단위 : %)', '주)', '(…고시…)'
UNIT_LINE = re.compile(r'^\s*(\(\s*단위|주\s*\)|\(.*고시)')
# 원문 목차의 오타가 절 제목이 된 곳 → 본문 제목 (원문 쪽 그림으로 확인, 검토 6차)
TITLE_FIX = {'4-4.8.8': '축조재료 및 장비', '7-2.8.4': '출력의 일관성을 위한 CAD도면 데이터의 저장', '5-10.1.1': '조석 및 분조',
             '5-3.3.4': '생ㆍ공업용수', '6-3.2.3': '주요자재 현황 조사표', '6-5.2.17': '건설하도급대금 지급보증서 발급수수료'}


def is_toc_fig(b):
    if b['t'] != 'fig' or not b.get('caption'):
        return False
    if re.sub(r'\s', '', b['caption']) in ('참고문헌', '부록'):   # 참고문헌·부록 표지
        return True
    lines = [l for l in b['caption'].split('\n') if l.strip()]
    if len(lines) >= 4 and re.match(r'^\s*제\s*\d+\s*장\s*$', lines[0]) and sum(1 for l in lines if re.match(r'^\s*(\d+|[가-하])\.\s', l)) >= 2:
        return True   # 제6편 장 표지: '1. 조사계획 수립 / 가. 사업 개요 작성'
    heads = sum(1 for l in lines if TOC_LINE.match(l))
    return heads >= 5 and (re.match(r'^\s*제\s*\d+\s*장', lines[0]) or heads >= len(lines) * 0.6)


# 표·그림 제목 안의 수식 문법('{ K}_{D }', 'e-log~p', 'h/h _{m}')을 한 줄 글('KD', 'e-log p', 'h/hm')로 — 제목은 목록·창 제목·
# 출처 복사에 글로 쓰이므로 그림 대신 글로 고친다(25차 검토)
EQ_HINT = re.compile(r'[{}~`^]|_\s*\{|\b(prime|rm|xi)\b')
GREEK = {'alpha': 'α', 'beta': 'β', 'gamma': 'γ', 'delta': 'δ', 'theta': 'θ', 'lambda': 'λ', 'mu': 'μ', 'xi': 'ξ', 'sigma': 'σ', 'tau': 'τ', 'phi': 'φ', 'omega': 'ω'}


def eq_plain(s):
    s = s.replace('`', ' ').replace('~', ' ')
    s = re.sub(r'\b(rm|it|bold)\b', ' ', s)
    s = re.sub(r'\bprime\b', '′', s)
    s = re.sub(r'\b(' + '|'.join(GREEK) + r')\b', lambda m: GREEK[m.group(1)], s)
    s = re.sub(r'\}?\s*[_^]\s*\{?', '', s)   # '{ K}_{D }' → '{ KD }' (첨자는 붙여 쓴다)
    s = s.replace('{', ' ').replace('}', ' ')
    s = re.sub(r"\s+(['′])", r'\1', s)
    s = re.sub(r'\(\s+', '(', re.sub(r'\s+\)', ')', s))
    return re.sub(r'\s+', ' ', s).strip()


def plain_caption(t):
    return eq_plain(t) if t and EQ_HINT.search(t) else t


# 한 칸에 여러 줄을 쌓아 행을 대신한 표(조도계수·간접노무비율·펌프 효율 등) → 실제 행으로 나눈다(28차 검토).
# 쌓인 채로 두면 화면이 좁아 값 하나가 줄바꿈되는 순간 옆 칸과 줄이 어긋나고, 엑셀로 복사하면 값 20개가 한 칸에 붙는다.
# 나눌 표는 tools/stacked_rows.json 에 적은 것만: 줄마다 원문 PDF에서 같은 높이에 있는지 좌표로 확인했거나 쪽 그림을 눈으로 본 것.
#   {"절/블록": {"행": {"keep": [나누지 않을 열], "rows": [[칸별 줄 번호 | [처음, 끝] | "글" | null | "^"(위 칸과 합침)]]}}}
STACKED_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stacked_rows.json')
STACKED = json.load(open(STACKED_PATH, encoding='utf-8')) if os.path.exists(STACKED_PATH) else {}


def cell_lines(c):
    """칸 → 줄마다 (글, runs|None)"""
    texts = c['text'].split('\n') if c['text'] else []
    if not c.get('runs'):
        return [(t.strip(), None) for t in texts]
    lines = [[]]
    for r in c['runs']:
        if isinstance(r, str):
            for k, part in enumerate(r.split('\n')):
                if k:
                    lines.append([])
                if part:
                    lines[-1].append(part)
        else:
            lines[-1].append(r)
    if len(lines) != len(texts):   # 줄 수가 맞지 않으면(수식 안 줄바꿈 등) 나누지 않는다
        return None
    return [(t.strip(), rs if any(isinstance(x, dict) for x in rs) else None) for t, rs in zip(texts, lines)]


# HWP에 개체(OLE)로 넣어 글로 뽑히지 않는 수식·기호: 원문 쪽 그림을 보고 채운 것 (tools/manual_fix.json)
MANUAL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'manual_fix.json')
MANUAL = json.load(open(MANUAL_PATH, encoding='utf-8')) if os.path.exists(MANUAL_PATH) else {}


def dollar_runs(t):
    """'$…$' 안은 수식 → runs 목록"""
    return [({'eq': x} if i % 2 else x) for i, x in enumerate(t.split('$')) if x]


def runs_plain(runs):
    return ''.join(r if isinstance(r, str) else f" {r['eq']} " if 'eq' in r else r.get('sup') or r.get('sub') or '' for r in runs)


def apply_manual(key, blocks, bi, ops):
    if ops == 'hide':
        blocks[bi] = {'t': 'p', 'text': '', 'caption_of_prev': True}
        return
    b = blocks[bi]
    for op in ops:
        tgt = b if 'cell' not in op else next(c for c in b['cells'] if [c['r'], c['c']] == op['cell'])
        if 'set' in op:
            runs = []
            for i, line in enumerate(op['set'].split('\n')):
                runs += (['\n'] if i else []) + dollar_runs(line)
        else:
            src, runs, hit = tgt.get('runs') or [tgt['text']], [], 0
            for r in src:
                if isinstance(r, str) and op['find'] in r and not hit:
                    a, z = r.split(op['find'], 1)
                    runs += ([a] if a else []) + dollar_runs(op['to']) + ([z] if z else [])
                    hit = 1
                else:
                    runs.append(r)
            if not hit:
                raise SystemExit(f"manual_fix: {key} 에서 {op['find']!r} 를 찾지 못함")
        tgt['text'] = re.sub(r'[ \t]+', ' ', runs_plain(runs)).strip()
        if any(isinstance(r, dict) for r in runs):
            tgt['runs'] = runs
        else:
            tgt.pop('runs', None)
        stats['manual_fix'] = stats.get('manual_fix', 0) + 1


def split_stacked(b, spec):
    for r in sorted((int(k) for k in spec), reverse=True):   # 아래 행부터 나눠야 위 행 번호가 밀리지 않는다
        sp = spec[str(r)]
        cs = sorted((c for c in b['cells'] if c['r'] == r), key=lambda c: c['c'])
        got = [cell_lines(c) for c in cs]
        for col, a, z in sp.get('join', []):   # 두 줄에 걸친 한 문장('기타경비 공사규모판단⏎④+⑤+⑧')은 한 행에 모은다
            g = next(g for c, g in zip(cs, got) if c['c'] == col)
            (ta, ra), (tz, rz) = g[a], g[z]
            g[z] = (ta + '\n' + tz, (ra or [ta]) + ['\n'] + (rz or [tz]) if ra or rz else None)
            g[a] = ('', None)
        if any(g is None for g in got) or any(c['rs'] != 1 and len(g) > 1 and c['c'] not in sp.get('keep', []) for c, g in zip(cs, got)):
            stats.setdefault('stacked_skipped', []).append(b.get('caption', '')[:20] + str(r))
            continue
        keep = set(sp.get('keep', []))
        rows = sp.get('rows')
        if rows is None:
            n = max(len(g) for c, g in zip(cs, got) if c['c'] not in keep)
            # 한 줄뿐인 칸은 그 묶음 전체의 이름이므로 합친 칸으로 둔다
            ks = [k for k in range(n) if any(k < len(g) and g[k][0] for c, g in zip(cs, got) if c['c'] not in keep and len(g) > 1)]   # 모든 칸이 빈 줄(띄어 놓은 줄)은 행으로 만들지 않는다
            rows = [[('^' if i else [0, len(g) - 1]) if c['c'] in keep or len(g) <= 1 else (k if k < len(g) else None) for c, g in zip(cs, got)] for i, k in enumerate(ks)]
        new, above = [], {}
        for k, row in enumerate(rows):
            for c, g, pick in zip(cs, got, row):
                if pick == '^':
                    above[c['c']]['rs'] += 1
                    continue
                ls = [(pick, None)] if isinstance(pick, str) else [] if pick is None else g[pick[0]:pick[1] + 1] if isinstance(pick, list) else [g[pick]] if pick < len(g) else []
                while ls and not ls[-1][0]:
                    ls = ls[:-1]
                cell = {'r': r + k, 'c': c['c'], 'rs': c['rs'] if not k else 1, 'cs': c['cs'], 'text': '\n'.join(t for t, _ in ls)}
                if any(rs for _, rs in ls):
                    runs = []
                    for j, (t, rs) in enumerate(ls):
                        runs += (['\n'] if j else []) + (rs or [t])
                    cell['runs'] = runs
                new.append(cell)
                above[c['c']] = cell
        add = len(rows) - 1
        for c in b['cells']:
            if c['r'] > r:
                c['r'] += add
            elif c['r'] < r < c['r'] + c['rs']:   # 위에서 걸쳐 내려온 합친 칸
                c['rs'] += add
        b['cells'] = sorted([c for c in b['cells'] if not any(c is x for x in cs)] + new, key=lambda c: (c['r'], c['c']))
        b['rows'] += add
        stats['stacked_rows'] = stats.get('stacked_rows', 0) + 1


def fix_blocks(blocks):
    """화면용 정리 (블록 개수·순서는 그대로 — 표 링크 #/t/절/번호가 바뀌지 않게).
    1) 글자가 한 칸도 없는 표 = 그림을 넣어 둔 틀 → 그림(fig)으로. 뒤의 '[그림 …]' 제목과 한 상자로 묶인다.
    2) 제목 없는 표 바로 뒤의 '[표 …]' 제목 문단은 그 표의 제목 (다음 블록이 표면 그 표의 제목이므로 제외)."""
    for i, b in enumerate(blocks):
        if b['t'] == 'table' and not b.get('caption') and not any(c['text'].strip() for c in b['cells']):
            blocks[i] = {'t': 'fig'}
            stats['empty_table_to_fig'] += 1
        elif is_toc_fig(b):
            blocks[i] = {'t': 'p', 'text': '', 'caption_of_prev': True}   # 그리지도 찾지도 않는 빈 자리 (블록 번호 유지)
            stats['toc_fig_hidden'] += 1
            j = i + 1   # 부록 표지: 뒤이은 표지 장식 도형(글자 없는 그림)도
            while re.sub(r'\s', '', b['caption']) == '부록' and j < len(blocks) and blocks[j]['t'] == 'fig' and not blocks[j].get('caption'):
                blocks[j] = {'t': 'p', 'text': '', 'caption_of_prev': True}
                j += 1
    for b in blocks:   # 수식 빈칸 기호(`)만 남은 칸은 원문에서 빈칸이다
        for c in b.get('cells') or []:
            if c['text'].strip() == '`':
                c['text'] = ''
    # 제목 — '(단위 : %)' — 표: 짧은 줄을 건너 제목을 표에 붙인다
    for i, b in enumerate(blocks):
        if b['t'] != 'table' or b.get('caption') or i < 2:
            continue
        u, c = blocks[i - 1], blocks[i - 2]
        if u['t'] == 'p' and len(u['text']) < 40 and UNIT_LINE.match(u['text']) and c['t'] == 'p' and len(c['text']) < 80 and TABLE_CAP.match(c['text']):
            b['caption'] = c['text'].strip()
            c['caption_of_prev'] = True
            stats['caption_over_unit'] += 1
    for i, b in enumerate(blocks):
        if b['t'] != 'table' or b.get('caption') or b['rows'] * b['cols'] <= 1 or i + 1 >= len(blocks):
            continue
        n = blocks[i + 1]
        after = blocks[i + 2] if i + 2 < len(blocks) else None
        if n['t'] == 'p' and len(n['text']) < 80 and TABLE_CAP.match(n['text']) and not (after and after['t'] == 'table'):
            b['caption'] = n['text'].strip()
            n['caption_of_prev'] = True          # 화면에서는 표 제목으로만 보이고 문단으로는 다시 그리지 않는다
            stats['caption_after'] += 1
    for b in blocks:
        if b['t'] == 'table' and b.get('caption'):
            c = plain_caption(b['caption'])
            if c != b['caption']:
                b['caption'] = c
                stats['caption_eq_plain'] = stats.get('caption_eq_plain', 0) + 1
        elif (b['t'] == 'p' and len(b.get('text', '')) < 80 and TABLE_CAP.match(b.get('text', '')) and EQ_HINT.search(b['text'])
              and '=' not in b['text'] and not re.match(r'^\s*\[[^\]]+\]\s*에서', b['text'])):   # '[그림 4.7.17]에서 h1=3.70m …'는 제목이 아닌 계산 조건 문장
            b['text'] = plain_caption(b['text'])   # 그림 제목 문단('[그림 …] … function of xi'): 그림 상자 제목으로 글 그대로 쓰인다
            b.pop('runs', None)
            stats['caption_eq_plain'] = stats.get('caption_eq_plain', 0) + 1
    return blocks


data_dir, web_dir = sys.argv[1], sys.argv[2]
index = json.load(open(os.path.join(data_dir, 'index.json'), encoding='utf-8'))
# 원문 쪽 보기: tools/pdf_pages.py가 만든 절·표 → PDF 쪽 (web/pdf/<편>.pdf가 있는 편만)
pdf_map_path = os.path.join(data_dir, 'pdf_pages.json')
pdf_map = json.load(open(pdf_map_path, encoding='utf-8')) if os.path.exists(pdf_map_path) else {}
# 본문 옆 '원문 쪽' 창의 쪽 그림 (tools/pdf_images.py): 편마다 {pages, w, h}
img_path = os.path.join(data_dir, 'pdf_images.json')
pdf_img = json.load(open(img_path, encoding='utf-8')) if os.path.exists(img_path) else {}
vols = []
for v in index:
    vol = json.load(open(os.path.join(data_dir, f"vol{v['id']}.json"), encoding='utf-8'))
    pm0 = pdf_map.get(str(vol['id']))
    # 제4편 부록: 목록 항목 '2. 2차원 수치모형 개요'를 절(4-app-2.2)로 잘못 읽은 것 → 앞 절(5.3.1)의 글로 되돌린다
    secs0 = vol['sections']
    for k, s in enumerate(secs0):
        if s['id'] == '4-app-2.2' and s['title'] == '차원 수치모형 개요' and k > 0:
            prev = secs0[k - 1]
            base = len(prev['blocks'])
            prev['blocks'] += [{'t': 'p', 'text': '2. 2차원 수치모형 개요'}] + s['blocks']
            if pm0:
                tb = pm0.get('tables', {})
                for key in [x for x in tb if x.startswith('4-app-2.2/')]:
                    tb[f"{prev['id']}/{base + 1 + int(key.split('/')[1])}"] = tb.pop(key)
                if f"{prev['id']}/{base + 1}" in tb:
                    tb[f"{prev['id']}/{base}"] = tb[f"{prev['id']}/{base + 1}"]
                pm0['sections'].pop('4-app-2.2', None)
            del secs0[k]
            stats['merged_sections'] = stats.get('merged_sections', 0) + 1
            break
    for s in vol['sections']:
        if s['id'] in TITLE_FIX:
            s['title'] = TITLE_FIX[s['id']]
            stats['title_fix'] = stats.get('title_fix', 0) + 1
        s.pop('title_raw', None) if s.get('title_raw') == s.get('title') else None
        s['blocks'] = fix_blocks(tidy(s['blocks']))
        for bi in range(len(s['blocks'])):
            if f"{s['id']}/{bi}" in MANUAL:
                apply_manual(f"{s['id']}/{bi}", s['blocks'], bi, MANUAL[f"{s['id']}/{bi}"])
        for bi, b in enumerate(s['blocks']):
            if f"{s['id']}/{bi}" in STACKED and b['t'] == 'table':
                split_stacked(b, STACKED[f"{s['id']}/{bi}"])
                for c in b['cells']:   # 여러 행에 걸친 이름을 세로로 띄어 쓴 것('경⏎⏎⏎비') — 빈 줄을 없앤다
                    if c['rs'] >= 3 and '\n\n' in c['text'] and not c.get('runs'):
                        c['text'] = re.sub(r'\n{2,}', '\n', c['text']).strip()
    # 원문 목차에 없는 본문 절(제1편 5.10 등)은 쪽 번호를 모른다 → 앞뒤 절 쪽 사이로만 알려 준다(출처 복사에는 넣지 않음)
    secs = vol['sections']
    for i, s in enumerate(secs):
        if s.get('page') or not isinstance(s.get('chapter'), int):
            continue
        before = next((x['page'] for x in reversed(secs[:i]) if x.get('page')), None)
        after = next((x['page'] for x in secs[i + 1:] if x.get('page')), None)
        if before and after:
            s['page_between'] = [before, after]
    pm = pdf_map.get(str(vol['id']))
    has_pdf = pm and os.path.exists(os.path.join(web_dir, 'pdf', f"{vol['id']}.pdf"))
    if has_pdf:
        for s in vol['sections']:
            if pm['sections'].get(s['id']):
                s['pdf'] = pm['sections'][s['id']]
            tp = {int(k.split('/')[1]): pg for k, pg in pm.get('tables', {}).items() if k.split('/')[0] == s['id']}
            if tp:
                s['pdf_blocks'] = tp   # 블록 번호 → PDF 쪽 (제목 있는 표, '[그림 …]' 제목 문단)
        stats['pdf_sections'] = stats.get('pdf_sections', 0) + sum(1 for s in vol['sections'] if s.get('pdf'))
        # 그래도 쪽을 못 찾은 절(표·수식만 있는 부록 절 몇 개): 앞 절의 쪽을 '어림'으로 — 원문 창이 사라지지 않게
        last = None
        for s in vol['sections']:
            if s.get('pdf'):
                last = s['pdf']
            elif last and isinstance(s.get('chapter'), (int, str)):
                s['pdf'] = last
                s['pdf_approx'] = True
                stats['pdf_approx'] = stats.get('pdf_approx', 0) + 1
    # 인쇄 쪽: 원문 목차의 쪽 번호는 갱신되지 않은 곳이 있다(제4편 4.7.5 뒤 +3 등, 25차 검토) → 쪽 그림 아래 번호('- 328 -')를 쓴다.
    # 쪽 아래 번호를 대부분 읽은 편만(제5·6편은 모아찍기라 못 읽어 목차 쪽 그대로). 장 간지처럼 번호 없는 쪽은 목차 쪽 그대로.
    printed = (pm or {}).get('printed') or []
    use_printed = has_pdf and printed and sum(1 for x in printed if x) > len(printed) * 0.5
    if use_printed:
        for s in vol['sections']:
            p = s.get('pdf')
            if p and not s.get('pdf_approx') and 0 < p <= len(printed) and printed[p - 1]:
                if s.get('page') != printed[p - 1]:
                    stats['page_from_pdf'] = stats.get('page_from_pdf', 0) + 1
                s['page'] = printed[p - 1]
                s.pop('page_between', None)
    extra = {}
    if has_pdf:
        extra['pdf_pages'] = pm['pages']
        if use_printed:
            extra['printed'] = printed   # PDF 쪽 → 인쇄 쪽 (0 = 번호 없는 쪽). 화면의 '인쇄 n쪽'·그림 쪽 표시에 쓴다
        im = pdf_img.get(str(vol['id']))
        if im and os.path.exists(os.path.join(web_dir, 'pdf-img', str(vol['id']), f"{im['pages']:03d}.webp")):
            extra['pdf_img'] = {'w': im['w'], 'h': im['h']}
    vols.append({'id': vol['id'], 'name': vol['name'], 'year': vol['year'], 'sections': vol['sections'], **extra})

out_dir = os.path.join(web_dir, 'data')
os.makedirs(out_dir, exist_ok=True)
payload = json.dumps({'vols': vols}, ensure_ascii=False, separators=(',', ':'))
with open(os.path.join(out_dir, 'data.js'), 'w', encoding='utf-8') as f:
    f.write('/* 자동 생성: tools/build_web_data.py — 직접 고치지 마세요 */\n')
    f.write('window.KRC_DATA=' + payload + ';\n')
print('web/data/data.js', round(len(payload.encode('utf-8')) / 1e6, 2), 'MB,',
      sum(len(v['sections']) for v in vols), 'sections,', stats)
