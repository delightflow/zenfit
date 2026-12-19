// 클라이언트에 노출돼도 되는 공개 설정만 둔다.
// ⚠️ 비밀 키(Gemini API 키, 토스페이먼츠 시크릿 키 등)는 절대 EXPO_PUBLIC_* 로 넣지 말 것.
//    EXPO_PUBLIC_* 값은 웹/앱 번들에 평문으로 박힌다.

/** 토스페이먼츠 클라이언트 키 (test_ck_... / live_ck_...) — 공개 키라 노출돼도 됨 */
export const TOSS_CLIENT_KEY = process.env.EXPO_PUBLIC_TOSS_CLIENT_KEY || '';

/** 결제 승인 서버 (Supabase Edge Function `payments-confirm`) URL */
export const PAYMENT_CONFIRM_URL = process.env.EXPO_PUBLIC_PAYMENT_CONFIRM_URL || '';

/** 영어판 결제: Polar 고정 결제 링크 (UltraBody 조직). 공개 주소라 노출돼도 되고 서버가 필요 없다.
 *  결제 후 Polar가 /quiz/success?checkout_id=…&plan=… 로 돌려보낸다 (링크 설정의 Success URL). */
export const POLAR_LINKS = {
  plan_8w: 'https://buy.polar.sh/polar_cl_RKCS4TlnFK5UxoiUoFe9HVTa6OLig3mEh8Umv1rPVHU',
  plan_4w: 'https://buy.polar.sh/polar_cl_j5iikeHyXMv1kJ5t9prwG0EJtBOM74Lvdri2l2cKMEJ',
};

/** 한국어 원화 결제(토스)가 설정돼 있는지. 없으면 한국어도 Polar(달러)로 결제한다 */
export const TOSS_READY = !!TOSS_CLIENT_KEY && !!PAYMENT_CONFIRM_URL;

/** 고객 문의·환불 요청 이메일 (약관·결제 화면에 표시) */
export const SUPPORT_EMAIL = 'contact@patentwith.com';

/** Meta(페이스북·인스타그램) 광고 픽셀 ID — 공개 값. 비어 있으면 픽셀을 불러오지 않는다 */
export const META_PIXEL_ID = process.env.EXPO_PUBLIC_META_PIXEL_ID || '';

/** 퍼널 이벤트 수집 URL (선택) */
export const FUNNEL_EVENTS_URL = process.env.EXPO_PUBLIC_FUNNEL_EVENTS_URL || '';
