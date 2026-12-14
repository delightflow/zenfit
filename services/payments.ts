import { Platform } from 'react-native';
import { TOSS_CLIENT_KEY, PAYMENT_CONFIRM_URL } from './config';
import type { PlanId, PlanOffer } from '../data/funnel';

// 단건 결제(자동 갱신 없음) — 토스페이먼츠 결제창 v2.
// 클라이언트 키만 앱에 들어가고, 결제 승인(시크릿 키 사용)은 서버(payments-confirm)에서 한다.
//
// 모드
//  - 'toss'      : 클라이언트 키 + 승인 서버 URL이 모두 설정됨 → 실제(또는 test_ck) 결제
//  - 'fake_door' : 설정 없음 → 결제 의향만 측정하고 결제는 하지 않음

export type PaymentMode = 'toss' | 'fake_door';

export const paymentMode = (): PaymentMode =>
  TOSS_CLIENT_KEY && PAYMENT_CONFIRM_URL && Platform.OS === 'web' ? 'toss' : 'fake_door';

export const isTestKey = () => TOSS_CLIENT_KEY.startsWith('test_');

const PLAN_CODE: Record<PlanId, string> = { plan_4w: '4w', plan_8w: '8w' };

/** orderId에 플랜 코드를 넣어 서버가 금액을 검증할 수 있게 한다 (6–64자, 영숫자·-·_) */
export function newOrderId(plan: PlanId): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `simfit-${PLAN_CODE[plan]}-${Date.now().toString(36)}-${rand}`;
}

export function planFromOrderId(orderId: string): PlanId | null {
  const m = /^simfit-(4w|8w)-/.exec(orderId);
  if (!m) return null;
  return m[1] === '4w' ? 'plan_4w' : 'plan_8w';
}

/** 현재 앱의 base path (GitHub Pages: /zenfit) */
function basePath(): string {
  const p = window.location.pathname;
  const i = p.indexOf('/quiz');
  return i >= 0 ? p.slice(0, i) : p.replace(/\/$/, '');
}

let sdkPromise: Promise<any> | null = null;
function loadTossSdk(): Promise<any> {
  if ((window as any).TossPayments) return Promise.resolve((window as any).TossPayments);
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://js.tosspayments.com/v2/standard';
    s.async = true;
    s.onload = () => resolve((window as any).TossPayments);
    s.onerror = () => {
      sdkPromise = null;
      reject(new Error('결제 모듈을 불러오지 못했어요. 네트워크를 확인해주세요.'));
    };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

/** 결제창 열기. 성공 시 브라우저가 /quiz/success 로 이동한다. */
export async function requestPlanPayment(offer: PlanOffer, orderId: string): Promise<void> {
  const TossPayments = await loadTossSdk();
  const toss = TossPayments(TOSS_CLIENT_KEY);
  const payment = toss.payment({ customerKey: TossPayments.ANONYMOUS });
  const origin = window.location.origin + basePath();
  await payment.requestPayment({
    method: 'CARD',
    amount: { currency: 'KRW', value: offer.price },
    orderId,
    orderName: offer.orderName,
    successUrl: `${origin}/quiz/success`,
    failUrl: `${origin}/quiz/fail`,
    card: { useEscrow: false, flowMode: 'DEFAULT', useCardPoint: false, useAppCardOnly: false },
  });
}

export interface ConfirmResult {
  ok: boolean;
  plan?: PlanId;
  approvedAt?: string;
  message?: string;
}

/** 서버에서 결제 승인 (금액 검증 포함) */
export async function confirmPlanPayment(paymentKey: string, orderId: string, amount: number): Promise<ConfirmResult> {
  try {
    const res = await fetch(PAYMENT_CONFIRM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: json?.message || `결제 승인 실패 (${res.status})` };
    return { ok: true, plan: json.plan, approvedAt: json.approvedAt };
  } catch (e: any) {
    return { ok: false, message: e?.message || '네트워크 오류' };
  }
}
