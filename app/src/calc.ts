// Pure arithmetic for reconstitution and syringe units. No dosing guidance.
export type MassUnit = 'mg' | 'mcg';

export interface CalcInput {
  vialAmount: number;     // amount of powder in the vial
  vialUnit: MassUnit;
  waterMl: number;        // diluent added
  dose: number;           // amount wanted per injection
  doseUnit: MassUnit;
  syringeMl: number;      // 0.3, 0.5, 1.0 (U-100)
}

export interface CalcResult {
  concentrationMgPerMl: number;
  volumeMl: number;
  units: number;          // U-100 insulin syringe units
  dosesPerVial: number;
  fillsSyringe: boolean;  // dose volume exceeds syringe capacity
}

const toMg = (v: number, u: MassUnit) => (u === 'mcg' ? v / 1000 : v);

export function reconstitute(i: CalcInput): CalcResult | null {
  const vialMg = toMg(i.vialAmount, i.vialUnit);
  const doseMg = toMg(i.dose, i.doseUnit);
  if (!(vialMg > 0) || !(i.waterMl > 0) || !(doseMg > 0)) return null;
  const conc = vialMg / i.waterMl;
  const vol = doseMg / conc;
  return {
    concentrationMgPerMl: conc,
    volumeMl: vol,
    units: vol * 100,
    dosesPerVial: vialMg / doseMg,
    fillsSyringe: vol > i.syringeMl + 1e-9,
  };
}
