import React from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Dot, ProBadge, Row, Screen } from '../components/ui';
import { fmt, ymd } from '../util';
import { sharePdf, shareCsv } from '../exporter';

export default function History() {
  const store = useStore();
  const { t, doses, protocols, settings, deleteDose } = store;
  const nav = useNav();
  const locale = settings.lang === 'es' ? 'es-MX' : 'en-US';
  const colorOf = (id: string) => protocols.find(p => p.id === id)?.color || C.faint;

  const groups: { day: string; items: typeof doses }[] = [];
  for (const d of doses) {
    const k = ymd(new Date(d.at));
    const g = groups[groups.length - 1];
    if (g && g.day === k) g.items.push(d); else groups.push({ day: k, items: [d] });
  }

  const del = (id: string) => {
    if (Platform.OS === 'web') { if (window.confirm(t.deleteEntry)) deleteDose(id); return; }
    Alert.alert('Vialog', t.deleteEntry, [{ text: t.cancel, style: 'cancel' }, { text: t.delete, style: 'destructive', onPress: () => deleteDose(id) }]);
  };

  return (
    <Screen title={t.history}>
      <Row style={{ gap: 10, marginBottom: 20 }}>
        <Button small kind="secondary" icon={nav.pro ? undefined : 'lock'} style={{ flex: 1.4 }} title={t.exportPdf} onPress={() => nav.requirePro(() => sharePdf(store, t), t.proF5)} />
        <Button small kind="secondary" icon={nav.pro ? undefined : 'lock'} style={{ flex: 1 }} title={t.exportCsv} onPress={() => nav.requirePro(() => shareCsv(store, t), t.proF5)} />
      </Row>
      {doses.length === 0 && <Text style={[font.body, { color: C.sub }]}>{t.noDoses}</Text>}
      {groups.map(g => (
        <View key={g.day}>
          <Text style={[font.label, { marginTop: 8, marginBottom: 8 }]}>
            {new Date(g.day + 'T12:00').toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })}
          </Text>
          <Card style={{ paddingVertical: 4 }}>
            {g.items.map((d, i) => (
              <Pressable key={d.id} onLongPress={() => del(d.id)} delayLongPress={400}
                style={({ pressed }) => [{ paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }, pressed && { opacity: 0.6 }]}>
                <Row style={{ gap: 12 }}>
                  <Dot color={colorOf(d.protocolId)} />
                  <View style={{ flex: 1 }}>
                    <Row style={{ justifyContent: 'space-between' }}>
                      <Text style={font.h3}>{d.name} · {fmt(d.dose)} {d.unit}</Text>
                      <Text style={font.sub}>{new Date(d.at).toTimeString().slice(0, 5)}</Text>
                    </Row>
                    <Text style={font.sub}>
                      {[d.site && t.sites[d.site], ...(d.effects || []).map(e => t.effects[e]), d.hunger && `${t.hunger}: ${d.hunger}/5`].filter(Boolean).join(' · ')}
                    </Text>
                    {d.notes ? <Text style={[font.sub, { fontStyle: 'italic' }]}>“{d.notes}”</Text> : null}
                  </View>
                </Row>
              </Pressable>
            ))}
          </Card>
        </View>
      ))}
    </Screen>
  );
}
