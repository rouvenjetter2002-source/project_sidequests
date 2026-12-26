# Regeln für alle KIs in diesem Repo

Sidequests ist eine Übungsplattform mit Spielelementen für Schulklassen (Primar, Sek, Kanti).
Die Auftraggeberin ist eine Lehrperson und **kein Programmierer**. Diese Regeln gelten immer und sind nicht verhandelbar.

## Sprache und Ton
- Mit der Lehrperson auf **Deutsch** schreiben (Schweizer Rechtschreibung, «ss» statt «ß»). Einfache Worte, keine unerklärten Fachwörter.
- Alle Texte in der Oberfläche sind Deutsch (de-CH), kurz und klar. `<html lang="de-CH">`.
- **Frage und Antworten müssen sprachlich zusammenpassen** (zum Beispiel «Wie viel ist gefärbt?» → «mehr als die Hälfte», nicht «grösser als die Hälfte»). Grammatik prüfen (Einzahl/Mehrzahl, Fälle). Immer Formulierungen, die Kinder sofort verstehen.
- **Terme mit Buchstaben** werden ohne Malzeichen geschrieben: immer «2n», «3x+1» und «2(n+1)», nie «2·n», «2*n» oder «2*(n+1)». Das gilt für Fragen, Antworten, Erklärungen und Rückmeldungen.
- **Dezimalzahlen** werden in der Oberfläche immer mit **Punkt** gezeigt (0.75). Gibt ein Kind eine Dezimalzahl ein, zählen **Punkt und Komma** beide als richtig (0.75 und 0,75). **Nie die kleinen Bruchzeichen** (½, ¼, ¾): immer 0.5 oder einen richtigen Bruch mit Bruchstrich.
- **Grosse Zahlen** (Coins, Sterne, Punkte, Preise) werden ab 1000 immer mit Apostroph gezeigt: 9'030, nie 9030. Dafür gibt es überall `tausender()` aus `src/api/zahlAnzeige.ts`, nie `toLocaleString`.
- Bei jedem Schritt, den die Lehrperson selbst tun muss: genaue Klickanleitung und kopierbare Texte.

## Arbeitsweise
- **Zuerst ein kurzer Plan** (höchstens 15 Zeilen), dann «Soll ich loslegen?». Danach in kleinen Schritten. Hat die Lehrperson ein Lernziel freigegeben, wird nicht nach jeder Vorlage neu gefragt.
- Eine Änderung pro Schritt, dann kurz prüfen. Kleine, beschriebene Commits auf Deutsch.
- Am Ende ein **kurzer Bericht**: was neu ist, was die Lehrperson prüfen soll (höchstens 5 Punkte, dazu der Link zur **Prüfseite** `/lehrperson/testen/pruefen?vorlage=…`) und die **Liste offener Punkte**. Keine langen Wiederholungen.
- **Jede Person bekommt andere Aufgaben**, damit man nicht abschreiben kann: Zahlen, Formen und Figurnummern werden pro Kind und Durchgang gewürfelt, und die Reihenfolge der Antworten wird gemischt (Check-In und Grundlagen).
- Das Kontingent der Lehrperson schonen: nie ganze grosse Dateien lesen, gezielt suchen.

