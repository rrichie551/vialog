import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, R, font } from '../theme';
import { Button, Row } from '../components/ui';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import { getPlans, MOCK, Plan, purchase, restore } from '../purchases';
import { scheduleTrialReminder } from '../reminders';

// Replace with your hosted URLs (see /landing/terms.html and /landing/privacy.html)
const TERMS = 'https://vialog.app/terms';
const PRIVACY = 'https://vialog.app/privacy';

export default function Paywall({ onDone, reason }: { onDone: () => void; reason?: string }) {
  const { t } = useStore();
  const nav = useNav();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [sel, setSel] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const compact = height < 760;

  useEffect(() => { getPlans().then(p => { setPlans(p); setSel((p.find(x => x.kind === 'annual') || p[0])?.id); }); }, []);
  const plan = plans.find(p => p.id === sel);

  const buy = async () => {
    if (!plan) return;
    setBusy(true);
    try {
      const ok = await purchase(plan);
      if (ok) {
        nav.setPro(true);
        // a simulated purchase starts no real trial, so there is nothing to remind about
        if (plan.hasTrial && !MOCK) scheduleTrialReminder(t).catch(() => {});
        onDone();
      }
    } catch (e: any) {
      Alert.alert('Vialog', e?.message || 'Purchase failed');
    } finally { setBusy(false); }
  };
  const doRestore = async () => {
    setBusy(true);
    try { const ok = await restore(); if (ok) { nav.setPro(true); onDone(); } else Alert.alert('Vialog', MOCK ? 'Mock mode: nothing to restore.' : 'No purchases found.'); }
    finally { setBusy(false); }
  };

  const feats = [t.proF1, t.proF3, t.proF2, t.proF5];
  const label = (k: Plan['kind']) => ({ annual: t.yearly, monthly: t.monthly, lifetime: t.lifetime }[k]);
  const trial = !!plan?.hasTrial;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: (compact ? 14 : Platform.OS === 'web' ? 28 : 22) + (Platform.OS === 'android' ? insets.top : 0), paddingBottom: 12, width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Logo size={compact ? 34 : 40} />
          <Pressable onPress={onDone} hitSlop={20} accessibilityRole="button" style={st.close}>
            <Text style={{ color: C.sub, fontSize: 15 }}>{t.maybeLater}</Text>
          </Pressable>
        </Row>

        <Text style={[font.label, { marginTop: compact ? 14 : 26 }]}>{t.proTitle}</Text>
        <Text style={[font.display, { marginTop: 6 }, compact && { fontSize: 32, lineHeight: 36 }]}>{t.proHead}</Text>
        {reason ? <Text style={[font.body, { color: C.sub, marginTop: 10 }]}>{reason}</Text> : null}

        <View style={{ marginTop: compact ? 14 : 22, gap: compact ? 8 : 11 }}>
          {feats.map(f => (
            <Row key={f} style={{ gap: 12 }}>
              <Icon name="check" size={18} color={C.good} stroke={2.2} />
              <Text style={[font.body, { flex: 1 }, compact && { fontSize: 14.5 }]}>{f}</Text>
            </Row>
          ))}
        </View>

        <View style={{ marginTop: compact ? 16 : 24 }}>
          {plans.length === 0 ? <ActivityIndicator color={C.ink} /> : plans.map(p => {
            const on = p.id === sel;
            return (
              <Pressable key={p.id} onPress={() => setSel(p.id)} accessibilityRole="radio" accessibilityState={{ checked: on }}
                style={[st.plan, compact && { paddingVertical: 12 }, on && st.planOn]}>
                <View style={[st.radio, on && st.radioOn]}>{on ? <View style={st.radioDot} /> : null}</View>
                <View style={{ flex: 1 }}>
                  <Row style={{ gap: 8 }}>
                    <Text style={font.h3}>{label(p.kind)}</Text>
                    {p.kind === 'annual' && <View style={st.badge}><Text style={st.badgeText}>{t.bestValue}</Text></View>}
                  </Row>
                  <Text style={[font.sub, { marginTop: 1 }]}>
                    {p.hasTrial ? `${t.freeTrial}, ` : ''}{p.priceString}{p.kind === 'annual' ? '/yr' : p.kind === 'monthly' ? t.perMonth : ''}
                  </Text>
                </View>
                {p.kind === 'annual' && p.perMonthString ? <Text style={[font.sub, { color: C.ink }]}>{p.perMonthString}{t.perMonth}</Text> : null}
              </Pressable>
            );
          })}
        </View>

        {trial ? (
          <View style={[st.timeline, compact && { marginTop: 10, paddingVertical: 10 }]}>
            {[[t.tlNow, t.tlNowBody], [t.tlRemind, t.tlRemindBody], [t.tlCharge, t.tlChargeBody]].map(([a, b], i) => (
              <Row key={a} style={{ gap: 12, alignItems: 'flex-start', paddingVertical: compact ? 3 : 5 }}>
                <View style={[st.tlDot, i === 0 && { backgroundColor: C.accent, borderColor: C.accent }]} />
                <Text style={[font.sub, { flex: 1, color: C.ink }]}><Text style={{ fontWeight: '600' }}>{a}. </Text>{b}</Text>
              </Row>
            ))}
          </View>
        ) : plan ? <Text style={[font.sub, { textAlign: 'center', marginTop: 14 }]}>{t.noTrialNote}</Text> : null}

        <Text style={st.fine}>{t.paywallFine}</Text>
        {MOCK && <Text style={{ color: C.warn, fontSize: 11, textAlign: 'center', marginTop: 8 }}>Preview mode: purchases are simulated (no RevenueCat key).</Text>}
      </ScrollView>
      <View style={[st.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={{ width: '100%', maxWidth: 512, alignSelf: 'center' }}>
          <Button title={busy ? '…' : trial ? t.startTrial : t.subscribe} onPress={buy} disabled={busy || !plan} />
          <Row style={{ justifyContent: 'center', gap: 20, marginTop: 12 }}>
            <Text onPress={doRestore} style={st.link}>{t.restore}</Text>
            <Text onPress={() => Linking.openURL(TERMS)} style={st.link}>{t.terms}</Text>
            <Text onPress={() => Linking.openURL(PRIVACY)} style={st.link}>{t.privacy}</Text>
          </Row>
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  close: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: C.line },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: C.lineStrong, borderRadius: R.md, paddingVertical: 14, paddingHorizontal: 16, marginBottom: 10, backgroundColor: C.card },
  planOn: { borderColor: C.ink, borderWidth: 1.5 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: C.lineStrong, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: C.ink },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.ink },
  badge: { backgroundColor: C.accentSoft, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#B23A1C', fontSize: 11, fontWeight: '600' },
  timeline: { marginTop: 14, paddingHorizontal: 14, paddingVertical: 12, borderRadius: R.md, backgroundColor: C.sunk },
  tlDot: { width: 9, height: 9, borderRadius: 5, marginTop: 5, borderWidth: 1.5, borderColor: C.faint, backgroundColor: C.bg },
  fine: { color: C.faint, fontSize: 11, textAlign: 'center', marginTop: 14, lineHeight: 16 },
  footer: { paddingHorizontal: 24, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: C.line, backgroundColor: C.bg },
  link: { color: C.sub, fontSize: 13 },
});
