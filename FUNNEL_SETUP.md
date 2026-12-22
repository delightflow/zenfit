# 울트라바디 8주 맨몸 홈트 플랜 — 웹 퀴즈 퍼널 설정

웹 빌드(GitHub Pages `https://delightflow.github.io/zenfit/`)는 이 흐름으로 동작합니다:
**인트로 → 퀴즈 15단계 → 로딩 → 결과(BMI·8주 예상·1주차 맨몸 루틴) → 결제(웹 4주 $9.99 / 8주 $14.99, 단건·자동 갱신 없음) → 앱**.

Android와 iOS도 퀴즈에서 시작합니다. 웹과 두 스토어의 이용권은 독립적입니다.

## 운영 결제 검증

Cloudflare Worker 설정은 `billing/wrangler.jsonc`에 있습니다. 비밀 값은 해당 Worker의 암호화된 시크릿으로만 설정합니다.

- 웹은 Polar 공개 결제 링크의 `reference_id`로 구매한 브라우저를 확인합니다. `POLAR_TOKEN`에는 checkouts:read, 환불 대조용 `POLAR_ORDERS_TOKEN`에는 orders:read 권한이 필요합니다. 주문 조회 키가 없으면 결제창 성공 상태와 생성일만 사용하므로 환불이 자동 반영되지 않습니다.
- 상품 ID는 두 스토어 공통으로 `ultrabody.plan_4w`와 `ultrabody.plan_8w`입니다. 각각 28일, 56일입니다. 앱 식별자는 `com.zenfit.app`입니다.
- Google Play는 1회성 상품을 등록하고 `GOOGLE_SERVICE_ACCOUNT`에 Play 결제 조회 권한이 있는 서비스 계정 JSON을 설정합니다. 승인 후 복원을 위해 소유 상태를 유지하고 만료 후 다음 결제 화면에서 소비합니다.
- Apple은 비갱신 구독 상품을 등록하고 `APPLE_IAP_KEY`에 `issuer`, `kid`, `private_key` 필드가 있는 JSON을 설정합니다. 마지막 필드는 In-App Purchase 키의 PEM입니다.
- `node --test billing/worker.test.mjs`는 모의 응답으로 검증합니다. 출시 전 각 스토어에서 두 상품의 가격, 승인, 취소, 재설치 복원, 환불 및 만료 후 재구매를 테스트합니다. 스토어 서명과 검증 키는 별개입니다.

## 0. 먼저: 유출된 Gemini 키 폐기 (필수)

예전 웹 번들과 공개 저장소의 git 기록에 Gemini 키(`AIzaSyBI…5F1c`)가 남아 있습니다.
코드에서 지워도 **이미 공개된 키는 계속 쓸 수 있으므로** Google Cloud 콘솔 → API 및 서비스 → 사용자 인증 정보에서
그 키를 **삭제(또는 재발급)** 하세요. 새 키는 아래 Supabase 시크릿에만 넣습니다.
GitHub 저장소 Secrets의 `EXPO_PUBLIC_GEMINI_API_KEY`도 삭제하세요 (더는 쓰지 않음).

**RapidAPI 키도 같은 상황입니다.** 예전 `services/exercisedb.ts`에 RapidAPI 키(`DvSx…m4D`)가 코드에 박혀 공개 저장소에 올라갔습니다.
코드와 ExerciseDB 연동은 삭제했고(동작 영상은 이제 앱에 포함된 Three.js 렌더본), RapidAPI 대시보드 → Apps → 해당 앱 → Authorization에서
키를 **삭제(재발급)** 하세요. git 기록에는 여전히 남아 있으므로 폐기가 유일한 해결입니다.

## 1. 결제 모드

| 설정 | 동작 |
|---|---|
| 토스 키 없음 (기본) | Polar 웹 결제 및 서버 승인 |
| `EXPO_PUBLIC_TOSS_CLIENT_KEY=test_ck_…` | 토스 테스트 결제창 (실제 청구 없음, 화면에 "테스트 결제 모드" 표시) |
| `live_ck_…` | 실결제. 사업자 정보·환불 규정을 채운 뒤에만 |

토스 결제 금액은 서버가 정합니다. `orderId`의 플랜 코드(`simfit-4w-…`/`simfit-8w-…`)로 서버 가격표의 금액을 찾고,
결제창에서 넘어온 금액이 그 값과 다르면 승인하지 않습니다.

## 2. Supabase Edge Functions 배포

```bash
supabase link --project-ref <project-ref>
supabase db push                                   # funnel_events, plan_orders 테이블
supabase secrets set \
  GEMINI_API_KEY=<새 키> \
  TOSS_SECRET_KEY=test_sk_... \
  ALLOWED_ORIGINS=https://delightflow.github.io
supabase functions deploy body-analysis   --no-verify-jwt
supabase functions deploy payments-confirm --no-verify-jwt
supabase functions deploy funnel-events   --no-verify-jwt
```

## 3. GitHub 저장소 Variables (Settings → Secrets and variables → Actions → **Variables**)

모두 공개해도 되는 값입니다 (번들에 들어감). 비밀 키는 절대 넣지 마세요.

| 이름 | 값 |
|---|---|
| `EXPO_PUBLIC_AI_PROXY_URL` | `https://<ref>.supabase.co/functions/v1/body-analysis` |
| `EXPO_PUBLIC_PAYMENT_CONFIRM_URL` | `https://<ref>.supabase.co/functions/v1/payments-confirm` |
| `EXPO_PUBLIC_FUNNEL_EVENTS_URL` | `https://<ref>.supabase.co/functions/v1/funnel-events` |
| `EXPO_PUBLIC_TOSS_CLIENT_KEY` | `test_ck_…` (비우면 Polar) |

배포 워크플로는 번들에서 `AIza…` 형태의 키가 발견되면 실패하도록 되어 있습니다.

## 4. 실결제 전에 채울 것

- `data/funnel.ts`의 `BUSINESS_INFO` (상호, 대표자, 사업자등록번호, 통신판매업 신고번호, 주소, 연락처)
- `data/funnel.ts`의 `REFUND_POLICY` (초안이므로 운영 정책에 맞게 확정)
- 토스페이먼츠 상점 심사 통과 후 `live_ck_` / `live_sk_` 키로 교체

## 5. 퍼널 지표 보기

```sql
-- 단계별 세션 수
select event, count(distinct session_id) from funnel_events group by 1 order by 2 desc;
-- 플랜별 결제 버튼 클릭 → 결제 성공
select props->>'plan' plan,
       count(*) filter (where event='checkout_click')  clicks,
       count(*) filter (where event='payment_success') paid
from funnel_events group by 1;
```

주요 이벤트: `landing_view` → `quiz_start` → `quiz_step` → `quiz_complete` → `result_view` → `paywall_view`
→ `plan_select` → `checkout_click` → `payment_success` / `payment_fail`.
첫 방문의 `utm_*` 값과 `?v=` (A/B 변형 표시)는 모든 이벤트에 붙습니다.
