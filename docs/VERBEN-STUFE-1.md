# Verben und Zeitformen, Level 1: Personalform, Infinitiv und Präsens (gebaut)

Umfang: 4 Aufgabentypen, je leicht, mittel und schwer, je 24 verschiedene Aufgaben (zusammen 288).
Freigegebene Beschreibung mit allen Beispielen und Rückmeldungen: https://claude.ai/artifact/JKhoRjSkX29NnQmWHkFhjw

| Aufgabentyp | leicht | mittel | schwer |
|---|---|---|---|
| **Personalform oder Infinitiv?** | 3 kurze Sätze, Verb umrandet | 1 Satz, beide Verben umrandet | Verben selbst suchen, beide enden auf -n (Die Kinder gehen heute im See baden.) |
| **Wer passt zum Verb?** | □ lachst laut. | Vokal hilft mit: □ lest ein Buch. | 6 Karten: passt, passt nicht |
| **Form im Präsens eintippen** | regelmässig (spielst) | mit Vokalwechsel (liest) | zwei Teile (hält … an) |
| **Welche Form stimmt?** | fahrst, fährst, fahrt, fährt | schwierige Schreibung (lädt, tanzt) | falsche Form im Feld verbessern (esst) |

## Festlegungen
- Nicht im Vorrat: «sie» ohne Zusammenhang, die Höflichkeitsform, Verben mit zwei Formen im Präsens (er bäckt, er backt).
- Bei «singt» passen «er», «ihr» und «mein Bruder»: Alle Karten mit der gleichen Form zählen.
- Beim Eintippen richtet sich der Tipp nach der Eingabe: andere Person, Infinitiv, Vergangenheit, Vokal, Endung.

## Änderungen gegenüber der Beschreibung
- Das Beispiel im dritten Hinweis von «Personalform oder Infinitiv?» heisst «segeln» statt «tanzen», weil «tanzen» in den Sätzen vorkommt.

## Wo es steht
Sätze und Aufgaben: `src/api/verben.ts`. Farben 10 und 11 und die Tipps pro Form (`verb` bei `sFall`): `src/api/spracheSpiel.ts`. Test mit eigener Formenliste: `src/api/verben.test.ts`.
