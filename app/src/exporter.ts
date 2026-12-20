import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { AppState } from './types';
import { T } from './i18n';
import { fmt } from './util';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function toCsv(s: AppState, t: T) {
  const rows = [['date', 'time', 'medication', 'dose', 'unit', 'site', 'effects', 'hunger_1_5', 'notes']];
  for (const d of [...s.doses].reverse()) {
    const at = new Date(d.at);
    rows.push([at.toISOString().slice(0, 10), at.toTimeString().slice(0, 5), d.name, String(d.dose), d.unit,
      d.site ? t.sites[d.site] : '', (d.effects || []).map(e => t.effects[e] || e).join('; '), d.hunger ? String(d.hunger) : '', d.notes || '']);
  }
  rows.push([]); rows.push(['date', `weight_${s.settings.weightUnit}`]);
  for (const w of s.weights) rows.push([w.date, String(w.value)]);
  return rows.map(r => r.map(c => (/[",\n;]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(',')).join('\n');
}

export async function shareCsv(s: AppState, t: T) {
  const csv = toCsv(s, t);
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'vialog-export.csv'; a.click();
    return;
  }
  const { File, Paths } = await import('expo-file-system');
  const f = new File(Paths.cache, 'vialog-export.csv');
  if (f.exists) f.delete();
  f.create(); f.write(csv);
  await Sharing.shareAsync(f.uri, { mimeType: 'text/csv', dialogTitle: 'Vialog CSV' });
}

export function reportHtml(s: AppState, t: T) {
  const u = s.settings.weightUnit;
  const w0 = s.weights[0], w1 = s.weights[s.weights.length - 1];
  const meds = s.protocols.map(p => `<tr><td>${esc(p.name)}</td><td>${fmt(p.dose)} ${p.unit}</td><td>${p.freq.kind === 'daily' ? t.daily : p.freq.kind === 'everyN' ? `${t.everyN.replace('N', String(p.freq.n))}` : p.freq.days.map(d => t.weekdaysShort[d]).join(' ')}</td><td>${p.startDate}</td></tr>`).join('');
  const doses = s.doses.slice(0, 120).map(d => `<tr><td>${new Date(d.at).toLocaleString()}</td><td>${esc(d.name)}</td><td>${fmt(d.dose)} ${d.unit}</td><td>${d.site ? t.sites[d.site] : ''}</td><td>${(d.effects || []).map(e => t.effects[e] || e).join(', ')}</td><td>${d.hunger ?? ''}</td><td>${esc(d.notes || '')}</td></tr>`).join('');
  return `<html><head><meta charset="utf-8"><style>
  body{font-family:-apple-system,Helvetica,Arial;color:#14213D;padding:24px;font-size:11px}
  h1{font-size:20px;margin:0}h2{font-size:14px;margin-top:22px;border-bottom:2px solid #FF5A36;padding-bottom:4px}
  table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:4px 6px;border-bottom:1px solid #e6e3dc}
  .muted{color:#6b7280}</style></head><body>
  <h1>Vialog · ${t.exportPdf}</h1><div class="muted">${new Date().toLocaleDateString()} · ${t.disclaimerShort}</div>
  <h2>${t.medications}</h2><table><tr><th>${t.name}</th><th>${t.doseAmount}</th><th>${t.frequency}</th><th>${t.startDate}</th></tr>${meds}</table>
  ${w0 ? `<h2>${t.weight}</h2><p>${t.start}: ${w0.value} ${u} (${w0.date}) · ${t.current}: ${w1.value} ${u} (${w1.date}) · ${t.change}: ${fmt(w1.value - w0.value, 1)} ${u}</p>` : ''}
  <h2>${t.history}</h2><table><tr><th>${t.when}</th><th>${t.name}</th><th>${t.doseAmount}</th><th>${t.injectionSite}</th><th>${t.sideEffects}</th><th>${t.hunger}</th><th>${t.notes}</th></tr>${doses}</table>
  </body></html>`;
}

export async function sharePdf(s: AppState, t: T) {
  const html = reportHtml(s, t);
  if (Platform.OS === 'web') { await Print.printAsync({ html }); return; }
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}
