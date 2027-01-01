# 디자인 쪽에 넘기는 문서

게임 규칙과 글은 그대로 두고 모양만 바꿀 수 있게 나눠 두었다. 빌드는 없다. `index.html`을 브라우저로 열면 바로 보인다.

## Git에 올리는 방법
**`design`(그림과 모양만) 또는 `design-broadcast`(화면 코드까지)에 올린다. `main`에는 바로 올리지 않는다.** 개발 쪽이 검사하고 합친다. 그래야 서로의 작업이 지워지지 않는다.
```
git fetch origin && git switch design-broadcast     # 처음 한 번
git merge origin/main                     # 일을 시작할 때마다. 새 화면이 생겼을 수 있다
# 아래 표의 파일만 고친다
git add -A && git commit -m "무엇을 바꿨는지" && git push origin design-broadcast
```
- 한꺼번에 다 하지 않아도 된다. 팀 하나, 화면 하나씩 올려도 게임은 돌아간다.
- `skin.css`의 class, id, 변수(`--t1` 같은 것) 이름은 지우거나 바꾸지 않는다. 안 쓰는 것처럼 보여도 나중 화면에서 쓴다.
- 지금 모든 화면을 한꺼번에 보려면 `node tests/shots.cjs before`. 바꾼 뒤 `node tests/shots.cjs after`를 돌려 `shots/` 안의 두 폴더를 견준다. 화면은 마흔 장이 넘고, 폭을 바꾸려면 뒤에 `1100`처럼 적는다.

## 디자인 쪽이 고치는 파일
| 파일 | 무엇 |
|---|---|
| `skin.css` | 화면 모양 전부. 맨 위 `:root`에 색, 글자 크기, 간격이 모여 있다 |
| `art-pack.js` | 인물 그림이 몇 장 있는지 적는 곳 |
| `photos/face/`, `photos/wear/` | 얼굴, 옷과 모자 |
| `parks/` | 구장 16곳 |
| `play/` | 경기 장면 14가지 |
| `ball.webp`, `bolt.webp` | 공, 번개 |

`broadcast.js`(경기 중계 컷), `panels.js`(방 배경과 화면 분위기), `reactions.js`(표정)도 디자인 쪽이 맡는다. 셋 다 보여 주기만 하고 달력, 난수, 세이브를 바꾸지 않는다.

그 밖의 `.js`는 규칙과 글이다. 화면 구조(HTML)를 바꿔야 하면 `ui.js`, `office.js`, `rooms.js`, `daily.js`에 있으니 먼저 알려 준다. `data-a`와 `id`는 단추가 일하는 이름이라 바꾸면 게임이 멈춘다. 지금 쓰는 class 이름을 지우지 않고 `skin.css`에서 모양만 바꾸는 것이 제일 안전하다.

정해진 것: 색은 `#F3F3F3`, `#545556`, `#DCD1B7`. 베이지는 글자색으로 쓰지 않는다. 기준은 `docs/DESIGN.md`.

## 인물 그림
옷 → 얼굴 → 모자 → 등번호 순서로 겹친다. **그래서 팀을 옮기면 옷만 바뀌고 얼굴은 그대로다.** 모두 정사각형 400×400, 배경이 투명한 webp이고 눈과 어깨 위치를 전부 똑같이 맞춘다.

**얼굴** `photos/face/<갈래>-<번호 세 자리>-<나이대>.webp`, 예: `km-001-a.webp`
| 갈래 | 누구 |
|---|---|
| `km` | 한국 남자(선수, 코치, 직원, 기자) |
| `kf` | 한국 여자(프런트, 기자) |
| `fm` | 외국인 선수 |
| `am` | 일본·대만 선수 |

나이대는 `a` 20대까지, `b` 30~40대, `c` 50~60대. 번호가 같으면 같은 사람이 나이 든 모습이어야 한다. 모자를 벗은 머리로 그린다.

**옷** `photos/wear/<이름>.webp`
- 구단마다 셋: `<글자>-uni`(유니폼), `<글자>-train`(훈련복), `<글자>-cap`(모자). `uni`에는 등번호 자리를 비워 둔다.
- 모두 함께: `office`(프런트), `suit`(구단주), `plain`(기자).
- 서울 네 팀(서울 타이거즈, 스왈로즈, 팔콘스, 팬서스)은 아래에서 연고로 적었다.
- 글자: 강남 T, 잠실 S, 용산 F, 동대문 N, 인천 L, 수원 P, 원주 B, 대전 W, 광주 G, 전주 H, 대구 E, 부산 D, 울산 O, 창원 R, 나주 A, 제주 K.

