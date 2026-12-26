/* Texte und feste Angaben zum Schlussprojekt. Mit der Lehrperson Seite für Seite abgesprochen, nicht ohne Rückfrage ändern. */

export type ProjektSeite = 'arbeitsjournal' | 'lehrausgang' | 'abrechnung' | 'anmeldung' | 'standortbestimmung' | 'beurteilung' | 'praesentation' | 'ausstellung' | 'auswertung'
export type Regeln = { titel: string; saetze: string[] }[]
export interface SeitenAngabe { id: ProjektSeite; titel: string; fuss: string; fussLang?: string; regelTitel?: string; regeln?: Regeln }

export const BUDGET = 50
/** Donnerstage mit Projektunterricht (Jahr, Monat, Tag), ohne Ferien und Feiertage */
export const PROJEKTTAGE: [number, number, number][] = [[2027, 1, 21], [2027, 1, 28], [2027, 2, 18], [2027, 2, 25], [2027, 3, 4], [2027, 3, 11], [2027, 3, 18], [2027, 3, 25], [2027, 4, 15], [2027, 4, 22], [2027, 4, 29], [2027, 5, 13], [2027, 5, 20], [2027, 6, 3]]

export const LERNVEREINBARUNG: Regeln = [
  { titel: 'Arbeiten', saetze: ['Ich halte mich an die Rahmenbedingungen.', 'Ich arbeite ernsthaft an meinem Projekt.', 'Ich beachte die Beurteilungskriterien.', 'Bevor ich gefährliche Maschinen benutze, spreche ich mich mit meiner Mentorin oder meinem Mentor ab.'] },
  { titel: 'Dokumentieren', saetze: ['Ich führe regelmässig mein Arbeitsjournal.', 'Meine Dokumentation zeigt den ganzen Weg von der Idee bis zur Auswertung.', 'Am Schluss präsentiere ich mein Projekt den Mentorinnen und Mentoren und meiner Klasse.'] },
  { titel: 'KI und Quellen', saetze: ['Ich kopiere keine fremden Arbeiten, auch nicht Teile davon.', 'KI darf mir helfen, zum Beispiel bei Ideen oder beim Korrigieren. Die Arbeit mache ich selbst.', 'Wenn ich KI brauche, schreibe ich auf: welches Tool, wofür und wie ich das Ergebnis geprüft habe.', 'Gebe ich KI nicht an, gilt das als Täuschung. Dann kann meine Arbeit vielleicht nicht beurteilt werden.'] },
]
export const MOFA_REGELN: Regeln[number] = { titel: 'Mofa', saetze: ['Meine Eltern wissen vom Projekt und sind einverstanden.', 'Damit das Mofa auf die Strasse darf, hole ich eine schriftliche Bestätigung der Polizei ein.', 'Auf dem Schulareal fahre ich nicht. Ich fahre auch nicht damit zur Schule oder nach Hause.'] }
export const vereinbarungFuer = (produkt: string): Regeln => (produkt === 'Mofa' ? [...LERNVEREINBARUNG, MOFA_REGELN] : LERNVEREINBARUNG)

