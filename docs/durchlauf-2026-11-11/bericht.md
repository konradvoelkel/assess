# Durchlauf aller 915 Fragen im Chat (EiDL), 11.11.2026

Geprüft wurde der lokale Bau des Standes `7b179e3` unter `http://localhost:8765/eidl/`. Die Einzelergebnisse stehen in `fragen.jsonl` (eine Zeile je Frage), die Belegbilder in `screenshots/`.

## Kurzfassung

Ich habe alle 915 Fragen einmal im Chat beantwortet, abwechselnd bei 1200 px und bei 375 px Breite. Die Antwort habe ich jeweils festgelegt, bevor ich Lösung und Erklärung sehen konnte. In allen 915 Fällen stimmte meine Antwort mit dem Lösungsschlüssel überein (873-mal war ich sicher, 42-mal eher sicher). Ich habe keine Frage gefunden, deren Schlüssel falsch ist, und keine mit zwei richtigen Optionen. Wo ich nachgerechnet oder im Skript nachgelesen habe, stimmten Rechnung und Skript mit der Erklärung überein.

**Fachlich** bleiben zwei Stellen, die du selbst prüfen solltest. Beide Fragen geben das Skript richtig wieder, der Zweifel betrifft also zuerst das Skript.

- `skip-gram-3`: „Skip-gram funktioniert bei großen Korpora … besser, CBOW ist für kleinere Korpora gedacht.“ Nach meiner Erinnerung sagt Mikolovs eigene Anmerkung zur Korpusgröße das Gegenteil; einig sind sich die Quellen nur bei den seltenen Wörtern.
- `schueler-uebertrifft-lehrer-2`: Die weichen Labels gewichten laut Frage „mit Fokus auf schwere Fälle“. Im Paper zu Born-Again Networks bekommen nach meiner Lesart die Beispiele mehr Gewicht, bei denen der Lehrer sicher ist.

Dazu kommt ein Widerspruch zwischen zwei Skriptkapiteln, den die Fragen erben: „LLMs benutzen“ beschreibt hAInrich als Retrieval-Augmented Generation (gefundene Dokumente gehen als Kontext in den Prompt eines LLM), „Anwendungsbeispiele“ beschreibt hAInrich als semantische Suche, die eine handgeschriebene Antwort zeigt. Die Erklärung von `semantische-suche-embeddings-5` sagt dazu ausdrücklich „Generiert wird nichts“.

**Was im Chat falsch oder schief ankommt** und sich ohne Nachprüfen beheben lässt:

- 5 Erklärungen verweisen auf „die letzte Option“ oder „die erste Option“. Der Chat mischt die Optionen, der Verweis zeigt dann meist auf die falsche.
- 15 Erklärungen von Wahr/Falsch-Fragen beginnen mit „Falsch.“ oder „Wahr.“. Im Chat steht dann „Richtig.“ und darunter „Falsch. …“.
- In 54 Fragen endet ein Satz mit einer Zahl und der nächste beginnt mit einer Zahl („… braucht es 4. 25 entsteht ohne …“). Das liest sich wie eine Dezimalzahl.
- 12 Links ins Skript führen in den falschen Abschnitt, meist einen Abschnitt daneben.
- Bei 375 px laufen 71 Codeblöcke seitlich aus der Blase, 6 auch am Desktop. Bei 49 davon sind es mehr als 60 px; dort fehlt ein Teil, den man zum Antworten braucht oder wenigstens lesen will.

**Am Chat selbst** fallen vier Dinge auf, die mehr wiegen als die Einzelbefunde:

1. Nach einer falschen Antwort werden die Fragen schwerer statt leichter. Die Rückfragen zu den Voraussetzungen kamen in den schwachen Runden überwiegend auf Stufe 3, auch zu Grundlagen wie Logarithmus oder Erwartungswert.
2. Die Auswertung zeigt die falsch beantworteten Themen nicht. Unter „Lücken“ standen in drei schwachen Runden 2, 3 und 14 Konzepte, und keines davon war in der Runde gefragt worden. Die 13 bis 15 Konzepte, die ich je Runde falsch beantwortet hatte, standen weder unter „Lücken“ noch unter „Das sitzt“ oder „Wahrscheinlich“; höchstens einzelne tauchten zufällig unter „Als Nächstes dran“ auf.
3. „Nach Kapiteln“ führt nach einer fehlerfreien Runde Zeilen wie „Backpropagation: 0 von 5“ und lässt nach einer schwachen Runde gerade die Kapitel weg, in denen die Fehler lagen.
4. Bei 375 px passt die Rückmeldung in 60 % der Fälle nicht zusammen mit der nächsten Frage auf den Bildschirm. Die nächste Frage kommt nach 0,65 Sekunden, und der Anfang der Rückmeldung rutscht oben aus dem Bild.

Eine starke Studentin bekommt in den Levels „Hälfte der Vorlesung“ und „Nach der Vorlesung“ in der ersten Runde keine einzige Frage der Stufe 3 zu sehen (10 Fragen Stufe 1, 20 Fragen Stufe 2).

**In Ordnung** sind Speichern und Löschen: Ohne Klick auf „Auf diesem Gerät merken“ lag nach keiner Runde etwas im Browser-Speicher, die Seite hat nur eigene Dateien geladen, und „Gespeicherten Fortschritt löschen“ hat alles entfernt.

## Zahlen

915 von 915 Antworten waren richtig. Meine Gewissheit vor dem Antworten: 873-mal „sicher“, 42-mal „eher“, nie „geraten“. Weil ich keinen Fehler gemacht habe, sagt dieser Durchlauf nichts darüber, welche Fragen für Studierende zu schwer sind; Befunde der Art „Schwierigkeit“ gibt es deshalb nicht.

Insgesamt gibt es 210 Befunde in 192 der 915 Fragen.

| Art | Befunde | sicher | wahrscheinlich | genau prüfen |
|---|---|---|---|---|
| fachlich | 2 | 0 | 0 | 2 |
| erratbar | 3 | 0 | 3 | 0 |
| unklar | 9 | 2 | 7 | 0 |
| schwierigkeit | 0 | 0 | 0 | 0 |
| erklärung | 35 | 24 | 11 | 0 |
| link | 12 | 6 | 6 | 0 |
| darstellung | 85 | 83 | 2 | 0 |
| sprache | 64 | 56 | 8 | 0 |

Nach Kapiteln, in der Reihenfolge des Kurses:

| Kapitel | Fragen | mit Befund | Befunde nach Art |
|---|---|---|---|
| Hintergrundwissen Lineare Algebra | 33 | 1 | 1 erklärung |
| Hintergrundwissen Analysis | 27 | 1 | 1 sprache |
| Einführung in Python | 10 | 3 | 2 darstellung, 1 sprache |
| Numpy: Vektorisierung und Arrays | 17 | 6 | 6 darstellung |
| Zufallsvariablen und Verteilungen | 13 | 3 | 1 sprache, 1 darstellung, 1 erklärung |
| Erwartungswert und Varianz | 32 | 8 | 5 sprache, 3 darstellung, 1 link, 1 erklärung |
| Wichtigste diskrete Verteilungen | 8 | 2 | 1 sprache, 1 darstellung |
| Stetige Verteilungen und Dichtefunktionen | 8 | 3 | 2 sprache, 1 erklärung |
| Die Gausssche Normalverteilung und der zentrale Grenzwertsatz | 8 | 1 | 1 darstellung |
| Statistische Modelle, Schätzer und Maximum Likelihood | 8 | 1 | 1 sprache |
| Relative Entropie und Kullback-Leibler-Divergenz | 8 | 0 | – |
| Regressionsanalyse: kleinste Quadrate und Regularisierung | 16 | 3 | 2 erklärung, 2 darstellung |
| Dimensionsreduktion: Hauptkomponentenanalyse (PCA) | 4 | 2 | 2 darstellung, 1 sprache |
| Expectation Maximization und gemischte Gauss-Modelle | 9 | 4 | 2 sprache, 1 link, 1 erklärung |
| Was ist Deep Learning? | 34 | 3 | 2 sprache, 1 unklar |
| Neuron und Perzeptron | 32 | 8 | 3 darstellung, 3 erklärung, 2 sprache |
| Das Perzeptron trainieren | 28 | 3 | 2 sprache, 1 darstellung |
| Vortrainierte Modelle verwenden | 25 | 9 | 5 link, 4 darstellung, 1 sprache |
| Tensoren | 31 | 5 | 3 darstellung, 2 sprache |
| Logistische Regression | 32 | 8 | 4 darstellung, 2 sprache, 1 erklärung, 1 link, 1 unklar |
| Loss-Funktionen und Maximum Likelihood | 32 | 3 | 2 sprache, 1 unklar, 1 darstellung |
| Gradientenabstieg | 34 | 5 | 2 sprache, 2 unklar, 1 erklärung |
| Backpropagation | 20 | 5 | 3 darstellung, 2 sprache, 1 erklärung |
| Autograd und Berechnungsgraph | 28 | 9 | 6 darstellung, 2 erklärung, 2 sprache |
| Aktivierungsfunktionen | 26 | 11 | 4 darstellung, 4 erklärung, 2 sprache, 1 unklar |
| Netze von Hand bauen | 25 | 4 | 3 erklärung, 1 erratbar |
| Universelle Approximation | 25 | 6 | 4 sprache, 1 erklärung, 1 link |
| Autoencoder | 35 | 12 | 9 darstellung, 3 sprache |
| Variational Autoencoder | 27 | 8 | 4 darstellung, 3 sprache, 1 erratbar, 1 erklärung |
| Wortvektoren: word2vec | 29 | 4 | 2 sprache, 1 fachlich, 1 darstellung |
| Latente Räume geometrisch | 29 | 5 | 4 darstellung, 2 sprache |
| Representation Learning und Graphen | 16 | 5 | 3 link, 2 sprache, 1 darstellung |
| Recurrent Neural Networks | 31 | 6 | 4 darstellung, 1 sprache, 1 unklar |
| Transformer | 37 | 5 | 3 sprache, 1 darstellung, 1 erklärung |
| Faltung und Convolutional Neural Networks | 39 | 7 | 4 sprache, 4 darstellung, 1 erklärung, 1 unklar |
| Generative Adversarial Networks | 34 | 8 | 5 erklärung, 4 darstellung |
| LLMs benutzen | 21 | 5 | 2 erklärung, 2 darstellung, 1 unklar, 1 sprache |
| Anwendungsbeispiele | 15 | 4 | 2 darstellung, 1 erratbar, 1 sprache |
| Destillation | 29 | 6 | 2 erklärung, 2 darstellung, 2 sprache, 1 fachlich |

Von den Befunden stammen 48 aus dem Lesen beim Spielen. Die übrigen 162 stammen aus zwei Messungen am Schluss, mit denen ich Muster, die beim Spielen immer wieder auffielen, über alle Fragen gezählt habe: ein Skript über die Fragetexte und eine Layoutmessung im Browser, die jede Frage mit Optionen und Rückmeldung in beiden Breiten aufbaut. Diese Einträge tragen in `fragen.jsonl` zusätzlich das Feld `"quelle": "Schlussmessung"`.

Umbrüche, die sich nur zentral beheben lassen, habe ich gezählt, aber nicht je Frage eingetragen:

| Muster | 375 px | 1200 px |
|---|---|---|
| Formel im Fließtext bricht mitten im Ausdruck um | 256 Fragen | 104 Fragen |
| Satzzeichen nach einer Formel steht allein am Zeilenanfang | 43 Fragen | 14 Fragen |
| öffnende Klammer vor einer Formel bleibt am Zeilenende zurück | 5 Fragen | 0 |
| Code im Fließtext bricht mitten im Ausdruck um | 43 Fragen | 16 Fragen |
| die drei Schwierigkeitspunkte brechen neben einem langen Kapitelnamen um | 132 Fragen | 0 |
| Rückmeldung und nächste Frage passen nicht zusammen in den sichtbaren Verlauf | 550 von 912 Paaren (60 %) | 253 von 912 (28 %) |

