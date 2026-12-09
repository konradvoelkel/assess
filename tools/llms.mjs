// llms.txt (https://llmstxt.org/): eine kurze Textdatei im Wurzelverzeichnis, die einem Sprachmodell sagt, was die Seite ist und wo
// das Wichtige steht. Optional und ohne Einfluss auf Google (Googles Suche ignoriert sie); andere Anbieter lesen sie teils. Die Datei
// wird beim Bau aus denselben Daten wie die Seiten erzeugt, damit sie nie von ihnen abweicht. Aufbau: H1 mit dem Namen, ein Zitatblock
// mit der Zusammenfassung, Absätze, dann H2-Abschnitte mit Listen aus `- [Name](URL): Beschreibung`.
const zeile = ({ titel, url, beschreibung }) => `- [${titel}](${url})${beschreibung ? `: ${beschreibung}` : ''}`;

export function llmsTxt({ name, zusammenfassung, absaetze, kurse, seiten }) {
  const teile = [`# ${name}`, `> ${zusammenfassung}`, ...absaetze];
  for (const k of kurse) {
    teile.push(`## ${k.titel}`, [zeile({ titel: 'Kurs: Chat mit Übungsfragen', url: k.url, beschreibung: k.beschreibung }),
      ...(k.karte ? [zeile(k.karte)] : []), ...(k.karteSimpel ? [zeile(k.karteSimpel)] : [])].join('\n'));
    teile.push(`### Kapitel (${k.kapitel.length})`, k.kapitel.map(zeile).join('\n'));
  }
  teile.push('## Über das Angebot', seiten.map(zeile).join('\n'));
  return `${teile.join('\n\n')}\n`;
}
