import { AI_PROXY_URL } from './config';
import { tr, LANG } from './i18n';

export const isBodyAnalysisAvailable = () => !!AI_PROXY_URL;

/**
 * 체형 사진 AI 분석.
 * Gemini 키는 서버(Supabase Edge Function)에만 있고, 앱은 프록시만 호출한다.
 */
export async function analyzeBodyPhoto(base64: string, profile: any): Promise<string> {
  if (!AI_PROXY_URL) return tr('(AI 분석 서버가 아직 연결되지 않았습니다. 사진은 저장됐어요.)', '(The AI analysis server isn\'t connected yet. Your photo has been saved.)');
  try {
    const res = await fetch(AI_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: base64,
        profile: {
          gender: profile?.gender,
          age: profile?.age,
          height: profile?.height,
          weight: profile?.weight,
          targetWeight: profile?.targetWeight,
          goal: profile?.goal,
        },
        // 답변 언어 (서버 프롬프트가 이 값을 보고 언어를 정한다)
        lang: LANG,
      }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      console.error('[SimFit] body-analysis error:', res.status, json);
      return tr(`분석 실패 (${res.status}). 잠시 후 다시 시도해주세요.`, `Analysis failed (${res.status}). Please try again in a moment.`);
    }
    return json?.text || tr('분석 결과를 가져올 수 없습니다.', 'Couldn\'t get the analysis result.');
  } catch (e: any) {
    console.error('[SimFit] body-analysis fetch error:', e);
    return tr(`분석 중 오류: ${e?.message || '네트워크를 확인해주세요.'}`, `Analysis error: ${e?.message || 'Please check your network.'}`);
  }
}