export const SEITEN: SeitenAngabe[] = [
  { id: 'arbeitsjournal', titel: 'Arbeitsjournal', fuss: 'Bis Sonntag, 23.59 Uhr', fussLang: 'Bis Sonntag, 23.59 Uhr, auf Teams' },
  { id: 'lehrausgang', titel: 'Lehrausgang', fuss: 'Bis Montag, 12 Uhr', fussLang: 'Bis Montag, 12 Uhr, vor dem Lehrausgang', regelTitel: 'Regeln', regeln: [
    { titel: 'Vorher', saetze: ['Du füllst das Formular aus und lässt es unterschreiben.', 'Du gibst es bis Montag, 12 Uhr, ab.'] },
    { titel: 'Lehrausgang', saetze: ['Du arbeitest am Donnerstag. Oder du arbeitest schon am Mittwochnachmittag und hast am Donnerstag frei.', 'Du bist am Telefon oder auf Teams erreichbar.'] },
    { titel: 'Danach', saetze: ['Du schreibst dein Arbeitsjournal und fügst Fotos ein.', 'Du gibst es bis Sonntag, 23.59 Uhr, auf Teams ab.'] },
  ] },
  { id: 'abrechnung', titel: 'Abrechnung', fuss: `Budget: ${BUDGET} Franken`, regelTitel: 'So geht es', regeln: [
    { titel: 'Einkaufen', saetze: ['Du behältst jeden Kassenzettel.'] },
    { titel: 'Eintragen', saetze: ['Du trägst jeden Kauf ins Formular ein und druckst es aus.'] },
    { titel: 'Abgeben', saetze: ['Du klebst die Kassenzettel auf die Rückseite.', 'Du lässt das Blatt unterschreiben.'] },
  ] },
  { id: 'anmeldung', titel: 'Projektanmeldung', fuss: 'Dein Plan für das Projekt' },
  { id: 'standortbestimmung', titel: 'Standortbestimmung', fuss: 'Zweimal im Projekt' },
  { id: 'beurteilung', titel: 'Beurteilung', fuss: 'Kriterienraster', fussLang: '(2x) zählt doppelt' },
  { id: 'praesentation', titel: 'Präsentation', fuss: '10 bis 15 Minuten', regelTitel: 'Tipps', regeln: [
    { titel: 'Sprechen', saetze: ['Sprich laut, langsam und möglichst frei.', 'Schau dein Publikum an.', 'Erkläre Fremdwörter.'] },
    { titel: 'Folien', saetze: ['Schreib höchstens 6 Stichworte auf eine Folie.', 'Nimm mindestens Schriftgrösse 24.', 'Lies die Folien nicht ab.'] },
    { titel: 'Vorbereiten', saetze: ['Übe vor jemandem, den du kennst.', 'Teste alle Geräte vorher.', 'Bring das Ladekabel für deinen Laptop mit.'] },
  ] },
  { id: 'ausstellung', titel: 'Ausstellung', fuss: 'Zeig, was du gemacht hast', regelTitel: 'Vorbereitung', regeln: [
    { titel: 'Zu Hause', saetze: ['Drucke Bilder und Beschriftung schon vorher aus.', 'Wähle grosse Bilder und eine grosse Schrift.'] },
    { titel: 'Mitnehmen', saetze: ['Dein Produkt und die Dekoration', 'Deine Dokumentation', 'Laptop und Ladekabel, wenn du etwas zeigen willst'] },
    { titel: 'Aufbauen', saetze: ['Du hast 30 Minuten Zeit.', 'Am Mittag muss alles fertig sein.', 'Filme und Folien laufen von selbst.'] },
  ] },
  { id: 'auswertung', titel: 'Projektauswertung', fuss: 'Das letzte Kapitel deiner Dokumentation' },
]

export const JOURNAL_KRITERIEN = ['Datum und Dauer sind angegeben.', 'Der Arbeitsprozess ist ausführlich beschrieben.', 'Die Arbeitsschritte sind mit Fotos dokumentiert.', 'Du zeigst deine Erkenntnisse und Erfahrungen.', 'Die nächsten Arbeitsschritte sind klar.']
export const JOURNAL_ALLGEMEIN = ['Jede Arbeitsphase hat einen Eintrag, auch in der Freizeit.', 'Die Darstellung ist übersichtlich und sauber.', 'Es gibt kaum Rechtschreibfehler.']

