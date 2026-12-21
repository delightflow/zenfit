// 울트라바디 동작 시연용 3D 사람 모델 (Three.js)
//
// 관절 각도 대신 "관절 위치"로 몸을 만든다.
//  - 골반 위치 + 척추 방향(T) + 가슴이 향하는 방향(F)으로 몸통·어깨·골반을 놓고
//  - 손목·발목 목표 위치를 2관절 IK(팔꿈치·무릎 방향 = pole)로 풀어 팔다리를 만든다.
// 그래서 푸시업처럼 손발이 바닥에 고정된 동작도 키프레임 사이에서 손발이 미끄러지지 않는다.
//
// 좌표: y 위, 단위 m. 옆에서 보는 동작은 머리가 -x 쪽, 카메라는 +z 쪽.
//
// 텍스처 (render.js --tex): textures/ 폴더에
//   face.png  정면 얼굴, 투명 배경 PNG (정사각형, 얼굴이 가운데 꽉 차게) → 머리 앞면에 붙인다
//   top.png   상의 원단/프린트 (이음매 없는 패턴) → 몸통·소매에 감는다
//   colors.json {"skin":"#e9b995","top":"#4eeeb0","bottom":"#2b3038","shoe":"#f2f2f2","hair":"#2a221e"}
// Codex·ChatGPT 이미지 생성으로 만든 사람 이미지를 여기에 넣고 다시 렌더하면 된다. 없으면 단색 재질.

import * as THREE from 'three';
import { trainer } from './trainer.js';

export const LEN = {
  torso: 0.50,   // 골반 중심 → 목 아래
  neck: 0.085,
  headR: 0.112,
  shW: 0.185,    // 어깨 반폭
  hipW: 0.095,   // 골반 반폭
  ua: 0.29, fa: 0.265, hand: 0.085,
  th: 0.44, sh: 0.43, foot: 0.17,
};

const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

/** 2관절 IK: root에서 target까지 l1, l2 길이로, pole 방향으로 굽힌다. 닿지 않으면 펴진 채 멈춘다 */
export function solveIK(root, target, l1, l2, pole) {
  const d0 = target.clone().sub(root);
  let d = d0.length();
  const u = d0.clone().normalize();
  const maxD = l1 + l2 - 1e-4, minD = Math.abs(l1 - l2) + 1e-4;
  const reachErr = Math.max(0, d - maxD);
  d = Math.min(Math.max(d, minD), maxD);
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const p = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u)));
  if (p.lengthSq() < 1e-8) p.set(0, 1, 0).sub(u.clone().multiplyScalar(u.y));
  p.normalize();
  const mid = root.clone().addScaledVector(u, l1 * cosA).addScaledVector(p, l1 * sinA);
  const end = root.clone().addScaledVector(u, d);
  return { mid, end, reachErr };
}

/** 좌우 대칭 값 → 몸의 L/R 쪽 값. 몸의 옆 방향(S)이 주로 x축이면 x를, z축이면 z를 좌우로 뒤집는다 */
function lateral(v, S, side) {
  const out = v.slice();
  const a = Math.abs(S.x) > Math.abs(S.z) ? 0 : 2;
  const sgn = Math.sign(S.getComponent(a)) || 1;
  out[a] = Math.abs(v[a]) * sgn * (side === 'L' ? 1 : -1);
  return out;
}

