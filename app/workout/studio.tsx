// 추가 수업을 고르고 부위별 동작을 영상과 함께 미리 연습한다.
import { useRef, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, router } from 'expo-router';
import { Action, Demo, hasFilm, mint, s } from '../../components/CoachKit';
import { categories, classes, levels, library, StudioClass } from '../../data/studio';
import { BODY_PART_LABELS, BodyPart, Difficulty } from '../../data/exercises';
import { covers } from '../../services/studioCovers';
import { tr } from '../../services/i18n';
import { hasActivePlan } from '../../services/planActivation';
import { useStore } from '../../store/useStore';

function Choice({ label, active, select }: {label:string; active:boolean; select:()=>void}) {
  return <Pressable accessibilityRole="button" accessibilityState={{selected:active}} onPress={select}
    style={{paddingHorizontal:12,paddingVertical:12,borderRadius:14,backgroundColor:active ? mint : '#25322F'}}>
    <Text style={[s.small,{color:active?'#0B251E':'#EFF7F2',fontSize:14}]}>{label}</Text>
  </Pressable>;
}

export default function Studio() {
  const purchase = useStore(st => st.purchase);
  const scroller = useRef<ScrollView>(null);
  const [browse, setBrowse] = useState(false);
  const [lesson, setLesson] = useState<StudioClass>();
  const [group, setGroup] = useState('');
  const [level, setLevel] = useState<Difficulty>();
  const [query, setQuery] = useState('');
  const [rounds, setRounds] = useState(1);
  const [part, setPart] = useState<BodyPart | 'ai' | 'all'>('all');
  const [picked, pick] = useState('');
  const [playing, play] = useState(true);
  const wide = useWindowDimensions().width >= 760;
  if (Platform.OS === 'web' && !hasActivePlan(purchase)) return <Redirect href="/quiz" />;
  const category = categories.find(c => c.id === group);
  const term = query.trim().toLowerCase();
  const results = (category?.lessons ?? classes).filter(c => (!level || c.level === level) &&
    (!term || [c.title,c.props,...c.ids.map(id => library.find(e => e.id === id)!.name)]
      .some(text => text.toLowerCase().includes(term))));
  const moves = lesson ? lesson.ids.map(id => library.find(e => e.id === id)!)
    : library.filter(e => part === 'all' || (part === 'ai' ? hasFilm(e) : e.bodyPart === part));
  const current = moves.find(e => e.id === picked) ?? moves[0];
  const minutes = 2 + rounds * 4;
  const reset = () => { pick(''); play(true); scroller.current?.scrollTo({y:0,animated:false}); };
  return <SafeAreaView style={s.page}>
    <ScrollView ref={scroller} keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
      <View style={s.between}>
        <Text style={s.eyebrow}>ULTRABODY STUDIO</Text>
        <Action label={tr('홈으로','Home')} onPress={() => router.dismissTo('/(tabs)')} />
      </View>
      <View style={[s.row,{flexWrap:'wrap'}]}>
        <Choice label={(lesson ? '‹  ' : '')+tr('짧은 수업','Short classes')+'  '+classes.length} active={!browse}
          select={() => {setBrowse(false);setLesson(undefined);reset();}} />
        <Choice label={tr('동작 사전','Move library')+'  '+library.length} active={browse}
          select={() => {setBrowse(true);setLesson(undefined);reset();}} />
      </View>
      {!lesson && !browse ? <>
        <Text style={s.title}>{tr('오늘은 어떤 운동을 할까요?', 'What feels good today?')}</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder={tr('수업, 동작, 준비물 검색','Search classes, moves or gear')}
          placeholderTextColor="#A3B5B0" accessibilityLabel={tr('수업 검색','Search classes')}
          style={[s.copy,{backgroundColor:'#1B2424',borderRadius:16,padding:14,color:'white'}]} />
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>
          <Choice label={tr('전체','All')} active={!group} select={() => setGroup('')} />
          {categories.map(c => <Choice key={c.id} label={c.title} active={group===c.id} select={() => setGroup(c.id)} />)}
        </View>
        <View style={[s.row,{flexWrap:'wrap',gap:6}]}>
          <Text style={s.small}>{tr('난이도','Level')}</Text>
          {(Object.keys(levels) as Difficulty[]).map(k =>
            <Choice key={k} label={levels[k]} active={level===k} select={() => setLevel(level===k ? undefined : k)} />)}
        </View>
        <View style={s.between}>
          <Text style={s.eyebrow}>{category?.title ?? tr('전체 수업','All classes')}  /  {results.length}</Text>
          <Text style={s.small}>{tr('6 · 10 · 14분 선택','6 · 10 · 14 min')}</Text>
        </View>
        {!results.length && <View style={s.card}>
          <Text style={s.copy}>{tr('조건에 맞는 수업이 없어요.','No classes match these filters.')}</Text>
          <Action label={tr('검색 조건 지우기','Clear filters')} onPress={() => {setGroup('');setLevel(undefined);setQuery('');}} />
        </View>}
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>
          {results.map(c => <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={c.title}
            onPress={() => {setLesson(c);reset();}}
            style={({pressed}) => [s.card,{width:wide?'49%':'100%',padding:10,flexDirection:'row',
              alignItems:'center',opacity:pressed ? .7 : 1}]}>
            <Image source={covers[c.ids[0]]} style={{width:wide ? 144 : 112,height:wide ? 81 : 63,borderRadius:10}} />
            <View style={{flex:1,gap:4}}>
              <Text style={s.eyebrow}>{levels[c.level]}</Text>
              <Text style={[s.buttonText,{textAlign:'left'}]}>{c.title}</Text>
              <Text style={s.small}>{c.props}</Text>
            </View>
          </Pressable>)}
        </View>
      </> : <>
      {browse && <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{gap:8,paddingBottom:10}}>
        {(['all','ai',...new Set(library.map(e => e.bodyPart))] as (typeof part)[]).map(k =>
          <Choice key={k} active={k===part} select={() => {setPart(k);reset();}}
            label={k==='all'?tr('전체','All'):k==='ai'?tr('AI 시연','AI demos'):BODY_PART_LABELS[k]} />)}
      </ScrollView>}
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
          {!lesson ? <Text style={s.eyebrow}>{tr('동작 선택','CHOOSE A MOVE')}  /  {moves.length}</Text> : <>
            <Text style={s.eyebrow}>{levels[lesson.level]}  /  {tr('코치 음성 선택 가능', 'Two coaching styles')}</Text>
            <Text style={s.heading}>{lesson.title}</Text>
            <Text style={s.copy}>{tr('준비 1분 · 4동작 · 마무리 1분','1 min warm-up · 4 moves · 1 min cool-down')}</Text>
            <Text style={s.small}>{tr('준비물  ·  ','Equipment  ·  ')}{lesson.props}</Text>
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
      </>}
    </ScrollView>
  </SafeAreaView>;
}