/** Pro Produkt: Satzanfänge für den Kurzbeschrieb und Vorschläge für das Projektziel. «…» heisst: selbst weiterschreiben. */
export const PRODUKTE: Record<string, { kurz: string[]; ziel: string[] }> = {
  'Möbel': { kurz: ['Ich baue …', 'Dafür brauche ich …', 'Das Möbel ist für …'], ziel: ['Das Möbel steht fest und wackelt nicht.', 'Die Farbe ist gleichmässig aufgetragen.', 'Man sieht keine Schrauben.'] },
  'Mofa': { kurz: ['Ich repariere …', 'Neu kommt dazu: …', 'Am Schluss soll das Mofa …'], ziel: ['Der Motor springt an und läuft ruhig.', 'Bremsen und Licht funktionieren.', 'Der Lack ist gleichmässig und hat keine Kratzer.'] },
  'Kleider': { kurz: ['Ich nähe …', 'Dafür brauche ich …', 'Tragen kann man das …'], ziel: ['Das Kleidungsstück passt mir.', 'Die Nähte sind gerade.', 'Es hängen keine Fäden heraus.'] },
  'Kunstwerk': { kurz: ['Ich gestalte …', 'Dafür brauche ich …', 'Darauf sieht man …'], ziel: ['Man erkennt sofort, was dargestellt ist.', 'Die Farben passen zusammen.', 'Ich arbeite sauber bis an den Rand.'] },
  'Film': { kurz: ['Ich drehe einen Film über …', 'Mitspielen werden …', 'Der Film dauert etwa …'], ziel: ['Man versteht die Geschichte ohne Erklärung.', 'Man versteht jedes gesprochene Wort.', 'Das Bild ist scharf und wackelt nicht.'] },
  'Fotobuch': { kurz: ['Ich fotografiere …', 'Im Fotobuch sieht man …', 'Dazu schreibe ich …'], ziel: ['Alle Fotos sind scharf und hell genug.', 'Zu jedem Foto gibt es einen kurzen Text.', 'Alle Seiten sind im gleichen Stil gestaltet.'] },
  'Song': { kurz: ['Ich schreibe einen Song über …', 'Ich spiele oder singe …', 'Dafür brauche ich …'], ziel: ['Text und Melodie sind von mir.', 'Ich kann den Song ohne Fehler spielen.', 'Auf der Aufnahme versteht man jedes Wort.'] },
  'Geschichte oder Buch': { kurz: ['Ich schreibe …', 'Es geht um …', 'Lesen sollen es …'], ziel: ['Das Buch hat mindestens fünf Kapitel.', 'Der Text hat fast keine Rechtschreibfehler.', 'Zu jedem Kapitel gibt es ein Bild.'] },
  'Kochbuch': { kurz: ['Ich sammle Rezepte …', 'Ich koche …', 'Im Kochbuch gibt es …'], ziel: ['Jemand kocht ein Rezept nach, und es gelingt.', 'Zu jedem Rezept gibt es ein eigenes Foto.', 'Bei jedem Rezept stehen alle Mengen.'] },
  'Anlass': { kurz: ['Ich organisiere …', 'Einladen will ich …', 'Der Anlass findet statt …'], ziel: ['Es kommen mindestens 20 Personen.', 'Alles ist bereit, bevor die Gäste kommen.', 'Das Programm läuft wie geplant.'] },
  'Tanz': { kurz: ['Ich tanze zu …', 'Mitmachen werden …', 'Der Tanz dauert etwa …'], ziel: ['Ich kann den Tanz auswendig.', 'Die Schritte passen zum Takt.', 'Die Schritte habe ich selbst erfunden.'] },
  'Etwas anderes': { kurz: ['Ich mache …', 'Dafür brauche ich …', 'Am Schluss habe ich …'], ziel: ['Man kann damit …', 'Man sieht, dass …', 'Es hat mindestens …'] },
}

export type KriteriumId = 'ziel' | 'lehrperson' | 'aufwand' | 'dokumentation' | 'journal' | 'auswertung' | 'projektweg' | 'praesentation' | 'ausstellung'
export const KRITERIUM_FEHLT = 'Steht hier, sobald deine Projektanmeldung genehmigt ist.'
/** Die Kennungen stehen auch in der Datenbank (projekt_beurteilen) */
export const KRITERIEN: { titel: string; doppelt: boolean; zeilen: { id: KriteriumId; titel: string; text: string }[] }[] = [
  { titel: 'Produkt', doppelt: true, zeilen: [
    { id: 'ziel', titel: 'Dein Kriterium', text: '' },
    { id: 'lehrperson', titel: 'Kriterium der Lehrperson', text: '' },
    { id: 'aufwand', titel: 'Aufwand', text: 'Das Produkt passt zur Zeit, die du zur Verfügung hattest.' },
  ] },
  { titel: 'Dokumentation', doppelt: false, zeilen: [
    { id: 'dokumentation', titel: 'Vollständigkeit und Gestaltung', text: 'Die Dokumentation ist vollständig, geordnet und übersichtlich. Das Titelblatt ist schön gestaltet und zeigt das Thema. Es hat kaum Rechtschreibfehler.' },
    { id: 'journal', titel: 'Arbeitsjournal', text: 'Du hast zu allen Arbeitsphasen einen Eintrag geschrieben. Deine Arbeitsschritte sind ausführlich beschrieben.' },
    { id: 'auswertung', titel: 'Projektauswertung', text: 'Du schaust genau auf dein Projekt zurück und begründest deine Aussagen.' },
  ] },
  { titel: 'Präsentation und Ausstellung', doppelt: false, zeilen: [
    { id: 'projektweg', titel: 'Projektweg', text: 'Dein Produkt steht im Zentrum. Du zeigst den Weg von der Idee bis zum fertigen Produkt, auch Schwierigkeiten und Highlights. Fragen beantwortest du kompetent.' },
    { id: 'praesentation', titel: 'Präsentation', text: 'Der Einstieg ist originell. Du sprichst verständlich und schaust das Publikum an. Medien setzt du sinnvoll ein. Die Präsentation dauert 10 bis 15 Minuten.' },
    { id: 'ausstellung', titel: 'Ausstellung', text: 'Dein Produkt ist passend zum Thema ausgestellt. Man sieht die wichtigsten Schritte, mit Beschriftungen und Bildern.' },
  ] },
]