- **Jede Aufgabe gehört zu einem Lernziel.** Jede neue Vorlage wird in `src/api/lernziele.ts` einem Lernziel zugeordnet (auch ab Level 4). Eine Runde prüft jedes Lernziel der Stufe; ein Stern bedeutet: alle Lernziele erreicht (alle Fragen richtig, nur wenige Hinweise).
- **Neue Aufgaben-Vorlagen: eine Freigabe pro Lernziel.** Zuerst alle Vorlagen eines Lernziels **auf einer Seite** beschreiben (pro Vorlage: Fragetext mit Beispiel, Antworten und warum sie falsch sind, Feedback, Hinweise, Zahlenbereich, Anzahl Aufgaben, Schwierigkeit) und dazu die Erklärung des Lernziels (Karten und Mitmach-Aktion). Nach dem **einen OK** der Lehrperson alle Vorlagen und die Erklärung bauen, hochladen und die Prüfseite zeigen. Erst die Mitmach-Erklärung wird, wie unter «Erklärungen» beschrieben, vor dem Animieren besprochen. Die Lehrperson kann jederzeit eine einzelne Vorlage separat freigeben lassen.
- **Qualität vor der Abgabe (immer, selbst prüfen, bevor die Lehrperson etwas sieht):**
  - **Sachlich genau.** Jede Antwort muss fachlich stimmen, auch wenn sie nah an der Aufgabe liegt. Beispiel: Bei 3n+7 ist die 3 nicht «der Preis für eine Pizza» (das wäre 10), sondern «der Preis, der mit jeder Pizza dazukommt».
  - **Jede Frage ist für sich allein verständlich (auch in Lernkontrollen und Check-Ins).** Spricht eine Frage von «Figur 9», von «Reihe A» oder von «dem Quadrat», dann steht das passende Bild dabei, und der Text sagt in einem Satz, was die Figuren sind («Die Figuren sind Quadrate aus Plättchen.»). Nie eine Frage ohne Zusammenhang stellen. Vor der Abgabe jede Frage allein auf einem Blatt lesen: Weiss ein Kind, was gemeint ist?
  - **Rechtschreibung und Grammatik.** Gross-/Kleinschreibung der Hauptwörter, Artikel (der Einzeleintritt, das Abo), Genus (er/es), Fälle (bei 9 Besuchen). Jede Frage laut lesen, als stünde sie auf dem Blatt eines Kindes.
  - **Automatische Tests müssen grün sein:** `src/api/qualitaet.test.ts` (Sprachregeln und Aufbau für alle Aufgaben) und für Rechenaufgaben ein Test, der die Lösungen aus den Zahlen neu nachrechnet (Vorbild: `src/api/situationen.test.ts`). Neue Vorlagen kommen auch in `src/api/hinweise.test.ts` (Liste `pools`).
  - **Die Prüfseite** («Aufgaben prüfen», `/lehrperson/testen/pruefen`) zeigt pro Aufgabentyp eine Stichprobe (3 leicht, 3 mittel, 3 schwer) in der echten Kinderansicht, daneben Lösung, Rückmeldungen und Hinweise. «Andere Aufgaben» würfelt neue. Notizen der Lehrperson («Stimmt nicht») kommen als kopierter Text mit Kennung. Nach dem Bauen kurz selbst durchsehen.
- **Abmachung für jede neue Aufgaben-Gruppe (immer, ohne dass die Lehrperson es verlangen muss):**
  1. **Jede Vorlage hat alle drei Schwierigkeiten** (leicht, mittel, schwer). Nie nur leichte Aufgaben.
  2. **Genug verschiedene Aufgaben:** pro Vorlage und Schwierigkeit mindestens 12, pro Kind gewürfelt. Für «Grundoperationen» umfasst jedes fertige Level 400 bis 600 verschiedene Aufgaben über alle Vorlagen und Schwierigkeiten hinweg.
  3. **Nicht nur Auswahl:** zu jedem Lernziel gibt es auch Eingabe-Aufgaben (Zahl oder Term eintippen), je schwerer, desto mehr.
  4. **Bilder nur, wo sie helfen:** leicht darf ein Bild haben, mittel und schwer keines (ausser das Bild ist der Kern der Aufgabe). Ein Bild darf nie verwirren oder die Antwort verraten.
  5. **Erklärungen sind zum Mitmachen:** in jeder Karte tippt das Kind selbst etwas ein, nicht nur «Weiter». Zwei Versuche (1. Fehler = Tipp mit den Zahlen der Aufgabe, 2. = Lösung), animiert, die Zeichnung springt nicht.
  6. **Der Sinn kommt zuerst:** Vor dem Bauen klären, was das Kind wirklich lernt und ob eine Lehrperson es so erklären würde. Ist der Sinn unklar, nicht bauen, sondern etwas anderes vorschlagen.
  7. **Selbst prüfen vor der Abgabe:** Fragen als Kind lesen (Sachlichkeit, Rechtschreibung, Frage und Antworten passen zusammen), Tests grün, Lösungen neu nachrechnen, Erklärung am Computer und Handy durchklicken, Prüfseite durchsehen (auch schwere Aufgaben).
  8. **Die Lehrperson soll keine Mängel melden müssen,** die selbst hätten auffallen können (zu wenig Aufgaben, fehlende Schwierigkeiten, nur Klicken).
