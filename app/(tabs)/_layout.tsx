import { Tabs, Redirect } from 'expo-router';
import { Text, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import { useStore } from '../../store/useStore';
import { tr } from '../../services/i18n';
import { hasActivePlan } from '../../services/planActivation';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    index: '🏋️',
    analysis: '📊',
    profile: '👤',
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 22 }}>{icons[name] || '📱'}</Text>
    </View>
  );
}

export default function TabLayout() {
  const onboarded = useStore((s) => s.onboarded);
  const purchase = useStore((s) => s.purchase);
  const insets = useSafeAreaInsets();

  // 웹 빌드 = '8주 맨몸 홈트 플랜' 퍼널: 퀴즈 → 결제(단건) 후 앱 진입
  // 이용 기간이 끝났으면 결제 화면으로 돌려보낸다
  if (Platform.OS === 'web' && (!onboarded || !hasActivePlan(purchase))) {
    return <Redirect href={onboarded && purchase ? '/quiz?step=paywall' : '/quiz'} />;
  }
  if (!onboarded) {
    return <Redirect href="/onboarding" />;
  }

  // Android navigation bar needs extra bottom padding
  const bottomPadding = Platform.OS === 'android' ? Math.max(insets.bottom, 10) : 10;
  const tabBarHeight = 60 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.cardBorder,
          borderTopWidth: 1,
          height: tabBarHeight,
          paddingBottom: bottomPadding,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: tr('운동', 'Workout'),
          tabBarIcon: ({ focused }) => <TabIcon name="index" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="analysis"
        options={{
          title: tr('분석', 'Progress'),
          tabBarIcon: ({ focused }) => <TabIcon name="analysis" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: tr('프로필', 'Profile'),
          tabBarIcon: ({ focused }) => <TabIcon name="profile" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
