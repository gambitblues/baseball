# 스무 번째 겨울 (가제)

야구단 단장으로 스무 해를 사는 게임. 지금은 첫 시제품 '겨울 한 번'이다.
기록, 스카우트, 가까운 사람의 말을 견줘 선수의 진짜 모습을 짐작하고 계약한다.

`index.html`을 브라우저로 열면 바로 된다. 설치할 것은 없다.

| 파일 | 하는 일 |
|---|---|
| `data.js` | 선수 여섯 명과 글. 사람마다 진짜 모습이 셋이다 |
| `rules.js` | 화면과 상관없는 규칙. 씨앗이 같으면 같은 겨울 |
| `ui.js`, `index.html` | 화면 |
| `park-clear.webp`, `park-rain.webp` | 야구장 그림(맑은 밤, 비 오는 날) |
| `art/park.py` | 야구장을 Blender로 만드는 코드. `pip install bpy` 뒤 `python3 art/park.py clear 1200 32` |
| `docs/PLAN.md` | 기획안 |
| `docs/DESIGN.md` | 디자인 기조 (기획자 작성, 6장은 화면의 말) |

## 시험
```
node tests/balance.cjs   # 읽는 단장이 찍는 단장보다 한 계단 넘게 위인지
node tests/play.cjs      # 무작위로 23판 (Playwright 필요, 화면은 shots/에 남는다)
node tests/stats.cjs     # 선수 기록이 계산과 맞는지
node tests/design.cjs    # 글자·간격·대비·키보드·200% 글자
```
