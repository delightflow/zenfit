// 퀴즈와 홈, 운동 타이머, 리포트에서 같은 날짜와 운동 구성을 사용한다.
import type { UserProfile, WorkoutLog } from '../store/useStore';
import { tr } from '../services/i18n';
import { exercises, Exercise } from './exercises';
import { getCourseStatus, templateFor } from './course';
import type { StudioClass } from './studio';

export type Effort = NonNullable<WorkoutLog['coach']>['effort'];
export const effortText = {
  easy: tr('여유 있었어요', 'Easy'), right: tr('적당했어요', 'Just right'), hard: tr('힘들었어요', 'Hard'),
};
export function adjust(value: number, change: number) {
  return Math.min(10, Math.max(-10, value + change));
}

const goals = [
  tr('서두르지 않고 자세 익히기', 'Learn the moves at your own pace'),
  tr('같은 속도로 한 바퀴 완주하기', 'Keep a steady pace for a full round'),
  tr('동작 내내 편하게 호흡하기', 'Breathe steadily through each move'),
  tr('강도를 낮추고 자세 점검하기', 'Ease off and check your form'),
  tr('첫 주보다 긴 구간에 도전하기', 'Try a longer work interval'),
  tr('마지막 바퀴까지 리듬 유지하기', 'Keep your rhythm in the last round'),
  tr('자세가 흐트러지기 전에 쉬기', 'Take breaks before form slips'),
  tr('첫 주와 비교해 운동 시간과 체감 강도 살펴보기', 'Compare your time and effort with week one'),
];
export function mission(week: number, length: number) {
  return goals[templateFor(week, length).week - 1];
}

const sizes = {
  15: { warm: 2, count: 4, rounds: 3, cool: 1 },
  20: { warm: 2, count: 5, rounds: 3, cool: 3 },
  30: { warm: 3, count: 6, rounds: 4, cool: 3 },
  45: { warm: 3, count: 8, rounds: 5, cool: 2 },
};
const catalog = new Map(exercises.map(e => [e.id, e]));
const move = (id: string) => catalog.get(id)!;
export type Stage = { phase: 'warm' | 'work' | 'rest' | 'cool'; seconds: number; exercise: Exercise; round: number };
export function buildSession(profile: UserProfile, week: number, index: number, adjustment = 0,
  extra?: { lesson: StudioClass; rounds: number }) {
  const length = ([15, 20, 30, 45].find(n => n === profile.sessionMinutes) ?? 20) as keyof typeof sizes;
  const { warm, count, rounds, cool } = extra
    ? {warm:1, count:extra.lesson.ids.length, rounds:extra.rounds, cool:1} : sizes[length];
  const minutes = warm + count * rounds + cool;
  const w = templateFor(week, profile.planWeeks ?? 8).week;
  const variant = (index + Math.floor((week - 1) / 2)) % 3;
  const novice = profile.experience === 'beginner' || profile.pushups === '0';
  const incline = !['6-15', '16+'].includes(profile.pushups ?? '');
  const press = incline ? 'incline_pushup' : profile.pushups === '16+' && variant !== 1
    ? 'diamond_pushup' : w >= 5 && variant === 2 ? 'wide_pushup' : 'pushup';
  const legs = ['squat', 'glute_bridge', 'lunge'][variant];
  const core = ['dead_bug', 'bird_dog', 'plank'][variant];
  const back = ['prone_ytw', 'reverse_snow_angel', 'wall_slide'][variant];
  const targets: Record<string, [string, string]> = {
    '가슴': [press, tr('가슴', 'Chest')], '팔': ['towel_bicep_curl', tr('팔', 'Arms')],
    '하체': [legs, tr('하체', 'Legs')], '복근': [core, tr('코어', 'Core')], '등': [back, tr('등·어깨', 'Back & shoulders')],
  };
  const focus = (profile.focusAreas ?? []).map(key => targets[key]).filter(Boolean);
  const lead = focus[index % Math.max(1, focus.length)];
  const goal = { lose: tr('체중 관리', 'Weight management'), gain: tr('근력', 'Strength'), maintain: tr('기초 체력', 'Fitness') }[profile.goal];
  const emphasis = profile.goal === 'gain' ? [press, legs, back, core]
    : profile.goal === 'lose' ? [novice ? 'squat' : 'high_knees', core, legs, back, press]
    : [legs, core, press, back];
  const ids = extra?.lesson.ids ?? [...new Set([...(lead ? [lead[0]] : []), ...emphasis, 'glute_bridge', 'bird_dog',
    'squat', 'dead_bug', 'prone_ytw', 'lunge', 'plank', 'reverse_snow_angel'])].slice(0, count);
  const moves = ids.map(move);
  const base = novice ? 20 : profile.experience === 'advanced' ? 35 : 30;
  const work = Math.max(10, Math.min(50, (extra ? Math.min(30,base) : base + [0, 0, 5, -5, 5, 5, 10, 0][w - 1]) + adjustment));
  const stages: Stage[] = [];
  function gentle(phase: 'warm' | 'cool', duration: number) {
    for (let i = 0; i < duration * 2; i++) {
      const id = phase === 'warm' ? ['arm_circles', 'wall_slide', 'arm_circles', 'squat', 'wall_slide', 'squat'][i]
        : ['wall_slide', 'arm_circles'][i % 2];
      stages.push({ phase, exercise: move(id), seconds: 30, round: 0 });
    }
  }
  gentle('warm', warm);
  for (let round = 1; round <= rounds; round++) {
    for (const exercise of moves) {
      stages.push({ phase: 'work', exercise, seconds: work, round });
      stages.push({ phase: 'rest', exercise, seconds: 60 - work, round });
    }
  }
  gentle('cool', cool);
  const props = extra ? extra.lesson.props : [
    tr('벽', 'wall'), ids.includes('incline_pushup') && tr('고정된 받침', 'stable raised surface'),
    (ids.includes('towel_bicep_curl') || ids.includes('prone_ytw')) && tr('수건', 'towel'),
  ].filter(Boolean).join(' · ');
  return { minutes, moves, stages, work, rounds, warm, cool, props, goal,
    title: extra?.lesson.title ?? (lead?.[1] ?? goal) + tr(' 중심 전신 운동', ' • Full body'), adjustment };
}

