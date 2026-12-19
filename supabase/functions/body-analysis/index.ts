// 체형 사진 AI 분석 프록시. Gemini 키는 여기(서버 시크릿)에만 둔다.
//   supabase secrets set GEMINI_API_KEY=... ALLOWED_ORIGINS=https://delightflow.github.io
//   supabase functions deploy body-analysis --no-verify-jwt
import { corsHeaders, json, originAllowed } from '../_shared/cors.ts';

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.5-flash';
const MAX_IMAGE_B64 = 4_000_000; // 약 3MB 이미지

const num = (v: unknown, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : undefined;
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { error: 'method_not_allowed' }, 405);
  if (!originAllowed(req)) return json(req, { error: 'origin_not_allowed' }, 403);
  if (!GEMINI_API_KEY) return json(req, { error: 'server_not_configured' }, 500);

  let body: any;
  try { body = await req.json(); } catch { return json(req, { error: 'bad_json' }, 400); }
  const image = typeof body?.image === 'string' ? body.image : '';
  if (!image || image.length > MAX_IMAGE_B64) return json(req, { error: 'bad_image' }, 400);

  // 프롬프트는 서버에서 조립한다 (클라이언트가 임의 프롬프트로 키를 쓰지 못하게)
  const p = body?.profile ?? {};
  const gender = p.gender === 'female' ? '여성' : '남성';
  const goal = p.goal === 'lose' ? '체중 감량' : p.goal === 'gain' ? '근육 증가' : '체력 향상';
  const prompt = `당신은 피트니스 전문 트레이너입니다. 이 체형 사진을 분석해주세요.

사용자 정보: ${gender}, ${num(p.age, 10, 100) ?? '?'}세, ${num(p.height, 100, 230) ?? '?'}cm, ${num(p.weight, 25, 300) ?? '?'}kg
목표: ${goal} (목표 체중: ${num(p.targetWeight, 25, 300) ?? '?'}kg)

다음 항목을 200자 이내로 분석해주세요:
1. 현재 체형 평가 (간단히)
2. 추정 체지방률
3. 6개월 후 예상 변화
4. 맞춤 운동 조언 1가지

친근하고 동기부여가 되는 톤으로 작성해주세요. ${body?.lang === 'en' ? 'Answer in English (within 400 characters). Use lb for weight.' : '한국어로 답변하세요.'}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: image } }] }],
      }),
    },
  );
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    console.error('gemini error', res.status, data?.error?.message);
    return json(req, { error: 'upstream_error' }, 502);
  }
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return json(req, { text });
});
