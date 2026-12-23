# Wortarten, Level 1: Nomen, Verben und Adjektive erkennen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Alle einzelnen Wörter stehen in GROSSBUCHSTABEN. In einer Serie kommt keine Aufgabe zweimal vor.

**Nicht in den Vorrat kommen Wörter, die zwei Wortarten sein können:** ESSEN, LEBEN, LAUT, WEISS, REICH, ERNST, RECHT.
Grundformen, die häufig auch als Nomen vorkommen, erscheinen nur in einer eindeutigen Form (SCHREIBT statt SCHREIBEN).

## Lernziel A: Die drei Wortarten unterscheiden

### 1. Wörter sortieren
Frage: «Welches Wort gehört in welchen Korb? Sortiere die Karten.» Körbe: Nomen, Verb, Adjektiv.
- leicht: 5 Karten, Dinge und Tätigkeiten: HUND, HOLT, SCHNELL, TISCH, KLEIN
- mittel: 6 Karten, auch Unsichtbares: IDEE, DENKT, MUTIG, GLÜCK, GEDULDIG, HOFFT
- schwer: 6 Karten aus zwei Wortfamilien: FREUDE, FREUT, FREUDIG, ANGST, ÄNGSTIGT, ÄNGSTLICH

Nach dem ersten Fehler: «2 Karten liegen falsch. Mache bei jeder die Probe.»
Hinweise: 1. Nennt das Wort etwas, sagt es, was geschieht, oder beschreibt es etwas? 2. Nomen: «viele …» oder «der, die, das». Verb: «ich …, gestern ich …». Adjektiv: Du kannst es steigern. 3. Beginne mit den Wörtern, vor die «der», «die» oder «das» passt.

### 2. Das Kuckucksei
Frage: «Drei Wörter haben die gleiche Wortart. Welches Wort gehört nicht dazu?»
- leicht: BAUM, HAUS, SINGT, AUTO (SINGT)
- mittel: HUNGER, MÜDE, DURST, ANGST (MÜDE)
- schwer: MUT, WUT, WARM, TRAUM; zuerst antippen, dann die Wortart wählen (WARM, Adjektiv)

Nach dem ersten Fehler: «WUT hat die gleiche Wortart wie zwei andere Wörter. Prüfe weiter.»
Hinweise: 1. Achte nicht auf die Bedeutung, sondern auf die Wortart. 2. Mache bei allen vier Wörtern dieselbe Probe. 3. Setze «die», «der» oder «das» vor jedes Wort. Wo geht es nicht?
(Der dritte Hinweis passt sich an, wenn die drei gleichen Wörter Verben oder Adjektive sind.)

## Lernziel B: Mit Proben prüfen

### 3. Die Probe machen
- leicht: «Welches Wort passt in die Lücke? Ziehe es hinein.» viele □: KATZEN, TIEF, HOLT (KATZEN)
- mittel: «Welche Probe zeigt, dass MUTIG ein Adjektiv ist?» mutig, mutiger, am mutigsten / viele Mutig / ich mutige, ich mutigte
- schwer: «Welche Probe passt zu GLAUBTE, und welche Wortart ist es?» (heute glaube ich, gestern glaubte ich; Verb)

Nach dem ersten Fehler: «Lies es laut: ‹viele tief›. Klingt das richtig?»
Hinweise: 1. Lies jede Möglichkeit laut. Was klingt richtig? 2. Nomen kann man zählen oder mit Artikel brauchen, Verben in eine andere Zeit setzen, Adjektive steigern. 3. Prüfe zuerst eine Möglichkeit und streiche sie, wenn sie falsch klingt.

### 4. Form eintippen
- leicht: regelmässig steigern oder Mehrzahl: klein, kleiner, am □ (kleinsten)
- mittel: mit Umlaut oder unregelmässig: gut, □, am besten (besser); ein Baum, viele □ (Bäume)
- schwer: Vergangenheit unregelmässiger Verben: heute helfe ich, gestern □ ich (half)

Alle richtigen Formen zählen. Gross- und Kleinschreibung wird hier nicht bewertet.
Nach dem ersten Fehler, je nach Eingabe: «‹helfte› sagt man nicht. Bei diesem Verb ändert sich der Vokal.»
Hinweise: 1. Sprich die Reihe laut. Was kommt in die Lücke? 2. Regel zur Form, zum Beispiel: Die höchste Stufe endet auf -sten. 3. Eine ähnliche Reihe als Muster: heute werfe ich, gestern warf ich.

## Mitmach-Erklärung (für jeden Typ mit den Wörtern der gelösten Aufgabe)
Beispiel zu HUNGER, MÜDE, DURST, ANGST:
1. **Die Probe:** «Passt ‹der› vor HUNGER?» ja / nein. Die Wortkarte gleitet in den Testsatz und leuchtet braun.
2. **Dieselbe Probe:** «Bei welchem Wort geht es nicht mit ‹der›, ‹die› oder ‹das›?» Das Kind zieht die Karten durch den Testsatz.
3. **Die zweite Probe:** müde, müder, am □. Das Kind tippt ein. Die Karte leuchtet gelb.
4. **Deine Aufgabe** nochmals lösen, danach **eine neue Aufgabe** derselben Art.

Beim ersten Fehler kommt ein Tipp mit dem Wort, beim zweiten die Lösung. Die Zeichnung springt nicht.

## Wo es steht
- Wörter und Aufgaben: `src/api/wortarten.ts`. Regeln: `src/api/spracheSpiel.ts` (für alle Sprachfächer brauchbar). Zeichnung: `SpracheSpiel.vue`, `WortprobeBild.vue`. Test: `src/api/wortarten.test.ts`.
- Solange ein Level noch keine Aufgaben hat, steht dort «Level 2 kommt bald», und es gibt keinen Stern dafür.
