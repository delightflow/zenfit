// 운동 동작 시연 영상 (앱에 포함된 로컬 MP4, 외부 API·키 없음)
// 영상은 tools/exercise-demos 의 Three.js 렌더러로 만든다: `node render.js` 후 `node gen-map.js`
// EXERCISE_DEMOS 는 gen-map.js 가 자동 생성한다.
import { EXERCISE_DEMOS } from './exerciseDemos.generated';

/** 운동 ID에 해당하는 시연 영상 모듈 (없으면 null) */
export function getExerciseDemo(exerciseId: string): number | null {
  return (EXERCISE_DEMOS as Record<string, number>)[exerciseId] ?? null;
}

export const hasExerciseDemo = (exerciseId: string) => getExerciseDemo(exerciseId) != null;
