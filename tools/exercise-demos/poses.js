// 울트라바디 맨몸 동작 키프레임
// 각 동작: { camera, props, period(초), keys: [{ t: 0..1, pose }] }
// pose 필드 (rig.js computeJoints 참고):
//   pelvis, torso(척추 방향), facing(가슴 방향), headPitch(도, +면 가슴 쪽으로 숙임)
//   wrist/ankle/elbowPole/kneePole/handDir/footDir : 좌우 대칭 값 (옆 방향 성분은 크기만 의미, 바깥쪽)
//   ...Near / ...Far : 카메라 쪽 / 반대쪽 팔다리 (비대칭 동작)
//   ...L / ...R : 몸 기준 좌우 직접 지정
// 옆에서 보는 누운·엎드린 동작은 머리가 -x, 카메라는 +z 쪽.

const LS = 0.46;           // 골반 → 어깨 중심
const LEG = 0.855;         // 골반 → 발목 (무릎 살짝 여유)
const WY = 0.045;          // 바닥 짚은 손목 높이

const n2 = ([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; };

/** 발목(중심)과 어깨 높이로 일자 몸(플랭크 계열) 만들기. 머리는 -x 쪽 */
function line(ankle, shoulderY, supine = false) {
  const L = LS + 0.869;
  const dy = shoulderY - ankle[1];
  const dx = Math.sqrt(Math.max(0, L * L - dy * dy));
  const sx = ankle[0] - dx;
  const [tx, ty] = n2([sx - ankle[0], shoulderY - ankle[1]]);
  const pelvis = [sx - tx * LS, shoulderY - ty * LS, 0];
  const facing = supine ? [ty, -tx, 0] : [-ty, tx, 0];
  return { pelvis, torso: [tx, ty, 0], facing, sx };
}

const cam = (pos, target, fov = 34) => ({ pos, target, fov });
const SIDE_LOW = cam([0.55, 0.85, 3.0], [-0.05, 0.3, 0]);
const SIDE_STAND = cam([1.5, 1.15, 3.1], [0, 0.82, 0]);
const FRONT_STAND = cam([0.6, 1.25, 3.8], [0, 0.98, 0]);
const TOP_PRONE = cam([-1.55, 2.25, 2.05], [-0.3, 0.12, 0], 36);

const STAND = { pelvis: [0, 0.935, 0], torso: [0, 1, 0], facing: [1, 0, 0], ankle: [0, 0.085, 0.11], footDir: [1, 0, 0.12], kneePole: [1, 0, 0.1] };

// ───────── 푸시업 계열 ─────────
function pushupFamily({ ankle = [0.80, 0.185], top = 0.56, bottom = 0.25, wristZ = 0.24, wristDX = 0, elbowPole = [0.6, 0.15, 0.8], extra = {}, props = [], camera = SIDE_LOW, hands } = {}) {
  const T = line(ankle, top), B = line(ankle, bottom);
  const wristX = (hands?.x ?? T.sx) + wristDX;
  const wristY = hands?.y ?? WY;
  const common = {
    straightBody: true, wrist: [wristX, wristY, wristZ], handDir: [-1, 0, 0], elbowPole,
    ankle: [ankle[0], ankle[1], 0.1], footDir: [-0.45, -0.89, 0], kneePole: [0, -1, 0], headPitch: 8, ...extra,
  };
  return {
    camera, props, period: 2.4,
    keys: [
      { t: 0, pose: { ...common, pelvis: T.pelvis, torso: T.torso, facing: T.facing } },
      { t: 0.5, pose: { ...common, pelvis: B.pelvis, torso: B.torso, facing: B.facing } },
    ],
  };
}

const CHAIR_FRONT = { type: 'chair', x: -0.95, face: 1, back: false };   // 등받이 없는 의자(스툴)   // 좌석 앞모서리 x≈-0.75

const onMat = [{ type: 'mat' }];
const faceUp = { pelvis:[0,.125,0], torso:[-1,0,0], facing:[0,1,0], kneePole:[0,1,0],
  ankle:[.42,.085,.13], footDir:[1,0,0], wrist:[.075,.05,.27], handDir:[1,0,0], elbowPole:[0,1,.4] };
const faceDown = { pelvis:[0,.12,0], torso:[-.99,.145,0], facing:[-.145,-.99,0], headPitch:8,
  ankle:[.863,.09,.1], footDir:[1,-.22,0], kneePole:[0,0,1], handDir:[-1,0,0] };
function lift(camera, start, peak, period=3, props=onMat) {
  return {camera, props, period, keys:[{t:0,pose:start},{t:.4,pose:peak},{t:.56,pose:peak}]};
}

// 한쪽씩 무릎을 드는 동안 반대쪽 정강이와 두 손을 고정한다.
function kneeLift(sideways) {
  const base = {pelvis:[.02,.506,0],torso:[-1,.168,0],facing:[-.168,-1,0],headPitch:8,
    wrist:[-.44,WY,.19],handDir:[-1,0,0],elbowPole:[1,0,0]};
  const pose = (near,far) => {
    const p = {...base};
    for (const [side,a,s] of [['Near',near,1],['Far',far,-1]]) {
      const x = Math.sin(a), y = Math.cos(a);
      const knee = sideways ? [0,-y,s*x] : [x,-y,0];
      const shin = sideways ? [1,0,0] : [y,x,0];
      p['ankle'+side] = [.02,.506,.095*s].map((v,i)=>v+.44*knee[i]+.43*shin[i]);
      p['kneePole'+side] = knee;
      p['footDir'+side] = sideways ? shin : [1,0,0];
    }
    return p;
  };
  const max = sideways ? 1.05 : 1.48;
  const keys = Array.from({length:40},(_,i)=>{
    const a = max * Math.sin(Math.PI*i/20)**2;
    return {t:i/40,pose:i<20?pose(a,0):pose(0,a)};
  });
  return {camera:cam(sideways?[1.9,1.8,2.1]:[.5,1.15,2.7],[0,.42,0]),props:onMat,period:4.8,linear:true,keys};
}

export const EXERCISES = {
  donkey_kick: kneeLift(false),
  fire_hydrant: kneeLift(true),
  calf_raise: (() => {
    const stand = { ...STAND, pelvis:[0,.946,0], wrist:[.04,.865,.235], elbowPole:[-1,0,.3], footDir:[1,0,0] };
    const top = {...stand,pelvis:[.03,1.035,0],wrist:[.07,.954,.235],ankle:[.03,.174,.11],footDir:[.824,-.566,0]};
    return {camera:SIDE_STAND,props:[],period:3.2,keys:[{t:0,pose:stand},{t:.32,pose:top},{t:.63,pose:top}]};
  })(),
  wall_sit: (() => {
    const pose = y => ({pelvis:[0,y,-.07],torso:[0,1,0],facing:[0,0,1],ankle:[.15,.085,.37],
      footDir:[.08,0,1],kneePole:[.12,0,1],wrist:[.18,y+.46,.48],elbowPole:[0,-1,0]});
    return lift(cam([2.65,1.2,2.1],[0,.62,.1]),pose(.52),pose(.526),4,[{type:'wall',z:-.2}]);
  })(),
  sumo_squat: (() => {
    const pose = (y,x) => ({...STAND, pelvis:[x,y,0],torso:[-x,1,0],ankle:[0,.085,.36],
      footDir:[.8,0,.6],kneePole:[.8,0,.75],wrist:[x+.25,y+.42,.05],elbowPole:[0,-1,.55]});
    return lift(cam([3.1,1.35,1.5],[0,.85,0]),pose(.909,0),pose(.50,-.19),3,[]);
  })(),
  crunch: (() => {
    const pose = a => ({...faceUp,torso:[-Math.cos(a),Math.sin(a),0],headPitch:7,
      wrist:[-.32+.18*a,.32+.32*a,.055],handDir:[-.85,.12,.4],elbowPole:[1,0,1]});
    return lift(cam([1.1,1.15,2.35],[0,.26,0]),pose(0),pose(.3));
  })(),
  leg_raise: {
    camera:SIDE_LOW,props:onMat,period:3.6,linear:true,
    keys:Array.from({length:48},(_,i)=>{
      const a = .07 + 1.48*Math.sin(Math.PI*i/48)**2;
      return {t:i/48,pose:{...faceUp,ankle:[.869*Math.cos(a),.125+.869*Math.sin(a),.095],
        kneePole:[-Math.sin(a),Math.cos(a),0],footDir:[Math.cos(a+.7),Math.sin(a+.7),0]}};
    }),
  },
  hollow_body_hold: (() => {
    const pose = y => ({...faceUp,torso:[-.966,.259,0],headPitch:9,wrist:[-.966,y+.1,.2],
      handDir:[-1,.15,0],ankle:[.845,y,.095],footDir:[1,.35,0]});
    return lift(SIDE_LOW,pose(.315),pose(.322),3.5);
  })(),
  toe_touch_crunch: (() => {
    const pose = a => ({...faceUp,torso:[-Math.cos(a),Math.sin(a),0],headPitch:12,
      ankle:[.01,.994,.095],footDir:[-.8,.6,0],wrist:[-.22+a*.38,.6+.29*a,.15],handDir:[.62,1,0],straightArms:true});
    return lift(cam([.6,1.1,2.6],[0,.46,0]),pose(0),pose(.36));
  })(),
  prone_cobra: (() => {
    const pose = y => ({...faceDown,torso:[-.99,y,0],wrist:[.071,y,.285],handDir:[1,0,.1],elbowPole:[0,1,0]});
    return lift(cam([.48,1.55,2.6],[0,.15,0]),pose(.18),pose(.198),4);
  })(),
  prone_pulldown: lift(TOP_PRONE,
    {...faceDown,wrist:[-.98,.21,.32],elbowPole:[1,.28,1]},
    {...faceDown,wrist:[-.49,.23,.36],elbowPole:[1,.28,.4]}),
  plank_shoulder_tap: (() => {
    const start = pushupFamily({ankle:[.8,.189]}).keys[0].pose;
    const rest = [start.wrist[0],WY,.21], tap = [start.wrist[0]+.06,.46,-.125];
    const pose = (a,b) => ({...start,ankle:[.8,.189,.13],wristNear:a,wristFar:[b[0],b[1],-b[2]],
      elbowPole:[1,-.45,.3],handDirNear:a===tap?[-.7,.48,-.4]:[-1,0,0],handDirFar:b===tap?[-.7,.48,.4]:[-1,0,0]});
    const base = pose(rest,rest);
    return {camera:cam([-2.5,.92,1.6],[0,.3,0]),props:onMat,period:3.6,keys:[
      {t:0,pose:base},{t:.2,pose:pose(tap,rest)},{t:.28,pose:pose(tap,rest)},
      {t:.48,pose:base},{t:.52,pose:base},{t:.72,pose:pose(rest,tap)},{t:.8,pose:pose(rest,tap)}]};
  })(),
  pushup: pushupFamily({}),
  wide_pushup: pushupFamily({ wristZ: 0.40, elbowPole: [0.15, 0.2, 1], camera: cam([-2.0, 1.15, 1.9], [-0.3, 0.3, 0]) }),
  diamond_pushup: pushupFamily({
    wristZ: 0.083, wristDX: 0.06, elbowPole: [1, 0.25, 0.2],
    extra: { handDirNear: [-0.93, 0, -0.36], handDirFar: [-0.93, 0, 0.36] },
    camera: cam([-2.0, 1.15, 1.9], [-0.3, 0.3, 0]),
  }),
  incline_pushup: pushupFamily({
    ankle: [0.42, 0.185], top: 0.98, bottom: 0.68, hands: { x: -0.79, y: 0.49 }, wristZ: 0.22,
    props: [CHAIR_FRONT], camera: cam([0.5, 1.1, 3.1], [-0.2, 0.5, 0]),
  }),
  decline_pushup: pushupFamily({
    ankle: [0.94, 0.63], top: 0.57, bottom: 0.27, wristZ: 0.24,
    props: [{ type: 'chair', x: 0.98, face: -1 }], camera: cam([0.5, 1.0, 3.2], [0.1, 0.35, 0]),
  }),

  pike_pushup: {
    camera: SIDE_LOW, props: [], period: 2.6,
    keys: [
      { t: 0, pose: { pelvis: [0.0, 0.85, 0], torso: [-0.785, -0.62, 0], facing: [0.62, -0.785, 0], wrist: [-0.47, WY, 0.22], handDir: [-1, 0, 0], elbowPole: [0.7, 0, 0.7], ankle: [0.45, 0.19, 0.1], footDir: [-0.3, -0.95, 0], kneePole: [0, -1, 0] } },
      { t: 0.5, pose: { pelvis: [-0.167, 0.714, 0], torso: [-0.55, -0.835, 0], facing: [0.835, -0.55, 0], wrist: [-0.47, WY, 0.22], handDir: [-1, 0, 0], elbowPole: [0.7, 0, 0.7], ankle: [0.45, 0.19, 0.1], footDir: [-0.3, -0.95, 0], kneePole: [0, -1, 0] } },
    ],
  },
  incline_pike_pushup: {
    camera: cam([0.45, 1.15, 3.1], [-0.3, 0.6, 0]), props: [CHAIR_FRONT], period: 2.6,
    keys: [
      { t: 0, pose: { pelvis: [-0.22, 0.92, 0], torso: [-0.993, 0.119, 0], facing: [-0.119, -0.993, 0], wrist: [-0.79, 0.49, 0.2], handDir: [-1, 0, 0], elbowPole: [0.7, 0, 0.7], ankle: [0.02, 0.19, 0.1], footDir: [-0.3, -0.95, 0], kneePole: [0, -1, 0], headPitch: 10 } },
      { t: 0.5, pose: { pelvis: [-0.349, 0.944, 0], torso: [-0.871, -0.49, 0], facing: [0.49, -0.871, 0], wrist: [-0.79, 0.49, 0.2], handDir: [-1, 0, 0], elbowPole: [0.7, 0, 0.7], ankle: [0.02, 0.19, 0.1], footDir: [-0.3, -0.95, 0], kneePole: [0, -1, 0] } },
    ],
  },

  plank: (() => {
    const A = [0.80, 0.185];
    const a = line(A, 0.335), b = line(A, 0.345);
    const base = { handDir: [-1, 0, 0], elbowPole: [0, -1, 0.15], ankle: [A[0], A[1], 0.1], footDir: [-0.45, -0.89, 0], kneePole: [0, -1, 0], headPitch: 12 };
    return {
      camera: SIDE_LOW, props: [], period: 3,
      keys: [
        { t: 0, pose: { ...base, pelvis: a.pelvis, torso: a.torso, facing: a.facing, wrist: [a.sx - 0.26, WY, 0.11] } },
        { t: 0.5, pose: { ...base, pelvis: b.pelvis, torso: b.torso, facing: b.facing, wrist: [a.sx - 0.26, WY, 0.11] } },
      ],
    };
  })(),

  mountain_climber: (() => {
    const A = [0.80, 0.185];
    const L = line(A, 0.56);
    // 무릎을 당길 때 바닥 위로 충분한 공간이 생기도록 엉덩이를 높인다.
    L.pelvis = [0.008, 0.535, 0];
    L.torso = [-1, 0.055, 0];
    const base = { pelvis: L.pelvis, torso: L.torso, facing: L.facing, wrist: [L.sx, WY, 0.22], handDir: [-1, 0, 0], elbowPole: [0.6, 0.1, 0.8], headPitch: 10 };
    const back = { a: [A[0], A[1], 0.1], k: [0, -1, 0], f: [-0.45, -0.89, 0] };
    const inn = { a: [0.15, 0.30, 0.1], k: [-0.85, -0.35, 0], f: [-0.3, -0.95, 0] };
    const pose = (near, far) => ({ ...base, ankleNear: near.a, kneePoleNear: near.k, footDirNear: near.f, ankleFar: [far.a[0], far.a[1], -0.1], kneePoleFar: far.k, footDirFar: far.f });
    return { camera: SIDE_LOW, props: [], period: 1.1, keys: [{ t: 0, pose: pose(inn, back) }, { t: 0.5, pose: pose(back, inn) }] };
  })(),

  // ───────── 하체 ─────────
  squat: {
    camera: SIDE_STAND, props: [], period: 2.6,
    keys: [
      { t: 0, pose: { ...STAND, ankle: [0, 0.085, 0.15], footDir: [1, 0, 0.25], kneePole: [1, 0, 0.3], wrist: [0.546, 1.39, 0.17], handDir: [1, 0, 0], elbowPole: [0, -1, 0.2] } },
      { t: 0.5, pose: { ...STAND, pelvis: [-0.24, 0.5, 0], torso: [0.5, 0.866, 0], ankle: [0, 0.085, 0.15], footDir: [1, 0, 0.25], kneePole: [1, 0, 0.3], wrist: [0.535, 0.92, 0.17], handDir: [1, 0, 0], elbowPole: [0, -1, 0.2] } },
    ],
  },
  lunge: (() => {
    const base = (py) => ({
      pelvis: [-0.03, py, 0], torso: [0.02, 1, 0], facing: [1, 0, 0],
      ankleNear: [0.34, 0.085, 0.11], footDirNear: [1, 0, 0.05], kneePoleNear: [1, 0, 0],
      ankleFar: [-0.40, 0.16, -0.11], footDirFar: [0.7, -0.7, 0], kneePoleFar: [0.35, -1, 0],
      wrist: [0.0, py + 0.06, 0.2], elbowPole: [-0.4, 0, 1], headPitch: 0,
    });
    return { camera: SIDE_STAND, props: [], period: 2.6, keys: [{ t: 0, pose: base(0.86) }, { t: 0.5, pose: base(0.5) }] };
  })(),
  glute_bridge: (() => {
    const base = { ankle: [0.40, 0.085, 0.13], footDir: [1, 0, 0.05], kneePole: [0, 1, 0.15], wrist: [0.07, 0.04, 0.27], handDir: [1, 0, 0], elbowPole: [0, 1, 0.3] };
    return {
      camera: cam([0.6, 0.75, 2.6], [0, 0.2, 0]), props: [{ type: 'mat' }], period: 2.6,
      keys: [
        { t: 0, pose: { ...base, pelvis: [0, 0.12, 0], torso: [-1, 0, 0], facing: [0, 1, 0], headPitch: 0 } },
        { t: 0.42, pose: { ...base, pelvis: [-0.052, 0.333, 0], torso: [-0.887, -0.463, 0], facing: [-0.463, 0.887, 0], headPitch: 28 } },
        { t: 0.58, pose: { ...base, pelvis: [-0.052, 0.333, 0], torso: [-0.887, -0.463, 0], facing: [-0.463, 0.887, 0], headPitch: 28 } },
      ],
    };
  })(),

  // ───────── 등 ─────────
  superman: (() => {
    const flat = { pelvis: [0, 0.11, 0], torso: [-1, 0, 0], facing: [0, -1, 0], wrist: [-1.0, 0.05, 0.2], handDir: [-1, 0, 0], elbowPole: [0, 1, 0], ankle: [0.86, 0.08, 0.1], footDir: [1, -0.25, 0], kneePole: [0, -0.2, 1], headPitch: 0 };
    const up = { ...flat, torso: [-0.94, 0.34, 0], facing: [-0.34, -0.94, 0], wrist: [-0.93, 0.36, 0.2], ankle: [0.83, 0.25, 0.1], headPitch: 8 };
    return { camera: cam([0.2, 0.95, 2.9], [-0.05, 0.18, 0]), props: [{ type: 'mat' }], period: 3, keys: [{ t: 0, pose: flat }, { t: 0.35, pose: up }, { t: 0.6, pose: up }] };
  })(),
  prone_ytw: (() => {
    const base = { pelvis: [0, 0.11, 0], torso: [-0.985, 0.17, 0], facing: [-0.17, -0.985, 0], ankle: [0.86, 0.08, 0.1], footDir: [1, -0.25, 0], kneePole: [0, -0.2, 1], headPitch: 10 };
    const P = (wrist, pole = [0, 1, 0]) => ({ ...base, wrist, elbowPole: pole, handDir: [wrist[0]+.45,0,wrist[2]-.185] });
    const W = [1, 0.5, 0.6];
    return {
      camera: TOP_PRONE, props: [{ type: 'mat' }], period: 6,
      keys: [
        { t: 0, pose: P([-0.92, 0.06, 0.45]) }, { t: 0.09, pose: P([-0.92, 0.30, 0.45]) }, { t: 0.2, pose: P([-0.92, 0.30, 0.45]) },
        { t: 0.3, pose: P([-0.40, 0.06, 0.71]) }, { t: 0.39, pose: P([-0.40, 0.30, 0.71]) }, { t: 0.5, pose: P([-0.40, 0.30, 0.71]) },
        { t: 0.62, pose: P([-0.62, 0.06, 0.42], W) }, { t: 0.72, pose: P([-0.62, 0.30, 0.42], W) }, { t: 0.84, pose: P([-0.62, 0.30, 0.42], W) },
        { t: 0.93, pose: P([-0.92, 0.06, 0.45]) },
      ],
    };
  })(),
  reverse_snow_angel: (() => {
    const base = { pelvis: [0, 0.11, 0], torso: [-0.985, 0.17, 0], facing: [-0.17, -0.985, 0], ankle: [0.86, 0.08, 0.1], footDir: [1, -0.25, 0], kneePole: [0, -0.2, 1], headPitch: 10, elbowPole: [0, 1, 0] };
    const P = (wrist) => ({ ...base, wrist });
    return {
      camera: TOP_PRONE, props: [{ type: 'mat' }], period: 4.4,
      keys: [{ t: 0, pose: P([0.08, 0.2, 0.3]) }, { t: 0.25, pose: P([-0.42, 0.24, 0.71]) }, { t: 0.5, pose: P([-0.97, 0.24, 0.26]) }, { t: 0.75, pose: P([-0.42, 0.24, 0.71]) }],
    };
  })(),
  doorframe_row: (() => {
    const ankle = [-0.50, 0.085, 0.12];
    const mk = (tx, ty) => {
      const [x, y] = n2([tx, ty]);
      return { pelvis: [ankle[0] + x * LEG, ankle[1] + y * LEG, 0], torso: [x, y, 0], facing: [-y, x, 0], ankle, footDir: [-1, 0, 0.15], kneePole: [-1, 0, 0], wrist: [-0.56, 1.28, 0.38], handDir: [-1, 0, 0], elbowPole: [1, -0.2, 0.6], headPitch: Math.round(x * 55) };
    };
    return {
      camera: cam([0.25, 1.6, 3.4], [-0.25, 0.95, 0]), props: [{ type: 'doorframe', x: -0.62 }], period: 2.8,
      keys: [{ t: 0, pose: mk(0.34, 0.94) }, { t: 0.42, pose: mk(0.08, 1) }, { t: 0.58, pose: mk(0.08, 1) }],
    };
  })(),
  reverse_plank: (() => {
    const A = [0.85, 0.085];
    const up = line(A, 0.58, true);
    const base = { wrist: [up.sx - 0.01, WY, 0.22], handDir: [1, 0, 0], elbowPole: [-1, 0, 0], ankle: [A[0], A[1], 0.1], footDir: [0.85, 0.5, 0], kneePole: [0, 1, 0], headPitch: 0 };
    const down = { ...base, pelvis: [0.0, 0.12, 0], torso: [-0.6, 0.8, 0], facing: [0.8, 0.6, 0], headPitch: 10 };
    const top = { ...base, pelvis: up.pelvis, torso: up.torso, facing: up.facing };
    return { camera: cam([0.45, 0.85, 2.7], [0.15, 0.32, 0]), props: [{ type: 'mat' }], period: 4, keys: [{ t: 0, pose: down }, { t: 0.3, pose: top }, { t: 0.7, pose: top }] };
  })(),

  // ───────── 어깨·팔 ─────────
  wall_slide: {
    camera: cam([1.0, 1.4, 3.5], [0, 1.15, 0]), props: [{ type: 'wall', z: -0.2 }], period: 3,
    keys: [
      { t: 0, pose: { pelvis: [0, 0.935, -0.02], torso: [0, 1, 0], facing: [0, 0, 1], ankle: [0.11, 0.085, 0.12], footDir: [0.15, 0, 1], kneePole: [0, 0, 1], wrist: [0.40, 1.62, -0.08], elbowPole: [1, -0.6, -0.3] } },
      { t: 0.5, pose: { pelvis: [0, 0.935, -0.02], torso: [0, 1, 0], facing: [0, 0, 1], ankle: [0.11, 0.085, 0.12], footDir: [0.15, 0, 1], kneePole: [0, 0, 1], wrist: [0.30, 1.92, -0.08], elbowPole: [1, -0.6, -0.3] } },
    ],
  },
  arm_circles: (() => {
    const base = { pelvis: [0, 0.935, 0], torso: [0, 1, 0], facing: [0, 0, 1], ankle: [0.15, 0.085, 0], footDir: [0.15, 0, 1], kneePole: [0, 0, 1], elbowPole: [0, -1, 0] };
    const N = 8, R = 0.075, keys = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      keys.push({ t: i / N, pose: { ...base, wrist: [0.732, 1.395 + R * Math.cos(a), R * Math.sin(a)] } });
    }
    return { camera: FRONT_STAND, props: [], period: 0.9, linear: true, keys };
  })(),
  bent_knee_chair_dip: chairDip(false),
  tricep_dip: chairDip(true),
  towel_bicep_curl: (() => {
    const base = { pelvis: [0, 0.93, 0], torso: [0, 1, 0], facing: [1, 0, 0], ankleNear: [0.16, 0.085, 0.12], ankleFar: [-0.08, 0.085, -0.12], footDir: [1, 0, 0.1], kneePole: [1, 0, 0.1], elbowPole: [-1, -0.2, 0] };
    return {
      camera: SIDE_STAND, props: [{ type: 'towel' }], period: 2.6,
      keys: [{ t: 0, pose: { ...base, wrist: [0.14, 0.86, 0.16] } }, { t: 0.4, pose: { ...base, wrist: [0.20, 1.24, 0.16] } }, { t: 0.5, pose: { ...base, wrist: [0.20, 1.24, 0.16] } }],
    };
  })(),

  // ───────── 코어 ─────────
  dead_bug: (() => {
    const base = { pelvis: [0, 0.12, 0], torso: [-1, 0, 0], facing: [0, 1, 0], headPitch: 14, kneePole: [0, 1, 0], footDir: [0.9, 0.4, 0], elbowPole: [1, 0, 0] };
    base.straightArms = true;
    const armUp = (z) => [-0.46, 0.64, z], armBack = (z) => [-1.0, 0.16, z];
    const legUp = (z) => [0.40, 0.55, z], legOut = (z) => [0.86, 0.16, z];
    const P = (aN, aF, lN, lF) => ({ ...base, wristNear: aN, wristFar: aF, ankleNear: lN, ankleFar: lF });
    const start = P(armUp(0.19), armUp(-0.19), legUp(0.11), legUp(-0.11));
    return {
      camera: cam([0.3, 1.25, 2.7], [-0.1, 0.3, 0]), props: [{ type: 'mat' }], period: 4.4,
      keys: [
        { t: 0, pose: start },
        { t: 0.25, pose: P(armUp(0.19), armBack(-0.19), legOut(0.11), legUp(-0.11)) },
        { t: 0.5, pose: start },
        { t: 0.75, pose: P(armBack(0.19), armUp(-0.19), legUp(0.11), legOut(-0.11)) },
      ],
    };
  })(),
  bird_dog: (() => {
    const base = { pelvis: [0.25, 0.506, 0], torso: [-1, 0.168, 0], facing: [-0.168, -1, 0], headPitch: 8, handDir: [-1, 0, 0], elbowPole: [1, 0, 0], kneePole: [0, -1, 0] };
    const hand = (z) => [-0.22, WY, z], reach = (z) => [-0.756, 0.577, z];
    const knee = (z) => [0.68, 0.066, z], kick = (z) => [1.118, 0.53, z];
    const P = (wN, wF, aN, aF) => ({ ...base, wristNear: wN, wristFar: wF, ankleNear: aN, ankleFar: aF, footDirNear: [1, 0, 0], footDirFar: [1, 0, 0] });
    const start = P(hand(0.18), hand(-0.18), knee(0.1), knee(-0.1));
    const A = P(reach(0.17), hand(-0.18), knee(0.1), kick(-0.1));
    const B = P(hand(0.18), reach(-0.17), kick(0.1), knee(-0.1));
    return {
      camera: cam([0.6, 1.05, 2.8], [0.1, 0.35, 0]), props: [{ type: 'mat' }], period: 5,
      keys: [{ t: 0, pose: start }, { t: 0.22, pose: A }, { t: 0.36, pose: A }, { t: 0.5, pose: start }, { t: 0.72, pose: B }, { t: 0.86, pose: B }],
    };
  })(),
  side_plank: (() => {
    const mk = (pelvis, torso) => ({
      pelvis, torso, facing: [0, 0, 1], headPitch: 0,
      wristR: [-0.465, WY, 0.265], elbowPoleR: [0, -1, 0], handDirR: [0, 0, 1],
      wristL: [-0.34, 1.22, 0.0], elbowPoleL: [0, 0, 1],
      ankleR: [0.84, 0.065, 0.0], ankleL: [0.85, 0.15, 0.02], footDir: [0.1, 0, 1], kneePole: [0, 0, 1],
    });
    const up = line([0.845, 0.105], 0.51);
    const dip = { pelvis: [0.03, 0.29, 0], torso: [-0.893, 0.451, 0] };
    return {
      camera: cam([0.1, 0.85, 3.3], [0.1, 0.4, 0]), props: [{ type: 'mat' }], period: 3,
      keys: [{ t: 0, pose: mk(up.pelvis, up.torso) }, { t: 0.5, pose: mk(dip.pelvis, dip.torso) }],
    };
  })(),

  // ───────── 유산소 ─────────
  jumping_jack: (() => {
    const base = { torso: [0, 1, 0], facing: [0, 0, 1], footDir: [0.15, 0, 1], kneePole: [0, 0, 1] };
    return {
      camera: FRONT_STAND, props: [], period: 1.2,
      keys: [
        { t: 0, pose: { ...base, pelvis: [0, 0.935, 0], ankle: [0.10, 0.085, 0], wrist: [0.24, 0.88, 0.03], elbowPole: [0.3, 0, -1] } },
        { t: 0.25, pose: { ...base, pelvis: [0, 1.0, 0], ankle: [0.24, 0.16, 0], wrist: [0.70, 1.42, 0], elbowPole: [0.3, -1, 0] } },
        { t: 0.5, pose: { ...base, pelvis: [0, 0.9, 0], ankle: [0.38, 0.085, 0], wrist: [0.30, 1.897, 0], elbowPole: [1, 0, 0] } },
        { t: 0.75, pose: { ...base, pelvis: [0, 1.0, 0], ankle: [0.24, 0.16, 0], wrist: [0.70, 1.42, 0], elbowPole: [0.3, -1, 0] } },
      ],
    };
  })(),
  high_knees: (() => {
    const up = { a: [0.18, 0.50, 0], k: [1, 0, 0], f: [1, -0.4, 0] };
    const down = { a: [0.0, 0.085, 0], k: [1, 0, 0], f: [1, 0, 0] };
    const fwd = [0.30, 1.12, 0.2], bwd = [-0.22, 1.0, 0.2];
    const P = (lN, lF, wN, wF) => ({
      pelvis: [0, 0.94, 0], torso: [0.08, 1, 0], facing: [1, 0, 0],
      ankleNear: [lN.a[0], lN.a[1], 0.1], kneePoleNear: lN.k, footDirNear: lN.f,
      ankleFar: [lF.a[0], lF.a[1], -0.1], kneePoleFar: lF.k, footDirFar: lF.f,
      wristNear: wN, wristFar: [wF[0], wF[1], -wF[2]], elbowPole: [-1, -0.6, 0],
    });
    return { camera: SIDE_STAND, props: [], period: 0.9, keys: [{ t: 0, pose: P(up, down, bwd, fwd) }, { t: 0.5, pose: P(down, up, fwd, bwd) }] };
  })(),
};

function chairDip(straightLegs) {
  const legs = straightLegs
    ? { ankle: [0.62, 0.085, 0.13], footDir: [0.45, 0.89, 0], kneePole: [0, 1, 0] }
    : { ankle: [0.42, 0.085, 0.13], footDir: [1, 0, 0], kneePole: [1, 1, 0] };
  const base = { facing: [1, 0, 0], wrist: [-0.26, 0.48, 0.21], handDir: [1, 0, 0], elbowPole: [-1, 0, 0], ...legs };
  return {
    camera: cam([1.35, 1.0, 2.8], [0.05, 0.5, 0]), props: [{ type: 'chair', x: -0.46, face: 1 }], period: 2.6,
    keys: [
      { t: 0, pose: { ...base, pelvis: [-0.12, 0.55, 0], torso: [-0.06, 1, 0] } },
      { t: 0.5, pose: { ...base, pelvis: [-0.13, 0.33, 0], torso: [-0.08, 1, 0] } },
    ],
  };
}
