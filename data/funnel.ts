// 심핏 8주 맨몸 홈트 플랜 — 웹 퀴즈 퍼널 정의
// 단건 결제(자동 갱신 없음). 금액은 서버(supabase/functions/payments-confirm)와 반드시 같아야 한다.

import type { UserProfile } from '../store/useStore';

export type PlanId = 'plan_4w' | 'plan_8w';

export interface PlanOffer {
  id: PlanId;
  weeks: number;
  price: number; // KRW, VAT 포함
  title: string;
  orderName: string; // 결제창에 보이는 상품명
  badge?: string;
}

export const PLAN_OFFERS: PlanOffer[] = [
  { id: 'plan_8w', weeks: 8, price: 19900, title: '8주 플랜', orderName: '심핏 8주 맨몸 홈트 플랜', badge: '추천' },
  { id: 'plan_4w', weeks: 4, price: 12900, title: '4주 플랜', orderName: '심핏 4주 맨몸 홈트 플랜' },
];

export const DEFAULT_PLAN: PlanId = 'plan_8w';

export const getOffer = (id: PlanId) => PLAN_OFFERS.find((p) => p.id === id)!;

export const formatWon = (n: number) => `${n.toLocaleString('ko-KR')}원`;

/** 하루 가격 (원 단위 반올림) */
export const perDay = (o: PlanOffer) => Math.round(o.price / (o.weeks * 7));

// ───────────────────────── 광고 ↔ 랜딩 메시지 일치 ─────────────────────────
// 광고 URL의 ?v= 값에 따라 퀴즈 첫 화면 헤드라인을 광고와 같은 메시지로 맞춘다.
// (marketing/ads 의 영상 컨셉과 1:1)
export interface LandingVariant { emoji: string; title: string; sub: string }

export const LANDING_VARIANTS: Record<string, LandingVariant> = {
  default: { emoji: '🏠💪', title: '8주 맨몸 홈트 플랜', sub: '기구 없이, 집에서, 하루 20분.\n1분 퀴즈로 내 몸에 맞는 플랜을 받아보세요.' },
  pushup: { emoji: '💪', title: '푸시업 0개여도\n시작할 수 있어요', sub: '지금 몇 개 하는지 알려주세요.\n그 수준에서 시작하는 8주 맨몸 코스를 짜드려요.' },
  monday: { emoji: '📅', title: '월요일부터,\n헬스장 말고 거실에서', sub: '기구 0개, 하루 20분.\n1분 퀴즈로 이번 주 월요일 루틴을 받아보세요.' },
  norenew: { emoji: '🔒', title: '자동결제 없는\n8주 홈트 플랜', sub: '한 번 결제하고 8주 동안. 해지할 필요가 없어요.\n1분 퀴즈로 내 플랜부터 확인하세요.' },
  back: { emoji: '🔙', title: '기구 없이\n등·어깨 운동', sub: '문틀·의자·수건이면 충분해요.\n등·어깨를 포함한 8주 맨몸 코스를 받아보세요.' },
  routine: { emoji: '⏱️', title: '거실 20분,\n따라 하면 끝', sub: '동작마다 3D 시연을 보며 따라 하는 8주 맨몸 코스.\n1분 퀴즈로 내 수준의 루틴을 받아보세요.' },
};

export const landingVariant = (v?: string | null): LandingVariant =>
  (v && LANDING_VARIANTS[v]) || LANDING_VARIANTS.default;

// ───────────────────────── 퀴즈 질문 ─────────────────────────

export interface QuizOption {
  value: string;
  label: string;
  emoji?: string;
  desc?: string;
}

export type QuizStep =
  | { kind: 'single'; id: string; title: string; subtitle?: string; options: QuizOption[] }
  | { kind: 'multi'; id: string; title: string; subtitle?: string; options: QuizOption[]; min?: number }
  | { kind: 'number'; id: string; title: string; subtitle?: string; unit: string; min: number; max: number; placeholder: string }
  | { kind: 'text'; id: string; title: string; subtitle?: string; placeholder: string; optional?: boolean }
  | { kind: 'info'; id: string; emoji: string; title: string; body: string };

