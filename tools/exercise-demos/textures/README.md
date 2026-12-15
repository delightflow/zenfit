# 시연 모델 텍스처 자리

이 폴더에 파일을 넣고 `node render.js --tex` 로 다시 렌더하면 3D 모델에 입혀집니다. 없으면 단색 모델로 렌더합니다.

| 파일 | 내용 | 만드는 법 (예: Codex·ChatGPT 이미지 생성) |
|---|---|---|
| `face.png` | 정면 얼굴, 투명 배경, 정사각형(512×512 이상), 얼굴이 가운데 꽉 차게 | "성인, 정면, 무표정에 가까운 미소, 단순한 일러스트 스타일, 투명 배경, 얼굴만" |
| `top.png` | 상의 원단 패턴, 이음매 없이 반복되는 정사각형 | "민트색 운동복 원단, seamless tileable texture" |
| `colors.json` | 피부·상의·하의·신발·머리 색 | `{"skin":"#e9b995","top":"#4eeeb0","bottom":"#2b3038","shoe":"#f2f2f2","hair":"#2a221e"}` |

- 실존 인물 얼굴, 유명인 닮은 얼굴은 쓰지 않습니다 (광고에도 쓰이므로).
- 생성 이미지를 넣었다면 생성 도구·프롬프트·날짜를 이 파일 아래에 기록해 두세요.

## 생성 기록

- 2026-12-15, Codex CLI(`codex exec --enable image_generation`), 생성 후 512×512로 줄임
- `face.png`: "flat minimalist vector illustration of a generic friendly adult face, front view, only simple facial features (two dark oval eyes, soft eyebrows, small gentle smile, tiny nose hint, light blush), centered and filling the frame, completely flat solid skin-tone background color #e9b995 edge to edge, no hair, no ears, no outline, no text, square 1024x1024, fictional person" → 원형으로 잘라 바깥을 투명 처리
- `top.png`: "seamless tileable fabric texture of a mint green athletic sportswear knit (base color #4eeeb0), subtle fine knit weave, very low contrast, flat even lighting, no seams, no shadows, no logos, no text, square, top-down macro"
- 얼굴은 이목구비만 있는 단순 일러스트로, 실존 인물·유명인을 닮지 않았음을 확인함
