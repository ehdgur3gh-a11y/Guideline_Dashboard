#!/bin/sh
# web/ 폴더만 담은 gh-pages 브랜치를 만들어 올린다(Actions 게시가 막힐 때 쓰는 방식).
# 저장소 Settings → Pages → Source: "Deploy from a branch", 브랜치 gh-pages, 폴더 / (root).
# main에 커밋한 뒤 실행: sh tools/publish_gh_pages.sh
#
# 캐시 버전: GitHub Pages는 파일을 10분 캐시한다. 올린 직후 새 css와 옛 js가 섞이지 않게
# 올리는 사본의 index.html(css·js·data·img 주소)과 app.js(나중에 받는 data/fac.js·js/model3d.js)에 ?v=<파일 내용 해시>를 붙인다.
# 파일마다 내용으로 버전을 정하므로 바뀌지 않은 파일(본문 자료 1MB 등)은 주소가 그대로라 다시 받지 않는다.
# 작업 폴더의 파일은 건드리지 않는다 — 임시 git 색인에서 web/ 트리를 고쳐 만든다.
set -e
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
if [ "$1" = "--dry" ]; then
  # 시험: 올리지 않고, 지금 작업 폴더의 web/으로 올릴 사본을 만들어 --dry 뒤에 적은 폴더에 푼다(오프라인 시험은 이 사본으로만 된다)
  out=$2; [ -n "$out" ] || { echo "쓰는 법: sh tools/publish_gh_pages.sh --dry <빈 폴더>"; exit 1; }
  export GIT_INDEX_FILE="$tmp/dry"
  git read-tree HEAD; git add -A web 2>/dev/null
  base=$(git rev-parse "$(git write-tree):web")
  unset GIT_INDEX_FILE
else
  base=$(git rev-parse HEAD:web)
fi
hv() { git rev-parse --short=10 "$base:$1"; }   # 그 파일 내용의 git 해시 앞 10자리

git show "$base:index.html" > "$tmp/index.html"
# index.html이 부르는 css/js/data/img 파일마다 ?v=<해시>
for p in $(grep -oE '(href|src)="(css|js|data|img)/[^"?]+"' "$tmp/index.html" | sed -E 's/^(href|src)="//; s/"$//' | sort -u); do
  v=$(hv "$p")
  sed -i "s#\"$p\"#\"$p?v=$v\"#g" "$tmp/index.html"
done
git show "$base:js/app.js" | sed "s#'data/fac.js'#'data/fac.js?v=$(hv data/fac.js)'#; s#'js/model3d.js'#'js/model3d.js?v=$(hv js/model3d.js)'#; s#const OFFLINE = false;#const OFFLINE = true;#" > "$tmp/app.js"
grep -q 'css/app.css?v=' "$tmp/index.html" || { echo "index.html에 버전을 붙이지 못했습니다"; exit 1; }
grep -q "data/fac.js?v=" "$tmp/app.js" || { echo "app.js의 data/fac.js 주소를 찾지 못했습니다"; exit 1; }
grep -q "js/model3d.js?v=" "$tmp/app.js" || { echo "app.js의 js/model3d.js 주소를 찾지 못했습니다"; exit 1; }
grep -q "const OFFLINE = true;" "$tmp/app.js" || { echo "app.js의 OFFLINE을 켜지 못했습니다"; exit 1; }
# app.js 내용이 바뀌었으니(fac.js 버전) index.html의 app.js 버전은 고친 사본의 해시로
appv=$(git hash-object "$tmp/app.js" | cut -c1-10)
sed -i -E "s#\"js/app\.js\?v=[0-9a-f]+\"#\"js/app.js?v=$appv\"#" "$tmp/index.html"

# sw.js(인터넷 없이 보기): 담을 파일 목록을 채운다 — index.html이 부르는 주소(?v= 포함) + 나중에 받는 두 파일 + 글꼴·작은 그림
{
  echo ""
  grep -oE '(href|src)="[^"#]+"' "$tmp/index.html" | sed -E 's/^(href|src)="//; s/"$//' | grep -v '^http'
  echo "data/fac.js?v=$(hv data/fac.js)"
  echo "js/model3d.js?v=$(hv js/model3d.js)"
  git ls-tree -r --name-only "$base" -- fonts img | grep -E '\.(woff2|jpg|png|svg|webp)$' | grep -v 'icon-maskable\|icon-512'
} | sort -u > "$tmp/core"
grep -q '^js/app.js?v=' "$tmp/core" || { echo "sw.js에 담을 목록이 이상합니다"; exit 1; }
list=$(sed "s/.*/'&'/" "$tmp/core" | paste -sd, -)
build=$( { cat "$tmp/core"; git hash-object "$tmp/index.html"; git ls-tree -r "$base" -- fonts img manifest.webmanifest; hv sw.js; } | git hash-object --stdin | cut -c1-10)
git show "$base:sw.js" | sed "s#^const BUILD = '';#const BUILD = '$build';#; s#^const CORE = \[\];#const CORE = [$list];#; s#^const IMG = .*#const IMG = { fig: '$(hv fig)', 'pdf-img': '$(hv pdf-img)' };#" > "$tmp/sw.js"
grep -q "^const BUILD = '$build';" "$tmp/sw.js" && grep -q "^const CORE = \['" "$tmp/sw.js" || { echo "sw.js를 채우지 못했습니다"; exit 1; }

export GIT_INDEX_FILE="$tmp/index"
git read-tree "$base"
git update-index --add --cacheinfo "100644,$(git hash-object -w "$tmp/sw.js"),sw.js"
git update-index --cacheinfo "100644,$(git hash-object -w "$tmp/index.html"),index.html"
git update-index --cacheinfo "100644,$(git hash-object -w "$tmp/app.js"),js/app.js"
tree=$(git write-tree)
unset GIT_INDEX_FILE
if [ "$1" = "--dry" ]; then mkdir -p "$out"; git archive "$tree" | tar -x -C "$out"; echo "시험 사본: $out (담을 파일 $(wc -l < "$tmp/core")개, BUILD $build)"; exit 0; fi

ver=$(git rev-parse --short HEAD)
parent=$(git rev-parse -q --verify refs/remotes/origin/gh-pages || true)
msg="Publish web/ from $ver"
if [ -n "$parent" ]; then
  [ "$(git rev-parse "$parent^{tree}")" = "$tree" ] && { echo "gh-pages는 이미 최신"; exit 0; }
  commit=$(git commit-tree "$tree" -p "$parent" -m "$msg")
else
  commit=$(git commit-tree "$tree" -m "$msg")
fi
git push origin "$commit:refs/heads/gh-pages"
git fetch -q origin gh-pages
echo "gh-pages = $(git rev-parse --short "$commit") (파일별 캐시 버전)"
