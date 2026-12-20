import React, { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import { useStore } from '../store';
import { C, font } from '../theme';
import { Card, Chip, Chips, Field, Label, Row, Screen } from '../components/ui';
import { MassUnit, reconstitute } from '../calc';
import { fmt } from '../util';

const num = (s: string) => parseFloat(s.replace(',', '.'));

/** U-100 syringe drawing with the fill level. */
function Syringe({ units, capUnits, width }: { units: number; capUnits: number; width: number }) {
  const h = 74, barrelX = 30, barrelW = width - 90;
  const fill = Math.min(1, units / capUnits) * barrelW;
  const major = capUnits <= 30 ? 5 : 10;
  const ticks = [];
  for (let u = 0; u <= capUnits; u += capUnits <= 30 ? 1 : 2) ticks.push(u);
  return (
    <Svg width={width} height={h + 24}>
      <Rect x={barrelX - 18} y={h / 2 - 3} width={18} height={6} fill={C.faint} />
      <Rect x={barrelX} y={12} width={barrelW} height={h - 24} rx={6} fill="#fff" stroke={C.ink} strokeWidth={2} />
      <Rect x={barrelX + 1} y={13} width={Math.max(0, fill - 1)} height={h - 26} rx={5} fill={C.accent} opacity={0.85} />
      {ticks.map(u => {
        const x = barrelX + (u / capUnits) * barrelW;
        const isMajor = u % major === 0;
        return (
          <React.Fragment key={u}>
            <Line x1={x} x2={x} y1={12} y2={12 + (isMajor ? 16 : 8)} stroke={C.ink} strokeWidth={isMajor ? 1.5 : 0.8} />
            {isMajor && <SvgText fontFamily="Helvetica, Arial, sans-serif" x={x} y={h + 8} fontSize={10} fill={C.sub} textAnchor="middle">{u}</SvgText>}
          </React.Fragment>
        );
      })}
      <Rect x={barrelX + barrelW} y={h / 2 - 12} width={8} height={24} fill={C.ink} />
      <Rect x={barrelX + barrelW + 8} y={h / 2 - 3} width={44} height={6} fill={C.ink} />
      <Rect x={barrelX + barrelW + 48} y={h / 2 - 16} width={6} height={32} rx={2} fill={C.ink} />
    </Svg>
  );
}

export default function Calculator() {
  const { t } = useStore();
  const { width } = useWindowDimensions();
  // Fields start empty: the calculator never proposes an amount. Example values only appear in demo/screenshot mode.
  const demo = !!useStore().protocols.find(p => p.id.startsWith('demo-'));
  const [vial, setVial] = useState(demo ? '10' : '');
  const [vialUnit, setVialUnit] = useState<MassUnit>('mg');
  const [water, setWater] = useState(demo ? '2' : '');
  const [dose, setDose] = useState(demo ? '1.5' : '');
  const [doseUnit, setDoseUnit] = useState<MassUnit>('mg');
  const [syr, setSyr] = useState(0.5);
  const r = reconstitute({ vialAmount: num(vial), vialUnit, waterMl: num(water), dose: num(dose), doseUnit, syringeMl: syr });
  const w = Math.min(width, 520) - 76;

  return (
    <Screen title={t.tabCalc}>
      <Text style={[font.sub, { marginTop: -8, marginBottom: 16, fontSize: 14 }]}>{t.calcSub}</Text>
      <Card>
        <Row style={{ gap: 12, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field testID="calc-vial" label={t.vialAmount} value={vial} placeholder="10" onChangeText={setVial} keyboardType="decimal-pad" /></View>
          <View style={{ marginBottom: 14 }}><Chips>
            <Chip label="mg" active={vialUnit === 'mg'} onPress={() => setVialUnit('mg')} />
            <Chip label="mcg" active={vialUnit === 'mcg'} onPress={() => setVialUnit('mcg')} />
          </Chips></View>
        </Row>
        <Field testID="calc-water" label={`${t.water} (mL)`} value={water} placeholder="2" onChangeText={setWater} keyboardType="decimal-pad" />
        <Row style={{ gap: 12, alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}><Field testID="calc-dose" label={t.desiredDose} value={dose} placeholder="0" onChangeText={setDose} keyboardType="decimal-pad" /></View>
          <View style={{ marginBottom: 14 }}><Chips>
            <Chip label="mg" active={doseUnit === 'mg'} onPress={() => setDoseUnit('mg')} />
            <Chip label="mcg" active={doseUnit === 'mcg'} onPress={() => setDoseUnit('mcg')} />
          </Chips></View>
        </Row>
        <Label>{t.syringe}</Label>
        <Chips>{[0.3, 0.5, 1].map(s => <Chip key={s} label={`${s} mL · ${s * 100}u`} active={syr === s} onPress={() => setSyr(s)} color={C.ink} />)}</Chips>
      </Card>

      <Card style={{ backgroundColor: C.ink }}>
        {r ? (
          <>
            <Text style={[font.label, { color: '#B9C1D4' }]}>{t.drawTo}</Text>
            <Row style={{ alignItems: 'flex-end', gap: 8 }}>
              <Text testID="calc-units" style={{ color: '#fff', fontSize: 56, fontWeight: '800', letterSpacing: -1 }}>{fmt(r.units, 1)}</Text>
              <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 }}>{t.unitsLbl}</Text>
            </Row>
            <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 8, marginVertical: 10, alignItems: 'center' }}>
              <Syringe units={r.units} capUnits={syr * 100} width={w} />
            </View>
            {r.fillsSyringe && <Text style={{ color: C.warn, fontWeight: '700', marginBottom: 8 }}>{t.overSyringe}</Text>}
            <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
              <Stat label={t.concentration} value={`${fmt(r.concentrationMgPerMl, 3)} mg/mL`} />
              <Stat label={t.volume} value={`${fmt(r.volumeMl, 3)} mL`} />
              <Stat label={t.perVial} value={fmt(r.dosesPerVial, 1)} />
            </Row>
          </>
        ) : <Text style={{ color: '#B9C1D4' }}>{t.calcEmpty}</Text>}
      </Card>
      <Text style={[font.sub, { textAlign: 'center', fontSize: 12 }]}>{t.disclaimerShort}</Text>
    </Screen>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <View>
    <Text style={{ color: '#8C96AD', fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>{label}</Text>
    <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700', marginTop: 2 }}>{value}</Text>
  </View>
);
