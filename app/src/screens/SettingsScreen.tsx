import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Chip, Chips, Dot, Field, Label, Row, Screen } from '../components/ui';
import { manageUrl } from '../purchases';
import { fmt } from '../util';
import { shareApp } from '../growth';

const SUPPORT = 'mailto:support@vialog.app';

export default function SettingsScreen() {
  const { t, settings, setSettings, protocols, loadDemo, resetAll } = useStore();
  const nav = useNav();
  const [goal, setGoal] = useState(settings.goalWeight ? String(settings.goalWeight) : '');

  const ask = (msg: string, ok: () => void) => {
    if (Platform.OS === 'web') { if (window.confirm(msg)) ok(); return; }
    Alert.alert('Vialog', msg, [{ text: t.cancel, style: 'cancel' }, { text: 'OK', style: 'destructive', onPress: ok }]);
  };

  return (
    <Screen title={t.tabSettings}>
      <Card style={{ backgroundColor: nav.pro ? C.goodSoft : C.ink }}>
        {nav.pro ? (
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={[font.h3, { color: C.good }]}>{t.youArePro}</Text>
            {Platform.OS !== 'web' && <Text onPress={() => Linking.openURL(manageUrl)} style={{ color: C.good, textDecorationLine: 'underline' }}>{t.manageSub}</Text>}
          </Row>
        ) : (
          <>
            <Text style={[font.h2, { color: '#fff' }]}>{t.proTitle}</Text>
            <Text style={{ color: '#B9C1D4', marginVertical: 8 }}>{t.proF1} · {t.proF2} · {t.proF5}</Text>
            <Button title={t.startTrial} onPress={() => nav.open({ type: 'paywall' })} />
          </>
        )}
      </Card>

      <Label>{t.medications}</Label>
      <Card style={{ paddingVertical: 6 }}>
        {protocols.length === 0 && <Text style={[font.sub, { paddingVertical: 12 }]}>{t.noProtocols}</Text>}
        {protocols.map((p, i) => (
          <Pressable key={p.id} onPress={() => nav.open({ type: 'protocol', protocol: p })} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
            <Row style={{ gap: 10 }}>
              <Dot color={p.color} />
              <Text style={[font.body, { flex: 1 }]}>{p.name} · {fmt(p.dose)} {p.unit}{p.active ? '' : ` (${t.paused})`}</Text>
              <Text style={{ color: C.faint }}>›</Text>
            </Row>
          </Pressable>
        ))}
      </Card>

      <Label>{t.language}</Label>
      <Chips>
        <Chip label="English" active={settings.lang === 'en'} onPress={() => setSettings({ lang: 'en' })} />
        <Chip label="Español" active={settings.lang === 'es'} onPress={() => setSettings({ lang: 'es' })} />
      </Chips>
      <Label>{t.units}</Label>
      <Chips>
        <Chip label="kg" active={settings.weightUnit === 'kg'} onPress={() => setSettings({ weightUnit: 'kg' })} />
        <Chip label="lb" active={settings.weightUnit === 'lb'} onPress={() => setSettings({ weightUnit: 'lb' })} />
      </Chips>
      <Field label={`${t.goalWeight} (${settings.weightUnit})`} value={goal} keyboardType="decimal-pad"
        onChangeText={s => { setGoal(s); const v = parseFloat(s.replace(',', '.')); setSettings({ goalWeight: v > 0 ? v : undefined }); }} />

      <Card>
        <Text style={[font.sub, { lineHeight: 19 }]}>🔒 {t.aboutData}</Text>
      </Card>
      <Card>
        <Text style={[font.sub, { lineHeight: 19 }]}>{t.disclaimerBody}</Text>
      </Card>

      <View style={{ gap: 10 }}>
        <Button kind="dark" title={t.shareApp} onPress={() => shareApp(t)} />
        <Button kind="secondary" title={t.contact} onPress={() => Linking.openURL(SUPPORT)} />
        <Button kind="ghost" title={t.loadDemo} onPress={() => ask(t.resetConfirm, loadDemo)} />
        <Button kind="danger" title={t.resetAll} onPress={() => ask(t.resetConfirm, resetAll)} />
      </View>
      <Text style={[font.sub, { textAlign: 'center', marginTop: 18 }]}>{t.version} {Constants.expoConfig?.version ?? '1.0.0'}</Text>
    </Screen>
  );
}
