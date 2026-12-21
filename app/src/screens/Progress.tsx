import React, { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Field, Label, ProBadge, Row, Screen } from '../components/ui';
import LineChart from '../components/LineChart';
import BodyMap from '../components/BodyMap';
import { fmt, ymd } from '../util';

export default function Progress() {
  const { t, weights, doses, settings, addWeight } = useStore();
  const nav = useNav();
  const { width } = useWindowDimensions();
  const [val, setVal] = useState('');
  const u = settings.weightUnit;
  const cw = Math.min(width, 520) - 76;
  const first = weights[0], last = weights[weights.length - 1];
  const since = Date.now() - 30 * 86400000;
  const recent = doses.filter(d => new Date(d.at).getTime() >= since);
  const effectCounts: Record<string, number> = {};
  recent.forEach(d => (d.effects || []).forEach(e => { if (e !== 'none') effectCounts[e] = (effectCounts[e] || 0) + 1; }));
  const effectList = Object.entries(effectCounts).sort((a, b) => b[1] - a[1]);
  const maxE = Math.max(1, ...effectList.map(e => e[1]));
  const hungerPts = [...doses].filter(d => d.hunger).reverse().map(d => ({ x: new Date(d.at).getTime(), y: d.hunger! }));

  const save = () => {
    const v = parseFloat(val.replace(',', '.'));
    if (v > 0) { addWeight({ date: ymd(new Date()), value: v }); setVal(''); }
  };

  const Locked = ({ children }: { children: React.ReactNode }) => nav.pro ? <>{children}</> : (
    <View>
      <View style={{ opacity: 0.18 }} pointerEvents="none">{children}</View>
      <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' } as any}>
        <ProBadge />
        <Button small title={t.unlock} onPress={() => nav.open({ type: 'paywall' })} style={{ marginTop: 10 }} />
      </View>
    </View>
  );

  return (
    <Screen title={t.tabProgress}>
      <Card>
        <Row style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <Text style={font.h3}>{t.weight}</Text>
          {first && last && (
            <Text style={{ fontWeight: '600', color: last.value <= first.value ? C.good : C.sub, fontSize: 15 }}>
              {last.value - first.value > 0 ? '+' : ''}{fmt(last.value - first.value, 1)} {u}
            </Text>
          )}
        </Row>
        {weights.length >= 2 ? (
          <>
            <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
              <Mini label={t.start} value={`${first.value} ${u}`} />
              <Mini label={t.current} value={`${last.value} ${u}`} />
              {settings.goalWeight ? <Mini label={t.goal} value={`${settings.goalWeight} ${u}`} /> : null}
            </Row>
            <Locked><LineChart width={cw} data={weights.map(w => ({ x: new Date(w.date).getTime(), y: w.value }))} goal={settings.goalWeight} /></Locked>
          </>
        ) : <Text style={[font.sub, { marginBottom: 8 }]}>{t.noData}</Text>}
        <Row style={{ gap: 10, alignItems: 'flex-end', marginTop: 10 }}>
          <View style={{ flex: 1 }}><Field testID="weight-input" label={`${t.addWeight} (${u})`} value={val} onChangeText={setVal} keyboardType="decimal-pad" /></View>
          <Button testID="weight-add" small title={t.add} onPress={save} style={{ marginBottom: 16 }} />
        </Row>
      </Card>

      <Card>
        <Label>{t.siteRotation}</Label>
        <Locked><BodyMap doses={doses} t={t} height={260} /></Locked>
      </Card>

      <Card>
        <Label>{t.effectsSummary}</Label>
        {effectList.length === 0 ? <Text style={font.sub}>{t.noData}</Text> : effectList.map(([e, n]) => (
          <View key={e} style={{ marginBottom: 10 }}>
            <Row style={{ justifyContent: 'space-between' }}><Text style={font.body}>{t.effects[e]}</Text><Text style={font.sub}>{n}×</Text></Row>
            <View style={{ height: 4, backgroundColor: C.sunk, borderRadius: 2, marginTop: 6 }}>
              <View style={{ width: `${(n / maxE) * 100}%`, height: 4, borderRadius: 2, backgroundColor: C.ink }} />
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <Label>{t.hungerTrend} (1–5)</Label>
        {hungerPts.length >= 2 ? <Locked><LineChart width={cw} height={130} data={hungerPts} color={C.sub} /></Locked> : <Text style={font.sub}>{t.noData}</Text>}
      </Card>
    </Screen>
  );
}

const Mini = ({ label, value }: { label: string; value: string }) => (
  <View><Text style={font.label}>{label}</Text><Text style={[font.num, { fontSize: 24, lineHeight: 28, marginTop: 2 }]}>{value}</Text></View>
);
