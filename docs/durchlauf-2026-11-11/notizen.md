# Arbeitsnotizen zum Durchlauf (Zwischenstand, geht in bericht.md auf)

## Vorgehen
- Lokaler Bau, Browser-Panel, Durchlauf-Modus je Block von 40. Antworten vor dem Spielen aus dem Export ohne Lösung festgelegt.
- Klick per `button.click()` auf den Knopf mit dem gewählten Optionstext (derselbe Weg wie die Zifferntasten der Seite), danach Screenshot.
- Automatische Prüfung je Frage: horizontales Überlaufen von Frage, Optionen, Rückmeldung.
- Blöcke: 0–39 Desktop 1200 px.
- Nach dem Block: Erklärungen aus dem YAML nachgelesen (scratchpad/nach.mjs), Links 0, 10, 20, 30 + Zweifel geöffnet.

## Übergreifende Beobachtungen
- `*kursiv*` wird nicht gerendert (empfehlungssystem-latent-space-5). Am Ende über alle Texte zählen.
- Satzzeichen nach Inline-Formel kann allein umbrechen (relu-varianten-elu-swish-gelu-4).
- Fußzeile (Impressum/Datenschutz) steht im Verlauf direkt unter der aktuellen Frage, zwischen Frage und Antwortknöpfen.
- Zu prüfen: Nach Antwort auf vanishing-gradient-sigmoid-4 war die nächste Frage im Screenshot nicht sichtbar, nur ihre Optionen (Scroll-Timing oder echtes Problem?).
- Längste Option = richtige: Block 0: 6 von 34 (unauffällig, Zufall wären 8,5).

## Stand
- Block 0–39 fertig: 40/40 richtig, 4 Befunde.

## Nach Block 40–79 (375 px)
- 40/40 richtig. Links 40, 50, 60, 70 + Abschnitte PCA, Tricks, Klassifikator geöffnet: passen.
- Browser-Panel ist „hidden“: weiches Scrollen läuft nicht verlässlich weiter. Der Helfer setzt deshalb nach jeder Antwort die Endlage (ganz unten), die die App per scrollIntoView ansteuert. Im Bericht als Einschränkung nennen.
- 375 px: Antwortknöpfe nehmen bis zur halben Höhe ein; sobald die nächste Frage erscheint, rutscht der Anfang der Rückmeldung („Richtig.“/Erklärung) oben aus dem Bild. Gemessen (FBCUT): 41,42,43,45,46,47,49(212 px),50,51(156),55,56,57,58,59,64,66(120),67,69(177),70,72,75,77,78 = 23 von 39.
- Letzte Frage einer Runde: Auswertung erscheint 0,65 s nach der Antwort und scrollt die Rückmeldung der letzten Frage weg (auch am Desktop).
- Codeblöcke laufen in 375 px seitlich über (nur ~35 Zeichen sichtbar): 50 (857 px in 283), 52, 56, 59, 60, 70, 73, 78. Entscheidender Teil oft unsichtbar (52: `labels`, 56: `weight_decay`, 59: `nn.Softmax`). Am Ende alle Fragen automatisch messen und Befunde je Frage ergänzen.
- Inline-Code bricht mitten im Ausdruck um (berechnungsgraph-dag-1: `L = (w` / `* x + b) ** 2`).
- Muster Sprache: Satz beginnt mit Formel direkt nach Formel + Punkt („= 1,9. 1,8 entsteht“, „= 1/64. 1/12 entsteht“). Am Ende per Regex zählen.
- Muster: Wahr/Falsch-Fragen teils mit „Wahr oder falsch:“ (Autoencoder), teils als nackte Aussage (Aktivierungsfunktionen, Autograd); Erklärung teils mit „Falsch.“/„Wahr.“ vorn, teils ohne. Am Ende zählen.
- Längste Option = richtige (Quelltextlänge): Kapitel Autoencoder 14 von 31 Fragen mit 3–4 Optionen. Am Ende mit gerenderter Länge über alle Fragen rechnen.
- Skript: „nn.Dropout(0.3) setzt 30 % auf null“ ist locker formuliert (jeder Eintrag mit Wahrscheinlichkeit 0,3); Frage dropout-batchnorm-1 folgt dem Skript.

