import { Platform } from 'react-native';
import { FUNNEL_EVENTS_URL, META_PIXEL_ID } from './config';

// 퍼널 이벤트 로깅. FUNNEL_EVENTS_URL이 있으면 서버(supabase funnel-events)로 보낸다.
// 개인정보(이름, 정확한 체중 등)는 보내지 않는다.

const SESSION_KEY = 'simfit_funnel_sid';
const ATTR_KEY = 'simfit_funnel_attr';

const hasWindow = () => Platform.OS === 'web' && typeof window !== 'undefined';

function randomId(): string {
  try {
    const c = (globalThis as any).crypto;
    if (c?.randomUUID) return c.randomUUID();
  } catch {}
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export function getSessionId(): string {
  if (!hasWindow()) return 'native';
  try {
    let sid = window.localStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = randomId();
      window.localStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return 'nostorage';
  }
}

/** 첫 방문 시 utm_* 값을 저장해 두고 이후 이벤트에 붙인다 */
export function getAttribution(): Record<string, string> {
  if (!hasWindow()) return {};
  try {
    const saved = window.localStorage.getItem(ATTR_KEY);
    if (saved) return JSON.parse(saved);
    const q = new URLSearchParams(window.location.search);
    const attr: Record<string, string> = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'v'].forEach((k) => {
      const v = q.get(k);
      if (v) attr[k] = v.slice(0, 100);
    });
    if (document.referrer) attr.referrer = document.referrer.slice(0, 200);
    window.localStorage.setItem(ATTR_KEY, JSON.stringify(attr));
    return attr;
  } catch {
    return {};
  }
}

// 광고 전환 추적: 퍼널 이벤트를 Meta 픽셀 표준 이벤트로도 보낸다 (픽셀 ID 가 설정된 웹에서만)
const PIXEL_EVENTS: Record<string, string> = {
  landing_view: 'PageView', quiz_complete: 'Lead', paywall_view: 'ViewContent', checkout_click: 'InitiateCheckout', payment_success: 'Purchase',
};
function pixel(event: string, props: Record<string, any>) {
  const name = PIXEL_EVENTS[event];
  if (!META_PIXEL_ID || !name || !hasWindow()) return;
  const w = window as any;
  if (!w.fbq) {
    // Meta 가 안내하는 기본 설치 코드와 같은 동작 (호출을 큐에 쌓고 스크립트를 불러온다)
    const fbq: any = function (...args: any[]) { fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args); };
    fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
    w.fbq = fbq; w._fbq = fbq;
    const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    w.fbq('init', META_PIXEL_ID);
  }
  if (name === 'Purchase' || name === 'InitiateCheckout') {
    const value = props.plan === 'plan_4w' ? 9.99 : 14.99;
    w.fbq('track', name, { value, currency: 'USD', content_ids: [String(props.plan || '')] });
  } else w.fbq('track', name);
}

export function track(event: string, props: Record<string, string | number | boolean | undefined> = {}) {
  const payload = {
    event,
    props,
    sid: getSessionId(),
    attr: getAttribution(),
    ts: new Date().toISOString(),
  };
  if (__DEV__) console.log('[funnel]', event, props);
  try { pixel(event, props); } catch {}
  if (!FUNNEL_EVENTS_URL || !hasWindow()) return;
  try {
    const body = JSON.stringify(payload);
    // sendBeacon은 페이지 이동(결제창 리다이렉트) 중에도 전송된다
    if (navigator.sendBeacon) {
      navigator.sendBeacon(FUNNEL_EVENTS_URL, new Blob([body], { type: 'text/plain' }));
    } else {
      fetch(FUNNEL_EVENTS_URL, { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  } catch {}
}
