// Teilen auf der Inselkarte: Text, Link und ein im Browser gezeichnetes Bild des eigenen Stands. Kein Server, kein Zähler,
// kein Parameter im Link; was geteilt wird, entsteht erst auf den Klick und steht vorher im Dialog zu lesen. Das Bild
// ist keine Open-Graph-Karte (die gibt es nur eine je Seite, aus tools/vorschaubild.mjs), sondern eine Datei, die an die
// Teilen-Funktion des Geräts oder in die Ablage geht. Es zeigt nur Titel und Anteile, nichts von der Karte selbst und nichts
// Verstecktes. Die Funktionen hier haben keinen Zustand und rühren keinen Speicher an (test/teilen.test.mjs).

// Hochformat 4:5, das Instagram und Facebook ohne Beschnitt im Feed zeigen; der Link steht im Bild, weil dort kein Text mitgeht
export const BREITE = 1080;
// Zwei Formate: Feed (4:5) und Story (9:16, oben und unten bleibt Platz für die Bedienelemente der App)
export const FORMATE = {
  feed: { h: 1350, titel: 130, kurs: 190, feld: { x: 60, y: 224, b: 960, h: 800 }, zahl: 1170, label: 1214, frage: 1254, link: 1272, linkH: 62 },
  story: { h: 1920, titel: 340, kurs: 400, feld: { x: 60, y: 450, b: 960, h: 880 }, zahl: 1510, label: 1556, frage: 1598, link: 1624, linkH: 70 },
};

// Link ohne Anker und ohne Suchteil: genau die Karte, nichts, was etwas meldet
export const teilenLink = (loc) => `${loc.origin}${loc.pathname}`;

export const prozent = (anteil) => Math.round(Math.max(0, Math.min(1, anteil)) * 100);

// Dateiname aus dem Kurs-Kürzel: nur a–z, 0–9, Bindestrich
export const dateiName = (kurs, format = 'feed') => `inselwelt-${String(kurs).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'karte'}${format === 'story' ? '-story' : ''}.png`;

function rundRechteck(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function kuerzen(ctx, text, breite) {
  if (ctx.measureText(text).width <= breite) return text;
  while (text.length > 1 && ctx.measureText(text + '…').width > breite) text = text.slice(0, -1);
  return text + '…';
}

function wellen(c, hoehe) {
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 4; c.lineCap = 'round';
  for (let y = 30; y < hoehe; y += 80) for (let x = (y / 80) % 2 ? 20 : 90; x < BREITE; x += 170) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y - 14, x + 40, y); c.quadraticCurveTo(x + 60, y + 14, x + 80, y); c.stroke(); }
}

// Plakat: Titel, darunter entweder `foto` (ein Canvas, die Karte in den Farben des Stands, BILD.b × BILD.h Pixel groß) oder
// Balken (`zeilen`: [{ titel, anteil 0..1, farbe }]), dann die große Zahl und der Link im Bild.
// texte: { titel, kurs, prozentLabel, frage, link }
export function zeichnePlakat(canvas, { format = 'feed', foto, zeilen, gesamt, texte, schrift, farben }) {
  const F = FORMATE[format], HOEHE = F.h;
  canvas.width = BREITE; canvas.height = HOEHE;
  const c = canvas.getContext('2d');
  const tinte = farben?.tinte ?? '#3A342C', papier = farben?.papier ?? '#F6EFDC', gedaempft = '#6B6455', leer = '#E2D8BE', ap = '#E8884A';
  c.fillStyle = '#BFDDEA'; c.fillRect(0, 0, BREITE, HOEHE); wellen(c, HOEHE);
  c.textBaseline = 'alphabetic'; c.textAlign = 'center'; c.fillStyle = tinte;
  c.font = `800 82px ${schrift}`; c.fillText(texte.titel, BREITE / 2, F.titel);
  c.font = `600 36px ${schrift}`; c.fillStyle = gedaempft; c.fillText(kuerzen(c, texte.kurs, 900), BREITE / 2, F.kurs);
  // Feld
  const { x, y, b, h } = F.feld;
  rundRechteck(c, x, y, b, h, 34); c.fillStyle = papier; c.fill();
  c.save(); rundRechteck(c, x, y, b, h, 34); c.clip();
  if (foto) c.drawImage(foto, x, y, b, h);
  else {
    const n = Math.max(1, zeilen.length), schritt = (h - 70) / n, bh = Math.min(34, schritt - 12), lb = 300, bx = x + 40 + lb + 14, bw = x + b - 40 - 90 - bx;
    c.font = `700 ${Math.min(30, bh * 0.9)}px ${schrift}`; c.textAlign = 'left';
    zeilen.forEach((z, i) => {
      const yy = y + 45 + i * schritt;
      c.fillStyle = tinte; c.fillText(kuerzen(c, z.titel, lb), x + 40, yy + bh * 0.82);
      rundRechteck(c, bx, yy, bw, bh, bh / 2); c.fillStyle = leer; c.fill();
      if (z.anteil > 0) { c.save(); rundRechteck(c, bx, yy, bw, bh, bh / 2); c.clip(); rundRechteck(c, bx, yy, Math.max(bh, bw * z.anteil), bh, bh / 2); c.fillStyle = z.farbe; c.fill(); c.restore(); }
      rundRechteck(c, bx, yy, bw, bh, bh / 2); c.lineWidth = 2.5; c.strokeStyle = tinte; c.stroke();
      c.textAlign = 'right'; c.fillStyle = tinte; c.fillText(`${prozent(z.anteil)} %`, x + b - 40, yy + bh * 0.82); c.textAlign = 'left';
    });
  }
  c.restore(); rundRechteck(c, x, y, b, h, 34); c.lineWidth = 7; c.strokeStyle = tinte; c.stroke();
  // große Zahl und Frage
  c.textAlign = 'center'; c.fillStyle = tinte; c.font = `800 160px ${schrift}`; c.fillText(`${prozent(gesamt)} %`, BREITE / 2, F.zahl);
  c.font = `700 38px ${schrift}`; c.fillStyle = gedaempft; c.fillText(texte.prozentLabel, BREITE / 2, F.label);
  c.font = `600 32px ${schrift}`; c.fillText(texte.frage, BREITE / 2, F.frage);
  // Link als Knopf unten: so groß, dass man ihn auch im verkleinerten Feed liest, und er schrumpft, bis er passt
  let px = 44; c.font = `800 ${px}px ${schrift}`; while (c.measureText(texte.link).width > 860 && px > 24) { px -= 2; c.font = `800 ${px}px ${schrift}`; }
  const lw = Math.min(960, c.measureText(texte.link).width + 90), lx = (BREITE - lw) / 2;
  rundRechteck(c, lx, F.link, lw, F.linkH, F.linkH / 2); c.fillStyle = ap; c.fill(); c.lineWidth = 5; c.strokeStyle = tinte; c.stroke();
  c.fillStyle = '#fff'; c.fillText(texte.link, BREITE / 2, F.link + F.linkH / 2 + px * 0.34);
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
