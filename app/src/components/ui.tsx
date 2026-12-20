import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle, ScrollView } from 'react-native';
import { C, R, font } from '../theme';

export const Card = ({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) => (
  <View style={[s.card, style as any]}>{children}</View>
);

export const Button = ({ title, onPress, kind = 'primary', disabled, style, small, testID }: {
  testID?: string; title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark'; disabled?: boolean; style?: ViewStyle; small?: boolean;
}) => {
  const bg = { primary: C.accent, secondary: C.accentSoft, ghost: 'transparent', danger: '#FDE2E1', dark: C.ink }[kind];
  const fg = { primary: '#fff', secondary: C.accent, ghost: C.sub, danger: '#C92A2A', dark: '#fff' }[kind];
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.btn, small && s.btnSm, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 }, style]}>
      <Text style={[s.btnText, small && { fontSize: 14 }, { color: fg }]}>{title}</Text>
    </Pressable>
  );
};

export const Chip = ({ label, active, onPress, color = C.accent }: { label: string; active?: boolean; onPress?: () => void; color?: string }) => (
  <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: color, borderColor: color }]}>
    <Text style={[s.chipText, active && { color: '#fff' }]}>{label}</Text>
  </Pressable>
);

export const Chips = ({ children }: { children: React.ReactNode }) => <View style={s.chips}>{children}</View>;

export const Field = ({ label, hint, ...p }: TextInputProps & { label: string; hint?: string }) => (
  <View style={{ marginBottom: 14 }}>
    <Text style={[font.label, { marginBottom: 6 }]}>{label}</Text>
    <TextInput placeholderTextColor={C.faint} {...p} style={[s.input, p.style]} />
    {hint ? <Text style={[font.sub, { marginTop: 4 }]}>{hint}</Text> : null}
  </View>
);

export const Label = ({ children, style }: { children: React.ReactNode; style?: any }) => <Text style={[font.label, { marginBottom: 8 }, style]}>{children}</Text>;

export const Row = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>
);

export const Screen = ({ children, title, right }: { children: React.ReactNode; title?: string; right?: React.ReactNode }) => (
  <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
    {title ? <Row style={{ justifyContent: 'space-between', marginBottom: 16 }}><Text style={font.h1}>{title}</Text>{right}</Row> : null}
    {children}
  </ScrollView>
);

export const Dot = ({ color, size = 10 }: { color: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />
);

export const ProBadge = () => (
  <View style={{ backgroundColor: C.ink, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 }}>PRO</Text>
  </View>
);

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 18, marginBottom: 14, shadowColor: '#14213D', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  btn: { borderRadius: 999, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  btnSm: { paddingVertical: 9, paddingHorizontal: 16 },
  btnText: { fontSize: 16, fontWeight: '700' },
  chip: { borderWidth: 1.5, borderColor: C.line, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, backgroundColor: '#fff' },
  chipText: { fontSize: 14, fontWeight: '600', color: C.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: C.line, borderRadius: R.sm, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: C.ink },
});
