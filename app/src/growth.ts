import { Alert, Platform, Share } from 'react-native';
import { T } from './i18n';

/** Ask for an App Store / Play rating at a few happy moments. The OS decides whether to show it (and caps it). */
export async function maybeAskForReview(totalDoses: number) {
  if (Platform.OS === 'web' || ![4, 15, 40].includes(totalDoses)) return;
  try {
    const SR = await import('expo-store-review');
    if (await SR.isAvailableAsync()) await SR.requestReview();
  } catch {}
}

/** One-time invite to post a routine video (free UGC). Returns true when shown. */
export function maybeAskForUgc(totalDoses: number, alreadyAsked: boolean, t: T): boolean {
  if (alreadyAsked || totalDoses < 8 || Platform.OS === 'web') return false;
  setTimeout(() => Alert.alert('Vialog', t.ugcAsk), 900);
  return true;
}

export async function shareApp(t: T) {
  try { await Share.share({ message: t.shareMsg }); } catch {}
}