## Befunde nach Art

Jeder Befund nennt die Frage, das Zitat, das Problem, einen Vorschlag und meine Gewissheit. „Sicher“ heißt: ohne Nachprüfen übernehmbar. „Genau prüfen“ heißt: bitte selbst ins Skript oder in die Quelle schauen. Formeln stehen im Zitat so, wie sie in der Quelldatei stehen.

### Fachlich (2)

**`schueler-uebertrifft-lehrer-2`** (Nr. 142, Destillation). Gewissheit: genau prüfen.

- Zitat: Die weichen Labels gewichten die Daten neu, mit Fokus auf schwere Fälle
- Problem: Frage und Erklärung folgen dem Skript („Fokus auf schwere Fälle“). Im Paper (Furlanello et al. 2018, Abschnitt zur Gewichtung mit der Konfidenz des Lehrers) bekommen aber die Beispiele mehr Gewicht, bei denen der Lehrer sicher ist, also eher die leichten. Betrifft zuerst das Skript.
- Vorschlag: Im Paper nachlesen; falls es so ist, im Skript und in der Option neutral formulieren: „Die weichen Labels gewichten die Trainingsbeispiele neu und geben Information über ähnliche Klassen mit“.

**`skip-gram-3`** (Nr. 897, Wortvektoren: word2vec). Gewissheit: genau prüfen.

- Zitat: Skip-gram funktioniert bei großen Korpora und seltenen Wörtern besser, CBOW ist für kleinere Korpora gedacht.
- Problem: Frage und Erklärung geben das Skript richtig wieder („CBOW … für kleinere Korpora“, „Skip-gram funktioniert bei großen Korpora und seltenen Wörtern besser“). Die Aussage zur Korpusgröße ist aber umstritten: Nach meiner Erinnerung schreibt Mikolov selbst in seiner Anmerkung zum word2vec-Werkzeug das Gegenteil (Skip-gram komme mit wenig Trainingsdaten gut zurecht und stelle seltene Wörter gut dar, CBOW sei schneller und bei häufigen Wörtern etwas genauer); die Lesart des Skripts steht dagegen im TensorFlow-Tutorial. Einig sind sich beide Quellen nur bei den seltenen Wörtern. Ich konnte die Quellen in diesem Durchlauf nicht öffnen.
- Vorschlag: Erst im Skript klären, welche Lesart gelten soll. Die Frage auf den unstrittigen Teil stützen: richtige Option „Wenn seltene Wörter gut dargestellt werden sollen“, Ablenker „Wenn das Training möglichst schnell gehen soll“ (das ist CBOW).

### Erratbar (3)

**`semantische-suche-embeddings-5`** (Nr. 30, Anwendungsbeispiele). Gewissheit: wahrscheinlich.

- Zitat: Die Antwort zur ähnlichsten FAQ-Frage, auch wenn sie nicht passt
- Problem: Die richtige Option ist die längste und die einzige mit einem einschränkenden Zusatz, der das „nichts Passendes“ der Frage aufgreift.
- Vorschlag: Option kürzen zu „Die Antwort zur ähnlichsten FAQ-Frage“; der Zusatz steht ohnehin in der Erklärung.

**`interpolation-vs-extrapolation-3`** (Nr. 598, Netze von Hand bauen). Gewissheit: wahrscheinlich.

- Zitat: ($9$ gegen $19$ bei $\pm 5$)
- Problem: Die Erklärung nennt den Wert 19 für x = 5. Das ist die Lösung der Nachbarfrage interpolation-vs-extrapolation-2 aus demselben Konzept. Kommt diese Frage in einer Runde zuerst, ist die andere verraten.
- Vorschlag: Den Zahlenwert weglassen: „Links bleibt $Q$ konstant, rechts wächst es mit der letzten Steigung weiter, obwohl $x^2$ symmetrisch ist.“

**`vae-verlustfunktion-4`** (Nr. 812, Variational Autoencoder). Gewissheit: wahrscheinlich.

- Zitat: ein bewusst gewichteter KL-Term heißt $\beta$-VAE.
- Problem: Der letzte Halbsatz der Erklärung nennt die Definition des $\beta$-VAE. Genau danach fragt vae-elbo-einordnung-6 („Was ist ein $\beta$-VAE?“) im selben Kapitel. Kommt diese Frage in einer Runde zuerst, ist die andere verraten.
- Vorschlag: Den Halbsatz streichen; die Erklärung endet dann mit „… verschiebt daher das Gleichgewicht zwischen den Termen.“

### Unklar (9)

**`pooling-stride-1`** (Nr. 312, Faltung und Convolutional Neural Networks). Gewissheit: sicher.

- Zitat: $(3, 3, 1{,}5)$
- Problem: In der Option trifft das Komma als Trennzeichen auf das Dezimalkomma: „(3, 3, 1,5)“ lässt sich als drei oder vier Einträge lesen. Andere Fragen trennen in diesem Fall mit Semikolon.
- Vorschlag: Option und Erklärung: `$(3;\ 3;\ 1{,}5)$`.

**`next-token-verteilung-4`** (Nr. 502, LLMs benutzen). Gewissheit: wahrscheinlich.

- Zitat: Ein LLM wird mit `format="json"` aufgerufen, um eine Person mit `name` und `age` zu extrahieren.
- Problem: `format="json"` ist ein Parameter der Ollama-Bibliothek aus dem Skript; die Frage nennt die Bibliothek nicht, und bei anderen APIs bedeutet ein gleichnamiger Parameter etwas anderes.
- Vorschlag: „Ein lokales LLM wird über Ollama mit `format="json"` aufgerufen, um …“

**`softmax-4`** (Nr. 538, Logistische Regression). Gewissheit: wahrscheinlich.

- Zitat: Wie groß ist $\operatorname{sm}_1(v)$?
- Problem: $\operatorname{sm}_1$ meint die erste Komponente (Zählung ab 1). Wer vom Code her ab 0 zählt, liest Index 1 als zweite Komponente und wählt $\tfrac34$, das als Ablenker angeboten wird.
- Vorschlag: „Wie groß ist die erste Komponente $\operatorname{sm}_1(v)$, also die Wahrscheinlichkeit der Klasse mit Logit $2$?“

**`mse-als-gauss-likelihood-3`** (Nr. 561, Loss-Funktionen und Maximum Likelihood). Gewissheit: wahrscheinlich.

- Zitat: Wie groß ist die negative Log-Likelihood ohne die Konstante?
- Problem: Die Frage verlangt die negative Log-Likelihood „ohne die Konstante“, sagt aber nicht, welche Konstante gemeint ist. Wer die vorige Frage desselben Konzepts nicht gesehen hat, muss raten, ob der Faktor 1/2 dazugehört; genau darauf zielt der Ablenker 10.
- Vorschlag: Die Konstante benennen: „… ohne den konstanten Summanden $\ln(\sqrt{2\pi}\,s)$ je Datenpunkt?“

**`python-steuersprache-gpu-4`** (Nr. 860, Was ist Deep Learning?). Gewissheit: wahrscheinlich.

- Zitat: Der Lesetext spricht von einem „CUDA-Graben“ (moat), der AMD von NVIDIA trennt.
- Problem: Die Frage beginnt mit „Der Lesetext“, ohne zu sagen, welcher Text gemeint ist. Im Skript ist es der „Lesetext zum Einstieg“, ein Artikel von HPCwire. Im Chat steht die Frage ohne diesen Zusammenhang.
- Vorschlag: Den Text benennen: „Der Lesetext zum Einstieg im Skript (HPCwire, „How AMD May Get Across the CUDA Moat“) spricht von einem Graben, der AMD von NVIDIA trennt.“

**Dezimalkomma neben Komma als Trennzeichen (4 Fragen).** In einem Tupel oder einer Argumentliste steht ein Dezimalkomma neben Kommas, die Einträge trennen. Lösung: Semikolon als Trenner, wie es andere Fragen schon tun.

- `relu-varianten-elu-swish-gelu-1`: $(0{,}01\,y, y)$ (Gewissheit: wahrscheinlich)
- `hinge-perceptron-bce-vergleich-2`: $(0, -0{,}5)$ (Gewissheit: wahrscheinlich)
- `hinge-perceptron-bce-vergleich-4`: $(0, -0{,}2)$ (Gewissheit: wahrscheinlich)
- `lstm-gru-gates-3`: $(1, 0, 0{,}5)$ (Gewissheit: sicher)

### Schwierigkeit (0)

Kein Befund dieser Art.

### Erklärung (35)

**`vanishing-gradient-sigmoid-5`** (Nr. 16, Aktivierungsfunktionen). Gewissheit: wahrscheinlich.

- Zitat: Die Schranke $\tfrac14$ für den ganzen Faktor gilt nur, solange die Gewichte das Signal nicht verlängern, mit einem Neuron je Schicht also bei Betrag höchstens $1$; mit Faktoren bis $2$ kann das Signal sogar wachsen.
- Problem: Die Erklärung ist mit 57 Wörtern zu lang für den Chat, und ihr zweiter Satz ist verschachtelt und schwer zu lesen.
- Vorschlag: Pro Schicht kommen die Ableitung $\sigma' \le \tfrac14$ und das Gewicht $8$ als Faktoren dazu, zusammen höchstens $8 \cdot \tfrac14 = 2$. Die Schranke $\tfrac14$ gilt nur für Gewichte mit Betrag höchstens $1$; hier kann das Signal sogar wachsen.

**`empirische-verteilung-4`** (Nr. 293, Zufallsvariablen und Verteilungen). Gewissheit: sicher.

- Zitat: $\hat\pi = e/N = 0{,}7$ ist eine Aussage über die Population
- Problem: Die Erklärung benutzt $e$ für die Zahl der Erfolge, ohne es einzuführen; in der Frage kommt $e$ nicht vor, und es liest sich wie die Eulersche Zahl.
- Vorschlag: „$\hat\pi = 7/10 = 0{,}7$ ist eine Aussage über die Population, aber keine sichere.“

**`faltung-parameter-sharing-1`** (Nr. 298, Faltung und Convolutional Neural Networks). Gewissheit: wahrscheinlich.

- Zitat: Der Filter ist ein Neuron mit $2n + 1$ Gewichten, das an jeder Stelle des Signals dasselbe Skalarprodukt rechnet.
- Problem: Die Erklärung spricht von $2n + 1$ Gewichten, ohne dass $n$ in Frage oder Erklärung eingeführt wird (im Skript läuft der Filter von $-n$ bis $n$).
- Vorschlag: „Der Filter ist ein Neuron mit wenigen Gewichten, das an jeder Stelle des Signals dasselbe Skalarprodukt rechnet.“

**`matrixprodukt-3`** (Nr. 454, Hintergrundwissen Lineare Algebra). Gewissheit: wahrscheinlich.

- Zitat: $\begin{pmatrix} 0 & 1 \\ 1 & 2 \end{pmatrix}$ ist $BA$, $\begin{pmatrix} 0 & 2 \\ 0 & 0 \end{pmatrix}$ das Hadamard-Produkt.
- Problem: Die Erklärung ist mit 59 Wörtern und zwei ausgeschriebenen Matrizen zu lang; im Chat (375 px) stehen die Matrizen mitten im Fließtext und zerreißen die Zeilen.
- Vorschlag: Die vier Skalarprodukte kürzen und die Matrizen nicht wiederholen: „Zeile $i$ von $A$ mal Spalte $\ell$ von $B$, z. B. oben links $(1, 2) \cdot (0, 1) = 2$. Die Matrix mit der $2$ unten rechts ist $BA$, die mit den Nullen das Hadamard-Produkt.“

**`sigmoid-4`** (Nr. 518, Logistische Regression). Gewissheit: sicher.

