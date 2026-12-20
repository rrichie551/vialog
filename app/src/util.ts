export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const ymd = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const parseYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const daysBetween = (a: Date, b: Date) =>
  Math.round((parseYmd(ymd(b)).getTime() - parseYmd(ymd(a)).getTime()) / 86400000);

export const fmt = (n: number, max = 2) => {
  if (!isFinite(n)) return '—';
  return Number(n.toFixed(max)).toString();
};

export const COLORS = ['#FF5A36', '#2F6BFF', '#12A87E', '#9B5CFF', '#F5A623', '#E64980'];
