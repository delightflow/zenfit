// 울트라바디(UltraBody) 8주 맨몸 홈트 플랜 — 웹 퀴즈 퍼널 정의
// 단건 결제(자동 갱신 없음). 금액은 서버(supabase/functions/payments-confirm)와 반드시 같아야 한다.

import type { UserProfile } from '../store/useStore';
import { isEn, tr } from '../services/i18n';
import { TOSS_READY, SUPPORT_EMAIL } from '../services/config';

export type PlanId = 'plan_4w' | 'plan_8w';

export interface PlanOffer {
  id: PlanId;
  weeks: number;
  price: number; // 한국어: KRW(VAT 포함), 영어: USD
  currency: 'KRW' | 'USD';
  title: string;
  orderName: string; // 결제창에 보이는 상품명
  badge?: string;
}

// 원화(토스)는 한국어 + 토스 설정이 있을 때만. 그 밖에는 한국어도 Polar 달러 가격으로 판다.
// 달러 가격은 Polar 상품(UltraBody 조직, services/config.ts 의 POLAR_LINKS)과 같아야 한다
export const USE_KRW = !isEn && TOSS_READY;

export const PLAN_OFFERS: PlanOffer[] = USE_KRW
  ? [
      { id: 'plan_8w', weeks: 8, price: 19900, currency: 'KRW', title: '8주 플랜', orderName: '울트라바디 8주 맨몸 홈트 플랜', badge: '추천' },
      { id: 'plan_4w', weeks: 4, price: 12900, currency: 'KRW', title: '4주 플랜', orderName: '울트라바디 4주 맨몸 홈트 플랜' },
    ]
  : [
      { id: 'plan_8w', weeks: 8, price: 14.99, currency: 'USD', title: tr('8주 플랜', '8-Week Plan'), orderName: 'UltraBody 8-Week Bodyweight Home Workout Plan', badge: tr('추천', 'Best value') },
      { id: 'plan_4w', weeks: 4, price: 9.99, currency: 'USD', title: tr('4주 플랜', '4-Week Plan'), orderName: 'UltraBody 4-Week Bodyweight Home Workout Plan' },
    ];

export const DEFAULT_PLAN: PlanId = 'plan_8w';

export const getOffer = (id: PlanId) => PLAN_OFFERS.find((p) => p.id === id)!;

/** 금액 표시: 원화 19,900원 / 달러 $14.99 */
export const formatWon = (n: number) => (USE_KRW ? `${n.toLocaleString('ko-KR')}원` : `$${n.toFixed(2)}`);

/** 하루 가격 (원 단위 반올림, 달러는 센트 단위 반올림) */
export const perDay = (o: PlanOffer) => (USE_KRW ? Math.round(o.price / (o.weeks * 7)) : Math.round((o.price / (o.weeks * 7)) * 100) / 100);

// ───────────────────────── 광고 ↔ 랜딩 메시지 일치 ─────────────────────────
// 광고 URL의 ?v= 값에 따라 퀴즈 첫 화면 헤드라인을 광고와 같은 메시지로 맞춘다.
// (marketing/ads 의 영상 컨셉과 1:1)
export interface LandingVariant { emoji: string; title: string; sub: string }

