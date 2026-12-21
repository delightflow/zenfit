// 체형 단면과 의상, 얼굴, 손발을 조립해 운동 관절 좌표에 맞춘다.
import * as THREE from 'three';

const v = (...args) => new THREE.Vector3(...args);
const Y = v(0,1,0);
function group(parent) {
  const g = new THREE.Group();
  parent.add(g);
  return g;
}
function mesh(parent, geo, m) {
  const o = new THREE.Mesh(geo,m);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
const sphere = new THREE.SphereGeometry(1,24,16);
function oval(parent,m,x,y,z,w,h,d) {
  const o = mesh(parent,sphere,m);
  o.position.set(x,y,z);
  o.scale.set(w,h,d);
  return o;
}

// 각 단면의 높이, 가로 반경, 앞뒤 반경, 중심 오프셋을 보간한다.
function loft(parent,m,rows) {
  const points = [], uv = [], faces = [];
  const n = 32, steps = (rows.length-1)*3;
  const size = new THREE.CatmullRomCurve3(rows.map(([y,x,z=x]) => v(x,y,z)));
  const path = new THREE.CatmullRomCurve3(rows.map(([y,,,offset=0]) => v(0,y,offset)));
  for (let j=0; j<=steps; j++) {
    const t = j/steps, r = size.getPoint(t), c = path.getPoint(t);
    for (let i=0; i<=n; i++) {
      const a = (i/n-.5)*Math.PI*2;
      points.push(Math.sin(a)*r.x,r.y,c.z+Math.cos(a)*r.z);
      uv.push(i/n,t);
      if (i<n && j<steps) {
        const k = j*(n+1)+i;
        faces.push(k,k+1,k+n+1, k+1,k+n+2,k+n+1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  for (let j=0;j<=steps;j++) {
    const a = j*(n+1), b = a+n;
    const avg = v().fromBufferAttribute(normals,a).add(v().fromBufferAttribute(normals,b)).normalize();
    normals.setXYZ(a,...avg.toArray()); normals.setXYZ(b,...avg.toArray());
  }
  return mesh(parent,geo,m);
}

function line(parent,m,r,...pts) {
  return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>v(...p))),16,r,8,false),m);
}

function headModel(root,M,faceTex) {
  const g = group(root);
  loft(g,M.skin,[[-.112,.012,.017,.052],[-.107,.032,.038,.043],[-.086,.056,.063,.023],
    [-.06,.071,.079,.011],[-.028,.082,.092,.005],[.02,.085,.098],[.065,.078,.084,-.005],[.10,.046,.057,-.012],[.11,.001,.001]]);
  for (const s of [-1,1]) {
    oval(g,M.skin,s*.08,-.021,-.003,.015,.026,.016);
    oval(g,M.lip,s*.093,-.02,-.002,.003,.012,.008);
    oval(g,M.light,s*.092,-.04,.001,.005,.005,.005);
    if (!faceTex) {
      const eye = group(g);
      eye.position.set(s*.034,-.016,.089);
      eye.rotation.y = s*.42;
      oval(eye,M.light,0,0,0,.016,.006,.003);
      oval(eye,M.hair,0,0,.002,.0065,.0065,.0035);
      oval(eye,M.light,-.002,.002,.005,.0016,.0016,.001);
      line(eye,M.hair,.0018,[-.017,0,0],[0,.006,.003],[.017,0,0]);
      line(eye,M.hair,.003,[s*-.017,.016,.002],[s*.003,.021,.002],[s*.018,.016,-.001]);
    }
    oval(g,M.hair,s*.074,.036,-.024,.02,.061,.064).rotation.x=.5;
    for (let i=0;i<4;i++) {
      line(g,M.strand,.002,[s*.079,.016+i*.008,.039],[s*.076,.053+i*.009,-.055],[s*.02,.107,-.095]);
    }
  }
  if (faceTex) {
    const face = mesh(g,new THREE.SphereGeometry(1,32,24,Math.PI/2-.9,1.8,Math.PI/2-.88,1.85),
      new THREE.MeshStandardMaterial({map:faceTex,transparent:true,alphaTest:.08,roughness:.75}));
    face.scale.set(.084,.114,.1);
    face.castShadow=false;
  } else {
    oval(g,M.skin,0,-.033,.097,.011,.019,.013).rotation.x=-.3;
    line(g,M.lip,.0026,[-.021,-.058,.088],[0,-.062,.092],[.021,-.058,.088]);
  }
  oval(g,M.hair,0,.039,-.038,.094,.092,.091);
  oval(g,M.hair,0,.08,-.003,.089,.057,.105).rotation.x=.23;
  oval(g,M.hair,.018,.066,.056,.067,.024,.042).rotation.z=-.22;
  oval(g,M.trim,0,.113,-.089,.042,.031,.039);
  oval(g,M.hair,0,.139,-.105,.057,.049,.055);
  for (let i=-2;i<=2;i++) oval(g,M.strand,i*.017,.14,-.109,.015,.049-.003*i*i,.051-.002*i*i).rotation.x=.32;
  return g;
}

function shoe(root,M) {
  const g=group(root);
  // 발꿈치에서 앞코로 갈수록 밑창이 위로 휘어진다.
  const shell=(m,rows)=>{const o=loft(g,m,rows);o.rotation.x=Math.PI/2;};
  shell(M.shoe,[[-.067,.001,.002,.003],[-.056,.038,.039,.005],[-.015,.045,.058,.002],
    [.038,.048,.056,.009],[.095,.051,.035,.028],[.154,.054,.03,.031],[.19,.032,.024,.029],[.2,.001,.001,.03]]);
  shell(M.light,[[-.069,.001,.002,.054],[-.056,.043,.02,.058],[0,.049,.022,.063],
    [.073,.05,.015,.066],[.15,.056,.016,.063],[.19,.038,.015,.054],[.204,.001,.001,.04]]);
  for(const s of [-1,1]){
    line(g,M.trim,.006,[s*.044,.011,-.034],[s*.049,-.03,.025],[s*.05,-.01,.079]);
    line(g,M.bottom,.004,[s*.04,-.067,-.04],[s*.05,-.075,.032],[s*.052,-.072,.137]);
  }
  for(let i=0;i<4;i++)line(g,M.light,.003,[-.027,.03-.01*i,.04+.015*i],[0,.047-.012*i,.04+.015*i],[.027,.03-.01*i,.04+.015*i]);
  return g;
}

function hand(root,M,s) {
  const g=group(root);
  oval(g,M.skin,0,-.009,.04,.04,.024,.063);
  for(let i=0;i<4;i++) {
    const x = (i-1.5)*.018;
    line(g,M.skin,.0088,[x,-.012,.074],[x*1.07,-.019,.106],[x*1.17,-.025,[.135,.153,.157,.147][i]]);
  }
  oval(g,M.skin,-s*.04,-.015,.057,.013,.014,.043).rotation.y=-s*.43;
  return g;
}

export function trainer(M,faceTex) {
  const root = new THREE.Group();
  const torso = group(root), head = headModel(root,M,faceTex);
  const neck = loft(root,M.skin,[[-.04,.068],[.034,.056],[.096,.049],[.15,.064]]);
  loft(torso,M.bottom,[[-.1,.02,.045,-.02],[-.076,.126,.095,-.02],[-.022,.18,.131,-.016],[.039,.184,.132,-.02],[.104,.157,.104,-.008],[.164,.139,.09]]);
  loft(torso,M.top,[[.112,.147,.103,-.009],[.151,.141,.1,-.006],[.205,.132,.092],[.269,.145,.098],[.332,.164,.12,.012],
    [.378,.179,.129,.012],[.42,.18,.114,-.002],[.477,.204,.094,-.009],[.508,.157,.077,-.011],[.533,.075,.061],[.535,.035,.038]]);
  loft(torso,M.band,[[.089,.167,.117,-.012],[.111,.16,.11,-.009],[.139,.15,.104,-.006]]);
  loft(torso,M.trim,[[.136,.152,.106,-.006],[.145,.15,.105,-.006]]);
  loft(torso,M.edge,[[.511,.144,.079,-.009],[.528,.092,.066,-.003],[.536,.067,.063]]);
  for (let s of [-1,1]) {
    line(torso,M.edge,.004,[s*.112,.148,.061],[s*.1,.236,.062],[s*.133,.344,.082],[s*.16,.416,.055],[s*.145,.487,.054]);
    line(torso,M.edge,.004,[s*.111,.148,-.071],[s*.102,.212,-.061],[s*.103,.36,-.084],[s*.141,.465,-.084]);
  }
  // 상의의 사선 자수
  for(let i=0;i<3;i++) line(torso,M.light,.003,[.059+i*.012,.386,.125-i*.004],[.069+i*.012,.399+i*.004,.115-i*.006]);
  const limbs = ['L','R'].map((side,i)=>{
    const s = i===0 ? 1 : -1;
    const upper = group(root), fore = group(root), thigh=group(root), calf=group(root);
    loft(upper,M.skin,[[.016,.048],[.094,.057],[.152,.054],[.197,.056],[.255,.043],[.292,.039],[.315,.026],[.329,.001]]);
    loft(upper,M.top,[[-.058,.002],[-.045,.041],[-.018,.067],[.026,.076],[.068,.072],[.115,.062]]);
    loft(upper,M.edge,[[.103,.066],[.117,.063],[.119,.056]]);
    loft(fore,M.skin,[[-.035,.001],[-.02,.031],[.009,.04],[.057,.047],[.098,.045],[.19,.031],[.246,.026],[.28,.025],[.287,.001]]);
    if (i===0) {
      loft(fore,M.bottom,[[.212,.033],[.24,.031]]);
      oval(fore,M.trim,0,.225,0,.034,.006,.033);
    }
    loft(thigh,M.bottom,[[-.088,.002],[-.056,.076],[.018,.101],[.098,.102],[.199,.09],[.303,.074],[.374,.058],[.434,.056],[.468,.044],[.49,.002]]);
    loft(calf,M.bottom,[[-.05,.001],[-.024,.047],[.016,.053],[.071,.058],[.14,.066],[.201,.059],[.316,.039],[.386,.032],[.432,.034],[.45,.001]]);
    loft(calf,M.band,[[.244,.054],[.268,.049],[.315,.041],[.349,.037]]);
    loft(calf,M.trim,[[.302,.045],[.311,.043]]);
    loft(calf,M.light,[[.36,.037],[.38,.037],[.435,.039]]);
    loft(calf,M.bottom,[[.374,.038],[.38,.038]]);
    return {side,upper,fore,thigh,calf,palm:hand(root,M,s),foot:shoe(root,M)};
  });
  const basis = new THREE.Matrix4();
  const orient=(o,at,x,y,z)=>{
    o.position.copy(at);
    o.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z));
  };
  const bone=(o,a,b)=>{
    o.position.copy(a);
    o.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());
  };
  function update(J) {
    orient(torso,J.P,J.S,J.T,J.F);
    bone(neck,J.neck,J.head);
    orient(head,J.head,J.S,J.headAxis,v().crossVectors(J.S,J.headAxis));
    for (const {side,upper,fore,thigh,calf,palm,foot} of limbs) {
      const elbow=J['elbow'+side], wrist=J['wrist'+side], knee=J['knee'+side], ankle=J['ankle'+side];
      bone(upper,J['sh'+side],elbow);
      bone(fore,elbow,wrist);
      bone(thigh,J['hip'+side],knee);
      bone(calf,knee,ankle);
      const front=J['toe'+side].clone().sub(ankle).normalize();
      const up=v().crossVectors(front,J.S).normalize();
      orient(foot,ankle,v().crossVectors(up,front),up,front);
      // 발끝 지지 시에는 신발 밑창의 두께를 고려해 접지점을 유지한다.
      foot.scale.z = 1 - .13 * THREE.MathUtils.smoothstep(-front.y,.35,.85);
      const fingers=J['hand'+side].clone().sub(wrist).normalize();
      const across=v().crossVectors(Math.abs(fingers.y)<.9 ? Y : J.S,fingers).normalize();
      if(across.lengthSq()<.5) across.set(1,0,0);
      orient(palm,wrist,across,v().crossVectors(fingers,across),fingers);
    }
  }
  return { group:root, update, materials:M };
}
