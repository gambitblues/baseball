# 백 번의 겨울 — 작업 안내

야구단 단장으로 사는 게임. 바닐라 JS, 빌드 도구 없음. 기획은 `docs/PLAN.md`.

## 정해진 것
- 재판 게임(the-verdict)과 별개다. 역할은 단장만 한다.
- 답과 게임 글은 쉬운 한국어로. **야구 용어와 기록은 풀어 쓰지 않는다.** 선수의 진짜 모습은 겨울이 끝나기 전에 화면에서 말하지 않는다.

## 시즌
`docs/SEASON.md`를 따른다. 신문과 장면은 계산된 경기에서만 가져온다. 능력치나 확률을 고치면 `tests/season.cjs`를 돌린다.

## 여러 해
`docs/CAREER.md`를 따른다. **결말을 글로 써 두지 않는다.** 새 일을 넣으면 `remember()`로 남기고, 마지막 화면은 그 기록만 읽는다. 고치면 `tests/lives.cjs`를 돌린다.

## 디자인: 기획자의 `docs/DESIGN.md`가 기본이다
파일이 길다. 1~4장과 6장(화면의 말)을 읽고 패턴 사전은 필요한 절만 찾는다. 이 게임에서 쓰는 값:
- 핵심 행동 하나: **들은 말을 견줘 계약을 정한다.** 이걸 돕지 않는 장식은 넣지 않는다.
- 글자 다섯 단계 `--t1`~`--t5`(13·16·20·24·32), 간격 `--s1`~`--s6`(8의 배수). 야구장 위의 작은 표시만 간격 예외다.
- 색은 역할 이름(`--source`, `--accent`, `--signed`…)으로 쓰고 글자 대비 4.5 이상. 상태는 색만이 아니라 글이나 모양으로도 알린다.
- 게임 글을 쓰거나 고치면 6장대로 쓴다. 어려운 말과 겹치는 말은 `tests/design.cjs`가 막는다(새로 찾은 어려운 말은 `HARD`에 더한다).
- 되돌릴 수 없는데 실수로 누르기 쉬운 것만 한 번 더 묻는다.
- 화면이 바뀌면 키보드 위치를 새 제목으로 옮긴다(`ui.js` draw).
- 색은 셋: 배경 `#F3F3F3`, 글자와 주요 요소 `#545556`, 포인트 `#DCD1B7`(글자색으로 쓰지 않는다).
- **3D 작업 순서(기획자 확정): 모델링 → 바탕색 → 질감 → 재질 → 조명 → 폭포와 물안개 → 폭풍 → 후처리.** 구장은 `art/park.py`, 경기 장면은 `art/play.py`. 휴대폰을 위해 실시간 3D 대신 미리 그린 그림과 영상을 쓴다.
- 경기 장면은 `season.js`의 `CLIP`이 실제 일어난 일에서 고른다(-h 우리 수비, -a 우리 공격). `tests/season.cjs`가 글과 장면이 다르면 막는다. 새 장면은 `python3 art/play.py k-h 8 0.5,1.4,2.6`으로 몇 순간만 먼저 본다.
- 야구장은 `art/park.py`가 만든다(원본 `art/*.blend`). 카메라를 바꾸면 `art/spots.json`의 자리를 `data.js`의 x, y로 옮긴다. 눈 덮인 구장은 쓰지 않는다. 비는 7월 경기 날에만 온다.

## 고친 뒤
`node tests/season.cjs`, `node tests/lives.cjs`, `node tests/play.cjs`, `node tests/design.cjs`를 모두 통과시키고 390px 화면을 눈으로 본다.

- 세계 리그는 `world.js`, 지명·외국인·포스팅은 `abroad.js`. 규칙은 `docs/WORLD.md`, 기록의 범위는 `docs/DATA.md`. 고치면 `node tests/world.cjs`와 `node tests/real.cjs`.

- 구단 조직은 `club.js`(규칙)·`club_data.js`(글)·`office.js`(화면). `docs/CLUB.md`를 먼저 읽고, 고치면 `node tests/club.cjs`.

- 선수단(연봉, 군대, 육성선수, 2차 드래프트)은 `squad.js`와 `docs/SQUAD.md`.

