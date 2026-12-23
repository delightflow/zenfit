// 운동 타이머에 맞춰 미리 만든 코치 음성을 재생하고 구간이 바뀌면 즉시 중단한다.
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { getNativeSourceFromSource } from 'expo-av/build/AV';
import { coachClips } from './coachClips.generated';
import { paceClips } from './paceClips';
import { isEn } from './i18n';
import { mediaSource } from './mediaSource';
import type { Stage } from '../data/coach';

export function paceKey(stages: Stage[], pos: number): keyof typeof paceClips {
  const phase = stages[pos].phase;
  const n = stages.slice(0, pos).filter(s => s.phase === phase).length;
  switch (phase) {
    case 'warm': return n === 0 ? 'pace_warm' : 'pace_easy';
    case 'cool': return n === 0 ? 'pace_cool' : 'pace_release';
    case 'rest': return n % 2 ? 'pace_break' : 'pace_rest';
    case 'work': return stages[pos+2]?.phase === 'cool' ? 'pace_last'
      : (['pace_start','pace_again','pace_steady'] as const)[n % 3];
  }
}

export function cueKeys(stage: Stage, next?: Stage): string[] {
  const id = stage.exercise.id;
  switch (stage.phase) {
    case 'warm': return ['warm_' + id];
    case 'cool': return ['cool_' + id];
    case 'work': return ['work_' + stage.seconds, id];
    case 'rest': return ['rest_' + stage.seconds, next?.phase === 'work' ? 'next_' + next.exercise.id : 'next_cool'];
  }
}

const clips: Record<string, number> = { ...(isEn ? coachClips.en : coachClips.ko), ...paceClips };

// 모바일 브라우저에서 첫 재생 때 허용한 오디오 요소를 다음 구간에도 사용한다.
export function createCoachVoice() {
  const web = Platform.OS === 'web' && typeof window !== 'undefined' ? new window.Audio() : null;
  let native: Audio.Sound | undefined;
  let version = 0;
  let speaking = false;

  function stop() {
    version++;
    if (web) {
      web.onended = web.onerror = null;
      web.pause();
    }
    const sound = native;
    native = undefined;
    if (sound) {
      sound.setOnPlaybackStatusUpdate(null);
      sound.unloadAsync().catch(() => {});
    }
    if (speaking) Speech.stop().catch(() => {});
    speaking = false;
  }

  function play(keys: string[], fallback: string, onFailure: () => void, afterTime?: string) {
    stop();
    const token = version;
    let heard = false;
    function fail() {
      if (version !== token) return;
      stop();
      const text = heard ? afterTime : fallback;
      if (!text) return onFailure();
      if (web && !window.speechSynthesis) return onFailure();
      speaking = true;
      const current = version;
      Speech.speak(text, { language: isEn ? 'en-US' : 'ko-KR', rate: .95,
        onError: () => { if (version === current) onFailure(); } });
    }

    async function run(i: number) {
      if (token !== version || i >= keys.length) return;
      const src = clips[keys[i]];
      if (src == null) return fail();
      const advance = () => { heard = true; void run(i+1); };
      try {
        if (web) {
          const uri = getNativeSourceFromSource(src)?.uri;
          if (!uri) return fail();
          web.onended = advance;
          web.onerror = fail;
          web.src = uri;
          await web.play();
        } else {
          const sound = new Audio.Sound();
          await sound.loadAsync(mediaSource(src));
          if (token !== version) { await sound.unloadAsync(); return; }
          native = sound;
          sound.setOnPlaybackStatusUpdate(status => {
            if (token !== version || native !== sound) return;
            if (!status.isLoaded) { if (status.error) fail(); return; }
            if (status.didJustFinish) {
              native = undefined;
              sound.setOnPlaybackStatusUpdate(null);
              sound.unloadAsync().catch(() => {});
              advance();
            }
          });
          await sound.playAsync();
        }
      } catch { fail(); }
    }
    void run(0);
  }
  return { stop, play };
}
