// assets/demos/*.mp4 → services/exerciseDemos.generated.ts (앱이 require 로 묶어 넣을 목록)
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const dir = path.join(ROOT, 'assets', 'demos');
const ids = fs.readdirSync(dir).filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)).sort();
const exSrc = fs.readFileSync(path.join(ROOT, 'data', 'exercises.ts'), 'utf8');
const unknown = ids.filter((id) => !exSrc.includes(`id: '${id}'`));
if (unknown.length) { console.error('운동 데이터에 없는 ID:', unknown.join(', ')); process.exit(1); }
const body = ids.map((id) => `  ${id}: require('../assets/demos/${id}.mp4'),`).join('\n');
fs.writeFileSync(path.join(ROOT, 'services', 'exerciseDemos.generated.ts'),
  `// 자동 생성 파일 (tools/exercise-demos/gen-map.js). 직접 고치지 말 것.\n/* eslint-disable */\nexport const EXERCISE_DEMOS: Record<string, number> = {\n${body}\n};\n`);
console.log(`${ids.length}개 시연 영상 등록`);
