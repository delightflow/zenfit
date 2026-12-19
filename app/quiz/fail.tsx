import { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, FontSize } from '../../constants/theme';
import { quizStyles } from '../../components/quizStyles';
import { track } from '../../services/funnelAnalytics';
import { tr } from '../../services/i18n';

// 토스페이먼츠 failUrl: ?code=...&message=...&orderId=...
export default function PaymentFail() {
  const { code, message } = useLocalSearchParams<{ code?: string; message?: string }>();
  const canceled = code === 'PAY_PROCESS_CANCELED' || code === 'USER_CANCEL';

  useEffect(() => {
    track('payment_fail', { code: String(code ?? '').slice(0, 40) });
  }, []);

  return (
    <SafeAreaView style={quizStyles.container}>
      <View style={[quizStyles.frame, styles.wrap]}>
        <Text style={styles.emoji}>{canceled ? '🙂' : '⚠️'}</Text>
        <Text style={styles.title}>{canceled ? tr('결제를 취소했어요', 'Payment canceled') : tr('결제에 실패했어요', 'Payment failed')}</Text>
        {!canceled && message ? <Text style={styles.body}>{String(message).slice(0, 200)}</Text> : null}
        <Text style={styles.body}>{tr('결제되지 않았으니 안심하세요.', "Don't worry, you weren't charged.")}</Text>
        <TouchableOpacity style={[quizStyles.primaryBtn, styles.btn]} onPress={() => router.replace('/quiz?step=paywall')}>
          <Text style={quizStyles.primaryBtnText}>{tr('플랜 다시 보기', 'Back to plans')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', padding: Spacing.lg, gap: Spacing.md },
  emoji: { fontSize: 56 },
  title: { color: Colors.text, fontSize: FontSize.xl, fontWeight: '900', textAlign: 'center' },
  body: { color: Colors.textSecondary, fontSize: FontSize.md, textAlign: 'center', lineHeight: 24 },
  btn: { alignSelf: 'stretch', marginTop: Spacing.md },
});
