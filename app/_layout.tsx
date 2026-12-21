import { useEffect, useState } from 'react';
import { Stack, usePathname, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Platform } from 'react-native';
import { Colors } from '../constants/theme';
import { useStore } from '../store/useStore';
import { hasActivePlan } from '../services/planActivation';

let mobileAds: any = null;
try {
  mobileAds = require('react-native-google-mobile-ads').default;
} catch (e) {}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const loadFromStorage = useStore((s) => s.loadFromStorage);

  useEffect(() => {
    // AdMob SDK 초기화 (광고 로드 전에 반드시 필요)
    mobileAds?.().initialize().catch(() => {});
    loadFromStorage().then(() => setReady(true));
  }, []);

  // 웹은 유료 플랜 퍼널이라, 운동·온보딩 화면을 주소로 바로 열어도 구매가 없으면 퀴즈로 보낸다
  const pathname = usePathname();
  const purchase = useStore((s) => s.purchase);
  useEffect(() => {
    if (ready && Platform.OS === 'web' && /^\/(workout|onboarding)/.test(pathname) && !hasActivePlan(purchase)) router.replace('/quiz');
  }, [ready, pathname, purchase]);

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="workout/coach" />
        <Stack.Screen name="workout/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="quiz/index" options={{ animation: 'fade' }} />
        <Stack.Screen name="quiz/success" options={{ animation: 'fade' }} />
        <Stack.Screen name="quiz/fail" options={{ animation: 'fade' }} />
      </Stack>
    </>
  );
}