**켜는 법**: `art-pack.js`에 얼굴 수, 나이대, 옷 이름을 적는다.
```js
faces: {km: 240, kf: 40, fm: 60, am: 20}, ages: ['a', 'b', 'c'], wear: ['T-uni', 'T-train', 'T-cap', ..., 'office', 'suit', 'plain']
```
- 비어 있거나 그 팀 옷이 아직 없으면 지금의 그린 얼굴이 나온다. 한 팀씩 넣어도 된다.
- 사람이 사진보다 많으면 같은 얼굴이 여러 번 나온다. 한때에 사진이 있는 사람은 선수 1,000명쯤, 코치와 프런트 460명쯤, 기자 100명이다.
- **얼굴 수는 처음에 정하고 바꾸지 않는다.** 수가 바뀌면 진행 중인 게임의 얼굴이 모두 섞인다.
- 등번호 자리는 `number`, 글씨 모양은 `skin.css`의 `.ph .no`.

사진이 없는 사람(고교생, 계약 전 외국인, 일반 직원, 팀이 없는 사람)은 회색 실루엣이다. `face.js`의 `blank`.

## 구장과 장면
- 구장: `parks/<이름>-game|clear|rain.webp`, 900×1170. 돔은 `rain`이 없다. FA 시장에서 선수 얼굴이 그라운드 위에 놓이므로 **홈, 마운드, 베이스의 위치를 지금 그림과 맞춘다.**
- 강남 tower, 잠실 river, 용산 rail, 동대문 gate, 인천 harbor, 수원 castle, 원주 peak, 대전 science, 광주 ridge, 전주 hanok, 대구 sun, 부산 bridge, 울산 whale, 창원 crane, 나주 pear, 제주 islands.
- 장면: `play/<이름>.mp4`, `.webm`, `.webp`(마지막 장면), 736×544, 소리 없음. 이름 끝의 `h`는 우리 수비, `a`는 우리 공격. 지금은 모든 팀이 같은 영상이다.

## 넣은 뒤 확인
```
node tests/handoff.cjs design   # 디자인 파일만 바뀌었는지, 이름이 사라지지 않았는지
node tests/art.cjs       # 빠진 파일, 크기, 얼굴이 유지되는지
node tests/broadcast.cjs && node tests/reactions.cjs   # 중계 컷과 표정이 실제 경기와 말에 맞는지
node tests/spots.cjs     # FA 선수 단추가 어느 폭에서도 잘리지 않는지
node tests/design.cjs    # 글자 크기, 대비, 간격, 키보드, 200% 글자
```

## 제주 시호크스와 중계 그림
- 시호크스는 K와 islands 파일명을 계속 쓴다. 연고지 이름은 게임 자료에서 제주로 바꿨고, 예전 저장에 남은 옛 이름은 읽을 때 제주로 고친다(`ui.js`의 `renamed`). `ART.location`은 그 뒤에 남은 것이 있을 때를 위한 안전망이다.
- 16개 구장의 전경과 타석용 배경은 WebP에 조명과 관중을 미리 그려 넣는다. 타석 배경 위쪽의 투명 영역은 타자와 전광판이 보이는 자리다. 돔 5곳에는 우천 배경이 없다.
- 중계 때 배트와 공의 마모, 타르, 로진은 broadcast.js에서 그린다. 경기 결과나 저장값을 바꾸지 않는다. 선수별로 같은 위치에 자국이 남도록 장비별 시드를 쓴다.

## 중계 구장 16곳

- `parks/stadiumConfigs.js`의 키는 리그의 `look`과 같다. 좌측부터 우측까지 거리 다섯 개와 펜스 높이는 `league.js`와 일치해야 한다. 중앙 무광판은 #183254 또는 #1B4332만 쓴다.
- `parks/StadiumBuilder.js`가 공통 3D 필드와 관중을 만들고 `parks/backdrops.js`가 지역 원경을 캔버스에 그린다. 구장 전환 시 `loadStadium`이 이전 구장을 해제한다. 렌더러까지 사용을 마치면 `BroadcastRig.dispose()`를 호출한다.
- 기본 타석과 투수 시점은 Three.js로 미리 그려 둔 WebP 두 장을 사용한다. 날씨나 시간대가 달라지면 WebGL2로 다시 그리며 가속이 불가능하면 기본 이미지에 색을 입힌다. 이동하는 선수와 공, 환경 효과는 재생 중 2D로 합성한다. 전경 소개와 수비 컷은 기존 그림을 쓴다.
- 게임 실행에는 설치 과정이 없다. 구장 수정 시에만 별도 경로에 three@0.170.0, esbuild@0.25.12, playwright 및 Chromium을 준비하고 NODE_PATH에 해당 node_modules를 지정한다. 저장소 루트에서 아래 순서로 실행한다. 시스템 Chromium은 CHROMIUM 환경 변수로 지정할 수 있다.

