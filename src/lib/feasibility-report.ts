// Printable RTL HTML for the economic feasibility study (same sections as the ACTES reference app).
import { FEAS, type Feas } from "@/lib/feasibility-calc";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const n = (v: number | null | undefined, d = 0) => v == null || !Number.isFinite(v) ? "—" : v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

export type FeasMeta = { company: string; city: string; reference: string; kwp: number; invKw: number; batKwh: number };

function chart(f: Feas) {
  const W = 640, H = 200, P = 34;
  const ys = f.flow.map((y) => y.cumulative);
  const min = Math.min(-f.capex, ...ys), max = Math.max(0, ...ys);
  const x = (i: number) => P + (i / f.flow.length) * (W - 2 * P);
  const y = (v: number) => H - P - ((v - min) / (max - min || 1)) * (H - 2 * P);
  const pts = [`${x(0)},${y(-f.capex)}`, ...f.flow.map((r, i) => `${x(i + 1)},${y(r.cumulative)}`)].join(" ");
  const pb = f.paybackYears;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%"><line x1="${P}" x2="${W - P}" y1="${y(0)}" y2="${y(0)}" stroke="#999" stroke-dasharray="4 3"/>
  ${f.flow.map((r, i) => `<rect x="${x(i) + 2}" width="${(W - 2 * P) / f.flow.length - 4}" y="${Math.min(y(0), y(r.cumulative))}" height="${Math.abs(y(r.cumulative) - y(0))}" fill="${r.cumulative < 0 ? "#f3b4ad" : "#a8dfb5"}"/>`).join("")}
  <polyline points="${pts}" fill="none" stroke="#0B2545" stroke-width="2"/>
  ${pb ? `<line x1="${x(pb)}" x2="${x(pb)}" y1="${P / 2}" y2="${H - P}" stroke="#e23b2e" stroke-width="1.5"/><text x="${x(pb) + 4}" y="${P / 2 + 10}" font-size="11" fill="#e23b2e">نقطة التعادل ${n(pb, 1)} سنة</text>` : ""}
  ${[0, 5, 10, 15, 20, 25].map((t) => `<text x="${x(t)}" y="${H - P + 14}" font-size="10" text-anchor="middle">${t}</text>`).join("")}
  <text x="${W / 2}" y="${H - 4}" font-size="10" text-anchor="middle">السنة</text></svg>`;
}
function compare(f: Feas) {
  const W = 640, H = 180, P = 34;
  const max = Math.max(...f.flow.map((r) => Math.max(r.gridCumulative, r.solarCumulative)));
  const x = (i: number) => P + (i / f.flow.length) * (W - 2 * P);
  const y = (v: number) => H - P - (v / (max || 1)) * (H - 2 * P);
  const line = (k: "gridCumulative" | "solarCumulative") => [`${x(0)},${y(k === "solarCumulative" ? f.capex : 0)}`, ...f.flow.map((r, i) => `${x(i + 1)},${y(r[k])}`)].join(" ");
  return `<svg viewBox="0 0 ${W} ${H}" width="100%"><polyline points="${line("gridCumulative")}" fill="none" stroke="#e23b2e" stroke-width="2"/><polyline points="${line("solarCumulative")}" fill="none" stroke="#1f9d55" stroke-width="2"/>
  <text x="${W - P}" y="${y(f.flow[f.flow.length - 1]!.gridCumulative) - 6}" font-size="11" text-anchor="end" fill="#e23b2e">بدون طاقة شمسية</text>
  <text x="${W - P}" y="${y(f.flow[f.flow.length - 1]!.solarCumulative) - 6}" font-size="11" text-anchor="end" fill="#1f9d55">مع المنظومة</text>
  ${[0, 5, 10, 15, 20, 25].map((t) => `<text x="${x(t)}" y="${H - P + 14}" font-size="10" text-anchor="middle">${t}</text>`).join("")}</svg>`;
}

export function feasibilityHtml(f: Feas, m: FeasMeta, date = new Date()) {
  const D = (k: string, v: string) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
  const ds = date.toISOString().slice(0, 10);
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(`دراسة الجدوى الاقتصادية — ${m.company}`)}</title><style>
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font-family:Tahoma,Arial,sans-serif;color:#1b2333;background:#fff;font-size:12px}
.page{max-width:780px;margin:auto;padding:14px}.head{background:#0B2545;color:#fff;border-radius:8px;padding:12px 14px;border-bottom:4px solid #e23b2e}.head h1{margin:0 0 4px;font-size:17px}.head p{margin:0;font-size:11px;opacity:.85}
h2{font-size:13px;color:#fff;background:#0B2545;border-radius:5px 5px 0 0;padding:5px 8px;margin:14px 0 0}.box{border:1px solid #cfd6e3;border-top:0;border-radius:0 0 6px 6px;padding:8px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.kv{display:flex;justify-content:space-between;gap:6px;background:#f3f5f9;border-radius:5px;padding:6px 8px}.kv b{color:#0B2545}
table{width:100%;border-collapse:collapse;font-size:10.5px}th{background:#e8ecf3}th,td{border:1px solid #d5dbe6;padding:3px 4px;text-align:center}.neg{color:#c0392b}.pos{color:#1f7a3f}
.foot{margin-top:12px;font-size:10px;color:#5b6475;border-top:1px solid #b9c0cf;padding-top:6px}@media print{.page{padding:0}}</style></head><body><div class="page">
<div class="head"><h1>دراسة الجدوى الاقتصادية والوفر البيئي</h1><p>المرجع: ${esc(m.reference)} — العميل: ${esc(m.company)} — الموقع: ${esc(m.city || "—")} — التاريخ: ${ds}</p></div>
<h2>بيانات المنظومة</h2><div class="box grid">${D("قدرة الألواح", `${n(m.kwp, 2)} kWp`)}${D("قدرة الإنفرتر", `${n(m.invKw, 1)} kW`)}${D("سعة التخزين", m.batKwh ? `${n(m.batKwh, 2)} kWh` : "—")}${D("الإنتاج السنوي", `${n(f.annualKwh)} kWh`)}</div>
<h2>المؤشرات المالية الرئيسية</h2><div class="box grid">${D("تكلفة المنظومة", `${n(f.capex)} $`)}${D("الوفر السنوي", `${n(f.annualSaving)} $`)}${D("الوفر الشهري", `${n(f.monthlySaving)} $`)}${D("فترة الاسترداد", f.paybackYears ? `${n(f.paybackYears, 1)} سنة` : "—")}${D("صافي الوفر 25 سنة", `${n(f.lifetimeNet)} $`)}${D("LCOE", f.lcoe ? `${n(f.lcoe, 3)} $/kWh` : "—")}${D("العائد على الاستثمار", f.roi != null ? `${n(f.roi)} %` : "—")}${D("إنتاج العمر التشغيلي", `${n(f.lifetimeKwh / 1000, 1)} MWh`)}</div>
<h2>منحنى التدفق النقدي التراكمي ونقطة كسر التعادل</h2><div class="box">${chart(f)}</div>
<h2>مقارنة التكلفة المتراكمة</h2><div class="box">${compare(f)}</div>
<h2>تحليل الحساسية — ثلاثة سيناريوهات</h2><div class="box"><table><thead><tr><th>السيناريو</th><th>الفرضية</th><th>التعرفة $/kWh</th><th>الوفر السنوي $</th><th>الاسترداد</th><th>صافي 25 سنة $</th></tr></thead><tbody>
${f.scenarios.map((s) => `<tr><td><b>${s.label}</b></td><td>${s.note}</td><td>${n(s.tariff, 3)}</td><td>${n(s.annualSaving)}</td><td>${s.payback ? n(s.payback, 1) + " سنة" : "—"}</td><td>${n(s.lifetimeNet)}</td></tr>`).join("")}</tbody></table></div>
<h2>جدول التدفق النقدي لـ 25 سنة</h2><div class="box"><table><thead><tr><th>السنة</th><th>الإنتاج kWh</th><th>التعرفة $/kWh</th><th>الوفر $</th><th>التراكمي $</th></tr></thead><tbody>
${f.flow.map((y) => `<tr><td>${y.year}</td><td>${n(y.kwh)}</td><td>${n(y.tariff, 3)}</td><td>${n(y.saving)}</td><td class="${y.cumulative < 0 ? "neg" : "pos"}">${n(y.cumulative)}</td></tr>`).join("")}</tbody></table></div>
<h2>الأثر البيئي والمكافئات</h2><div class="box grid">${D("خفض CO₂ سنوياً", `${n(f.env.co2PerYear, 1)} طن`)}${D("خفض CO₂ خلال 25 سنة", `${n(f.env.co2Lifetime, 1)} طن`)}${D("الديزل الموفّر", `${n(f.env.dieselL)} لتر/سنة`)}${D("تكلفة الديزل المتفاداة", `${n(f.env.dieselCost)} $/سنة`)}${D("مكافئ الأشجار", `${n(f.env.trees)} شجرة/سنة`)}${D("براميل نفط موفّرة", `${n(f.env.oilBarrels, 1)} برميل/سنة`)}${D("كيلومترات عوادم متفاداة", `${n(f.env.carKm)} كم/سنة`)}${D("معامل الانبعاث", `${FEAS.co2KgPerKwh} كجم/kWh`)}</div>
<p class="foot">الافتراضات: عمر تشغيلي ${FEAS.years} سنة، تدهور الألواح ${FEAS.degradation * 100}% سنوياً، تشغيل وصيانة ${FEAS.omPct * 100}% من التكلفة سنوياً، معدل خصم ${FEAS.discount * 100}%، استهلاك مولد الديزل ${FEAS.dieselLPerKwh} لتر لكل كيلوواط ساعة، ومعامل انبعاث ${FEAS.co2KgPerKwh} كجم ثاني أكسيد الكربون لكل كيلوواط ساعة. الأرقام تقديرية لأغراض الدراسة. — أكتس لأنظمة الطاقة وحلولها</p>
</div></body></html>`;
}
