// 영어판 단건 결제(달러) — Polar 결제창을 만들고, 돌아온 결제창 id로 결제 완료를 확인한다.
//   supabase secrets set POLAR_ACCESS_TOKEN=polar_oat_... ALLOWED_ORIGINS=https://delightflow.github.io
//   (시험할 때는 POLAR_API=https://sandbox-api.polar.sh 와 샌드박스 상품 id 를 넣는다)
//   supabase functions deploy polar-checkout --no-verify-jwt
//
// 요청 (POST JSON)
//   { action: 'create', plan: 'plan_8w' | 'plan_4w', successUrl }  → { url }
//   { action: 'confirm', checkoutId }                                → { ok, plan, orderId, approvedAt }
// 금액은 Polar 상품 가격이 정한다(클라이언트가 금액을 보내지 않는다). 토큰은 서버에만 둔다.
import { corsHeaders, json, originAllowed } from '../_shared/cors.ts';
import { insertRow } from '../_shared/db.ts';

const POLAR_ACCESS_TOKEN = Deno.env.get('POLAR_ACCESS_TOKEN') ?? '';
const POLAR_API = Deno.env.get('POLAR_API') ?? 'https://api.polar.sh';

// Polar 상품 (ultrabody 조직). data/funnel.ts 영어 PLAN_OFFERS 가격과 같아야 한다
const PRODUCTS: Record<string, { productId: string; weeks: number; cents: number }> = {
  plan_8w: { productId: Deno.env.get('POLAR_PRODUCT_8W') ?? 'c310c496-9f1c-4ae4-a873-02246c5f2abe', weeks: 8, cents: 1499 },
  plan_4w: { productId: Deno.env.get('POLAR_PRODUCT_4W') ?? 'df087c63-ece3-45fb-9d18-d53cd979b16d', weeks: 4, cents: 999 },
};

async function polar(path: string, init?: RequestInit) {
  const res = await fetch(`${POLAR_API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${POLAR_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { message: 'method_not_allowed' }, 405);
  if (!originAllowed(req)) return json(req, { message: 'origin_not_allowed' }, 403);
  if (!POLAR_ACCESS_TOKEN) return json(req, { message: 'server_not_configured' }, 500);

  let body: any;
  try { body = await req.json(); } catch { return json(req, { message: 'bad_json' }, 400); }

  if (body?.action === 'create') {
    const plan = String(body.plan ?? '');
    const product = PRODUCTS[plan];
    const successUrl = String(body.successUrl ?? '');
    if (!product) return json(req, { message: 'Unknown plan.' }, 400);
    // 결제 후 돌아갈 주소는 허용된 오리진 아래만 (다른 사이트로 보내지 않게)
    const origin = req.headers.get('origin') ?? '';
    if (!successUrl.includes('{CHECKOUT_ID}') || successUrl.length > 1000 || (origin && !successUrl.startsWith(origin))) {
      return json(req, { message: 'Invalid return URL.' }, 400);
    }
    const r = await polar('/v1/checkouts/', {
      method: 'POST',
      body: JSON.stringify({ products: [product.productId], success_url: successUrl, metadata: { app: 'ultrabody', plan } }),
    });
    if (!r.ok || !r.data?.url) {
      console.error('polar create failed', r.status, r.data?.detail ?? r.data?.error);
      return json(req, { message: "Couldn't open checkout. Please try again." }, 502);
    }
    return json(req, { url: r.data.url });
  }

  if (body?.action === 'confirm') {
    const checkoutId = String(body.checkoutId ?? '');
    if (!/^[0-9a-f-]{36}$/i.test(checkoutId)) return json(req, { message: 'Invalid checkout.' }, 400);
    const r = await polar(`/v1/checkouts/${checkoutId}`);
    if (!r.ok) return json(req, { message: 'Checkout not found.' }, 404);
    const c = r.data;
    // succeeded 만 결제 완료. confirmed 는 '결제 버튼을 눌렀음'일 뿐이다
    if (c.status !== 'succeeded') return json(req, { message: `Payment not completed (${c.status}).` }, 409);
    const plan = Object.keys(PRODUCTS).find((k) => PRODUCTS[k].productId === c.product_id) ?? String(c.metadata?.plan ?? '');
    const product = PRODUCTS[plan];
    if (!product) return json(req, { message: 'Unknown product.' }, 409);
    // 할인 코드는 막혀 있지 않으므로 세금 전 금액이 상품가 이상인지만 확인한다
    if (typeof c.amount === 'number' && c.amount < product.cents) {
      console.error('polar amount below price', checkoutId, c.amount);
      return json(req, { message: 'Payment amount mismatch. Please contact support.' }, 409);
    }
    const orderId = `polar-${checkoutId}`;
    const approvedAt = c.modified_at ?? c.created_at ?? new Date().toISOString();
    await insertRow('plan_orders', {
      order_id: orderId,
      payment_key: checkoutId,
      plan,
      weeks: product.weeks,
      amount: c.total_amount ?? c.amount,
      status: c.status,
      method: `polar_${String(c.currency ?? 'usd').toLowerCase()}`,
      approved_at: approvedAt,
    });
    return json(req, { ok: true, plan, orderId, approvedAt });
  }

  return json(req, { message: 'Unknown action.' }, 400);
});
