# Schritt 2 «Die Regel beschreiben»: Aufgabenübersicht mit Zuweisung nach Stärke

Entwurf zur Freigabe. Noch nichts gebaut.

## Grundgerüst (bei allen Stationen gleich)
Text (Sätze einzeln) → Bild → gelbe Aufgaben-Kachel → verdeckte Kacheln. Farben, Abstände, Knöpfe wie im Standard. Verschieden: Aufgabentyp, Animation, Anzahl.

## Kleine Ziele (jede Aufgabe gehört zu genau einem)
- Z1 Zuwachs im Bild erkennen
- Z2 Zuwachs aus Zahlen rechnen (Abstand von Zahl zu Zahl)
- Z3 Startstück erkennen
- Z4 Regel in Worten sagen
- Z5 Zwei Reihen vergleichen
- Z6 Rückwärts rechnen
- Z7 Aussagen prüfen und begründen
- Z8 Mit der Regel weiterrechnen

## Stationen und Pools
Pro Station ein Pool mit mindestens 12 Aufgaben je Niveau (leicht, mittel, schwer), pro Kind gewürfelt.

**Niveau:** leicht, mittel und schwer wählt das Kind selbst. Das Niveau bleibt für die ganze Lektion fest und wird vom Computer nie geändert. Alles unten passiert innerhalb des gewählten Niveaus.

| Station | Ziele | Typen im Pool |
|---|---|---|
| c1 Die Regel erkennen | Z1, Z3 | Plättchen antippen, Zahl eintippen, Auswahl, Figur bauen |
| c2 Die Regel aus Zahlen | Z2 | Sprünge eintippen, Reihe ergänzen, Karten ziehen, Theoriefrage |
| c3 Die Regel in Worten | Z4 | Satz aus Karten bauen, Auswahl, eigene Worte |
| c4 Zwei Reihen vergleichen | Z5 | Zuwachs eintippen, Zuordnen, Auswahl, Begründen |
| c5 Rückwärts rechnen | Z6 | Zahl eintippen, Fehler finden, zwei Reihen |
| c6 Wer hat recht? | Z7 | Aussagen antippen, Begründung wählen, eigene Worte |
| c7 Weiterrechnen | Z8 | Reihe weiterführen, Figur bauen, Figur 10 vorhersagen |
| c8 Das hast du gelernt | alle | Mischung inkl. Theoriefrage und offene Frage (nie überspringbar) |

## Zuweisung pro Kind
1. **Start:** Zwei Prüfaufgaben aus dem Pool (je eine pro Ziel der Station, im gewählten Niveau).
2. **«Sicher» heisst:** richtig im ersten Versuch und ohne Hinweis.
3. **Überspringen:** Beide Prüfaufgaben sicher → Station ist geschafft, das Kind springt zur nächsten (Hinweis «Das konntest du schon»).
4. **Üben:** Fehler oder Hinweis → die nächste Aufgabe gehört sofort zum selben Ziel, im selben Niveau, mit anderen Zahlen oder in anderer Form und mit mehr Hilfe (zum Beispiel Bild oder Zwischenschritt). Mindestens 2, höchstens 6 Aufgaben pro Station. Die Station endet, sobald zwei Aufgaben nacheinander sicher gelöst sind.
5. **Nicht geschafft nach 6:** Station gilt als «noch unsicher». Das Ziel kommt in c8 und in der Lehrperson-Übersicht wieder vor.
6. **Niveau bleibt fest:** Es gibt kein Hoch- oder Runterstufen. Angepasst werden nur die Anzahl der Aufgaben, welche Ziele geübt werden und wie viel Hilfe eine Übungsaufgabe bietet.
7. **Verdeckte Kacheln:** zeigen mindestens die noch nötigen Aufgaben. Kommen Übungsaufgaben dazu, erscheinen neue Kacheln.
8. **Lehrperson:** sieht pro Kind Stand je Ziel, übersprungene Stationen mit Grund, und kann eine Station erzwingen oder freigeben.
9. **Speichern:** Der Stand je Kind und Ziel steht in der Datenbank (neue Migration), nicht im Browser. Keine Daten nach aussen.

## Prüfung (automatisch)
Test mit 30 Kindern (stark, mittel, schwach): starke überspringen, schwache üben mehr, jede Station endet nach höchstens 6 Aufgaben, keine zwei Kinder haben dieselbe Aufgabe in derselben Station, alle Lösungen werden neu nachgerechnet.
