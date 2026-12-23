// expo-updates가 주는 android_res 주소를 expo-av가 읽을 수 있는 Android 리소스 주소로 바꾼다.
import { Platform } from 'react-native';
import { getNativeSourceFromSource } from 'expo-av/build/AV';

const PACKAGE = 'com.zenfit.app';

export function toResourceUri(uri: string): string | null {
  const m = uri.match(/^file:\/\/\/android_res\/(\w+)[^/]*\/([^/.]+)/);
  return m && `android.resource://${PACKAGE}/${m[1]}/${m[2]}`;
}

/** require()로 불러온 영상·음성을 출시용 Android 빌드에서도 재생할 수 있는 소스로 바꾼다 */
export function mediaSource(source: number): number | { uri: string } {
  if (Platform.OS !== 'android') return source;
  const uri = toResourceUri(getNativeSourceFromSource(source)?.uri ?? '');
  return uri ? { uri } : source;
}
