#!/bin/sh
# 그림과 영상을 모두 다시 만든다 (4코어에서 25분쯤)
cd "$(dirname "$0")/.." || exit 1
for c in ${1:-k-h k-a hr-h hr-a out-h out-a err-h err-a steal-h steal-a safe-h safe-a dp-h block-h}; do python3 art/play.py "$c" 8 2>&1 | grep -E 'KB|Error|line [0-9]'; done