## Nach Block 80–119 (Desktop)
- 40/40 richtig. Links 80, 90, 100, 110 geöffnet: passen.
- Zu ähnlich: relu-1 ↔ backprop-von-hand-skalar-1 (Ableitung von ReLU, fast gleiche Optionen); autograd-backward-grad-1 ↔ forward-backward-pass-1 („Was tut backward()?“, gleiche Ablenker Update/Nullsetzen).
- Inline-Formeln brechen an = und → um (reverse-mode-vs-forward-mode-1 „f: ℝⁿ →“ / „ℝᵐ?“, geteilte-gewichte-gradient-3, backprop-faltung-relu-rechnen-1/3). Am Ende automatisch zählen (beide Breiten).
- Erklärungen über 50 Wörter: vanishing-gradient-sigmoid-5 (57), relu-varianten-5 (52), backprop-von-hand-skalar-2 (58). Am Ende zählen.
- Schrift der Seite ist system-ui; sah in zwei Sitzungen verschieden aus (kein Befund).

## Nach Block 120–159 (375 px)
- 40/40 richtig. Links 120, 130, 140, 150 und die ersten DS-Links (PCA, quadratische Abweichung) geöffnet: passen.
- Muster: Bei Wahr/Falsch-Fragen mit Lösung „Falsch“ beginnt die Erklärung mit „Falsch.“; bei richtiger Antwort steht dann „Richtig. Falsch. …“ untereinander (relu-stueckweise-linear-4, vanishing-gradient-sigmoid-4, expressivity-learnability-4, schueler-uebertrifft-lehrer-1). Am Ende per Regex zählen und je Frage Befund ergänzen.
- FBCUT in diesem Block: 24 von 39.
- Tastatur: Nach Tastenwahl hat die erste Option den Fokusring (gewollt, kein Befund).
- distillation-loss-temperatur-4 mit torch nachgerechnet: 0.0 stimmt.

## Nach Block 160–199 (Desktop)
- 40/40 richtig. DS-Links geöffnet: Unabhängigkeit, Varianz, Logarithmus, GMM, Jensen, Datentypen passen; GdgZ landet einen Abschnitt zu früh.
- logarithmus-4 mit NumPy nachgerechnet: stimmt.
- Auswertung nach einer Runde nur aus Vorkenntnis-Kapiteln: Überschrift „Nach Kapiteln“ steht ohne Balken da (leere Liste). Kleiner Robustheitspunkt.
- PLAN für den Schluss (automatische Messung über alle 915 Fragen, beide Breiten, im Browser): (1) Codeblock breiter als Blase, (2) Inline-Formel über zwei Zeilen, (3) Satzzeichen nach Formel am Zeilenanfang, (4) Klammer vor Formel am Zeilenende. Befunde (1)@375, (3), (4) je Frage in fragen.jsonl nachtragen; (2) nur zählen und kurze Formeln listen. Dazu per Skript: Erklärung beginnt mit „Falsch.“/„Wahr“, Muster „Formel. Formel“, `*kursiv*`, Erklärungen > 50 Wörter, richtige Option deutlich die längste (gerenderte Länge), Wahr/Falsch-Präfix uneinheitlich.
- Deshalb ab jetzt Umbruchmuster nicht mehr von Hand je Frage notieren.

## Nach Block 200–239 (375 px)
- 40/40 richtig, keine Einzelbefunde. DS-Links (Datentypen, lineare Regression, Regularisierung, NumPy, Normalverteilung) passen; die DS-Seiten haben nur wenige Überschriften, die Links sind entsprechend grob (ganzer H2-Abschnitt).
- standardisierung-3 mit NumPy nachgerechnet: 5.0 9.0 stimmt.
- 375 px: Bei zweizeiligem Kapitelnamen stehen die drei Schwierigkeitspunkte untereinander (Screenshot normalverteilung-4.png); betrifft alle DS-Kapitel mit langem Titel („Regressionsanalyse: kleinste Quadrate und Regularisierung“, „Die Gausssche Normalverteilung und der zentrale Grenzwertsatz“, „Dimensionsreduktion: Hauptkomponentenanalyse (PCA)“, „Expectation Maximization und gemischte Gauss-Modelle“).
- Schreibweise: Kapiteltitel aus dem DS-Skript „Gausssche“/„Gauss-Modelle“, Fragen schreiben „Gaußschen“.
- „Als Nächstes dran“ zeigt die Konzeptbeschreibung als Lernziel im Infinitiv („… beschreiben und ausrechnen“); liest sich ohne Einleitung etwas abgehackt. Idee: „Lernziel:“ davor.
- FBCUT Block 200–239: 23 von 39.

