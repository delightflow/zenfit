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
    const arm = solveIK(sh, v3(wristT), LEN.ua, LEN.fa, v3(ePole));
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

const Y = new THREE.Vector3(0, 1, 0);

function loadTex(url) {
  return new Promise((res) => {
    new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null));
  });
}

export async function createFigure(opts = {}) {
  const C = {
    skin: 0xe9b995, top: 0x4eeeb0, bottom: 0x2b3038, shoe: 0xf2f2f2, hair: 0x2a221e,
    ...(opts.colors || {}),
  };
  const faceTex = opts.textures ? await loadTex('textures/face.png') : null;
  const topTex = opts.textures ? await loadTex('textures/top.png') : null;
  if (topTex) { topTex.wrapS = topTex.wrapT = THREE.RepeatWrapping; topTex.repeat.set(2, 1); }
  const mat = (color, map) => new THREE.MeshStandardMaterial({ color: map ? 0xffffff : color, map: map || null, roughness: 0.62, metalness: 0.02 });
  const M = {
    skin: mat(C.skin), top: mat(C.top, topTex), bottom: mat(C.bottom), shoe: mat(C.shoe), hair: mat(C.hair),
  };
  const group = new THREE.Group();
  const add = (geo, m) => { const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); return mesh; };

  // 팔다리: [시작 관절, 끝 관절, 시작 반지름, 끝 반지름, 재질]
  const segDefs = [];
  for (const s of ['L', 'R']) {
    segDefs.push(
      ['sh' + s, 'elbow' + s, 0.052, 0.045, M.top],    // 반팔
      ['elbow' + s, 'wrist' + s, 0.042, 0.032, M.skin],
      ['wrist' + s, 'hand' + s, 0.034, 0.028, M.skin],
      ['hip' + s, 'knee' + s, 0.078, 0.058, M.bottom],
      ['knee' + s, 'ankle' + s, 0.056, 0.04, M.bottom],
      ['heel' + s, 'toe' + s, 0.045, 0.038, M.shoe],
    );
  }
  segDefs.push(['neck', 'head', 0.045, 0.045, M.skin]);
  const segs = segDefs.map(([a, b, r1, r2, m]) => ({ a, b, mesh: add(new THREE.CylinderGeometry(r2, r1, 1, 18), m) }));

  const jointDefs = [];
  for (const s of ['L', 'R']) {
    jointDefs.push(['sh' + s, 0.058, M.top], ['elbow' + s, 0.044, M.skin], ['wrist' + s, 0.033, M.skin], ['hand' + s, 0.03, M.skin],
      ['hip' + s, 0.08, M.bottom], ['knee' + s, 0.058, M.bottom], ['ankle' + s, 0.042, M.bottom], ['toe' + s, 0.039, M.shoe], ['heel' + s, 0.046, M.shoe]);
  }
  const joints = jointDefs.map(([k, r, m]) => ({ k, mesh: add(new THREE.SphereGeometry(r, 18, 12), m) }));

  // 몸통 (옆 방향 S, 척추 T, 가슴 F 기준의 타원 단면)
  const torso = add(new THREE.CylinderGeometry(0.155, 0.13, 1, 28), M.top);
  const chest = add(new THREE.SphereGeometry(1, 28, 16), M.top);
  const pelvis = add(new THREE.SphereGeometry(1, 28, 16), M.bottom);
  const head = add(new THREE.SphereGeometry(LEN.headR, 32, 20), M.skin);
  const face = faceTex
    // 머리 구보다 살짝 큰 구의 앞쪽 조각(+z 중심, 약 92°×92°)에 얼굴 이미지를 감싼다
    ? add(new THREE.SphereGeometry(LEN.headR * 1.01, 32, 24, Math.PI / 2 - 0.8, 1.6, Math.PI / 2 - 0.8, 1.6), new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, alphaTest: 0.05, roughness: 0.7 }))
    : null;
  if (face) face.castShadow = false;
  const hair = add(new THREE.SphereGeometry(LEN.headR * 1.05, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), M.hair);
  const nose = add(new THREE.SphereGeometry(0.018, 12, 8), M.skin);

  const basis = new THREE.Matrix4();
  const q = new THREE.Quaternion();

  function update(J) {
    for (const s of segs) {
      const a = J[s.a], b = J[s.b];
      const d = b.clone().sub(a);
      const len = Math.max(1e-4, d.length());
      s.mesh.position.copy(a).addScaledVector(d, 0.5);
      s.mesh.quaternion.setFromUnitVectors(Y, d.normalize());
      s.mesh.scale.set(1, len, 1);
    }
    for (const j of joints) j.mesh.position.copy(J[j.k]);

    basis.makeBasis(J.S, J.T, J.F);
    q.setFromRotationMatrix(basis);
    const tl = LEN.torso * 0.86;
    torso.position.copy(J.P).addScaledVector(J.T, 0.06 + tl / 2);
    torso.quaternion.copy(q);
    torso.scale.set(1.06, tl, 0.68);
    chest.position.copy(J.shC).addScaledVector(J.T, -0.07);
    chest.quaternion.copy(q);
    chest.scale.set(0.205, 0.12, 0.112);
    pelvis.position.copy(J.P).addScaledVector(J.T, 0.02);
    pelvis.quaternion.copy(q);
    pelvis.scale.set(0.165, 0.12, 0.112);

    // 머리: 정면(hz)이 가슴 방향 F를 향하도록
    const hb = new THREE.Matrix4();
    const hx = new THREE.Vector3().crossVectors(J.headAxis, J.F).normalize();
    const hz = new THREE.Vector3().crossVectors(hx, J.headAxis).normalize();
    hb.makeBasis(hx, J.headAxis, hz);
    head.position.copy(J.head);
    head.quaternion.setFromRotationMatrix(hb);
    // 머리카락: 뒤통수·정수리 쪽으로
    hair.position.copy(J.head).addScaledVector(hz, -0.012).addScaledVector(J.headAxis, 0.012);
    const hairAxis = J.headAxis.clone().multiplyScalar(0.75).addScaledVector(hz, -0.66).normalize();
    hair.quaternion.setFromUnitVectors(Y, hairAxis);
    nose.position.copy(J.head).addScaledVector(hz, LEN.headR * 0.98).addScaledVector(J.headAxis, -0.01);
    nose.visible = !face;
    if (face) {
      face.position.copy(J.head);
      face.quaternion.setFromRotationMatrix(hb);
    }
  }

  return { group, update, materials: M };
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
