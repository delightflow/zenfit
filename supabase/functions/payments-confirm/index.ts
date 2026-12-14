// 토스페이먼츠 단건 결제 승인 (자동 갱신 없음).
//   supabase secrets set TOSS_SECRET_KEY=test_sk_... ALLOWED_ORIGINS=https://delightflow.github.io
//   supabase functions deploy payments-confirm --no-verify-jwt
//
// 금액은 클라이언트를 믿지 않는다: orderId의 플랜 코드(simfit-4w-/simfit-8w-)로 서버 가격표에서 금액을 정하고,
// 결제창에서 넘어온 amount와 다르면 승인하지 않는다.
import { corsHeaders, json, originAllowed } from '../_shared/cors.ts';
import { insertRow } from '../_shared/db.ts';

const TOSS_SECRET_KEY = Deno.env.get('TOSS_SECRET_KEY') ?? '';

// data/funnel.ts PLAN_OFFERS 와 같아야 한다
const PRICES: Record<string, { plan: string; weeks: number; amount: number }> = {
  '4w': { plan: 'plan_4w', weeks: 4, amount: 12900 },
  '8w': { plan: 'plan_8w', weeks: 8, amount: 19900 },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { message: 'method_not_allowed' }, 405);
  if (!originAllowed(req)) return json(req, { message: 'origin_not_allowed' }, 403);
  if (!TOSS_SECRET_KEY) return json(req, { message: 'server_not_configured' }, 500);

  let body: any;
  try { body = await req.json(); } catch { return json(req, { message: 'bad_json' }, 400); }
  const paymentKey = String(body?.paymentKey ?? '');
  const orderId = String(body?.orderId ?? '');
  const amount = Number(body?.amount);

  const m = /^simfit-(4w|8w)-[a-z0-9-]{4,50}$/.exec(orderId);
  if (!paymentKey || paymentKey.length > 200 || !m) return json(req, { message: '잘못된 주문 정보입니다.' }, 400);
  const price = PRICES[m[1]];
  if (amount !== price.amount) return json(req, { message: '결제 금액이 상품 가격과 다릅니다.' }, 400);

  const res = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${TOSS_SECRET_KEY}:`)}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': orderId,
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('toss confirm failed', res.status, data?.code);
    return json(req, { message: data?.message ?? '결제 승인에 실패했습니다.', code: data?.code }, 400);
  }
  if (data.totalAmount !== price.amount || data.orderId !== orderId) {
    // 이 경우는 정상적으로 일어나지 않는다. 기록만 남기고 실패로 응답.
    console.error('amount/order mismatch after confirm', orderId, data.totalAmount);
    return json(req, { message: '결제 정보가 일치하지 않습니다. 고객센터로 문의해주세요.' }, 409);
  }

  await insertRow('plan_orders', {
    order_id: orderId,
    payment_key: paymentKey,
    plan: price.plan,
    weeks: price.weeks,
    amount: price.amount,
    status: data.status,
    method: data.method,
    approved_at: data.approvedAt,
  });

  return json(req, { ok: true, plan: price.plan, approvedAt: data.approvedAt });
});
