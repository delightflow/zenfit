# 울트라바디 동작 시연 영상 (Three.js)

앱의 운동 화면과 광고에 쓰는 3D 동작 시연 영상을 만드는 도구입니다. 외부 API·키·유료 생성 없이 로컬에서 렌더합니다.

## 구조

| 파일 | 역할 |
|---|---|
| `rig.js` | 3D 사람 모델. 골반·척추·가슴 방향으로 몸통을 놓고, 손목·발목 목표를 2관절 IK로 풀어 팔다리를 만든다 (손발이 바닥에서 미끄러지지 않음) |
| `poses.js` | 동작별 키프레임 27개, 카메라 방향, 소품(의자·벽·문틀·매트·수건) |
| `scene.html` | 조명·바닥·소품, 동작 전체가 들어오도록 카메라 자동 프레이밍, 관절 검사 |
| `render.js` | 프레임별 렌더 → ffmpeg → `assets/demos/<운동ID>.mp4` (960×540, 30fps, 2회 반복) |
| `gen-map.js` | `assets/demos/*.mp4` → `services/exerciseDemos.generated.ts` (앱 연결 목록) |
| `textures/` | 얼굴·상의 이미지를 넣는 자리 (아래) |

## 쓰는 법

```bash
cd tools/exercise-demos
node render.js --check            # IK 도달 오차·바닥 관통 검사 (숫자로)
node render.js --sheet            # 동작별 6장면 콘택트 시트 → out/sheet-<id>.png (눈으로 검수)
node render.js --only squat,lunge # 일부만 렌더
node render.js                    # 전체 렌더
node gen-map.js                   # 앱에 등록
```

필요: Playwright Chromium(WebGL은 SwiftShader로 동작), ffmpeg, `npm i` (three는 devDependency라 앱 번들에 들어가지 않음).

## 새 동작 추가

1. `poses.js`의 `EXERCISES`에 운동 ID(= `data/exercises.ts`의 id)로 키프레임을 추가합니다.
2. `--check`로 `maxErr`(팔다리가 목표에 닿지 못한 거리, m)가 0.01 이하인지, `minY`(바닥 아래로 들어간 깊이)가 -0.01 이상인지 봅니다.
3. `--sheet`로 자세가 실제 동작과 같은지 눈으로 확인한 뒤 렌더합니다. **자세가 틀린 시연은 부상 위험이 있으니 검수 없이 넣지 않습니다.**

## 사람 이미지 입히기 (Codex 등)

`textures/README.md`대로 `face.png`·`top.png`·`colors.json`을 넣고 `node render.js --tex`로 다시 렌더하면 됩니다.
이미지 생성은 이 클라우드 세션에서 할 수 없어서(Codex·ChatGPT 이미지 생성은 대표 PC의 도구), 로컬 세션에서 이미지를 만들어 이 폴더에 넣는 순서를 권합니다.

## 현재 포함된 동작 (27)

푸시업 · 와이드/다이아몬드/인클라인/디클라인 푸시업 · 파이크/인클라인 파이크 푸시업 · 플랭크 · 마운틴 클라이머 · 스쿼트 · 런지 · 글루트 브릿지 · 슈퍼맨 · 엎드려 Y-T-W · 리버스 스노우 엔젤 · 문틀 로우 · 리버스 플랭크 · 월 슬라이드 · 암 서클 · 무릎 굽힌 의자 딥스 · 트라이셉 딥스 · 타월 바이셉 컬 · 데드 버그 · 버드 독 · 사이드 플랭크 · 점핑잭 · 하이니즈

코스에 나오는 나머지(고급 동작: 박수 푸시업, 노르딕 컬, L 싯, 피스톨 스쿼트, 벽 물구나무 등)는 아직 시연이 없고, 앱에서는 부위 이모지로 대신 표시됩니다.
