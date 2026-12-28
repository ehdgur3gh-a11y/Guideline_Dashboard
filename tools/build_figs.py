# -*- coding: utf-8 -*-
"""원문 PDF에서 '[그림 …]' 그림만 잘라 본문에 넣을 그림 파일을 만든다.

  python tools/build_figs.py web "#참고자료/조사설계실무요령" [--sheet 폴더]

- 자리: 그림 제목 줄 위(제목이 위에 있으면 아래)에서, 바로 앞 블록(문단·표)의 마지막 글이 끝나는 곳까지.
  그 안에서 흰 여백을 잘라 낸다. 앞 블록이 앞쪽에 있으면 머리말 아래부터.
- 눈으로 보고 고친 것은 tools/fig_fix.json: {"절/블록": …}
  "skip" — 자르지 않는다(원문에도 그림이 비어 있는 곳 등)
  {"parts": [[PDF 쪽, 위 %, 아래 %], …]} — 그 자리를 잘라 위아래로 잇는다
  {"prev": [[PDF 쪽, 위 %, 아래 %], …]} — 앞쪽에서 시작한 흐름도: 이 조각들 아래에 제목이 있는 쪽의 그림을 잇는다
  {"plt": "BIN002D"} —  원문 PDF에 빠진 플로터 그림(HWP 안의 자료를 tools/hpgl.py로 그린다)
  "_thin": ["절/블록", …] — 사진으로 들어간 가는 선 도면: 선을 살려 뽑는다(그냥 줄이면 거의 백지가 된다)
- 결과: web/fig/<편>/<절>_<블록>.webp, web/data/figs.js (window.KRC_FIGS = {"절/블록": [가로, 세로, PDF 쪽, 1이면 HWP에서 되살린 그림]})
- 그림 속 이름(검색용): tools/fig_words.json → 같은 figs.js의 window.KRC_FIGWORDS. 이것만 고쳤으면 --words(그림은 다시 자르지 않는다)
- --sheet: 눈으로 검수할 모음 그림을 그 폴더에 만든다.
"""
import glob, io, json, os, re, sys, zlib
from concurrent.futures import ProcessPoolExecutor
import fitz
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

sys.stdout.reconfigure(encoding='utf-8')
WEB, SRC = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
CAP = re.compile(r'^\s*\[그림\s*[\d.\-]+\]')
SENT = re.compile(r'^\s*\[[^\]]+\]\s*(은|는|와|과|에서|에|의|를|을|및|이|가|로|으로|참조)(\s|,|$)')
norm = lambda s: re.sub(r'[^0-9A-Za-z가-힣]', '', s or '')
DPI = 200
MAXW = 1100   # 폰(약 360px, 3배 화면)과 PC 본문 폭(720px)에 넉넉한 크기


def load():
    s = open(os.path.join(WEB, 'data', 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('{', s.index('KRC_DATA')):s.rindex('}') + 1])


def plain(b):
    if b['t'] == 'p':
        return b['text']
    return '\n'.join(c['text'] for c in b.get('cells', []))


