# Befunde am Skript, 2026-11-10

Beim Nachziehen auf Skriptstand `0513757` (siehe `SKRIPT_NACHZUG.md`) aufgefallen, fast alle in den neu
geschriebenen Stellen. Keine Frage stützt sich auf eine davon. Nicht von Hand nachgeprüft.

## Fachlich

- **Kap. 5 Tensoren, DataLoader:** Der neue Absatz sagt, der `DataLoader` mische und lege die Batches im
  Hintergrund bereit. Voreingestellt tut er beides nicht: Mischen erst mit `shuffle=True`, Laden in
  Hintergrundprozessen erst mit `num_workers > 0` (mit torch im venv des Skripts geprüft).
- **Kap. 11, verschwindende Gradienten:** „solange die Gewichte nicht groß sind, höchstens 4⁻¹⁰“ gilt streng
  nur für |w| ≤ 1; mit Gewichten 2 ist der Faktor je Schicht bis zu ½, mit 8 bis zu 2.
- **Kap. 21 Pooling:** „Pooling folgt derselben Formel mit k = s = Poolgröße“ passt seit der neuen
  Definition mit allgemeinem Stride s nur noch für s = k.

## Ungenau oder unvollständig

- **Kap. 15 VAE:** Die Kurzformel „negativer ELBO bis auf die Gewichtung der beiden Terme“ lässt die
  additive Konstante weg; der Folgesatz nennt sie.
- **Analysis-Hintergrund:** Der neue Kasten „Vorausgesetzt: Ableiten in einer Variablen“ benutzt σ, ohne es
  zu definieren.
- **Kap. 7:** Die BCE steht mit `log`, die Log-Likelihood mit `ln`; dass `log` der natürliche Logarithmus
  ist, steht nirgends.
- **Glossar:** kein Eintrag zur Layer-Normalisierung; Kap. 8 schreibt „Layer Normalization“, Kap. 20
  „Layer-Normalisierung“.

## Struktur und Anker

- **Kap. 5:** Der Absatz zu Batch-Achse und DataLoader steht nach „Ausflug beendet.“ noch unter der
  Überschrift „Ausflug: Tensoren in der Mathematik“, ohne eigene Überschrift, also nicht verlinkbar.
- **Kap. 8:** Der Link zur Hesse-Matrix zeigt auf die Analysis-Seite, nicht auf deren Abschnitt.
- **Kap. 14:** „Beides zugleich: ein Encoder, zwei Köpfe“ ergibt den Anker `beides-zugleich-ein-encoder-zwei-k-pfe`
  (mystmd lässt den Umlaut weg). Er funktioniert, ein explizites Label wäre stabiler.
