// 결제사 응답을 대체해 검증 실패와 기간 계산, 복원 조건을 시험한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, createHash } from 'node:crypto';
import worker from './worker.mjs';

const key = crypto.randomUUID(), proof = crypto.randomUUID();
const plan = 'plan_8w';
const input = { provider: 'polar', key, proof, plan };
const env = { POLAR_TOKEN: 'test' };
const start = Date.UTC(2026, 11, 23);
Date.now = () => start + 60000;
const order = {
  id: key, organization_id: '39c11963-2cf6-478a-a053-efb1de4076ca', status: 'succeeded',
  product_id: 'c310c496-9f1c-4ae4-a873-02246c5f2abe', amount: 1499, currency: 'usd',
  discount_amount: 1499, net_amount: 0, total_amount: 0, tax_amount: 0,
  created_at: new Date(start).toISOString(),
  metadata: { reference_id: 'ub-' + createHash('sha256').update(proof).digest('hex') },
};
const verify = (body = input, secrets = env) => worker.fetch(new Request('https://example.org/verify', {
  method: 'POST', body: JSON.stringify(body),
}), secrets);

test('Polar 승인 시 최초 거래일 고정 및 4주와 8주 구분', async () => {
  global.fetch = async () => Response.json(order);
  const r = await verify();
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { plan, paidAt: order.created_at, expiresAt: new Date(start + 56*86400000).toISOString() });
  assert.equal((await verify({ ...input, plan: 'plan_4w' })).status, 403);
  assert.equal((await verify({ ...input, proof: crypto.randomUUID() })).status, 403);
  global.fetch = async () => Response.json({ ...order, product_id: 'df087c63-ece3-45fb-9d18-d53cd979b16d',
    amount: 999, discount_amount: 0, net_amount: 999, total_amount: 999 });
  assert.equal(Date.parse((await (await verify({ ...input, plan: 'plan_4w' })).json()).expiresAt), start+28*86400000);
});

test('미결제, 변조, 타 조직, 만료, 환불과 통신 오류 차단', async () => {
  for (const change of [{ status: 'open' }, { amount: 0 }, { currency: 'eur' }, { organization_id: 'other' },
    { id: 'other' }, { discount_amount: 0 }, { created_at: 'bad' }]) {
    global.fetch = async () => Response.json({ ...order, ...change });
    assert.equal((await verify()).status, 403);
  }
  global.fetch = async () => Response.json({ ...order, created_at: new Date(start - 57*86400000).toISOString() });
  assert.equal((await verify()).status, 410);
  global.fetch = async url => Response.json(url.includes('/orders/') ? { items: [
    { checkout_id: key, product_id: order.product_id, status: 'refunded', refunded_amount: 1499 },
  ] } : order);
  assert.equal((await verify(input, { ...env, POLAR_ORDERS_TOKEN: 'test' })).status, 403);
  global.fetch = async () => { throw Error(); };
  assert.equal((await verify()).status, 503);
});

test('Play 승인, 대기, 환불, 소비 및 상품 확인', async () => {
  const args = { provider: 'android', key: 'token', plan };
  assert.equal((await verify(args)).status, 503);
  const private_key = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' });
  const secrets = { GOOGLE_SERVICE_ACCOUNT: JSON.stringify({ private_key, client_email: 'test@example.org' }) };
  const details = { quantity: 1, refundableQuantity: 1, consumptionState: 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED' };
  const item = { productId: 'ultrabody.plan_8w', productOfferDetails: details };
  const state = { purchaseState: 'PURCHASED' };
  global.fetch = async url => Response.json(url.includes('oauth2') ? { access_token: 'test' } : {
    purchaseStateContext: state, productLineItem: [item], purchaseCompletionTime: order.created_at,
  });
  const status = async () => (await verify(args, secrets)).status;
  assert.equal(await status(), 200);
  assert.equal((await verify({ ...args, plan: 'plan_4w' }, secrets)).status, 403);
  state.purchaseState = 'PENDING';
  assert.equal(await status(), 403);
  state.purchaseState = 'PURCHASED';
  details.refundableQuantity = 0;
  assert.equal(await status(), 403);
  details.refundableQuantity = 1;
  details.consumptionState = 'CONSUMPTION_STATE_CONSUMED';
  assert.equal(await status(), 403);
});

test('심사 코드는 Android에서 설정된 값과 같을 때만 승인', async () => {
  const secrets = { GOOGLE_SERVICE_ACCOUNT: '{}', APPLE_IAP_KEY: '{}', POLAR_TOKEN: 'test', REVIEW_CODE: 'UBR-TEST' };
  const args = { provider: 'android', key: 'UBR-TEST', plan };
  global.fetch = async () => { throw Error(); };
  const r = await verify(args, secrets);
  assert.equal(r.status, 200);
  assert.equal(Date.parse((await r.json()).expiresAt), Date.now() + 56*86400000);
  for (const [change, env] of [[{ key: 'UBR-OTHER' }, {}], [{ provider: 'ios' }, {}], [{ provider: 'polar' }, {}],
    [{}, { REVIEW_CODE: undefined }], [{ key: '' }, { REVIEW_CODE: '' }]]) {
    assert.notEqual((await verify({ ...args, ...change }, { ...secrets, ...env })).status, 200);
  }
  const tester = { ...args, key: 'UBT-TEST' };
  assert.notEqual((await verify(tester, secrets)).status, 200);
  assert.equal((await verify(tester, { ...secrets, TESTER_CODE: 'UBT-TEST' })).status, 200);
  assert.notEqual((await verify({ ...tester, provider: 'ios' }, { ...secrets, TESTER_CODE: 'UBT-TEST' })).status, 200);
});

test('Apple 비갱신 거래, 계정 토큰, 취소와 앱 식별자 확인', async () => {
  const args = { provider: 'ios', key: '123', proof, plan };
  assert.equal((await verify(args)).status, 503);
  const private_key = generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ type: 'pkcs8', format: 'pem' });
  const secrets = { APPLE_IAP_KEY: JSON.stringify({ private_key, issuer: 'test', kid: 'test' }) };
  const t = { transactionId: '123', productId: 'ultrabody.plan_8w', bundleId: 'com.zenfit.app', quantity: 1,
    type: 'Non-Renewing Subscription', appAccountToken: proof, purchaseDate: start };
  global.fetch = async () => Response.json({ signedTransactionInfo: 'x.' + Buffer.from(JSON.stringify(t)).toString('base64url') + '.x' });
  const status = async () => (await verify(args, secrets)).status;
  assert.equal(await status(), 200);
  assert.equal((await verify({ ...args, proof: crypto.randomUUID() }, secrets)).status, 403);
  t.revocationDate = start;
  assert.equal(await status(), 403);
  delete t.revocationDate;
  t.bundleId = 'other';
  assert.equal(await status(), 403);
});
