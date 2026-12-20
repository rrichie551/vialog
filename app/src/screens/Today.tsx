import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Dot, Row, Screen } from '../components/ui';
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
    <Screen>
      <Text style={font.sub}>{now.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
      <Text style={[font.h1, { marginBottom: 18 }]}>{greet}</Text>

      {active.length === 0 && (
        <Card style={{ alignItems: 'center', paddingVertical: 32 }}>
          <Text style={[font.body, { color: C.sub, textAlign: 'center', marginBottom: 16 }]}>{t.noProtocols}</Text>
          <Button title={`+ ${t.addMedication}`} onPress={addMed} />
        </Card>
      )}

      {due.length > 0 && <Text style={[font.label, { marginBottom: 10 }]}>{t.dueToday}</Text>}
      {due.map(p => <DueCard key={p.id} p={p} />)}

      {later.length > 0 && <Text style={[font.label, { marginTop: 10, marginBottom: 10 }]}>{t.upcoming}</Text>}
      {later.map(({ p, d }) => (
        <Pressable key={p.id} onPress={() => nav.open({ type: 'protocol', protocol: p })}>
          <Card style={{ paddingVertical: 14 }}>
            <Row style={{ gap: 12 }}>
              <Dot color={p.color} size={12} />
              <View style={{ flex: 1 }}>
                <Text style={font.h3}>{p.name}</Text>
                <Text style={font.sub}>{fmt(p.dose)} {p.unit} · {t.next}: {d ? d.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' }) : '—'} · {p.time}</Text>
              </View>
              <VialPill p={p} />
            </Row>
          </Card>
        </Pressable>
      ))}

      {active.length > 0 && <Button kind="secondary" title={`+ ${t.addMedication}`} onPress={addMed} style={{ marginTop: 6 }} />}
      <Text style={[font.sub, { textAlign: 'center', marginTop: 22, fontSize: 12 }]}>{t.disclaimerShort}</Text>
    </Screen>
  );

  function VialPill({ p }: { p: Protocol }) {
    const r = runsOut(p);
    if (!r) return null;
    const low = r.doses <= 2;
    return (
      <View style={{ backgroundColor: low ? '#FFF2D6' : C.goodSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: low ? '#A86500' : C.good }}>{r.doses} {t.dosesLeft}</Text>
      </View>
    );
  }

  function DueCard({ p }: { p: Protocol }) {
    const taken = takenOn(doses, p.id, now);
    const adh = adherence(p, doses);
    const r = runsOut(p);
    const last = doses.find(d => d.protocolId === p.id && d.site);
    return (
      <Card style={{ borderLeftWidth: 5, borderLeftColor: p.color }}>
        <Pressable onPress={() => nav.open({ type: 'protocol', protocol: p })}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={font.h2}>{p.name}</Text>
              <Text style={[font.sub, { fontSize: 15, marginTop: 2 }]}>{fmt(p.dose)} {p.unit} · {p.time}</Text>
            </View>
            {adh != null && (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>{Math.round(adh * 100)}%</Text>
                <Text style={[font.sub, { fontSize: 11 }]}>{t.adherence30}</Text>
              </View>
            )}
          </Row>
        </Pressable>
        {r && p.vial && (
          <View style={{ marginTop: 14 }}>
            <View style={{ height: 8, backgroundColor: C.bg, borderRadius: 4, overflow: 'hidden' }}>
              <View style={{ width: `${Math.max(3, (p.vial.remaining / p.vial.total) * 100)}%`, height: 8, backgroundColor: r.doses <= 2 ? C.warn : C.good }} />
            </View>
            <Text style={[font.sub, { marginTop: 6 }]}>
              {fmt(p.vial.remaining)} / {fmt(p.vial.total)} {p.unit} · {r.doses} {t.dosesLeft}
              {r.date ? ` · ${t.runsOut} ${r.date.toLocaleDateString(settings.lang === 'es' ? 'es-MX' : 'en-US', { month: 'short', day: 'numeric' })}` : ''}
            </Text>
          </View>
        )}
        {last?.site && <Text style={[font.sub, { marginTop: 8 }]}>{t.lastSite}: {t.sites[last.site]}</Text>}
        <View style={{ marginTop: 14 }}>
          {taken ? (
            <View style={{ gap: 8 }}>
              <Row style={{ gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.good, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text>
                </View>
                <Text style={[font.h3, { color: C.good, flexShrink: 1 }]}>{t.logged} {t.at} {new Date(taken.at).toTimeString().slice(0, 5)}</Text>
              </Row>
              <Text onPress={() => nav.open({ type: 'dose', protocolId: p.id })} style={{ color: C.sub, fontSize: 13, textDecorationLine: 'underline', paddingVertical: 4 }}>+ {t.logExtra}</Text>
            </View>
          ) : (
            <Button title={t.logDose} onPress={() => nav.open({ type: 'dose', protocolId: p.id })} />
          )}
        </View>
      </Card>
    );
  }
}
