import { Platform } from 'react-native';

/**
 * RevenueCat wrapper. Set EXPO_PUBLIC_RC_IOS_KEY / EXPO_PUBLIC_RC_ANDROID_KEY (public SDK keys).
 * Without a key (web preview, local dev) the app runs in MOCK mode so every screen can be tested.
 * Entitlement identifier in RevenueCat must be "pro".
 */
export const ENTITLEMENT = 'pro';

export interface Plan {
  id: string;
  kind: 'annual' | 'monthly' | 'lifetime';
  priceString: string;
  perMonthString?: string;
  hasTrial: boolean;
  raw?: any;
}

const key = Platform.select({
  ios: process.env.EXPO_PUBLIC_RC_IOS_KEY,
  android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY,
  default: undefined,
});

/** Simulated purchases: web preview, dev builds, or test builds that set EXPO_PUBLIC_ALLOW_MOCK_PURCHASES=1. */
export const MOCK = Platform.OS === 'web' || (!key && (__DEV__ || process.env.EXPO_PUBLIC_ALLOW_MOCK_PURCHASES === '1'));
/** A store build with no RevenueCat key: purchases are disabled instead of being given away. */
export const MISCONFIGURED = !MOCK && !key;
let Purchases: any = null;

export async function initPurchases(): Promise<boolean> {
  if (MOCK || MISCONFIGURED) return false;
  Purchases = (await import('react-native-purchases')).default;
  Purchases.configure({ apiKey: key! });
  return isPro();
}

export async function isPro(): Promise<boolean> {
  if (MOCK || !Purchases) return false;
  try {
    const info = await Purchases.getCustomerInfo();
    return !!info.entitlements.active[ENTITLEMENT];
  } catch { return false; }
}

const MOCK_PLANS: Plan[] = [
  { id: 'vialog_pro_annual', kind: 'annual', priceString: '$29.99', perMonthString: '$2.50', hasTrial: true },
  { id: 'vialog_pro_monthly', kind: 'monthly', priceString: '$5.99', hasTrial: false },
  { id: 'vialog_pro_lifetime', kind: 'lifetime', priceString: '$59.99', hasTrial: false },
];

export async function getPlans(): Promise<Plan[]> {
  if (MOCK || !Purchases) return MOCK_PLANS;
  try {
    const offerings = await Purchases.getOfferings();
    const cur = offerings.current;
    if (!cur) return MOCK_PLANS;
    const out: Plan[] = [];
    const push = (pkg: any, kind: Plan['kind']) => {
      if (!pkg) return;
      const p = pkg.product;
      out.push({
        id: pkg.identifier, kind, priceString: p.priceString,
        perMonthString: kind === 'annual' && p.pricePerMonthString ? p.pricePerMonthString : undefined,
        hasTrial: !!p.introPrice && p.introPrice.price === 0, raw: pkg,
      });
    };
    push(cur.annual, 'annual'); push(cur.monthly, 'monthly'); push(cur.lifetime, 'lifetime');
    return out.length ? out : MOCK_PLANS;
  } catch { return MOCK_PLANS; }
}

/** Returns true when the "pro" entitlement is active after the purchase. */
export async function purchase(plan: Plan): Promise<boolean> {
  if (MOCK) return true; // mock: caller stores devPro flag
  if (!Purchases) throw new Error('Purchases are not available right now. Please try again later.');
  try {
    const { customerInfo } = await Purchases.purchasePackage(plan.raw);
    return !!customerInfo.entitlements.active[ENTITLEMENT];
  } catch (e: any) {
    if (e?.userCancelled) return false;
    throw e;
  }
}

export async function restore(): Promise<boolean> {
  if (MOCK || !Purchases) return false;
  const info = await Purchases.restorePurchases();
  return !!info.entitlements.active[ENTITLEMENT];
}

export const manageUrl = Platform.OS === 'ios'
  ? 'https://apps.apple.com/account/subscriptions'
  : 'https://play.google.com/store/account/subscriptions';
