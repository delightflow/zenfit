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
- [x] Supabase 함수 `polar-checkout` (결제창 만들기 + 결제 확인)
- [x] Polar 토큰 발급(권한 checkouts:read/write, 만료 2027-12-18) → 저장소 밖 `E:\RS31\secrets\polar-ultrabody.txt`. 시험 결제창 생성 201 확인
- [ ] Supabase 프로젝트 정하기 → 시크릿 `POLAR_ACCESS_TOKEN`, 함수 `polar-checkout` 배포, `plan_orders` 테이블, 저장소 변수 `EXPO_PUBLIC_POLAR_CHECKOUT_URL`

## 3. 영어 광고
- [x] 영어 앱 화면 캡처 → `marketing/ads/src/screens/en/`
- [x] `ad.html` 영어 문구 (`?lang=en`), 렌더 `--lang en`
- [x] 영어 노래 (Flow Music, 가사 포함, 남성 보컬)
- [x] 영어 내레이션 (Qwen3-TTS, 같은 목소리) + Whisper 검사
- [x] 영어 광고 6편 렌더·확인·커밋 (노래만 6, 내레이션 6, 루틴 실사 1 → out/*_en.mp4)
- [x] 영어 이름 UltraBody로 변경: 앱 문구, 화면 캡처, 노래(후렴 41.0초, BGM_START=40.9), 내레이션 norenew/01, 광고 13편 재렌더

## 4. 남은 일
- [ ] Supabase 배포 (위 2번) — zenfit용 프로젝트가 아직 없음
- [x] 판매자 이름: 전용 조직 UltraBody로 분리
- [x] 하단 'AI 시뮬' 탭 제거 (사장님 요청)
