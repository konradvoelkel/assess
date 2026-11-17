# Sicherheitshinweise melden

## Unterstützte Versionen

Es gibt genau einen unterstützten Stand: den, der auf
[assess.konradvoelkel.com](https://assess.konradvoelkel.com/) läuft, und damit den aktuellen
`main`-Branch. Ältere Stände werden nicht zurückgepflegt.

## Melden

Bitte **keine** öffentlichen Issues für Sicherheitslücken. Stattdessen eine E-Mail an die
Kontaktadresse im [Impressum](https://assess.konradvoelkel.com/impressum/). Eine Antwort folgt in
der Regel innerhalb weniger Tage.

Was dazuzählt, gemessen an dem, was die [Datenschutzerklärung](texte/datenschutz.md) verspricht:

- alles, womit die Seite Daten aus dem Browser schickt, etwas von einem fremden Server lädt oder
  einen Cookie setzt;
- alles, womit sie ohne den Klick auf „Auf diesem Gerät merken“ etwas im Browser speichert, oder womit
  eine fremde Seite den gemerkten Fortschritt lesen oder ändern kann;
- Skript in einer Seite, das nicht von hier stammt (XSS, etwa über Fragetexte, Formeln oder eine
  importierte Fortschrittsdatei), und Wege an der Content Security Policy vorbei;
- Dateien, die nicht zur Seite gehören und trotzdem ausgeliefert werden.

Was nicht dazuzählt:

- Die Lösungen stehen im Browser: Die Seite rechnet alles dort, also liegen Fragen und Antworten in
  `data.<sprache>.json`, und in der Vorschau zeigt `/<kurs>/review/` sie offen. Das ist ein
  Selbsttest, keine Prüfung; wer nachsieht, betrügt nur sich.
- Fachliche Fehler in Fragen und Erklärungen: Die bitte über „Probleme melden“ (das ? an jeder Frage)
  oder die Kontaktadresse.
- Fehler im Skript selbst gehören zum Skript, nicht hierher.

Server, Zertifikat und Kopfzeilen (CSP, `X-Robots-Tag`) verwaltet ein eigenes Repo; Meldungen dazu
gehen trotzdem an dieselbe Adresse.
