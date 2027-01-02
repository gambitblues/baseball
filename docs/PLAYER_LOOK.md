# 경기 화면 선수를 표지처럼
목표: 경기 화면(3D)의 선수를 표지 그림(`photos/cover.webp`)에 가깝게 만든다. **1.8.1이 올라간 뒤의 `design-broadcast`에서 시작한다.** 1.8과 1.8.1에서 같은 파일이 많이 바뀐다.

## 무엇이 다른가 (효과가 큰 순서)
| 할 일 | 표지 | 지금 | 고칠 곳 |
|---|---|---|---|
| 빛 | 뒤쪽 조명탑이 머리와 어깨에 금빛 테두리를 만든다 | 고르게 밝아 밋밋하다 | `parks/Look.js`의 `studioLight`, `finish`, `grade` |
| 몸 비율 | 몸통이 통통한 알 모양, 벨트가 두껍다 | 몸통이 작고 벨트가 가늘다 | `parks/Sculpt.js`의 `tailor`, `BaseballPlayerSuite.js`의 `torsoGroup`, `belt` |
| 팔 | 소매에서 손까지 짧은 팔이 이어진다 | 손만 떠 있다 | `BaseballPlayerSuite.js` (새로 만든다, 아래 주의) |
| 얼굴 | 눈이 가늘고 길다. 눈썹은 안쪽으로 내려오는 굵은 사선 | 눈이 둥글고 눈썹이 모자에 가린다 | `createFaceTexture` |
| 재질 | 모자는 천, 피부는 말랑하다. 헬멧만 번들거린다 | 모두 플라스틱처럼 번들거린다 | `Look.js`의 `finish`, 각 `mesh`의 `roughness` |
| 글러브와 마스크 | 가죽 끈, 주름, 굵은 철망 | 단순하다 | `glove`, `catchersMitt`, `mask` |

## 지켜야 하는 것
- **부품 이름과 위치를 바꾸지 않는다.** 몸은 여섯 조각이다: `headGroup`, `torsoGroup`, `leftHand`, `rightHand`, `leftFoot`, `rightFoot`. 모든 동작이 이 조각을 움직인다. 모양은 조각 안에서 바꾼다.
- **팔은 손을 따라가게 한다.** 어깨(몸통)와 손의 위치를 매 장면 읽어 그 사이를 잇는다. 팔이 손을 움직이면 공과 배트가 어긋난다.
- 배트 길이 `BAT`과 손잡이 자리는 그대로 둔다. 공이 맞는 자리가 여기서 계산된다.
- 유니폼 색, 로고, 이름, 등번호는 `art-pack.js`에서 온다. 그림에 직접 그려 넣지 않는다.
- 선수마다 살빛, 머리색, 눈썹, 몸집이 이름에서 정해진다. 한 사람만 예쁘게 맞추지 않는다.
- 배트와 공이 맞을 때 번쩍임, 불꽃, 파편은 넣지 않는다.
- 한 화면에 선수가 열 명 넘게 나온다. 한 명에 삼각형 1만 5천 개 안쪽, 새 그림은 512×512까지. 휴대폰에서 끊기지 않아야 한다.
- 다른 게임의 캐릭터, 로고, 글꼴을 본뜨지 않는다.

## 고치고 확인하기
```sh
node parks/buildPlayers.cjs                 # 묶음 만들기 (three@0.170.0, esbuild@0.25.12)
node parks/previewPlayers.cjs players.png   # 가까이서 네 장
node parks/checkSmooth.cjs                  # 몸이 튀는 곳이 0이어야 한다
node parks/checkFacing.cjs                  # 선수들이 공을 보는지
node parks/checkReplay.cjs                  # 장면 17개가 모두 그려지는지
node tests/broadcast.cjs                    # 공과 배트가 맞는지, 유니폼과 로고
```
소스와 `parks/players.min.js`를 함께 `design-broadcast`에 올린다. 개발 쪽이 전체 검사를 하고 합친다.

순서는 **빛 → 몸 비율과 얼굴 → 재질 → 팔 → 글러브와 마스크**가 좋다. 앞의 둘만 해도 인상이 크게 바뀐다.
