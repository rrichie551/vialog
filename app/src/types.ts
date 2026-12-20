export type DoseUnit = 'mg' | 'mcg' | 'IU' | 'units' | 'mL';
export type Freq =
  | { kind: 'daily' }
  | { kind: 'everyN'; n: number }
  | { kind: 'weekdays'; days: number[] }; // 0 = Sunday

export type SiteId =
  | 'abd-ul' | 'abd-ur' | 'abd-ll' | 'abd-lr'
  | 'thigh-l' | 'thigh-r' | 'arm-l' | 'arm-r' | 'glute-l' | 'glute-r';

export interface Vial {
  total: number;        // amount in the vial/pen, same unit as the dose
  waterMl?: number;     // reconstitution volume (optional)
  opened: string;       // YYYY-MM-DD
  remaining: number;
}

export interface Protocol {
  id: string;
  name: string;
  dose: number;
  unit: DoseUnit;
  freq: Freq;
  time: string;         // HH:MM
  startDate: string;    // YYYY-MM-DD
  color: string;
  active: boolean;
  reminders: boolean;
  vial?: Vial;
  notes?: string;
}

export interface DoseLog {
  id: string;
  protocolId: string;
  name: string;
  dose: number;
  unit: DoseUnit;
  at: string;           // ISO timestamp
  site?: SiteId;
  effects?: string[];
  hunger?: number;      // 1-5 "food noise" self-rating
  notes?: string;
}

export interface WeightLog { id: string; date: string; value: number }

export interface Settings {
  lang: 'en' | 'es';
  weightUnit: 'kg' | 'lb';
  onboarded: boolean;
  disclaimerAccepted: boolean;
  goalWeight?: number;
  devPro?: boolean;
  ugcAsked?: boolean;     // mock entitlement used on web / dev builds only
}

export interface AppState {
  settings: Settings;
  protocols: Protocol[];
  doses: DoseLog[];
  weights: WeightLog[];
}
