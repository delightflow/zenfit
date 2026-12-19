// 앱 언어(ko/en)를 시작할 때 한 번 정하고, 문장을 언어별로 고르는 tr() 를 제공한다
import { Platform } from 'react-native';

export type Lang = 'ko' | 'en';

const STORAGE_KEY = 'simfit_lang';

/**
 * 언어 결정 순서
 *  - 웹: 주소의 ?lang=en|ko (광고 링크용, localStorage에 기억) → 기억된 값 → 브라우저 언어
 *  - 네이티브: 기기 언어
 * 한국어가 아니면 영어로 보여준다.
 */
function detectLang(): Lang {
  const pick = (v?: string | null): Lang | null => (v === 'ko' || v === 'en' ? v : null);
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const fromUrl = pick(new URLSearchParams(window.location.search).get('lang'));
      if (fromUrl) {
        window.localStorage.setItem(STORAGE_KEY, fromUrl);
        return fromUrl;
      }
      const saved = pick(window.localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (e) {}
    const nav = typeof navigator !== 'undefined' ? navigator.language : '';
    return nav && !nav.toLowerCase().startsWith('ko') ? 'en' : 'ko';
  }
  try {
    const loc = Intl.DateTimeFormat().resolvedOptions().locale || '';
    return loc && !loc.toLowerCase().startsWith('ko') ? 'en' : 'ko';
  } catch (e) {
    return 'ko';
  }
}

export const LANG: Lang = detectLang();
export const isEn = LANG === 'en';

/** 한국어/영어 문장 중 현재 언어 것을 고른다: tr('시작하기', 'Start') */
export const tr = <T,>(ko: T, en: T): T => (isEn ? en : ko);

/**
 * 반복 표기(defaultReps 등)를 화면용으로 바꾼다. 데이터는 '30초'·'10(각)' 그대로 두고
 * ('초' 포함 여부로 시간 운동을 판별하므로) 보여줄 때만 '30s'·'10 each side' 로 바꾼다.
 */
export const fmtReps = (reps: string): string =>
  !isEn
    ? reps
    : reps
        .replace(/(\d+)초/g, '$1s')
        .replace(/(\d+)분/g, '$1 min')
        .replace(/\(각\)/g, ' each side')
        .replace(/\(좌우\)/g, ' per side');

/** 몸무게·중량 표시: 데이터는 kg 그대로, 영어는 lb 로 보여준다 (60 → '60kg' / '132 lb') */
export const fmtKg = (kg: number): string =>
  isEn ? `${Math.round(kg * 2.20462)} lb` : `${Math.round(kg * 10) / 10}kg`;

/** 키 표시: 데이터는 cm 그대로, 영어는 5'6" 형식 */
export const fmtCm = (cm: number): string => {
  if (!isEn) return `${cm}cm`;
  const inch = Math.round(cm / 2.54);
  return `${Math.floor(inch / 12)}'${inch % 12}"`;
};

/** 음성 안내(expo-speech) 언어 코드 */
export const SPEECH_LANG = isEn ? 'en-US' : 'ko-KR';
