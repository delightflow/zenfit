import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Colors, Spacing, FontSize } from '../../constants/theme';
import { quizStyles } from '../../components/quizStyles';
import { useStore } from '../../store/useStore';
import { getOffer, formatWon } from '../../data/funnel';
import { confirmPlanPayment, planFromOrderId } from '../../services/payments';
import { tr } from '../../services/i18n';
import { activatePlan, formatDate } from '../../services/planActivation';
import { track } from '../../services/funnelAnalytics';

// 토스페이먼츠 successUrl: ?paymentKey=...&orderId=...&amount=...
// Polar(영어판) 결제 링크 Success URL: ?checkout_id=...&plan=plan_8w|plan_4w
export default function PaymentSuccess() {
  const { paymentKey, orderId, amount, checkout_id: checkoutId, plan: polarPlan } = useLocalSearchParams<{ paymentKey?: string; orderId?: string; amount?: string; checkout_id?: string; plan?: string }>();
  const purchase = useStore((s) => s.purchase);
  const [state, setState] = useState<'confirming' | 'done' | 'error'>(
    purchase && (purchase.orderId === orderId || (!!checkoutId && purchase.paymentKey === checkoutId)) ? 'done' : 'confirming'
  );
  const [message, setMessage] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (state !== 'confirming' || started.current) return;
    started.current = true;
    if (checkoutId) {
      // Polar: 서버 확인 없이 돌아온 주소의 플랜으로 연다 (결제 내역은 Polar 대시보드 기준)
      if (polarPlan === 'plan_8w' || polarPlan === 'plan_4w') {
        activatePlan({ planId: polarPlan, status: 'paid', orderId: `polar-${checkoutId}`, paymentKey: checkoutId, paidAt: new Date().toISOString() });
        track('payment_success', { plan: polarPlan, provider: 'polar' });
        setState('done');
      } else {
        track('payment_confirm_fail', { provider: 'polar' });
        setMessage('Invalid payment details.');
        setState('error');
      }
      return;
    }
    const planId = orderId ? planFromOrderId(orderId) : null;
    if (!paymentKey || !orderId || !amount || !planId) {
      setState('error');
      setMessage(tr('결제 정보가 올바르지 않아요.', 'Invalid payment details.'));
      return;
    }
    confirmPlanPayment(paymentKey, orderId, Number(amount)).then((r) => {
      if (r.ok) {
        activatePlan({ planId, status: 'paid', orderId, paymentKey, paidAt: r.approvedAt });
        track('payment_success', { plan: planId, amount: Number(amount) });
        setState('done');
      } else {
        track('payment_confirm_fail', { plan: planId });
        setMessage(r.message || tr('결제 승인에 실패했어요.', 'Payment confirmation failed.'));
        setState('error');
      }
    });
  }, [state]);

  const p = useStore.getState().purchase;
  return (
    <SafeAreaView style={quizStyles.container}>
      <View style={[quizStyles.frame, styles.wrap]}>
        {state === 'confirming' && (
          <>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.title}>{tr('결제를 확인하고 있어요…', 'Confirming your payment…')}</Text>
            <Text style={styles.body}>{tr('창을 닫지 말고 잠시만 기다려주세요.', "Please don't close this window.")}</Text>
          </>
        )}
        {state === 'done' && p && (
          <>
            <Text style={styles.emoji}>🎉</Text>
            <Text style={styles.title}>{tr('결제 완료!', 'Payment complete!')}</Text>
            <Text style={styles.body}>
              {getOffer(p.planId).orderName}{'\n'}
              {checkoutId ? tr('실결제 금액은 Polar 영수증에서 확인하세요.', 'See your Polar receipt for the final amount.') : formatWon(p.amount)} · {tr('1회 결제', 'One-time payment')}{'\n'}
              {tr('이용 기간', 'Access')}: {formatDate(p.paidAt)} ~ {formatDate(p.expiresAt)}{'\n'}
              {tr('자동으로 갱신·재결제되지 않아요.', "It won't renew or charge you again.")}
            </Text>
            <TouchableOpacity style={[quizStyles.primaryBtn, styles.btn]} onPress={() => router.replace('/(tabs)')}>
              <Text style={quizStyles.primaryBtnText}>{tr('오늘의 운동 보기', 'View today’s workout')}</Text>
            </TouchableOpacity>
          </>
        )}
        {state === 'error' && (
          <>
            <Text style={styles.emoji}>⚠️</Text>
            <Text style={styles.title}>{tr('결제를 완료하지 못했어요', "We couldn't complete your payment")}</Text>
            <Text style={styles.body}>{message}{'\n'}{tr('카드에서 금액이 빠져나갔다면 자동으로 취소되거나, 고객센터로 문의해주세요.', 'If your card was charged, it will be refunded automatically, or contact support.')}</Text>
            <TouchableOpacity style={[quizStyles.primaryBtn, styles.btn]} onPress={() => router.replace('/quiz?step=paywall')}>
              <Text style={quizStyles.primaryBtnText}>{tr('다시 시도하기', 'Try again')}</Text>
            </TouchableOpacity>
          </>
        )}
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
