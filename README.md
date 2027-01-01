# 스무 번째 겨울 (가제)

야구단 단장으로 스무 해를 사는 게임. 지금은 다섯 해를 할 수 있다. 결말은 정해져 있지 않다.
기록, 스카우트, 가까운 사람의 말을 견줘 선수의 진짜 모습을 짐작하고 계약한다.

`index.html`을 브라우저로 열면 바로 된다. 설치할 것은 없다.

| 파일 | 하는 일 |
|---|---|
| `data.js` | 선수 여섯 명과 글. 사람마다 진짜 모습이 셋이다 |
| `rules.js` | 화면과 상관없는 규칙. 씨앗이 같으면 같은 겨울 |
| `sim.js` | 시즌 엔진. 720경기를 타석마다 계산한다 |
| `season.js` | 달마다의 신문, 장면, 결정, 가을야구 (`docs/SEASON.md`) |
| `career.js`, `lines.js` | 해가 넘어가는 규칙과 둘째 해부터의 글 (`docs/CAREER.md`) |
| `ui.js`, `index.html` | 화면 |
| `park-clear.webp`, `park-game.webp`, `park-rain.webp` | 야구장 그림(빈 구장, 관중이 찬 밤, 비 오는 날) |
| `play/` | 경기 장면 영상과 마지막 장면 그림 |
| `ball.webp`, `bolt.webp` | 야구공, 번개 |
| `art/` | 그림과 영상을 Blender로 만드는 코드(`pip install bpy`). `park.py` 구장, `play.py` 경기 장면, `extras.py` 공과 번개, `all.sh` 장면 전부 |
| `docs/PLAN.md` | 기획안 |
| `docs/DESIGN.md` | 디자인 기조 (기획자 작성, 6장은 화면의 말) |

## 시험
```
node tests/season.cjs    # 리그 기록, 선수 성적, 읽는 단장과 찍는 단장, 글과 경기 장면
node tests/play.cjs      # 무작위로 23판 (Playwright 필요, 화면은 shots/에 남는다)
node tests/lives.cjs     # 다섯 해를 다섯 성격으로 살려 본다
node tests/stats.cjs     # 선수 기록이 계산과 맞는지
node tests/design.cjs    # 글자·간격·대비·키보드·200% 글자
```