- **Ablauf für jedes Thema, in jedem Fach (Mathe, Deutsch, Englisch usw.):**
  1. **Lernziele** festlegen und von der Lehrperson freigeben lassen.
  2. **Lektion** mit Schritten und Lernkontrolle gemeinsam erstellen.
  3. **Übungsaufgaben** für Sidequests und Vertiefen (ein gemeinsamer Pool, jede Aufgabe gehört zu einem Lernziel).
  4. **Erklärungen** passend zu den Übungsaufgaben, aus den Lektionen abgeleitet, zum Mitmachen und mit den Zahlen (bzw. Wörtern) der gelösten Aufgabe. Erst bauen, wenn die Aufgaben stehen.
  5. **Zusammenfassung mit Plakaten** für die Lektion, als Letztes.
  Bis ein Thema bei Schritt 4 angekommen ist, bleibt die alte Erklärung ausgeschaltet (`src/api/erklaerungenAus.ts`); fertige Themen werden dort wieder eingetragen.
- **Lernplakate (Zusammenfassung) – Standard:** `src/components/schueler/Lernplakat.vue`, eine Seite, kein Blättern. Aufbau immer gleich: Titel mit Merksatz, «So geht es» (Bild und nummerierte Schritte mit der Rechnung rechts), «Häufige Fehler» (je ✗ falsch, ✓ richtig). **Kein Selbsttest** (das Üben sind die Aufgaben). Bilder wie in den Erklärungen (Hölzchen, Schachteln). **In den Lektionen ist die Theorie das Plakat** (Feld `plakat` in `src/api/lernenTheorie.ts`, mit den Zahlen des Kindes), dort nie ein zweites, anderes Plakat schreiben. Für Vertiefen bekommt ein neues Lernziel einen Eintrag in `INHALT` dieser Datei und in `hatPlakat` (`ZusammenfassungBlatt.vue`). Das Plakat steht auf der Übersicht («Zusammenfassungen»), in jeder Station, in der Lernkontrolle und bei Vertiefen (Knopf «Zusammenfassung ansehen»), immer **neben** der Aufgabe, damit das Kind beides gleichzeitig lesen kann. **Bei Sidequests gibt es vorerst keine Zusammenfassung.** Auf der Übersicht druckt «Dossier drucken» (`LektionDossier.vue`) alle Plakate einer Lektion zusammen, mit Titelblatt und Platz zum Schreiben, auf Wunsch mit einer Übungsseite pro Schritt (2 leicht, 2 mittel, 2 schwer aus dem Vorrat von Vertiefen, `src/api/dossier.ts`) und einer Lösungsseite; neue Lektionen sind automatisch dabei.
- **Einstieg am Beamer** (`src/pages/BeamerPage.vue`, Auswahl in den Klassenwerkzeugen): zeigt die Theorie eines Schritts gross für die ganze Klasse, dunkel oder hell. Fertige Lektionen mit Theorie sind automatisch dabei. Neue Theorie-Bilder auch dort anschauen, in beiden Farben.
- **Drucken:** Der Ausdruck ist **farbig** (Farbe nur für Linien, Nummern, Zeichen und die Bilder) auf **weissem Grund** (spart Tinte) und muss trotzdem **in Schwarzweiss lesbar** bleiben, weil viele Kinder so drucken: Richtig/Falsch immer auch durch ✗ und ✓ und Fett, alle Farben dunkel genug. Vor der Abgabe als PDF in Farbe **und** in Graustufen anschauen.
- **Kein Aufklappmenü mit Schiebebalken:** Auswahlfelder (`<select>`) mit langen Antworten gibt es für Kinder nie. Lange Antworten stehen ausgeschrieben untereinander als Knöpfe (siehe `LernBaustein.vue`); nichts darf horizontal geschoben werden müssen.
- **Mehrteilige Aufgaben:** Figuren früherer Teile bleiben bei den nächsten Fragen sichtbar («Zum Anschauen» in `TeileAufgabe.vue`); das Kind muss immer nochmal hinschauen können.
- **Ein Aussehen für alle Aufgaben (jedes Thema):** Bei Auswahl-Fragen ist der **ganze Antwort-Knopf farbig** (A türkis, B orange, C violett, D rosa, E gelb, F grau; im Stil der ganzen Seite: flache Farbe mit schrägem Licht (`--stein-winkel`) und dicker Kante unten, wie «Prüfen» und die Themenkarten, kein weicher Verlauf, kein Leuchten), das Buchstaben-Feld ist weiss, die Schrift immer weiss (auch bei E); nie dunkle Knöpfe mit goldenem Rand. In den Erklärungen gleich, ohne Buchstabe. Auch in Spiel-Aufgaben, wo das Kind **eine Antwort aus mehreren** wählt (Zeile mit dem Fehler, «kleiner/grösser», «immer/manchmal/nie»): Klassen `wahlgruppe` und `wahlknopf` aus `src/styles/auswahl.css`. Karten zum Ziehen, Legen, Sortieren oder Mehrfach-Ankreuzen bleiben dunkel. Bilder stehen auf dunklem Grund, nie in einem weissen Kasten (`dunklesBild()` in `src/api/dunkelBild.ts` macht das für alle gezeichneten Bilder). Eingabefelder stehen in der Mitte. **Auswahl-Fragen sind in jedem Fach gewöhnliche Aufgaben mit `antworten`** (die Aufgabenseite zeichnet sie), nie ein eigener Nachbau der Knöpfe.
- **Knöpfe:** Jeder Knopf zeigt die Hand, wird beim Darüberfahren heller und drückt sich beim Klicken leicht ein (globale Regel in `src/styles/base.css`; keine eigenen Ausnahmen bauen).
- **Lehrer-Hub, Auswahl und Filter:** Auswahlmenüs immer mit `AppAuswahl` oder `AppSelect`, nie mit dem `<select>` des Browsers (fremde Schrift). Eine Wahl aus wenigen Möglichkeiten zeigt `AppPillGroup`. Türkis gefüllt sind nur Knöpfe, die etwas tun, nie ein gewählter Filter.
- **Prüfseite:** Sie zeigt die Mitmach-Erklärungen und den Knopf «Erklärung ansehen» nur dort, wo auch ein Kind eine Erklärung sieht.
- **Andere Fächer (Deutsch, Englisch usw.):** Der Ablauf gilt gleich. Bevor das erste Thema eines neuen Fachs gebaut wird: mit der Lehrperson klären, wie dort «Mitmachen» (zum Beispiel Wort eintippen, Satzstück wählen) und Plakate aussehen, und welche Bausteine fehlen.
- **Vertiefen = Sidequests-Aufgaben.** Die Aufgaben bei «Vertiefen» (in «Lernen») sind immer genau dieselben wie bei Sidequests: gleiche Aufgabenseite, gleicher Pool, gleiche Hinweise und Erklärungen. Was bei den Sidequests-Aufgaben eines Themas neu dazukommt (zum Beispiel eine Erklärung), gilt automatisch auch bei Vertiefen. Nur Coins, Sterne, Preise und das Sidequests-Menü fehlen dort, dafür gibt es dort die Zusammenfassung. Nie eine zweite, eigene Aufgabenseite für Vertiefen bauen.
- **Erklärungen erklären die Aufgabe, die das Kind gerade gemacht hat** (mit denselben Zahlen und demselben Bild). Der Weg endet bei der Frage der Aufgabe und ihrer Antwort; nichts, was nicht gefragt war. Danach kommt eine neue Aufgabe derselben Art mit neuen Zahlen.
- **Jede Lektion zeigt, wie lange sie ungefähr dauert (immer, auch jede neue):** auf der Kachel, bei der Niveau-Wahl, bei jedem Schritt und bei der Lernkontrolle, immer als Spanne («15–25 Min.»), nie als einzelne Zahl. Angefangenes zeigt «noch …», Geschafftes keine Zeit. Die Minuten stehen in `src/api/lernDauer.ts`; fehlt eine Lektion oder ein Schritt, wird `lernDauer.test.ts` rot und nennt die fertige Zeile zum Einfügen.
- **Abnahme jeder Lektion:** `docs/ABNAHME-LEKTION.md` Punkt für Punkt durchgehen, bevor eine Lektion als fertig gemeldet wird. Der Inhalt ist eigen, Aussehen und Funktionen sind wie bei Lektion 1 und 2.
- **Wer von einer Folge liest, sieht sie:** Aufgaben zu Figuren und Folgen zeigen das Feld «So sieht die Folge aus», auch bei mittel und schwer (dort ist das Bild der Kern der Aufgabe).
- **Punktefelder:** immer 10 mal 10 mit einem kleinen Abstand nach 5 (Reihen und Spalten), Rechtecke beginnen oben links. Kinder sollen Strukturen erkennen («5 und 2»), nicht einzeln zählen.
- **Hochzahlen:** kein Knopf «n²», sondern der Hinweis «Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².»
- **Neues Thema:** Vorgehen, Stolpersteine und Vorbilder stehen in `docs/REZEPT-NEUES-THEMA.md`.

