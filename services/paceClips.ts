// 짧게 시작과 휴식을 알리는 두 번째 코치의 음원 목록이다.
import { isEn } from './i18n';

export const paceClips = isEn ? {
  pace_easy: require('../assets/pace/en/easy.mp3'),
  pace_again: require('../assets/pace/en/again.mp3'),
  pace_steady: require('../assets/pace/en/steady.mp3'),
  pace_break: require('../assets/pace/en/break.mp3'),
  pace_release: require('../assets/pace/en/release.mp3'),
  pace_warm: require('../assets/pace/en/warm.mp3'),
  pace_start: require('../assets/pace/en/start.mp3'),
  pace_rest: require('../assets/pace/en/rest.mp3'),
  pace_last: require('../assets/pace/en/last.mp3'),
  pace_cool: require('../assets/pace/en/cool.mp3'),
  pace_finish: require('../assets/pace/en/finish.mp3'),
} : {
  pace_easy: require('../assets/pace/ko/easy.mp3'),
  pace_again: require('../assets/pace/ko/again.mp3'),
  pace_steady: require('../assets/pace/ko/steady.mp3'),
  pace_break: require('../assets/pace/ko/break.mp3'),
  pace_release: require('../assets/pace/ko/release.mp3'),
  pace_warm: require('../assets/pace/ko/warm.mp3'),
  pace_start: require('../assets/pace/ko/start.mp3'),
  pace_rest: require('../assets/pace/ko/rest.mp3'),
  pace_last: require('../assets/pace/ko/last.mp3'),
  pace_cool: require('../assets/pace/ko/cool.mp3'),
  pace_finish: require('../assets/pace/ko/finish.mp3'),
};
