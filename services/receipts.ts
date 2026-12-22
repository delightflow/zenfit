// 결제 증빙을 서버에서 확인하고 유효한 이용 기간만 반환한다.
import { Platform } from 'react-native';
import type { PlanId } from '../data/funnel';
import type { PlanPurchase } from '../store/useStore';

const endpoint = 'https://ultrabody-payment.purple-moon-e880.workers.dev/verify';
const storageKey = 'ultrabody.checkout.proof';
export const provider = Platform.OS === 'web' ? 'polar' : Platform.OS;
export type Receipt = { plan: PlanId; key: string; proof?: string };
type Grant = { plan: PlanId; paidAt: string; expiresAt: string };

export async function checkoutReference() {
  const proof = localStorage.getItem(storageKey) || crypto.randomUUID();
  localStorage.setItem(storageKey, proof);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(proof));
  return 'ub-' + Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}

async function request(data: Receipt | { checkOnly: true }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, provider }), signal: controller.signal,
    });
    if (response.status === 410) return 'expired';
    if (response.status === 403 || response.status === 400) return 'invalid';
    if (!response.ok) throw Error('Verification unavailable');
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function storeReady(): Promise<boolean> {
  return (await request({ checkOnly: true })).ready === true;
}

export async function verifyReceipt(receipt: Receipt): Promise<Grant | 'expired' | 'invalid'> {
  const result = await request(provider === 'polar'
    ? { ...receipt, proof: localStorage.getItem(storageKey) ?? undefined } : receipt);
  if (result === 'invalid' || result === 'expired') return result;
  if (result.plan !== receipt.plan || !Number.isFinite(Date.parse(result.paidAt)) ||
      !Number.isFinite(Date.parse(result.expiresAt))) throw Error('Invalid grant');
  return result;
}

export async function recheckPurchase(p: PlanPurchase): Promise<PlanPurchase | null> {
  if (!p.paymentKey || p.status !== 'paid' || !p.orderId.startsWith(provider + '-')) return null;
  const result = await verifyReceipt({ plan: p.planId, key: p.paymentKey, proof: p.storeProof });
  if (typeof result === 'string') return null;
  return { ...p, paidAt: result.paidAt, expiresAt: result.expiresAt, weeks: result.plan === 'plan_4w' ? 4 : 8 };
}