## Leicht-Lektionen (Niveau «leicht», für C-Schüler)
Diese Regeln gelten für jede Leicht-Lektion, bei jedem Thema:
- **Kurze, einfache Sätze, aber verständlich.** C-Schüler können nicht gut lesen, brauchen aber eine echte Erklärung: nicht zu wenig Text. Etwa 8 bis 10 Wörter pro Satz, so viele Sätze, wie zum Verstehen nötig sind (Erklärung meist 3 bis 4 Sätze). Immer sagen **warum** (nicht nur «Rechne 10 + 9»), mit Bild, Farbe oder einem Alltagsvergleich (zum Beispiel Schachteln mit Stiften). Rechnungen immer direkt mit Zeichen schreiben («3 ⋅ 4 + 1»), nie in Worten («3 mal 4 plus 1»). Fehlerrückmeldung: zeigen, **welches Stück** falsch ist.
- **Sprechen wie eine Lehrperson im Unterricht:** sachlich, direkt und natürlich («Hier siehst du drei Figuren.», «Zähle die neuen Hölzchen.», «Das sind 3 mal 4 Hölzchen.»). Keine Floskeln wie «Schau mal», «Na», «Also», kein Kindergarten-Ton. Erst fragen oder einen Auftrag geben, dann die Antwort zeigen. Überschriften sind Fragen oder Themen, verraten die Antwort aber nicht. Jeder Satz ist ein «Weiter»-Häppchen, und das Bild zeigt genau das, was der Satz sagt (Figuren erscheinen mit dem Satz, Gemeintes leuchtet). **Wenn eine Frage kommt, gibt es eine Eingabe** (Zahl eintippen, «Prüfen»): richtig → kurzes Lob und das Bild zeigt die Antwort; erster Fehler → Tipp und nochmal; zweiter Fehler → die Lösung wird gezeigt. «Weiter» geht erst danach. Was ein Satz nennt, leuchtet allein im Bild, alles andere tritt zurück. Der Satz muss zum Bild passen (zum Beispiel gehört das graue Hölzchen nicht zur Gruppe).
- **Eine Frage verrät ihre Antwort nicht:** weder im Fragetext («Rechne 10 + 3») noch im Bild (Zahl über der gesuchten Figur). Das Bild zeigt nur, was man zum Überlegen braucht; die Antwort erscheint erst nach der Eingabe. Rechenhilfen stehen in den Hinweisen und in der Rückmeldung nach einem Fehler.
- **Kleine Schritte.** Zuerst weiterzeichnen und zählen, dann die Regel erkennen («immer +2»), dann eine Tabelle, dann weit entfernte Figuren. Kleine Zahlen.
- **Der Term kommt zuletzt und gestützt** (zuerst als Lückensatz in Worten, erst danach als Term). Kein Term im Check-In, bevor er erklärt wurde.
- **Hilfe zuerst über Bild oder Tabelle**, nicht über den Term. Das Bild bleibt beim Rechnen sichtbar.
- **Check-In:** mindestens 2 Fragen pro Lernziel. Er beginnt leicht und steigt langsam an. Wahlfragen haben immer mindestens 4 Antworten: jede falsche Antwort ist ein anderer typischer Fehler, und keine ist auf den ersten Blick falsch (nicht vier ähnliche).
- **Zahlen anspruchsvoll, Sätze einfach.** Auch «leicht» ist eine Denkaufgabe für 1.-Sek-Kinder: Figur bis 10 (Regler bis 12), Zahlen bis etwa 60, Zuwachs +2 bis +7, auch mit Startstück. Die Sätze bleiben kurz. Gilt für die neuen Lektionen («Lernen», ab Lektion 1 der 1. Sek); die alten Leicht-Aufgaben mit kleinen Zahlen bleiben, wie sie sind.
- **Lektionen: jedes Kind andere Zahlen.** Zahlen, Formen und Figurnummern hängen vom Kind ab. Ein Test mit 30 Kindern prüft, dass keine zwei in derselben Station dieselbe Aufgabe haben. In Lektionen gibt es **keine Coins und keine Sterne**, Hinweise sind gratis.
- Der Check-In darf ein Kind nicht entmutigen: Die ersten Fragen sind lösbar, «Weiss ich nicht» bleibt möglich.

