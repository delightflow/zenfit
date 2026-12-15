# 광고 음성·음악 작업 체크리스트 (2026-12-15)

목표: 광고 6편(15초)에 한국어 **남성** 내레이션 + 노래/배경음악을 입힌다. 화면은 그대로.

- [x] BetterMe 맨몸운동 광고 10편 수집·분석 (E:\RS31\betterme-ref, 저장소 밖) → context-notes.md
- [x] 장면 타이밍에 맞춘 내레이션 대본 6편 (src/audio/vo.json)
- [x] 내레이션 생성·발음 검수 스크립트 (src/audio/make_vo.py, check_vo.py) — 남성 기준
- [x] render.js 소리 믹스 (덕킹, -14 LUFS) + `--audio-only`
- [x] 배경음악 후보 확보·라이선스 기록 (Pixabay "Workout", 저장소 제외)
- [ ] (Codex) OmniVoice 설치 확인 → 남성 목소리 후보 생성·선택 → 전 문장 생성·CER 검수
- [x] 광고용 노래 생성 (Gemini 웹, 남성 보컬) → 6편 노래판으로 입힘, -14 LUFS 확인
- [ ] 내레이션판(남성 OmniVoice) — 노래판과 A/B용, 미착수
- [ ] 커밋, push
