// 결제사 API에서 확인한 상품과 최초 거래일로만 이용권 기간을 결정한다.
import { verifyStore, configured } from './stores.mjs';

const origin = 'https://delightflow.github.io';
const offers = {
  plan_4w: { weeks: 4, product: 'df087c63-ece3-45fb-9d18-d53cd979b16d', cents: 999 },
  plan_8w: { weeks: 8, product: 'c310c496-9f1c-4ae4-a873-02246c5f2abe', cents: 1499 },
};

async function verifyPolar({ key, proof }, offer, env) {
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(key)) return;
  const headers = { Authorization: 'Bearer ' + env.POLAR_TOKEN };
  const res = await fetch('https://api.polar.sh/v1/checkouts/' + key, { headers });
  if (res.status === 404) return;
  if (!res.ok) throw Error('Polar unavailable');
  const c = await res.json();
  if (c.id !== key || c.status !== 'succeeded' ||
      c.organization_id !== '39c11963-2cf6-478a-a053-efb1de4076ca' ||
      c.product_id !== offer.product || c.currency !== 'usd' || c.amount !== offer.cents ||
      !Number.isInteger(c.discount_amount) || c.discount_amount < 0 || c.discount_amount > c.amount ||
      c.net_amount !== c.amount - c.discount_amount || c.total_amount !== c.net_amount + c.tax_amount) return;

  // 기존 승인 건을 제외하고 구매를 시작한 브라우저의 난수와 대조한다.
  if (Date.parse(c.created_at) >= Date.UTC(2026, 11, 22, 13)) {
    if (typeof proof !== 'string' || !/^[a-f0-9-]{36}$/.test(proof)) return;
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(proof));
    const ref = 'ub-' + Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    if (ref !== c.metadata?.reference_id) return;
  }
  if (env.POLAR_ORDERS_TOKEN) {
    const orders = await fetch('https://api.polar.sh/v1/orders/?checkout_id=' + key, {
      headers: { Authorization: 'Bearer ' + env.POLAR_ORDERS_TOKEN },
    });
    if (!orders.ok) throw Error('Orders unavailable');
    const order = (await orders.json()).items.find(o => o.checkout_id === key && o.product_id === c.product_id);
    if (!order || order.status !== 'paid' || order.refunded_amount !== 0) return;
    return Date.parse(order.created_at);
  }
  return Date.parse(c.created_at);
}

export default {
  async fetch(req, env) {
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store',
    };
    const reply = (status, data = {}) => Response.json(data, { status, headers });
    if (req.headers.get('Origin') && req.headers.get('Origin') !== origin) return reply(403);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (req.method !== 'POST' || new URL(req.url).pathname !== '/verify') return reply(404);
    if (Number(req.headers.get('Content-Length')) > 8192) return reply(413);
    const input = await req.json().catch(() => null);
    if (!input || !['polar', 'android', 'ios'].includes(input.provider)) return reply(400);
    const { plan, provider, key } = input;
    if (provider !== 'polar' && !configured(provider, env)) return reply(503);
    if (input.checkOnly === true && provider !== 'polar') return reply(200, { ready: true });
    if (typeof key !== 'string' || !key || key.length > 4096 || !Object.hasOwn(offers, plan)) return reply(400);
    const offer = offers[plan];
    // Play 심사자용과 비공개 테스터용 코드. 비밀 값을 지우면 앱이 다음에 이용권을 확인할 때 해제된다.
    const review = provider === 'android' && [env.REVIEW_CODE, env.TESTER_CODE].includes(key);
    try {
      const start = review ? Date.now() : provider === 'polar' ? await verifyPolar(input, offer, env) : await verifyStore(input, env);
      if (!Number.isFinite(start) || start <= 0 || start > Date.now()) return reply(403);
      const end = start + offer.weeks * 7 * 86400000;
      if (end <= Date.now()) return reply(410);
      return reply(200, { plan, paidAt: new Date(start).toISOString(), expiresAt: new Date(end).toISOString() });
    } catch {
      return reply(503);
    }
  },
};
