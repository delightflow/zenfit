// 추가 수업을 고르고 부위별 동작을 영상과 함께 미리 연습한다.
import { useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router } from 'expo-router';
import { Action, Demo, hasFilm, mint, s } from '../../components/CoachKit';
import { classes, library } from '../../data/studio';
import { BODY_PART_LABELS, BodyPart } from '../../data/exercises';
import { tr } from '../../services/i18n';
import { hasActivePlan } from '../../services/planActivation';
import { useStore } from '../../store/useStore';

function Choice({ label, active, select }: {label:string; active:boolean; select:()=>void}) {
  return <Pressable accessibilityRole="button" accessibilityState={{selected:active}} onPress={select}
    style={{paddingHorizontal:14,paddingVertical:12,borderRadius:14,backgroundColor:active ? mint : '#25322F'}}>
    <Text style={[s.small,{color:active?'#0B251E':'#EFF7F2',fontSize:14}]}>{label}</Text>
  </Pressable>;
}

export default function Studio() {
  const purchase = useStore(st => st.purchase);
  const scroller = useRef<ScrollView>(null);
  const [browse, setBrowse] = useState(false);
  const [lesson, setLesson] = useState(classes[0]);
  const [rounds, setRounds] = useState(1);
  const [part, setPart] = useState<BodyPart | 'ai' | 'all'>('all');
  const [picked, pick] = useState('');
  const [playing, play] = useState(true);
  const wide = useWindowDimensions().width >= 760;
  if (Platform.OS === 'web' && !hasActivePlan(purchase)) return <Redirect href="/quiz" />;
  const moves = browse ? library.filter(e => part === 'all' || (part === 'ai' ? hasFilm(e) : e.bodyPart === part))
    : lesson.ids.map(id => library.find(e => e.id === id)!);
  const current = moves.find(e => e.id === picked) ?? moves[0];
  const minutes = 2 + rounds * lesson.ids.length;
  const reset = () => { pick(''); play(true); };
  return <SafeAreaView style={s.page}>
    <ScrollView ref={scroller} contentContainerStyle={s.body}>
      <View style={s.between}>
        <Text style={s.eyebrow}>ULTRABODY STUDIO</Text>
        <Action label={tr('홈으로','Home')} onPress={() => router.dismissTo('/(tabs)')} />
      </View>
      <View style={s.row}>
        <Choice label={tr('짧은 수업','Short classes')} active={!browse} select={() => {setBrowse(false);reset();}} />
        <Choice label={tr('동작 사전','Move library')+'  '+library.length} active={browse} select={() => {setBrowse(true);reset();}} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{gap:8,paddingBottom:10}}>
        {browse ? (['all','ai',...new Set(library.map(e => e.bodyPart))] as (typeof part)[]).map(k =>
          <Choice key={k} active={k===part} select={() => {setPart(k);reset();}}
            label={k==='all'?tr('전체','All'):k==='ai'?tr('AI 시연','AI demos'):BODY_PART_LABELS[k]} />)
          : classes.map(c => <Choice key={c.id} label={c.title} active={lesson===c} select={() => {setLesson(c);reset();}} />)}
      </ScrollView>
      <View style={[s.stack,wide && {flexDirection:'row',alignItems:'flex-start',gap:24}]}>
        <View style={[s.stack,wide && {flex:1.3}]}>
          <Demo key={current.id} exercise={current} playing={playing} />
          <View style={s.between}>
            <Text style={[s.heading,{flex:1}]}>{current.name}</Text>
            <Action label={playing?tr('멈춤','Pause'):tr('재생','Play')} onPress={() => play(!playing)} />
          </View>
          <Text style={s.copy}>{current.guide[0]}</Text>
          {browse && <>
            {current.guide.slice(1).map((step,i) => <Text key={i} style={s.copy}>{step}</Text>)}
            <Text style={[s.small,{color:'#FFCB9A'}]}>{current.warnings[0]}</Text>
          </>}
        </View>
        <View style={[s.card,wide && {flex:1}]}>
          {browse ? <Text style={s.eyebrow}>{tr('동작 선택','CHOOSE A MOVE')}  /  {moves.length}</Text> : <>
            <Text style={s.eyebrow}>{tr('라이언  /  짧은 음성 신호', 'AIDEN  /  PACE COACH')}</Text>
            <Text style={s.heading}>{lesson.title}</Text>
            <Text style={s.copy}>{tr('준비 1분 · 4동작 · 마무리 1분','1 min warm-up · 4 moves · 1 min cool-down')}</Text>
            <Text style={s.small}>{tr('준비물  ·  벽 · ','Equipment  ·  Wall · ')}{lesson.props}</Text>
            <View style={s.row}>{[1,2,3].map(n =>
              <Choice key={n} label={2+lesson.ids.length*n+tr('분',' min')} active={rounds===n} select={() => setRounds(n)} />)}</View>
            <Action primary label={tr(minutes+'분 수업 시작','Start '+minutes+' min class')} onPress={() =>
              router.push({pathname:'/workout/coach',params:{lesson:lesson.id,rounds:String(rounds)}})} />
            <Text style={s.small}>{tr('추가 수업 시간은 리포트에 반영하고 정규 코스 순서는 유지해요.',
              'Extra minutes count toward your report without advancing your course.')}</Text>
          </>}
          <View style={[s.row,{flexWrap:'wrap'}]}>{moves.map((e,i) =>
            <Choice key={e.id} label={(browse?'':(i+1)+'  ')+e.name} active={current===e} select={() => {
              pick(e.id); play(true); scroller.current?.scrollTo({y:0,animated:true});
            }} />)}</View>
        </View>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