- Zitat: Die Stelle $x = 2$ bleibt, die Steilheit $k$ verdoppelt sich.
- Problem: Die Erklärung nennt die Steilheit „$k$“, ohne dass $k$ in der Frage vorkommt; das Symbol stammt aus der allgemeinen logistischen Funktion im Skript.
- Vorschlag: „Die Stelle $x = 2$ bleibt, die Steilheit verdoppelt sich (Faktor $8$ statt $4$).“

**`perzeptron-hyperebene-3`** (Nr. 610, Neuron und Perzeptron). Gewissheit: sicher.

- Zitat: nur für $c > 0$ bleibt auch die Entscheidung gleich.
- Problem: Die Erklärung benutzt am Ende einen Faktor $c$, der weder in der Frage noch vorher in der Erklärung vorkommt. Die Frage handelt nur vom Vorzeichenwechsel.
- Vorschlag: Ausschreiben: „Nur wenn man $w$ und $b$ mit einer positiven Zahl multipliziert, bleibt auch die Entscheidung gleich.“

**`vorzeichenbehafteter-abstand-4`** (Nr. 615, Neuron und Perzeptron). Gewissheit: sicher.

- Zitat: $\sigma(c \cdot 20)$ ist bei $c = 10$ praktisch $1$ und bei $c = 0{,}01$ knapp über $\tfrac12$
- Problem: Die Zahl 20 taucht ohne Einführung auf. Gemeint ist offenbar ein Punkt mit Aktivierung 20 als Beispiel; das steht aber nirgends.
- Vorschlag: Das Beispiel einführen: „Hat ein Punkt die Aktivierung $20$, so ist $\sigma(c \cdot 20)$ bei $c = 10$ praktisch $1$ und bei $c = 0{,}01$ knapp über $\tfrac12$.“

**Erklärung beginnt mit einem eigenen Urteil (15 Fragen).** Die Erklärung einer Wahr/Falsch-Frage beginnt mit „Falsch.“ oder „Wahr.“. Der Chat setzt sein Urteil über die Antwort davor. Wer richtig „Falsch“ wählt, liest „Richtig.“ und in der nächsten Zeile „Falsch. …“. Lösung: das einleitende Wort in der Erklärung streichen. Gewissheit: sicher.

- `relu-stueckweise-linear-4`: Falsch. Auch mit mehr Schichten ist das Netz stückweise linear; die Knicklinie e
- `vanishing-gradient-sigmoid-4`: Falsch. Das Fehlersignal startet am Ausgang und wird auf dem Weg zurück mit jede
- `berechnungsgraph-dag-2`: Wahr. Die saved tensors sind genau die im Vorwärtsdurchlauf gemerkten Werte, die
- `reverse-mode-vs-forward-mode-2`: Wahr, jeder Durchlauf liegt in der Größenordnung einer Funktionsauswertung. Desh
- `expressivity-learnability-4`: Falsch. Expressivity ist nicht das Problem, flache und breite Netze sind stark.
- `schueler-uebertrifft-lehrer-1`: Falsch. Bei den Born Again Networks wird der Schüler sogar bei gleicher Architek
- `gan-generator-diskriminator-2`: Wahr. Der Generator bekommt nur Rauschen $z$; die Information über die echten Da
- `gan-mode-collapse-2`: Falsch. Beim klassischen GAN entspricht der Generator-Loss nicht unbedingt der B
- `cyclegan-cycle-consistency-1`: Wahr. Genau dafür ist CycleGAN gemacht: Bild-zu-Bild-Übersetzung ohne gepaarte B
- `stylegan-mapping-4`: Falsch. StyleGAN ist eine alternative *Generator*-Architektur, angelehnt an die
- `llm-nutzungswege-3`: Falsch. Für Autovervollständigung oder RAG nimmt man eher die Basismodelle; die
- `retrieval-augmented-generation-4`: Wahr. Die ähnlichsten Dokumente werden gesucht und als Kontext in den Prompt geg
- `xor-netz-von-hand-5`: Falsch. Die Handkonstruktion zeigt nur, dass solche Gewichte existieren, und dam
- `interpolation-vs-extrapolation-1`: Falsch. Mehr Stützstellen verbessern die Näherung nur innerhalb des Bereichs der
- `universelle-approximation-satz-1`: Falsch. Der Satz macht nur eine Aussage über einen kompakten Bereich $E$, über E

**Erklärungen über 50 Wörter (8 Fragen).** Der Leitfaden sieht ein bis drei Sätze vor. Diese Erklärungen sind deutlich länger und oft formeldicht; bei 375 px passen sie mit der nächsten Frage nicht mehr auf den Bildschirm. Lösung: auf zwei Gedanken kürzen (warum die richtige Option stimmt, welcher Fehler hinter dem häufigsten Ablenker steckt). Gewissheit: wahrscheinlich.

