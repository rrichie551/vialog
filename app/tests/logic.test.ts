/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reconstitute } from '../src/calc';
import { isDueOn, nextDue, takenOn, adherence, runsOut } from '../src/schedule';
import { addDays, daysBetween, fmt, parseYmd, ymd } from '../src/util';
import { DoseLog, Protocol } from '../src/types';

const close = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('reconstitute: mg in mg out', () => {
  const r = reconstitute({ vialAmount: 10, vialUnit: 'mg', waterMl: 2, dose: 1.5, doseUnit: 'mg', syringeMl: 0.5 })!;
  close(r.concentrationMgPerMl, 5); close(r.volumeMl, 0.3); close(r.units, 30); close(r.dosesPerVial, 10 / 1.5);
  assert.equal(r.fillsSyringe, false);
});
test('reconstitute: mcg dose', () => {
  const r = reconstitute({ vialAmount: 5, vialUnit: 'mg', waterMl: 2, dose: 250, doseUnit: 'mcg', syringeMl: 1 })!;
  close(r.units, 10); close(r.dosesPerVial, 20);
});
test('reconstitute: mcg vial', () => {
  const r = reconstitute({ vialAmount: 5000, vialUnit: 'mcg', waterMl: 1, dose: 0.5, doseUnit: 'mg', syringeMl: 0.3 })!;
  close(r.units, 10);
});
test('reconstitute: flags volume larger than syringe', () => {
  const r = reconstitute({ vialAmount: 2, vialUnit: 'mg', waterMl: 2, dose: 0.5, doseUnit: 'mg', syringeMl: 0.3 })!;
  close(r.units, 50); assert.equal(r.fillsSyringe, true);
});
test('reconstitute: exactly full syringe is not flagged', () => {
  const r = reconstitute({ vialAmount: 10, vialUnit: 'mg', waterMl: 1, dose: 3, doseUnit: 'mg', syringeMl: 0.3 })!;
  close(r.units, 30); assert.equal(r.fillsSyringe, false);
});
test('reconstitute: invalid input returns null', () => {
  for (const bad of [0, -1, NaN]) {
    assert.equal(reconstitute({ vialAmount: bad, vialUnit: 'mg', waterMl: 2, dose: 1, doseUnit: 'mg', syringeMl: 1 }), null);
    assert.equal(reconstitute({ vialAmount: 5, vialUnit: 'mg', waterMl: bad, dose: 1, doseUnit: 'mg', syringeMl: 1 }), null);
    assert.equal(reconstitute({ vialAmount: 5, vialUnit: 'mg', waterMl: 2, dose: bad, doseUnit: 'mg', syringeMl: 1 }), null);
  }
});

test('util: ymd/parse round trip, daysBetween across month and DST', () => {
  assert.equal(ymd(parseYmd('2026-03-07')), '2026-03-07');
  assert.equal(daysBetween(parseYmd('2026-03-01'), parseYmd('2026-04-01')), 31);
  assert.equal(daysBetween(parseYmd('2026-11-01'), parseYmd('2026-11-02')), 1);
  assert.equal(ymd(addDays(parseYmd('2026-12-31'), 1)), '2027-01-01');
  assert.equal(fmt(2.5), '2.5'); assert.equal(fmt(1 / 3, 3), '0.333'); assert.equal(fmt(Infinity), '—');
});

const base = (over: Partial<Protocol>): Protocol => ({
  id: 'p', name: 'X', dose: 2, unit: 'mg', freq: { kind: 'daily' }, time: '08:00', startDate: '2026-01-05',
  color: '#000', active: true, reminders: false, ...over,
});

test('schedule: daily, before start date not due', () => {
  const p = base({});
  assert.equal(isDueOn(p, parseYmd('2026-01-04')), false);
  assert.equal(isDueOn(p, parseYmd('2026-01-05')), true);
  assert.equal(isDueOn(p, parseYmd('2026-02-20')), true);
});
test('schedule: every N days', () => {
  const p = base({ freq: { kind: 'everyN', n: 3 } });
  assert.deepEqual([5, 6, 7, 8, 11].map(d => isDueOn(p, parseYmd(`2026-01-${String(d).padStart(2, '0')}`))), [true, false, false, true, true]);
  assert.equal(ymd(nextDue(p, parseYmd('2026-01-06'))!), '2026-01-08');
  assert.equal(ymd(nextDue(p, parseYmd('2026-01-08'), false)!), '2026-01-11');
});
test('schedule: weekdays (2026-01-05 is a Monday)', () => {
  const p = base({ freq: { kind: 'weekdays', days: [1, 4] } });
  assert.equal(isDueOn(p, parseYmd('2026-01-05')), true);
  assert.equal(isDueOn(p, parseYmd('2026-01-06')), false);
  assert.equal(isDueOn(p, parseYmd('2026-01-08')), true);
  assert.equal(ymd(nextDue(p, parseYmd('2026-01-09'))!), '2026-01-12');
});
test('schedule: empty weekdays never due', () => {
  assert.equal(nextDue(base({ freq: { kind: 'weekdays', days: [] } }), parseYmd('2026-01-05')), null);
});

const log = (iso: string): DoseLog => ({ id: iso, protocolId: 'p', name: 'X', dose: 2, unit: 'mg', at: iso });
test('takenOn and adherence', () => {
  const p = base({ freq: { kind: 'weekdays', days: [1] } }); // Mondays
  const today = parseYmd('2026-02-02'); // Monday
  const doses = [log(new Date(2026, 1, 2, 9).toISOString()), log(new Date(2026, 0, 19, 9).toISOString())];
  assert.ok(takenOn(doses, 'p', today));
  assert.equal(takenOn(doses, 'p', parseYmd('2026-01-26')), undefined);
  // Mondays in last 30 days incl today: Feb 2, Jan 26, Jan 19, Jan 12, Jan 5 -> 2 of 5
  close(adherence(p, doses, 30, today)!, 2 / 5);
  assert.equal(adherence(base({ startDate: '2030-01-01' }), [], 30, today), null);
});
test('runsOut: weekly vial', () => {
  const p = base({ freq: { kind: 'weekdays', days: [1] }, dose: 5, vial: { total: 20, opened: '2026-01-05', remaining: 10 } });
  const r = runsOut(p, parseYmd('2026-02-02'))!; // Monday
  assert.equal(r.doses, 2); assert.equal(ymd(r.date!), '2026-02-09');
});
test('runsOut: float remainder and empty vial', () => {
  const p = base({ dose: 0.25, vial: { total: 5, opened: '2026-01-05', remaining: 0.75 } });
  assert.equal(runsOut(p, parseYmd('2026-02-02'))!.doses, 3);
  const e = runsOut(base({ vial: { total: 5, opened: '2026-01-05', remaining: 0 } }), parseYmd('2026-02-02'))!;
  assert.equal(e.doses, 0);
  assert.equal(runsOut(base({}), new Date()), null);
});