export interface Punkt { titel: string; text?: string }
export const PRAES_AUFBAU: Punkt[] = [
  { titel: 'Einstieg', text: 'Mach dein Publikum neugierig.' },
  { titel: 'Hauptteil', text: 'Zeig dein Produkt und den Weg dazu. Erzähl auch, was schwierig war und was dein Highlight war.' },
  { titel: 'Schluss', text: 'Fass das Wichtigste zusammen. Beantworte Fragen und bedank dich.' },
]
export const PRAES_EINSTIEG: Punkt[] = [
  { titel: 'Etwas fragen', text: '«Wer von euch hat schon einmal ein Möbel weggeworfen?»' },
  { titel: 'Etwas verstecken', text: 'Dein Produkt steht unter einem Tuch. Du ziehst es weg.' },
  { titel: 'Etwas zeigen', text: 'Ein Foto oder ein kurzer Film vom Anfang deiner Arbeit' },
  { titel: 'Etwas erzählen', text: '«An meinem ersten Tag ging einfach alles schief.»' },
  { titel: 'Etwas machen lassen', text: 'Dein Publikum probiert etwas aus oder stimmt ab.' },
  { titel: 'Wie in den Nachrichten', text: '«Sensation in unserer Klasse: Aus Abfall wird ein Sessel!»' },
]
export const PRAES_MATERIAL = ['Digitale Wandtafel', 'Wandtafel', '1 Stellwand', '2 Stellwände']

export const AUSST_TEILE: Punkt[] = [
  { titel: 'Dein Produkt', text: 'Stell es so aus, dass es zum Thema passt.' },
  { titel: 'Dein Weg', text: 'Zeig Pläne und Fotos von deiner Arbeit.' },
  { titel: 'Deine Beschriftung', text: 'Sie erklärt dein Produkt.' },
  { titel: 'Etwas zum Ausprobieren', text: 'Material zum Anfassen oder etwas zum Probieren' },
]
/* Planungsblatt der Lehrperson */
export const PLATZ = ['Mein Produkt passt auf einen Tisch', 'Mein Produkt ist gross und braucht viel Platz']
export const STANDORTE = ['Ich muss den Raum abdunkeln können', 'Mein Produkt macht Musik oder Geräusche', 'Mein Produkt riecht, ich brauche einen Platz draussen', 'Mein Produkt ist zu gross oder zu schwer für den Lift']
export const GERAETE = ['1 Tisch', '2 Tische', '1 Stellwand', '2 Stellwände', 'Wandtafel', 'Digitale Wandtafel']
export const PLAN_TEXTE = [
  { feld: 'deko', titel: 'Dekoration', hilfe: 'Was bringst du mit, damit alles zum Thema passt?', kurz: 'Dekoration' },
  { feld: 'schritte', titel: 'Planung und Durchführung', hilfe: 'Wie zeigst du deine Arbeitsschritte?', kurz: 'Arbeitsschritte' },
  { feld: 'bilder', titel: 'Bilder', hilfe: 'Welche Bilder, Pläne oder Skizzen bringst du mit?', kurz: 'Bilder' },
  { feld: 'weiteres', titel: 'Weiteres', hilfe: '', kurz: 'Weiteres' },
]
export const BESCHRIFTUNG = [{ feld: 'was', titel: 'Produktbeschreibung', zeilen: 4 }, { feld: 'zeit', titel: 'Geschätzte Arbeitszeit', zeilen: 1 }, { feld: 'gelernt', titel: 'Das habe ich gelernt', zeilen: 4 }]

export const AUSWERTUNG_FRAGEN: Punkt[] = [
  { titel: 'Wie zufrieden bist du mit deinem Zeitmanagement?' },
  { titel: 'Hast du dein Projektziel erreicht?', text: 'Was hast du erreicht oder sogar übertroffen? Was ist dir weniger gelungen?' },
  { titel: 'Was ist dir besonders gut gelungen?', text: 'Worauf bist du stolz?' },
  { titel: 'Was machst du beim nächsten Projekt anders?', text: 'Zum Beispiel in der Lehre oder in der Freizeit' },
  { titel: 'Was hat dir geholfen und was hat dir gefehlt?' },
  { titel: 'Was hast du gelernt?', text: 'Was hast du neu erfahren oder selbst herausgefunden?' },
]
