// 짧은 선택 수업과 동작 사전에서 쓸 영상이 있는 운동만 모은다.
import { exercises } from './exercises';
import { hasExerciseDemo } from '../services/exerciseDemos';
import { tr } from '../services/i18n';

export const library = exercises.filter(e => hasExerciseDemo(e.id));
const mat = tr('매트', 'Mat');
const chair = tr('미끄러지지 않는 고정 의자', 'A sturdy, fixed chair');
export const classes = [
  { id:'quiet', title:tr('조용한 전신 운동', 'Quiet full body'), props:mat,
    ids:['squat','bird_dog','glute_bridge','dead_bug'] },
  { id:'desk', title:tr('책상 앞에서 굳은 어깨 풀기', 'Desk break'), props:tr('수건', 'Towel'),
    ids:['arm_circles','wall_slide','towel_bicep_curl','squat'] },
  { id:'floor', title:tr('매트 위 코어', 'Mat core'), props:mat,
    ids:['dead_bug','glute_bridge','bird_dog','plank'] },
  { id:'back', title:tr('등과 어깨 집중', 'Back & shoulders'), props:mat,
    ids:['wall_slide','prone_ytw','reverse_snow_angel','superman'] },
  { id:'legs', title:tr('하체와 균형', 'Legs & balance'), props:mat,
    ids:['squat','lunge','glute_bridge','bird_dog'] },
  { id:'chair', title:tr('의자로 시작하는 상체', 'Chair strength'), props:chair,
    ids:['incline_pushup','squat','bent_knee_chair_dip','arm_circles'] },
  { id:'cardio', title:tr('짧고 강한 유산소', 'Cardio burst'), props:mat,
    ids:['high_knees','jumping_jack','squat','mountain_climber'] },
  { id:'push', title:tr('푸시업 변형 도전', 'Push-up challenge'), props:mat,
    ids:['pushup','reverse_plank','wide_pushup','diamond_pushup'] },
];
export type StudioClass = typeof classes[number];
