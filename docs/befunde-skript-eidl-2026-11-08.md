# Befunde am Skript, 2026-11-08

Beim Extrahieren des Graphen, beim Schreiben der Fragen und bei der unabhängigen Durchsicht ist den Agenten
am EiDL- und am DS-Skript einiges aufgefallen. Keine Frage stützt sich auf eine der ungenauen Stellen; die
Liste ist für die Pflege der Skripte (`eidl-skript/devnotes/TODO.md`, ds-skript). Nicht von Hand
nachgeprüft — jede Zeile ist ein Hinweis, kein Urteil.

Nachgeprüft mit Zitaten und Lösungsvorschlägen als HTML-Übersicht (58 Punkte); im Skript nachgezogen in
`0513757` (2026-11-09), die Fragen hier auf diesem Stand seit 2026-11-10. Neue Befunde: `befunde-skript-eidl-2026-11-10.md`.

## Fachlich falsch oder ungenau

- **Kap. 11 Aktivierungsfunktionen:** „Bei Swish und GELU verschwindet die Ableitung nur asymptotisch“ —
  SiLU' ist bei y ≈ −1,28 null, GELU' bei y ≈ −0,75 (Tiefpunkt der Delle).
- **Kap. 14 Autoencoder:** „`weight_decay` addiert λ‖W‖²“ — PyTorchs `weight_decay=λ` entspricht (λ/2)‖W‖².
- **Kap. 14:** BatchNorm „auf eine Normalverteilung normieren“ — gemeint ist Mittelwert 0, Varianz 1
  (so das Glossar).
- **Kap. 15 VAE:** „für die Optimierung macht das keinen Unterschied“ (Faktor vor dem Rekonstruktionsterm)
  gilt nur bei fester Decoder-Varianz; sonst verschiebt er das Gewicht des KL-Terms (β-VAE). Folie VL 09
  sagt sogar „genau der negative ELBO“.
- **Kap. 15:** linearer Autoencoder findet PCA „bis auf Drehung und Vertauschung“ — allgemein nur bis auf
  eine invertierbare lineare Abbildung desselben Unterraums.
- **Kap. 22 GANs:** „log(1 − D(G(z))) ist flach“ stimmt im Logit bzw. in den Parametern von G
  (sättigendes Sigmoid), nicht als Funktion von D (dort Steigung ≈ −1 bei D = 0).
- **Kap. 20 Transformer, BLEU:** „bestraft abweichende Übersetzungslänge“ — die Brevity Penalty bestraft
  nur zu kurze Übersetzungen (so Folie VL 10).
- **Kap. 19 RNN, LSTM:** „forget (was aus c_{t−1} gelöscht wird)“ legt f = 1 als „löschen“ nahe, das
  Gegenteil der üblichen Formel; Formeln fehlen im Skript.
- **Kap. 21 Faltung, Pooling:** Binning heißt „disjunkt“, gleich danach bestimmt der Stride den Überlapp;
  Pooling wird „mit Überlapp“ definiert, das Beispiel mit Stride 2 hat keinen.
- **Kap. 13 Universelle Approximation:** Schritt 5 schreibt ℝⁿ → ℝⁿ (vermutlich ℝⁿ → ℝᵐ); Schritt 1
  „stetige Funktionen sind integrierbar“ gilt nur auf beschränkten Bereichen.
- **Kap. 7 Loss-Funktionen:** Tabelle nennt „sign“ als Aktivierung des Perzeptrons, die Inferenz ist die
  Iverson-Klammer in {0, 1}. Die Trennbarkeits-Box rechnet „BCE = −2 ln σ(w)“ als Summe, ohne das 1/N der
  eigenen Definition.
- **Kap. 8 Gradientenabstieg, Schlucht-Absatz:** „ab ρ = 2/λ₂ = 0,2 divergiert“ — bei genau 0,2 pendelt
  das Verfahren mit konstantem Betrag, es divergiert erst darüber; ebenso beginnt das Zickzack erst für
  ρ > 0,1 (bei genau 0,1 ist der Faktor 0, ein Schritt landet im Minimum).
- **Kap. 1:** k-fold Cross-Validation „reihum jeden Teil als Testset“ widerspricht „Testset genau einmal
  anfassen“ wenige Zeilen später (gemeint: Validierungsset).
- **DS, expectation-maximization, „Jensen to the rescue“:** Aus ℓ ≥ Σ pⱼ log fⱼ folgt nicht
  ℓ(θ⁽ᵗ⁺¹⁾) ≥ ℓ(θ⁽ᵗ⁾), solange die Schranke bei θ⁽ᵗ⁾ nicht scharf ist (erst mit q = Posterior).
  Abschnitt „Auxiliary Functions“ verlangt Q(θ, θ) = ℓ(θ), rechnet später selbst ℓ − Q(θ, θ) = KL + H(q);
  gemeint ist L = Q + H(q).