export const LANDING_VARIANTS: Record<string, LandingVariant> = {
  default: { emoji: '🏠💪', title: tr('8주 맨몸 홈트 플랜', '8-Week Bodyweight Home Workout Plan'), sub: tr('기구 없이, 집에서, 하루 20분.\n1분 퀴즈로 내 몸에 맞는 플랜을 받아보세요.', 'No equipment. At home. 20 minutes a day.\nTake the 1-minute quiz to get a plan built for your body.') },
  pushup: { emoji: '💪', title: tr('푸시업 0개여도\n시작할 수 있어요', 'Can\'t do a single push-up?\nYou can still start'), sub: tr('지금 몇 개 하는지 알려주세요.\n그 수준에서 시작하는 8주 맨몸 코스를 짜드려요.', 'Tell us how many you can do now.\nWe\'ll build an 8-week bodyweight course that starts right there.') },
  monday: { emoji: '📅', title: tr('월요일부터,\n헬스장 말고 거실에서', 'Starting Monday,\nskip the gym. Use your living room'), sub: tr('기구 0개, 하루 20분.\n1분 퀴즈로 이번 주 월요일 루틴을 받아보세요.', 'Zero equipment, 20 minutes a day.\nTake the 1-minute quiz to get this Monday\'s routine.') },
  norenew: { emoji: '🔒', title: tr('자동결제 없는\n8주 홈트 플랜', '8-week home workout plan.\nNo auto-renewal'), sub: tr('한 번 결제하고 8주 동안. 해지할 필요가 없어요.\n1분 퀴즈로 내 플랜부터 확인하세요.', 'Pay once, train for 8 weeks. Nothing to cancel.\nTake the 1-minute quiz to see your plan first.') },
  back: { emoji: '🔙', title: tr('기구 없이\n등·어깨 운동', 'Back & shoulder workouts\nwith no equipment'), sub: tr('문틀·의자·수건이면 충분해요.\n등·어깨를 포함한 8주 맨몸 코스를 받아보세요.', 'A doorframe, a chair and a towel are all you need.\nGet an 8-week bodyweight course that covers your back and shoulders.') },
  routine: { emoji: '⏱️', title: tr('거실 20분,\n따라 하면 끝', '20 minutes in your living room.\nJust follow along'), sub: tr('동작마다 3D 시연을 보며 따라 하는 8주 맨몸 코스.\n1분 퀴즈로 내 수준의 루틴을 받아보세요.', 'An 8-week bodyweight course with a 3D demo for every move.\nTake the 1-minute quiz to get a routine at your level.') },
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
  // by: 앞에서 고른 답(answers[by])에 따라 variants 의 제목·본문을 보여 준다 (답변에 대한 응원 화면)
  | { kind: 'info'; id: string; emoji: string; title: string; body: string; by?: string; variants?: Record<string, { title: string; body: string }> };

export const QUIZ_STEPS: QuizStep[] = [
  {
    kind: 'single', id: 'gender', title: tr('성별을 알려주세요', 'What\'s your gender?'),
    subtitle: tr('운동 강도와 칼로리 계산에 사용돼요', 'We use this for workout intensity and calorie estimates'),
    options: [
      { value: 'female', label: tr('여성', 'Female'), emoji: '🙋‍♀️' },
      { value: 'male', label: tr('남성', 'Male'), emoji: '🙋‍♂️' },
    ],
  },
  {
    kind: 'single', id: 'ageRange', title: tr('나이대를 골라주세요', 'What\'s your age range?'),
    options: [
      { value: '18-29', label: tr('18–29세', '18–29') },
      { value: '30-39', label: tr('30–39세', '30–39') },
      { value: '40-49', label: tr('40–49세', '40–49') },
      { value: '50+', label: tr('50세 이상', '50+') },
    ],
  },
  {
    kind: 'single', id: 'goal', title: tr('8주 동안 가장 이루고 싶은 건?', 'What do you want most from the next 8 weeks?'),
    options: [
      { value: 'lose', label: tr('체중 감량', 'Lose weight'), emoji: '🔥', desc: tr('군살을 빼고 가벼운 몸', 'Burn fat and feel lighter') },
      { value: 'gain', label: tr('탄탄한 근육', 'Build lean muscle'), emoji: '💪', desc: tr('맨몸으로 라인 만들기', 'Get toned with bodyweight moves') },
      { value: 'maintain', label: tr('체력·건강', 'Fitness & health'), emoji: '💚', desc: tr('덜 지치고 덜 아픈 몸', 'More energy, fewer aches') },
    ],
  },
  {
    kind: 'info', id: 'info_goal', emoji: '🎯', by: 'goal',
    title: tr('목표에 맞춰 플랜을 짜드릴게요', 'We\'ll build your plan around that goal'),
    body: tr('답변을 바탕으로 동작과 난이도를 정해요.', 'Your answers decide which moves you get and how hard they are.'),
    variants: {
      lose: { title: tr('집에서도 충분히 뺄 수 있어요', 'You can slim down right at home'), body: tr('기구 없이도 전신을 쓰는 동작을 이어 하면 심박수가 올라가요. 플랜은 근력 동작과 유산소 동작을 내 수준에 맞게 섞어요.', 'Full-body moves done back to back raise your heart rate with no equipment. Your plan mixes strength and cardio moves at your level.') },
      gain: { title: tr('맨몸으로도 근육은 만들어져요', 'You can build muscle with just your body'), body: tr('매주 조금씩 어려운 동작으로 바꿔서 근육에 새로운 자극을 줘요. 덤벨이 없어도 돼요.', 'Each week the moves get a little harder, so your muscles keep being challenged. No dumbbells needed.') },
      maintain: { title: tr('덜 지치고 덜 뻐근한 몸으로', 'More energy, fewer aches'), body: tr('하루 20분을 꾸준히 하면 체력이 붙고, 자세를 받쳐 주는 근육이 단단해져요.', 'A steady 20 minutes a day builds stamina and strengthens the muscles that support your posture.') },
    },
  },
  {
    kind: 'single', id: 'bodyType', title: tr('지금 내 체형에 가장 가까운 건?', 'Which is closest to your body type now?'),
    options: [
      { value: 'slim', label: tr('마른 편', 'Slim'), emoji: '🧍' },
      { value: 'average', label: tr('보통', 'Average'), emoji: '🙂' },
      { value: 'chubby', label: tr('살짝 통통', 'A little extra'), emoji: '🫠' },
      { value: 'heavy', label: tr('체중 관리가 필요', 'Need to manage my weight'), emoji: '⚖️' },
    ],
  },
  {
    kind: 'multi', id: 'focus', title: tr('집중하고 싶은 부위를 골라주세요', 'Which areas do you want to focus on?'),
    subtitle: tr('여러 개 선택할 수 있어요', 'Pick as many as you like'), min: 1,
    options: [
      { value: 'back_shoulder', label: tr('등·어깨 라인', 'Back & shoulders'), emoji: '🔙' },
      { value: 'belly', label: tr('뱃살·코어', 'Belly & core'), emoji: '🎯' },
      { value: 'arms', label: tr('팔뚝', 'Arms'), emoji: '💪' },
      { value: 'legs', label: tr('하체·엉덩이', 'Legs & glutes'), emoji: '🦵' },
      { value: 'chest', label: tr('가슴', 'Chest'), emoji: '🫁' },
    ],
  },
  {
    kind: 'info', id: 'info_back', emoji: '🔙',
    title: tr('등·어깨도 맨몸으로 충분히 단련돼요', 'You can train your back and shoulders with just your body'),
    body: tr('기구가 없어도 엎드려 Y-T-W 레이즈, 문틀 로우, 파이크 푸시업처럼 체중과 집에 있는 문틀·의자만으로 등과 어깨를 자극할 수 있어요. 울트라바디 플랜은 부위별로 맨몸 동작을 골라 넣어요.', 'No equipment needed. Moves like prone Y-T-W raises, doorframe rows and pike push-ups work your back and shoulders using your body weight and a doorframe or chair at home. Your UltraBody plan picks bodyweight moves for each area.'),
  },
  {
    kind: 'single', id: 'experience', title: tr('운동 경험은 어느 정도인가요?', 'How much workout experience do you have?'),
    options: [
      { value: 'none', label: tr('거의 처음이에요', 'I\'m just getting started'), emoji: '🌱' },
      { value: 'some', label: tr('가끔 해요', 'I work out now and then'), emoji: '🌿' },
      { value: 'regular', label: tr('꾸준히 하고 있어요', 'I train regularly'), emoji: '🌳' },
    ],
  },
  {
    kind: 'single', id: 'pushups', title: tr('푸시업을 한 번에 몇 개 할 수 있나요?', 'How many push-ups can you do in a row?'),
    subtitle: tr('무릎 대고 하는 것도 괜찮아요', 'Knee push-ups count too'),
    options: [
      { value: '0', label: tr('아직 못 해요', 'None yet') },
      { value: '1-5', label: tr('1–5개', '1–5') },
      { value: '6-15', label: tr('6–15개', '6–15') },
      { value: '16+', label: tr('16개 이상', '16+') },
    ],
  },
  {
    kind: 'info', id: 'info_pushups', emoji: '💪', by: 'pushups',
    title: tr('지금 수준에서 시작해요', 'We start right where you are'),
    body: tr('푸시업 개수에 맞춰 첫 주 동작을 골라요.', 'Your first week is picked to match your push-up count.'),
    variants: {
      '0': { title: tr('0개여도 괜찮아요', 'Zero is a fine place to start'), body: tr('의자에 손을 짚는 푸시업과 무릎 푸시업부터 시작해서, 한 단계씩 바닥 푸시업으로 올라가요.', 'You start with hands-on-a-chair and knee push-ups, then work up to floor push-ups one step at a time.') },
      '1-5': { title: tr('좋은 출발이에요', 'That\'s a solid start'), body: tr('쉬운 변형으로 횟수를 채우면서 자세를 잡고, 주마다 바닥 푸시업 횟수를 늘려가요.', 'Easier variations fill in your reps while you lock in form, and floor push-ups go up week by week.') },
      '6-15': { title: tr('기본기가 있네요', 'You\'ve got the basics down'), body: tr('일반 푸시업을 기본으로 하고, 뒤로 갈수록 더 어려운 변형을 넣어요.', 'Standard push-ups are your base, with harder variations added as the weeks go on.') },
      '16+': { title: tr('이미 탄탄해요', 'You\'re already strong'), body: tr('다이아몬드 푸시업, 파이크 푸시업처럼 난이도 높은 동작으로 시작해요.', 'You start with tougher moves like diamond and pike push-ups.') },
    },
  },
  {
    kind: 'single', id: 'duration', title: tr('하루에 운동할 수 있는 시간은?', 'How much time can you work out each day?'),
    options: [
      { value: '15', label: tr('15분 이하', '15 min or less'), emoji: '⏱️' },
      { value: '20', label: tr('20분 정도', 'About 20 min'), emoji: '⏱️' },
      { value: '30', label: tr('30분 정도', 'About 30 min'), emoji: '⏱️' },
      { value: '45', label: tr('45분 이상', '45 min or more'), emoji: '⏱️' },
    ],
  },
  {
    kind: 'single', id: 'frequency', title: tr('일주일에 며칠 운동할까요?', 'How many days a week?'),
    subtitle: tr('처음이라면 주 3회를 추천해요', 'If you\'re new, we recommend 3 days a week'),
    options: [
      { value: '2', label: tr('주 2회', '2 days') },
      { value: '3', label: tr('주 3회', '3 days'), desc: tr('추천', 'Recommended') },
      { value: '4', label: tr('주 4회', '4 days') },
      { value: '5', label: tr('주 5회', '5 days') },
    ],
  },
  {
    kind: 'info', id: 'info_habit', emoji: '📅',
    title: tr('8주는 습관이 되는 시간이에요', '8 weeks is long enough to build a habit'),
    body: tr('처음 몇 주는 동작을 익히고, 이후 반복 횟수와 난이도를 조금씩 올려요. 매 운동마다 음성 코칭이 세트와 휴식을 안내해서 혼자서도 이어갈 수 있어요.', 'In the first weeks you learn the moves, then reps and difficulty go up little by little. Voice coaching guides every set and rest, so you can keep going on your own.'),
  },
  // 영어는 인치·파운드로 입력받고 profileFromAnswers 에서 cm·kg 로 바꾼다
  { kind: 'number', id: 'height', title: tr('키를 알려주세요', 'How tall are you?'), subtitle: tr(undefined, 'In inches. 5 ft 6 in = 66 in'), unit: tr('cm', 'in'), min: tr(120, 48), max: tr(220, 87), placeholder: tr('165', '66') },
  { kind: 'number', id: 'weight', title: tr('현재 몸무게는?', 'What\'s your current weight?'), unit: tr('kg', 'lb'), min: tr(30, 66), max: tr(200, 440), placeholder: tr('60', '150') },
  { kind: 'number', id: 'targetWeight', title: tr('목표 몸무게는?', 'What\'s your goal weight?'), subtitle: tr('건강한 범위 안에서 정해보세요', 'Pick something in a healthy range'), unit: tr('kg', 'lb'), min: tr(30, 66), max: tr(200, 440), placeholder: tr('55', '140') },
  { kind: 'text', id: 'name', title: tr('뭐라고 불러드릴까요?', 'What should we call you?'), subtitle: tr('플랜에 표시돼요 (선택)', 'Shown on your plan (optional)'), placeholder: tr('닉네임', 'Nickname'), optional: true },
];

/** 퀴즈 위쪽에 보이는 구간 이름 (내 프로필 → 운동 습관 → 내 몸) */
export function quizSection(id: string): string {
  if (['experience', 'pushups', 'info_pushups', 'duration', 'frequency', 'info_habit'].includes(id)) return tr('운동 습관', 'Activity');
  if (['height', 'weight', 'targetWeight', 'name'].includes(id)) return tr('내 몸', 'My Body');
  return tr('내 프로필', 'My Profile');
}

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

/** 퀴즈에 입력한 키·몸무게를 cm·kg 로 (영어는 in·lb 로 입력받음). 소수 첫째 자리 반올림 */
export const answerCm = (v: any): number => (Number(v) ? Math.round(Number(v) * (isEn ? 2.54 : 1) * 10) / 10 : 0);
export const answerKg = (v: any): number => (Number(v) ? Math.round(Number(v) * (isEn ? 0.45359237 : 1) * 10) / 10 : 0);

export function profileFromAnswers(a: Record<string, any>, weeks: number): UserProfile {
  const weight = answerKg(a.weight) || 60;
  return {
    name: (a.name || '').trim(),
    gender: a.gender === 'male' ? 'male' : 'female',
    age: AGE_MID[a.ageRange] ?? 30,
    height: answerCm(a.height) || 165,
    weight,
    targetWeight: answerKg(a.targetWeight) || weight,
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
  // 진단처럼 보이지 않게 범위만 알려 준다 (정상 상한: 한국 23, 그 밖 25)
  if (v < 18.5) return tr('기준보다 낮음', 'Below range');
  if (v < (isEn ? 25 : 23)) return tr('정상 범위', 'Normal range');
  return tr('기준보다 높음', 'Above range');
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

export const REFUND_POLICY = [
  tr('이 상품은 1회 결제 상품이며 자동으로 갱신·재결제되지 않습니다.', 'This is a one-time purchase. It never renews or charges you again.'),
  tr('결제일로부터 7일 이내라면 이유를 묻지 않고 전액 환불해 드립니다.', 'Full refund within 7 days of purchase, no questions asked.'),
  tr(`환불·문의는 결제에 쓴 이메일 주소와 함께 ${SUPPORT_EMAIL} 로 보내 주세요. 영업일 기준 2일 안에 답변드립니다.`, `For refunds or help, email ${SUPPORT_EMAIL} with the email address you paid with. We reply within 2 business days.`),
];

/** 건강 면책 문구 (결과·결제 화면) */
export const HEALTH_DISCLAIMER = tr(
  '이 플랜은 일반적인 운동 안내이며 의학적 조언이 아닙니다. 질환이나 부상이 있거나 임신 중이라면 시작 전에 의사와 상담하세요.',
  'This plan is general fitness guidance, not medical advice. If you have a medical condition or injury, or are pregnant, talk to your doctor before starting.',
);
