#!/bin/sh
# 공개 주소에 올리기: pack.cjs가 만든 폴더만 gh-pages 브랜치에 올린다. sh tests/pages.sh
set -e
R=$(cd "$(dirname "$0")/.." && pwd); cd "$R"
[ -z "$(git status --porcelain)" ] || { echo "먼저 커밋해 주세요"; exit 1; }
V=$(git rev-parse --short HEAD); W=$(mktemp -d)/w
git fetch -q origin gh-pages; git worktree add -q --detach "$W" "$(git rev-parse FETCH_HEAD)"
trap 'cd "$R"; git worktree remove --force "$W"' EXIT
cd "$W"; git rm -rqf .; node "$R/tests/pack.cjs" "$W" >/dev/null; git add -A
if git diff --cached --quiet; then echo "바뀐 것 없음"; exit 0; fi
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "백 번의 겨울 $V"
git push origin HEAD:refs/heads/gh-pages
