import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, R, font } from '../theme';
import { Button, Row } from '../components/ui';
import Logo from '../components/Logo';
import { getPlans, MOCK, Plan, purchase, restore } from '../purchases';

// Replace with your hosted URLs (see /landing/terms.html and /landing/privacy.html)
const TERMS = 'https://vialog.app/terms';
const PRIVACY = 'https://vialog.app/privacy';

export default function Paywall({ onDone }: { onDone: () => void }) {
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
      if (ok) { nav.setPro(true); onDone(); }
    } catch (e: any) {
      Alert.alert('Vialog', e?.message || 'Purchase failed');
    } finally { setBusy(false); }
  };
  const doRestore = async () => {
    setBusy(true);
    try { const ok = await restore(); if (ok) { nav.setPro(true); onDone(); } else Alert.alert('Vialog', MOCK ? 'Mock mode: nothing to restore.' : 'No purchases found.'); }
    finally { setBusy(false); }
  };

  const feats = [t.proF1, t.proF2, t.proF3, t.proF4, t.proF5];
  const label = (k: Plan['kind']) => ({ annual: t.yearly, monthly: t.monthly, lifetime: t.lifetime }[k]);

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: compact ? 16 : Platform.OS === 'web' ? 36 : 28, paddingBottom: 12 }}>
        <Pressable onPress={onDone} hitSlop={20} style={{ alignSelf: 'flex-end' }}>
          <Text style={{ color: '#8C96AD', fontSize: 15 }}>{t.maybeLater}</Text>
        </Pressable>
        <View style={{ alignSelf: 'center', marginBottom: compact ? 8 : 16, marginTop: compact ? 0 : 4 }}><Logo size={compact ? 52 : 76} /></View>
        <Text style={[font.h1, { color: '#fff', textAlign: 'center' }, compact && { fontSize: 26 }]}>{t.proTitle}</Text>
        <Text style={{ color: '#B9C1D4', textAlign: 'center', marginTop: 6, fontSize: 16 }}>{t.proSub}</Text>
        <View style={{ marginVertical: compact ? 14 : 24, gap: compact ? 7 : 12 }}>
          {feats.map(f => (
            <Row key={f} style={{ gap: 12 }}>
              <View style={st.check}><Text style={{ color: '#fff', fontWeight: '900', fontSize: 13 }}>✓</Text></View>
              <Text style={{ color: '#fff', fontSize: compact ? 14.5 : 16, flex: 1 }}>{f}</Text>
            </Row>
          ))}
        </View>
        {plans.length === 0 ? <ActivityIndicator color="#fff" /> : plans.map(p => {
          const on = p.id === sel;
          return (
            <Pressable key={p.id} onPress={() => setSel(p.id)} style={[st.plan, compact && { padding: 12, marginBottom: 12 }, p.kind === 'annual' && { marginTop: 8 }, on && st.planOn]}>
              <View style={[st.radio, on && { borderColor: C.accent, backgroundColor: C.accent }]} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{label(p.kind)}</Text>
                <Text style={{ color: '#B9C1D4', fontSize: 13 }}>
                  {p.hasTrial ? `${t.freeTrial}, ` : ''}{p.priceString}{p.kind === 'annual' ? '/yr' : p.kind === 'monthly' ? t.perMonth : ''}
                </Text>
              </View>
              {p.kind === 'annual' && (
                <View style={[st.badge, { position: 'absolute', top: -11, right: 14 }]}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{t.bestValue}{p.perMonthString ? ` · ${p.perMonthString}${t.perMonth}` : ''}</Text></View>
              )}
            </Pressable>
          );
        })}
        <Text style={{ color: '#6F7A93', fontSize: 11, textAlign: 'center', marginTop: 14, lineHeight: 16 }}>{t.paywallFine}</Text>
        {MOCK && <Text style={{ color: C.warn, fontSize: 11, textAlign: 'center', marginTop: 10 }}>Preview mode: purchases are simulated (no RevenueCat key).</Text>}
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 14), borderTopWidth: 1, borderTopColor: '#22304D' }}>
        <Button title={busy ? '…' : plan?.hasTrial ? t.startTrial : t.subscribe} onPress={buy} disabled={busy || !plan}  />
        <Row style={{ justifyContent: 'center', gap: 18, marginTop: 12 }}>
          <Text onPress={doRestore} style={st.link}>{t.restore}</Text>
          <Text onPress={() => Linking.openURL(TERMS)} style={st.link}>{t.terms}</Text>
          <Text onPress={() => Linking.openURL(PRIVACY)} style={st.link}>{t.privacy}</Text>
        </Row>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  logo: { width: 76, height: 76, borderRadius: 22, backgroundColor: C.accent, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 16, marginTop: 4 },
  check: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.good, alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderColor: '#2B3956', borderRadius: R.md, padding: 16, marginBottom: 10, backgroundColor: '#1B2A47' },
  planOn: { borderColor: C.accent },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#5B6A88' },
  badge: { backgroundColor: C.accent, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  link: { color: '#B9C1D4', fontSize: 13, textDecorationLine: 'underline' },
});
