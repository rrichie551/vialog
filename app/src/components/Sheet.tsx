import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { C, font } from '../theme';
import { Row } from './ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Sheet({ title, onClose, closeLabel, children, footer }: {
  title: string; onClose: () => void; closeLabel: string; children: React.ReactNode; footer?: React.ReactNode;
}) {
  // Android draws modals edge-to-edge: keep the header and footer clear of the system bars.
  const insets = useSafeAreaInsets();
  const top = Platform.OS === 'android' ? insets.top : 0;
  const bottom = Platform.OS === 'android' ? Math.max(20, insets.bottom + 12) : 34;
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Row style={{ justifyContent: 'space-between', gap: 12, padding: 20, paddingTop: 22 + top, paddingBottom: 10 }}>
        <Text style={[font.h1, { fontSize: 28, lineHeight: 32, flexShrink: 1 }]} numberOfLines={2}>{title}</Text>
        <Pressable onPress={onClose} hitSlop={16} accessibilityRole="button" style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: C.line }}><Text style={{ color: C.sub, fontSize: 15 }}>{closeLabel}</Text></Pressable>
      </Row>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">{children}</ScrollView>
      {footer ? <View style={{ padding: 20, paddingBottom: bottom, borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: C.line, backgroundColor: C.bg }}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}
