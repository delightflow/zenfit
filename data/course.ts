// 울트라바디 8주 맨몸 코스 — 주차별 진행 규칙
//
// 근거 (일반적 원칙만 사용, 수치 주장 없음):
//  - 점진적 과부하: 맨몸은 무게 대신 반복·세트·동작 난이도·휴식으로 강도를 올린다 (ACSM 2009 Position Stand)
//  - 첫 1–2주는 동작 학습·적응기, 마지막 주는 볼륨을 낮추고 체력 재측정 (디로드)
//
// 4주·6주·12주 등 다른 길이의 플랜도 같은 8주 템플릿 위에 비례해서 매핑한다.

import type { WorkoutPlan, Difficulty } from './exercises';
import { tr } from '../services/i18n';

export type Level = 'beginner' | 'intermediate' | 'advanced';

export interface CourseWeek {
  week: number;          // 템플릿 주차 1–8
  phase: string;         // 단계 이름
  title: string;         // 화면 표시용 한 줄
  desc: string;
  setsDelta: number;     // 기본 세트 수 대비 +/-
  repsMult: number;      // 반복 수·버티기 시간 배수
  restMult: number;      // 휴식 시간 배수
  levelBump: number;     // 동작 난이도 단계 (+1 = 한 단계 어려운 동작까지 허용)
}

export const COURSE_TEMPLATE: CourseWeek[] = [
  { week: 1, phase: tr('적응', 'Adapt'), title: tr('동작 익히기', 'Learn the moves'), desc: tr('가볍게, 자세를 정확히. 근육통이 와도 정상이에요.', 'Go light and focus on form. Some soreness is normal.'), setsDelta: -1, repsMult: 0.8, restMult: 1.2, levelBump: -1 },
  { week: 2, phase: tr('적응', 'Adapt'), title: tr('리듬 만들기', 'Build a rhythm'), desc: tr('정해진 요일에 빠지지 않는 게 이번 주 목표예요.', "This week's goal: don't miss a scheduled day."), setsDelta: 0, repsMult: 0.9, restMult: 1.1, levelBump: -1 },
  { week: 3, phase: tr('기본기', 'Foundation'), title: tr('기본 볼륨', 'Base volume'), desc: tr('이제 모든 세트를 끝까지 채워봐요.', 'Now try to finish every set.'), setsDelta: 0, repsMult: 1.0, restMult: 1.0, levelBump: 0 },
  { week: 4, phase: tr('기본기', 'Foundation'), title: tr('반복 늘리기', 'More reps'), desc: tr('같은 동작, 조금 더 많이.', 'Same moves, a few more reps.'), setsDelta: 0, repsMult: 1.15, restMult: 1.0, levelBump: 0 },
  { week: 5, phase: tr('강화', 'Build'), title: tr('한 단계 어려운 동작', 'Harder variations'), desc: tr('쉬워진 동작은 다음 단계 동작으로 바뀌어요.', 'Moves that got easy switch to the next progression.'), setsDelta: 0, repsMult: 1.0, restMult: 1.0, levelBump: 1 },
  { week: 6, phase: tr('강화', 'Build'), title: tr('세트 추가', 'Extra set'), desc: tr('세트를 하나 더해 근지구력을 키워요.', 'Add one more set to build muscular endurance.'), setsDelta: 1, repsMult: 1.0, restMult: 0.9, levelBump: 1 },
  { week: 7, phase: tr('피크', 'Peak'), title: tr('가장 힘든 주', 'The toughest week'), desc: tr('반복도 세트도 최대. 이번 주만 버티면 돼요.', 'Max reps, max sets. Just get through this week.'), setsDelta: 1, repsMult: 1.15, restMult: 0.85, levelBump: 1 },
  { week: 8, phase: tr('마무리', 'Finish'), title: tr('정리 & 재측정', 'Wrap-up & retest'), desc: tr('볼륨을 낮추고 1주차와 비교해 봐요. 푸시업 최대 개수를 다시 세어보세요.', 'Lower the volume and compare with week 1. Count your max push-ups again.'), setsDelta: 0, repsMult: 1.0, restMult: 1.0, levelBump: 1 },
];

