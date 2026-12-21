import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, font } from '../theme';
import { Button, Chip, Chips, Label } from '../components/ui';
import Logo from '../components/Logo';

function Art({ i }: { i: number }) {
  const s = { stroke: C.ink, strokeWidth: 2.25, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={220} height={170} viewBox="0 0 220 170">
      <Circle cx={110} cy={85} r={80} fill={C.sunk} />
      {i === 0 && <>
        <Rect x={62} y={40} width={96} height={96} rx={18} {...s} fill="#fff" />
        <Path d="M80 70h40M80 88h56M80 106h30" {...s} />
        <Circle cx={146} cy={50} r={18} fill={C.good} />
        <Path d="M138 50l6 6 10-11" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>}
      {i === 1 && <>
        <Rect x={92} y={20} width={36} height={12} rx={4} fill={C.ink} />
        <Path d="M96 38h28v80a14 14 0 0 1-28 0z" {...s} fill="#fff" />
        <Path d="M96 88h28v30a14 14 0 0 1-28 0z" fill={C.accent} />
        <Path d="M96 38h28v80a14 14 0 0 1-28 0z" {...s} />
        <Path d="M136 88h22M136 62h14M136 112h14" {...s} stroke={C.sub} />
      </>}
      {i === 2 && <>
        <Rect x={78} y={30} width={64} height={110} rx={14} {...s} fill="#fff" />
        <Rect x={98} y={78} width={24} height={20} rx={4} fill={C.accent} />
        <Path d="M102 78v-8a8 8 0 0 1 16 0v8" {...s} />
      </>}
    </Svg>
  );
}

export default function Onboarding() {
  const { t, settings, setSettings } = useStore();
  const nav = useNav();
  const [step, setStep] = useState(0);
  const slides = [[t.obTitle1, t.obBody1], [t.obTitle2, t.obBody2], [t.obTitle3, t.obBody3]];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1, padding: 24, justifyContent: 'space-between', maxWidth: 520, width: '100%', alignSelf: 'center' }}>
        {step === 0 && (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <View style={{ marginBottom: 40 }}>
              <Logo size={56} />
              <Text style={[font.display, { fontSize: 52, lineHeight: 56, marginTop: 28 }]}>{t.appName}</Text>
              <Text style={[font.body, { fontSize: 18, lineHeight: 25, color: C.sub, marginTop: 6 }]}>{t.tagline}</Text>
            </View>
            <Label>{t.obLangQ}</Label>
            <Chips>
              <Chip label="English" active={settings.lang === 'en'} onPress={() => setSettings({ lang: 'en' })} />
              <Chip label="Español" active={settings.lang === 'es'} onPress={() => setSettings({ lang: 'es' })} />
            </Chips>
            <Label>{t.obUnitsQ}</Label>
            <Chips>
              <Chip label="kg" active={settings.weightUnit === 'kg'} onPress={() => setSettings({ weightUnit: 'kg' })} />
              <Chip label="lb" active={settings.weightUnit === 'lb'} onPress={() => setSettings({ weightUnit: 'lb' })} />
            </Chips>
          </View>
        )}
        {step >= 1 && step <= 3 && (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Art i={step - 1} />
            <Text style={[font.display, { textAlign: 'center', marginTop: 32 }]}>{slides[step - 1][0]}</Text>
            <Text style={[font.body, { textAlign: 'center', color: C.sub, marginTop: 14, fontSize: 17, lineHeight: 25, maxWidth: 380 }]}>{slides[step - 1][1]}</Text>
          </View>
        )}
        {step === 4 && (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={[font.display, { marginBottom: 16 }]}>{t.disclaimerTitle}</Text>
            <Text style={[font.body, { lineHeight: 25, color: C.sub, fontSize: 16 }]}>{t.disclaimerBody}</Text>
          </View>
        )}
        <View>
          <View style={st.dots}>{[0, 1, 2, 3, 4].map(i => <View key={i} style={[st.dot, i === step && st.dotOn]} />)}</View>
          {step < 4 ? (
            <Button title={step === 0 ? t.getStarted : t.continue} onPress={() => setStep(step + 1)} />
          ) : (
            <Button title={t.disclaimerAccept} onPress={() => {
              setSettings({ disclaimerAccepted: true });
              // Soft paywall at the end of onboarding (dismissable). Closing it finishes onboarding.
              nav.open({ type: 'paywall' });
            }} />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 18 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.lineStrong },
  dotOn: { width: 18, backgroundColor: C.ink },
});
