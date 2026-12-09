// Teilen auf der Inselkarte: Text, Link und ein im Browser gezeichnetes Bild des eigenen Stands. Kein Server, kein Zähler,
// kein Parameter im Link; was geteilt wird, entsteht erst auf den Klick und steht vorher im Dialog zu lesen. Das Bild
// ist keine Open-Graph-Karte (die gibt es nur eine je Seite, aus tools/vorschaubild.mjs), sondern eine Datei, die an die
// Teilen-Funktion des Geräts oder in die Ablage geht. Es zeigt nur Titel und Anteile, nichts von der Karte selbst und nichts
// Verstecktes. Die Funktionen hier haben keinen Zustand und rühren keinen Speicher an (test/teilen.test.mjs).

export const BREITE = 1200, HOEHE = 630;

// Link ohne Anker und ohne Suchteil: genau die Karte, nichts, was etwas meldet
export const teilenLink = (loc) => `${loc.origin}${loc.pathname}`;

export const prozent = (anteil) => Math.round(Math.max(0, Math.min(1, anteil)) * 100);

// Dateiname aus dem Kurs-Kürzel: nur a–z, 0–9, Bindestrich
export const dateiName = (kurs) => `inselwelt-${String(kurs).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'karte'}.png`;

function rundRechteck(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function kuerzen(ctx, text, breite) {
  if (ctx.measureText(text).width <= breite) return text;
  while (text.length > 1 && ctx.measureText(text + '…').width > breite) text = text.slice(0, -1);
  return text + '…';
}

// Zeichnet das Bild auf `canvas` (1200 × 630, gut für jede Vorschau). zeilen: [{ titel, anteil 0..1, farbe }],
// gesamt: 0..1, texte: { titel, kurs, prozentLabel, fuss }
export function zeichneKarte(canvas, { zeilen, gesamt, texte, schrift, farben }) {
  canvas.width = BREITE; canvas.height = HOEHE;
  const c = canvas.getContext('2d');
  const tinte = farben?.tinte ?? '#3A342C', papier = farben?.papier ?? '#F6EFDC', meer = '#BFDDEA', leer = '#E2D8BE';
  c.fillStyle = meer; c.fillRect(0, 0, BREITE, HOEHE);
  // Wellen als ruhiger Hintergrund
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let y = 40; y < HOEHE; y += 70) for (let x = (y / 70) % 2 ? 30 : 80; x < BREITE; x += 150) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y - 12, x + 36, y); c.quadraticCurveTo(x + 54, y + 12, x + 72, y); c.stroke(); }
  // Tafel
  rundRechteck(c, 40, 40, BREITE - 80, HOEHE - 80, 28); c.fillStyle = papier; c.fill(); c.lineWidth = 6; c.strokeStyle = tinte; c.stroke();
  c.textBaseline = 'alphabetic'; c.fillStyle = tinte; c.textAlign = 'left';
  c.font = `800 54px ${schrift}`; c.fillText(texte.titel, 80, 128);
  c.font = `600 30px ${schrift}`; c.fillStyle = '#6B6455'; c.fillText(kuerzen(c, texte.kurs, 700), 80, 172);
  // große Zahl rechts oben
  c.textAlign = 'right'; c.fillStyle = tinte; c.font = `800 120px ${schrift}`; c.fillText(`${prozent(gesamt)} %`, BREITE - 80, 150);
  c.font = `600 26px ${schrift}`; c.fillStyle = '#6B6455'; c.fillText(texte.prozentLabel, BREITE - 80, 188);
  // Balken je Insel
  const n = Math.max(1, zeilen.length), top = 226, platz = HOEHE - 80 - 70 - top, h = Math.min(30, platz / n - 8), schritt = platz / n;
  c.textAlign = 'left'; c.font = `600 ${Math.min(24, h * 0.85)}px ${schrift}`;
  const labelB = 330, x0 = 80 + labelB + 16, bw = BREITE - 80 - 90 - x0;
  zeilen.forEach((z, i) => {
    const y = top + i * schritt;
    c.fillStyle = tinte; c.fillText(kuerzen(c, z.titel, labelB), 80, y + h * 0.82);
    rundRechteck(c, x0, y, bw, h, h / 2); c.fillStyle = leer; c.fill();
    if (z.anteil > 0) { const w = Math.max(h, bw * z.anteil); c.save(); rundRechteck(c, x0, y, bw, h, h / 2); c.clip(); rundRechteck(c, x0, y, w, h, h / 2); c.fillStyle = z.farbe; c.fill(); c.restore(); }
    rundRechteck(c, x0, y, bw, h, h / 2); c.lineWidth = 2; c.strokeStyle = tinte; c.stroke();
    c.textAlign = 'right'; c.fillStyle = tinte; c.fillText(`${prozent(z.anteil)} %`, BREITE - 80, y + h * 0.82); c.textAlign = 'left';
  });
  // Fuß: Adresse, damit man das Bild ohne Link wiederfindet
  c.fillStyle = '#6B6455'; c.font = `600 26px ${schrift}`; c.textAlign = 'left'; c.fillText(texte.fuss, 80, HOEHE - 62);
}

// Teilen über das Gerät (Web Share), mit Bild, wo es das Gerät kann; sonst false, dann greifen Kopieren und Speichern.
export async function teileMitGeraet({ titel, text, url, datei }) {
  if (typeof navigator === 'undefined' || !navigator.share) return false;
  const daten = { title: titel, text, url };
  if (datei && navigator.canShare?.({ files: [datei] })) daten.files = [datei];
  try { await navigator.share(daten); return 'ok'; } catch (e) { return e?.name === 'AbortError' ? 'abbruch' : false; }
}

export async function kopiere(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* kein Zugriff: unten ausweichen */ }
  const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } ta.remove(); return ok;
}

export const alsDatei = (canvas, name) => new Promise((res) => canvas.toBlob((b) => res(b ? new File([b], name, { type: 'image/png' }) : null), 'image/png'));

// Bild speichern: Link auf die Datei im Speicher des Tabs, nichts davon geht ins Netz
export function speichere(datei) {
  const u = URL.createObjectURL(datei), a = document.createElement('a'); a.href = u; a.download = datei.name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