- `relu-varianten-elu-swish-gelu-5`: Swish hat eine Delle unter der Achse; an ihrem Tiefpunkt ($y \approx -1{,}28$) ist die Abl …
- `backprop-von-hand-skalar-2`: Vorwärts: $y = 2$, $z = 4$, $\frac{\partial L}{\partial z} = z - t = 1$. Dann $\frac{\part …
- `gesetz-der-grossen-zahlen-3`: `np.arange(1, 7)` sind die Zahlen $1, \dots, 6$ (die obere Grenze ist exklusiv, wie bei `r …
- `lineare-regression-3`: Die Einsenspalte steht vorn, also ist die erste Komponente von `w_plus` der Bias: $1 + 2 \ …
- `ridge-regularisierung-4`: Die Ecken des L1-Balls liegen dort, wo alle Koordinaten bis auf eine $0$ sind, und das Opt …
- `gan-mode-collapse-4`: Kettenregel mit $\sigma' = \sigma(1 - \sigma)$: $\frac{-\sigma(1-\sigma)}{1-\sigma} = -\si …
- `lernrate-6`: $L'(w) = (w_1, 10\, w_2) = (4, 20)$, also $w_{\text{neu}} = (4 - 0{,}4;\ 2 - 2) = (3{,}6;\ …
- `layer-normalisierung-4`: Batch Normalization mittelt über den Batch und nimmt in der Inferenz gleitende Mittelwerte …

**Positionsverweise in der Erklärung (5 Fragen).** Die Erklärung nennt eine Option über ihre Position („die letzte Option“). Der Chat mischt die Optionen bei jedem Aufruf, der Verweis zeigt dann meist auf eine andere Option; in drei von vier Fällen ist die Erklärung damit irreführend. Der Leitfaden verbietet solche Verweise ausdrücklich. Lösung: die gemeinte Option beim Inhalt nennen. Gewissheit: sicher.

- `elbo-em-algorithmus-3`: die letzte Option ist konstant $0$.
- `verteilungsfunktion-3`: Die letzte Option ist eine Stammfunktion statt einer Ableitung.
- `boolesche-funktionen-als-neuron-2`: die letzte Wahl ist NAND.
- `perzeptron-hyperebene-4`: Die letzte Option vergisst den Bias: Für $x \in H$ ist $w \cdot x = -b$, nicht $0$.
- `vae-kl-term-rechnen-4`: Die erste Option vergisst den Faktor $2$ aus $\ln \sigma^2$.

### Link ins Skript (12)

**`gesetz-der-grossen-zahlen-1`** (Nr. 173, Erwartungswert und Varianz). Gewissheit: sicher.

- Zitat: https://voelkel.pages.cs.uni-duesseldorf.de/ds-skript/erwartungswert/#erwartungswert-diskret
- Problem: Der Link des Konzepts „Gesetz der großen Zahlen“ landet auf „Erwartungswert, diskret“. Das Gesetz der großen Zahlen steht erst im folgenden Abschnitt „Exkurs: Erwartungswert allgemein“ (starkes Gesetz) und unter „Varianz“ (schwaches Gesetz). Betrifft alle vier Fragen des Konzepts.
- Vorschlag: Anker des Abschnitts „Exkurs: Erwartungswert allgemein“ verwenden; besser im DS-Skript dem Satz „Gesetz der großen Zahlen“ ein eigenes Label geben und darauf verlinken.

**`elbo-em-algorithmus-2`** (Nr. 194, Expectation Maximization und gemischte Gauss-Modelle). Gewissheit: wahrscheinlich.

- Zitat: https://voelkel.pages.cs.uni-duesseldorf.de/ds-skript/expectation-maximization/#jensen-to-the-rescue
- Problem: Der Link führt zu „Jensen to the rescue!“, wo die untere Schranke hergeleitet wird. E-Schritt und M-Schritt, nach denen diese Frage und elbo-em-algorithmus-4 fragen, stehen erst im späteren Abschnitt „E-M-Algorithmus zum fitten eines gemischten Gauss-Modells“.
- Vorschlag: Für elbo-em-algorithmus-2 und -4 ein eigenes `url` auf den Abschnitt zum E-M-Algorithmus setzen.

**`pytorch-trainingsschleife-3`** (Nr. 533, Logistische Regression). Gewissheit: wahrscheinlich.

- Zitat: https://eidl-skript-131e30.pages.cs.uni-duesseldorf.de/logistische-regression/#lineare-regression-in-pytorch
- Problem: Die Frage behandelt die logistische Regression in PyTorch (Sigmoid und `BCELoss`); der Link führt zum Abschnitt „Lineare Regression in PyTorch“, der passende Abschnitt „Logistische Regression in PyTorch“ folgt erst später.
- Vorschlag: Für diese Frage `url` auf den Anker des Abschnitts „Logistische Regression in PyTorch“ setzen.

**`representation-learning-ziel-2`** (Nr. 661, Representation Learning und Graphen). Gewissheit: wahrscheinlich.

- Zitat: Im Skript: Representation Learning statt Feature Engineering
- Problem: Der Link führt zum Abschnitt „Worum geht's?“. Das Spektrogramm steht erst im folgenden Abschnitt „Andere Features, die man manuell hinzufügen kann“.
- Vorschlag: Für diese Frage auf den Anker des Abschnitts „Andere Features, die man manuell hinzufügen kann“ verlinken.

**`graph-random-walk-1`** (Nr. 664, Representation Learning und Graphen). Gewissheit: sicher.

- Zitat: Im Skript: Sätze als Graph, Random Walks
- Problem: Der Link führt zu „Aus anderer Perspektive: von Graphen zu Sätzen“. Der Wortgraph aus zwei Sätzen und die Pfade, die keine ursprünglichen Sätze sind, stehen einen Abschnitt davor unter „word2vec aus anderer Perspektive“.
- Vorschlag: Für diese Frage auf den Anker von „word2vec aus anderer Perspektive“ verlinken.

**`graph-random-walk-4`** (Nr. 667, Representation Learning und Graphen). Gewissheit: wahrscheinlich.

- Zitat: Im Skript: Sätze als Graph, Random Walks
- Problem: Das Modell, das die nächste Kante abhängig von der vorherigen wählt, beschreibt das Skript unter „word2vec aus anderer Perspektive“. Der Link führt einen Abschnitt weiter, wo nur der Random Walk steht.
- Vorschlag: Auf den Anker von „word2vec aus anderer Perspektive“ verlinken; von dort liest man beide Modelle nacheinander.

**`minimale-norm-implizite-regularisierung-5`** (Nr. 799, Universelle Approximation). Gewissheit: wahrscheinlich.

- Zitat: Im Skript: Minimale Norm als implizite Regularisierung
- Problem: Der Vergleich der Legendre-Polynome $P_k$ mit den umskalierten $Q_k$ steht im Skript im Abschnitt „Der zweite Abstieg“ (Punkt 1: „Ob und wie tief es abwärts geht, hängt von der Basis ab“). Der Link führt einen Abschnitt weiter zu „Wer wählt die Lösung? Der Gradientenabstieg“, wo die $Q_k$ nicht mehr vorkommen.
- Vorschlag: Für diese Frage auf den Anker von „Der zweite Abstieg“ verlinken.

**`vortrainiertes-modell-finetuning-2`** (Nr. 828, Vortrainierte Modelle verwenden). Gewissheit: sicher.

- Zitat: Im Skript: Vortrainierte Modelle und Finetuning
- Problem: Das Programm der Frage steht im Skript unter „Beispiel: Übersetzen mit WMT19“. Der Link führt zum Abschnitt „Hugging Face …?“, der kein Code enthält.
- Vorschlag: Für diese Frage auf den Anker von „Beispiel: Übersetzen mit WMT19“ verlinken.

**`vortrainiertes-modell-finetuning-3`** (Nr. 829, Vortrainierte Modelle verwenden). Gewissheit: sicher.

- Zitat: Im Skript: Vortrainierte Modelle und Finetuning
- Problem: Dass `from_pretrained` die Gewichte beim ersten Aufruf herunterlädt und lokal cached, steht im Skript am Ende von „Beispiel: Übersetzen mit WMT19“. Der Link führt zu „Hugging Face …?“, wo davon nichts steht.
- Vorschlag: Für diese Frage auf den Anker von „Beispiel: Übersetzen mit WMT19“ verlinken.

**`vortrainiertes-modell-finetuning-4`** (Nr. 830, Vortrainierte Modelle verwenden). Gewissheit: wahrscheinlich.

- Zitat: Im Skript: Vortrainierte Modelle und Finetuning
- Problem: Segformer („auf ImageNet vortrainiert und auf ADE20k gefinetunt“) steht im Skript unter „Tasks in Computer Vision“ beim Punkt Image Segmentation. Der Link führt zu „Hugging Face …?“.
- Vorschlag: Für diese Frage auf den Anker von „Tasks in Computer Vision“ verlinken.

**`modell-auf-gpu-2`** (Nr. 849, Vortrainierte Modelle verwenden). Gewissheit: sicher.

- Zitat: Im Skript: Modell und Daten auf die GPU
- Problem: Dass `pip install 'transformers[torch]'` kein CUDA installiert, steht im Skript unter „Was zuvor geschah: Installation“. Der Link führt zu „Auf der GPU rechnen“, wo die Installation nicht vorkommt.
- Vorschlag: Für diese Frage auf den Anker von „Was zuvor geschah: Installation“ verlinken.

**`modell-auf-gpu-4`** (Nr. 851, Vortrainierte Modelle verwenden). Gewissheit: sicher.

- Zitat: Im Skript: Modell und Daten auf die GPU
- Problem: `device=0` und `device=-1` bei `pipeline` erklärt das Skript unter „Was zuvor geschah: Installation“, nicht im verlinkten Abschnitt „Auf der GPU rechnen“.
- Vorschlag: Für diese Frage auf den Anker von „Was zuvor geschah: Installation“ verlinken.

### Darstellung (85)

**`relu-varianten-elu-swish-gelu-4`** (Nr. 24, Aktivierungsfunktionen). Gewissheit: sicher.

- Zitat: an der Stelle $y = 0$?
- Problem: Am Desktop (1200 px) bricht das Fragezeichen nach der Formel allein in die nächste Zeile um.
- Vorschlag: Die Formel ans Satzende vermeiden, z. B. „Welche Ableitung hat Swish/SiLU, $\tau(y) = y\,\sigma(y)$, bei $y = 0$ als Wert?“; besser allgemein in tools/render.mjs Inline-Formel und folgendes Satzzeichen in einen nowrap-Span fassen.

**`empfehlungssystem-latent-space-5`** (Nr. 35, Anwendungsbeispiele). Gewissheit: sicher.

- Zitat: bekommen Nutzer *und* Items Vektoren
- Problem: Die Markdown-Hervorhebung mit einfachen Sternchen wird nicht gerendert; im Chat stehen die Sternchen wörtlich.
- Vorschlag: `**und**` schreiben (fett wird gerendert) oder die Hervorhebung weglassen; zusätzlich in tools/check.mjs einzelne Sternchen in Texten als Fehler melden.

**`autoencoder-prinzip-2`** (Nr. 42, Autoencoder). Gewissheit: sicher.

- Zitat: wie die Eingabe ($L = D$), in der Regel
- Problem: In 375 px Breite trennt der Zeilenumbruch die öffnende Klammer von der Formel: „(“ steht am Zeilenende, „L = D)“ in der nächsten Zeile.
- Vorschlag: Klammer vermeiden: „… dieselbe Dimension hat wie die Eingabe, also $L = D$, in der Regel nichts Brauchbares?“; allgemein in tools/render.mjs Klammern und Satzzeichen direkt an einer Inline-Formel mit ihr in einen nowrap-Span fassen.

**`autoencoder-vs-pca-4`** (Nr. 48, Autoencoder). Gewissheit: sicher.

- Zitat: nichtlinearer Autoencoder mit $L = 4$ deutlich besser
- Problem: In 375 px Breite bricht die Inline-Formel am Gleichheitszeichen um: „L =“ am Zeilenende, „4“ in der nächsten Zeile.
- Vorschlag: Kurze Inline-Formeln nicht umbrechen lassen (CSS `.katex { white-space: nowrap }` für Formeln unter einer Längengrenze oder `{L = 4}` mit Klammern im TeX).

**`backprop-fehlersignal-rekursion-1`** (Nr. 112, Backpropagation). Gewissheit: wahrscheinlich.

- Zitat: $\delta_k = \operatorname{act}^{\prime} \odot W_{k+1}^T\, \delta_{k+1}$
- Problem: Nach `\operatorname{act}^{\prime}` setzt KaTeX das $\odot$ ohne Abstand an den rechten Operanden („act′ ⊙W“), weil ein Binäroperator nach einem Operator-Atom zum gewöhnlichen Zeichen wird. Betrifft Frage und Optionen, ebenso backprop-fehlersignal-rekursion-2.
- Vorschlag: `\mathrm{act}'` statt `\operatorname{act}^{\prime}` schreiben (oder `{\operatorname{act}'}` klammern), dann steht $\odot$ mit Abstand auf beiden Seiten.

**`backprop-fehlersignal-rekursion-2`** (Nr. 113, Backpropagation). Gewissheit: sicher.

- Zitat: $= (-1, -1, 4)$, dann komponentenweise mal $(1, 0, \tfrac12)$
- Problem: Am Desktop (1200 px) beginnt die zweite Zeile der Erklärung mit dem Komma, das zur Formel davor gehört.
- Vorschlag: Satz so bauen, dass nach der langen Formel ein Wort folgt („… $= (-1, -1, 4)$; danach komponentenweise …“ hilft nicht, das Satzzeichen bleibt). Besser allgemein in tools/render.mjs Formel und folgendes Satzzeichen in einen nowrap-Span fassen.

**`distillation-loss-temperatur-2`** (Nr. 133, Destillation). Gewissheit: sicher.

- Zitat: ist der Wert bei $T = 1$; $\tfrac34$ entsteht, wenn
- Problem: In 375 px Breite beginnt eine Zeile der Erklärung mit dem Semikolon, das zur Formel davor gehört.
- Vorschlag: Zwei Sätze daraus machen („… ist der Wert bei $T = 1$. Der Wert $\tfrac34$ entsteht, wenn …“); allgemein Formel und folgendes Satzzeichen in tools/render.mjs zusammenhalten.

**`pca-1`** (Nr. 153, Dimensionsreduktion: Hauptkomponentenanalyse (PCA)). Gewissheit: sicher.

- Zitat: Dimensionsreduktion: Hauptkomponentenanalyse (PCA) ●○ / ○
- Problem: In 375 px Breite ist der Kapitelname „Dimensionsreduktion: Hauptkomponentenanalyse (PCA)“ zweizeilig, und die Schwierigkeitsanzeige bricht mit um: zwei Punkte oben, der dritte darunter. Betrifft alle Fragen dieses Kapitels.
- Vorschlag: In web/style.css `.dots { white-space: nowrap; flex-shrink: 0 }` setzen.

**`conditional-gan-3`** (Nr. 347, Generative Adversarial Networks). Gewissheit: sicher.

- Zitat: $y$ legt fest, *welche* Ziffer entsteht
- Problem: Die Markdown-Hervorhebung mit einfachen Sternchen wird nicht gerendert; im Chat stehen die Sternchen wörtlich (zweiter Fall nach empfehlungssystem-latent-space-5).
- Vorschlag: `**welche**` schreiben oder die Hervorhebung weglassen.

**`stylegan-mapping-4`** (Nr. 366, Generative Adversarial Networks). Gewissheit: sicher.

- Zitat: StyleGAN ist eine alternative *Generator*-Architektur
- Problem: Die Markdown-Hervorhebung mit einfachen Sternchen wird nicht gerendert; im Chat stehen die Sternchen wörtlich (dritter Fall).
- Vorschlag: `**Generator**-Architektur` schreiben oder die Hervorhebung weglassen.

**`embedding-bias-1`** (Nr. 465, Latente Räume geometrisch). Gewissheit: sicher.

- Zitat: $\text{MAN} - \text{WOMAN} \approx \text{COMPUTER PROGRAMMER} - \text{HOMEMAKER}$
- Problem: In 375 px Breite ragt die Formel 6 px über den rechten Rand der Sprechblase hinaus; die Zeile „COMPUTER PROGRAMMER −“ lässt sich nicht umbrechen, weil `\text{COMPUTER PROGRAMMER}` ein Stück ist.
- Vorschlag: Die Formel in zwei Inline-Formeln teilen („$\text{MAN} - \text{WOMAN}$ entspricht ungefähr $\text{PROGRAMMER} - \text{HOMEMAKER}$“) oder die Wörter als normalen Text in Kapitälchen setzen.

**`token-sampling-strategien-2`** (Nr. 474, Latente Räume geometrisch). Gewissheit: wahrscheinlich.

- Zitat: $A: 0{,}5$, $B: 0{,}3$, $C: 0{,}15$, $D: 0{,}05$
- Problem: Der Doppelpunkt in der Formel wird als Relationszeichen mit Abstand auf beiden Seiten gesetzt („A : 0,5“); gemeint ist eine Zuordnung. Gleiches Muster in token-sampling-strategien-3.
- Vorschlag: `$P(A) = 0{,}5$, $P(B) = 0{,}3$, …` schreiben oder `A\colon 0{,}5` verwenden.

**`logreg-trennbare-daten-4`** (Nr. 574, Loss-Funktionen und Maximum Likelihood). Gewissheit: sicher.

- Zitat: optimizer = torch.optim.SGD(model.parameters(), lr=0.01, weight_decay=1e-3)
- Problem: Die Codezeile ist auch am Desktop (1200 px) breiter als die Blase (608 statt 544 px). Abgeschnitten wird genau der Teil, um den es geht: Von `weight_decay=1e-3` ist nur „weight_deca“ zu sehen, der Rest erst nach seitlichem Rollen. Screenshot: screenshots/logreg-trennbare-daten-4.png
- Vorschlag: Die Zeile nach `model.parameters(),` umbrechen, sodass `weight_decay=1e-3` in einer eigenen, kurzen Zeile steht.

**`residual-skip-connections-4`** (Nr. 691, Recurrent Neural Networks). Gewissheit: sicher.

- Zitat: self.f = nn.Sequential(nn.Linear(16, 32), nn.ReLU())
- Problem: Bei 375 px ist der Codeblock 491 px breit, die Blase 283 px. Die Zeile, an der der Fehler hängt, endet sichtbar bei „nn.Sequential(nn.L“; die Zahlen 16 und 32 sieht man erst nach seitlichem Rollen. Screenshot: screenshots/residual-skip-connections-4.png
- Vorschlag: Die Zeile in der Frage umbrechen (nach `nn.Sequential(` und nach dem Komma) und allgemein lange Codezeilen in der Blase umbrechen lassen (`white-space: pre-wrap`) oder die Schrift im Codeblock bei schmalem Bildschirm verkleinern.

**Codeblock breiter als die Sprechblase (69 Fragen).** Der Codeblock läuft seitlich über; das Ende der längsten Zeile sieht man erst nach seitlichem Rollen. Die Zahl nennt, um wie viele Pixel der Block bei 375 px breiter ist als die Blase (in Klammern der Wert bei 1200 px, falls er auch dort überläuft). Ab etwa 60 px fehlt ein Teil, den man zum Antworten braucht. Lösung: lange Zeilen in der Frage umbrechen und zusätzlich global Codeblöcke in der Blase umbrechen lassen oder bei schmalem Bildschirm kleiner setzen. Gewissheit: sicher (gemessen). Zusammen mit den beiden oben einzeln beschriebenen Fragen (`logreg-trennbare-daten-4`, `residual-skip-connections-4`) sind es 71.

- `relu-3`: 162 px; längste Zeile: `x = torch.tensor([-2.0, 0.0, 3.0], requires_grad=True)`
- `linear-relu-layer-4`: 240 px; längste Zeile: `net = nn.Sequential(nn.Linear(4, 3), nn.ReLU(), nn.Linear(3, 1))`
- `sterbende-relu-neuronen-3`: 162 px; längste Zeile: `X = torch.tensor([[1.0, 0.0], [0.0, 2.0], [3.0, 1.0]])`
- `semantische-suche-embeddings-2`: 29 px; längste Zeile: `sims = np.array([0.2, 0.9, 0.5, 0.7])`
- `autoencoder-pytorch-2`: 574 px (313 px); längste Zeile: `self.decoder = nn.Sequential(nn.Linear(latent_dim, 32), nn.ReLU(), nn.Linear(32, 64), nn.Sigmoid())`
- `autoencoder-pytorch-4`: 193 px; längste Zeile: `for img, labels in data_loader: # img: (512, 784)`
- `overfitting-gegenmittel-4`: 286 px (25 px); längste Zeile: `optimizer = optim.Adam(model.parameters(), lr=1e-3, weight_decay=1e-5)`
- `label-autoencoder-2`: 419 px (158 px); längste Zeile: `loss = reconstruction_loss + classification_criterion(model.classifier(latent), labels)`
- `label-autoencoder-3`: 107 px; längste Zeile: `print(logits.shape, logits.argmax(dim=1).shape)`
- `sparse-autoencoder-3`: 138 px; längste Zeile: `reconstruction_loss = criterion(reconstructed, img)`
- `denoising-autoencoder-2`: 60 px; längste Zeile: `noisy = img + 0.2 * torch.randn_like(img)`
- `berechnungsgraph-dag-3`: 60 px; längste Zeile: `w = torch.tensor(2.0, requires_grad=True)`
- `autograd-backward-grad-3`: 123 px; längste Zeile: `w = torch.tensor([3.0, -1.0], requires_grad=True)`
- `autograd-trainingsschritt-2`: 60 px; längste Zeile: `w = torch.tensor(1.0, requires_grad=True)`
- `requires-grad-freezing-2`: 68 px; längste Zeile: `w = torch.tensor(3.0, requires_grad=False)`
- `requires-grad-freezing-4`: 76 px; längste Zeile: `backbone = nn.Linear(8, 4) # vortrainiert`
- `geteilte-gewichte-gradient-2`: 76 px; längste Zeile: `k = torch.tensor([3.0], requires_grad=True)`
- `forward-backward-pass-2`: 60 px; längste Zeile: `w = torch.tensor(1.0, requires_grad=True)`
- `distillation-loss-temperatur-4`: 92 px; längste Zeile: `loss = T**2 * (q_l * (q_l / q_s).log()).sum()`
- `pca-3`: 37 px; längste Zeile: `C = np.array([[2.0, 1.0], [1.0, 2.0]])`
- `mittelwert-mse-standardabweichung-2`: 6 px; längste Zeile: `v = np.array([1.0, 3.0, 5.0, 7.0])`
- `gesetz-der-grossen-zahlen-3`: 92 px; längste Zeile: `x = rng.choice(np.arange(1, 7), size=100_000)`
- `logarithmus-4`: 21 px; längste Zeile: `print(np.prod(p), np.sum(np.log(p)))`
- `python-klassen-2`: 177 px; längste Zeile: `print(skaliere(3), skaliere(3, plus=1), skaliere(3, 10))`
- `python-klassen-4`: 6 px; längste Zeile: `return self.w * x + self.b`
- `lineare-regression-3`: 53 px; längste Zeile: `X_plus = np.hstack([np.ones((2, 1)), X])`
- `basisfunktionserweiterung-2`: 45 px; längste Zeile: `Phi = np.stack([x**0, x, x**2], axis=1)`
- `standardisierung-3`: 84 px; längste Zeile: `print(round(x.mean(), 1), round(x.var(), 1))`
- `array-shapes-2`: 60 px; längste Zeile: `print(A.shape, A[1].shape, A[:, 1].shape)`
- `array-shapes-3`: 6 px; längste Zeile: `a = np.arange(1, 10).reshape(3, 3)`
- `array-shapes-4`: 14 px; längste Zeile: `a = np.arange(12).reshape(2, -1, 3)`
- `broadcasting-3`: 21 px; längste Zeile: `X = np.array([[1, 2, 3], [4, 5, 6]])`
- `reduktion-entlang-achse-2`: 37 px; längste Zeile: `print(a.max(axis=0), a.argmax(axis=1))`
- `reduktion-entlang-achse-3`: 37 px; längste Zeile: `a = np.array([[1, 3], [5, 7], [0, 2]])`
- `kategoriale-verteilung-3`: 232 px; längste Zeile: `x = rng.choice(["a", "b", "c"], size=10_000, p=[0.5, 0.3, 0.2])`
- `empirische-verteilung-3`: 37 px; längste Zeile: `print(np.bincount(daten) / len(daten))`
- `faltung-2d-kanaele-3`: 29 px; längste Zeile: `conv = nn.Conv2d(3, 8, kernel_size=5)`
- `faltung-2d-kanaele-5`: 115 px; längste Zeile: `print(sum(p.numel() for p in conv.parameters()))`
- `faltung-ausgabegroesse-3`: 208 px; längste Zeile: `m = nn.Sequential(nn.Conv2d(3, 6, kernel_size=5, padding=2),`
- `faltung-ausgabegroesse-4`: 14 px; längste Zeile: `nn.Conv2d(1, 4, kernel_size=3),`
- `gan-trainingsschleife-2`: 37 px; längste Zeile: `loss_G = bce(pred, torch.zeros(64, 1))`
- `gan-trainingsschleife-4`: 201 px; längste Zeile: `loss_G = bce(D(G(torch.randn(64, 100))), torch.ones(64, 1))`
- `sampling-temperatur-3`: 99 px; längste Zeile: `s = torch.tensor([1.0, 0.0, -1.0]) # Logits`
- `next-token-verteilung-3`: 107 px; längste Zeile: `probs = np.exp(logits) / np.sum(np.exp(logits))`
- `lora-finetuning-3`: 76 px; längste Zeile: `print((A @ B).shape, A.numel() + B.numel())`
- `logistische-regression-modell-3`: 232 px; längste Zeile: `P = clf.predict_proba(X) # X hat N Zeilen; P hat Shape (N, 2)`
- `pytorch-trainingsschleife-2`: 29 px; längste Zeile: `for epoch in range(number_of_epochs):`
- `pytorch-trainingsschleife-3`: 162 px; längste Zeile: `self.linear = nn.Linear(input_dim, output_dim)`
- `softmax-vs-sigmoid-multilabel-3`: 130 px; längste Zeile: `logits = model(x) # Shape (N, 5)`
- `perzeptron-inferenz-3`: 130 px; längste Zeile: `X = np.array([[2.0, 1.0], [0.0, 1.0], [1.0, 0.5]])`
- `perzeptron-bias-3`: 45 px; längste Zeile: `X = np.array([[2.0, 1.0], [0.0, -1.0]])`
- `mlp-schicht-2`: 76 px; längste Zeile: `print(layer.weight.shape, layer.bias.shape)`
- `perzeptron-update-aktivierung-3`: 99 px; längste Zeile: `if w @ x <= 0: # y = 1, aber f(x) = 0`
- `gnn-message-passing-4`: 162 px; längste Zeile: `H = torch.randn(6, 4) # Knotenvektoren als Zeilen`
- `lstm-pytorch-achsen-2`: 92 px; längste Zeile: `lstm = nn.LSTM(input_size=50, hidden_size=20)`
- `lstm-pytorch-achsen-3`: 53 px; längste Zeile: `lstm = nn.LSTM(50, 20, batch_first=True)`
- `lstm-pytorch-achsen-5`: 263 px (2 px); längste Zeile: `def __init__(self, embedding_length, hidden_size, output_size):`
- `tensor-stufe-ndim-3`: 123 px; längste Zeile: `print(M.ndim, torch.linalg.matrix_rank(M).item())`
- `reshape-view-4`: 53 px; längste Zeile: `x = torch.tensor([[1, 2, 3], [4, 5, 6]])`
- `tensor-shape-rechnung-4`: 14 px; längste Zeile: `y = (x * w).sum(dim=1).unsqueeze(1)`
- `self-attention-2`: 53 px; längste Zeile: `w = torch.softmax(K @ q / 2**0.5, dim=0)`
- `vae-rauschen-im-latentraum-3`: 154 px; längste Zeile: `eps = torch.tensor(1.0) # gesampeltes Rauschen`
- `reparametrisierungstrick-3`: 107 px; längste Zeile: `sigma = torch.tensor([2.0], requires_grad=True)`
- `vae-kl-term-rechnen-2`: 146 px; längste Zeile: `kl = 0.5 * (mu**2 + logvar.exp() - 1 - logvar).sum()`
- `vae-generieren-3`: 193 px; längste Zeile: `nn.Linear(400, 784), nn.Sigmoid())`
- `vortrainiertes-modell-finetuning-2`: 271 px (10 px); längste Zeile: `from transformers import FSMTForConditionalGeneration, FSMTTokenizer`
- `tokenizer-modell-pipeline-3`: 240 px; längste Zeile: `decoded = tokenizer.decode(outputs[0], skip_special_tokens=True)`
- `modell-auf-gpu-3`: 169 px; längste Zeile: `device = "cuda" if torch.cuda.is_available() else "cpu"`
- `word2vec-embedding-matrix-2`: 68 px; längste Zeile: `ids = torch.tensor([[3, 7, 7], [1, 0, 2]])`

**Doppelpunkt im Mathemodus (1 Fragen).** Buchstabe, Doppelpunkt und Zahl stehen zusammen im Mathemodus; KaTeX setzt den Doppelpunkt mit Abstand auf beiden Seiten („A : 0,5“). Lösung: nur die Zahl in den Mathemodus setzen. Gewissheit: sicher.

- `token-sampling-strategien-3`: $A: 0{,}5$

**Sternchen stehen wörtlich im Text (1 Fragen).** Einfache Sternchen (*kursiv*) rendert der Bau nicht; sie erscheinen als Zeichen. Lösung: entfernen oder durch doppelte Sternchen (fett) ersetzen. Gewissheit: sicher.

- `zero-few-shot-1`: Erklärung: tive Language-Image *Pretrained*); mit einem Sampl

### Sprache (64)

**`distillation-loss-temperatur-4`** (Nr. 135, Destillation). Gewissheit: sicher.

- Zitat: und die KL-Divergenz ist $0$. $16$ wäre $T^2 \cdot 4$, als zählte die Verschiebung selbst.
- Problem: Ein Satz endet auf die Zahl 0, der nächste beginnt mit der Zahl 16; im Chat liest sich das wie „0.16“.
- Vorschlag: „… und die KL-Divergenz ist $0$. Der Wert $16$ wäre $T^2 \cdot 4$, als zählte die Verschiebung selbst.“

**`pca-1`** (Nr. 153, Dimensionsreduktion: Hauptkomponentenanalyse (PCA)). Gewissheit: sicher.

- Zitat: die Regressionsgerade minimiert vertikale statt senkrechte Abstände
- Problem: „vertikale statt senkrechte Abstände“ ist missverständlich, weil „senkrecht“ im Alltag dasselbe heißt wie „vertikal“; gemeint sind Abstände senkrecht zur Geraden.
- Vorschlag: „die Regressionsgerade minimiert die Abstände in Richtung der zweiten Achse, nicht die Abstände senkrecht zur Geraden“

**`entropie-3`** (Nr. 187, Erwartungswert und Varianz). Gewissheit: wahrscheinlich.

- Zitat: Wie groß ist sein Informationsgehalt $-\log_2 p$?
- Problem: Die Frage nennt $-\log_2 p$ „Informationsgehalt“; das DS-Skript definiert an der verlinkten Stelle $I(x) = -\log_b P(\{x\})$ als „Information (auch Selbstinformation)“. „Informationsgehalt“ ist dort die Überschrift eines anderen Unterabschnitts.
- Vorschlag: „Wie groß ist seine Information (Selbstinformation) $-\log_2 p$?“ und das Konzept „Information und Entropie“ nennen, oder im Skript den Begriff Informationsgehalt bei der Definition erwähnen.

**`sigmoid-logit-invers-1`** (Nr. 523, Logistische Regression). Gewissheit: sicher.

- Zitat: also $\sigma \circ \operatorname{logit} = \operatorname{id}_{(0,1)}$. $\frac{p}{1-p}$ sind die Odds
- Problem: Ein Satz endet auf eine Formel, der nächste beginnt mit einer Formel; der Satzpunkt dazwischen liest sich im Chat wie ein Malpunkt („id · p/(1−p)“).
- Vorschlag: „… also $\sigma \circ \operatorname{logit} = \operatorname{id}_{(0,1)}$. Der Ausdruck $\frac{p}{1-p}$ sind die Odds, also nur $e^{\operatorname{logit}(p)}$.“

**`perzeptron-update-aktivierung-2`** (Nr. 641, Das Perzeptron trainieren). Gewissheit: sicher.

- Zitat: also braucht es $4$. $25$ entsteht ohne $\|x\|^2$, $1$ ohne $\rho$.
- Problem: Ein Satz endet mit der Zahl 4, der nächste beginnt mit der Zahl 25. Im Chat liest sich das wie die Dezimalzahl „4. 25“, und 4 ist die Lösung, 25 ein Ablenker.
- Vorschlag: Den zweiten Satz nicht mit einer Zahl beginnen: „… also braucht es $4$. Ohne $\|x\|^2$ käme man auf $25$, ohne $\rho$ auf $1$.“

**Satz endet mit Zahl, nächster Satz beginnt mit Zahl (52 Fragen).** Im Chat stehen beide Zahlen nur durch Punkt und Leerzeichen getrennt nebeneinander („… = 4. 25 entsteht …“) und lesen sich wie eine Dezimalzahl oder eine Aufzählung. Oft ist die erste Zahl die Lösung und die zweite ein Ablenker. Lösung: den zweiten Satz nicht mit der Zahl beginnen („Mit … käme 25 heraus“). Gewissheit: sicher. Das Zitat zeigt jeweils das Ende des ersten und den Anfang des zweiten Satzes im Quelltext.

- `relu-stueckweise-linear-2`: $0$. $-2$
- `vanishing-gradient-sigmoid-2`: $4)^3 = \tfrac1{64}$. $\tfrac1{12}$
- `empfehlungssystem-latent-space-3`: $1$. $(0, 3)$
- `autoencoder-pytorch-1`: $2125$. $2100$
- `overfitting-gegenmittel-5`: $ - 0{,}05) = 1{,}9$. $1{,}8$
- `dropout-batchnorm-3`: $1$. $-1, -1, 1, 1$
- `geteilte-gewichte-gradient-2`: $_3 = 2 - 1 + 4 = 5$. $15$
- `geteilte-gewichte-gradient-3`: $ 1 + 1 \cdot 2 = 3$. $2$
- `backprop-von-hand-skalar-3`: $frac14 \cdot 2 = 1$. $2$
- `forward-backward-pass-2`: $0{,}25 \cdot 4 = 0$. `1.0 2.0`
- `mittelwert-mse-standardabweichung-2`: $5$. $20$
- `mittelwert-mse-standardabweichung-3`: $\frac{10}{3}$. $\frac43$
- `unabhaengigkeit-3`: $c23 = \frac{4}{27}$. $\frac49 = 3 \cdot $
- `bedingte-wahrscheinlichkeit-3`: ${,}1/0{,}2 = 0{,}5$. $0{,}25$
- `gemischtes-gauss-modell-2`: $+ 0{,}05} = 0{,}75$. $0{,}15$
- `gemischtes-gauss-modell-3`: $}1 + 0{,}2 = 0{,}3$. $0{,}375$
- `python-gleitkommazahlen-5`: $7 = -4 \cdot 2 + 1$. `-3 -1`
- `maximum-likelihood-2`: $5/20 = \frac14$. $\frac13 = 5/15$
- `dichtefunktion-3`: $\tfrac12$. $1 = \int_0^1 2x\,d$
- `verteilungsfunktion-2`: $ - 0{,}25 = 0{,}75$. $0{,}25 = F(0{,}5)$
- `bernoulli-verteilung-2`: $dot 0{,}8 = 0{,}16$. $0{,}2$
- `empirische-verteilung-2`: $N = 6$. $(3, 1, 2)$
- `pooling-stride-1`: $5, 4, 3$. $(5, 5, 4, 4, 3)$
- `pooling-stride-2`: $5$. $(6, 9)$
- `faltung-2d-kanaele-5`: $76$. `72`
- `faltung-ausgabegroesse-3`: $8$. $(1, 6, 6, 6)$
- `gradientenabstieg-update-2`: $3$. $1{,}5$
- `gradientenabstieg-update-3`: $1{,}44$. $(0{,}2;\ 0{,}2)$
- `ableitungsregeln-1`: $-2$. $-2x\,e^{-2x-1}$
- `token-sampling-strategien-3`: $ 0{,}3) = \tfrac58$. $\tfrac12$
- `lora-finetuning-3`: $\cdot 256 = 131072$. $4096$
- `sigmoid-2`: $\sigma(-a) = 0{,}2$. $-0{,}8$
- `loss-minimierung-3`: $dot 1 \cdot 2 = -4$. $-2$
- `mse-als-gauss-likelihood-3`: $ + \frac{9}{2} = 5$. $10$
- `vorzeichenbehafteter-abstand-2`: $1$. $10$
- `xor-mit-mlp-3`: $1$. $(0, 0)$
- `perzeptron-konvergenz-2`: $^2 = 9/0{,}25 = 36$. $6 = R/\gamma$
- `graph-random-walk-3`: $tfrac12 = \tfrac16$. $\tfrac56$
- `rnn-verschwindende-gradienten-2`: $2^{10} = 1024$. $20$
- `spur-basisinvarianz-2`: ${tr} A = 2 + 3 = 5$. $9$
- `reshape-view-2`: $120/10 = 12$. $24 = 6 \cdot 4$
- `bleu-score-3`: $1/3$. $3/4$
- `self-attention-3`: $12/3 = 4$. $4/3$
- `vision-transformer-2`: $4 \cdot 4 = 16$. $256 = 16 \cdot 16$
- `stufe-aus-neuronen-4`: $+1$. $(1, -1, 0)$
- `universelle-approximation-beweisidee-3`: $2 \cdot 5 = 10$. $20$
- `approximation-tiefe-breite-2`: $ 2 = 3 + 2 + 2 = 7$. $5$
- `minimale-norm-implizite-regularisierung-2`: $\|w\|^2 = 5$. $(0;\ 2{,}5)$
- `vae-rauschen-im-latentraum-3`: $dot 7 \cdot 3 = 42$. $36$
- `reparametrisierungstrick-2`: $,}5 \cdot (-2) = 1$. $1{,}5$
- `reparametrisierungstrick-5`: $2L = 24$. $144$
- `skip-gram-2`: $3 + 4 + 3 + 2 = 14$. $20 = 5 \cdot 2S$

