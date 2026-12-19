// 퀴즈 퍼널 이벤트 수집 (sendBeacon → text/plain JSON)
//   supabase functions deploy funnel-events --no-verify-jwt
import { corsHeaders, json, originAllowed } from '../_shared/cors.ts';
import { insertRow } from '../_shared/db.ts';

const EVENT_RE = /^[a-z_]{2,40}$/;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { error: 'method_not_allowed' }, 405);
  if (!originAllowed(req)) return json(req, { error: 'origin_not_allowed' }, 403);

  const text = await req.text();
  if (text.length > 4000) return json(req, { error: 'too_large' }, 413);
  let p: any;
  try { p = JSON.parse(text); } catch { return json(req, { error: 'bad_json' }, 400); }
  if (!EVENT_RE.test(p?.event ?? '')) return json(req, { error: 'bad_event' }, 400);

  await insertRow('funnel_events', {
    event: p.event,
    session_id: String(p.sid ?? '').slice(0, 64),
    props: typeof p.props === 'object' ? p.props : {},
    attribution: typeof p.attr === 'object' ? p.attr : {},
    client_ts: typeof p.ts === 'string' ? p.ts.slice(0, 40) : null,
  });
  return json(req, { ok: true });
});
