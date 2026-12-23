// 스토어 가격을 조회하고 서버 검증을 통과한 구매만 활성화하거나 복원한다.
import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import * as iap from 'expo-iap';
import { PLAN_OFFERS, type PlanId } from '../data/funnel';
import { useStore } from '../store/useStore';
import { activatePlan, hasActivePlan } from './planActivation';
import { provider, storeReady, verifyReceipt } from './receipts';
import { tr } from './i18n';

const sku = (plan: PlanId) => 'ultrabody.' + plan;
const unavailable = tr('스토어 결제를 확인할 수 없습니다. 이미 결제했다면 구매 복원을 눌러 주세요.',
  'Store verification unavailable. If you paid, tap Restore purchases.');

export function useStoreBilling() {
  const [prices, setPrices] = useState<Partial<Record<PlanId, string>>>({});
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');
  const connected = useRef(false);
  const processing = useRef(false);

  async function accept(purchase: iap.Purchase) {
    const plan = PLAN_OFFERS.find(o => sku(o.id) === purchase.productId)?.id;
    if (!plan) return false;
    if (purchase.purchaseState !== 'purchased') throw Error();
    const key = provider === 'ios' ? purchase.transactionId : purchase.purchaseToken;
    const proof = 'appAccountToken' in purchase ? purchase.appAccountToken ?? undefined : undefined;
    if (!key) throw Error();
    const result = await verifyReceipt({ plan, key, proof });
    if (result === 'invalid') throw Error();
    if (result === 'expired') {
      // 이용 중에는 Play 구매를 보존해 재설치해도 복원하고, 만료 뒤에만 소비한다.
      if (provider === 'android') await iap.finishTransaction({ purchase, isConsumable: true });
      return false;
    }
    if (provider === 'ios' || !('isAcknowledgedAndroid' in purchase && purchase.isAcknowledgedAndroid)) {
      await iap.finishTransaction({ purchase, isConsumable: false });
    }
    activatePlan({ planId: plan, status: 'paid', orderId: provider + '-' + purchase.id,
      paymentKey: key, storeProof: proof, paidAt: result.paidAt });
    await useStore.getState().saveToStorage();
    router.replace('/(tabs)');
    return true;
  }

  async function run(action: 'load' | 'restore' | 'buy' | 'update', plan?: PlanId, update?: iap.Purchase) {
    if (processing.current) return;
    processing.current = true;
    setBusy(true);
    setMessage('');
    let waiting = false;
    try {
      if (hasActivePlan(useStore.getState().purchase)) {
        router.replace('/(tabs)');
        return;
      }
      if (!connected.current) connected.current = await iap.initConnection();
      if (!connected.current || !await storeReady()) throw Error();
      if (update) {
        await accept(update);
        return;
      }
      if (action === 'restore') await iap.restorePurchases();
      const owned = await iap.getAvailablePurchases({ onlyIncludeActiveItemsIOS: true });
      for (const item of owned.sort((a, b) => b.transactionDate - a.transactionDate)) {
        if (await accept(item)) return;
      }
      if (action === 'buy' && plan) {
        // 구매 결과는 리스너로 전달된다.
        processing.current = false;
        await iap.requestPurchase({ type: 'in-app', request: {
          apple: { sku: sku(plan), appAccountToken: randomUUID() }, google: { skus: [sku(plan)] },
        } });
        waiting = true;
        return;
      }
      const items = await iap.fetchProducts({ type: 'in-app', skus: PLAN_OFFERS.map(o => sku(o.id)) });
      const next: Partial<Record<PlanId, string>> = {};
      for (const offer of PLAN_OFFERS) next[offer.id] = items?.find(i => i.id === sku(offer.id))?.displayPrice;
      if (!Object.values(next).some(Boolean)) throw Error();
      setPrices(next);
      if (action === 'restore') setMessage(tr('복원할 이용권이 없어요.', 'No active purchases found.'));
    } catch {
      setPrices({});
      setMessage(unavailable);
    } finally {
      if (!waiting) {
        processing.current = false;
        setBusy(false);
      }
    }
  }

  /** Play 심사자가 받은 코드를 서버에서 확인하고 이용권을 연다 */
  async function redeem(input: string) {
    const key = input.trim();
    if (!key || processing.current) return;
    processing.current = true;
    setBusy(true);
    setMessage('');
    try {
      const plan: PlanId = 'plan_8w';
      const result = await verifyReceipt({ plan, key });
      if (typeof result === 'string') {
        setMessage(tr('사용할 수 없는 코드예요.', 'This code is not valid.'));
        return;
      }
      activatePlan({ planId: plan, status: 'paid', orderId: provider + '-review', paymentKey: key, paidAt: result.paidAt });
      await useStore.getState().saveToStorage();
      router.replace('/(tabs)');
    } catch {
      setMessage(tr('코드를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.', "Couldn't check the code. Please try again."));
    } finally {
      processing.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    const updated = iap.purchaseUpdatedListener(p => { void run('update', undefined, p); });
    const failed = iap.purchaseErrorListener(e => {
      setBusy(false);
      setMessage(e.code === iap.ErrorCode.UserCancelled ? tr('결제를 취소했어요.', 'Purchase cancelled.') : unavailable);
    });
    void run('load');
    return () => { updated.remove(); failed.remove(); void iap.endConnection(); };
  }, []);
  return { prices, busy, message, buy: (id: PlanId) => run('buy', id), restore: () => run('restore'), redeem };
}