export function dateKey(date: Date) {
  return [date.getFullYear(), ...[date.getMonth() + 1, date.getDate()].map(v => String(v).padStart(2, '0'))].join('-');
}

export function courseState(profile: UserProfile, logs: WorkoutLog[], now = new Date()) {
  const start = profile.courseStartedAt!;
  const status = getCourseStatus(start, profile.planWeeks, now)!;
  const days = Array.from({ length: status.length * 7 }, (_, i) => {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const key = dateKey(date);
    const sessions = logs.filter(l => l.date === key && (!l.coach || l.coach.course === start));
    return { key, date, sessions, done: sessions.some(l => l.completed), planned: profile.workoutDays.includes(date.getDay()) };
  });
  const history = days.flatMap(day => day.sessions).filter(l => l.coach && !l.coach.extra);
  const last = history[history.length - 1]?.coach;
  const index = history.filter(l => l.completed).length;
  const weeks = Array.from({ length: status.length }, (_, i) => {
    const week = days.slice(i * 7, i * 7 + 7);
    const entries = week.flatMap(d => d.sessions);
    const seconds = entries.reduce((n, l) => n + (l.coach?.seconds ?? l.duration * 60), 0);
    const intervals = entries.reduce((n,l) => n + (l.coach?.intervals ?? 0), 0);
    const effort = entries.filter(l => l.coach).pop()?.coach?.effort;
    return { days: week, count: week.filter(d => d.done).length, seconds, entries, intervals, effort };
  });
  return { ...status, weeks, index, last, today: days[status.dayInCourse - 1],
    next: days.find((d, i) => i >= status.dayInCourse && d.planned) };
}

export function nextAdjustment(current: number, effort: Effort) {
  return adjust(current, effort === 'easy' ? 5 : effort === 'hard' ? -5 : 0);
}

export function resolveProfile(profile: UserProfile, answers: Record<string, any> | null): UserProfile {
  return { ...profile, sessionMinutes: profile.sessionMinutes ?? Number(answers?.duration), pushups: profile.pushups ?? answers?.pushups };
}
