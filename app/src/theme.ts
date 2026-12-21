/**
 * Vialog design tokens. Calm paper, ink and one warm accent used sparingly.
 * Display type is a serif (Instrument Serif); everything else is the platform sans.
 */
export const C = {
  bg: '#F5F2EC',        // warm paper
  card: '#FFFFFF',
  sunk: '#EFEBE3',      // inset surfaces, tracks, skeletons
  ink: '#1A1A1A',
  sub: '#6E6A63',
  faint: '#A9A49A',
  line: '#E6E0D5',      // hairlines
  lineStrong: '#D6CFC2',
  accent: '#FF5A36',    // brand: logo, selection, one highlight per screen
  accentSoft: '#FBE6DE',
  good: '#3D7A5C',      // muted sage
  goodSoft: '#E3EEE6',
  warn: '#B7791F',
  warnSoft: '#F7EDD8',
  danger: '#B4372C',
  dangerSoft: '#F6E2DF',
  blue: '#3B5BDB',
};

export const R = { sm: 12, md: 16, lg: 22 };

export const serif = 'InstrumentSerif_400Regular';

export const font = {
  display: { fontFamily: serif, fontSize: 40, lineHeight: 44, color: C.ink, letterSpacing: -0.4 },
  h1: { fontFamily: serif, fontSize: 34, lineHeight: 38, color: C.ink, letterSpacing: -0.3 },
  h2: { fontSize: 19, fontWeight: '600' as const, color: C.ink, letterSpacing: -0.2 },
  h3: { fontSize: 16, fontWeight: '600' as const, color: C.ink, letterSpacing: -0.1 },
  body: { fontSize: 15, lineHeight: 21, color: C.ink },
  sub: { fontSize: 13, lineHeight: 18, color: C.sub },
  label: { fontSize: 13, fontWeight: '500' as const, color: C.sub },
  num: { fontFamily: serif, fontSize: 30, lineHeight: 34, color: C.ink },
};
