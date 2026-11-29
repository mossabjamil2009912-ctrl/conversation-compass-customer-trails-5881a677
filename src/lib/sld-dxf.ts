// AutoCAD DXF (R12) of the single-line diagram, layered like the ACTES reference app.
import type { SystemSpec } from "@/lib/pvsyst-calc";
import { design, PANEL } from "@/lib/sld-calc";

const LAYERS: [string, number][] = [["SLD-POWER-DC", 1], ["SLD-POWER-AC", 5], ["SLD-EARTHING", 3], ["SLD-COMM", 6], ["SLD-SYMBOLS", 7], ["SLD-ANNOTATIONS", 8], ["SLD-TITLEBLOCK", 7]];
const f = (v: number) => (Math.round(v * 1000) / 1000).toFixed(3);

export function buildSldDxf(name: string, spec: SystemSpec): string {
  const d = design(spec);
  const o: string[] = [];
  const p = (c: number | string, v: number | string) => o.push(String(c), String(v));
  const ln = (L: string, x1: number, y1: number, x2: number, y2: number) => { p(0, "LINE"); p(8, L); p(10, f(x1)); p(20, f(y1)); p(30, "0.0"); p(11, f(x2)); p(21, f(y2)); p(31, "0.0"); };
  const rect = (L: string, x: number, y: number, w: number, h: number) => { ln(L, x, y, x + w, y); ln(L, x + w, y, x + w, y + h); ln(L, x + w, y + h, x, y + h); ln(L, x, y + h, x, y); };
  const tx = (L: string, x: number, y: number, h: number, s: string) => { const t = s.replace(/[^\x20-\x7E]/g, "").trim(); if (!t) return; p(0, "TEXT"); p(8, L); p(10, f(x)); p(20, f(y)); p(30, "0.0"); p(40, f(h)); p(1, t); };
  const block = (x: number, y: number, w: number, h: number, title: string, lines: string[]) => { rect("SLD-SYMBOLS", x, y, w, h); ln("SLD-SYMBOLS", x, y + h - 7, x + w, y + h - 7); tx("SLD-SYMBOLS", x + 2.5, y + h - 5.4, 3.2, title); lines.forEach((s, i) => tx("SLD-ANNOTATIONS", x + 2.5, y + h - 13 - i * 5, 2.6, s)); };

  p(0, "SECTION"); p(2, "HEADER"); p(9, "$ACADVER"); p(1, "AC1009"); p(9, "$INSUNITS"); p(70, 4); p(0, "ENDSEC");
  p(0, "SECTION"); p(2, "TABLES"); p(0, "TABLE"); p(2, "LAYER"); p(70, LAYERS.length);
  for (const [n, c] of LAYERS) { p(0, "LAYER"); p(2, n); p(70, 0); p(62, c); p(6, "CONTINUOUS"); }
  p(0, "ENDTAB"); p(0, "ENDSEC"); p(0, "SECTION"); p(2, "ENTITIES");

  rect("SLD-TITLEBLOCK", 5, 5, 410, 287);
  const strH = Math.min(30, 200 / Math.max(1, d.strings));
  for (let s = 0; s < d.strings; s++) {
    const y = 250 - s * strH;
    block(15, y - 18, 70, 22, `PV STRING ${s + 1}`, [`${d.perString} x ${PANEL.w}W`, `Voc ${d.voc}V`]);
    ln("SLD-POWER-DC", 85, y - 7, 150, y - 7); ln("SLD-POWER-DC", 150, y - 7, 150, 150);
  }
  block(150, 120, 70, 40, `INVERTER ${d.kw}kW x${d.invCount}`, [d.three ? "3-Phase" : "1-Phase", `MPPT ${d.mppt.min}-${d.mppt.max}V`, `${d.strMm2} mm2 DC`]);
  if (d.batCount) { block(150, 40, 70, 35, "BATTERY", [`${d.batCount} x ${d.batModule} kWh`, `${d.batV}V / ${d.batI}A`, `Breaker ${d.batBreaker}A`]); ln("SLD-POWER-DC", 185, 75, 185, 120); }
  ln("SLD-POWER-AC", 220, 140, 260, 140);
  block(260, 120, 60, 40, "AC BOARD", [`MCB ${d.acBreaker}A`, `${d.acMm2} mm2`, `CT ${d.ct}A`]);
  ln("SLD-POWER-AC", 320, 150, 350, 150); ln("SLD-POWER-AC", 320, 130, 350, 130);
  block(350, 145, 55, 20, "GRID", []); block(350, 115, 55, 20, "LOADS", []);
  ln("SLD-EARTHING", 185, 120, 185, 105); ln("SLD-EARTHING", 180, 105, 190, 105); tx("SLD-EARTHING", 192, 104, 2.5, "PE");
  ln("SLD-COMM", 220, 155, 260, 155); tx("SLD-COMM", 225, 157, 2.2, "RS485 / CT");
  tx("SLD-TITLEBLOCK", 12, 15, 4, `ACTES - SINGLE LINE DIAGRAM - ${name}`);
  tx("SLD-TITLEBLOCK", 12, 9, 2.6, `${d.kwp.toFixed(2)} kWp | ${d.panels} panels | ${d.strings} strings`);
  p(0, "ENDSEC"); p(0, "EOF");
  return o.join("\n");
}
