// Wohnhäuser parametrisch: 3 Farbfamilien × 1–3 Stockwerke × 3 Dachformen.
// Fensterplätze kommen exakt aus der Geometrie, nicht aus Bilderkennung.
import { Sym, PUR, COR, TEA, ROOF_PUR, ROOF_COR, ROOF_TEA } from './lib.mjs';

export const FAM = { cor: [COR, ROOF_COR], tea: [TEA, ROOF_TEA], pur: [PUR, ROOF_PUR] };
export const FH = 26;                       // Stockwerkhöhe (SVG-Einheiten)
export const X0 = 0.2, X1 = 1.8;            // Grundriss in Kacheln (2 × 2 Kacheln = Raute 128 × 64)
export const WPOS = [0.42, 0.88];           // Fenstermitten je Wand als Anteil der Wandlänge
export const WW = 0.24, WZ0 = 8, WZ1 = 19;  // Fensterbreite (Kacheln), Unter-/Oberkante im Stockwerk

const r1 = (v) => Math.round(v * 10) / 10;

export function symbole() {
  const out = [];
  for (const [fam, [wall, roof]] of Object.entries(FAM)) {
    for (const fl of [1, 2, 3]) {
      for (const dach of ['sattel', 'quer', 'flach']) {
        const name = `haus-${fam}-${fl}-${dach}`;
        const H = 64 + fl * FH + 44;
        const s = new Sym(name, H, 128); s.OY = H - 64;
        const [cols, st] = wall, hgt = fl * FH;
        s.box(X0, X0, X1, X1, 0, hgt, cols, st);
        for (let f = 1; f < fl; f++) {   // Gesimse zwischen den Stockwerken
          const z = f * FH;
          s.line([s.P(X0, X1, z), s.P(X1, X1, z), s.P(X1, X0, z)], st, 1.2);
        }
        // Tür auf der linken Wand im Erdgeschoss, zwischen den Fensterplätzen
        s.quadL(X0 + 0.08, X0 + 0.32, X1, 0, 16, roof[0][2], roof[1], 1.5);
        if (dach === 'sattel') s.gable_x(X0, X0, X1, X1, hgt, 30, roof[0], roof[1], 0.1);
        else if (dach === 'quer') s.gable_y(X0, X0, X1, X1, hgt, 30, roof[0], roof[1], 0.1);   // First quer dazu: Giebel zeigt nach links vorn
        else {
          s.box(X0 - 0.04, X0 - 0.04, X1 + 0.04, X1 + 0.04, hgt, 5, roof[0], roof[1]);
          s.box(X0 + 0.35, X0 + 0.3, X0 + 0.85, X0 + 0.8, hgt + 5, 9, cols, st);
        }
        // Fensterplätze: je Stockwerk links zwei, rechts zwei; Erdgeschoss zuerst, links vor rechts
        const slots = [];
        for (let f = 0; f < fl; f++) {
          const z0 = f * FH + WZ0, z1 = f * FH + WZ1;
          for (const t of WPOS) {
            const c = X0 + t * (X1 - X0);
            slots.push([s.P(c - WW / 2, X1, z0), s.P(c + WW / 2, X1, z0), s.P(c + WW / 2, X1, z1), s.P(c - WW / 2, X1, z1)]);
          }
          for (const t of [0.3, 0.75]) {
            const c = X0 + t * (X1 - X0);
            slots.push([s.P(X1, c - WW / 2, z0), s.P(X1, c + WW / 2, z0), s.P(X1, c + WW / 2, z1), s.P(X1, c - WW / 2, z1)]);
          }
        }
        const fenster = { W: 128, H, slots: slots.map((p) => p.map(([x, y]) => [r1(x), r1(y)])) };
        out.push({ name, svg: s.svg(), ref: `haeuser/${name}.svg`, fenster });
      }
    }
  }
  return out;
}
