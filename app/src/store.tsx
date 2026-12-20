import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, DoseLog, Protocol, Settings, WeightLog } from './types';
import { dictionaries, deviceLang, T } from './i18n';
import { addDays, uid, ymd } from './util';
import { isDueOn } from './schedule';

const KEY = 'vialog.state.v1';

const initial = (): AppState => ({
  settings: { lang: deviceLang(), weightUnit: deviceLang() === 'es' ? 'kg' : 'lb', onboarded: false, disclaimerAccepted: false },
  protocols: [], doses: [], weights: [],
});

interface Ctx extends AppState {
  ready: boolean;
  t: T;
  setSettings: (s: Partial<Settings>) => void;
  upsertProtocol: (p: Protocol) => void;
  deleteProtocol: (id: string) => void;
  logDose: (d: Omit<DoseLog, 'id'>) => void;
  deleteDose: (id: string) => void;
  addWeight: (w: Omit<WeightLog, 'id'>) => void;
  deleteWeight: (id: string) => void;
  loadDemo: () => void;
  resetAll: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(initial);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(raw => {
      if (raw) {
        try {
          const s = JSON.parse(raw) as AppState;
          setState({ ...initial(), ...s, settings: { ...initial().settings, ...s.settings } });
        } catch {}
      }
      loaded.current = true;
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const value = useMemo<Ctx>(() => ({
    ...state,
    ready,
    t: dictionaries[state.settings.lang],
    setSettings: s => setState(p => ({ ...p, settings: { ...p.settings, ...s } })),
    upsertProtocol: pr => setState(p => {
      const exists = p.protocols.some(x => x.id === pr.id);
      return { ...p, protocols: exists ? p.protocols.map(x => (x.id === pr.id ? pr : x)) : [...p.protocols, pr] };
    }),
    deleteProtocol: id => setState(p => ({ ...p, protocols: p.protocols.filter(x => x.id !== id) })),
    logDose: d => setState(p => ({
      ...p,
      doses: [{ ...d, id: uid() }, ...p.doses].sort((a, b) => b.at.localeCompare(a.at)),
      protocols: p.protocols.map(x =>
        x.id === d.protocolId && x.vial && d.unit === x.unit
          ? { ...x, vial: { ...x.vial, remaining: Math.max(0, +(x.vial.remaining - d.dose).toFixed(4)) } }
          : x),
    })),
    deleteDose: id => setState(p => {
      const d = p.doses.find(x => x.id === id);
      return {
        ...p,
        doses: p.doses.filter(x => x.id !== id),
        protocols: p.protocols.map(x =>
          d && x.id === d.protocolId && x.vial && d.unit === x.unit
            ? { ...x, vial: { ...x.vial, remaining: Math.min(x.vial.total, x.vial.remaining + d.dose) } }
            : x),
      };
    }),
    addWeight: w => setState(p => ({ ...p, weights: [...p.weights.filter(x => x.date !== w.date), { ...w, id: uid() }].sort((a, b) => a.date.localeCompare(b.date)) })),
    deleteWeight: id => setState(p => ({ ...p, weights: p.weights.filter(x => x.id !== id) })),
    loadDemo: () => setState(p => ({ ...demoData(p.settings), settings: { ...p.settings, onboarded: true, disclaimerAccepted: true, goalWeight: p.settings.weightUnit === 'kg' ? 82 : 180 } })),
    resetAll: () => setState(p => ({ ...initial(), settings: { ...initial().settings, lang: p.settings.lang } })),
  }), [state, ready]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
};

/** Realistic sample data for demos and store screenshots. Values are illustrative only. */
function demoData(settings: Settings): AppState {
  const today = new Date();
  const start = addDays(today, -62);
  const es = settings.lang === 'es';
  const glp: Protocol = {
    id: 'demo-glp', name: es ? 'Tirzepatida' : 'Tirzepatide', dose: 5, unit: 'mg',
    freq: { kind: 'weekdays', days: [today.getDay()] }, time: '08:00', startDate: ymd(start),
    color: '#FF5A36', active: true, reminders: true,
    vial: { total: 20, waterMl: 2, opened: ymd(addDays(today, -14)), remaining: 20 },
  };
  const b12: Protocol = {
    id: 'demo-b12', name: 'B12', dose: 1000, unit: 'mcg', freq: { kind: 'everyN', n: 3 }, time: '20:30',
    startDate: ymd(addDays(today, -31)), color: '#2F6BFF', active: true, reminders: true,
  };
  const daily: Protocol = {
    id: 'demo-daily', name: es ? 'Medicamento diario' : 'Daily injection', dose: 250, unit: 'mcg', freq: { kind: 'daily' }, time: '07:30',
    startDate: ymd(addDays(today, -20)), color: '#12A87E', active: true, reminders: true,
    vial: { total: 5000, waterMl: 2, opened: ymd(addDays(today, -9)), remaining: 5000 },
  };
  const sites = ['abd-ul', 'abd-ur', 'abd-ll', 'abd-lr', 'thigh-l', 'thigh-r'] as const;
  const effects = [['nausea'], ['none'], ['fatigue'], ['none'], ['none'], ['constipation'], ['none'], ['none'], ['none']];
  const doses: DoseLog[] = [];
  let k = 0;
  for (let i = 62; i >= 0; i--) {
    const d = addDays(today, -i);
    for (const p of [glp, b12, daily]) {
      if (!isDueOn(p, d)) continue;
      if (i === 0 && p.id !== 'demo-daily') continue; // today: only the morning shot is already logged
      if (p.id !== 'demo-glp' && i % 11 === 5) continue; // a few realistic misses
      const at = new Date(d); const [h, m] = p.time.split(':').map(Number); at.setHours(h, m + (k % 20));
      const dose = p.id === 'demo-glp' ? (i > 34 ? 2.5 : 5) : p.dose;
      doses.push({
        id: uid(), protocolId: p.id, name: p.name, dose, unit: p.unit, at: at.toISOString(),
        site: sites[k % sites.length], effects: p.id === 'demo-glp' ? effects[k % effects.length] : undefined,
        hunger: p.id === 'demo-glp' ? Math.max(1, Math.min(5, Math.round(4.6 - (62 - i) / 18 + ((k % 3) - 1) * 0.4))) : undefined,
      });
      if (p.vial && new Date(p.vial.opened) <= d) p.vial.remaining -= dose;
      k++;
    }
  }
  doses.sort((a, b) => b.at.localeCompare(a.at));
  const startW = settings.weightUnit === 'kg' ? 98.4 : 217;
  const weights: WeightLog[] = [];
  for (let i = 63; i >= 0; i -= 3) {
    const prog = (63 - i) / 63;
    const v = startW - (settings.weightUnit === 'kg' ? 8.1 : 17.8) * Math.pow(prog, 0.85) + Math.sin(i) * 0.35;
    weights.push({ id: uid(), date: ymd(addDays(today, -i)), value: +v.toFixed(1) });
  }
  return { settings, protocols: [glp, b12, daily], doses, weights };
}