**Verneinung in der Frage nicht fett (7 Fragen).** Der Leitfaden verlangt: „wenn ‚nicht‘, dann fett“. In diesen Fragen steht eine Verneinung im Fragesatz ohne Hervorhebung. Lösung: das verneinende Wort fett setzen. Gewissheit: wahrscheinlich; bei einigen ist die Verneinung nur ein Nebengedanke.

- `dark-knowledge-2`: Was lernt ein Schüler daraus, was im Label „7“ nicht steckt?
- `token-sampling-strategien-4`: Welche Strategie kann für denselben Vektor bei zwei Aufrufen verschiedene Token liefern, wählt aber garantiert
- `graph-random-walk-1`: Welcher Pfad liegt im Graphen, ist aber kein ursprünglicher Satz?
- `computer-vision-tasks-4`: Welcher Task passt, und warum nicht der naheliegende andere?
- `training-und-inferenz-2`: Welche Situation beschreibt Training (und nicht Inferenz)?
- `regression-vs-klassifikation-2`: Welche Aufgabe ist eine Regression und keine Klassifikation?
- `word2vec-embedding-matrix-4`: Was stimmt an diesem Code nicht?

## Beobachtungen zu Chat und Auswertung

Ich habe sieben Runden ohne Durchlauf-Modus gespielt, jede auf einer frisch geladenen Seite: je Level eine als starke Studentin (alles richtig) und eine als schwache (ab Frage 16 jede Antwort falsch), dazu eine weitere nach „Auf diesem Gerät merken“.