## Nach Block 240–279 (Desktop)
- 40/40 richtig, keine Einzelbefunde. Links 240, 250, 260, 270 und „Kreuzentropie → #verbundentropie“ geprüft: Kreuzentropie steht tatsächlich im Abschnitt „Verbundentropie“ des DS-Skripts (Link stimmt, Abschnittsname passt nicht zum Begriff; Sache des DS-Skripts).
- Beobachtung: Die DS-Grundlagenfragen (Blöcke 160–279) sind durchweg sauber; richtige Antwort oft an Position 0 der Quelle (wird gemischt, kein Problem).

## Nach Block 280–319 (375 px)
- 40/40 richtig; 3 Einzelbefunde (e/N, 2n+1, Tupel mit Dezimalkomma). Links im CNN-Kapitel passen (Abschnitte Interpretation, ASML-Beispiel, Faltungstheorem, Pooling, 2D).
- Stilnotiz: Zahlen stehen mal als Formel ($5$), mal als Text (5), auch innerhalb einer Frage (faltung-parameter-sharing-2). Am Ende evtl. zählen: Optionen mit nackter Zahl vs. Formelzahl.
- Am Ende per Regex prüfen: Tupel mit Dezimalkomma und Komma-Trenner `\(\d+, .*\d{,}\d`.

## Nach Block 320–359 (Desktop)
- 40/40 richtig; 1 Einzelbefund (`*welche*`). Links im GAN-Kapitel passen zu den Überschriften (Aufbau, GAN-Training, Conditional GANs, Wasserstein wozu/was, CycleGAN).
- Zu ähnlich: gan-mode-collapse-4 und -6 fragen dieselbe Einsicht ab (Ableitung nach dem Logit sättigt), -5 rechnet sie; drei von sechs Fragen des Konzepts.
- Lange Erklärung: gan-mode-collapse-4 (über 54 Wörter, formeldicht).

## Nach Block 360–399 (375 px)
- 40/40 richtig; 1 Einzelbefund (`*Generator*`). Links im Kapitel Gradientenabstieg passen zu den Überschriften.
- Stand: 400 von 915 gespielt, 400 richtig. Einzelbefunde bisher: 21 in 17 Fragen.

## Nach Block 400–439 (Desktop)
- 40/40 richtig, keine Einzelbefunde. Link „Ableiten in einer Variablen“ führt ohne Anker an den Kapitelanfang; dort steht der Kasten „Vorausgesetzt: Ableiten in einer Variablen“, passt also.
- Zu ähnlich (Grundlagenkapitel doppeln Stoff der Hauptkapitel, vom Graphen her gewollt, im Chat aber spürbar): kettenregel-1 ↔ kettenregel-mehrere-pfade-1 (gleiche Formel, fast gleiche Optionen); richtungsableitung-1 ↔ gradient-steilster-anstieg-1; richtungsableitung-3 ↔ gradient-steilster-anstieg-3; schwache-ableitung-1/-4 ↔ relu-1/relu-4 ↔ backprop-von-hand-skalar-1; ableitungsregeln-6 ↔ (Sigmoid-Ableitung, kommt noch in logistische-regression?).

## Nach Block 440–479 (375 px)
- 40/40 richtig; 3 Einzelbefunde (lange Matrix-Erklärung, Formel ragt 6 px aus der Blase, Doppelpunkt-Abstand). Links in „Latente Räume geometrisch“ und LinAlg passen.
- Erste echte Überbreite einer Formel (embedding-bias-1): am Ende automatisch über alle Fragen messen (Formel breiter als Blase, beide Breiten).
- Stand: 480 von 915, alle richtig.

