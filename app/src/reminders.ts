import { Platform } from 'react-native';
import { Protocol } from './types';
import { T } from './i18n';
import { addDays } from './util';
import { isDueOn } from './schedule';

let N: typeof import('expo-notifications') | null = null;
async function lib() {
  if (Platform.OS === 'web') return null;
  if (!N) {
    N = await import('expo-notifications');
    N.setNotificationHandler({
      handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
    });
  }
  return N;
}

export async function requestPermission(): Promise<boolean> {
  const n = await lib(); if (!n) return false;
  const cur = await n.getPermissionsAsync();
  if (cur.granted) return true;
  const r = await n.requestPermissionsAsync();
  return r.granted;
}

/** Cancels everything and schedules the next 14 days of reminders (re-run on every app open / change). */
export async function rescheduleAll(protocols: Protocol[], t: T, enabled: boolean) {
  const n = await lib(); if (!n) return;
  await n.cancelAllScheduledNotificationsAsync();
  if (!enabled) return;
  const perm = await n.getPermissionsAsync();
  if (!perm.granted) return;
  const now = new Date();
  for (const p of protocols.filter(x => x.active && x.reminders)) {
    const [h, m] = p.time.split(':').map(Number);
    for (let i = 0; i < 14; i++) {
      const d = addDays(now, i); d.setHours(h, m, 0, 0);
      if (d <= now || !isDueOn(p, d)) continue;
      await n.scheduleNotificationAsync({
        content: { title: `${t.reminderTitle}: ${p.name}`, body: t.reminderBody, data: { protocolId: p.id } },
        trigger: { type: n.SchedulableTriggerInputTypes.DATE, date: d },
      });
    }
  }
}
