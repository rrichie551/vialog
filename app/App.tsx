import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useFonts } from 'expo-font';
import { InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif/400Regular';
import { StoreProvider, useStore } from './src/store';
import { ModalState, Nav } from './src/nav';
import { C } from './src/theme';
import { initPurchases } from './src/purchases';
import { rescheduleAll } from './src/reminders';
import { SHOW_CALCULATOR } from './src/features';
import Today from './src/screens/Today';
import History from './src/screens/History';
import Calculator from './src/screens/Calculator';
import Progress from './src/screens/Progress';
import SettingsScreen from './src/screens/SettingsScreen';
import Onboarding from './src/screens/Onboarding';
import ProtocolEditor from './src/screens/ProtocolEditor';
import LogDose from './src/screens/LogDose';
import Paywall from './src/screens/Paywall';

type Tab = 'today' | 'log' | 'calc' | 'progress' | 'settings';

// Web-only query params used for previews and store screenshots: ?demo=1&tab=calc&lang=es&modal=paywall
const q = Platform.OS === 'web' && typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

function Icon({ name, color }: { name: Tab; color: string }) {
  const p = { stroke: color, strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {name === 'today' && <><Circle cx={12} cy={12} r={9} {...p} /><Path d="M12 7v5l3 2" {...p} /></>}
      {name === 'log' && <><Rect x={5} y={3} width={14} height={18} rx={3} {...p} /><Path d="M9 8h6M9 12h6M9 16h4" {...p} /></>}
      {name === 'calc' && <><Path d="M4 20l9-9M13 11l3-3 3 3-3 3zM17 4l3 3" {...p} /><Path d="M7 17l-1-1M9 15l-1-1" {...p} /></>}
      {name === 'progress' && <Path d="M4 19V5M4 19h16M7 15l4-4 3 3 5-6" {...p} />}
      {name === 'settings' && <><Circle cx={12} cy={12} r={3} {...p} /><Path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" {...p} /></>}
    </Svg>
  );
}

function Shell() {
  const store = useStore();
  const [fontsLoaded, fontError] = useFonts({ InstrumentSerif_400Regular });
  const fontsReady = fontsLoaded || !!fontError;
  const { t, settings, ready } = store;
  const [tab, setTab] = useState<Tab>((q?.get('tab') as Tab) || 'today');
  const [modal, setModalState] = useState<ModalState>(null);
  // Each opened sheet gets a fresh native modal. Re-presenting the same iOS modal right after
  // another one closed (paywall, then the medication form) left its text fields unable to take typing.
  const [modalKey, setModalKey] = useState(0);
  const openRef = useRef(false);
  const setModal = useCallback((m: ModalState) => {
    if (m && !openRef.current) setModalKey(k => k + 1); // only when opening from closed, not when swapping content
    openRef.current = !!m; setModalState(m);
  }, []);
  const [rcPro, setRcPro] = useState(false);
  const pro = rcPro || !!settings.devPro;

  useEffect(() => { initPurchases().then(setRcPro).catch(() => {}); }, []);

  // Web preview helpers
  useEffect(() => {
    if (!ready || !q) return;
    if (q.get('lang') === 'es' || q.get('lang') === 'en') store.setSettings({ lang: q.get('lang') as any, weightUnit: q.get('lang') === 'es' ? 'kg' : 'lb' });
    if (q.get('demo')) setTimeout(() => store.loadDemo(), 0);
    if (q.get('pro')) store.setSettings({ devPro: q.get('pro') === '1' });
    const m = q.get('modal');
    if (m === 'paywall') setModal({ type: 'paywall' });
    if (m === 'dose') setModal({ type: 'dose', protocolId: 'demo-glp' });
    if (m === 'protocol') setTimeout(() => setModal({ type: 'protocol' }), 50);
  }, [ready]);

  useEffect(() => {
    if (ready) rescheduleAll(store.protocols, t, pro).catch(() => {});
  }, [ready, store.protocols, pro, settings.lang]);

  const requirePro = useCallback((fn: () => void, reason?: string) => {
    if (pro) fn(); else setModal({ type: 'paywall', reason });
  }, [pro, setModal]);

  const nav = useMemo(() => ({
    pro, setPro: (v: boolean) => { setRcPro(v); store.setSettings({ devPro: v }); },
    open: setModal, close: () => setModal(null), requirePro,
  }), [pro, requirePro, setModal, store.setSettings]);

  if (!ready || !fontsReady) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  if (!settings.onboarded) {
    return (
      <Nav.Provider value={nav}>
        <Onboarding />
        <Modal visible={modal?.type === 'paywall'} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModal(null)}>
          <Paywall onDone={() => { setModal(null); store.setSettings({ onboarded: true }); }} />
        </Modal>
      </Nav.Provider>
    );
  }

  const tabs = ([['today', t.tabToday], ['log', t.tabLog], ['calc', t.tabCalc], ['progress', t.tabProgress], ['settings', t.tabSettings]] as [Tab, string][])
    .filter(([k]) => k !== 'calc' || SHOW_CALCULATOR);

  return (
    <Nav.Provider value={nav}>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <View style={{ flex: 1 }}>
          {tab === 'today' && <Today />}
          {tab === 'log' && <History />}
          {tab === 'calc' && SHOW_CALCULATOR && <Calculator />}
          {tab === 'progress' && <Progress />}
          {tab === 'settings' && <SettingsScreen />}
        </View>
        <SafeAreaView edges={['bottom']} style={st.tabbar}>
          {tabs.map(([k, label]) => {
            const active = tab === k;
            return (
              <Pressable key={k} style={st.tab} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: active }}>
                <Icon name={k} color={active ? C.ink : C.faint} />
                <Text style={[st.tabText, { color: active ? C.ink : C.faint }]}>{label}</Text>
              </Pressable>
            );
          })}
        </SafeAreaView>
      </SafeAreaView>
      <Modal key={modalKey} visible={!!modal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModal(null)}>
        {modal?.type === 'protocol' && <ProtocolEditor protocol={modal.protocol} />}
        {modal?.type === 'dose' && <LogDose protocolId={modal.protocolId} />}
        {modal?.type === 'paywall' && <Paywall reason={modal.reason} onDone={() => setModal(null)} />}
      </Modal>
    </Nav.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Shell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const st = StyleSheet.create({
  tabbar: { flexDirection: 'row', backgroundColor: C.bg, borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: C.line, paddingTop: 8 },
  tab: { flex: 1, alignItems: 'center', paddingBottom: 6, gap: 3 },
  tabText: { fontSize: 11, fontWeight: '500', letterSpacing: 0.1 },
});