def figure_list(data):
    """app.js의 figureRun과 같은 규칙으로 그림 묶음을 찾는다. 돌려주는 key의 블록 번호가 화면에서 그림이 그려지는 자리"""
    out = []
    for v in data['vols']:
        for si, s in enumerate(v['sections']):
            B, used, i = s['blocks'], set(), 0
            before = [f"{s['num']}{s['title']}", s['title']] + [plain(x) for q in v['sections'][max(0, si - 2):si] for x in q['blocks'][-6:] if plain(x).strip()]
            before += [f"{q['num']}{q['title']}" for q in v['sections'][max(0, si - 2):si]]
            pb = s.get('pdf_blocks') or {}
            def add(bi, cap_at, cap):
                prev = [plain(x) for x in B[max(0, bi - 6):bi] if x['t'] != 'fig' and plain(x).strip()]
                if bi < 6: prev = before + prev
                out.append({'key': f"{s['id']}/{bi}", 'vol': v['id'], 'cap': cap.strip(), 'prev': prev[::-1],
                            'page': pb.get(str(cap_at)) or pb.get(str(bi)) or 0, 'from': s.get('pdf') or 1,
                            'below': cap_at == bi and bi + 1 < len(B) and B[bi + 1]['t'] == 'fig'})
            while i < len(B):
                b = B[i]
                if b['t'] == 'fig':
                    j = i
                    while j < len(B) and (B[j]['t'] == 'fig' or (B[j]['t'] == 'p' and len(B[j]['text'].strip()) <= 4 and j + 1 < len(B) and B[j + 1]['t'] == 'fig')):
                        j += 1
                    k = j
                    while k < j + 2 and k < len(B) and B[k]['t'] == 'p' and re.match(r'\s*(주\s*\)|※)', B[k]['text']) and len(B[k]['text']) < 160:
                        k += 1
                    if k < len(B) and B[k]['t'] == 'p' and CAP.match(B[k]['text']) and not SENT.match(B[k]['text']) and len(B[k]['text']) < 80:
                        add(i, k, B[k]['text'])
                        used.add(k)
                    i = max(j, i + 1)
                    continue
                if b['t'] == 'table' and CAP.match(b.get('caption', '')):
                    add(i, i + 1, b['caption'])
                elif b['t'] == 'p' and i not in used and not b.get('caption_of_prev') and CAP.match(b['text']) and len(b['text']) < 80 and not SENT.match(b['text']) \
                        and not (i + 1 < len(B) and B[i + 1]['t'] == 'table' and (B[i + 1].get('caption') or '').strip() == b['text'].strip()):
                    add(i, i, b['text'])   # 그림 자리 없이 제목만 남은 곳: 제목 문단 자리에 그린다
                i += 1
    return out


def page_lines(p):
    """같은 높이의 글 조각을 한 줄로 이은 [(사각형, 글)]"""
    parts = []
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = ''.join(x['text'] for x in l['spans'])
            if t.strip():
                parts.append((fitz.Rect(l['bbox']), t))
    parts.sort(key=lambda x: (round((x[0].y0 + x[0].y1) / 2 / 3), x[0].x0))
    out = []
    for r, t in parts:
        if out and abs((out[-1][0].y0 + out[-1][0].y1) / 2 - (r.y0 + r.y1) / 2) < 3.5 and -2 < r.x0 - out[-1][0].x1 < 14:
            out[-1] = (out[-1][0] | r, out[-1][1] + t)
        else:
            out.append((r, t))
    return out


def trim(im, pad=10, wide=False):
    """흰 여백을 뺀 자리. wide면 폭은 그대로(여러 쪽을 이을 때 좌우 자리가 어긋나지 않게)"""
    bg = Image.new('RGB', im.size, (255, 255, 255))
    box = ImageChops.difference(im, bg).convert('L').point(lambda x: 255 if x > 18 else 0).getbbox()
    if not box:
        return None
    return (0 if wide else max(0, box[0] - pad), max(0, box[1] - pad), im.width if wide else min(im.width, box[2] + pad), min(im.height, box[3] + pad))


def find_cap(doc, f):
    c = norm(f['cap'])
    want = range(f['from'] - 1, min(len(doc), f['from'] + 45))
    order = ([f['page'] - 1, f['page'], f['page'] - 2] if f['page'] else []) + list(want)
    for need in (16, 9):
        for i in order:
            if not 0 <= i < len(doc):
                continue
            L = page_lines(doc[i])
            for r, t in L:
                if norm(t).startswith(c[:need]) and '[' in t[:3]:
                    return i, r, L
    return None


THIN = False   # 지금 자르는 그림이 '_thin' 목록에 있는가


def render(p, clip):
    pix = p.get_pixmap(clip=clip, dpi=DPI * (2 if THIN else 1))
    im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
    if THIN:   # 사진으로 들어간 가는 선 도면: 줄이면 선이 사라지므로 두 배로 뽑아 선을 한 점 넓힌 뒤 줄인다
        im = im.filter(ImageFilter.MinFilter(3)).resize((round(im.width / 2), round(im.height / 2)), Image.LANCZOS)
    return im


