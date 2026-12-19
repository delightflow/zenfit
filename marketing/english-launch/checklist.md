# 심핏 영어판 + 영어 광고 체크리스트

목표: 앱을 영어로도 쓸 수 있게 하고(달러 가격, Polar 결제), 그 화면으로 영어 광고 6편(노래·글자·내레이션 모두 영어)을 만든다.

## 1. 앱 영어화
- [x] `services/i18n.ts` — 언어 결정(?lang=en / 브라우저·기기 언어)과 `tr(ko, en)`
- [x] 퍼널: `data/funnel.ts`(퀴즈·랜딩·가격·환불 문구), `app/quiz/*`
- [x] 결제: 영어는 달러(4주 $9.99 / 8주 $14.99), Polar 결제 + 설정 전에는 결제 의향만 측정
- [x] 운동 데이터: `data/exercises.ts` 195개 이름·안내·팁·주의·음성 코칭 영어본
- [x] 운동 화면: `app/workout/index.tsx`, `services/audioCoaching.ts`, `data/course.ts`, 음성 언어 en-US
- [x] 나머지 화면: 온보딩, 탭(홈·분석·시뮬레이션·프로필), 컴포넌트, 스토어 문구
- [x] 타입 검사(`npx tsc --noEmit`) + 웹 빌드로 ko/en 화면 확인

## 2. 결제 (Polar)
- [x] Polar 전용 조직 UltraBody(`polar.sh/dashboard/ultrabody`) + 상품: 8주 `c310c496-9f1c-4ae4-a873-02246c5f2abe` $14.99, 4주 `df087c63-ece3-45fb-9d18-d53cd979b16d` $9.99 (patentwith 조직의 옛 Simfit 상품 2개는 안 씀)
- [x] 서버 없이 Polar 고정 결제 링크로 결제 (2026-12-19 사장님 결정): 링크 ultrabody-8w / ultrabody-4w → `services/config.ts` 의 `POLAR_LINKS`. 웹에서 두 플랜 모두 Polar 결제창 이동과 복귀 화면 확인
- [ ] Supabase 함수 `polar-checkout` 은 저장소에 남겨 둠(미사용). 결제 완료를 서버에서 확인하고 싶어지면 그때 배포
- [x] Polar 토큰 발급(권한 checkouts:read/write, 만료 2027-12-18) → 저장소 밖 `E:\RS31\secrets\polar-ultrabody.txt`. 시험 결제창 생성 201 확인
- [ ] 사장님 할 일 (Polar Finance → Account): 정산 계좌 연결, 고객 지원 이메일 입력, Submit for review. 승인 전에는 결제창이 test mode 라 실제 결제 불가

## 3. 영어 광고
- [x] 영어 앱 화면 캡처 → `marketing/ads/src/screens/en/`
- [x] `ad.html` 영어 문구 (`?lang=en`), 렌더 `--lang en`
- [x] 영어 노래 (Flow Music, 가사 포함, 남성 보컬)
- [x] 영어 내레이션 (Qwen3-TTS, 같은 목소리) + Whisper 검사
- [x] 영어 광고 6편 렌더·확인·커밋 (노래만 6, 내레이션 6, 루틴 실사 1 → out/*_en.mp4)
- [x] 영어 이름 UltraBody로 변경: 앱 문구, 화면 캡처, 노래(후렴 41.0초, BGM_START=40.9), 내레이션 norenew/01, 광고 13편 재렌더

## 4. 남은 일
- [ ] Polar 계정 심사 통과 (위 2번) → 그 뒤 PR 병합해 배포
- [x] 판매자 이름: 전용 조직 UltraBody로 분리
- [x] 하단 'AI 시뮬' 탭 제거 (사장님 요청)

## 5. 온보딩 퀴즈 사진 개편 (2026-12-19)
- [x] BetterMe 웹 퀴즈 화면 캡처·구성 파악
- [x] 사진 생성(Flow) → `assets/quiz/` 26장
- [x] 퀴즈 화면: 대표 사진, 사진 카드, 부위 사진, 응원 화면, 구간 이름
- [x] 한국어 앱 이름 울트라바디로
- [x] 타입 검사, 영어(여성)·한국어(남성) 퀴즈 끝까지 진행해 화면 확인, 결제창 이동 재확인
- [x] 영어 광고용 앱 화면 재캡처 + 광고 13편 재렌더
- [ ] 한국어 광고(심핏 표기) 다시 만들지 결정
- [ ] 결과·결제 화면에도 사진 넣을지 결정
