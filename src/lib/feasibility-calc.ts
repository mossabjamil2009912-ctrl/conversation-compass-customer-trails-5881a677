// Economic feasibility & environmental benefit of a quoted system (25-year cash flow).
export const FEAS = { years: 25, degradation: 0.005, omPct: 0.01, discount: 0.06, dieselLPerKwh: 0.33, co2KgPerKwh: 0.75, dieselUsdPerL: 1 };

export type FeasInput = { capex: number; annualKwh: number; tariffUsd: number; escalation?: number; factor?: number };
export type FeasYear = { year: number; kwh: number; tariff: number; saving: number; cumulative: number; gridCumulative: number; solarCumulative: number };

export function cashFlow(i: FeasInput): FeasYear[] {
  const esc = i.escalation ?? 0.02, f = i.factor ?? 1, om = i.capex * FEAS.omPct;
  const out: FeasYear[] = [];
  let cum = -i.capex, grid = 0, solar = i.capex;
  for (let y = 1; y <= FEAS.years; y++) {
    const kwh = i.annualKwh * (1 - FEAS.degradation) ** (y - 1);
    const tariff = i.tariffUsd * f * (1 + esc) ** (y - 1);
    const saving = kwh * tariff - om;
    cum += saving; grid += i.annualKwh * tariff; solar += om;
    out.push({ year: y, kwh, tariff, saving, cumulative: cum, gridCumulative: grid, solarCumulative: solar });
  }
  return out;
}

/** Years (fractional) until cumulative savings repay the system; null if never within 25 years. */
export function payback(capex: number, flow: FeasYear[]): number | null {
  let prev = -capex;
  for (const y of flow) {
    if (y.cumulative >= 0) return y.year - 1 + (0 - prev) / (y.cumulative - prev);
    prev = y.cumulative;
  }
  return null;
}

export function feasibility(i: FeasInput) {
  const flow = cashFlow(i);
  const om = i.capex * FEAS.omPct;
  let pvCost = i.capex, pvKwh = 0;
  flow.forEach((y) => { const d = (1 + FEAS.discount) ** y.year; pvCost += om / d; pvKwh += y.kwh / d; });
  const lifetimeKwh = flow.reduce((a, y) => a + y.kwh, 0);
  const lifetimeNet = flow[flow.length - 1]!.cumulative;
  const annualSaving = flow[0]!.saving;
  const co2PerYear = (i.annualKwh * FEAS.co2KgPerKwh) / 1000;
  const dieselL = i.annualKwh * FEAS.dieselLPerKwh;
  const scenarios = [
    { key: "low", label: "متحفظ", note: "تعرفة أقل 15% وبدون تصاعد", factor: 0.85, escalation: 0 },
    { key: "base", label: "أساسي", note: "التعرفة المعتمدة وتصاعد 2%", factor: 1, escalation: i.escalation ?? 0.02 },
    { key: "high", label: "متفائل", note: "تعرفة أعلى 15% وتصاعد 4%", factor: 1.15, escalation: 0.04 },
  ].map((s) => { const f = cashFlow({ ...i, factor: s.factor, escalation: s.escalation }); return { ...s, tariff: i.tariffUsd * s.factor, annualSaving: f[0]!.saving, payback: payback(i.capex, f), lifetimeNet: f[f.length - 1]!.cumulative }; });
  return {
    flow, capex: i.capex, annualKwh: i.annualKwh, annualSaving, monthlySaving: annualSaving / 12,
    paybackYears: payback(i.capex, flow), lifetimeNet, lifetimeKwh,
    lcoe: pvKwh > 0 ? pvCost / pvKwh : null, roi: i.capex > 0 ? (lifetimeNet / i.capex) * 100 : null, scenarios,
    env: {
      co2PerYear, co2Lifetime: (lifetimeKwh * FEAS.co2KgPerKwh) / 1000, dieselL, dieselCost: dieselL * FEAS.dieselUsdPerL,
      trees: Math.round((co2PerYear * 1000) / 21.77), oilBarrels: i.annualKwh / 1700, carKm: (co2PerYear * 1000) / 0.12,
    },
  };
}
export type Feas = ReturnType<typeof feasibility>;
