import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { C, font } from '../theme';
import { Row } from './ui';

export default function Sheet({ title, onClose, closeLabel, children, footer }: {
  title: string; onClose: () => void; closeLabel: string; children: React.ReactNode; footer?: React.ReactNode;
}) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Row style={{ justifyContent: 'space-between', padding: 20, paddingTop: 22, paddingBottom: 8 }}>
        <Text style={font.h2}>{title}</Text>
        <Pressable onPress={onClose} hitSlop={16}><Text style={{ color: C.sub, fontSize: 16 }}>{closeLabel}</Text></Pressable>
      </Row>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      {footer ? <View style={{ padding: 20, paddingBottom: 34, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: '#fff' }}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}