| Runde | Breite | richtig | Fragen der Stufe 1 / 2 / 3 | Rückfragen zu Voraussetzungen | „Das sitzt“ / „Wahrscheinlich“ / „Lücken“ |
|---|---|---|---|---|---|
| Vorkenntnisse, stark | 1200 px | 30 von 30 | 10 / 16 / 4 | 0 | 25 / 19 / 0 |
| Vorkenntnisse, schwach | 375 px | 15 von 30 | 10 / 13 / 7 | 10 | 5 / 10 / 2 |
| Hälfte der Vorlesung, stark | 375 px | 30 von 30 | 10 / 20 / 0 | 0 | 22 / 48 / 0 |
| Hälfte der Vorlesung, schwach | 1200 px | 15 von 30 | 10 / 14 / 6 | 13 | 3 / 19 / 3 |
| Nach der Vorlesung, stark | 1200 px | 30 von 30 | 10 / 20 / 0 | 0 | 25 / 60 / 0 |
| Nach der Vorlesung, schwach | 375 px | 15 von 30 | 10 / 10 / 10 | 13 | 3 / 17 / 14 |
| Nach der Vorlesung, stark, mit gemerktem Fortschritt | 375 px | 30 von 30 | 13 / 14 / 3 | 0 | 31 / nicht notiert / 0 |

### Reihenfolge

Die Reihenfolge wirkt durchdacht. Jede Runde beginnt mit Grundbegriffen aus dem Anfang des Stoffs und arbeitet sich zu den späten Kapiteln vor; in der Runde „Nach der Vorlesung“ kam zuerst Train-Test-Split und zuletzt LLM-Nutzungswege. Fast jede Frage kommt aus einem anderen Kapitel als die vorige. Das hält die Runde abwechslungsreich, verlangt aber bei 30 Fragen etwa 25 Themenwechsel.

### Schwierigkeit

Die ersten zehn Fragen jeder Runde waren Stufe 1, danach kam Stufe 2. Stufe 3 kam bei der starken Studentin nur im Level „Vorkenntnisse“ vor (4 Fragen), in den beiden großen Levels gar nicht. Der Grund liegt in der Auswahlregel: Stufe 3 wird erst gewählt, wenn ein Konzept schon als wahrscheinlich beherrscht gilt, und dazu muss es in der Runde ein zweites Mal drankommen. Bei 127 oder 168 Konzepten im Level und 30 Fragen kommt kein Konzept zweimal dran. 234 der 915 Fragen sind Stufe 3; wer gut ist und nur eine Runde spielt, sieht in den großen Levels keine davon. Die Begrüßung verspricht „je nach Antwort leichter oder schwerer“. Für die starke Studentin trifft das in der ersten Runde nicht zu: Die Stufe hängt dort nur vom Fortschritt der Runde ab.