## Rückmeldungen und Hinweise
- **Kurz und nur das Nötige.** Eine Rückmeldung sagt nur, was bei dieser Antwort falsch ist (oder was richtig ist) und wie man es richtig macht. Keine Zusatzbemerkungen, keine wiederholte Regel, keine Wiederholung der Antwort. Ein Kind soll nie mehr lesen müssen, als es braucht.
- Kein «Richtig!» oder «Nicht ganz.» am Anfang des Textes, wenn die Überschrift das schon sagt.
- Die Begriffe (Zähler, Nenner usw.) kommen vor, wo sie zur Rückmeldung gehören.
- **Hinweise steigen langsam an: Hinweis 1 verrät die Lösung nie.** Hinweis 1 ist eine lenkende Frage, ein Verweis aufs Bild oder ein kurzer Tipp (ohne Zahlen aus der Lösung). Ein Tipp darf also schon einen Denkanstoss oder die Regel andeuten, nur die Lösung selbst nie. Bei den Brüchen reicht diese Grundregel: Hinweise und Rückmeldungen dürfen helfen, aber nie direkt die Lösung nennen. Hinweis 2 nennt die Regel oder das Vorgehen, ohne zu rechnen. Hinweis 3 zeigt höchstens den ersten Rechenschritt, nie das Ergebnis oder den fertigen Term. Der Test `src/api/hinweise.test.ts` prüft das für alle Level-2-Vorlagen; neue Vorlagen kommen dort dazu.
- **Auch die Rückmeldung nach dem ersten Fehler verrät die Lösung nie.** Nach dem ersten Fehler kommt nur ein kurzer Tipp, was an dieser Antwort falsch ist (zum Beispiel «Das ist zu wenig. Rechne noch einmal.»). Die vollständige Lösungsrechnung («2 + 8 ⋅ 2 = 18») steht erst nach dem zweiten Fehler oder nach der richtigen Antwort. Bei Auswahl-Antworten nennt die Rückmeldung zu einer falschen Antwort die richtige nicht. `src/api/hinweise.test.ts` prüft das; jede neue Vorlage kommt dort in die Liste `pools`.
- Kommt eine Meldung nur in einem Fall, in dem das Kind nichts falsch gemacht hat (zum Beispiel schon fertig gezählt), dann gibt es gar keine Meldung.

