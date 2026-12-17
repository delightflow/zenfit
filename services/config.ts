// 클라이언트에 노출돼도 되는 공개 설정만 둔다.
// ⚠️ 비밀 키(Gemini API 키, 토스페이먼츠 시크릿 키 등)는 절대 EXPO_PUBLIC_* 로 넣지 말 것.
//    EXPO_PUBLIC_* 값은 웹/앱 번들에 평문으로 박힌다.

/** 체형 분석 프록시 (Supabase Edge Function `body-analysis`) URL */
export const AI_PROXY_URL = process.env.EXPO_PUBLIC_AI_PROXY_URL || '';

/** 토스페이먼츠 클라이언트 키 (test_ck_... / live_ck_...) — 공개 키라 노출돼도 됨 */
export const TOSS_CLIENT_KEY = process.env.EXPO_PUBLIC_TOSS_CLIENT_KEY || '';

/** 결제 승인 서버 (Supabase Edge Function `payments-confirm`) URL */
export const PAYMENT_CONFIRM_URL = process.env.EXPO_PUBLIC_PAYMENT_CONFIRM_URL || '';

/** 영어판 결제: Polar 결제창 생성·확인 서버 (Supabase Edge Function `polar-checkout`) URL */
export const POLAR_CHECKOUT_URL = process.env.EXPO_PUBLIC_POLAR_CHECKOUT_URL || '';

/** 퍼널 이벤트 수집 URL (선택) */
export const FUNNEL_EVENTS_URL = process.env.EXPO_PUBLIC_FUNNEL_EVENTS_URL || '';
