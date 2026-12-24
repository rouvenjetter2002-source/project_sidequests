# Verben und Zeitformen, Level 7: Zeitformen richtig brauchen (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/9fGQa41Lpj422YcTLMNDq3

| Aufgabentyp | Vorlage |
|---|---|
| **Welche Zeit ist gemeint?** (auswählen) | `verben7-gemeint` |
| **Was passt?** (leicht auswählen, sonst eintippen) | `verben7-passt` |
| **Zeitsprung finden** (antippen, schwer: zwei Verben verbessern) | `verben7-sprung` |
| **Fehler verbessern** (eintippen) | `verben7-fehler` |

## Festlegungen
- Keine Verben mit zwei richtigen Formen und keine direkte Rede.
- Kein Satz kommt schon in Level 1 bis 6 vor.
- Bei Feldern, in denen schon Wörter stehen, geht der Tipp zuerst auf die Änderung des Kindes ein (`einzeln` in `spracheSpiel.ts`).

## Änderungen gegenüber der Beschreibung
- «Zeitsprung finden»: Mittel und schwer erzählen dieselben 24 Geschichten, aber in der anderen Zeitform und mit anderen Zeitsprüngen.
- Ist einer von zwei Fehlern verbessert, heisst der Tipp «Bis hier stimmt es. Ein Fehler fehlt noch.»

## Wo es steht
Sätze und Aufgaben: `src/api/verben7.ts`. Zeitstrahl: `SatzErkBild.vue`. Test mit eigener Formenliste: `src/api/verben7.test.ts`.
