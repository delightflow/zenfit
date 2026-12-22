// 구매자의 오늘 운동, 주차별 일정과 실제 운동 기록을 보여준다.
import { useState, useCallback } from 'react';
import { Text, View, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { useStore, UserProfile } from '../store/useStore';
import { buildSession, courseState, resolveProfile, mission, effortText } from '../data/coach';
import { tr } from '../services/i18n';
import { Action, Demo, s, mint, clock, hasFilm } from './CoachKit';
import { classes, library } from '../data/studio';

const weekdays = tr(['일','월','화','수','목','금','토'], ['Su','Mo','Tu','We','Th','Fr','Sa']);
const shortDate = (d: Date) => (d.getMonth() + 1) + '/' + d.getDate();

export default function CoachHome({ profile, report = false }: { profile: UserProfile; report?: boolean }) {
  const logs = useStore(st => st.workoutLogs);
  const answers = useStore(st => st.quizAnswers);
  const streak = useStore(st => st.streak);
  const wide = useWindowDimensions().width >= 780;
  const [now, setNow] = useState(new Date());
  useFocusEffect(useCallback(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []));
  const c = courseState(profile, logs, now);
  const [chosen, choose] = useState<number>();
  const week = chosen ?? c.week;
  const summary = c.weeks[week - 1];
  const scheduled = summary.days.filter(day => day.planned);
  const [picked, pick] = useState(0);
  const day = scheduled[picked] ?? scheduled[0];
  const p = resolveProfile(profile, answers);
  const scheduledPlan = buildSession(p, week, (week-1) * scheduled.length + picked, c.last?.adjustment);
  const session = buildSession(p, c.week, c.index, c.last?.adjustment);
  const [preview, select] = useState<string>();
  const featured = session.moves.find(m => m.id === preview) ?? session.moves.find(hasFilm) ?? session.moves[0];
  const today = c.today?.done ? tr('오늘 운동 완료', 'Done today') :
    c.today?.planned ? tr('오늘의 운동', 'Today’s workout') : tr('오늘은 휴식일', 'Rest day');
  const days = profile.workoutDays.length;
  const next = c.next ? shortDate(c.next.date) + ' ' + weekdays[c.next.date.getDay()] : null;
  const workText = tr(session.work + '초 운동 · ' + (60-session.work) + '초 휴식', session.work + 's work · ' + (60-session.work) + 's rest');
  return <SafeAreaView edges={['top']} style={s.page}>
    <ScrollView contentContainerStyle={s.body}>
      <View style={s.between}>
        <Text style={s.eyebrow}>ULTRABODY  /  {tr(c.week + '주차', 'WEEK ' + c.week)}   ·   {Math.min(c.dayInCourse,c.length*7)} / {c.length*7}</Text>
        <Text style={s.small}>{tr(streak + '일 연속',streak + '-day streak')}</Text>
      </View>
      <Text style={s.title}>{report ? tr('나의 주간 리포트','My weekly report') : today}</Text>
      {!report && <>
        <View style={[s.card, wide && {flexDirection:'row', alignItems:'center', gap:24}]}>
          <View style={[s.stack, wide && {flex:1.25}]}>
            <Demo key={featured.id} exercise={featured} />
            <View style={s.between}>
              <Text style={s.small}>{featured.name}</Text>
              <Text style={s.small}>{tr('동작 미리보기', 'Move preview')}</Text>
            </View>
          </View>
          <View style={[s.stack, wide && {flex:1}]}>
            <Text style={s.eyebrow}>{tr(session.minutes + '분  /  ' + session.moves.length + '종  /  ' + session.rounds + '바퀴',
              session.minutes + ' MIN  /  ' + session.moves.length + ' MOVES  /  ' + session.rounds + ' ROUNDS')}</Text>
            <Text style={s.title}>{session.title}</Text>
            <Text style={s.copy}>{mission(c.week,c.length)}{'\n'}{workText}</Text>
            {c.last && <Text style={s.small}>{tr('지난 운동', 'Last session')} · {effortText[c.last.effort]} · {tr('기본 대비 ', 'vs. base ')}{session.adjustment > 0 ? '+' : ''}{session.adjustment}{tr('초','s')}</Text>}
            <Text style={s.small}>{tr('준비물', 'Get ready')} · {session.props}</Text>
            {(c.today?.done || !c.today?.planned) && next && <Text style={s.eyebrow}>{tr('다음 운동  ', 'NEXT  ')}{next}</Text>}
            <Action primary label={c.today?.done ? tr('다음 운동 미리보기', 'Preview next session') : c.today?.planned ? tr('▶   운동 시작하기', '▶   Start session') : tr('오늘 미리 운동하기','Train today')}
              onPress={() => router.push('/workout/coach')} />
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push('/workout/studio')}
          style={[s.card,s.between,{backgroundColor:'#15332C'}]}>
          <View style={{flex:1,gap:4}}>
            <Text style={s.eyebrow}>ULTRABODY STUDIO</Text>
            <Text style={s.heading}>{tr('짧은 수업과 동작 사전','Short classes & move library')}</Text>
            <Text style={s.small}>{tr('6분부터 · 수업 '+classes.length+'개 · 동작 '+library.length+'개',
              'From 6 min · '+classes.length+' classes · '+library.length+' moves')}</Text>
          </View>
          <Text style={[s.title,{color:mint}]}>›</Text>
        </Pressable>
        <View style={s.card}>
          <View style={s.between}>
            <Text style={s.heading}>{tr('운동 순서', 'Session outline')}</Text>
            <Text style={s.small}>{clock(session.minutes*60)}</Text>
          </View>
          <Text style={s.copy}>{session.goal} · {tr('준비 ', 'Warm up ')}{session.warm}{tr('분 → 본운동 ', ' min → Circuit ')}{session.rounds * session.moves.length}{tr('분 → 마무리 ', ' min → Cool down ')}{session.cool}{tr('분', ' min')}</Text>
          <View style={[s.row,{flexWrap:'wrap'}]}>
            {session.moves.map((m,i) => <Pressable key={m.id} onPress={() => select(m.id)}
              style={{paddingHorizontal:12,paddingVertical:10,borderRadius:12,backgroundColor:m === featured ? '#22473C' : '#253130'}}>
              <Text style={[s.small,m === featured && {color:mint}]}>{i+1}  {m.name}</Text>
            </Pressable>)}
          </View>
          <Text style={s.copy}>{featured.tips[0]}</Text>
          {session.moves.some(m => m.id === 'incline_pushup') && <Text style={s.small}>{tr('푸시업 수준에 맞춰 손을 높이 짚는 동작을 넣었어요.', 'Your push-up level sets the starting variation to incline.')}</Text>}
        </View>
      </>}
      <View style={s.card}>
        <View style={s.between}>
          <Text style={s.heading}>{tr(week + '주차 일정','Week ' + week)}</Text>
          <Text style={s.eyebrow}>{tr(summary.count + '일 완료 · 목표 ' + days + '일', summary.count + ' days done · Goal ' + days)}</Text>
        </View>
        <View style={s.between}>{c.weeks.map((_,i) =>
          <Pressable key={i} accessibilityLabel={tr((i+1)+'주차','Week '+(i+1))} onPress={() => { choose(i+1); pick(0); }}
            style={{flex:1,paddingVertical:11,alignItems:'center',borderRadius:10,backgroundColor:week === i+1 ? mint : '#253130'}}>
            <Text style={[s.small,week === i+1 && {color:'#08261C'}]}>{i+1}</Text>
          </Pressable>)}</View>
        <Text style={s.copy}>{mission(week,c.length)}</Text>
        <View style={s.between}>{summary.days.map(d =>
          <View key={d.key} style={{flex:1,alignItems:'center',gap:6}}>
            <Text style={s.small}>{weekdays[d.date.getDay()]}</Text>
            <Text style={[s.small,c.today?.key === d.key && {color:mint}]}>{shortDate(d.date)}</Text>
            <Text style={[s.heading, {color:d.done ? mint : d.planned ? '#F4CCA1' : '#748683'}]}>{d.done ? '✓' : d.planned ? '●' : '–'}</Text>
          </View>)}</View>
        <Text style={s.small}>{tr('✓ 완료     ● 운동일     – 휴식일', '✓ Done     ● Training     – Rest')}</Text>
        {!report && day && <>
          <View style={s.divider}/>
          <Text style={s.eyebrow}>{tr('예정 루틴 미리보기','PLANNED SESSIONS')}</Text>
          <View style={[s.row,{flexWrap:'wrap'}]}>
            {scheduled.map((d,i) => <Pressable key={d.key} onPress={() => pick(i)}
              style={{paddingHorizontal:12,paddingVertical:10,borderRadius:12,backgroundColor:day === d ? '#22473C' : '#253130'}}>
              <Text style={[s.small,day === d && {color:mint}]}>{shortDate(d.date)}</Text>
            </Pressable>)}
          </View>
          <Text style={s.heading}>{scheduledPlan.title}</Text>
          <Text style={s.copy}>{scheduledPlan.moves.map(m => m.name).join(' · ')}</Text>
          <Text style={s.small}>{tr('예정표는 주간 목표 기준이에요. 홈에서는 실제 완료 순서와 강도 평가에 맞춰 이어집니다.', 'This outline assumes your weekly target. Your next workout follows actual completions and feedback.')}</Text>
        </>}
        {!report && <Pressable onPress={() => router.push('/(tabs)/analysis')}><Text style={s.link}>{tr('주간 리포트 보기  →','View weekly report  →')}</Text></Pressable>}
      </View>
      {report && <>
        <View style={s.card}>
          <Text style={s.heading}>{tr('기록한 시간 · 분:초', 'Logged time · min:sec')}</Text>
          {c.weeks.map((w,i) => i >= c.week ? null : <View key={i} style={s.row}>
            <Text style={s.small}>{tr((i+1)+'주차','W'+(i+1))}</Text>
            <View style={[s.line,{flex:1}]}><View style={[s.fill,{width:`${100*w.seconds/Math.max(1,...c.weeks.map(x=>x.seconds))}%`, backgroundColor:week === i+1 ? mint : '#609788'}]}/></View>
            <Text style={s.small}>{clock(w.seconds)}</Text>
          </View>)}
          {week > 1 && week <= c.week && summary.entries.length > 0 && [...new Set([1,week-1])].filter(n => c.weeks[n-1].entries.length > 0).map(n => {
            const delta = summary.seconds - c.weeks[n-1].seconds;
            const base = c.weeks[n-1];
            const intervals = summary.intervals - base.intervals;
            return <View key={n} style={{gap:5}}>
              <Text style={s.copy}>{tr(n+'주차 대비 ','vs week '+n+'  ')}{delta < 0 ? '−' : '+'}{clock(Math.abs(delta))} · {tr('완료 구간 ','Intervals ')}{intervals > 0 ? '+' : ''}{intervals}</Text>
              {base.effort && summary.effort && <Text style={s.small}>{tr('마지막 체감 강도  ','Last effort  ')}{effortText[base.effort]} → {effortText[summary.effort]}</Text>}
            </View>;
          })}
        </View>
        <View style={s.card}>
          <Text style={s.heading}>{tr('운동 일지','Session log')}</Text>
          {!summary.entries.length && <Text style={s.copy}>{tr('아직 기록이 없어요. 첫 운동을 마치면 시간과 체감 강도가 표시돼요.', 'Finish a workout to see time and effort here.')}</Text>}
          {summary.entries.slice().reverse().map((l,i) => <View key={i} style={{gap:4}}>
            <Text style={s.small}>{l.date}  ·  {clock(l.coach?.seconds ?? l.duration*60)}  ·  {l.completed ? tr('완료','Done') : tr('일부 진행','Partial')}</Text>
            <Text style={s.copy}>{l.coach ? l.coach.title + '  ·  ' + effortText[l.coach.effort] + '  ·  ' + l.coach.intervals + '/' + l.coach.planned : tr('자유 운동','Custom workout')}</Text>
          </View>)}
        </View>
      </>}
      {!report && <Pressable onPress={() => router.push('/workout')}><Text style={s.link}>{tr('직접 운동을 구성하려면 자유 운동 열기  →', 'Build your own workout  →')}</Text></Pressable>}
    </ScrollView>
  </SafeAreaView>;
}
