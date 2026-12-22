// 구간별 전신 시연과 음성 코칭을 재생하고 실제 수행 시간 및 체감 강도를 기록한다.
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { classes } from '../../data/studio';
import { useIsFocused } from '@react-navigation/native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { createCoachVoice, cueKeys, paceKey } from '../../services/coachVoice';
import { tr } from '../../services/i18n';
import { useStore, UserProfile } from '../../store/useStore';
import { adjust, nextAdjustment, buildSession, courseState, dateKey, effortText, Effort, resolveProfile } from '../../data/coach';
import { Action, Demo, s, clock, mint } from '../../components/CoachKit';
import { hasActivePlan } from '../../services/planActivation';

const labels = { warm: tr('준비운동', 'Warm-up'), work: tr('본운동', 'Circuit'),
  rest: tr('휴식', 'Rest'), cool: tr('마무리', 'Cool down') };
const home = () => router.dismissTo('/(tabs)');

export default function CoachScreen() {
  const profile = useStore(st => st.profile);
  const purchase = useStore(st => st.purchase);
  if (Platform.OS === 'web' && !hasActivePlan(purchase)) return <Redirect href="/quiz" />;
  if (!profile?.courseStartedAt) return <Redirect href="/(tabs)" />;
  return <Player profile={profile} />;
}

