# Erklärungen zu Grundoperationen, Level 1 (freigegeben und gebaut)

Wege: `src/api/erklaerungGrund1.ts`, Bilder: `src/components/schueler/GrundErkBild.vue`, Rahmen: `AufgabenErklaerung.vue`.

Beim Bauen angepasst:
- Mal-Gitter leicht: Die anderen drei Felder tippt das Kind selbst ein (statt sie nur anzutippen).
- Mal-Gitter schwer: Geben mehrere Rechnungen dasselbe Ergebnis, prüft Karte 2, welche am Rand nur Zahlen von 2 bis 10 braucht. Passt bei Karte 1 nur eine Zahl, fällt Karte 2 weg.
- Rechteck leicht mit 10 Punkten pro Reihe: Das Kind zählt Zehner statt 5er.
- Rechteck schwer, Art 2: Probiert wird mit einer Reihe zu wenig (nicht immer mit 2), damit der Weg kurz bleibt.

# So läuft jede Erklärung ab
- **Aus «Terme und Variablen» übernommen:** derselbe Rahmen (Punkte, «Schritt 1 von 4», Titel, gelber Auftrag, Bild, Eingabe). Der Weg nimmt die Zahlen der Aufgabe, die das Kind gerade gelöst hat, und endet bei ihrer Antwort.
- **Aus «Brüche» übernommen:** Das Kind tippt direkt im Bild und verändert es. Die Rechnung darunter wächst mit.
- **In jeder Karte tut das Kind etwas.** «Weiter» geht erst danach. Erster Fehler: Tipp mit den Zahlen der Aufgabe. Zweiter Fehler: Lösung.
- **Was der Satz nennt, leuchtet.** Alles andere tritt zurück. Das Bild bleibt am selben Platz.
- **Schluss: «Jetzt du».** Eine neue Aufgabe derselben Art und Schwierigkeit mit neuen Zahlen.

# Lernziel A: Plus und Minus bis 100 sicher rechnen

## 1. Zahlenmauer
**leicht:** unten 12, 15, 9

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Dieser Stein ist so gross wie 12 und 15 zusammen. Wie gross ist er?» | 27 | «Rechne 12 + 15. Zuerst die Zehner, dann die Einer.» |
| 2 | «Und der Stein über 15 und 9?» | 24 | «Rechne 15 + 9.» |
| 3 | «Wie gross ist der oberste Stein?» | 51 | «Es zählen nur die zwei Steine direkt darunter: 27 und 24.» |

**mittel:** unten 14, □, 11, darüber links 32

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «14 und der Stein mit dem ? sind zusammen 32. Welche Rechnung passt?» | 32 − 14 | «Der gesuchte Stein ist nur ein Teil der 32. Ist er grösser oder kleiner als 32?» |
| 2 | «Wie gross ist der Stein?» | 18 | «Rechne zuerst 32 − 10, dann noch − 4.» |
| 3 | «Wie gross ist der Stein über 18 und 11?» | 29 | «Rechne 18 + 11.» |
| 4 | «Wie gross ist der oberste Stein?» | 61 | «Es zählen nur die zwei Steine direkt darunter: 32 und 29.» |

**schwer:** oben 80, unten 17, □, 23

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Die mittleren Steine sind aufgeteilt. Wie oft steckt der Stein mit dem ? in der 80?» | 2-mal | «Zähle in der mittleren Reihe die orangen Stücke.» |
| 2 | «Nimm 17 und 23 weg. Wie viel bleibt von der 80?» | 40 | «Rechne 80 − 17, dann − 23.» |
| 3 | «Zwei gleiche Steine sind zusammen 40. Wie gross ist einer?» | 20 | «Teile die 40 in zwei gleiche Teile.» |
| 4 | «Fülle die zwei Steine in der Mitte aus.» | 37 und 43 | «Links liegen 17 und 20 darunter, rechts 20 und 23.» |

## 2. Triff das Ziel
**leicht:** 50 mit zwei Karten aus 18, 32, 27, 41

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Zusammen sollen es 50 sein. Tippe zwei Karten an, deren Einer zusammen 10 geben.» | 18 und 32 | «8 + 7 = 15. Gesucht ist 10.» (mit den angetippten Einern) |
| 2 | «Rechne nach: 18 + 32 = ?» | 50 | «Rechne 10 + 30 und 8 + 2.» |

