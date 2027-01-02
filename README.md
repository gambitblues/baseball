# 백 번의 겨울

야구단 단장으로 스무 해를 사는 게임. 지금은 다섯 해를 할 수 있다. 결말은 정해져 있지 않다.
기록, 스카우트, 가까운 사람의 말을 견줘 선수의 진짜 모습을 짐작하고 계약한다.

`index.html`을 브라우저로 열면 바로 된다. 설치할 것은 없다.

| 파일 | 하는 일 |
|---|---|
| `data.js`, `rules.js` | 구단 이름, 씨앗이 같으면 같은 겨울이 나오는 규칙 |
| `league.js` | 두 리그, 일정, 라이벌, 구장 (`docs/LEAGUE.md`) |
| `soul.js` | 화면에 나오지 않는 성격 (`docs/SOUL.md`) |
| `sim.js` | 시즌 엔진. 1,152경기를 타석마다 계산한다 |
| `found.js` | 출범 드래프트와 포지션 바꾸기 (`docs/FOUND.md`) |
| `season.js`, `career.js`, `lines.js` | 한 해의 흐름, 해가 넘어가는 규칙, 글 (`docs/SEASON.md`, `docs/CAREER.md`) |
| `club.js`, `club_data.js`, `squad.js` | 구단 조직과 선수단 (`docs/CLUB.md`, `docs/SQUAD.md`) |
| `trade.js`, `abroad.js`, `world.js` | 트레이드, 외국인과 신인, 다른 리그들 (`docs/TRADE.md`, `docs/WORLD.md`) |
| `days.js`, `daily.js`, `camp.js` | 달력, 하루와 한 주, 캠프와 시범경기 (`docs/TIME.md`, `docs/CAMP.md`) |
| `rooms.js`, `talk.js`, `media.js`, `fin.js`, `rec.js` | 오피스, 단장실 대화, 언론, 살림, 기록실 (`docs/OFFICE.md`, `docs/MEDIA.md`, `docs/MONEY.md`) |
| `broadcast.js`, `panels.js`, `reactions.js` | 경기 중계 컷, 방 배경, 표정 (디자인 쪽) |
| `app.js` `app.css` `sw.js` `app.webmanifest` `icons/` | 휴대폰에서 앱처럼: 홈 화면 아이콘, 뒤로 가기, 인터넷 없이 열기 |
| `move.js` | 저장을 파일이나 글자로 바꿔 다른 기기로 옮기기 |
| `field.js` | 감독이 정하는 라인업과 등말소, 캠프, 감독과의 미팅 (`docs/FIELD.md`) |
| `turn.js` `home.css` | 단장실에서 밀어서 옆방으로, 종이 넘기기 |
| `live.js` `live.css` | 문자중계, 이길 확률의 흐름 |
| `we.js` `shape.js` | 이길 확률 표, 볼카운트와 투구 수 |
| `stats.js` `stats.css` | 기록 화면의 그림: 최근 열 경기, 가을야구 선, 순위 막대, 이달 요약, 리그 안 자리 |
| `saves.js` | 저장 칸 셋. 이어하기와 새로 하기는 `ui.js`의 `keep` |
| `nod.js` | 60억 이상 계약의 구단주 재가 (`docs/MONEY.md`) |
| `gen.js`, `texts.js` | 다섯 세대를 잇는 규칙, 더한 글 (`docs/GENERATION.md`) |
| `resume.js` | 코치와 직원의 이력 (`docs/PEOPLE.md`) |
| `folk.js` | 등번호, 영구결번, 감독 경력, 기자, 구단 직원 (`docs/PEOPLE.md`) |
| `style.js`, `history.js`, `face.js` | 팀의 색깔, 구단 역사, 얼굴과 옷 (`docs/STYLE.md`, `docs/HISTORY.md`) |
| `ui.js`, `office.js`, `index.html` | 화면 |
| `skin.css`, `art-pack.js`, `photos/` | 모양과 인물 그림. 디자인 쪽이 맡는다 (`docs/DESIGN_HANDOFF.md`) |
| `parks/` | 도시마다 다른 구장 그림(빈 구장, 경기 날, 비 오는 날) |
| `play/` | 경기 장면 영상과 마지막 장면 그림 |
| `ball.webp`, `bolt.webp` | 야구공, 번개 |
| `art/` | 그림과 영상을 Blender로 만드는 코드(`pip install bpy`). `park.py`·`city.py` 구장, `cities.sh` 구장 열여섯 곳 전부, `play.py` 경기 장면, `extras.py` 공과 번개, `all.sh` 장면 전부 |
| `docs/PLAN.md` | 기획안 |
| `docs/DESIGN.md` | 디자인 기조 (기획자 작성, 6장은 화면의 말) |

