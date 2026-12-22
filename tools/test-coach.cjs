// 코스 시간과 레벨별 동작, 한영 시연 자료 및 주간 집계를 독립적으로 검증한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
const original = Module._load;
const en = process.argv.includes('--en');
Module._load = function (name, ...rest) {
  if (['expo-av','expo-speech','react-native','expo-av/build/AV'].includes(name)) return {};
  if (name.endsWith('/i18n')) return { tr: (k, e) => en ? e : k, isEn: en };
  if (name.endsWith('/config')) return { TOSS_READY: false };
  return original.call(this, name, ...rest);
};
require.extensions['.ts'] = (m, path) => m._compile(ts.transpileModule(fs.readFileSync(path, 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, path);
require.extensions['.mp4'] = (m, path) => { assert.ok(fs.statSync(path).size > 1000); m.exports = path; };
require.extensions['.mp3'] = require.extensions['.mp4'];
require.extensions['.jpg'] = require.extensions['.mp4'];
const { coachClips } = require('../services/coachClips.generated');
const { cueKeys, paceKey } = require('../services/coachVoice');
const { paceClips } = require('../services/paceClips');
const { categories, classes, library } = require('../data/studio');
const { covers } = require('../services/studioCovers');
const script = require('./app-sounds/coach.json');
for (const locale of ['ko','en']) {
  assert.deepEqual(Object.keys(coachClips[locale]), Object.keys(script));
  for (const [key, file] of Object.entries(coachClips[locale])) {
    assert.equal(require('node:path').basename(file), key + '.mp3');
    assert.equal(require('node:path').basename(require('node:path').dirname(file)), locale);
  }
}
const { buildSession, courseState, resolveProfile, adjust, nextAdjustment } = require('../data/coach');
const { profileFromAnswers } = require('../data/funnel');
const { hasExerciseDemo } = require('../services/exerciseDemos');
const tested = new Set();
let cases = 0;
for (const weeks of [4, 8]) for (let w = 1; w <= weeks; w++)
for (const duration of [15, 20, 30, 45]) for (const goal of ['lose','gain','maintain'])
for (const pushups of ['0','1-5','6-15','16+']) for (const focus of [[],['arms'],['chest'],['legs'],['belly'],['back_shoulder'],['legs','arms']])
for (let i = 0; i < 3; i++) {
  const p = profileFromAnswers({ duration: String(duration), pushups, focus, goal, experience: 'regular' }, weeks);
  const session = buildSession(p, w, i, (i - 1) * 10);
  assert.equal(session.stages.reduce((sum, s) => sum + s.seconds, 0), duration * 60);
  assert.equal(new Set(session.moves).size, session.moves.length);
  if (focus[0] === 'arms') assert.equal(session.moves[0].id, 'towel_bicep_curl');
  if (focus[0] === 'chest') assert.equal(session.moves[0].bodyPart, 'chest');
  for (const [idx, stage] of session.stages.entries()) {
    const {exercise: e, seconds} = stage;
    for (const key of cueKeys(stage, session.stages[idx+1])) assert.ok(script[key], key);
    assert.ok(seconds >= 10);
    if (pushups === '0' || pushups === '1-5') assert.ok(!e.id.includes('pushup') || e.id === 'incline_pushup');
    if (tested.has(e.id)) continue;
    assert.ok(hasExerciseDemo(e.id), e.id);
    assert.ok(e.guide.length && e.tips.length, e.id);
    assert.equal(/[가-힣]/.test(e.name + e.guide.join('')), !en, e.id);
    tested.add(e.id);
  }
  cases++;
}
const p = resolveProfile({courseStartedAt: '2026-03-03T12:00:00', workoutDays: [1,3,5], planWeeks: 8, goal: 'gain'}, {duration: '15', pushups:'0'});
assert.equal(library.length,39);
assert.equal(new Set(library.map(e=>e.id)).size,library.length);
for (const e of library) {
  assert.ok(e.guide.length && e.tips.length && e.warnings.length, e.id);
  assert.equal(/[가-힣]/.test(e.name + e.guide.join('')), !en, e.id);
}
assert.ok(paceClips.pace_finish);
assert.equal(categories.length,12);
assert.equal(classes.length,100);
assert.equal(new Set(classes.map(c => c.id)).size,classes.length);
assert.equal(new Set(classes.map(c => c.title)).size,classes.length);
assert.equal(new Set(classes.map(c => [...c.ids].sort().join(','))).size,classes.length);
assert.deepEqual(new Set(classes.flatMap(c => c.ids)),new Set(library.map(e => e.id)));
assert.deepEqual(new Set(classes.map(c => c.level)),new Set(['beginner','intermediate','advanced']));
for (const lesson of classes) {
  assert.equal(new Set(lesson.ids).size,4,lesson.id);
  assert.equal(/[가-힣]/.test(lesson.title + lesson.props),!en,lesson.id);
  assert.ok(covers[lesson.ids[0]],lesson.id);
  assert.ok(lesson.props.includes(en?'Wall':'벽'));
  if (lesson.ids.some(id => ['towel_bicep_curl','prone_ytw'].includes(id)))
    assert.ok(lesson.props.includes(en?'Towel':'수건'),lesson.id);
}
for (const lesson of classes) for (const rounds of [1,2,3]) {
  const session = buildSession(p,1,0,0,{lesson,rounds});
  assert.equal(session.minutes,[6,10,14][rounds-1]);
  assert.equal(session.stages.reduce((sum,stage)=>sum+stage.seconds,0), session.minutes*60);
  assert.deepEqual(session.moves.map(e=>e.id),lesson.ids);
  let last = 0;
  for (const [i,stage] of session.stages.entries()) {
    assert.ok(library.includes(stage.exercise));
    for (const cue of cueKeys(stage,session.stages[i+1])) assert.ok(coachClips[en?'en':'ko'][cue],cue);
    const key = paceKey(session.stages,i);
    assert.ok(paceClips[key],key);
    if (key==='pace_last') last++;
  }
  assert.equal(last,1);
}
const logs = [true, true, false].map(completed => ({date:'2026-03-04', completed, duration: 5}));
const state = courseState(p, logs, new Date('2026-03-10T09:00:00'));
assert.equal(state.weeks.length, 8);
assert.equal(state.week, 2);
assert.equal(state.weeks[0].count, 1);
assert.equal(state.weeks[0].seconds, 900);
assert.equal(buildSession(p, 1, 0).minutes, 15);
assert.equal(adjust(10,5),10);
assert.equal(adjust(-10,-5),-10);
const partial = {date:'2026-03-10',completed:false,coach:{course:p.courseStartedAt,seconds:31,effort:'hard',intervals:1,adjustment:-5}};
const first = courseState(p,[partial],new Date('2026-03-10T10:00:00'));
const bonus = courseState(p,[partial,{...partial,completed:true,coach:{...partial.coach,extra:true,seconds:360,adjustment:0}}],new Date('2026-03-10T10:00:00'));
assert.equal(bonus.index,0);
assert.equal(bonus.weeks[1].seconds,391);
assert.equal(bonus.last.adjustment,-5);
assert.equal(first.index,0);
assert.equal(first.weeks[1].seconds,31);
assert.equal(first.weeks[1].count,0);
assert.equal(first.weeks[1].effort,'hard');
assert.equal(first.weeks[1].intervals,1);
assert.equal(nextAdjustment(0,'hard'),-5);
assert.equal(nextAdjustment(-5,'right'),-5);
assert.equal(nextAdjustment(5,'easy'),10);
assert.equal(buildSession(p,1,0,first.last.adjustment).work,15);
const finished = courseState(p,[partial,{...partial,completed:true}],new Date('2026-03-10T10:00:00'));
assert.equal(finished.index,1);
assert.equal(finished.weeks[1].count,1);
assert.equal(finished.next.key,'2026-03-11');
console.log(en ? 'EN' : 'KO', cases, 'plans,', classes.length, 'studio classes,', library.length, 'demos OK');
