# -*- coding: utf-8 -*-
"""원문 HWP에 든 플로터 파일(PLT, AutoCAD가 만든 HP-GL/2)을 그림으로 푼다.
한글이 PDF를 만들 때 이 형식을 그리지 못해, 원문 PDF에는 그림 자리가 비어 있다."""
import re
from PIL import Image, ImageDraw


def _pe(body, pos, pens):
    """PE(부호화된 폴리라인) → [(펜 내림?, x, y)], 마지막 자리"""
    out, i, base, up, absolute, frac = [], 0, 64, False, False, 0
    nums = []

    def num(i):
        n, k = 0, 0
        while i < len(body):
            c = body[i]; i += 1
            if c < 63:
                continue
            if base == 32:
                v, end = (c - 95, True) if c >= 95 else (c - 63, False)
            else:
                v, end = (c - 191, True) if c >= 191 else (c - 63, False)
            n += v * base ** k; k += 1
            if end:
                break
        return (-(n >> 1) if n & 1 else n >> 1), i

    while i < len(body):
        c = body[i]
        if c == ord('7'): base = 32; i += 1
        elif c == ord('<'): up = True; i += 1
        elif c == ord('='): absolute = True; i += 1
        elif c == ord('>'): frac, i = num(i + 1)
        elif c == ord(':'): pens['cur'], i = num(i + 1)
        elif c < 63: i += 1
        else:
            x, i = num(i)
            y, i = num(i)
            x, y = x / 2 ** frac, y / 2 ** frac
            pos = (x, y) if absolute else (pos[0] + x, pos[1] + y)
            out.append((not up, *pos))
            up = absolute = False
    return out, pos


def parse(data):
    """→ [('poly'|'line', 색, 굵기mm, [점…])]"""
    data = data[data.index(b'BP') if b'BP' in data else 0:]
    pal, shapes = {0: (255, 255, 255), 1: (0, 0, 0)}, []
    pos, pens, width, poly, path, down = (0, 0), {'cur': 1}, 0.2, None, [], False
    for m in re.finditer(rb'PE([^;]*);|BP[^"]*"[^"]*"|\x1b[^\n]*|([A-Z]{2})([^A-Z;\x1b]*);?', data):
        if m.group(0)[:2] == b'PE':
            pts, end = _pe(m.group(1), pos, pens)
            cur = [pos]
            for d, x, y in pts:
                if d:
                    cur.append((x, y))
                else:
                    if poly is None and len(cur) > 1: shapes.append(('line', pal.get(pens['cur'], (0, 0, 0)), width, cur))
                    elif poly is not None and len(cur) > 1: poly.append(cur)
                    cur = [(x, y)]
            if len(cur) > 1:
                if poly is None: shapes.append(('line', pal.get(pens['cur'], (0, 0, 0)), width, cur))
                else: poly.append(cur)
            pos = end
            continue
        if not m.group(2):
            continue
        op = m.group(2).decode()
        a = [float(x) for x in re.findall(rb'-?\d+\.?\d*', m.group(3))]
        if op == 'PC' and len(a) == 4: pal[int(a[0])] = tuple(int(x) for x in a[1:])
        elif op == 'SP': pens['cur'] = int(a[0]) if a else 0
        elif op == 'PW' and a: width = a[0]
        elif op == 'PM':
            k = int(a[0]) if a else 0
            if k == 0: poly = []
            elif k == 2: path, poly = poly, None
        elif op == 'FP':
            for q in path or []:
                if len(q) > 2: shapes.append(('poly', pal.get(pens['cur'], (0, 0, 0)), 0, q))
        elif op in ('PU', 'PD', 'PA') and len(a) >= 2:
            pts = list(zip(a[::2], a[1::2]))
            if op == 'PD': shapes.append(('line', pal.get(pens['cur'], (0, 0, 0)), width, [pos] + pts))
            pos = pts[-1]
    return shapes


def render(data, w=1100, turn=0):
    S = parse(data)
    if turn == 90:
        S = [(k, c, p, [(y, -x) for x, y in q]) for k, c, p, q in S]
    X = [x for s in S for x, _ in s[3]]; Y = [y for s in S for _, y in s[3]]
    x0, x1, y0, y1 = min(X), max(X), min(Y), max(Y)
    k = 3 * (w - 20) / max(1, x1 - x0)
    im = Image.new('RGB', (3 * w, int((y1 - y0) * k) + 60), 'white')
    d = ImageDraw.Draw(im)
    at = lambda p: (30 + (p[0] - x0) * k, 30 + (y1 - p[1]) * k)
    for kind, col, pw, q in S:
        if min(col) > 200: continue
        col = (0, 0, 0) if max(col) - min(col) > 60 or sum(col) < 360 else col   # 색 펜은 원문 인쇄처럼 검게(연한 색은 흰 바탕에서 안 보인다)
        if kind == 'poly': d.polygon([at(p) for p in q], fill=col)
        else: d.line([at(p) for p in q], fill=col, width=max(4, round(pw * 40 * k)), joint='curve')
    return im.resize((w, im.height // 3), Image.LANCZOS)