## Stations-Standard
- **Plättchen oder Hölzchen antippen oder legen: immer auch drüberwischen** (Finger oder Maus ziehen), nicht nur einzeln klicken. Dafür gibt es `PlaettchenFigur`, `HoelzchenFigur` und `HoelzchenRaster`; neue Aufgaben nutzen diese Bausteine (siehe `docs/STATIONS-STANDARD.md`).
- **Alle Lektions-Stationen folgen `docs/STATIONS-STANDARD.md`** (Klassen `st-…` aus `src/styles/station.css`, Werte `--st-…` in `tokens.css`). Keine eigenen Rahmen, Knöpfe, Eingabefelder oder Farben. Neue Station kommt in `MIGRIERT` in `src/components/stationStandard.test.ts`.

## Erklärungen (Karten mit Bild und Animation)
- **Reihenfolge:** zuerst Inhalt und Aussehen mit der Lehrperson besprechen, **erst danach** die Animation.
- **Eine Erklärung erklärt nur das Lernziel ihrer Vorlage**, nichts Fremdes (zum Beispiel kein «Punkt vor Strich» bei «Zahl einsetzen»). Zuerst überlegen, wie ein Kind es versteht und wie eine Lehrperson es erklären würde.
- **Jede Erklärung muss zum Mitmachen sein und animiert sein (immer, bei jedem Thema).** Das Kind tippt, wählt oder gibt selbst etwas ein (nicht nur «Weiter»-Knöpfe): zum Beispiel ein Satzstück antippen, ein Zeichen wählen, Stifte nacheinander dazulegen. Zwei Versuche: erster Fehler = Tipp, zweiter = Lösung. Was passiert, wird sichtbar animiert (Stifte fallen herein oder fliegen weg, Teile leuchten auf, der Term wächst mit), nie einfach ein- oder ausgeblendet. Die Zeichnung springt dabei nicht (Platz reservieren). Vor dem Hochladen im Browser durchklicken, Computer und Handy.
- **Vorbild für Hölzchen-Erklärungen:** Aussehen wie «Wie viele Hölzchen?» in Level 1 (`HoelzchenWeiterErklaerung.vue`): echte Hölzchen-Figuren, Zahlenstrahl mit Bögen und «+z»-Schildchen, hüpfender Punkt, Zahlen die mitzählen. Keine blauen Kreise oder eigene Fantasie-Darstellungen. Auf dem Handy dürfen Figuren und Zahlen nicht zu klein werden.
- **Das orange Feld nach dem ersten Fehler** ist ein konkreter Tipp mit den Zahlen der Aufgabe (zum Beispiel Zahl der Sprünge und Zuwachs), aber ohne Ergebnis. Nie nur «Rechne noch einmal».
- **Ein gemeinsamer Rahmen:** Alle Erklärungen laufen in `AufgabenErklaerung.vue`. Neue Wege schreibt man als Liste von Karten mit dem gemeinsamen Bildbaustein (`src/api/erklaerungHeft.ts`, Bild und Rechenzeilen, die mitwachsen) und trägt sie in `HEFT_WEGE` (`src/api/erklaerungAufgabe.ts`) ein. Nie ein eigenes Fenster bauen. `erklaerungHeft.test.ts` prüft sie dann automatisch.
- **Aussehen:** alles genau mittig und ausgerichtet, gleiche Dinge gleich gross, nichts gequetscht, Fenster immer gleich hoch.
- **Animation:** nichts kommt «von irgendwo her». Der Countdown endet genau, wenn sich nichts mehr bewegt (kein Warten am Ende).