Vorschlag: nach einigen richtigen Antworten in Folge die Zielstufe anheben, auch wenn das Konzept zum ersten Mal drankommt.

Erst die Runde mit gemerktem Fortschritt brachte drei Fragen der Stufe 3, weil sie Konzepte der Vorrunde wieder aufgriff.

### Abstieg zu den Grundlagen nach Fehlern

Der Abstieg funktioniert und ist im Chat erkennbar. Nach dem ersten Fehler erscheint eine gestrichelte Hinweiszeile („Dafür braucht man etwas anderes. Prüfen wir das.“ oder „Einen Schritt zurück: Was steckt darunter?“), dann folgen Fragen zu den Voraussetzungen des verfehlten Konzepts, bis zu drei Ebenen tief und auch unter das gewählte Level. Ein Beispiel aus der Runde „Nach der Vorlesung“: Model Compression falsch, dann binäre Kreuzentropie, logistische Regression, Sigmoid und Logit, Trennhyperebene, Entropie, Erwartungswert, Logarithmus. In den schwachen Runden waren 10 bis 13 der 14 Fragen nach dem ersten Fehler solche Rückfragen.

Das Problem ist die Stufe dieser Rückfragen. Von den 36 Rückfragen der drei schwachen Runden waren 23 Stufe 3, in der Runde „Nach der Vorlesung“ 10 von 13, darunter `logarithmus-4`, `erwartungswert-4` und `entropie-4`. Wer gerade eine Frage der Stufe 2 verfehlt hat, bekommt also zu den Grundlagen die schwersten Fragen, die es dort gibt. Die Ursache: Die Voraussetzungen gelten nach den richtigen Antworten der ersten Hälfte als wahrscheinlich beherrscht, und dafür wählt die Engine die höhere Stufe; dazu kommt der Fortschritt der Runde, der die Zielstufe ebenfalls hebt. Eine schwache Studentin erlebt die zweite Hälfte der Runde so als Kette immer schwererer Fragen.

Vorschlag: Für Rückfragen zu Voraussetzungen die Zielstufe auf 1 setzen, höchstens auf 2. Die Frage dort lautet „Sitzt die Grundlage?“, und das klärt eine leichte Frage besser als eine Transferfrage.

### Tempo

Zwischen Klick und nächster Frage liegen 0,65 Sekunden (gemessen 653 bis 674 ms). Die Rückmeldung erscheint nach 0,25 Sekunden, die nächste Frage 0,4 Sekunden später. Zum Lesen der Erklärung bleibt die Rückmeldung stehen, aber die Seite rollt zur neuen Frage. Bei 375 × 812 px reicht die Höhe in 60 % der Fälle nicht für beides: Rückmeldung (typisch 228 px hoch), nächste Frage (typisch 147 px), die Zeile mit Impressum und Datenschutz, darunter die Antwortknöpfe (typisch 228 px, bis 368 px). Dann steht der Anfang der Rückmeldung, also „Richtig.“ oder „Nicht ganz. Richtig ist: …“, oberhalb des sichtbaren Bereichs, und man muss zurückrollen (Bild `screenshots/rueckmeldung-abgeschnitten-375px.png`). Bei 1200 × 800 px trifft es 28 % der Fälle. Am stärksten stört das nach einer falschen Antwort, weil die richtige Antwort in der ersten Zeile der Rückmeldung steht.

Nach der letzten Frage einer Runde erscheint die Auswertung im selben Takt und schiebt die Rückmeldung zur letzten Frage weg, auch am Desktop.

Vorschläge: Nach einer falschen Antwort die nächste Frage erst auf einen Tipp („Weiter“) zeigen. Sonst so rollen, dass der Anfang der Rückmeldung sichtbar bleibt und die neue Frage darunter beginnt. Die Zeile mit Impressum und Datenschutz steht zwischen aktueller Frage und Antwortknöpfen; im Chat würde sie am Ende der Auswertung oder im Kopf weniger Platz kosten.

Die Angabe „etwa 5–15 Minuten“ für 30 Fragen passt zu den 20 bis 40 Sekunden je Frage aus dem Leitfaden nur am oberen Rand; 30 Fragen zu 30 Sekunden sind 15 Minuten ohne Lesen der Erklärungen.

### Auswertung

Die Auswertung ist klar gegliedert, und die Marken „geprüft“ und „erschlossen“ an jedem Konzept sind hilfreich. Vier Dinge führen aber in die Irre.

**Falsch beantwortete Konzepte fehlen.** Nach einer einzelnen falschen Antwort liegt die Einschätzung eines Konzepts bei etwa 0,2 bis 0,3. Als „Lücke“ zählt die Engine erst Werte bis 0,15; „Wahrscheinlich“ beginnt bei 0,7. Was dazwischen liegt, zeigt die Auswertung in keinem Abschnitt. In den drei schwachen Runden betraf das alle falsch beantworteten Konzepte (13, 15 und 15). In der Runde „Vorkenntnisse“ tauchten zwei davon zufällig unter „Als Nächstes dran“ auf, die übrigen nirgends. Unter „Lücken · hier lohnt sich das Nachlesen“ standen stattdessen Konzepte, die in der Runde nie gefragt worden waren und die die Engine nur aus den Fehlern bei ihren Voraussetzungen erschlossen hatte: nach der Runde „Hälfte der Vorlesung“ zum Beispiel Positionskodierung, Aufbau des Transformers und Label Autoencoder, während Self-Attention, Softmax und Dropout, die ich falsch beantwortet hatte, fehlten (Bild `screenshots/auswertung-luecken-nicht-gefragt-375px.png`). Anders als bei „Das sitzt“ steht bei den Lücken auch keine Marke „erschlossen“.

Vorschlag: einen Abschnitt „Falsch beantwortet“ mit Link ins Skript für jedes Konzept, bei dem in dieser Runde eine Antwort falsch war; und an erschlossenen Lücken die Marke „erschlossen“.

**„Nach Kapiteln“ zählt nur, was sicher sitzt.** Die Zahl vor „von“ zählt die Konzepte mit „Das sitzt“, die Zahl dahinter alle Konzepte des Kapitels. Eine Runde prüft je Kapitel aber höchstens ein oder zwei Konzepte. Nach 30 von 30 richtigen Antworten stand deshalb in der Auswertung „Das Perzeptron trainieren: 0 von 7“, „Backpropagation: 0 von 5“, „Numpy: 0 von 4“ (Bild `screenshots/auswertung-starke-runde-level3-kapitel.png`). Das liest sich wie ein schlechtes Ergebnis. Umgekehrt bekommt ein Kapitel nur dann eine Zeile, wenn dort etwas sitzt, wahrscheinlich sitzt oder als Lücke gilt. Kapitel, in denen nur falsch geantwortet wurde, fallen heraus: Nach der schwachen Runde „Vorkenntnisse“ fehlten Lineare Algebra, Normalverteilung, diskrete Verteilungen und relative Entropie, obwohl dort neun der 15 Fehler lagen (Bild `screenshots/auswertung-schwache-runde-level1-375px.png`).

Vorschlag: je Kapitel anzeigen, was die Runde dort wirklich gefragt hat („2 gefragt, 1 richtig“), und ein Kapitel mit Fehlern immer zeigen.

**„Als Nächstes dran“ nennt auch Erledigtes.** Nach der fehlerfreien Runde „Vorkenntnisse“ stand dort „int und float in Python“, dessen Frage ich als letzte richtig beantwortet hatte, und nach der schwachen Runde „Ableiten in einer Variablen“, das zugleich unter „Wahrscheinlich“ stand. Der Text unter jedem Eintrag ist das Lernziel im Infinitiv („… berechnen und wissen, dass …“); ein „Lernziel:“ davor würde das einordnen. In 24 der 216 Konzeptbeschreibungen stehen Formeln als Klartext („P(Y = y | x) = p^y (1−p)^{1−y}“, „(v ⊙ w)_i = v_i w_i“), in anderen sind sie gesetzt.

**Die Auswertung ist sehr lang.** Bei 375 px war sie zwischen 2557 und 6563 px hoch, das sind drei bis acht Bildschirme; unter „Wahrscheinlich“ standen bis zu 60 Konzepte. Vorschlag: „Wahrscheinlich“ eingeklappt zeigen und zuerst nennen, was die Runde ergeben hat (falsch beantwortet, Lücken, als Nächstes).

### Merken, Neuladen, Löschen

Nach jeder der sechs Runden ohne „merken“ waren `localStorage`, `sessionStorage` und Cookies leer. Im Netzwerkprotokoll standen nur Aufrufe eigener Dateien unter `localhost:8765`.

Nach dem Klick auf „Auf diesem Gerät merken“ antwortete der Chat „Gemerkt. Dein Fortschritt liegt nur in diesem Browser, nichts geht an den Server. …“. Im `localStorage` lag ein Eintrag `assess:eidl:fortschritt` mit den 30 Antworten der Runde (Frage-ID, richtig oder falsch, Tag; 1,1 kB). Im Menü erschien „Gespeicherten Fortschritt löschen“.

Nach dem Neuladen begrüßte die Seite mit „Willkommen zurück. Auf diesem Gerät sind 30 Antworten gemerkt, die letzte vom 11.11.2026. Die nächste Runde rechnet damit weiter.“ Die neue Runde stellte keine der 30 gemerkten Fragen noch einmal, begann bei den zuvor verfehlten Konzepten mit niedrigerer Einschätzung und griff vier davon wieder auf. Die Auswertung nannte „Mitgerechnet: 30 Antworten aus früheren Runden, ältere zählen schwächer.“ Danach standen 60 Antworten im Speicher.

„Gespeicherten Fortschritt löschen“ fragt nach („Alle gemerkten Antworten auf diesem Gerät löschen? Das lässt sich nicht rückgängig machen.“) und meldet nach „Ja, löschen“: „Gelöscht. Die nächste Runde fängt von vorn an.“ Der Speicher war danach leer, und nach dem Neuladen fehlten Begrüßung und Löschknopf. So habe ich die Seite hinterlassen.

Nicht ausprobiert habe ich „Als Datei sichern“ und „Fortschritt aus Datei laden“.

Eine Kleinigkeit bei 375 px: Mit fünf Einträgen im Startmenü (drei Levels, Datei laden, Löschen) verdeckt das Menü die Zeile mit Impressum und Datenschutz zur Hälfte (Bild `screenshots/willkommen-zurueck-375px.png`).

## Übergreifende Ideen

### Drei Stellen, an denen ein Eingriff viele Befunde erledigt

**Prüfwerkzeug.** Vier Muster lassen sich in `tools/check.mjs` als Regel fassen und kämen dann gar nicht mehr in den Bau: Positionsverweise in Erklärungen (5 Treffer), ein Urteil am Anfang der Erklärung (15), Satzende mit Zahl vor Satzanfang mit Zahl (54), einzelne Sternchen (4). Der Leitfaden verbietet Positionsverweise schon; es fehlt nur die Prüfung.

**Rendern beim Bau.** Ein Satzzeichen nach einer Formel und eine Klammer vor einer Formel sollten mit der Formel zusammenbleiben; ein umschließendes Element ohne Umbruch erledigt das für alle 43 und 5 Fälle. Kurze Formeln und kurzer Code im Fließtext sollten gar nicht umbrechen.

**Stil der Seite.** Codeblöcke in der Blase umbrechen lassen oder bei schmalem Bildschirm kleiner setzen (71 Fragen). Die Schwierigkeitspunkte neben dem Kapitelnamen nicht umbrechen lassen (132 Fragen bei 375 px; ein Vorschlag steht beim Befund zu `pca-1`). Die Zeile mit Impressum und Datenschutz aus dem Verlauf nehmen.

### Einheitlicher Stil

