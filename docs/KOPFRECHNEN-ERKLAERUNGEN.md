# Erklärungen zum Kopfrechnen, Level 1 bis 4

Immer mit den Zahlen der gelösten Aufgabe. In jeder Karte tippt das Kind etwas ein (1. Fehler = Tipp, 2. = Lösung). Am Schluss: neue Zahlen, gleiche Form.
Code: `src/api/erklaerungKopf.ts`, Bilder: `src/components/schueler/KopfErkBild.vue` (Plus und Minus: Zahlenstrahl aus `GrundErkBild2.vue`), Test: `src/api/erklaerungKopf.test.ts`.

| Level | Aufgabe | Bild | Weg |
|---|---|---|---|
| 1 | 47 + 38 = ? | Zahlenstrahl | 47 + 30 = 77, dann 77 + 8 = 85 |
| 1 | 83 − 47 = ? | Zahlenstrahl | 83 − 40 = 43, dann 43 − 7 = 36 |
| 1 | 47 + ? = 85 | Zahlenstrahl | bis 50 sind es 3, bis 85 noch 35, zusammen 38 |
| 2, 3 | mal 2, mal 10 | Punktefeld | eine Karte: verdoppeln, in Zehnern zählen |
| 2, 3 | mal 5 | Punktefeld | 10 Reihen, dann die Hälfte |
| 2, 3 | mal 9 | Punktefeld | 10 Reihen, dann eine Reihe weg |
| 2 | mal 3, mal 4 | Punktefeld | 2 Reihen, dann noch eine oder nochmals gleich viele |
| 3 | 6, 7, 8 | Punktefeld | 5 Reihen, dann die anderen Reihen, dann zusammen |
| 2, 3 | 7 ⋅ ? = 56 und ? ⋅ 7 = 56 | Punktefeld | Reihen mit 7 Punkten legen, bis es 56 sind |
| 4 | 56 : 8 = ? | Schachteln | 5 Schachteln sind 40, 16 bleiben, das sind noch 2 Schachteln |
| 4 | 56 : ? = 7 | Schachteln | 7 Schachteln, zuerst je 5 Stifte, dann den Rest verteilen |
| 4 | ? : 8 = 7 | Punktefeld | umgekehrt mit Mal rechnen |

Bei zwei Zahlen gibt die einfachere die Reihen (Reihenfolge wie bei den Hinweisen: 10, 2, 5, 9, 3, 4, 6, 7, 8).
Level 5 bis 7 folgen.