const DAY = 24 * 60 * 60 * 1000;

export interface CourseStatus {
  active: boolean;     // 코스 진행 중 (시작했고 아직 안 끝남)
  finished: boolean;   // 기간이 지남
  week: number;        // 실제 주차 (1..length)
  length: number;      // 플랜 길이 (주)
  dayInCourse: number; // 1부터
  template: CourseWeek;
}

/** 코스 시작일과 길이로 현재 주차 계산 */
export function getCourseStatus(startedAt: string | undefined, lengthWeeks = 8, now = new Date()): CourseStatus | null {
  if (!startedAt) return null;
  const start = new Date(startedAt);
  if (isNaN(start.getTime())) return null;
  const length = Math.max(1, Math.round(lengthWeeks));
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const days = Math.max(0, Math.floor((today - startDay) / DAY));
  const rawWeek = Math.floor(days / 7) + 1;
  const finished = rawWeek > length;
  const week = Math.min(rawWeek, length);
  return {
    active: !finished,
    finished,
    week,
    length,
    dayInCourse: days + 1,
    template: templateFor(week, length),
  };
}

/** 실제 주차 → 8주 템플릿 주차 (4주 플랜이면 2·4·6·8주차 규칙) */
export function templateFor(week: number, length: number): CourseWeek {
  const t = Math.min(8, Math.max(1, Math.ceil((week * 8) / Math.max(1, length))));
  return COURSE_TEMPLATE[t - 1];
}

const LEVELS: Level[] = ['beginner', 'intermediate', 'advanced'];

/** 주차 단계를 반영한 동작 난이도 */
export function effectiveLevel(base: Level, cw: CourseWeek): Level {
  const i = Math.min(2, Math.max(0, LEVELS.indexOf(base) + cw.levelBump));
  return LEVELS[i];
}

/** 코스 주차에서 generateSplitPlan에 넘길 옵션: 난이도만 올리고 볼륨은 원래 레벨 기준 */
export function courseSplitOptions(base: Level, cw: CourseWeek) {
  return { volumeLevel: base, preferHarder: cw.levelBump > 0 };
}

/** 단계가 바뀔 때만 운동 구성이 바뀌도록 저장 키를 단계별로 나눈다 */
export function planKey(split: string, cw: CourseWeek | null): string {
  if (!cw) return split;
  return `${split}@L${cw.levelBump}`;
}

const scaleReps = (reps: string, mult: number): string => {
  const sec = /^(\d+)초$/.exec(reps);
  if (sec) return `${Math.max(10, Math.round((Number(sec[1]) * mult) / 5) * 5)}초`;
  const n = parseInt(reps, 10);
  if (!Number.isFinite(n)) return reps;
  return String(Math.max(3, Math.round(n * mult)));
};

/** 생성된 플랜에 주차별 세트·반복·휴식 규칙 적용 */
export function applyCourseWeek(plan: WorkoutPlan, cw: CourseWeek, actualWeek: number = cw.week): WorkoutPlan {
  const exercises = plan.exercises.map((item) => {
    const base = item.setDetails[0] ?? { weight: 0, reps: item.exercise.defaultReps };
    const sets = Math.max(2, item.setDetails.length + cw.setsDelta);
    const reps = scaleReps(base.reps, cw.repsMult);
    return {
      ...item,
      restSeconds: Math.round(item.restSeconds * cw.restMult),
      setDetails: Array.from({ length: sets }, () => ({ ...base, reps })),
    };
  });
  const totalSets = exercises.reduce((s, e) => s + e.setDetails.length, 0);
  return {
    ...plan,
    name: tr(`${actualWeek}주차 · ${plan.name}`, `Week ${actualWeek} · ${plan.name}`),
    exercises,
    estimatedCalories: exercises.reduce((s, e) => s + e.exercise.caloriesPerSet * e.setDetails.length, 0),
    estimatedMinutes: Math.round(totalSets * 1.5 + (totalSets * (exercises[0]?.restSeconds || 60)) / 60),
  };
}

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: tr('입문', 'Beginner'), intermediate: tr('중급', 'Intermediate'), advanced: tr('고급', 'Advanced'),
};