def body_end(L, prev, limit, W, head):
    """앞 블록들의 글이 이 쪽에서 끝나는 높이. 그림 속 짧은 이름표를 본문으로 잘못 보지 않게,
    확실한 줄(긴 글, 문단의 끝)에서 시작해 짧은 줄은 바로 이어질 때만 잇는다"""
    whole = [norm(x) for x in prev]
    allw = '|'.join(whole)
    han = lambda x: re.sub('[^가-힣]', '', x)
    allh = '|'.join(han(x) for x in whole)
    ends = {norm(y[-1]) for y in ([z for z in x.split('\n') if norm(z)] for x in prev) if y}
    top = head
    for r, t in L:
        n = norm(t)
        if r.y1 <= limit and len(n) >= 5 and ((len(n) >= 14 and n in allw) or (r.x0 < W * 0.25 and (n in ends or any(w.endswith(n) for w in whole)))):
            top = max(top, r.y1)
    for r, t in sorted(L, key=lambda x: x[0].y0):   # 짧은 끝줄('한다.')·수식이 섞인 줄: 바로 아래로 이어질 때만
        n, h = norm(t), han(t)
        if r.y1 > top and r.y1 <= limit and r.y0 < top + (r.y1 - r.y0) * 1.6 and r.x0 < W * 0.32 and ((len(n) >= 2 and any(w.endswith(n) for w in whole)) or (len(h) >= 4 and h in allh)):
            top = r.y1
    return top


def plt_image(vol, name):
    import olefile, hpgl
    o = olefile.OleFileIO(glob.glob(os.path.join(SRC, f'제{vol}편_*.hwp'))[0])
    e = next(e for e in o.listdir() if e[0] == 'BinData' and e[1].upper().startswith(name))
    return hpgl.render(zlib.decompress(o.openstream(e).read(), -15), MAXW)


def strip(doc, page, top, bottom):
    p = doc[page - 1]
    W, H = p.rect.width, p.rect.height
    im = render(p, fitz.Rect(W * 0.06, H * top / 100, W * 0.94, H * bottom / 100))
    return im.crop(trim(im, wide=True))