## Nach Block 480–519 (Desktop)
- 40/40 richtig; 2 Einzelbefunde. Links in „LLMs benutzen“ und „Logistische Regression“ passen.
- SKRIPT-WIDERSPRUCH (für den Bericht, Abschnitt Skript): Kapitel „LLMs benutzen“ (Abschnitt „Wie geht eigentlich … eine Anwendung?“) beschreibt hAInrich als RAG: gefundene Dokumente gehen „mit Weg 4 als Kontext in den Prompt eines LLM“. Kapitel „Anwendungsbeispiele“ beschreibt hAInrich als semantische Suche, die die handgeschriebene Antwort des Top-Treffers zeigt; die Frage semantische-suche-embeddings-5 sagt dazu „Generiert wird nichts“. Beide Fragegruppen folgen jeweils ihrem Kapitel, zusammen widersprechen sie sich für jemanden, der beide sieht.
- „grob das Vierfache“ wird in drei Fragen abgefragt (llm-speicherbedarf-3, -4, lora-finetuning-4).

## Nach Block 520–559 (375 px)
- 40/40 richtig; 3 Einzelbefunde. Links passen bis auf pytorch-trainingsschleife-3.
- Zu ähnlich (DS-Grundlagen ↔ EiDL-Kapitel „Loss-Funktionen und Maximum Likelihood“): maximum-likelihood-prinzip-1 ↔ maximum-likelihood-1; maximum-likelihood-prinzip-2 ↔ maximum-likelihood-2 / log-likelihood-2; maximum-likelihood-prinzip-3 ↔ log-likelihood-1 (fast wortgleich, gleiche Ablenker); bce-als-negative-log-likelihood-1 ↔ bernoulli-verteilung-3; bce-als-negative-log-likelihood-3 ↔ unabhaengigkeit-4; binaere-kreuzentropie-1 ↔ log-likelihood-3; mse-als-gauss-likelihood-1 ↔ kleinste-quadrate-4 / normalverteilung-3. Außerdem sigmoid-ableitung-1 ↔ ableitungsregeln-6; pytorch-trainingsschleife-1/-4 ↔ autograd-trainingsschritt-4 ↔ forward-backward-pass-1.
- Unfettes „nicht“ in einer Aussage (softmax-vs-sigmoid-multilabel-4): am Ende per Skript alle Fragen mit unfettem „nicht“/„kein“ im Fragetext listen (Guide: „wenn nicht, dann fett“).
- Stand: 560 von 915, alle richtig.

## Block 560–599 (Desktop 1200 px)
40/40 richtig. Kapitel Loss-Funktionen (Rest) und Netze von Hand.
- 574 logreg-trennbare-daten-4: Codezeile auch am Desktop abgeschnitten (Screenshot).
- 587, 596: Erklärung beginnt mit „Falsch.“ → „Richtig. Falsch. …“ (Muster, Schlussmessung).
- 590: Fragezeichen nach Formel bricht in neue Zeile um (Muster, Schlussmessung).
- Zu ähnlich: logik-verketten-nor-1/-2/-4 behandeln dreimal denselben Unterschied (1−ReLU(x)−ReLU(y) gegen 1−ReLU(x+y)); interpolation-vs-extrapolation-2/-3 gleiche Formel, Erklärung von -3 verrät Lösung von -2.
- Links geprüft (560, 563, 570, 575, 580, 587, 590, 596): passen. KL-Fragen verlinken auf „Übung“, dort steht der Stoff tatsächlich. MSE aus Gauß-Rauschen steht im Skript nur als ein Satz mit Übungshinweis (Zeile 64), die Fragen 560–562 rechnen diese Übung aus.
- Skript geprüft: „4 Hidden Layers zu je 4 Neuronen“, „|x| kostet zwei Schichten vorweg“, weight_decay/rechtzeitig aufhören: alles gedeckt.

