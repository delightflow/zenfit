// Apple과 Google의 서버 API 인증 및 단건 결제 상태를 확인한다.
const bundle = 'com.zenfit.app';
const utf8 = new TextEncoder();
const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const json = value => encode(utf8.encode(JSON.stringify(value)));

export function configured(provider, env) {
  return provider === 'android' ? !!env.GOOGLE_SERVICE_ACCOUNT : !!env.APPLE_IAP_KEY;
}

async function jwt(pem, header, claims) {
  const ec = header.alg === 'ES256';
  const algo = ec ? { name: 'ECDSA', namedCurve: 'P-256' } : { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, algo, false, ['sign']);
  const iat = Math.floor(Date.now() / 1000);
  const data = json({ typ: 'JWT', ...header }) + '.' + json({ ...claims, iat, exp: iat + 300 });
  const sig = await crypto.subtle.sign({ name: algo.name, hash: 'SHA-256' }, key, utf8.encode(data));
  return data + '.' + encode(new Uint8Array(sig));
}

async function google(token, env) {
  const account = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT);
  const aud = 'https://oauth2.googleapis.com/token';
  const assertion = await jwt(account.private_key, { alg: 'RS256' }, {
    iss: account.client_email, aud, scope: 'https://www.googleapis.com/auth/androidpublisher',
  });
  const auth = await fetch(aud, { method: 'POST', body: new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion,
  }) });
  if (!auth.ok) throw Error('Play authorization');
  const { access_token } = await auth.json();
  const url = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + bundle;
  const res = await fetch(url + '/purchases/productsv2/tokens/' + encodeURIComponent(token),
    { headers: { Authorization: 'Bearer ' + access_token } });
  if ([400, 404, 410].includes(res.status)) return;
  if (!res.ok) throw Error('Play unavailable');
  return res.json();
}

async function apple(id, env) {
  const { issuer, kid, private_key } = JSON.parse(env.APPLE_IAP_KEY);
  const token = await jwt(private_key, { alg: 'ES256', kid }, { iss: issuer, aud: 'appstoreconnect-v1', bid: bundle });
  const headers = { Authorization: 'Bearer ' + token };
  const path = '.apple.com/inApps/v1/transactions/' + id;
  let res = await fetch('https://api.storekit' + path, { headers });
  // App Review 및 TestFlight의 샌드박스 거래를 별도로 조회한다.
  if (res.status === 404 && (await res.clone().json()).errorCode === 4040010) {
    res = await fetch('https://api.storekit-sandbox' + path, { headers });
  }
  if ([400, 404].includes(res.status)) return;
  if (!res.ok) throw Error('Apple unavailable');
  // 영수증 본문은 Apple 서버에 직접 요청한 TLS 응답에서만 읽는다.
  const { signedTransactionInfo } = await res.json();
  return JSON.parse(atob(signedTransactionInfo.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')));
}

export async function verifyStore({ provider, key, plan, proof }, env) {
  const sku = 'ultrabody.' + plan;
  if (provider === 'android') {
    if (!/^[\w.:-]+$/.test(key) || key === '.' || key === '..') return;
    const order = await google(key, env);
    const line = order?.productLineItem?.[0];
    const details = line?.productOfferDetails;
    if (order?.purchaseStateContext?.purchaseState !== 'PURCHASED' || line?.productId !== sku ||
        details?.consumptionState !== 'CONSUMPTION_STATE_YET_TO_BE_CONSUMED' ||
        details.quantity !== 1 || details.refundableQuantity !== 1) return;
    return Date.parse(order.purchaseCompletionTime);
  }
  if (!/^\d{1,30}$/.test(key) || typeof proof !== 'string' || !/^[\da-f-]{36}$/i.test(proof)) return;
  const t = await apple(key, env);
  if (t?.transactionId !== key || t.bundleId !== bundle || t.productId !== sku ||
      t.revocationDate != null || t.quantity !== 1 || t.type !== 'Non-Renewing Subscription' ||
      t.appAccountToken?.toLowerCase() !== proof.toLowerCase()) return;
  return t.purchaseDate;
}
