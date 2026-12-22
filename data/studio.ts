// 영상이 있는 운동을 동작 사전과 주제별 수업에 연결한다.
import { exercises, Difficulty } from './exercises';
import { hasExerciseDemo } from '../services/exerciseDemos';
import { tr } from '../services/i18n';

export const library = exercises.filter(e => hasExerciseDemo(e.id));
export const levels: Record<Difficulty, string> = {
  beginner: tr('초급', 'Beginner'), intermediate: tr('중급', 'Intermediate'), advanced: tr('고급', 'Advanced'),
};

const equipment = [
  { label: tr('매트','Mat'), moves: ['bird_dog','glute_bridge','dead_bug','crunch','toe_touch_crunch','leg_raise',
    'hollow_body_hold','prone_ytw','reverse_snow_angel','prone_cobra','prone_pulldown','superman','fire_hydrant',
    'donkey_kick','plank','side_plank','reverse_plank','plank_shoulder_tap','mountain_climber','pike_pushup',
    'pushup','wide_pushup','diamond_pushup','decline_pushup'] },
  { label: tr('미끄러지지 않는 고정 의자','Sturdy fixed chair'), moves: ['incline_pushup','decline_pushup',
    'bent_knee_chair_dip','tricep_dip','incline_pike_pushup'] },
  { label: tr('수건','Towel'), moves: ['towel_bicep_curl','prone_ytw'] },
  { label: tr('튼튼한 문틀','Sturdy door frame'), moves: ['doorframe_row'] },
];

function lesson(id: string, ko: string, en: string, ids: string[]) {
  const moves = ids.map(key => library.find(e => e.id === key)!);
  const intermediate = moves.filter(e => e.difficulty === 'intermediate').length;
  const level: Difficulty = moves.some(e => e.difficulty === 'advanced') || intermediate >= 2 ? 'advanced'
    : intermediate ? 'intermediate' : 'beginner';
  // 모든 수업에 벽 슬라이드 준비와 정리 구간이 있다.
  const gear = equipment.filter(item => ids.some(key => item.moves.includes(key)));
  const props = [tr('벽','Wall'), ...gear.map(item => item.label)].join(' · ');
  return { id, title: tr(ko,en), ids, level, props };
}