## Block 600–639 (375 px)
40/40 richtig. Kapitel Neuron und Perzeptron, Anfang Perzeptron trainieren.
- 610, 615: Erklärung benutzt uneingeführte Größe (c bzw. 20).
- Codeblöcke laufen über: 606 (Werte von X abgeschnitten), 618 (letzter Wert von X abgeschnitten), 625.
- 609: „$x_2$-Achse“ bricht zwischen Formel und Bindestrich um (Schlussmessung: auch Bindestrich nach Formel prüfen).
- Sprache übergreifend: Kapitel „Neuron und Perzeptron“ nennt die Booleschen Funktionen UND/ODER/NAND, Kapitel „Netze von Hand bauen“ AND/OR/NAND/NOR (folgt dem Skript, das selbst wechselt).
- Zu ähnlich über Kapitel hinweg: xor-mit-mlp-1 ↔ xor-netz-von-hand-1 (Zerlegung XOR = UND(ODER, NAND)); xor-mit-mlp-2 ↔ xor-netz-von-hand-2 (dieselbe Rechnung für (1,1) mit denselben Schwellen); linear-trennbar-2 ↔ boolesche-funktionen-als-neuron-2 (Schwelle 1,5 gibt UND); linear-trennbar-3/-4 ↔ xor-netz-von-hand-3.
- Links: alle Fragen zu Perzeptron, Hyperebene, Abstand, Bias, Trennbarkeit zeigen auf „Das Perzeptron“ (75 Zeilen Skript, keine feinere Überschrift vorhanden) – passt, aber grob.

## Block 640–679 (Desktop 1200 px)
40/40 richtig. Rest Perzeptron trainieren, Representation Learning und Graphen, Anfang RNN.
- 641: „4. 25“ (Zahl. Zahl); 673: „(3, 2). (3, 3)“ gleiches Muster (Schlussmessung).
- Links: 661 (Spektrogramm) und 664/667 (Wortgraph, Markovkette zweiter Ordnung) landen einen Abschnitt daneben.
- Kapitel RNN: Optionen enden mit Punkt (676, 679), in den anderen Kapiteln ohne Punkt → Schlussmessung „Optionen mit Schlusspunkt je Kapitel“.
- Skript geprüft: Novikoff-Schranke R²/γ² mit Start w=0; Tabelle verallgemeinertes Perzeptron (tanh und σ mit „?“); Transfer-Beispiel; Random Walk = Gleichverteilung über ausgehende Kanten. Alles gedeckt.

## Block 680–719 (375 px)
40/40 richtig. Rest RNN, Anfang Tensoren.
- Codeblöcke laufen über, entscheidender Teil unsichtbar: 691 (Screenshot), 700 (`batch_first=True` endet bei „batch_first=“), 702, 713 (`matrix_rank` abgeschnitten), 699.
- 712: schließende Klammer nach Formel rutscht in die nächste Zeile; 699: Inline-Code `[1, 4, 20]` bricht innen um (Schlussmessung).
- Zu ähnlich: lstm-pytorch-achsen-2/-3/-4/-5 hängen alle an derselben Achsenreihenfolge; rnn-bptt-geteilte-gewichte-1 ↔ -4 (entfaltetes Netz).
- Links: alle RNN-Grundfragen auf „RNNs“, Tensor-Fragen auf „Ausflug: Tensoren in der Mathematik“ (88 Skriptzeilen, keine feinere Überschrift). Passt.

## Block 720–759 (Desktop 1200 px)
40/40 richtig. Rest Tensoren, Anfang Transformer. Keine Einzelbefunde von Hand.
- „Zahl. Zahl“ in Erklärungen: 720 („5. 9“), 725 („12. 24“), 740 („1/3. 3/4“), 747 („4. 4/3“) → Schlussmessung.
- 757: Erklärung 57 Wörter → Schlussmessung.
- Gewichtung: sieben Fragen zum BLEU-Score, der im Skript unter „Historie“ in einem Absatz steht; alle Details (Deckelung, n = 1…4, BP-Formel, zu lange Übersetzungen) sind aber dort gedeckt.
- Zu ähnlich über Kapitel hinweg: batch-achse-konvention-1 ↔ lstm-pytorch-achsen-1/-4 (Achsenreihenfolge von nn.LSTM); positionskodierung-2/-3/-4 kreisen um dieselbe Vertauschungsidee.
- Skript geprüft: BLEU-Absatz, Layer Normalization, DataLoader-Absatz (letzter Batch darf kleiner sein), reshape-Quizfrage. Alles gedeckt.