- **DS, NumPy:** „`long` (kompatibel mit dem Python-`int`)“ — `long` hat feste Breite, Python-`int` nicht.

## Benutzt, bevor es eingeführt ist

- ReLU in Kap. 9 und 10 (definiert in Kap. 11); σ, ReLU und `nn.Linear` schon in Kap. 2.
- Overfitting in Kap. 13 und am Anfang von Kap. 14 (erklärt unter „Tricks beim Training“).
- Faltung in Kap. 10 (definiert in Kap. 21); Batch/`DataLoader` in Kap. 5 (erst in Kap. 8).
- PyTorch-Tensor in Kap. 4 (`return_tensors="pt"`) vor Kap. 5; `criterion`, `optimizer`, `backward` im
  Code von Kap. 6 (Text verweist auf Kap. 7/8).
- Kap. 17 vergleicht mit GANs vor dem GAN-Kapitel; ViT wird mit CNNs verglichen, die danach kommen.

## Angekündigt oder zugeordnet, aber nicht im Text

- **Verschwindender Gradient:** Glossar und Kap. 12 („Tricks gegen verschwindende Gradienten“) verweisen
  auf Kap. 11, dort steht nichts dazu.
- **Manifold-Hypothese:** Glossar ordnet sie Kap. 17 zu, definiert ist sie nur in Kap. 14.
- **Layer-Normalisierung:** in Kap. 8 angekündigt, nirgends definiert. Multi-Head- und Cross-Attention nur
  genannt; Kausalmaske, Bias von Faltungsschichten, Fourier-Transformation, transponierte Faltung,
  Diffusionsmodelle, KV-Cache kommen nicht vor.
- **Kap. 25 Destillation:** Die Übung fragt, warum mit T² multipliziert wird; die Antwort steht nur in der
  Sprechernotiz.
- Glossar verlinkt drei Begriffe auf Kap. 4, die dort nicht erklärt werden (kombinierter Detection-Loss,
  Multimodal/Encoder-Decoder, Finetuning mit Einfrieren).
- **EiDL-Analysis-Hintergrund:** Ableiten in einer Variablen (Produkt-, Quotientenregel, exp/ln) fehlt;
  die Hesse-Matrix hat einen Abschnitt, aber kein Gewicht im Rest des Buchs. Broadcasting-Regel („Achsen
  von hinten vergleichen“) steht weder im DS- noch im EiDL-Skript.

## Skript und Folien widersprechen sich

- Folie VL 07: „GELU ist heute die Standardwahl in Transformern“ — Skript: heutige LLMs nutzen SiLU/SwiGLU.
- Folie VL 12: „Llama2-7B etwa 8,6 GB“ passt zu keiner Präzision; das Skript (13,5 GB fp16, gut 4 GB in
  4 Bit) stimmt. VL 12 nennt den Embedding-Code „Weg 1“, das Skript „Weg 2“; das Rezept in VL 14 hat
  5 Punkte, im Skript 6.
- Notiz zu Folie VL 14: „WALKING − WALK + SWIMMING = SWAM“ — im Skript korrekt WALKED/SWIM.
- Glossar zur universellen Approximation: „eine versteckte Schicht“, „beschränkter Bereich“ — Kap. 13:
  „kompakt“, schmale tiefe Netze.
- Kap. 4 sagt, Modell **und** Daten müssen auf die GPU; das Snippet verschiebt nur `model` (die Folie
  auch `input_ids`).

## Kleinigkeiten

- Kap. 6, Numerik-Box: „Ihr Loss“ (Sie-Anrede).
- Blatt 05: σ: ℝ → [0, 1], Skript: (0, 1).
- Notationswechsel: Kap. 14 n, k → D, L; Kap. 15 Übung z, Text y; Kap. 17 v erst latenter Vektor, dann
  Logit-Vektor; Kap. 21 Übung Σ g(x−k) f(k) vs. Definition f ∗ g; KL als D(q‖p) (EiDL) vs. H(p‖r) (DS).
- Kap. 12: zwei Abschnitte „Take-Home Message“, der zweite ohne eigenen Anker.
- Kap. 10: Das Rechenbeispiel „Backprop durch Faltung und ReLU“ ist Aufgabe 4 der Zweitklausur 2025 mit
  denselben Zahlen (die Fragen hier nehmen andere).
