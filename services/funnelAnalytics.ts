import { Platform } from 'react-native';
import { FUNNEL_EVENTS_URL } from './config';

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

export function track(event: string, props: Record<string, string | number | boolean | undefined> = {}) {
  const payload = {
    event,
    props,
    sid: getSessionId(),
    attr: getAttribution(),
    ts: new Date().toISOString(),
  };
  if (__DEV__) console.log('[funnel]', event, props);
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
