import React, { useId, useState } from 'react';
import { InputAccessoryView, Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle, ScrollView } from 'react-native';
import { C, R, font } from '../theme';
import Icon, { IconName } from './Icon';

export const Card = ({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) => (
  <View style={[s.card, style as any]}>{children}</View>
);

type Kind = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dark' | 'accent';

export const Button = ({ title, onPress, kind = 'primary', disabled, style, small, testID, icon }: {
  testID?: string; title: string; onPress: () => void; kind?: Kind; disabled?: boolean; style?: ViewStyle; small?: boolean; icon?: IconName;
}) => {
  const bg = { primary: C.ink, dark: C.ink, accent: C.accent, secondary: 'transparent', ghost: 'transparent', danger: 'transparent' }[kind];
  const fg = { primary: '#fff', dark: '#fff', accent: '#fff', secondary: C.ink, ghost: C.sub, danger: C.danger }[kind];
  const border = kind === 'secondary' ? C.lineStrong : 'transparent';
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.btn, small && s.btnSm, { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.4 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }, pressed && kind !== 'ghost' && kind !== 'danger' && { opacity: 0.88 }, style]}>
      {icon ? <Icon name={icon} size={small ? 16 : 18} color={fg} stroke={2} /> : null}
      <Text style={[s.btnText, small && { fontSize: 14 }, { color: fg }]}>{title}</Text>
    </Pressable>
  );
};

export const Chip = ({ label, active, onPress, color = C.ink }: { label: string; active?: boolean; onPress?: () => void; color?: string }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }}
    style={({ pressed }) => [s.chip, active && { backgroundColor: color, borderColor: color }, pressed && { opacity: 0.8 }]}>
    <Text style={[s.chipText, active && { color: '#fff' }]}>{label}</Text>
  </Pressable>
);

export const Chips = ({ children }: { children: React.ReactNode }) => <View style={s.chips}>{children}</View>;

export const Field = ({ label, hint, ...p }: TextInputProps & { label: string; hint?: string }) => {
  const [focus, setFocus] = useState(false);
  // iOS number pads have no return key: give every field a small bar with a done button
  const accId = 'kbd-' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const ios = Platform.OS === 'ios';
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={[font.label, { marginBottom: 7 }]}>{label}</Text>
      <TextInput placeholderTextColor={C.faint} selectionColor={C.accent} inputAccessoryViewID={ios ? accId : undefined} {...p}
        onFocus={e => { setFocus(true); p.onFocus?.(e); }} onBlur={e => { setFocus(false); p.onBlur?.(e); }}
        style={[s.input, focus && { borderColor: C.ink }, p.style]} />
      {hint ? <Text style={[font.sub, { marginTop: 5 }]}>{hint}</Text> : null}
      {ios ? (
        <InputAccessoryView nativeID={accId}>
          <View style={s.kbdBar}>
            <Pressable testID="kbd-done" accessibilityRole="button" accessibilityLabel="Done" hitSlop={10}
              onPress={() => Keyboard.dismiss()} style={s.kbdDone}>
              <Icon name="check" size={18} color="#fff" />
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </View>
  );
};

export const Label = ({ children, style }: { children: React.ReactNode; style?: any }) => <Text style={[font.label, { marginBottom: 10 }, style]}>{children}</Text>;

export const Row = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>
);

export const Screen = ({ children, title, right, eyebrow }: { children: React.ReactNode; title?: string; right?: React.ReactNode; eyebrow?: string }) => (
  <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
    {eyebrow ? <Text style={[font.sub, { marginBottom: 2 }]}>{eyebrow}</Text> : null}
    {title ? <Row style={{ justifyContent: 'space-between', marginBottom: 22 }}><Text style={font.h1}>{title}</Text>{right}</Row> : null}
    {children}
  </ScrollView>
);

export const Dot = ({ color, size = 8 }: { color: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />
);

export const ProBadge = () => (
  <View style={{ borderColor: C.lineStrong, borderWidth: 1, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 1 }}>
    <Text style={{ color: C.sub, fontSize: 10, fontWeight: '600', letterSpacing: 0.6 }}>PRO</Text>
  </View>
);

/** A quiet round check mark used for "done" states. */
export const Done = ({ size = 22 }: { size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.good, alignItems: 'center', justifyContent: 'center' }}>
    <Icon name="check" size={size * 0.62} color="#fff" stroke={2.5} />
  </View>
);

const s = StyleSheet.create({
  kbdBar: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: C.sunk, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.lineStrong },
  kbdDone: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  screen: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 120, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 18, marginBottom: 12, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: C.line },
  btn: { flexDirection: 'row', gap: 8, borderRadius: 999, borderWidth: 1, paddingVertical: 15, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  btnSm: { paddingVertical: 9, paddingHorizontal: 16 },
  btnText: { fontSize: 16, fontWeight: '600', letterSpacing: -0.1 },
  chip: { borderWidth: 1, borderColor: C.lineStrong, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 15, backgroundColor: C.card },
  chipText: { fontSize: 14, fontWeight: '500', color: C.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.lineStrong, borderRadius: R.sm, paddingHorizontal: 14, paddingVertical: 13, fontSize: 16, color: C.ink },
});
