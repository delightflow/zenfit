// 퀴즈 화면에 쓰는 사진(assets/quiz) 모음 — 선택지·안내 화면의 id와 성별로 사진을 찾는다
// 사진은 모두 Google Flow(Nano Banana)로 직접 만든 것. 성별을 아직 안 골랐으면 여성 사진을 쓴다.
import type { ImageSourcePropType } from 'react-native';

export const QUIZ_HERO: ImageSourcePropType = require('../assets/quiz/hero.jpg');

type G = 'f' | 'm';
const g = (gender?: string): G => (gender === 'male' ? 'm' : 'f');

const GENDER: Record<string, ImageSourcePropType> = {
  female: require('../assets/quiz/gender-female.jpg'),
  male: require('../assets/quiz/gender-male.jpg'),
};

const BODY: Record<G, Record<string, ImageSourcePropType>> = {
  f: {
    slim: require('../assets/quiz/body-f-slim.jpg'),
    average: require('../assets/quiz/body-f-average.jpg'),
    chubby: require('../assets/quiz/body-f-chubby.jpg'),
    heavy: require('../assets/quiz/body-f-heavy.jpg'),
  },
  m: {
    slim: require('../assets/quiz/body-m-slim.jpg'),
    average: require('../assets/quiz/body-m-average.jpg'),
    chubby: require('../assets/quiz/body-m-chubby.jpg'),
    heavy: require('../assets/quiz/body-m-heavy.jpg'),
  },
};

const FOCUS: Record<G, Record<string, ImageSourcePropType>> = {
  f: {
    back_shoulder: require('../assets/quiz/focus-f-back_shoulder.jpg'),
    belly: require('../assets/quiz/focus-f-belly.jpg'),
    arms: require('../assets/quiz/focus-f-arms.jpg'),
    legs: require('../assets/quiz/focus-f-legs.jpg'),
    chest: require('../assets/quiz/focus-f-chest.jpg'),
  },
  m: {
    back_shoulder: require('../assets/quiz/focus-m-back_shoulder.jpg'),
    belly: require('../assets/quiz/focus-m-belly.jpg'),
    arms: require('../assets/quiz/focus-m-arms.jpg'),
    legs: require('../assets/quiz/focus-m-legs.jpg'),
    chest: require('../assets/quiz/focus-m-chest.jpg'),
  },
};

/** 선택지 사진 (없으면 undefined → 글자만 있는 선택지로 보인다) */
export function optionImage(stepId: string, value: string, gender?: string): ImageSourcePropType | undefined {
  if (stepId === 'gender') return GENDER[value];
  if (stepId === 'bodyType') return BODY[g(gender)][value];
  if (stepId === 'focus') return FOCUS[g(gender)][value];
  return undefined;
}

const INFO: Record<string, ImageSourcePropType> = {
  info_goal: require('../assets/quiz/info-goal.jpg'),
  info_pushups: require('../assets/quiz/info-pushups.jpg'),
  info_habit: require('../assets/quiz/info-habit.jpg'),
};
const INFO_BACK: Record<G, ImageSourcePropType> = {
  f: require('../assets/quiz/info-back-f.jpg'),
  m: require('../assets/quiz/info-back-m.jpg'),
};

/** 안내·응원 화면 사진 */
export function infoImage(stepId: string, answers: Record<string, any>): ImageSourcePropType | undefined {
  if (stepId === 'info_back') return INFO_BACK[g(answers.gender)];
  return INFO[stepId];
}