## Block 760–799 (375 px)
40/40 richtig. Rest Transformer, Universelle Approximation.
- 775: „Richtig. Falsch. …“; 788: „7. 5 vergisst“ (Zahl. Zahl); 789: Schlusspunkt allein in neuer Zeile nach Formel; 779: Komma am Zeilenanfang (Schlussmessung).
- Stil der Optionen uneinheitlich innerhalb eines Kapitels: Transformer mal mit, mal ohne Schlusspunkt (761/763/764/770 mit, 766/768 ohne); Universelle Approximation mal klein ohne Punkt (779, 783, 784, 789, 791, 793, 795), mal groß mit Punkt (777, 778, 786, 787, 794). → Schlussmessung.
- Link: 799 (Legendre/Q_k) einen Abschnitt daneben.
- Skript geprüft: 4 Bytes pro Token, BERT besser für Klassifikation/Embeddings, ViT 2D-Positionskodierung, Satz Pinkus/Kidger–Lyons (Breite d+D+2), Yarotsky (c log(1/ε) Schichten, c ε^(−d/k) Gewichte), Stufenfunktion = Intervalle. Alles gedeckt.

## Block 800–839 (Desktop 1200 px)
40/40 richtig. Variational Autoencoder, Anfang Vortrainierte Modelle.
- „Zahl. Zahl“: 802 („42. 36“), 805 („= 1. 1,5 entsteht“), 808 („24. 144“) → Schlussmessung.
- 812: Erklärung verrät die Antwort von vae-elbo-einordnung-6.
- 828: Codeblock auch am Desktop 10 px zu breit (Rollbalken).
- Links: 828/829/830 zeigen auf „Hugging Face …?“, der Stoff steht in anderen Abschnitten.
- Zu ähnlich über Kapitel hinweg: vae-elbo-einordnung-2 ↔ autoencoder-vs-pca-* (linearer Autoencoder findet PCA-Unterraum, nicht die Achsen); vae-generieren-2 ↔ vae-rauschen-im-latentraum-4 (Löcher im latenten Raum); vae-verlustfunktion-4 ↔ vae-elbo-einordnung-5/-6 (Gewichtung der Terme).
- Skript geprüft: ELBO-Absatz, β-VAE, „Zwei Fragen, die immer kommen“, Zero/One/Few-Shot, Tasks. Alles gedeckt.

## Block 840–879 (375 px)
40/40 richtig. Rest Vortrainierte Modelle, Was ist Deep Learning.
- Links: 849/851 zeigen auf „Auf der GPU rechnen“, Stoff steht unter „Was zuvor geschah: Installation“.
- 860: „Der Lesetext“ ohne Bezug.
- 856 deep-learning-definition-5 (SWE-bench, Harness) hängt am Konzept „Was Deep Learning ist“, prüft aber den Abschnitt „Kurzgeschichte › Nach 2015“. Ein Fehler dort senkt die Einschätzung für die Definition von Deep Learning. Für den Bericht unter „Zuordnung Frage ↔ Konzept“; ähnlich vae-elbo-einordnung-2 (PCA) im VAE-Konzept.
- Codeblöcke laufen über: 845 (523 > 283 px), 850 (452 > 283 px).
- Zu ähnlich: python-steuersprache-gpu-3 ↔ training-und-inferenz-4 (Gewichte unabhängig von Python nutzbar); modell-auf-gpu-1 ↔ -3; nlp-tasks-3/-4 ↔ gpt-vs-bert-3 (Fill-Mask/Masked LM).
- Skript geprüft: Harness-Absatz, Lesetext, Inferenz-Definition, pipeline device=0, AutoProcessor. Alles gedeckt.

## Block 880–914 (Desktop 1200 px)
35/35 richtig. Rest Was ist Deep Learning, word2vec. Damit alle 915 Fragen gespielt.
- 897 skip-gram-3: fachlich „genau prüfen“ (Korpusgröße CBOW/Skip-gram; Skript ↔ Mikolovs Anmerkung).
- Zu ähnlich: skip-gram-1 ↔ node2vec-2 (Skip-gram-Paare, S = 1); skip-gram-2 ↔ Skript-Übung (5 Token, S = 2 → 14 Paare, wortgleich mit der Übungsaufgabe); bag-of-words-grenzen-1 ↔ dokumentaehnlichkeit-wortvektoren-3 ↔ positionskodierung-2 („Katze isst Maus“/„Maus isst Katze“ dreimal); cbow-5 gleiche Idee.
- Skript geprüft: CBOW mittelt (1/2S), Denoising-Autoencoder-Vergleich, k-fold, Precision/Recall. Gedeckt.