- **Wahr/Falsch-Fragen:** 7 der 53 beginnen mit „Wahr oder falsch:“, 46 stellen die Aussage ohne Einleitung hin. Im Chat ist die Einleitung hilfreich, weil eine nackte Aussage zunächst wie eine Mitteilung des Chats wirkt.
- **Optionen mit oder ohne Schlusspunkt:** In 103 der 862 Fragen mit drei oder vier Optionen enden die Optionen mit Punkt, in 759 nicht. Die 103 verteilen sich auf zwölf Kapitel (Loss-Funktionen 15, CNN 11, Gradientenabstieg 11, RNN 11, Transformer 10, Autograd 9, Logistische Regression 9, Universelle Approximation 9 und weitere), und in diesen Kapiteln wechselt der Stil von Frage zu Frage.
- **Optionen mit kleinem Anfangsbuchstaben:** in 30 Fragen durchgehend, vor allem in „Universelle Approximation“ (7) und „Aktivierungsfunktionen“ (5).
- **Boolesche Funktionen:** „Neuron und Perzeptron“ schreibt UND, ODER, NAND; „Netze von Hand bauen“ schreibt AND, OR, NAND, NOR. Das folgt dem Skript, das selbst wechselt.
- **Schreibweisen:** Kapiteltitel aus dem DS-Skript schreiben „Gausssche“ und „Gauss-Modelle“, die Fragen „Gaußsche“. Zahlen stehen mal als Formel, mal als Text, auch innerhalb einer Frage. Vier Formeln enthalten das Gradzeichen direkt (`$180°$`); sauberer ist `^\circ`.
- **Zwei weitere Formelmuster** neben „Zahl. Zahl“: In 70 Fragen endet ein Satz mit einer Formel und der nächste beginnt mit einer Formel oder mit Code. Das ist weniger missverständlich, liest sich im Chat aber ebenfalls holprig.

### Kapitel mit auffällig vielen Befunden

Gemessen am Anteil der Fragen mit Befund liegen vorn: Aktivierungsfunktionen (11 von 26), Vortrainierte Modelle (9 von 25), Autoencoder (12 von 35), Variational Autoencoder (8 von 27) und die kleinen Kapitel PCA und Expectation Maximization. Bei „Vortrainierte Modelle“ sind es vor allem Links, bei „Autoencoder“, „Autograd“ und „Numpy“ Codeblöcke, bei „Aktivierungsfunktionen“ und „Generative Adversarial Networks“ Erklärungen, die mit „Falsch.“ beginnen oder zu lang sind. Die Grundlagenkapitel zu Analysis und linearer Algebra sind fast ohne Befund (je 1 Frage), „Relative Entropie“ ganz ohne.

Die richtige Option ist nicht allgemein die längste: Bei den 862 Fragen mit drei oder vier Optionen ist sie in 153 Fällen die längste (18 %); bei gleich langen Optionen wären 25 bis 33 % zu erwarten. Zwei Kapitel fallen heraus: „Autoencoder“ (13 von 32) und „Latente Räume geometrisch“ (11 von 28). Dort lohnt ein Blick auf die Ablenker.

### Zu ähnliche Fragen

Der Graph legt Grundlagen und Hauptkapitel absichtlich übereinander. Im Chat fällt das auf, wenn zwei Fragen fast denselben Wortlaut und dieselben Ablenker haben. Diese Paare und Gruppen sind mir begegnet:

- Ableitung von ReLU: `relu-1`, `relu-4`, `backprop-von-hand-skalar-1`, `schwache-ableitung-1`, `schwache-ableitung-4`.
- Was `backward()` tut: `autograd-backward-grad-1`, `forward-backward-pass-1`, `pytorch-trainingsschleife-1`, `pytorch-trainingsschleife-4`.
- Kettenregel: `kettenregel-1` und `kettenregel-mehrere-pfade-1`.
- Richtungsableitung und Gradient: `richtungsableitung-1`/`-3` und `gradient-steilster-anstieg-1`/`-3`.
- Maximum Likelihood: `maximum-likelihood-prinzip-1`/`-2`/`-3` und `maximum-likelihood-1`/`-2`, `log-likelihood-1`/`-2`; `bce-als-negative-log-likelihood-1`/`-3` und `bernoulli-verteilung-3`, `unabhaengigkeit-4`; `binaere-kreuzentropie-1` und `log-likelihood-3`; `mse-als-gauss-likelihood-1` und `kleinste-quadrate-4`, `normalverteilung-3`.
- Sigmoid-Ableitung: `sigmoid-ableitung-1` und `ableitungsregeln-6`.
- XOR: `xor-mit-mlp-1` und `xor-netz-von-hand-1` (dieselbe Zerlegung); `xor-mit-mlp-2` und `xor-netz-von-hand-2` (dieselbe Rechnung für (1, 1) mit denselben Schwellen); `linear-trennbar-2` und `boolesche-funktionen-als-neuron-2`.
- NOR: `logik-verketten-nor-1`, `-2` und `-4` prüfen dreimal denselben Unterschied.
- Mode Collapse: `gan-mode-collapse-4`, `-5` und `-6` prüfen dieselbe Einsicht, zwei davon fast wortgleich.
- Achsenreihenfolge von `nn.LSTM`: `lstm-pytorch-achsen-1` bis `-5` und `batch-achse-konvention-1`.
- „Katze isst Maus“ gegen „Maus isst Katze“: `bag-of-words-grenzen-1`, `dokumentaehnlichkeit-wortvektoren-3`, `positionskodierung-2`, dazu `cbow-5` mit derselben Idee.
- Skip-gram-Paare: `skip-gram-1` und `node2vec-2`. `skip-gram-2` ist wortgleich mit der Übungsaufgabe im Skript.
- „Grob das Vierfache“: `llm-speicherbedarf-3`, `-4` und `lora-finetuning-4`.
- Linearer Autoencoder und PCA: `vae-elbo-einordnung-2` und die Fragen zu `autoencoder-vs-pca`.
- Gewichte sind unabhängig von Python nutzbar: `python-steuersprache-gpu-3` und `training-und-inferenz-4`.
- Fill-Mask: `nlp-tasks-3`/`-4` und `gpt-vs-bert-3`.

Zwei Erklärungen verraten die Lösung einer Nachbarfrage (`interpolation-vs-extrapolation-3`, `vae-verlustfunktion-4`; beide stehen unter „Erratbar“). Eine Regel in der Engine, die zwei Fragen aus einer solchen Gruppe nicht in dieselbe Runde nimmt, würde das Problem ohne Änderung an den Fragen entschärfen.

### Frage und Konzept passen nicht zusammen

`deep-learning-definition-5` fragt nach SWE-bench und dem Harness (Skriptabschnitt „Nach 2015“), hängt aber am Konzept „Was Deep Learning ist“. Ein Fehler dort senkt die Einschätzung für die Definition von Deep Learning. Ähnlich prüft `vae-elbo-einordnung-2` den Zusammenhang von linearem Autoencoder und PCA unter einem Konzept des VAE-Kapitels.

### Gewichtung und mögliche Lücken

Der BLEU-Score steht im Skript in einem Absatz unter „Historie“ und hat sieben Fragen, mehr als jedes andere Konzept. Alle Einzelheiten der sieben Fragen stehen in diesem Absatz; die Frage ist nur, ob das Gewicht passt.

Fünf Konzepte haben keine Frage der Stufe 3: `gan-generator-diskriminator`, `stylegan-mapping`, `embedding-bias`, `representation-learning-ziel`, `python-steuersprache-gpu`.

In den Fragetexten kommen einige Themen des Skripts gar nicht vor. Ob sie fehlen sollen, kann ich nicht beurteilen (Gewissheit: genau prüfen): Cross-Attention, Google Colab, die Anwendungen der Destillation (SDXL Turbo, Gemini Flash, Chain of Thought), „Vibecoding Deep Learning“, die Geschichte vor 2015 (Hopfield, Boltzmann). Multi-Head Attention kommt nur am Rand vor (zwei Erwähnungen), nicht als eigene Frage.

### Hinweise für das Skript

- hAInrich ist in „LLMs benutzen“ ein RAG-System und in „Anwendungsbeispiele“ eine semantische Suche ohne Generierung (siehe Kurzfassung).
- Korpusgröße bei CBOW und Skip-gram sowie die Gewichtung bei Born-Again Networks (siehe „Fachlich“).
- „`nn.Dropout(0.3)` setzt 30 % auf null“ ist locker formuliert; genau ist: jeden Eintrag mit Wahrscheinlichkeit 0,3. Die Frage `dropout-batchnorm-1` folgt dem Skript.
- Die Kreuzentropie steht im DS-Skript im Abschnitt „Verbundentropie“. Der Link stimmt, die Überschrift passt nicht zum Begriff.
- Die DS-Seiten haben wenige Überschriften; Links dorthin treffen deshalb nur ganze Hauptabschnitte.

### Sonstiges

`data.de.json` ist 5,8 MB groß, mit gzip 351 kB. Solange der Server komprimiert ausliefert, ist das kein Problem; es lohnt, das einmal am ausgelieferten Stand zu prüfen.

## Anhang: Vorgehen und Grenzen

**Blind geantwortet.** Für jeden Block von 40 Fragen habe ich Fragetext und Optionen ohne Lösung und Erklärung exportiert, Antwort und Gewissheit festgelegt und erst dann gespielt. Die Inhaltsdateien, die Review-Seite und die Lösungsfelder habe ich erst nach dem jeweiligen Block gelesen. Ich bin aber keine Studentin: Dass ich alle 915 Fragen richtig hatte, heißt nur, dass die Schlüssel stimmen und die Fragen eindeutig sind. Wie schwer sie für Studierende sind und wie lange sie dauern, zeigt dieser Durchlauf nicht.

**Geklickt per Skript.** Das Browser-Panel lief im Hintergrund. Die Antwort habe ich deshalb über den Knopf mit dem gewählten Optionstext ausgelöst, die Levelwahl über die Zifferntaste. Nach jeder Frage habe ich einen Screenshot angesehen, abwechselnd bei 1200 × 800 und 375 × 812 px.

**Rollen nachgestellt.** Im Hintergrund läuft das weiche Rollen der Seite nicht zu Ende. Ich habe den Verlauf deshalb jeweils an das Ende gesetzt, das die Seite ansteuert. Die Bewegung selbst habe ich nicht gesehen. Die Zahlen dazu, wie oft die Rückmeldung abgeschnitten wird, sind aus den gemessenen Höhen von Rückmeldung, Frage und Antwortknöpfen berechnet; sie decken sich mit dem, was ich beim Spielen bei 375 px gezählt habe (23 bis 24 von 39 je Block).

**Links.** Ich habe den Skript-Link bei jeder zehnten Frage und bei jedem Zweifel im Browser geöffnet und zusätzlich für die meisten Kapitel die Überschriften der Skriptquelle mit den Linkzielen verglichen. Einzeln geöffnet habe ich damit gut hundert Links; bei den übrigen ist nur geprüft, ob der Stoff der Frage im verlinkten Abschnitt der Skriptquelle steht, und auch das nicht in jedem Kapitel lückenlos.

**Fremder Service Worker.** Im Browser-Panel ist unter `localhost:8765` ein Service Worker eines anderen Projekts registriert (`/sw.js`, Caches „laberampel-web-v1“ und „transformers-cache“). Er stammt nicht von assess und hat die Seite während des Tests mitgesteuert. Ich habe ihn nicht angefasst und mit Prüfsummen bestätigt, dass HTML, Skripte, Stil und `data.de.json` im Browser byte-gleich mit dem Bau in `dist/` waren.

**Nicht geprüft:** die Datei-Funktionen (sichern, laden), die Seiten Impressum und Datenschutz, die Startseite, eine zweite Sprache.

**Nichts verändert.** Ich habe nur in `docs/durchlauf-2026-11-11/` geschrieben, nichts an Fragen, Code oder Skripten geändert, nichts committet und nichts ausgeliefert. `notizen.md` im selben Ordner enthält meine Arbeitsnotizen je Block; alles Wesentliche daraus steht in diesem Bericht.
