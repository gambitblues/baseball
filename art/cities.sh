#!/bin/sh
# 구장 열여섯 곳의 그림을 모두 다시 만든다. 돔구장에는 비 오는 그림이 없다
cd "$(dirname "$0")" || exit 1
for c in 강남 잠실 용산 동대문 인천 수원 원주 대전 광주 전주 대구 부산 울산 창원 나주 목포; do echo "$c game"; echo "$c clear"; case $c in 강남|용산|인천|원주|부산) ;; *) echo "$c rain";; esac; done | xargs -P 2 -I{} sh -c 'python3 city.py {} 900 28 2>&1 | grep -E "Error|line [0-9]"; echo "{}"'
