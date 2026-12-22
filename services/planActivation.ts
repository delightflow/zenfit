import { useStore, PlanPurchase } from '../store/useStore';
import { getOffer, profileFromAnswers, PlanId } from '../data/funnel';

/** 결제 확인 후 퀴즈 답변으로 프로필을 만들고 맨몸 플랜을 활성화한다 */
export function activatePlan(opts: {
  planId: PlanId;
  status: PlanPurchase['status'];
  orderId: string;
  paymentKey?: string;
  storeProof?: string;
  paidAt: string;
}) {
  const st = useStore.getState();
  const offer = getOffer(opts.planId);
  const answers = st.quizAnswers ?? {};
  const paidAt = new Date(opts.paidAt);
  const expiresAt = new Date(paidAt.getTime() + offer.weeks * 7 * 24 * 60 * 60 * 1000);

  const profile = st.quizAnswers ? profileFromAnswers(answers, offer.weeks) : st.profile;
  if (profile) st.setProfile({ ...profile, planWeeks: offer.weeks, courseStartedAt: paidAt.toISOString() });
  st.setBodyweightOnly(true);
  st.setPurchase({
    planId: offer.id,
    weeks: offer.weeks,
    amount: offer.price,
    orderId: opts.orderId,
    paymentKey: opts.paymentKey,
    storeProof: opts.storeProof,
    status: opts.status,
    paidAt: paidAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  });
  st.setOnboarded(!!profile);
}

/** 지금 이용할 수 있는 구매인지 (결제 상태이고 이용 기간이 남음) */
export const hasActivePlan = (p: PlanPurchase | null): boolean =>
  !!p && p.status === 'paid' && new Date(p.expiresAt).getTime() > Date.now();

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
};