def stack(ims):
    """위아래로 잇는다"""
    W, gap = max(x.width for x in ims), 14
    S = Image.new('RGB', (W, sum(x.height for x in ims) + gap * (len(ims) - 1)), (255, 255, 255))
    y = 0
    for x in ims:
        S.paste(x, ((W - x.width) // 2, y))
        y += x.height + gap
    return S.crop(trim(S))


def crop(doc, f, fix):
    if isinstance(fix, dict) and 'plt' in fix:
        got = find_cap(doc, f)
        return got[0] + 1, plt_image(f['vol'], fix['plt']), 'HWP'
    if fix:
        cut = [strip(doc, *x) for x in fix.get('parts') or fix['prev']]
        if 'prev' in fix:
            im = crop(doc, dict(f, wide=True), None)[1]
            cut.append(im)
        return (fix.get('parts') or fix['prev'])[0][0], stack(cut), '이음' if len(cut) > 1 else ''
    got = find_cap(doc, f)
    if not got:
        return None, None, '제목을 못 찾음'
    i, cr, L = got
    p = doc[i]
    W, H = p.rect.width, p.rect.height
    head, foot = H * 0.092, H * 0.925
    x0, x1 = W * 0.06, W * 0.94
    # 나란히 놓인 그림 둘: 옆 제목과의 가운데에서 가른다
    for r, t in L:
        if abs(r.y0 - cr.y0) < 4 and r != cr and CAP.match(t):
            if r.x0 > cr.x1: x1 = min(x1, (cr.x1 + r.x0) / 2)
            if r.x1 < cr.x0: x0 = max(x0, (r.x1 + cr.x0) / 2)
    note = ''
    top = max(head, body_end(L, f['prev'], cr.y0 - 6, W, head))
    for r, t in L:   # 장 제목('제2장 예정지 조사')
        if r.y1 < H * 0.2 and r.y1 < cr.y0 - 6 and re.match(r'\s*제\s*\d+\s*장', t):
            top = max(top, r.y1)
    for r, t in L:   # 위에 있는 다른 표·그림 제목
        if r.y1 < cr.y0 - 6 and re.match(r'\s*[\[<](표|그림)\s*[\d.]+', t) and x0 < (r.x0 + r.x1) / 2 < x1:
            top = max(top, r.y1)
    im = None
    if cr.y0 - top > 14:
        im = render(p, fitz.Rect(x0, top + 1.5, x1, cr.y0 - 0.5))
        bx = trim(im, wide=f.get('wide'))
        im = im.crop(bx) if bx and (bx[3] - bx[1]) > 90 else None
    if im is None and f['below']:   # 제목이 그림 위에 있는 곳
        bot = min([r.y0 for r, t in L if r.y0 > cr.y1 + 60 and (len(norm(t)) > 24 or CAP.match(t)) and r.x0 < W * 0.3] + [foot])
        im = render(p, fitz.Rect(x0, cr.y1 + 1, x1, bot - 1))
        bx = trim(im, wide=f.get('wide'))
        im, note = (im.crop(bx) if bx and bx[3] - bx[1] > 90 else None), '제목 위'
    if im is None and cr.y0 < H * 0.2 and i:   # 제목만 다음 쪽으로 넘어간 곳: 앞쪽 아래의 그림
        p, L = doc[i - 1], page_lines(doc[i - 1])
        im = render(p, fitz.Rect(x0, max(head, body_end(L, f['prev'], foot, W, head)) + 1.5, x1, foot))
        bx = trim(im, wide=f.get('wide'))
        im, note, i = (im.crop(bx) if bx and bx[3] - bx[1] > 90 else None), '앞쪽', i - 1
    if im is None:
        return i + 1, None, '그림이 없음'
    return i + 1, im, note


def work(job):
    global THIN
    vol, items, fixes = job
    fitz.TOOLS.set_graphics_min_line_width(1.2)   # 도면의 아주 가는 선이 흐려져 안 보이지 않게
    doc = fitz.open(os.path.join(WEB, 'pdf', f'{vol}.pdf'))
    res = []
    for f in items:
        fx = fixes.get(f['key'])
        if fx == 'skip':
            res.append((f['key'], f['cap'], None, None, '뺌', 0))
            continue
        THIN = f['key'] in fixes.get('_thin', [])
        pg, im, note = crop(doc, f, fx)
        if im is None:
            res.append((f['key'], f['cap'], pg, None, note, 0))
            continue
        if im.width > MAXW:
            im = im.resize((MAXW, round(im.height * MAXW / im.width)), Image.LANCZOS)
        path = os.path.join(WEB, 'fig', str(vol), f['key'].replace('/', '_') + '.webp')
        im.save(path, quality=80, method=6)
        res.append((f['key'], f['cap'], pg, im.size, note, os.path.getsize(path)))
    return res


def write_words(m):
    """tools/fig_words.json → figs.js 끝에 붙는 한 줄. 그림이 없는 열쇠·표로 된 그림(칸 글자가 이미 검색된다)은 멈춰서 알린다"""
    w = json.load(open(os.path.join(HERE, 'fig_words.json'), encoding='utf-8'))
    w.pop('_설명', None)
    blocks = {s['id']: s['blocks'] for v in load()['vols'] for s in v['sections']}
    bad = [k for k in w if k not in m or blocks[k.split('/')[0]][int(k.split('/')[1])]['t'] == 'table']
    if bad:
        raise SystemExit(f'fig_words: 그림 자리가 아닌 열쇠 {bad}')
    path = os.path.join(WEB, 'data', 'figs.js')
    keep = [x for x in open(path, encoding='utf-8').read().split('\n') if x and not x.startswith('window.KRC_FIGWORDS')]
    keep.append('window.KRC_FIGWORDS = ' + json.dumps({k: v.split('|') for k, v in w.items()}, ensure_ascii=False, separators=(',', ':')) + ';')
    open(path, 'w', encoding='utf-8', newline='\n').write('\n'.join(keep) + '\n')
    print('그림 속 이름', len(w), '곳')


def sheets(rows, folder):
    os.makedirs(folder, exist_ok=True)
    for x in os.listdir(folder):
        if x.startswith('sheet'):
            os.remove(os.path.join(folder, x))
    font = ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 15)
    ok = [r for r in rows if r[3]]
    N, cw, ch = 15, 390, 500
    for n in range(0, len(ok), N):
        S = Image.new('RGB', (cw * 5, ch * 3), '#5b6b73')
        d = ImageDraw.Draw(S)
        for k, (key, cap, pg, size, note, _) in enumerate(ok[n:n + N]):
            x, y = (k % 5) * cw + 6, (k // 5) * ch + 4
            d.text((x, y), f'{key}  p{pg} {note}', fill='#ffe08a', font=font)
            d.text((x, y + 19), cap[:28], fill='white', font=font)
            im = Image.open(os.path.join(WEB, 'fig', key.split('-')[0], key.replace('/', '_') + '.webp')).convert('RGB')
            im.thumbnail((cw - 12, ch - 48))
            S.paste(im, (x, y + 40))
        S.save(os.path.join(folder, f'sheet{n // N + 1:02d}.png'))
    print('모음 그림', -(-len(ok) // N), '장')


if __name__ == '__main__' and '--words' in sys.argv:
    s = open(os.path.join(WEB, 'data', 'figs.js'), encoding='utf-8').read()
    write_words(json.loads(re.search(r'KRC_FIGS = (\{.*\});', s)[1]))
elif __name__ == '__main__':
    figs = figure_list(load())
    fp = os.path.join(HERE, 'fig_fix.json')
    fixes = json.load(open(fp, encoding='utf-8')) if os.path.exists(fp) else {}
    unknown = [k for k in list(fixes) + fixes.get('_thin', []) if k != '_thin' and k not in {f['key'] for f in figs}]
    if unknown:
        print('fig_fix에 있으나 그림 목록에 없는 것:', unknown)
    fdir = os.path.join(WEB, 'fig')
    for v in range(1, 8):
        d = os.path.join(fdir, str(v))
        if os.path.isdir(d):
            for x in os.listdir(d):
                if x.endswith('.webp'):
                    os.remove(os.path.join(d, x))
        os.makedirs(d, exist_ok=True)
    jobs = [(v, part, fixes) for v in range(1, 8) for part in [[f for f in figs if f['vol'] == v][k::3] for k in range(3)] if part]
    with ProcessPoolExecutor(max_workers=6) as ex:
        rows = [r for rs in ex.map(work, jobs) for r in rs]
    rank = {f['key']: i for i, f in enumerate(figs)}
    rows.sort(key=lambda r: rank[r[0]])
    m = {r[0]: [r[3][0], r[3][1], r[2]] + ([1] if r[4] == 'HWP' else []) for r in rows if r[3]}
    open(os.path.join(WEB, 'data', 'figs.js'), 'w', encoding='utf-8', newline='\n').write(
        '/* 본문에 넣는 원문 그림: "절/블록": [가로, 세로, PDF 쪽] — tools/build_figs.py */\nwindow.KRC_FIGS = ' + json.dumps(m, ensure_ascii=False, separators=(',', ':')) + ';\n')
    write_words(m)
    print(f'그림 제목 {len(figs)}개 → 자른 그림 {len(m)}개, {sum(r[5] for r in rows) / 1e6:.1f}MB')
    for r in rows:
        if not r[3] and r[4] != '뺌':
            print('  못 자름', r[0], r[1][:40], r[2], r[4])
    if '--sheet' in sys.argv:
        sheets(rows, sys.argv[sys.argv.index('--sheet') + 1])
