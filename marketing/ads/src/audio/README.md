# 광고 소리 (내레이션 + 배경음악)

`render.js`가 영상에 소리를 입힐 때 쓰는 파일들입니다. 없으면 무음 트랙으로 렌더합니다.

| 파일 | 내용 | 저장소 |
|---|---|---|
| `vo.json` | 광고별 내레이션 대본 `[시작초, 문장, 장면 끝초]`. 숫자는 한글로 | 커밋 |
| `make_vo.py` | OmniVoice로 내레이션 생성 (남성 기준 목소리 → 전 문장 복제, 장면보다 길면 길이 맞춰 재생성) | 커밋 |
| `check_vo.py` | Whisper로 받아 적어 대본과 글자 오류율(CER) 비교 — 발음 검수 | 커밋 |
| `vo/<광고>/NN.wav` | 생성된 내레이션 | 제외 (.gitignore) |
| `bgm.mp3` | 배경음악 | 제외 — Pixabay 라이선스상 음원 단독 배포 금지 |

## 순서

```bash
# 1) OmniVoice (대표 PC: E:\RS31\voice\.venv, torch cu128)
E:/RS31/voice/.venv/Scripts/python make_vo.py design           # vo/_ref/cand-*.wav 후보 6개
py -3.12 check_vo.py "vo/_ref/cand-*.wav"                       # 발음 가장 정확한 후보 고르기 (WHISPER_DIR=E:/RS31/voice/whisper)
E:/RS31/voice/.venv/Scripts/python make_vo.py lines vo/_ref/cand-N.wav
py -3.12 check_vo.py                                            # 문장별 CER, 0.15 넘으면 문장 고쳐 재생성
# 2) 배경음악을 bgm.mp3 로 두고 (BGM=경로, BGM_START=시작초 로 바꿀 수 있음)
# 3) 영상은 그대로 두고 소리만 다시 입힘 (임시 파일은 E 드라이브)
cd .. && node render.js --audio-only
```

믹스: 내레이션은 장면 시작 시각에 배치, 배경음악은 볼륨 0.35에 내레이션 구간 덕킹(sidechaincompress), 최종 -14 LUFS / -1.5 dBTP, 48kHz 스테레오 AAC.

## 현재 광고에 들어간 노래 (2026-12-15)

- Gemini 웹(nextipkor 계정) 음악 생성, 남성 보컬 밝은 팝, 61.5초. 원본 `E:\RS31\bgm\gemini-song-1.m4a` (저장소 제외)
- 가사: 월요일부터 시작해 / 하루 딱 이십 분 / 기구 없이 거실에서 한 걸음씩 가 보자 / 일주일이면 익숙해져, 이 주면 기다려져 / 사 주면 한 단계 위, 팔 주면 비교해 봐 / 오늘부터 같이 해, 지금 시작해
  (BetterMe 노래 광고의 날짜 카운트다운 구조를 참고하되 결과 약속 대신 과정)
- 구간: monday `BGM_START=0`, 나머지 5편 `BGM_START=22` (카운트다운 부분). 내레이션 없이 노래만
- 다시 입히기: `BGM=E:/RS31/bgm/gemini-song-1.m4a BGM_START=22 node render.js --audio-only --only pushup,norenew,back,routine,demo`
- Gemini가 "광고", 브랜드명, "화면을 탭하고" 같은 문구가 있으면 생성을 거절함 → "홈트 응원 노래"로 요청

## 배경음악 (Pixabay 후보, 미사용)

- **Workout** — BLESKSOUND, https://pixabay.com/music/beats-workout-468928/ (146초, 약 117BPM, `BGM_START=37` 구간)
- 라이선스: Pixabay Content License (상업 사용·광고 가능, 출처 표기 불필요, 음원 단독 재배포·판매 금지)
- 주의: Pixabay 음원 일부는 작곡가가 Content ID/Rights Manager에 등록해 둬서 광고 집행 후 권리 주장이 들어올 수 있음. 집행 전 Meta 광고 미리보기에서 저작권 경고가 없는지 확인.
- 받은 날짜: 2026-12-15. 원본은 대표 PC `E:\RS31\bgm\`.

## 다음 작업 (미완)

- 남성 목소리로 내레이션 생성·검수 (`make_vo.py`는 남성 기준으로 설정됨, 아직 실행 안 함)
- 노래판/내레이션판 A/B: 내레이션판은 OmniVoice 남성 목소리 생성 후 `BGM`을 노래 반주로 두고 믹스