## 시험
```
node tests/league.cjs    # 일정, 라이벌, 구장, 가을야구, 숨은 능력치
node tests/gen.cjs 3 10  # 다섯 세대: 돈, 기억, 구단주, 글의 되풀이
node tests/box.cjs       # 박스스코어를 더하면 점수판과 같은지
node tests/dh.cjs        # 지명타자를 방망이로 고르는지
node tests/lineup.cjs    # 뎁스차트의 라인업이 실제 타순과 같은지
node tests/star.cjs      # 드래프트: 지명 순서와 별표
node tests/scout.cjs     # 감독과 코치 찾기: 한 줄 평과 정렬
node tests/calbox.cjs    # 달력에서 치른 경기를 누르면 박스스코어가 열리는지
node tests/app.cjs       # 앱처럼 쓰기
node tests/move.cjs      # 저장 옮기기
sh tests/pages.sh        # 공개 주소에 올리기
node tests/press16.cjs   # 어느 팀을 맡아도 기자 질문이 나오는지
node tests/wind.cjs      # 바람이 센 구장
node tests/plays.cjs     # 한 경기의 장면 넷에서 여섯, 점수 난 장면이 빠지지 않는지
node tests/quiet.cjs  # 오류 없이 결과만 틀리던 것들(드래프트, 지명권, 팀 기록 합)
node tests/title.cjs  # 우승 장면이 한국시리즈 마지막 경기에만 붙는지
node tests/stage.cjs  # 지명과 영구결번 은퇴식
node parks/checkSmooth.cjs  # 동작이 바뀔 때 몸이 튀지 않는지
node parks/checkWall.cjs    # 외야수가 펜스를 뚫지 않는지
node parks/checkFacing.cjs  # 던지고 받는 선수가 공 쪽을 보는지
node tests/pitch.cjs     # 투수마다 정해진 구종
node tests/we.cjs        # 이길 확률과 WPA. --write면 표를 새로 만든다
node tests/resume.cjs    # 이력이 나이와 시대에 맞는지, 추천 후보의 지금 자리
node tests/field.cjs     # 감독의 눈, 미팅, 등말소, 캠프
node tests/draft.cjs     # 추천, 예상 성적이 실제와 맞는지
node tests/aging.cjs     # 언제 꺾이는지, 늦게 꽃핀 선수
node tests/hands.cjs     # 던지는 손, 좌우 상성, 드래프트의 한 줄 설명
node tests/turn.cjs      # 단장실과 밀기
node tests/watch.cjs     # 경기를 본다: 승부처 예고와 중계 화면
node tests/live.cjs      # 문자중계
node tests/saves.cjs     # 이어하기, 새로 하기, 저장 칸
node tests/fixed.cjs     # 전체 검수에서 고친 문제가 다시 생기지 않는지
node tests/nod.cjs       # 구단주 재가: 종류와 믿음에 따라 답이 다른지
node tests/people.cjs    # 스무 해 동안의 나이, 인원, 영구결번, 명예의 전당
node tests/real.cjs      # 기록이 정해 둔 범위 안에 있는지
node tests/season.cjs    # 글과 경기 장면이 같은 일인지, 승패표
node tests/world.cjs     # 고교·NPB·AAA·MLB
node tests/club.cjs      # 구단 조직, 2군, 뎁스차트
node tests/trade.cjs     # 기울어진 거래가 안 되는지
node tests/history.cjs   # 상이 성적 순서인지, 감독의 야구에 정답이 없는지
node tests/lives.cjs all 5  # 다섯 해를 다섯 성격으로 살려 본다
node tests/play.cjs      # 무작위로 눌러 보기 (Playwright 필요)
node tests/handoff.cjs origin/design  # 디자이너가 올린 것을 합치기 전에
node tests/shots.cjs 이름  # 모든 화면을 찍어 shots/에 모은다
node tests/art.cjs       # 그림 꾸러미에 빠진 것이 없는지
node tests/design.cjs    # 글자·간격·대비·키보드·200% 글자
```
