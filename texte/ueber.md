---
beschreibung: Wie assess arbeitet: Multiple-Choice-Fragen im Chat entlang eines Wissensgraphen aus dem Vorlesungsskript, mit Erklärung und Link ins Skript.
---

# Über das Assessment-Center

Das Assessment-Center (assess) prüft im Chat, wie gut du den Stoff eines Vorlesungsskripts beherrschst, zuerst für „Einführung in Deep Learning“. Du beantwortest Multiple-Choice-Fragen mit zwei bis vier Antworten, siehst nach jeder sofort, ob sie stimmt und warum, und kommst mit einem Klick an die passende Stelle im Skript. Am Ende steht eine Auswertung: was sitzt, was noch wackelt und was du als Nächstes nachlesen solltest.

__AUSPROBIEREN__

## Adaptiv, entlang eines Wissensgraphen

Hinter den Fragen steht ein Graph aus dem Skript: __KONZEPTE__ Konzepte, und zu jedem, welche anderen es voraussetzt. Wer eine Frage richtig beantwortet, bekommt bald schwerere, auch zu Konzepten, die darauf aufbauen. Wer danebenliegt, bekommt eine leichte Rückfrage zu den Grundlagen darunter, um herauszufinden, wo die Lücke wirklich liegt. So braucht eine Runde selten mehr als 30 Fragen, um ein ganzes Semester grob zu vermessen.

Du wählst dabei, welchen Stand du prüfen willst: die mathematischen Grundlagen, die Vorkenntnisse, die erste Hälfte der Vorlesung oder den ganzen Stoff. Vom Ende eines Kapitels im Skript führt außerdem ein Link direkt zu einer Runde nur über dieses Kapitel. Die [Karte der Inhalte](../eidl/karte/) zeigt als Inselwelt, was du schon kannst.

## Wer dahintersteht

Hinter assess steht [Konrad Völkel](https://www.konradvoelkel.com/), der Autor der Vorlesungsskripte, auf denen die Fragen beruhen. Das Assessment-Center ist sein privates Angebot und gehört nicht zur Heinrich-Heine-Universität.

## Woher die Fragen kommen

Die Fragen hat ein Sprachmodell (Claude von Anthropic) aus dem Skript erzeugt, nicht aus dem Kopf; die zu den mathematischen Grundlagen aus der deutschen Wikipedia, deren Artikel und Abschnitte die Erklärungen verlinken. Jede Frage durchläuft automatische Prüfungen (Format, Formeln, Links ins Skript, Graph) und eine zweite, unabhängige Durchsicht durch ein Sprachmodell gegen das Skript. Einen großen Teil der Fragen haben außerdem Menschen von Hand gelesen. Ändert sich das Skript, werden die betroffenen Fragen nachgezogen.

Fehler können trotzdem stehen bleiben. Neben jeder Frage und jeder Rückmeldung steht deshalb ein kleines „?“: Ein Klick bereitet eine E-Mail an uns vor, in der die Frage schon genannt ist.

## Deine Antworten bleiben bei dir

Die ganze Auswahl läuft in deinem Browser. Es gibt kein Konto, keine Cookies und keine Statistik über deine Antworten; nichts davon geht an einen Server. Wer möchte, kann den Fortschritt auf dem eigenen Gerät merken oder als Datei sichern, und nur dann wird überhaupt etwas gespeichert. Die Einzelheiten stehen in der [Datenschutzerklärung](../datenschutz/).

## Freie Software

Der Programmcode steht unter der GNU Affero General Public License 3.0, die Fragen und Texte unter CC BY-SA 4.0. Den [Quellcode gibt es auf GitHub](https://github.com/konradvoelkel/assess); dort steht auch, wie ein Kurs aufgebaut ist und wie du einen eigenen anlegst. Fehler und Ideen kannst du dort als Issue melden.

## Esel und Brücke

Das Logo ist ein Esel auf einer Eselsbrücke. Merkhilfen sind ausdrücklich erlaubt, und wer an einer Stelle nicht weiterkommt, bekommt die Grundlage darunter gezeigt.

## Ein Prototyp

Das Assessment-Center ist ein Prototyp, ein Geschwister von [hAInrich2](https://hai.konradvoelkel.com/eidl/), dem Frage-Antwort-Forum zum selben Skript. Ob und wie die Idee weiterverfolgt wird, ist offen, und die Seite kann sich ändern oder wieder verschwinden. Die Nutzung ist freiwillig und hat keinen Einfluss auf Prüfungen.

Diese Seite ist Version __VERSION__. Stand: __STAND__.
