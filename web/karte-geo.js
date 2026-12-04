// Geometrie der Inselkarte, gemeinsam für den Bau (tools/karte-layout.mjs) und den Browser (insel.js), damit beide
// dieselben Umrisse rechnen. Weltmaß isometrisch: Kartenpunkt = P(x, y) = (x − y, (x + y) / 2 − z).

export const P = (x, y, z = 0) => [x - y, (x + y) / 2 - z];

// Welliger Umriss um eine Ellipse (Inseln, Saum); Weltpunkte
export function blob(cx, cy, ra, rb, seed, n = 56) {
  const a = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, w = 1 + 0.07 * Math.sin(3 * t + seed) + 0.05 * Math.sin(5 * t + seed * 2) + 0.03 * Math.sin(9 * t + seed * 3);
    a.push([cx + Math.cos(t) * ra * w, cy + Math.sin(t) * rb * w]);
  }
  return a;
}

// Schwellen der Wahrzeichen (DEVELOPMENT_PLAN §3.4): Skizze ab min(4, ⌈n/2⌉), volle Farbe ab min(14, n) richtigen
// Antworten im Kapitel, n = Fragen im Kapitel
export const wahrzeichenSchwellen = (n) => [Math.min(4, Math.ceil(n / 2)), Math.min(14, n)];
