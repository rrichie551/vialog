import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Chip, Chips, Done, Dot, Field, Label, Row, Screen } from '../components/ui';
import Icon from '../components/Icon';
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
      <Card style={{ padding: 20 }}>
        {nav.pro ? (
          <Row style={{ justifyContent: 'space-between', gap: 12 }}>
            <Row style={{ gap: 10, flexShrink: 1 }}><Done /><Text style={[font.h3, { flexShrink: 1 }]}>{t.youArePro}</Text></Row>
            {Platform.OS !== 'web' && <Text onPress={() => Linking.openURL(manageUrl)} style={{ color: C.sub, fontSize: 14 }}>{t.manageSub}</Text>}
          </Row>
        ) : (
          <>
            <Text style={font.label}>{t.proTitle}</Text>
            <Text style={[font.h1, { fontSize: 26, lineHeight: 30, marginTop: 4 }]}>{t.proHead}</Text>
            <Text style={[font.sub, { marginTop: 8, marginBottom: 16 }]}>{t.proSettingsBody}</Text>
            <Button small kind="primary" title={t.seePlans} onPress={() => nav.open({ type: 'paywall' })} style={{ alignSelf: 'flex-start' }} />
          </>
        )}
      </Card>

      <Label>{t.medications}</Label>
      <Card style={{ paddingVertical: 4, marginBottom: 22 }}>
        {protocols.length === 0 && <Text style={[font.sub, { paddingVertical: 12 }]}>{t.noProtocols}</Text>}
        {protocols.map((p, i) => (
          <Pressable key={p.id} onPress={() => nav.open({ type: 'protocol', protocol: p })} style={({ pressed }) => [{ paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }, pressed && { opacity: 0.6 }]}>
            <Row style={{ gap: 10 }}>
              <Dot color={p.color} />
              <Text style={[font.body, { flex: 1 }]}>{p.name} · {fmt(p.dose)} {p.unit}{p.active ? '' : ` (${t.paused})`}</Text>
              <Icon name="chevron" size={16} color={C.faint} />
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

      <Card style={{ marginTop: 6 }}>
        <Row style={{ gap: 12, alignItems: 'flex-start' }}>
          <Icon name="lock" size={18} color={C.sub} />
          <Text style={[font.sub, { flex: 1, lineHeight: 19 }]}>{t.aboutData}</Text>
        </Row>
      </Card>
      <Text style={[font.sub, { lineHeight: 19, color: C.faint, marginBottom: 22, marginTop: 4, paddingHorizontal: 4 }]}>{t.disclaimerBody}</Text>

      <View style={{ gap: 10 }}>
        <Button kind="secondary" icon="share" title={t.shareApp} onPress={() => shareApp(t)} />
        <Button kind="secondary" icon="mail" title={t.contact} onPress={() => Linking.openURL(SUPPORT)} />
        <Button kind="ghost" title={t.loadDemo} onPress={() => ask(t.resetConfirm, loadDemo)} />
        <Button kind="danger" title={t.resetAll} onPress={() => ask(t.resetConfirm, resetAll)} />
      </View>
      <Text style={[font.sub, { textAlign: 'center', marginTop: 18, color: C.faint }]}>{t.version} {Constants.expoConfig?.version ?? '1.0.0'}</Text>
    </Screen>
  );
}