- **시작은 `found.js`의 출범 드래프트 하나뿐이다.** 팀마다 다른 첫해를 만들지 않는다. 시험은 `tests/boot.cjs`의 `boot(씨앗, 팀)`으로 첫해를 만든다.
- 트레이드·외국인 계약 `trade.js`(docs/TRADE.md), 역사와 상 `history.js`(docs/HISTORY.md), 팀의 색깔 `style.js`(docs/STYLE.md), 얼굴과 옷 `face.js`. 시험은 `tests/trade.cjs`, `tests/history.cjs`.
- **열여섯 팀, 두 리그**(docs/LEAGUE.md). 팀 수를 숫자로 적지 말고 `NT`를 쓴다. 순위(`Sim.rank`)는 그 리그 안의 순위이고 3위까지 가을야구다. 일정·구장·라이벌을 고치면 `node tests/league.cjs`.
- **숨은 능력치**(docs/SOUL.md)는 숫자도 이름도 화면에 쓰지 않는다. 곁에서 본 사람의 말로만 나온다.
- 구장 그림은 `art/cities.sh`(4코어에서 30분쯤). `parks.json`과 `league.js`의 숫자를 함께 고친다.
- **시간**(docs/TIME.md): 비시즌은 한 주, 시범경기부터 가을야구는 하루. 시작하는 해는 `data.js`의 `Y0`, 몇 해를 사는지는 `career.js`의 `LIMIT`(시험은 `YEARS=5`). 연도를 숫자로 적지 않는다.
- 새로 생긴 일은 기사(`media.js`)로도 나가게 한다. 기록은 `rec.js`, 돈은 `fin.js`, 대화는 `talk.js`, 캠프는 `camp.js`.
- **사람**(docs/PEOPLE.md): 사진은 열여섯 구단의 선수·코치·프런트와 기자에게만. 얼굴은 id에서, 옷은 소속에서 나온다. 나이·은퇴·영구결번·전당은 `folk.js`, 고치면 `node tests/people.cjs`.
- `tests/play.cjs`는 길어서 `0`~`4` 다섯 부분으로 나눠 돌린다.
- **디자인은 다른 쪽에서 맡는다**(2027-01-01 기획자). 넘기는 문서는 `docs/DESIGN_HANDOFF.md`. `skin.css`, `art-pack.js`, `photos/`, `parks/`, `play/`는 그쪽 것이라 부탁받지 않으면 모양을 바꾸지 않는다. 새 화면은 이미 있는 class로 만들고, 꼭 필요한 새 class만 더한다. 받은 파일은 `node tests/art.cjs`와 `tests/design.cjs`로 본다.
- **다섯 세대**(docs/GENERATION.md): 한 단장이 20년, 다섯 단장이 100년. 해마다 커지는 값을 만들지 않는다(`fin.js` `lift`). 단장 개인의 일은 `s.g0` 뒤의 것만 센다(`Gen.log`). 고치면 `node tests/gen.cjs 3 10`. `tests/design.cjs`는 `0`, `1` 두 부분으로 나눠 돌린다.
- 서울 네 팀은 화면에서 '서울 타이거즈'처럼 부르고 연고는 구로 보인다. 안의 열쇠는 연고 이름 그대로이며 `Lg.show`가 화면 직전에 바꾼다(docs/LEAGUE.md). 중계권료는 전액 균등 배분이다.
- **디자인 합치기**: 디자이너는 `design` 브랜치에 올린다. 일을 시작하기 전과 올리기 전에 `git fetch`로 `origin/design`과 `origin/main`에 새 커밋이 있는지 본다. 합칠 때는 `node tests/handoff.cjs origin/design` → `git merge` → `tests/art.cjs`·`design.cjs`·`play.cjs` → `tests/shots.cjs`로 앞뒤를 눈으로 본다. 디자인 파일은 디자이너 것을, 규칙과 글은 main 것을 지킨다. `main`에 바로 올라왔으면 되돌리지 말고 같은 검사를 한 뒤 이어서 한다. 강제로 밀지 않는다.
- 게임, 글, 문서에 무엇을 본보기로 했는지 적지 않는다(기획자). 사용 조건이 있는 자료만 `NOTICE.md`에 적는다.
- **검수에 API 키를 쓰지 않는다(기획자).** Codex는 ChatGPT 계정으로 로그인해서만 돌린다(`codex login --device-auth`). `api.openai.com`으로 직접 보내지 않는다.
- 2027-01-01 전체 검수에서 고친 것은 `node tests/fixed.cjs`가 지킨다. 팀 기록은 `Sim.club`으로 센다(옮긴 선수는 그 팀에서 뛴 만큼만).
- 2027-01-01 `design-broadcast`를 `main`에 합쳤다(기획자 확인). 실행과 사용자 테스트는 `main`과 `design-broadcast`가 같다. 색과 글꼴은 이제 디자인 쪽 `skin.css`를 따른다. 한 줄이 아주 길어서 코드가 겹치면 낱말 단위로 합친다.
- 링크(아티팩트)에 올릴 때는 `node tests/pack.cjs 나갈폴더`로 묶은 것을 올린다. 사진 800여 장이 묶음 여덟 개가 된다.
- **저장**: 하는 판은 누를 때마다 localStorage에, 따로 남기는 칸 셋은 IndexedDB(`saves.js`)에. 새로 열면 처음 화면(이어하기·새로 하기·불러오기), 같은 탭에서 새로고침하면 하던 화면 그대로다. 하던 판이 사라지는 단추는 반드시 먼저 묻는다.
- **앱처럼 쓰기**: 홈 화면 아이콘·주소창 없는 화면·인터넷 없이 열기는 `node tests/pack.cjs <폴더>`로 만든 폴더를 https 주소 맨 위(다른 사이트 틀 안이 아닌 곳)에 올렸을 때만 켜진다. 아티팩트 링크 안에서는 조용히 쉰다. 앱 모양은 `app.css`에만 쓴다(디자이너의 `skin.css`와 나눈다). 새 화면을 만들면 닫는 단추를 `btn('pg:…','…','','main')`이나 `back`·`cancel`로 두어야 뒤로 가기가 먹는다.
- **공개 배포**: 저장소는 2027-01-01에 기획자가 공개로 바꿨다. 놀이 주소는 `gambitblues.github.io/baseball`이고, `sh tests/pages.sh`가 `tests/pack.cjs`로 만든 폴더만 `gh-pages` 브랜치에 올린다. 누구나 볼 수 있으니 이메일, 비밀 값, 참고한 곳을 파일이나 커밋 이름에 적지 않는다.
- **기록 화면의 그림**: `stats.js`(그리기)와 `stats.css`(모양). 순위표의 최근 열 경기는 `G.teams[].f`(승 W, 패 L, 무 D 열 글자)에서 나오고 `Sim.game`이 적는다. 색만으로 가르지 않고 모양과 글을 함께 쓴다. 코치가 매긴 능력처럼 어림인 값은 어림이라고 적는다. 320px에서 모든 열이 보여야 한다.
- 남부리그의 여덟째 연고지는 제주다(2027-01-01 기획자, 목포에서 바꿈). 옛 판에 남은 이름은 `ui.js`의 `renamed`가 읽을 때 바꾼다.
- **중계**: 정규시즌의 하루는 결정적 장면 넷이나 다섯 개를 이닝 순서로 보여 준다(2027-01-01 기획자). 고르는 곳은 `season.js`의 `scenes`, 이어 트는 곳은 `broadcast.js`의 `seq`. 가을야구는 아홉 장면까지, 여러 날을 넘기면 그동안의 장면 여섯(`Year.reel`). 배트 불빛과 타격 순간의 고리·파편은 넣지 않는다.
- **버전**: `data.js`의 `VERSION` 하나. 처음 화면 아래에 나온다. 1.0은 2027-01-01. 놀이 주소에 새로 올릴 때 함께 올린다(고침 1.0.1, 새 기능 1.1).
- **구종**: 투수마다 서너 개, `found.js`의 `arsenal`이 처음 볼 때 정해 `p.pk`에 적고 평생 바꾸지 않는다. 선수 카드와 중계가 같은 것을 쓴다. 경기 결과에는 영향이 없다. 구종을 더하면 `parks/ReplayPhysics.js`와 `ReplayDirector.js`에도 같은 열쇠와 속도를 넣는다.
- **문자중계**(2027-01-02 기획자): '경기를 본다'를 누르면 결과를 가린 채 타석마다 한 줄씩 나오고, 큰 장면 네다섯 개(가을야구 아홉)에서 중계 화면이 뜬다. `Sim.game`이 타석 기록 `pb`를 남기고 `live.js`가 읽는다. 보는 동안은 `s.se.watch`(가을은 `s.ps.watch`)이고 `Broadcast`는 `solo`로만 튼다. 장면은 이길 확률을 크게 바꾼 것부터 고른다.
- **외부 자료**: 기획자가 준 타석 기록 원본은 공개 저장소에 올리지 않는다. 계산한 비율만 쓴다(`docs/DATA.md`).
