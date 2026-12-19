// 영어일 때 운동 데이터의 이름·안내·팁·주의·음성 코칭을 영어본으로 덮어쓴다 (id·반복 표기 등 데이터 값은 그대로)
import type { Exercise } from '../exercises';
import { EN_PART1 } from './part1';
import { EN_PART2 } from './part2';

const EN = { ...EN_PART1, ...EN_PART2 };

export function applyEnglishExerciseText(list: Exercise[]): void {
  for (const e of list) {
    const t = EN[e.id];
    if (!t) continue;
    e.name = t.name;
    e.guide = t.guide;
    e.tips = t.tips;
    e.warnings = t.warnings;
    e.voiceCoaching = t.voiceCoaching;
  }
}