export const QUIZ_STEPS: QuizStep[] = [
  {
    kind: 'single', id: 'gender', title: '성별을 알려주세요',
    subtitle: '운동 강도와 칼로리 계산에 사용돼요',
    options: [
      { value: 'female', label: '여성', emoji: '🙋‍♀️' },
      { value: 'male', label: '남성', emoji: '🙋‍♂️' },
    ],
  },
  {
    kind: 'single', id: 'ageRange', title: '나이대를 골라주세요',
    options: [
      { value: '18-29', label: '18–29세' },
      { value: '30-39', label: '30–39세' },
      { value: '40-49', label: '40–49세' },
      { value: '50+', label: '50세 이상' },
    ],
  },
  {
    kind: 'single', id: 'goal', title: '8주 동안 가장 이루고 싶은 건?',
    options: [
      { value: 'lose', label: '체중 감량', emoji: '🔥', desc: '군살을 빼고 가벼운 몸' },
      { value: 'gain', label: '탄탄한 근육', emoji: '💪', desc: '맨몸으로 라인 만들기' },
      { value: 'maintain', label: '체력·건강', emoji: '💚', desc: '덜 지치고 덜 아픈 몸' },
    ],
  },
  {
    kind: 'single', id: 'bodyType', title: '지금 내 체형에 가장 가까운 건?',
    options: [
      { value: 'slim', label: '마른 편', emoji: '🧍' },
      { value: 'average', label: '보통', emoji: '🙂' },
      { value: 'chubby', label: '살짝 통통', emoji: '🫠' },
      { value: 'heavy', label: '체중 관리가 필요', emoji: '⚖️' },
    ],
  },
  {
    kind: 'multi', id: 'focus', title: '집중하고 싶은 부위를 골라주세요',
    subtitle: '여러 개 선택할 수 있어요', min: 1,
    options: [
      { value: 'back_shoulder', label: '등·어깨 라인', emoji: '🔙' },
      { value: 'belly', label: '뱃살·코어', emoji: '🎯' },
      { value: 'arms', label: '팔뚝', emoji: '💪' },
      { value: 'legs', label: '하체·엉덩이', emoji: '🦵' },
      { value: 'chest', label: '가슴', emoji: '🫁' },
    ],
  },
  {
    kind: 'info', id: 'info_back', emoji: '🔙',
    title: '등·어깨도 맨몸으로 충분히 단련돼요',
    body: '기구가 없어도 엎드려 Y-T-W 레이즈, 문틀 로우, 파이크 푸시업처럼 체중과 집에 있는 문틀·의자만으로 등과 어깨를 자극할 수 있어요. 심핏 플랜은 부위별로 맨몸 동작을 골라 넣어요.',
  },
  {
    kind: 'single', id: 'experience', title: '운동 경험은 어느 정도인가요?',
    options: [
      { value: 'none', label: '거의 처음이에요', emoji: '🌱' },
      { value: 'some', label: '가끔 해요', emoji: '🌿' },
      { value: 'regular', label: '꾸준히 하고 있어요', emoji: '🌳' },
    ],
  },
  {
    kind: 'single', id: 'pushups', title: '푸시업을 한 번에 몇 개 할 수 있나요?',
    subtitle: '무릎 대고 하는 것도 괜찮아요',
    options: [
      { value: '0', label: '아직 못 해요' },
      { value: '1-5', label: '1–5개' },
      { value: '6-15', label: '6–15개' },
      { value: '16+', label: '16개 이상' },
    ],
  },
  {
    kind: 'single', id: 'duration', title: '하루에 운동할 수 있는 시간은?',
    options: [
      { value: '15', label: '15분 이하', emoji: '⏱️' },
      { value: '20', label: '20분 정도', emoji: '⏱️' },
      { value: '30', label: '30분 정도', emoji: '⏱️' },
      { value: '45', label: '45분 이상', emoji: '⏱️' },
    ],
  },
  {
    kind: 'single', id: 'frequency', title: '일주일에 며칠 운동할까요?',
    subtitle: '처음이라면 주 3회를 추천해요',
    options: [
      { value: '2', label: '주 2회' },
      { value: '3', label: '주 3회', desc: '추천' },
      { value: '4', label: '주 4회' },
      { value: '5', label: '주 5회' },
    ],
  },
  {
    kind: 'info', id: 'info_habit', emoji: '📅',
    title: '8주는 습관이 되는 시간이에요',
    body: '처음 몇 주는 동작을 익히고, 이후 반복 횟수와 난이도를 조금씩 올려요. 매 운동마다 음성 코칭이 세트와 휴식을 안내해서 혼자서도 이어갈 수 있어요.',
  },
  { kind: 'number', id: 'height', title: '키를 알려주세요', unit: 'cm', min: 120, max: 220, placeholder: '165' },
  { kind: 'number', id: 'weight', title: '현재 몸무게는?', unit: 'kg', min: 30, max: 200, placeholder: '60' },
  { kind: 'number', id: 'targetWeight', title: '목표 몸무게는?', subtitle: '건강한 범위 안에서 정해보세요', unit: 'kg', min: 30, max: 200, placeholder: '55' },
  { kind: 'text', id: 'name', title: '뭐라고 불러드릴까요?', subtitle: '플랜에 표시돼요 (선택)', placeholder: '닉네임', optional: true },
];

