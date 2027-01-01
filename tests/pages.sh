#!/bin/sh
# 공개 주소에 올리기: pack.cjs가 만든 폴더만 gh-pages 브랜치에 올린다. sh tests/pages.sh
set -e
cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain)" ] || { echo "먼저 커밋해 주세요"; exit 1; }
V=$(git rev-parse --short HEAD); D=$(mktemp -d); URL=$(git remote get-url origin)
git fetch -q origin gh-pages 2>/dev/null && git worktree add -q --detach "$D/w" FETCH_HEAD || git worktree add -q --detach "$D/w" HEAD
cd "$D/w"
if git rev-parse -q --verify FETCH_HEAD >/dev/null && [ -f files.json ]; then :; else git checkout -q --orphan pages-first; fi
git rm -rqf . >/dev/null 2>&1 || true
node "$OLDPWD/tests/pack.cjs" "$D/w" >/dev/null
git add -A
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "백 번의 겨울 $V" || { echo "바뀐 것 없음"; cd "$OLDPWD"; git worktree remove --force "$D/w"; exit 0; }
git push origin HEAD:refs/heads/gh-pages
cd "$OLDPWD"; git worktree remove --force "$D/w"; git branch -D pages-first 2>/dev/null || true
