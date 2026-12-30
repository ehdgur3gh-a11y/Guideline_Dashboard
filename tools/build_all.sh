#!/usr/bin/env bash
# 원문 HWP → data/*.json → web/data/data.js → 웹 폰트까지 한 번에 다시 만든다.
# 사용법: PY=<파이썬 경로> bash tools/build_all.sh
set -euo pipefail
cd "$(dirname "$0")/.."
PY="${PY:-python}"
"$PY" -I tools/extract_hwp.py "#참고자료/조사설계실무요령" data
"$PY" -I tools/check_extract.py data | grep -E "^==|id 중복"
# 원문 쪽 보기: web/pdf가 있으면 쪽 찾기만(빠름), 없고 원문 PDF(tools/hwp_to_pdf.ps1로 만듦)가 있으면 줄이기까지
PDF_DIR="#참고자료/조사설계실무요령/pdf"
if ls web/pdf/[0-9].pdf >/dev/null 2>&1; then "$PY" -I tools/pdf_pages.py "$PDF_DIR" data web --map-only | tail -1
elif [ -d "$PDF_DIR" ]; then "$PY" -I tools/pdf_pages.py "$PDF_DIR" data web | tail -1; fi
if ls web/pdf/[0-9].pdf >/dev/null 2>&1; then "$PY" -I tools/pdf_images.py data web | tail -1; fi   # 원문 쪽 그림(이미 있는 쪽은 건너뜀)
"$PY" -I tools/build_web_data.py data web
if ls web/pdf/[0-9].pdf >/dev/null 2>&1; then "$PY" tools/build_figs.py web "#참고자료/조사설계실무요령" </dev/null | head -5; fi   # 본문 속 원문 그림(블록 번호에 맞춰 다시 자른다)
node tools/build_glossary.js   # 용어 사전 (원문 정의 + RAWRIS 용어)
if [ -d "#참고자료/시설제원" ]; then "$PY" -I tools/build_facilities.py "#참고자료/시설제원" web 2>/dev/null; fi   # 시설정보 (공공데이터포털 시설제원 CSV)
"$PY" -I tools/subset_fonts.py tools/fonts-src data web
node tests/search.test.js
node tests/eq.test.js
node tests/search_edge.test.js | tail -2
node tests/data.test.js | tail -2
node tests/notices.test.js | tail -2
node tests/calc.test.js
node tests/eval_search.js | head -2
node tests/eval_paraphrase.js | head -1
node tests/server.test.js | tail -1