export const categories = [
  { id: 'daily', title: tr('일상 전신', 'Everyday'), lessons: [
    lesson('quiet', '조용한 전신 운동', 'Quiet full body', ['squat','bird_dog','glute_bridge','dead_bug']),
    lesson('rise', '아침 기지개와 하체 깨우기', 'Rise and shine', ['arm_circles','calf_raise','squat','wall_slide']),
    lesson('reset', '기본 자세 다시 잡기', 'Back to basics', ['wall_sit','bird_dog','dead_bug','prone_cobra']),
    lesson('total', '스쿼트부터 푸시업까지', 'Squat to push-up', ['squat','pushup','glute_bridge','plank']),
    lesson('stairs', '계단을 위한 하체와 코어', 'Legs and core for stairs', ['calf_raise','lunge','glute_bridge','bird_dog']),
    lesson('soft', '바닥에서 시작하는 전신', 'Full body from the floor', ['dead_bug','donkey_kick','prone_pulldown','squat']),
    lesson('cross', '팔다리 교차 균형', 'Cross-body control', ['lunge','plank_shoulder_tap','bird_dog','dead_bug']),
    lesson('posture', '가슴을 열고 중심 잡기', 'Open and steady', ['wall_slide','sumo_squat','reverse_snow_angel','plank']),
    lesson('tense', '전신 버티기 네 가지', 'Four full-body holds', ['wall_sit','plank','hollow_body_hold','prone_cobra']),
    lesson('mix', '밀고 당기고 일어서기', 'Push, pull and stand', ['squat','doorframe_row','pushup','reverse_plank']),
  ] },
  { id: 'standing', title: tr('서서 운동', 'Standing'), lessons: [
    lesson('desk', '책상 앞에서 굳은 어깨 풀기', 'Desk break', ['arm_circles','wall_slide','towel_bicep_curl','squat']),
    lesson('break', '자리에서 일어나기', 'On your feet', ['calf_raise','wall_slide','sumo_squat','arm_circles']),
    lesson('coffee', '커피 한 잔 기다리며', 'Coffee break', ['wall_slide','squat','towel_bicep_curl','calf_raise']),
    lesson('travel', '좁은 공간에서 다리 풀기', 'Small space legs', ['calf_raise','wall_sit','arm_circles','squat']),
    lesson('standing-back', '문틀과 벽으로 등 운동', 'Standing back training', ['wall_slide','doorframe_row','arm_circles','towel_bicep_curl']),
    lesson('switch', '상체와 하체 번갈아 쓰기', 'Alternate upper and lower', ['towel_bicep_curl','sumo_squat','doorframe_row','wall_sit']),
    lesson('afternoon', '오후의 가벼운 균형 연습', 'Afternoon balance', ['arm_circles','lunge','wall_slide','calf_raise']),
  ] },
  { id: 'lower', title: tr('하체', 'Legs'), lessons: [
    lesson('legs', '하체와 균형', 'Legs and balance', ['squat','lunge','glute_bridge','bird_dog']),
    lesson('width', '발 너비를 바꿔 보는 스쿼트', 'Squat stances', ['squat','calf_raise','sumo_squat','wall_sit']),
    lesson('stride', '런지와 발목 조절', 'Stride control', ['calf_raise','lunge','wall_sit','sumo_squat']),
    lesson('low', '천천히 앉고 버티기', 'Slow down and hold', ['squat','wall_sit','glute_bridge','dead_bug']),
    lesson('thigh', '허벅지 안쪽과 엉덩이', 'Inner thighs and glutes', ['sumo_squat','lunge','fire_hydrant','glute_bridge']),
    lesson('trail', '오르막을 위한 다리 힘', 'Uphill strength', ['squat','lunge','calf_raise','wall_sit']),
    lesson('side', '하체 옆선과 중심 잡기', 'Lateral stability', ['sumo_squat','fire_hydrant','bird_dog','side_plank']),
    lesson('base', '한 발씩 바닥 밀기', 'Single leg focus', ['lunge','calf_raise','donkey_kick','fire_hydrant']),
    lesson('solid', '벽에서 시작하는 하체', 'From wall to mat', ['wall_sit','sumo_squat','donkey_kick','glute_bridge']),
  ] },
  { id: 'hips', title: tr('엉덩이', 'Glutes'), lessons: [
    lesson('kick', '네발 자세로 엉덩이 깨우기', 'On all fours', ['donkey_kick','fire_hydrant','bird_dog','glute_bridge']),
    lesson('hips', '골반 흔들림 줄이기', 'Steady hips', ['fire_hydrant','bird_dog','dead_bug','glute_bridge']),
    lesson('power', '뒤꿈치로 밀어내기', 'Drive through the heels', ['squat','donkey_kick','glute_bridge','calf_raise']),
    lesson('outer', '무릎을 바깥으로', 'Knees out', ['sumo_squat','fire_hydrant','glute_bridge','side_plank']),
    lesson('lift', '뒤로 차고 앞으로 딛기', 'Kick and step', ['lunge','donkey_kick','bird_dog','squat']),
    lesson('hinge', '등에서 엉덩이까지', 'Back to glutes', ['prone_cobra','superman','donkey_kick','glute_bridge']),
    lesson('bridge', '브릿지와 뒷면 버티기', 'Bridge and brace', ['glute_bridge','reverse_plank','donkey_kick','plank']),
    lesson('stable', '누워서 골반 고정하기', 'Pelvic control', ['glute_bridge','dead_bug','crunch','leg_raise']),
  ] },
  { id: 'core', title: tr('복부', 'Abs'), lessons: [
    lesson('floor', '매트 위 코어', 'Mat core', ['dead_bug','glute_bridge','bird_dog','plank']),
    lesson('curl', '크런치 첫걸음', 'First crunches', ['dead_bug','crunch','glute_bridge','toe_touch_crunch']),
    lesson('toes', '발끝을 향해 길게', 'Reach for the toes', ['dead_bug','toe_touch_crunch','leg_raise','hollow_body_hold']),
    lesson('slow', '천천히 내리는 복부 운동', 'Slow lower abs', ['crunch','leg_raise','glute_bridge','hollow_body_hold']),
    lesson('four', '누워서 하는 복부 네 동작', 'Four moves on your back', ['dead_bug','crunch','toe_touch_crunch','leg_raise']),
    lesson('front', '앞뒤로 중심 잡기', 'Front to back', ['crunch','hollow_body_hold','superman','bird_dog']),
    lesson('diagonal', '대각선으로 버티는 코어', 'Diagonal stability', ['dead_bug','bird_dog','plank_shoulder_tap','side_plank']),
    lesson('tuck', '복부 수축과 정지', 'Curl and hold', ['crunch','toe_touch_crunch','hollow_body_hold','plank']),
    lesson('spine', '짧게 말고 길게 뻗기', 'Curl and extend', ['toe_touch_crunch','glute_bridge','dead_bug','superman']),
    lesson('control', '다리를 움직이며 버티기', 'Moving legs, steady core', ['leg_raise','dead_bug','plank','mountain_climber']),
  ] },
  { id: 'planks', title: tr('플랭크', 'Planks'), lessons: [
    lesson('lines', '머리부터 발끝까지 일자', 'Find your line', ['bird_dog','plank','glute_bridge','reverse_plank']),
    lesson('oblique', '옆구리와 골반 균형', 'Obliques and balance', ['side_plank','glute_bridge','fire_hydrant','dead_bug']),
    lesson('tap', '어깨 터치 첫 도전', 'First shoulder taps', ['bird_dog','plank','plank_shoulder_tap','dead_bug']),
    lesson('anti', '회전 없이 버티기', 'Resist rotation', ['plank_shoulder_tap','side_plank','bird_dog','glute_bridge']),
    lesson('three', '세 방향 플랭크', 'Three-way planks', ['plank','side_plank','reverse_plank','dead_bug']),
    lesson('straight', '팔을 펴고 버티기', 'Straight arm strength', ['plank_shoulder_tap','mountain_climber','reverse_plank','prone_cobra']),
    lesson('ground', '바닥 밀며 코어 조이기', 'Press and brace', ['pushup','plank','dead_bug','hollow_body_hold']),
    lesson('climb', '무릎 당긴 뒤 멈추기', 'Climb and hold', ['mountain_climber','plank','crunch','side_plank']),
  ] },
  { id: 'back', title: tr('등', 'Back'), lessons: [
    lesson('back', '등과 어깨 집중', 'Back & shoulders', ['wall_slide','prone_ytw','reverse_snow_angel','superman']),
    lesson('pull', '엎드려 등으로 당기기', 'Prone back pulls', ['prone_cobra','prone_pulldown','reverse_snow_angel','bird_dog']),
    lesson('scapula', '날개뼈 움직임 익히기', 'Shoulder blade control', ['wall_slide','prone_ytw','prone_cobra','prone_pulldown']),
    lesson('frame', '문틀을 활용한 당기기', 'Door frame pulls', ['doorframe_row','towel_bicep_curl','prone_pulldown','superman']),
    lesson('line', '등과 코어 연결', 'Back meets core', ['bird_dog','superman','plank','prone_cobra']),
    lesson('arc', '등으로 그리는 큰 원', 'Sweeps and reaches', ['arm_circles','reverse_snow_angel','prone_cobra','dead_bug']),
    lesson('wings', '팔 뻗고 등 조이기', 'Reach and squeeze', ['wall_slide','doorframe_row','prone_ytw','bird_dog']),
    lesson('posterior', '등과 뒷다리 연결', 'Back and hamstrings', ['prone_pulldown','superman','glute_bridge','reverse_plank']),
  ] },
  { id: 'shoulders', title: tr('어깨', 'Shoulders'), lessons: [
    lesson('range', '벽에서 매트로 어깨 풀기', 'Wall to mat mobility', ['arm_circles','wall_slide','reverse_snow_angel','prone_cobra']),
    lesson('overhead', '머리 위로 팔 뻗기', 'Overhead reach', ['wall_slide','prone_pulldown','superman','dead_bug']),
    lesson('circles', '작은 원에서 큰 원으로', 'Small to large circles', ['arm_circles','reverse_snow_angel','prone_ytw','bird_dog']),
    lesson('shoulder-press', '어깨로 바닥 밀기', 'Pike press practice', ['wall_slide','pike_pushup','plank','prone_pulldown']),
    lesson('angle', '높이를 바꿔 어깨 밀기', 'Two heights of pike presses', ['incline_pike_pushup','prone_cobra','pike_pushup','wall_slide']),
    lesson('hold', '어깨 안정과 교차 터치', 'Shoulder stability', ['plank_shoulder_tap','prone_ytw','side_plank','reverse_snow_angel']),
    lesson('bench', '받침 위에서 상체 밀기', 'Elevated shoulder presses', ['incline_pushup','wall_slide','incline_pike_pushup','arm_circles']),
    lesson('support', '한쪽 팔로 지탱하기', 'Single arm support', ['bird_dog','side_plank','plank_shoulder_tap','prone_cobra']),
  ] },
  { id: 'arms', title: tr('팔', 'Arms'), lessons: [
    lesson('curl-row', '수건과 문틀로 팔 당기기', 'Towel curls and rows', ['towel_bicep_curl','doorframe_row','wall_slide','prone_pulldown']),
    lesson('triceps', '팔 뒤쪽으로 밀기', 'Triceps press', ['bent_knee_chair_dip','arm_circles','diamond_pushup','prone_cobra']),
    lesson('curl-press', '팔 앞뒤 번갈아 쓰기', 'Curls and presses', ['towel_bicep_curl','pushup','doorframe_row','plank']),
    lesson('grip', '수건 잡고 팔꿈치 조절', 'Grip and elbow control', ['towel_bicep_curl','wall_sit','incline_pushup','arm_circles']),
    lesson('narrow', '좁게 밀고 넓게 당기기', 'Close push, wide pull', ['diamond_pushup','prone_pulldown','towel_bicep_curl','bird_dog']),
    lesson('forearm', '팔꿈치부터 손바닥까지', 'Elbows to palms', ['plank','reverse_plank','towel_bicep_curl','arm_circles']),
    lesson('bend', '팔꿈치 굽혔다 펴기', 'Bend and extend', ['towel_bicep_curl','tricep_dip','doorframe_row','wall_slide']),
    lesson('arm-core', '팔과 코어 이어 쓰기', 'Arms and abs', ['towel_bicep_curl','plank_shoulder_tap','pushup','dead_bug']),
  ] },
  { id: 'chair', title: tr('의자', 'Chair'), lessons: [
    lesson('chair', '의자로 시작하는 상체', 'Chair strength', ['incline_pushup','squat','bent_knee_chair_dip','arm_circles']),
    lesson('chair-leg', '의자 밀고 하체 균형', 'Chair push and balance', ['incline_pushup','lunge','calf_raise','wall_sit']),
    lesson('chair-dip', '의자 딥스 단계별 연습', 'Two levels of chair dips', ['bent_knee_chair_dip','squat','tricep_dip','wall_slide']),
    lesson('chair-back', '등을 열고 의자 밀기', 'Open and press', ['wall_slide','incline_pushup','prone_cobra','bird_dog']),
    lesson('chair-towel', '의자와 수건으로 팔 운동', 'Chair and towel arms', ['incline_pushup','towel_bicep_curl','bent_knee_chair_dip','wall_slide']),
    lesson('chair-pike', '의자에 기대 어깨 강화', 'Supported shoulder work', ['arm_circles','incline_pike_pushup','squat','bent_knee_chair_dip']),
    lesson('chair-angle', '손과 발 높이 바꾸기', 'Hands up, feet up', ['incline_pushup','wall_sit','decline_pushup','dead_bug']),
    lesson('chair-core', '의자부터 매트까지', 'Chair to mat', ['tricep_dip','glute_bridge','reverse_plank','crunch']),
  ] },
  { id: 'pushups', title: tr('푸시업', 'Push-ups'), lessons: [
    lesson('push', '푸시업 변형 도전', 'Push-up challenge', ['pushup','reverse_plank','wide_pushup','diamond_pushup']),
    lesson('first-push', '푸시업 준비 자세', 'Push-up foundations', ['incline_pushup','bird_dog','plank','wall_slide']),
    lesson('progress', '첫 바닥 푸시업', 'First floor push-up', ['incline_pushup','dead_bug','pushup','prone_cobra']),
    lesson('wide', '손 너비 바꾸기', 'Change hand spacing', ['pushup','prone_pulldown','wide_pushup','bird_dog']),
    lesson('close', '손을 좁혀 팔 힘 쓰기', 'Narrow-hand strength', ['pushup','dead_bug','diamond_pushup','plank']),
    lesson('decline', '발을 올린 푸시업', 'Feet elevated', ['decline_pushup','glute_bridge','pushup','reverse_snow_angel']),
    lesson('pike', '가슴과 어깨 번갈아 밀기', 'Chest and shoulders', ['wide_pushup','prone_cobra','pike_pushup','glute_bridge']),
    lesson('push-balance', '밀어 올리고 어깨 짚기', 'Press and tap', ['pushup','plank_shoulder_tap','dead_bug','reverse_plank']),
  ] },
  { id: 'cardio', title: tr('유산소', 'Cardio'), lessons: [
    lesson('cardio', '짧고 강한 유산소', 'Cardio burst', ['high_knees','jumping_jack','squat','mountain_climber']),
    lesson('jacks', '점핑 잭과 하체 리듬', 'Jump and squat', ['jumping_jack','sumo_squat','high_knees','calf_raise']),
    lesson('knees', '서서 뛰고 엎드려 달리기', 'Run and climb', ['high_knees','squat','mountain_climber','plank']),
    lesson('air', '서서 하는 전신 유산소', 'Upright cardio', ['arm_circles','jumping_jack','lunge','high_knees']),
    lesson('surge', '점프와 정지 반복', 'Jump and freeze', ['jumping_jack','wall_sit','mountain_climber','hollow_body_hold']),
    lesson('fast', '빠른 발과 느린 복부', 'Fast feet, slow core', ['high_knees','mountain_climber','crunch','dead_bug']),
    lesson('cross-cardio', '상체와 유산소 교차', 'Cardio and presses', ['jumping_jack','pushup','mountain_climber','bird_dog']),
    lesson('interval', '점프 후 하체 버티기', 'Leg intervals', ['high_knees','wall_sit','jumping_jack','squat']),
  ] },
];
export const classes = categories.flatMap(group => group.lessons);
export type StudioClass = typeof classes[number];
