export const C = {
  bg: '#F6F4EF',
  card: '#FFFFFF',
  ink: '#14213D',
  sub: '#5B6478',
  faint: '#9AA1B0',
  line: '#E7E3DA',
  accent: '#FF5A36',
  accentSoft: '#FFE7DF',
  good: '#12A87E',
  goodSoft: '#DDF5EC',
  blue: '#2F6BFF',
  warn: '#F5A623',
};
export const R = { sm: 10, md: 16, lg: 24 };
export const font = {
  h1: { fontSize: 30, fontWeight: '800' as const, color: C.ink, letterSpacing: -0.6 },
  h2: { fontSize: 20, fontWeight: '700' as const, color: C.ink, letterSpacing: -0.3 },
  h3: { fontSize: 16, fontWeight: '700' as const, color: C.ink },
  body: { fontSize: 15, color: C.ink },
  sub: { fontSize: 13, color: C.sub },
  label: { fontSize: 12, fontWeight: '700' as const, color: C.sub, textTransform: 'uppercase' as const, letterSpacing: 0.6 },
};