Manchmal passen die Einer von mehreren Paaren (bei 15 von 40 Aufgaben). Dann heisst Karte 1 «Tippe **alle** Karten an, die infrage kommen», und eine Zusatzkarte prüft, welches Paar auch bei den Zehnern stimmt.

**mittel:** 90 mit drei Karten aus 25, 38, 27, 44, 16

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Die 38 gehört dazu. Wie viel fehlt noch bis 90?» | 52 | «Rechne 90 − 38: zuerst − 30, dann − 8.» |
| 2 | «Zwei Karten sollen zusammen 52 geben. Schau zuerst auf die Einer und tippe sie an.» | 25 und 27 | «44 + 16 = 60. Gesucht ist 52.» (mit den angetippten Karten) |
| 3 | «Rechne nach: 38 + 25 + 27 = ?» | 90 | «25 + 27 = 52. Zähle 38 dazu.» |

**schwer:** 47 □ 28 □ 15 □ 6 = 66

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Setze überall + ein. Wie viel gibt das?» | 96 | «47 + 28 = 75. Zähle 15 und 6 dazu.» |
| 2 | «Aus + 6 wird − 6. Um wie viel wird das Ergebnis kleiner?» | 12 | «Miss von 96 zurück bis 84. Das sind zwei Sprünge.» |
| 3 | «96 ist 30 zu viel. Jedes Minus macht das Doppelte aus. Welche Zahl braucht ein Minus?» | 15 | «6 doppelt ist 12. Gesucht ist 30.» |
| 4 | «Setze die Zeichen ein.» | 47 + 28 − 15 + 6 | «Nur die 15 bekommt ein Minus.» |

Brauchen mehrere Zahlen ein Minus, fragt Karte 3: «Welche Zahlen brauchen ein Minus?»

# Lernziel B: Einmaleins und Teilen sicher können

## 3. Rechteck aufziehen
Der Abstand nach 5 Punkten ist die Hilfe: Die 5er sind einfach, der Rest ist klein.

**leicht:** 4 Reihen mit je 7 Punkten

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «4 Reihen mit je 7 Punkten. Wie viele Punkte sind blau?» | 20 | «In jeder Reihe sind 5 blau. Rechne 4 · 5.» |
| 2 | «Wie viele Punkte sind orange?» | 8 | «In jeder Reihe sind 2 orange. Rechne 4 · 2.» |
| 3 | «Wie viele Punkte sind es zusammen?» | 28 | «Zähle die blauen und die orangen zusammen: 20 + 8.» |

Bei höchstens 5 Punkten pro Reihe kommt die Trennung nach 5 Reihen. Sind beide Zahlen höchstens 5, legt das Kind zuerst 2 Reihen und zählt dann weiter.

**mittel:** 28 Punkte in 4 Reihen

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Lege in jede der 4 Reihen 5 Punkte. Wie viele Punkte liegen dann?» | 20 | «Rechne 4 · 5.» |
| 2 | «Es sollen 28 sein. Wie viele Punkte sind noch übrig?» | 8 | «Rechne 28 − 20.» |
| 3 | «Verteile die 8 Punkte auf die 4 Reihen. Wie viele bekommt jede Reihe dazu?» | 2 | «Gib jeder Reihe zuerst 1 Punkt. Wie viele bleiben übrig?» |
| 4 | «Wie viele Punkte hat jede Reihe?» | 7 | «Zuerst waren es 5, dann kamen 2 dazu.» |

Passen keine 5 Punkte in jede Reihe, beginnt das Verteilen mit 2 Punkten.

**schwer, Art 1:** zwei Rechtecke mit 36 Punkten

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Verteile 36 Punkte auf 4 Reihen. Wie viele hat jede Reihe?» | 9 | «4 · 8 = 32. Das ist noch zu wenig.» |
| 2 | «Geht es auch mit 5 Reihen auf?» | nein | «5 · 7 = 35 und 5 · 8 = 40. Ist 36 dabei?» |
| 3 | «Verteile 36 Punkte auf 6 Reihen. Wie viele hat jede Reihe?» | 6 | «6 · 5 = 30. Das ist noch zu wenig.» |

