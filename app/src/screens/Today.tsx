import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Done, Dot, Row, Screen } from '../components/ui';
import Icon from '../components/Icon';
import { adherence, isDueOn, nextDue, runsOut, takenOn } from '../schedule';
import { fmt } from '../util';
import { Protocol } from '../types';

export default function Today() {
  const { t, protocols, doses, settings } = useStore();
  const nav = useNav();
  const now = new Date();
  const h = now.getHours();
  const greet = h < 12 ? t.goodMorning : h < 18 ? t.goodAfternoon : t.goodEvening;
  const locale = settings.lang === 'es' ? 'es-MX' : 'en-US';
  const active = protocols.filter(p => p.active);
  const due = active.filter(p => isDueOn(p, now));
  const later = active.filter(p => !isDueOn(p, now))
    .map(p => ({ p, d: nextDue(p, now, false) }))
    .sort((a, b) => (a.d?.getTime() || 0) - (b.d?.getTime() || 0));

  const addMed = () => {
    if (protocols.length >= 1 && !nav.pro) nav.open({ type: 'paywall', reason: t.freeLimit });
    else nav.open({ type: 'protocol' });
  };

  return (
    <Screen eyebrow={now.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })}>
      <Text style={[font.h1, { marginBottom: 22 }]}>{greet}</Text>

      {active.length === 0 && (
        <Card style={{ paddingVertical: 28, paddingHorizontal: 22 }}>
          <Text style={[font.h1, { fontSize: 28, lineHeight: 32 }]}>{t.obTitle1}</Text>
          <Text style={[font.body, { color: C.sub, marginTop: 8, marginBottom: 20 }]}>{t.noProtocols}</Text>
          <Button title={t.addMedication} icon="plus" onPress={addMed} />
        </Card>
      )}

      {due.length > 0 && <Text style={[font.label, { marginBottom: 10 }]}>{t.dueToday}</Text>}
      {due.map(p => <DueCard key={p.id} p={p} />)}

      {later.length > 0 && <Text style={[font.label, { marginTop: 14, marginBottom: 10 }]}>{t.upcoming}</Text>}
      {later.length > 0 && (
        <Card style={{ paddingVertical: 4 }}>
          {later.map(({ p, d }, i) => (
            <Pressable key={p.id} onPress={() => nav.open({ type: 'protocol', protocol: p })}
              style={({ pressed }) => [{ paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }, pressed && { opacity: 0.6 }]}>
              <Row style={{ gap: 12 }}>
                <Dot color={p.color} />
                <View style={{ flex: 1 }}>
                  <Text style={font.h3}>{p.name}</Text>
                  <Text style={font.sub}>{fmt(p.dose)} {p.unit} · {t.next} {d ? d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' }) : '—'} · {p.time}</Text>
                </View>
                <VialPill p={p} />
              </Row>
            </Pressable>
          ))}
        </Card>
      )}

      {active.length > 0 && <Button kind="secondary" icon="plus" title={t.addMedication} onPress={addMed} style={{ marginTop: 8 }} />}
      <Text style={[font.sub, { textAlign: 'center', marginTop: 26, fontSize: 12, color: C.faint }]}>{t.disclaimerShort}</Text>
    </Screen>
  );

  function VialPill({ p }: { p: Protocol }) {
    const r = runsOut(p);
    if (!r) return null;
    const low = r.doses <= 2;
    return (
      <View style={{ backgroundColor: low ? C.warnSoft : C.sunk, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
        <Text style={{ fontSize: 12, fontWeight: '500', color: low ? C.warn : C.sub }}>{r.doses} {t.dosesLeft}</Text>
      </View>
    );
  }

  function DueCard({ p }: { p: Protocol }) {
    const taken = takenOn(doses, p.id, now);
    const adh = adherence(p, doses);
    const r = runsOut(p);
    const last = doses.find(d => d.protocolId === p.id && d.site);
    const low = !!r && r.doses <= 2;
    return (
      <Card style={{ padding: 20 }}>
        <Pressable onPress={() => nav.open({ type: 'protocol', protocol: p })}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Row style={{ gap: 8 }}>
                <Dot color={p.color} />
                <Text style={font.h2}>{p.name}</Text>
              </Row>
              <Text style={[font.sub, { fontSize: 14, marginTop: 3 }]}>{fmt(p.dose)} {p.unit} · {p.time}</Text>
            </View>
            {adh != null && (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={font.num}>{Math.round(adh * 100)}%</Text>
                <Text style={[font.sub, { fontSize: 11 }]}>{t.adherence30}</Text>
              </View>
            )}
          </Row>
        </Pressable>
        {r && p.vial && (
          <View style={{ marginTop: 16 }}>
            <View style={{ height: 4, backgroundColor: C.sunk, borderRadius: 2, overflow: 'hidden' }}>
              <View style={{ width: `${Math.max(3, (p.vial.remaining / p.vial.total) * 100)}%`, height: 4, borderRadius: 2, backgroundColor: low ? C.warn : C.ink }} />
            </View>
            <Text style={[font.sub, { marginTop: 8 }, low && { color: C.warn }]}>
              {fmt(p.vial.remaining)} / {fmt(p.vial.total)} {p.unit} · {r.doses} {t.dosesLeft}
              {r.date ? ` · ${t.runsOut} ${r.date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })}` : ''}
            </Text>
          </View>
        )}
        {last?.site && <Text style={[font.sub, { marginTop: 4 }]}>{t.lastSite}: {t.sites[last.site]}</Text>}
        <View style={{ marginTop: 18 }}>
          {taken ? (
            <Row style={{ justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <Row style={{ gap: 10, flexShrink: 1 }}>
                <Done />
                <Text style={[font.h3, { flexShrink: 1 }]}>{t.logged} {t.at} {new Date(taken.at).toTimeString().slice(0, 5)}</Text>
              </Row>
              <Pressable onPress={() => nav.open({ type: 'dose', protocolId: p.id })} hitSlop={10} style={{ paddingVertical: 4 }}>
                <Row style={{ gap: 4 }}><Icon name="plus" size={14} color={C.sub} /><Text style={{ color: C.sub, fontSize: 13 }}>{t.logExtra}</Text></Row>
              </Pressable>
            </Row>
          ) : (
            <Button title={t.logDose} onPress={() => nav.open({ type: 'dose', protocolId: p.id })} />
          )}
        </View>
      </Card>
    );
  }
}
