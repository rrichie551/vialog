import React, { useState } from 'react';
import { Alert, Platform, Pressable, Switch, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Card, Chip, Chips, Field, Label, ProBadge, Row } from '../components/ui';
import Sheet from '../components/Sheet';
import { DoseUnit, Freq, Protocol } from '../types';
import { COLORS, uid, ymd } from '../util';
import { requestPermission } from '../reminders';

const UNITS: DoseUnit[] = ['mg', 'mcg', 'IU', 'units', 'mL'];
const num = (s: string) => parseFloat(s.replace(',', '.'));

const confirm = (msg: string, ok: () => void) => {
  if (Platform.OS === 'web') { if (window.confirm(msg)) ok(); return; }
  Alert.alert('Vialog', msg, [{ text: 'Cancel', style: 'cancel' }, { text: 'OK', style: 'destructive', onPress: ok }]);
};

export default function ProtocolEditor({ protocol }: { protocol?: Protocol }) {
  const { t, upsertProtocol, deleteProtocol, protocols, settings } = useStore();
  const nav = useNav();
  const isNew = !protocol;
  const [name, setName] = useState(protocol?.name || '');
  const [dose, setDose] = useState(protocol ? String(protocol.dose) : '');
  const [unit, setUnit] = useState<DoseUnit>(protocol?.unit || 'mg');
  const [freq, setFreq] = useState<Freq>(protocol?.freq || { kind: 'weekdays', days: [new Date().getDay()] });
  const [time, setTime] = useState(protocol?.time || '08:00');
  const [startDate, setStartDate] = useState(protocol?.startDate || ymd(new Date()));
  const [color, setColor] = useState(protocol?.color || COLORS[protocols.length % COLORS.length]);
  const [reminders, setReminders] = useState(protocol?.reminders ?? false);
  const [trackVial, setTrackVial] = useState(!!protocol?.vial);
  const [vTotal, setVTotal] = useState(protocol?.vial ? String(protocol.vial.total) : '');
  const [vWater, setVWater] = useState(protocol?.vial?.waterMl ? String(protocol.vial.waterMl) : '');
  const [vOpened, setVOpened] = useState(protocol?.vial?.opened || ymd(new Date()));
  const [vRemain, setVRemain] = useState(protocol?.vial ? String(protocol.vial.remaining) : '');
  const [notes, setNotes] = useState(protocol?.notes || '');
  const [err, setErr] = useState('');

  const presets = settings.lang === 'es' ? ['Semaglutida', 'Tirzepatida', 'Liraglutida', 'B12'] : ['Semaglutide', 'Tirzepatide', 'Liraglutide', 'B12'];

  const save = () => {
    const d = num(dose);
    if (!name.trim()) return setErr(`${t.name}: ${t.required}`);
    if (!(d > 0)) return setErr(`${t.doseAmount}: ${t.enterNumber}`);
    if (!/^\d{1,2}:\d{2}$/.test(time)) return setErr(`${t.time}: HH:MM`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return setErr(`${t.startDate}: YYYY-MM-DD`);
    let vial: Protocol['vial'];
    if (trackVial) {
      const tot = num(vTotal);
      if (!(tot > 0)) return setErr(`${t.vialTotal}: ${t.enterNumber}`);
      const rem = vRemain ? num(vRemain) : tot;
      vial = { total: tot, waterMl: vWater ? num(vWater) : undefined, opened: vOpened, remaining: Math.min(tot, isFinite(rem) ? rem : tot) };
    }
    if (freq.kind === 'weekdays' && freq.days.length === 0) return setErr(`${t.frequency}: ${t.required}`);
    upsertProtocol({
      id: protocol?.id || uid(), name: name.trim(), dose: d, unit, freq, time: time.padStart(5, '0'), startDate, color,
      active: protocol?.active ?? true, reminders, vial, notes: notes.trim() || undefined,
    });
    nav.close();
  };

  const toggleDay = (i: number) => {
    if (freq.kind !== 'weekdays') return;
    const days = freq.days.includes(i) ? freq.days.filter(x => x !== i) : [...freq.days, i].sort();
    setFreq({ kind: 'weekdays', days });
  };

  return (
    <Sheet title={isNew ? t.newMedication : t.editMedication} onClose={nav.close} closeLabel={t.cancel}
      footer={<>
        {err ? <Text style={{ color: C.danger, marginBottom: 10 }}>{err}</Text> : null}
        <Button title={t.save} onPress={save} />
      </>}>
      <Field testID="med-name" label={t.name} value={name} onChangeText={setName} placeholder={t.namePh} />
      <Chips>{presets.map(p => <Chip key={p} label={p} active={name === p} onPress={() => setName(p)} color={C.ink} />)}</Chips>

      <Row style={{ gap: 12, alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}><Field testID="med-dose" label={t.doseAmount} value={dose} onChangeText={setDose} keyboardType="decimal-pad" placeholder="0" /></View>
      </Row>
      <Label>{t.unit}</Label>
      <Chips>{UNITS.map(u => <Chip key={u} label={u} active={unit === u} onPress={() => setUnit(u)} />)}</Chips>

      <Label>{t.frequency}</Label>
      <Chips>
        <Chip label={t.weekly} active={freq.kind === 'weekdays'} onPress={() => setFreq({ kind: 'weekdays', days: [new Date().getDay()] })} />
        <Chip label={t.daily} active={freq.kind === 'daily'} onPress={() => setFreq({ kind: 'daily' })} />
        <Chip label={t.everyN} active={freq.kind === 'everyN'} onPress={() => setFreq({ kind: 'everyN', n: 2 })} />
      </Chips>
      {freq.kind === 'weekdays' && (
        <Chips>{t.weekdaysShort.map((d, i) => <Chip key={i} label={d} active={freq.days.includes(i)} onPress={() => toggleDay(i)} color={C.ink} />)}</Chips>
      )}
      {freq.kind === 'everyN' && (
        <Field label={t.everyNDays} value={String(freq.n)} keyboardType="number-pad"
          onChangeText={s => setFreq({ kind: 'everyN', n: Math.max(1, parseInt(s) || 1) })} />
      )}
      <Row style={{ gap: 12 }}>
        <View style={{ flex: 1 }}><Field label={t.time} value={time} onChangeText={setTime} placeholder="08:00" /></View>
        <View style={{ flex: 1 }}><Field label={t.startDate} value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" /></View>
      </Row>
      <Chips>{COLORS.map(c => (
        <Pressable key={c} onPress={() => setColor(c)} style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c, borderWidth: color === c ? 3 : 0, borderColor: C.ink }} />
      ))}</Chips>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row style={{ gap: 8 }}><Text style={font.h3}>{t.reminders}</Text>{!nav.pro && <ProBadge />}</Row>
          <Switch value={reminders && nav.pro} trackColor={{ true: C.ink }} onValueChange={v => nav.requirePro(async () => {
            if (v) await requestPermission();
            setReminders(v);
          })} />
        </Row>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row style={{ gap: 8, flex: 1 }}><Text style={[font.h3, { flexShrink: 1 }]}>{t.trackVial}</Text>{!nav.pro && <ProBadge />}</Row>
          <Switch testID="vial-switch" value={trackVial} trackColor={{ true: C.ink }} onValueChange={v => (v ? nav.requirePro(() => setTrackVial(true), t.proF3) : setTrackVial(false))} />
        </Row>
        {trackVial && (
          <View style={{ marginTop: 14 }}>
            <Row style={{ gap: 12 }}>
              <View style={{ flex: 1 }}><Field testID="vial-total" label={`${t.vialTotal} (${unit})`} value={vTotal} onChangeText={setVTotal} keyboardType="decimal-pad" /></View>
              <View style={{ flex: 1 }}><Field label={`${t.remaining} (${unit})`} value={vRemain} onChangeText={setVRemain} keyboardType="decimal-pad" placeholder={vTotal} /></View>
            </Row>
            <Row style={{ gap: 12 }}>
              <View style={{ flex: 1 }}><Field label={t.waterMl} value={vWater} onChangeText={setVWater} keyboardType="decimal-pad" /></View>
              <View style={{ flex: 1 }}><Field label={t.openedOn} value={vOpened} onChangeText={setVOpened} /></View>
            </Row>
            {!isNew && <Button small kind="secondary" title={t.newVial} onPress={() => { setVRemain(vTotal); setVOpened(ymd(new Date())); }} />}
          </View>
        )}
      </Card>

      <Field label={t.notes} value={notes} onChangeText={setNotes} multiline style={{ minHeight: 70 }} />

      {!isNew && (
        <Row style={{ gap: 10 }}>
          <Button small kind="secondary" style={{ flex: 1 }} title={protocol!.active ? t.archive : t.unarchive}
            onPress={() => { upsertProtocol({ ...protocol!, active: !protocol!.active }); nav.close(); }} />
          <Button small kind="danger" style={{ flex: 1 }} title={t.delete}
            onPress={() => confirm(t.delete + '?', () => { deleteProtocol(protocol!.id); nav.close(); })} />
        </Row>
      )}
    </Sheet>
  );
}
