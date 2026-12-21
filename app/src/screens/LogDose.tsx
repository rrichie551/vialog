import React, { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Chip, Chips, Field, Label, Row } from '../components/ui';
import Sheet from '../components/Sheet';
import BodyMap, { leastRecent } from '../components/BodyMap';
import { maybeAskForReview, maybeAskForUgc } from '../growth';
import { DoseUnit, SiteId } from '../types';

const EFFECTS = ['none', 'nausea', 'fatigue', 'headache', 'constipation', 'reflux', 'site', 'dizzy', 'sleep'];
const num = (s: string) => parseFloat(s.replace(',', '.'));
const pad = (n: number) => String(n).padStart(2, '0');
const localStamp = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

export default function LogDose({ protocolId }: { protocolId: string }) {
  const { t, protocols, doses, logDose, settings, setSettings } = useStore();
  const nav = useNav();
  const p = protocols.find(x => x.id === protocolId);
  const [dose, setDose] = useState(p ? String(p.dose) : '');
  const [unit] = useState<DoseUnit>(p?.unit || 'mg');
  const [site, setSite] = useState<SiteId | undefined>();
  const [effects, setEffects] = useState<string[]>([]);
  const [hunger, setHunger] = useState<number | undefined>();
  const [notes, setNotes] = useState('');
  const [when, setWhen] = useState(localStamp(new Date()));
  const [err, setErr] = useState('');
  const narrow = useWindowDimensions().width < 400;
  if (!p) return null;
  const suggestion = leastRecent(doses);

  const toggle = (e: string) => setEffects(cur =>
    e === 'none' ? (cur.includes('none') ? [] : ['none']) : cur.includes(e) ? cur.filter(x => x !== e) : [...cur.filter(x => x !== 'none'), e]);

  const save = () => {
    const d = num(dose);
    if (!(d > 0)) return setErr(t.enterNumber);
    const m = when.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})$/);
    if (!m) return setErr(t.dateTime);
    const at = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
    logDose({ protocolId: p.id, name: p.name, dose: d, unit, at: at.toISOString(), site, effects: effects.length ? effects : undefined, hunger, notes: notes.trim() || undefined });
    nav.close();
    const total = doses.length + 1;
    maybeAskForReview(total);
    if (maybeAskForUgc(total, !!settings.ugcAsked, t)) setSettings({ ugcAsked: true });
  };

  return (
    <Sheet title={`${t.logDoseFor} · ${p.name}`} onClose={nav.close} closeLabel={t.cancel}
      footer={<>{err ? <Text style={{ color: C.danger, marginBottom: 8 }}>{err}</Text> : null}<Button title={t.save} onPress={save} /></>}>
      <Row style={{ gap: 12, flexDirection: narrow ? 'column' : 'row', alignItems: narrow ? 'stretch' : 'center' }}>
        <View style={{ flex: narrow ? undefined : 1 }}><Field label={`${t.doseAmount} · ${unit}`} value={dose} onChangeText={setDose} keyboardType="decimal-pad" /></View>
        <View style={{ flex: narrow ? undefined : 1.3 }}><Field label={t.when} value={when} onChangeText={setWhen} /></View>
      </Row>

      <Card style={{ marginBottom: 22 }}>
        <Label>{t.injectionSite}</Label>
        <BodyMap doses={doses} selected={site} onSelect={s => setSite(site === s ? undefined : s)} t={t} suggest={suggestion} height={280} />
      </Card>

      <Label>{t.sideEffects}</Label>
      <Chips>{EFFECTS.map(e => <Chip key={e} label={t.effects[e]} active={effects.includes(e)} onPress={() => toggle(e)} color={e === 'none' ? C.good : C.ink} />)}</Chips>

      <Label>{t.hunger}</Label>
      <Row style={{ gap: 8, marginBottom: 6 }}>
        {[1, 2, 3, 4, 5].map(n => (
          <Pressable key={n} onPress={() => setHunger(hunger === n ? undefined : n)}
            style={{ flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: hunger === n ? C.ink : C.card, borderWidth: 1, borderColor: hunger === n ? C.ink : C.lineStrong }}>
            <Text style={{ fontFamily: font.num.fontFamily, fontSize: 22, color: hunger === n ? '#fff' : C.ink }}>{n}</Text>
          </Pressable>
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between', marginBottom: 16 }}>
        <Text style={font.sub}>1 · {t.hungerLow}</Text><Text style={font.sub}>5 · {t.hungerHigh}</Text>
      </Row>
      <Field label={t.notes} value={notes} onChangeText={setNotes} multiline style={{ minHeight: 60 }} />
    </Sheet>
  );
}