```sh
node parks/buildStadium.cjs
node parks/renderStadium.cjs
node tests/broadcast.cjs
```

한 구장만 다시 그리려면 두 번째 명령 끝에 `islands`처럼 키를 붙인다. 소스와 번들, 변경된 두 시점의 WebP를 함께 올린다.

## SD 선수 리플레이

`parks/BaseballPlayerSuite.js`는 구장과 별개의 투명 WebGL2 레이어다. 선수 모듈을 바꾼 뒤 구장 빌드와 같은 개발 환경에서 `node parks/buildPlayers.cjs`를 실행하고 `parks/players.min.js`도 함께 올린다. 구장 이미지를 다시 구울 필요는 없다.

`broadcast.js`는 재생할 때만 `ReplayPlayers`를 만들고 컷이 끝나거나 건너뛸 때 해제한다. 구단 마크와 유니폼은 ART에서 읽는다. `step`은 초 단위의 프레임 간격을 받아 모션과 효과를 진행한다. 궤적은 중계에서 그린 공의 좌표를 사용한다. 타격과 베이스 터치 이벤트는 연출 전용이며 경기 결과에 관여하지 않는다. 가속 WebGL2나 선수 번들을 사용할 수 없으면 기존 캔버스 중계가 재생된다.

`node tests/broadcast.cjs`로 양손 장비 배치, 모션 이벤트, 히트스톱과 자원 해제를 확인한다.

## 수비 동작 확장

`parks/BaseballFieldingAddon.js`의 `attachFieldingActions(new BaseballJuiceSystem(scene))`은 같은 인스턴스에 다섯 트리거를 등록한다. `motion.play`의 시간축을 사용하므로 별도 갱신 루프는 필요 없다. 포구, 펜스 차기, 베이스 터치, 송구 콜백 좌표는 월드 좌표다. 실패한 포구도 `onCatch(position, false)`를 호출한다.

`parks/FieldingReplay.js`가 기존 선수 모듈을 다시 내보내고 수비 컷을 연결한다. 빌드는 이전과 같이 `node parks/buildPlayers.cjs`로 한다. 선수 원본과 구장 번들은 재생성할 필요가 없다.

| 하이라이트 | 3D 중계 동작 |
|---|---|
| 유격수 땅볼 아웃 | 다이빙 포구 후 빠른 송구 |
| 병살 | 첫 송구, 2루 베이스 터치와 점프 피벗, 1루 송구 |
| 송구 실책 | 높은 송구를 향해 1루수가 점프한 뒤 공이 지나감 |
| 홈런 | 펜스를 딛고 점프한 외야수 위로 타구가 넘어감 |

현재 리그의 자동 하이라이트에는 별도의 점프 포구 성공 기록이 없다. 성공 동작은 모듈에서 `catchSuccess: true`로 확인할 수 있다. 트리거 콜백은 중계 전용이며 경기 결과나 선수 기록을 쓰지 않는다.

## 한 경기에 여러 장면 (개발 쪽에서 넣음)
- 정규시즌의 하루에는 결정적 장면이 넷에서 여섯 개 있다(`season.js`의 `scenes`, `s.se.today.plays`). 무게가 큰 것을 골라 일어난 순서로 늘어놓는다.
- `Broadcast.match(s, page, at)`의 `at`이 몇 번째 장면인지다. 돌려주는 값에 `live`(뒤에 장면이 더 있음), `order`([몇 번째, 모두 몇 개]), 그때의 점수 `score`가 들어 있다.
- `broadcast.js`의 `seq`가 지금 몇 번째인지 기억한다. 결과 컷에서 1.5초 쉬고 다음 장면으로 넘어가고, 둘째 장면부터는 구장과 타석 컷을 건너뛴다. 단추는 끝나기 전에는 마지막 결과로 건너뛰고, 끝난 뒤에는 처음부터 다시 튼다.
- 가을야구는 한 경기에 아홉 장면까지다. 한 주나 한 달을 한꺼번에 넘기면 그동안의 장면 가운데 여섯을 날짜 순으로 보여 준다(`Year.reel`, 장면마다 `d`에 날짜가 있다). `more`는 뒤에 장면이 더 있다는 뜻이고 `live`는 점수판이 아직 경기 중 점수라는 뜻이다. 월말 화면은 예전처럼 한 장면이다.
- 배트에 공이 맞는 순간의 고리와 파편은 넣지 않는다(기획자 결정). `BaseballPlayerSuite.js`의 `triggerContact`와 묶음 파일 `players.min.js`에서 함께 뺐다. 다시 묶을 때 살아나지 않게 해 주세요. 글러브로 잡을 때의 효과는 그대로다.
- 고치면 `node tests/plays.cjs`.
