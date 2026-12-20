import { DoseLog, Protocol } from './types';
import { addDays, daysBetween, parseYmd, ymd } from './util';

export function isDueOn(p: Protocol, date: Date): boolean {
  const start = parseYmd(p.startDate);
  if (daysBetween(start, date) < 0) return false;
  switch (p.freq.kind) {
    case 'daily': return true;
    case 'everyN': return daysBetween(start, date) % Math.max(1, p.freq.n) === 0;
    case 'weekdays': return p.freq.days.includes(date.getDay());
  }
}

export function nextDue(p: Protocol, from: Date, includeToday = true): Date | null {
  for (let i = includeToday ? 0 : 1; i < 120; i++) {
    const d = addDays(from, i);
    if (isDueOn(p, d)) return d;
  }
  return null;
}

export function takenOn(doses: DoseLog[], protocolId: string, date: Date) {
  const key = ymd(date);
  return doses.find(d => d.protocolId === protocolId && ymd(new Date(d.at)) === key);
}

/** Share of scheduled doses that were logged in the last `days` days. */
export function adherence(p: Protocol, doses: DoseLog[], days = 30, today = new Date()) {
  let due = 0, done = 0;
  for (let i = 0; i < days; i++) {
    const d = addDays(today, -i);
    if (isDueOn(p, d)) { due++; if (takenOn(doses, p.id, d)) done++; }
  }
  return due ? done / due : null;
}

/** Estimated date the vial/pen runs out, from remaining amount and schedule. */
export function runsOut(p: Protocol, today = new Date()): { doses: number; date: Date | null } | null {
  if (!p.vial || !(p.dose > 0)) return null;
  const doses = Math.floor(p.vial.remaining / p.dose + 1e-9);
  let count = 0; let last: Date | null = null;
  for (let i = 0; i < 730 && count < doses; i++) {
    const d = addDays(today, i);
    if (isDueOn(p, d)) { count++; last = d; }
  }
  return { doses, date: doses === 0 ? today : last };
}