function Player({ profile }: { profile: UserProfile }) {
  const focused = useIsFocused();
  const params = useLocalSearchParams<{lesson?:string; rounds?:string}>();
  const lesson = classes.find(item => item.id === params.lesson);
  const extra = lesson && {lesson, rounds:params.rounds === '3' ? 3 : params.rounds === '2' ? 2 : 1};
  const wide = useWindowDimensions().width >= 810;
  const [initial] = useState(() => {
    const st = useStore.getState();
    return { p: resolveProfile(profile, st.quizAnswers), c: courseState(profile, st.workoutLogs) };
  });
  const { p, c } = initial;
  const [plan, setPlan] = useState(() => buildSession(p, c.week, c.index, extra ? 0 : c.last?.adjustment, extra));
  const [brief, setBrief] = useState(!!extra);
  const [pos, setPos] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, play] = useState(false);
  const [voice] = useState(createCoachVoice);
  const [sound, setSound] = useState(true);
  const [voiceError, setVoiceError] = useState(false);
  const announced = useRef(-1);
  const [feedback, setFeedback] = useState(false);
  const [detail, expand] = useState(false);
  const [saved, setSaved] = useState<string>();
  const recorded = useRef(false);
  const measured = useRef({ seconds:0, intervals:0, work:0 });
  const stage = plan.stages[pos];
  const rest = stage.phase === 'rest';
  const next = plan.stages[pos+1];
  const exercise = rest ? next.exercise : stage.exercise;
  const remaining = stage.seconds - elapsed;
  const progress = plan.stages.slice(0,pos).reduce((n,x) => n+x.seconds,0) + elapsed;
  const total = plan.minutes*60;
  const planned = plan.moves.length * plan.rounds;
  const done = measured.current.intervals === planned;
  const cue = rest ? tr('다음 동작은 ', 'Up next, ') + exercise.name
    : stage.phase === 'cool' ? tr('천천히 움직이며 길게 숨을 내쉬세요.', 'Slow the movement and take a long breath out.')
    : stage.phase === 'warm' ? tr('작은 범위로 부드럽게 시작하세요.', 'Start gently with a small range of motion.')
    : exercise.tips[(stage.round - 1) % exercise.tips.length];

  function advance() {
    expand(false);
    if (!next) { play(false); setFeedback(true); return; }
    setElapsed(0);
    setPos(pos+1);
  }

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') play(false); });
    return () => sub.remove();
  }, []);
  useEffect(() => { if (!focused) play(false); }, [focused]);

  useEffect(() => {
    if (!playing || !focused || feedback) return;
    let at = Date.now();
    const timer = setInterval(() => {
      const delta = Math.floor((Date.now() - at)/1000);
      if (delta < 1) return;
      if (delta > 3) { play(false); return; }
      at += delta*1000;
      setElapsed(old => Math.min(stage.seconds, old+delta));
    }, 200);
    return () => clearInterval(timer);
  }, [playing, focused, feedback, pos, stage.seconds]);

  const counted = useRef(0);
  useEffect(() => {
    if (!elapsed) { counted.current = 0; return; }
    const delta = elapsed - counted.current;
    if (delta <= 0) return;
    counted.current = elapsed;
    measured.current.seconds += delta;
    if (stage.phase === 'work') measured.current.work += delta;
    if (elapsed === stage.seconds) {
      if (stage.phase === 'work') measured.current.intervals++;
      advance();
    }
  }, [elapsed, pos]);

  useEffect(() => {
    if (!sound || !focused || saved) return;
    const failed = () => { setVoiceError(true); setSound(false); };
    if (feedback && done && !next) {
      voice.play([brief ? 'pace_finish' : 'finish'], tr('오늘 운동은 여기까지예요. 수고하셨어요!', 'That’s it for today. Nicely done!'), failed);
    } else if (playing && !feedback && announced.current !== pos) {
      announced.current = pos;
      const duration = remaining + tr('초', ' seconds');
      const text = rest ? labels.rest + ' ' + duration + '. ' + cue
        : labels[stage.phase] + '. ' + exercise.name + ', ' + duration + '. ' + cue;
      const keys = brief ? [paceKey(plan.stages,pos)] : cueKeys(stage, next);
      const instruction = rest ? cue : exercise.name + '. ' + cue;
      // 도중에 소리를 켠 경우 이미 지나간 시간은 다시 안내하지 않는다.
      if (elapsed > 0 && keys.length > 1) voice.play(keys.slice(1), instruction, failed);
      else voice.play(keys, text, failed, instruction);
    }
    return voice.stop;
  }, [pos, playing, focused, sound, feedback, saved, voice, brief]);

  function changeIntensity(delta: number) {
    const changed = buildSession(p, c.week, c.index, adjust(plan.adjustment, delta), extra);
    const first = pos + (rest ? 1 : stage.phase === 'work' && elapsed >= changed.work ? 2 : 0);
    setPlan({...changed, stages: [...plan.stages.slice(0,first), ...changed.stages.slice(first)]});
  }

  function finish(effort: Effort) {
    if (recorded.current) return;
    recorded.current = true;
    const { seconds, intervals } = measured.current;
    const adjustment = nextAdjustment(plan.adjustment, effort);
    const st = useStore.getState();
    st.addWorkoutLog({ date:dateKey(new Date()), duration:Math.round(seconds/60), calories:0,
      exercises:Math.min(intervals,plan.moves.length), completed:done,
      coach:{course:profile.courseStartedAt!, seconds, intervals, planned, effort, adjustment, title:plan.title, extra:!!extra} });
    if (done) st.completeToday();
    if (extra) {
      setSaved(plan.title + '  ·  ' + clock(seconds));
      return;
    }
    const after = courseState(p,useStore.getState().workoutLogs);
    const week = after.next ? after.weeks.findIndex(w => w.days.includes(after.next!)) + 1 : after.week;
    const follow = buildSession(p,week,after.index,adjustment);
    setSaved(after.next ? after.next.key + '  ·  ' + follow.title + '\n' +
      tr(follow.work+'초 운동 · '+(60-follow.work)+'초 휴식', follow.work+'s work · '+(60-follow.work)+'s rest')
      : tr('예정된 운동을 모두 확인했어요. 리포트에서 이번 코스를 돌아보세요.', 'No more scheduled days. Review your course in your report.'));
  }

  const active = playing && focused;
  const effortDelta = (effort: Effort) => {
    const change = nextAdjustment(plan.adjustment, effort) - plan.adjustment;
    return (change > 0 ? '+' : change < 0 ? '−' : '±') + Math.abs(change) + tr('초','s');
  };
  useEffect(() => {
    if (!active) return;
    const lock = activateKeepAwakeAsync('coach').then(() => true, () => false);
    return () => { lock.then(ok => ok ? deactivateKeepAwake('coach') : undefined).catch(() => {}); };
  }, [active]);
  const hasWork = measured.current.work > 0;
  const canTune = stage.phase !== 'cool' && plan.stages.slice(pos + (rest ? 1 : 0)).some(x => x.phase === 'work');
  return <SafeAreaView style={s.page}>
    <ScrollView contentContainerStyle={s.body}>
      <View style={s.between}>
        <Text style={[s.eyebrow,{flex:1}]}>{lesson?.title ?? 'ULTRABODY   /   ' + tr(c.week+'주차','WEEK '+c.week)}</Text>
        {!saved && <Action label={sound ? tr('음성 켜짐','Voice on') : tr('음성 꺼짐','Voice off')} onPress={() => {
          if (!sound && remaining >= 8) announced.current = -1;
          setVoiceError(false);
          setSound(!sound);
        }} />}
      </View>
      {voiceError && <Text style={s.small}>{tr('음성 안내를 재생할 수 없어요. 음성 버튼을 눌러 다시 시도하세요.', 'Could not play audio. Tap the voice button to retry.')}</Text>}
      {feedback ? <View style={s.card}>
        <Text style={s.title}>{saved ? tr('기록을 저장했어요','Session saved') : done ? tr('오늘 운동 완료!','Session complete!') : tr('여기까지 할까요?', 'Finish here?')}</Text>
        <Text style={s.copy}>{tr('진행 시간 ','Time ')}{clock(measured.current.seconds)}  ·  {tr('완료한 운동 구간 ','Work intervals ')}{measured.current.intervals}/{planned}</Text>
        {saved ? <>
          <Text style={s.eyebrow}>{extra ? tr('추가 수업','EXTRA CLASS') : tr('다음 운동','NEXT SESSION')}</Text>
          <Text style={s.heading}>{saved}</Text>
          <Action primary label={tr('주간 리포트 보기','See weekly report')} onPress={() => router.replace('/(tabs)/analysis')} />
          <Action label={tr('홈으로','Home')} onPress={home} />
        </> : <>
          {hasWork && <>
            <Text style={s.heading}>{tr('오늘 강도는 어땠나요?', 'How did that feel?')}</Text>
            <Text style={s.copy}>{extra ? tr('선택하면 정규 코스의 강도를 바꾸지 않고 기록을 저장해요.', 'Save this class without changing your course intensity.') : tr('선택하면 기록을 저장하고 다음 운동과 휴식 시간을 조절해요.','Choose to save and adjust the work and rest intervals for next time.')}</Text>
            {(['easy','right','hard'] as const).map((e,i) => <Action key={e} primary={i===1}
              label={effortText[e] + (extra ? '' : '   ·   ' + effortDelta(e))} onPress={() => finish(e)} />)}
          </>}
          {!hasWork && <Text style={s.copy}>{tr('본운동을 시작한 뒤부터 기록을 남길 수 있어요.', 'Start a work interval to log this session.')}</Text>}
          {next && <Action label={tr('계속하기','Continue')} onPress={() => {setFeedback(false);play(true);}} />}
          <Action label={tr('저장하지 않고 나가기','Exit without saving')} onPress={home}/>
        </>}
      </View> : <>
        <View style={s.between}>
          <Text style={s.eyebrow}>{labels[stage.phase]} {stage.round ? '  ·  ' + stage.round + ' / ' + plan.rounds : ''}</Text>
          <Text style={s.small}>{clock(total-progress)} {tr('남음','left')}</Text>
        </View>
        <View style={s.line}><View style={[s.fill,{width:`${progress/total*100}%`}]}/></View>
        <View style={[s.stack,wide && {flexDirection:'row',alignItems:'center',gap:24}]}>
          <View style={wide && {flex:1.35}}><Demo key={exercise.id} exercise={exercise} playing={active || (!pos && !elapsed)} /></View>
          <View style={[s.stack, wide && {flex:1}]}>
            <View style={s.between}>
              <Text style={[s.title,{flex:1}]}>{rest ? labels.rest : exercise.name}</Text>
              <Text style={{color:rest ? '#F7C49C' : mint,fontWeight:'800',fontSize:46,fontVariant:['tabular-nums']}}>{clock(remaining)}</Text>
            </View>
            <Text style={s.copy}>{cue}</Text>
            <View style={s.row}>
              <View style={{flex:1}}><Action primary label={active ? tr('일시정지','Pause') : pos || elapsed ? tr('계속하기','Resume') : tr('▶   시작','▶   Start')} onPress={() => {expand(false);play(!active);}} /></View>
              <Action label={tr('건너뛰기','Skip')} onPress={advance}/>
            </View>
            {canTune && <View style={s.between}>
              <Action label={tr('− 강도','− Effort')} disabled={plan.adjustment<=-10 || plan.work<=10} onPress={() => changeIntensity(-5)}/>
              <Text style={s.small}>{tr('운동 ','Work ')}{plan.work}s · {tr('휴식 ','Rest ')}{60-plan.work}s</Text>
              <Action label={tr('＋ 강도','＋ Effort')} disabled={plan.adjustment>=10 || plan.work>=50} onPress={() => changeIntensity(5)}/>
            </View>}
          </View>
        </View>
        {!active && <Action label={brief ? tr('라이언  ⇄  소희의 자세 설명 듣기','Aiden  ⇄  Switch to form cues with Ryan')
          : tr('소희  ⇄  라이언의 짧은 신호 듣기','Ryan  ⇄  Switch to pace cues with Aiden')}
          onPress={() => {
            if (remaining >= 8) announced.current = -1;
            setBrief(!brief); setSound(true); setVoiceError(false);
          }} />}
        <View style={s.card}>
          {!rest && next && <Text style={s.small}>{tr('다음  /  ','NEXT  /  ')}{next.phase === 'rest' ? labels.rest+'  '+next.seconds+'s  ·  '+plan.stages[pos+2].exercise.name : next.exercise.name}</Text>}
          <Text style={s.copy}>{exercise.warnings[0]}</Text>
          <Action label={detail ? tr('자세 설명 닫기','Close instructions') : tr('단계별 자세 보기','View instructions')} onPress={() => { play(false); expand(!detail); }} />
          {detail && exercise.guide.map((step,i) => <Text style={s.copy} key={i}>{i+1}. {step}</Text>)}
        </View>
        <Action label={tr('운동 마치기','Finish session')} onPress={() => {play(false); setFeedback(true);}}/>
      </>}
    </ScrollView>
  </SafeAreaView>;
}