**schwer, Art 2:** 24 Punkte, in jeder Reihe 5 mehr als Reihen

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Probiere mit 2 Reihen. Wie viele Punkte hat dann jede Reihe?» | 7 | «Es sind 5 mehr als 2.» |
| 2 | «2 · 7 = 14. Ist das zu viel oder zu wenig?» | zu wenig | «Gesucht sind 24 Punkte.» |
| 3 | «Probiere mit 3 Reihen. Wie viele Punkte hat jede Reihe?» | 8 | «Es sind 5 mehr als 3.» |
| 4 | «Wie viele Punkte hat das Rechteck?» | 24 | «Rechne 3 · 8.» |

## 4. Mal-Gitter
**leicht:** oben 4 und 6, links 3 und 7. Erklärt wird das schwierigste Feld, hier 7 · 6.

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Tippe die zwei Zahlen an, die zum leeren Feld gehören.» | 7 und 6 | «Gehe vom Feld nach links und dann nach oben.» |
| 2 | «7 Reihen mit je 6 Punkten. Wie viele Punkte haben die ersten 5 Reihen?» | 30 | «Rechne 5 · 6.» |
| 3 | «Es fehlen noch 2 Reihen mit je 6 Punkten. Wie viele sind es zusammen?» | 42 | «2 · 6 = 12. Zähle 30 dazu.» |

Danach füllen sich die anderen drei Felder: Das Kind tippt sie an und sieht Zeile und Spalte aufleuchten.

**mittel:** links 6, darin 42 und 54, darunter 56

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «6 mal die obere Zahl gibt 42. Welche Rechnung hilft?» | 42 : 6 | «Du kennst das Ergebnis schon. Gesucht ist die andere Malzahl.» |
| 2 | «Wie heisst die Zahl oben?» | 7 | «6 · 6 = 36. Das ist noch zu wenig.» |
| 3 | «Und die Zahl oben rechts? 6 · ? = 54» | 9 | «6 · 8 = 48. Das ist noch zu wenig.» |
| 4 | «Welche Zahl steht links unten? ? · 7 = 56» | 8 | «7 · 7 = 49. Das ist noch zu wenig.» |
| 5 | «Wie heisst das letzte Feld?» | 72 | «Schau nach links und nach oben: 8 und 9.» |

**schwer:** 42 und 48, darunter 63 und 72. Der Rand fehlt.

| Karte | Auftrag | Antwort | Tipp nach dem ersten Fehler |
|---|---|---|---|
| 1 | «Links steht eine Zahl von 2 bis 10. Durch welche kann man 42 und auch 48 teilen? Tippe alle an.» | 2, 3 und 6 | «Eine Zahl passt nur zur 42 oder fehlt noch. Prüfe jede mit 42 und mit 48.» |
| 2 | «Oben passen zu 42 und 63 nur 3 und 7. Welche zwei Zahlen geben zusammen 42?» | 6 · 7 | «Eine Zahl kommt von links, eine von oben. Probiere jedes Paar.» |
| 3 | «Welche Zahl steht oben rechts? 6 · ? = 48» | 8 | «6 · 7 = 42. Das ist noch zu wenig.» |
| 4 | «Welche Zahl steht links unten? ? · 7 = 63» | 9 | «8 · 7 = 56. Das ist noch zu wenig.» |

# Was sich bewegt
- **Zahlenmauer:** Die zwei unteren Steine gleiten nach oben und werden zum neuen Stein. Bei Minus löst sich das bekannte Stück heraus.
- **Triff das Ziel:** Die gewählten Karten rücken zusammen, zuerst die Einer, dann die Zehner. Bei schwer hüpft ein Punkt auf dem Zahlenstrahl.
- **Rechteck:** Die Punkte fallen Reihe für Reihe herein, der Rest verteilt sich einzeln.
- **Mal-Gitter:** Zeile und Spalte leuchten bis zu ihrem Kreuzungspunkt auf.
