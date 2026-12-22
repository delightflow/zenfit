import { useEffect, useState } from 'react';
import { Stack, usePathname, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Button, Text, AppState } from 'react-native';
import { Colors } from '../constants/theme';
import { useStore } from '../store/useStore';
import { recheckPurchase } from '../services/receipts';
import { tr } from '../services/i18n';
import { hasActivePlan } from '../services/planActivation';

let mobileAds: any = null;
try {
  if (__DEV__) mobileAds = require('react-native-google-mobile-ads').default;
} catch (e) {}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const purchase = useStore((s) => s.purchase);
  const pathname = usePathname();

  const start = async () => {
    setFailed(false);
    const store = useStore.getState();
    await store.loadFromStorage();
    const saved = useStore.getState().purchase;
    try {
      if (saved) store.setPurchase(await recheckPurchase(saved));
      setReady(true);
    } catch {
      setFailed(true);
    }
  };

  useEffect(() => {
    mobileAds?.().initialize().catch(() => {});
    void start();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const check = () => {
      if (hasActivePlan(purchase)) return;
      if (/^\/(workout|onboarding)/.test(pathname) || purchase) router.replace('/quiz');
      if (purchase) useStore.getState().setPurchase(null);
    };
    check();
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') check(); });
    const timer = purchase ? setInterval(check, 30000) : undefined;
    return () => { subscription.remove(); clearInterval(timer); };
  }, [ready, pathname, purchase]);

  if (failed) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
      <Text style={{ color: Colors.text }}>{tr('인터넷 연결 후 이용권을 다시 확인해 주세요.', 'Reconnect to verify your purchase.')}</Text>
      <Button title={tr('다시 확인', 'Retry')} onPress={start} />
    </View>
  );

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
