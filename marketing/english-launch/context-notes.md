# 영어판 작업 메모 (결정과 이유)

- 2026-12-17 사장님 결정: 광고 노래에 가사를 넣고(BetterMe처럼) 다국어로. 1차는 영어. 광고 전체(노래·화면 글자·내레이션) 현지화.
- 앱이 한국어 전용이라 영어 광고에 한국어 앱 화면이 나오는 문제 → 사장님이 "앱도 영어화부터" 선택.
- 가격: 4주 $9.99 / 8주 $14.99 (원화와 비슷, 미국 구독형 홈트 앱보다 싸 보이게). 1회 결제, 자동 갱신 없음은 그대로.
- 결제: 영어판은 Polar(patentwith 조직). 판매 대행(MoR)이라 해외 세금도 Polar가 처리. 결제창 판매자 이름이 patentwith로 보이는 점은 알려 드림.
- Supabase가 아직 배포 전(저장소 변수 없음) → 지금은 한국어·영어 모두 결제 의향만 측정(fake door). Polar 코드는 `EXPO_PUBLIC_POLAR_CHECKOUT_URL`이 설정되면 켜짐.
- 번역 방식: 키 사전 대신 `tr('한국어', 'English')`를 그 자리에 둔다. 문장이 코드 옆에 있어 찾기 쉽고, 기존 코드 변경이 적다.
- 운동 데이터는 양이 많아 `data/exercisesEn/`에 id별 영어본을 두고, 영어일 때 시작 시 덮어쓴다. 비교·저장에 쓰는 값(id, 부위 키, 프로필의 focusAreas 값 등)은 번역하지 않는다.
- 언어는 시작할 때 한 번 정한다(웹 ?lang=en은 localStorage에 기억). 광고 링크에 ?lang=en&v=<컨셉>을 붙인다.
- 영어 노래: Flow Music(flowmusic.app) "Level Up", 가사는 한국어 노래 흐름(월요일 → 20분 → 1·2·4·8주 → 오늘 같이)을 새로 영어로 씀. 후렴 38.7초 → BGM_START=38.6 (E:\RS31\bgm\flow-level-up-en.mp3, 저장소에 넣지 않음).
- Flow Music MP3에는 앨범 표지가 영상 스트림으로 들어 있어 ffmpeg가 멈춤 → render.js 노래 믹스에 -vn.
- 영어 내레이션: Qwen3-TTS 같은 목소리(cand-4)로 language=English, 1.12배. 짧은 문장은 생성이 끝나지 않을 때가 있어 max_new_tokens 제한. "Dead bugs"는 Whisper가 계속 deadbox로 들어 "The dead bug."(시드 701)로 바꿈.
- 영어판 단위: 몸무게 lb, 키 in으로 입력·표시, 저장은 cm·kg 그대로.
- 2026-12-17 사장님 요청으로 하단 'AI 시뮬'(사진으로 체형 변화) 탭 제거. Supabase body-analysis 함수와 store의 bodyPhotos 상태는 남겨 둠(배포 전이라 영향 없음).