/** 포즈 파라미터 → 관절 위치 */
export function computeJoints(p) {
  const P = v3(p.pelvis);
  const T = v3(p.torso).normalize();
  // 푸시업은 보간 중에도 발목을 축으로 골반과 척추를 한 선에 둔다.
  if (p.straightBody) P.set(p.ankle[0],p.ankle[1],0).addScaledVector(T,.869);
  const F0 = v3(p.facing);
  const F = F0.clone().sub(T.clone().multiplyScalar(F0.dot(T))).normalize();
  const S = new THREE.Vector3().crossVectors(T, F).normalize();
  // 카메라(+z) 쪽 팔다리가 L인가 R인가 (앞에서 보는 동작은 화면 오른쪽(+x))
  const nearAxis = Math.abs(S.z) >= Math.abs(S.x) ? 'z' : 'x';
  const nearIsL = (nearAxis === 'z' ? S.z : S.x) > 0;

  const pick = (key, side) => {
    const near = (side === 'L') === nearIsL;
    if (p[key + side]) return p[key + side];
    if (p[key + (near ? 'Near' : 'Far')]) return p[key + (near ? 'Near' : 'Far')];
    if (p[key]) return lateral(p[key], S, side);
    return null;
  };

  const neck = P.clone().addScaledVector(T, LEN.torso);
  const shC = neck.clone().addScaledVector(T, -0.04);
  const J = { P, T, F, S, neck, shC, err: 0, nearIsL };
  const pitch = THREE.MathUtils.degToRad(p.headPitch || 0);
  J.headAxis = T.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(F, Math.sin(pitch)).normalize();
  J.head = neck.clone().addScaledVector(J.headAxis, LEN.neck + LEN.headR);

  for (const side of ['L', 'R']) {
    const sg = side === 'L' ? 1 : -1;
    const sh = shC.clone().addScaledVector(S, LEN.shW * sg);
    const hip = P.clone().addScaledVector(S, LEN.hipW * sg);
    // 팔
    const wristT = pick('wrist', side);
    const ePole = pick('elbowPole', side) || [-F.x, -F.y - 0.2, -F.z];
    const target = v3(wristT);
    if (p.straightArms) target.sub(sh).setLength(LEN.ua + LEN.fa - .001).add(sh);
    const arm = solveIK(sh, target, LEN.ua, LEN.fa, v3(ePole));
    const hd = pick('handDir', side);
    const handDir = hd ? v3(hd).normalize() : arm.end.clone().sub(arm.mid).normalize();
    // 다리
    const ankleT = pick('ankle', side);
    const kPole = pick('kneePole', side) || [F.x, F.y, F.z];
    const leg = solveIK(hip, v3(ankleT), LEN.th, LEN.sh, v3(kPole));
    const fd = pick('footDir', side);
    const footDir = fd ? v3(fd).normalize() : new THREE.Vector3(F.x, 0, F.z).normalize();
    J['sh' + side] = sh;
    J['elbow' + side] = arm.mid;
    J['wrist' + side] = arm.end;
    J['hand' + side] = arm.end.clone().addScaledVector(handDir, LEN.hand);
    J['hip' + side] = hip;
    J['knee' + side] = leg.mid;
    J['ankle' + side] = leg.end;
    J['toe' + side] = leg.end.clone().addScaledVector(footDir, LEN.foot);
    J['heel' + side] = leg.end.clone().addScaledVector(footDir, -0.045);
    J.err = Math.max(J.err, arm.reachErr, leg.reachErr);
  }
  return J;
}

// ───────────────────────── 메시 ─────────────────────────

function loadTex(url) {
  return new Promise((res) => {
    new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null));
  });
}

export async function createFigure(opts = {}) {
  const C = {
    skin: 0xd78b61, top: 0x098d84, bottom: 0x21293e, shoe: 0xb6c6cd, hair: 0x291b23,
    ...(opts.colors || {}),
  };
  const faceTex = opts.textures ? await loadTex('textures/face.png') : null;
  const topTex = opts.textures ? await loadTex('textures/top.png') : null;
  if (topTex) { topTex.wrapS = topTex.wrapT = THREE.RepeatWrapping; topTex.repeat.set(2, 1); }
  const mat = (color, map) => new THREE.MeshStandardMaterial({ color: map ? 0xffffff : color, map: map || null, roughness: 0.62, metalness: 0.02 });
  const M = {
    skin: mat(C.skin), top: mat(C.top, topTex), bottom: mat(C.bottom), shoe: mat(C.shoe), hair: mat(C.hair),
  };
  return trainer({
    ...M, edge:mat(0x075953), trim:mat(0x64eace), band:mat(0x36435f),
    light:mat(0xf9fbf5), lip:mat(0x963f37), strand:mat(0x402a2d),
  }, faceTex);
}

// ───────────────────────── 키프레임 ─────────────────────────

const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);

function lerpPose(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[key] ?? b[key], vb = b[key] ?? a[key];
    if (Array.isArray(va)) out[key] = va.map((x, i) => x + (vb[i] - x) * k);
    else if (typeof va === 'number') out[key] = va + (vb - va) * k;
    else out[key] = k < 0.5 ? va : vb;
  }
  return out;
}

/** keys: [{ t: 0..1, pose }]. 마지막에서 처음으로 돌아가며 반복 */
export function sample(ex, time) {
  const keys = ex.keys;
  if (keys.length === 1) return keys[0].pose;
  const u = ((time / ex.period) % 1 + 1) % 1;
  let i = keys.length - 1;
  for (let k = 0; k < keys.length; k++) if (keys[k].t <= u) i = k;
  const a = keys[i], b = keys[(i + 1) % keys.length];
  const tb = b.t <= a.t ? b.t + 1 : b.t;
  const uu = u < a.t ? u + 1 : u;
  const raw = Math.min(1, Math.max(0, (uu - a.t) / (tb - a.t)));
  const k = ex.linear ? raw : ease(raw);
  return lerpPose(a.pose, b.pose, k);
}