// ───────────────────────── 답변 → 프로필 ─────────────────────────

const AGE_MID: Record<string, number> = { '18-29': 25, '30-39': 35, '40-49': 45, '50+': 55 };

const FREQ_TO_DAYS: Record<string, number[]> = {
  '2': [1, 4], '3': [1, 3, 5], '4': [1, 2, 4, 5], '5': [1, 2, 3, 4, 5],
};

const FOCUS_TO_LABEL: Record<string, string> = {
  back_shoulder: '등', belly: '복근', arms: '팔', legs: '하체', chest: '가슴',
};

export function experienceFromAnswers(a: Record<string, any>): UserProfile['experience'] {
  const push = a.pushups as string;
  if (a.experience === 'regular' && push === '16+') return 'advanced';
  if (a.experience === 'regular' || push === '6-15' || push === '16+') return 'intermediate';
  return 'beginner';
}

export function profileFromAnswers(a: Record<string, any>, weeks: number): UserProfile {
  const weight = Number(a.weight) || 60;
  return {
    name: (a.name || '').trim(),
    gender: a.gender === 'male' ? 'male' : 'female',
    age: AGE_MID[a.ageRange] ?? 30,
    height: Number(a.height) || 165,
    weight,
    targetWeight: Number(a.targetWeight) || weight,
    goal: a.goal === 'lose' || a.goal === 'gain' ? a.goal : 'maintain',
    experience: experienceFromAnswers(a),
    workoutDays: FREQ_TO_DAYS[a.frequency] ?? [1, 3, 5],
    focusAreas: (a.focus as string[] | undefined)?.map((f) => FOCUS_TO_LABEL[f]).filter(Boolean) ?? [],
    planWeeks: weeks,
  };
}

// ───────────────────────── 결과 화면 계산 ─────────────────────────

export function bmi(heightCm: number, weightKg: number): number {
  const h = heightCm / 100;
  return h > 0 ? Math.round((weightKg / (h * h)) * 10) / 10 : 0;
}

export function bmiLabel(v: number): string {
  if (v < 18.5) return '저체중';
  if (v < 23) return '정상';
  if (v < 25) return '과체중';
  return '비만';
}

/**
 * 8주 체중 예상치 (보수적).
 * 감량: 주당 체중의 0.5%까지 (일반적 권장 범위 0.5–1% 중 하한), 목표 체중에서 멈춤.
 * 증량/유지: 체중 변화는 거의 없다고 표시.
 * 화면에는 반드시 '예상치이며 개인차가 있다'고 함께 표시할 것.
 */
export function projectWeights(weight: number, target: number, weeks = 8): number[] {
  const out: number[] = [weight];
  let w = weight;
  for (let i = 1; i <= weeks; i++) {
    if (target < w) w = Math.max(target, w - w * 0.005);
    else if (target > w) w = Math.min(target, w + 0.1);
    out.push(Math.round(w * 10) / 10);
  }
  return out;
}

// ───────────────────────── 결제 페이지 고지 ─────────────────────────
// ⚠️ 통신판매 고지 의무 항목 — 실제 사업자 정보로 채워야 PG 심사·실결제 가능.
export const BUSINESS_INFO = {
  company: '(상호 입력 필요)',
  ceo: '(대표자 입력 필요)',
  bizNo: '(사업자등록번호 입력 필요)',
  mailOrderNo: '(통신판매업 신고번호 입력 필요)',
  address: '(사업장 주소 입력 필요)',
  contact: '(고객센터 이메일·전화 입력 필요)',
};

// ⚠️ 초안 — 운영 정책 확정 후 수정할 것
export const REFUND_POLICY = [
  '이 상품은 1회 결제 상품이며 자동으로 갱신·재결제되지 않습니다.',
  '결제일로부터 7일 이내이고 플랜 운동을 한 번도 시작하지 않았다면 전액 환불해 드립니다.',
  '운동을 시작한 뒤에는 남은 이용 기간에 비례해 환불해 드립니다.',
  '환불은 고객센터로 요청해 주세요. 결제 수단으로 영업일 기준 3–7일 내 취소됩니다.',
];
