import { describe, it, expect } from "vitest";
import { feasibility, payback, cashFlow } from "@/lib/feasibility-calc";

describe("feasibility", () => {
  it("payback = capex / yearly saving when saving is flat", () => {
    const f = cashFlow({ capex: 1000, annualKwh: 1000, tariffUsd: 0.5, escalation: 0 });
    // 1st year saving = 500 - 10 (O&M) = 490 → just over 2 years
    expect(payback(1000, f)).toBeGreaterThan(2);
    expect(payback(1000, f)).toBeLessThan(2.1);
  });
  it("never repays → null", () => {
    expect(feasibility({ capex: 1e6, annualKwh: 10, tariffUsd: 0.1 }).paybackYears).toBeNull();
  });
  it("25-year net = savings minus capex", () => {
    const r = feasibility({ capex: 5000, annualKwh: 10000, tariffUsd: 0.2 });
    const sum = r.flow.reduce((a, y) => a + y.saving, 0);
    expect(r.lifetimeNet).toBeCloseTo(sum - 5000, 6);
  });
});