## Technik
- Erlaubt: **Vue 3** (`<script setup lang="ts">`), **TypeScript** (strict), **Vite**, **Vue Router**, **handgeschriebenes CSS** mit CSS-Variablen.
- **Nicht** verwenden: Tailwind, UI-Bibliotheken (Vuetify, PrimeVue, Element usw.), Nuxt, Pinia/Vuex. Jede weitere Abhängigkeit nur nach Rückfrage.
- Nie `v-html` mit Eingaben oder Daten benutzen. Texte immer als Text anzeigen.
- Nichts von fremden Servern laden: **keine** CDN-Skripte, keine Google Fonts, keine externen Bilder.
- Keine Tracker, kein Analytics von Drittanbietern.
- Farben, Grössen, Abstände und Radien **nur** über die Design-Tokens in `src/styles/tokens.css`, nie direkt in Komponenten.
- Seiten greifen **nur** über `src/api/index.ts` auf Daten zu, nie direkt auf Beispieldaten.

## Datenbank (Supabase)
- **Alles wird in der Datenbank gespeichert**, nichts Wichtiges nur im Browser.
- Jede Änderung an der Datenbank ist eine **neue Datei** in `supabase/migrations` und eine **neue Zeile ganz unten** in `supabase/reihenfolge.txt`. Beim Hochladen auf main spielt GitHub sie automatisch ein (`.github/workflows/datenbank.yml`). Schon eingespielte Dateien **nie ändern**, sondern eine neue Datei schreiben.
- **Shop-Preise stehen nur in der Datenbank** (Tabelle `shop_preise`). Ein neuer Gegenstand braucht einen Eintrag im Katalog (`src/api/garderobe.ts`) und eine Migration mit seinem Preis. In Truhen liegen nur gewöhnliche Gegenstände: Ein neuer gewöhnlicher braucht dort auch `in_truhen = true`.

## Sicherheit
- **Nie** Passwörter, Schlüssel oder Tokens ins Repo, in Chat-Ausgaben oder in den Browser-Code schreiben.
- Später öffentlich sind nur die Supabase-URL und der Anon-Schlüssel. Es gibt nur eine `.env.example` mit leeren Werten. `.env*.local` steht in `.gitignore`.

## Rechtliches
- **Keine** Figuren, Skins oder Logos von Marvel, Disney, Pokémon, Star Wars, DC, Fortnite, Dragon Ball oder anderen fremden Marken. Platzhalter sind einfache Formen.

## Anhalten und fragen
- Bevor etwas Geld kostet oder eine Zahlungsmethode braucht.
- Bevor Dateien gelöscht oder umbenannt werden, die nicht zum aktuellen Auftrag gehören.
- Wenn der Auftrag und etwas anderes sich widersprechen.
- Wenn ein Schlüssel oder ein Passwort nötig ist: der Lehrperson sagen, wo sie es findet und wohin sie es einträgt. Es sich **nicht** schicken lassen.
