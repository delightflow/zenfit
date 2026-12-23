// 코칭 홈과 타이머에서 전신 시연과 공통 조작 요소를 표시한다.
import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { useIsFocused } from '@react-navigation/native';
import { getExerciseDemo } from '../services/exerciseDemos';
import { mediaSource } from '../services/mediaSource';
import { tr } from '../services/i18n';
import type { Exercise } from '../data/exercises';

const films: Record<string, number> = {
  pushup: require('../marketing/ads/src/real/pushup.mp4'),
  glute_bridge: require('../marketing/ads/src/real/glute_bridge.mp4'),
  plank: require('../marketing/ads/src/real/plank.mp4'),
  squat: require('../marketing/ads/src/real/squat.mp4'),
  superman: require('../marketing/ads/src/real/superman.mp4'),
};
export const hasFilm = (e: Exercise) => !!films[e.id];
const angles: Record<string, number> = {
  lunge: require('../assets/angles/lunge.mp4'),
  high_knees: require('../assets/angles/high_knees.mp4'),
  bird_dog: require('../assets/angles/bird_dog.mp4'),
  dead_bug: require('../assets/angles/dead_bug.mp4'),
};

export function Demo({ exercise, playing = true }: { exercise: Exercise; playing?: boolean }) {
  const [model, setModel] = useState(exercise.id === 'squat' || exercise.id === 'superman');
  const [failed, setFailed] = useState(false);
  const focused = useIsFocused();
  const film = hasFilm(exercise) && !model;
  const angle = angles[exercise.id];
  const source = film ? films[exercise.id] : angle && model ? angle : getExerciseDemo(exercise.id);
  const onError = () => film ? setModel(true) : angle && model ? setModel(false) : setFailed(true);
  const run = playing && focused;
  return <View style={s.frame}>
    {!source || failed ? <Text style={s.copy}>{exercise.guide[0]}</Text>
      : <Video key={source} source={mediaSource(source)} style={StyleSheet.absoluteFill} videoStyle={{width:'100%',height:'100%'}} resizeMode={ResizeMode.CONTAIN}
            isMuted isLooping shouldPlay={run} onError={onError} />}
    <Pressable accessibilityRole="button" disabled={!hasFilm(exercise) && !angle} onPress={() => { setModel(!model); setFailed(false); }} style={s.tag}>
      <Text style={s.small}>{angle ? (model ? tr('3D  ⇄  기본 각도', '3D  ⇄  Main view') : tr('3D  ⇄  다른 각도', '3D  ⇄  Second view')) :
        film && exercise.id === 'squat' ? tr('AI 하체 시연  ⇄  3D 전신', 'AI lower body  ⇄  3D full body') :
        film ? tr('AI 시연  ⇄  3D 보기', 'AI demo  ⇄  See 3D') :
        hasFilm(exercise) ? tr('3D  ⇄  AI 시연 보기', '3D  ⇄  See AI demo') : tr('3D 시연', '3D demo')}</Text>
    </Pressable>
  </View>;
}

export function Action({ label, onPress, primary = false, disabled = false }: {
  label: string; onPress: () => void; primary?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({pressed}) => [s.button, primary && s.primary, {opacity: disabled ? 0.4 : pressed ? 0.72 : 1}]}>
    <Text style={[s.buttonText, primary && {color:'#062419'}]}>{label}</Text>
  </Pressable>;
}

export function clock(n: number) {
  return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
}

export const mint = '#68F4BF';
export const s = StyleSheet.create({
  page: {flex: 1, backgroundColor:'#0C1010'},
  body: {alignSelf:'center', width:'100%', maxWidth:1060, paddingHorizontal:18, paddingTop:20, paddingBottom:38, gap:16},
  row: {flexDirection:'row', alignItems:'center', gap:10},
  between: {flexDirection:'row', alignItems:'center', justifyContent:'space-between', gap:8},
  card: {backgroundColor:'#171E1E', padding:18, borderRadius:22, gap:13, borderWidth:1, borderColor:'#263130'},
  stack: {gap:12},
  eyebrow: {fontSize:12, fontWeight:'800', color:mint, letterSpacing:1.2},
  title: {fontSize:27, fontWeight:'800', color:'#FAFCFB', letterSpacing:-0.7},
  heading: {fontSize:18, fontWeight:'700', color:'#F2F7F6'},
  copy: {fontSize:15, color:'#BDCDC9', lineHeight:22},
  small: {fontSize:12, fontWeight:'600', color:'#B7C9C5', lineHeight:18},
  button: {justifyContent:'center', alignItems:'center', backgroundColor:'#263332', paddingHorizontal:14, minHeight:46, paddingVertical:10, borderRadius:15},
  primary: {backgroundColor:mint, minHeight:52},
  buttonText: {fontSize:15, fontWeight:'800', color:'#F2FCF9', textAlign:'center'},
  frame: {width:'100%', aspectRatio:16/9, backgroundColor:'#0B1011', justifyContent:'center', overflow:'hidden', borderRadius:18},
  tag: {position:'absolute', top:9, left:10, paddingHorizontal:10, paddingVertical:6, backgroundColor:'#101918DB', borderRadius:14},
  line: {height:6, overflow:'hidden', borderRadius:6, backgroundColor:'#303C3A'},
  fill: {height:6, borderRadius:6, backgroundColor:mint},
  link: {color:mint, fontSize:14, fontWeight:'700', paddingVertical:8},
  divider: {height:1, backgroundColor:'#2C3838'},
});
