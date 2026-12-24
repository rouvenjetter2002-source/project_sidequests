/*
  Thema «Nomen und die 4 Fälle» (Deutsch, docs/STUFENPLAN-FAELLE.md). Level 1: Artikel, Einzahl und Mehrzahl (docs/FAELLE-STUFE-1.md). Level 2 bis 7 stehen in faelle2.ts bis faelle7.ts.
  Jedes Wort ist von Hand bestimmt. Nomen mit zwei Artikeln (Joghurt, Radio, Foto, See, Leiter, Tor) kommen nicht vor,
  ebenso keine Formen, die ein anderer Fall sein könnten (BÄREN, KINDERN).
*/
import type { ErkKarte } from './erklaerungKarte'
import { antippen, ersatzprobe, formTippen, frageWaehlen, wahlKarte } from './faelle2'
import { akkOderDativ, dativAntippen, dativForm, dativLuecken } from './faelle3'
import { falltabelle, genitivAntippen, ohneVon, welcherFall } from './faelle4'
import { fallFehler, satzAnmalen, satzBauen, verbenSortieren } from './faelle5'
import { formNachPraep, praepSortieren, satzZumBild, woOderWohin } from './faelle6'
import { endungen, fehlerVerbessern, gleicheForm, werTutWas } from './faelle7'
import { mische, zufallVon } from './grundStufe1'
import type { SpracheSpiel } from './spracheSpiel'
import type { Aufgabe, Schwierigkeit } from './types'
import { sprachAufgaben, type Roh } from './wortarten'
import { spielKarte } from './wortarten2'

type Zufall = ReturnType<typeof zufallVon>
const ANZAHL = 24
const ARTIKEL = ['der', 'die', 'das'] as const
const worte = (t: string) => t.split(', ')
const gross = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`
const klein = (t: string) => t.toLowerCase()
/** Zieht reihum aus einer gemischten Liste: Alle Wörter kommen etwa gleich oft vor, in einer Aufgabe keines zweimal */
function stapel<T>(z: Zufall, l: T[]) { let s: T[] = []; return (n: number): T[] => { const r: T[] = [], zurueck: T[] = []; while (r.length < n) { if (!s.length) s = mische(z, l); const x = s.pop()!; (r.includes(x) ? zurueck : r).push(x) } s.push(...zurueck); return r } }

/* ---------- 1. Nach Artikel sortieren ---------- */
interface Nomen { w: string; art: 0 | 1 | 2; /** Endung, die den Artikel verrät */ endung?: string }
const LEICHT = [
  'Hund, Tisch, Baum, Stuhl, Apfel, Schuh, Löffel, Mond, Koffer, Ball, Berg, Zug',
  'Lampe, Gabel, Katze, Tasche, Sonne, Blume, Jacke, Tür, Uhr, Nase, Wolke, Brücke',
  'Buch, Haus, Auto, Fenster, Brot, Bett, Hemd, Pferd, Messer, Velo, Bild, Schiff',
]
const SCHWER = [
  'Reichtum, Irrtum, Käfig, Honig, Teppich, Kiosk, Respekt, Geschmack, Befehl, Verlust',
  'Kenntnis, Erlaubnis, Wildnis, Bedeutung, Butter, Kartoffel, Mauer, Gefahr, Geduld, Antwort, Gewalt, Nummer',
  'Eigentum, Wachstum, Zeugnis, Ergebnis, Geheimnis, Erlebnis, Schicksal, Gebäude, Ende, Interesse, Auge',
]
/** Endungen, bei denen der Artikel immer gleich ist */
const ENDUNGEN: Record<string, [0 | 1 | 2, string]> = {
  ling: [0, 'Lehrling, Frühling, Schmetterling, Zwilling, Säugling, Liebling'], or: [0, 'Motor, Traktor, Direktor, Ventilator, Projektor, Reaktor'],
  ung: [1, 'Zeitung, Wohnung, Prüfung, Übung, Einladung, Rechnung'], heit: [1, 'Freiheit, Krankheit, Gesundheit, Wahrheit, Kindheit'],
  keit: [1, 'Flüssigkeit, Süssigkeit, Schwierigkeit, Möglichkeit, Müdigkeit'], schaft: [1, 'Freundschaft, Mannschaft, Landschaft, Botschaft, Nachbarschaft'],
  chen: [2, 'Mädchen, Kätzchen, Häuschen, Brötchen, Märchen, Kaninchen'], lein: [2, 'Büchlein, Vöglein, Tischlein, Männlein, Schwesterlein'],
}
const mitEndung = (e: string): Nomen[] => worte(ENDUNGEN[e][1]).map((w) => ({ w, art: ENDUNGEN[e][0], endung: e }))

function sortieren(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9800 + s)
  const quelle = (s === 1 ? LEICHT : SCHWER).map((t, art) => stapel(z, worte(t).map((w): Nomen => ({ w, art: art as 0 | 1 | 2 }))))
  const vonEndung = Object.fromEntries(Object.keys(ENDUNGEN).map((e) => [e, stapel(z, mitEndung(e))]))
  const endungen = [['ling', 'or'], ['ung', 'heit', 'keit', 'schaft'], ['chen', 'lein']].map((l) => stapel(z, l))
  const VERTEILT = s === 1 ? [[2, 2, 1], [1, 2, 2], [2, 1, 2], [1, 3, 1], [3, 1, 1], [1, 1, 3]] : [[2, 2, 2], [1, 3, 2], [2, 1, 3], [3, 2, 1], [1, 2, 3], [2, 3, 1]]
  return Array.from({ length: ANZAHL }, (_, i): Roh => {
    const n = VERTEILT[i % 6], gewaehlt = endungen.map((e) => e(1)[0])
    const w = mische(z, n.flatMap((k, art) => (s === 2 ? vonEndung[gewaehlt[art]](k) : quelle[art](k))))
    const weg = `${ARTIKEL.map((a, k) => w.filter((x) => x.art === k).map((x) => `${a} ${x.w}`).join(', ')).join('. ')}.`.replace(/(^|\. )d/g, (t) => t.replace('d', 'D'))
    const spiel: SpracheSpiel = { art: 'sKoerbe', koerbe: [...ARTIKEL], karten: w.map((x) => x.w.toUpperCase()), richtig: w.map((x) => x.art), tipp: 'Sprich jedes Wort laut mit seinem Artikel.' }
    return {
      art: `a${s}`, frage: 'Welcher Artikel passt? Lege jede Karte in den richtigen Korb.', weg, spiel,
      hinweise: ['Sprich jedes Wort laut mit «der», «die» und «das». Was klingt vertraut?',
        s === 2 ? 'Schau auf die Endung. Wörter mit der gleichen Endung haben hier den gleichen Artikel.' : 'Probiere «mein» und «meine». Bei «meine» passt der Artikel «die».',
        s === 2 ? 'Probiere «mein» und «meine». Bei «meine» passt der Artikel «die».' : '«Ein grosser …» passt zu «der». «Ein grosses …» passt zu «das».'],
      schritte: () => (s === 2 ? endungWeg(w, gewaehlt) : meinWeg(w)),
    }
  })
}
/** Wörter mit gleicher Endung zusammenlegen, dann zu jeder Endung den Artikel eintippen */
function endungWeg(w: Nomen[], endungen: string[]): ErkKarte[] {
  const je = endungen.map((e) => w.find((x) => x.endung === e)!)
  return [
    spielKarte('Gleiche Endungen', 'Welche Wörter hören gleich auf? Lege sie zusammen.', { art: 'sKoerbe', koerbe: endungen.map((e) => `-${e}`), karten: w.map((x) => x.w.toUpperCase()), richtig: w.map((x) => endungen.indexOf(x.endung!)), tipp: 'Schau auf die letzten Buchstaben.' }, 'Die Endung verrät dir den Artikel.'),
    spielKarte('Der Artikel zur Endung', 'Schreibe zu jedem Wort den Artikel.', { art: 'sLuecken', zeilen: je.map((x) => ({ text: `□ ${x.w}`, richtig: [ARTIKEL[x.art]], tipp: `Sprich «${x.w}» laut mit allen drei Artikeln.` })) },
      `${endungen.map((e) => `Wörter auf -${e} haben «${ARTIKEL[ENDUNGEN[e][0]]}».`).join(' ')}`, '', { art: 'wortteile', zeilen: je.map((x) => [x.w.slice(0, -x.endung!.length), x.endung!]) }),
  ]
}
/** Zuerst «mein» oder «meine», dann «grosser» oder «grosses» */
function meinWeg(w: Nomen[]): ErkKarte[] {
  const rest = w.filter((x) => x.art !== 1)
  const koerbe = (l: Nomen[], namen: string[], korb: (x: Nomen) => number, tipp: string): SpracheSpiel => ({ art: 'sKoerbe', koerbe: namen, karten: l.map((x) => x.w.toUpperCase()), richtig: l.map(korb), tipp })
  return [
    spielKarte('Probe mit «mein»', 'Sagst du «mein» oder «meine»? Lege jedes Wort in einen Korb.', koerbe(w, ['mein …', 'meine …'], (x) => (x.art === 1 ? 1 : 0), 'Sprich beides zusammen laut aus.'), `Bei «meine» passt «die»: ${w.filter((x) => x.art === 1).map((x) => `die ${x.w}`).join(', ')}.`),
    spielKarte('Probe mit «gross»', 'Die anderen Wörter: Sagst du «grosser» oder «grosses»?', koerbe(rest, ['grosser …', 'grosses …'], (x) => (x.art === 0 ? 0 : 1), 'Sprich beides zusammen laut aus.'), `«grosser» gehört zu «der»: ${rest.filter((x) => x.art === 0).map((x) => `der ${x.w}`).join(', ')}. «grosses» gehört zu «das»: ${rest.filter((x) => x.art === 2).map((x) => `das ${x.w}`).join(', ')}.`),
  ]
}

/* ---------- 2. Zusammengesetzte Nomen ---------- */
/** Artikel aller Einzelteile, die hinten stehen oder erklärt werden */
const TEILE = new Map(ARTIKEL.flatMap((_, i) => worte([
  'Schuh, Topf, Deckel, Baum, Stamm, Ball, Hof, Zeiger, Brief, Saft, Tisch, Reifen, Griff, Schirm, Teller, Hund, Platz, Wind, Schrank, Park, Korb, Sessel, Bus, Arzt, Bruch, Weg, Kuchen, Stapler, Kragen, Garten, Zaun, Nagel, Lack, Löffel, Plan, Koffer, Schlüssel',
  'Tür, Tasche, Lampe, Bahn, Pflanze, Uhr, Seite, Reise, Marke, Jacke, Suppe, Leine, Katze, Pfote, Sohle, Fahrt, Karte, Zahl, Flasche, Schule, Praxis, Gabel, Frau, Klinke, Aufgabe, Tasse, Decke, Brille, Vorstellung, Lehrerin, Ausfahrt',
  'Haus, Schloss, Bild, Buch, Spiel, Zimmer, Geschäft, Schiff, Glas, Bein, Auto, Messer, Dach, Fenster, Rad, Papier, Wasser, Dorf, Tier, Feld, Hemd, Heft, Geschenk, Fest, Lied, Regal, Kleid, Netz',
][i]).map((w) => [w, i] as const)))
const artikel = (w: string) => ARTIKEL[TEILE.get(w)!]
const einArtikel = (w: string) => (TEILE.get(w) === 1 ? 'eine' : 'ein')
interface Kette { ganz: string; vorne: string; kopf: string }
/** «Haustür Türschloss: Haus Tür Schloss» */
const kette = (t: string): Kette[] => { const [g, teile] = t.split(': '), k = teile.split(' '); return g.split(' ').map((ganz, i) => ({ ganz, vorne: k[i], kopf: k[i + 1] })) }
const ZWEI = [
  'Haustür Türschloss: Haus Tür Schloss', 'Schulhaus Hausschuh: Schule Haus Schuh', 'Blumentopf Topfdeckel: Blume Topf Deckel', 'Handtasche Taschenlampe: Hand Tasche Lampe',
  'Wandbild Bilderbuch: Wand Bild Buch', 'Apfelbaum Baumstamm: Apfel Baum Stamm', 'Fussball Ballspiel: Fuss Ball Spiel', 'Bergbahn Bahnhof: Berg Bahn Hof',
  'Kinderzimmer Zimmerpflanze: Kind Zimmer Pflanze', 'Wanduhr Uhrzeiger: Wand Uhr Zeiger', 'Handschuh Schuhgeschäft: Hand Schuh Geschäft', 'Taschenbuch Buchseite: Tasche Buch Seite',
  'Segelschiff Schiffsreise: Segel Schiff Reise', 'Kirschbaum Baumhaus: Kirsche Baum Haus', 'Liebesbrief Briefmarke: Liebe Brief Marke', 'Holztisch Tischbein: Holz Tisch Bein',
  'Winterjacke Jackentasche: Winter Jacke Tasche', 'Zitronensaft Saftglas: Zitrone Saft Glas', 'Spielzeugauto Autoreifen: Spielzeug Auto Reifen', 'Küchenmesser Messergriff: Küche Messer Griff',
  'Strassenlampe Lampenschirm: Strasse Lampe Schirm', 'Gemüsesuppe Suppenteller: Gemüse Suppe Teller', 'Schäferhund Hundeleine: Schäfer Hund Leine', 'Hausdach Dachfenster: Haus Dach Fenster',
].map(kette)
const DREI = [
  'Schulhaus Hausschuh Schuhsohle: Schule Haus Schuh Sohle', 'Handball Ballspiel Spielplatz: Hand Ball Spiel Platz', 'Apfelbaum Baumhaus Haustür: Apfel Baum Haus Tür', 'Gartenhaus Hausdach Dachfenster: Garten Haus Dach Fenster',
  'Zugfahrt Fahrtwind Windrad: Zug Fahrt Wind Rad', 'Weinglas Glastür Türgriff: Wein Glas Tür Griff', 'Holztisch Tischlampe Lampenschirm: Holz Tisch Lampe Schirm', 'Stadtpark Parkplatz Platzkarte: Stadt Park Platz Karte',
  'Briefpapier Papierkorb Korbsessel: Brief Papier Korb Sessel', 'Kinderbuch Buchseite Seitenzahl: Kind Buch Seite Zahl', 'Meerwasser Wasserglas Glasflasche: Meer Wasser Glas Flasche', 'Bergdorf Dorfschule Schulbus: Berg Dorf Schule Bus',
  'Hosentasche Taschenmesser Messergriff: Hose Tasche Messer Griff', 'Waldtier Tierarzt Arztpraxis: Wald Tier Arzt Praxis', 'Nachttisch Tischbein Beinbruch: Nacht Tisch Bein Bruch', 'Strassenbahn Bahnhof Hofhund: Strasse Bahn Hof Hund',
  'Kartenspiel Spielfeld Feldweg: Karte Spiel Feld Weg', 'Obstkuchen Kuchengabel Gabelstapler: Obst Kuchen Gabel Stapler', 'Sommernacht Nachthemd Hemdkragen: Sommer Nacht Hemd Kragen', 'Skischuh Schuhgeschäft Geschäftsfrau: Ski Schuh Geschäft Frau',
  'Spielauto Autotür Türklinke: Spiel Auto Tür Klinke', 'Hausaufgabe Aufgabenheft Heftseite: Haus Aufgabe Heft Seite', 'Königsschloss Schlossgarten Gartenzaun: König Schloss Garten Zaun', 'Fingernagel Nagellack Lackschuh: Finger Nagel Lack Schuh',
].map(kette)
TEILE.set('Nacht', 1)
/** Umschreibung, Lösung (mehrere mit /) und die beiden Nomen darin */
const BILDEN = [
  'Ein Schlüssel für die Haustür|Haustürschlüssel|Haustür|Schlüssel', 'Ein Geschenk zum Geburtstag|Geburtstagsgeschenk|Geburtstag|Geschenk', 'Ein Kuchen mit Schokolade|Schokoladenkuchen/Schokoladekuchen/Schokokuchen|Schokolade|Kuchen',
  'Ein Buch mit Märchen|Märchenbuch|Märchen|Buch', 'Eine Lampe für den Schreibtisch|Schreibtischlampe|Schreibtisch|Lampe', 'Ein Platz, auf dem man Fussball spielt|Fussballplatz|Fussball|Platz',
  'Eine Tasse für Kaffee|Kaffeetasse|Kaffee|Tasse', 'Ein Fest im Sommer|Sommerfest|Sommer|Fest', 'Ein Lied für Weihnachten|Weihnachtslied|Weihnachten|Lied', 'Eine Decke aus Wolle|Wolldecke/Wollendecke|Wolle|Decke',
  'Ein Löffel aus Holz|Holzlöffel|Holz|Löffel', 'Ein Regal für Bücher|Bücherregal|Buch|Regal', 'Eine Brille gegen die Sonne|Sonnenbrille|Sonne|Brille', 'Ein Arzt für Zähne|Zahnarzt|Zahn|Arzt',
  'Eine Karte für die Bibliothek|Bibliothekskarte|Bibliothek|Karte', 'Ein Zimmer im Spital|Spitalzimmer|Spital|Zimmer', 'Eine Vorstellung im Theater|Theatervorstellung|Theater|Vorstellung', 'Eine Lehrerin für Musik|Musiklehrerin|Musik|Lehrerin',
  'Ein Kleid für die Hochzeit|Hochzeitskleid|Hochzeit|Kleid', 'Ein Plan für die Arbeit|Arbeitsplan|Arbeit|Plan', 'Eine Ausfahrt der Autobahn|Autobahnausfahrt|Autobahn|Ausfahrt', 'Ein Netz von einer Spinne|Spinnennetz|Spinne|Netz',
  'Ein Saft aus Orangen|Orangensaft|Orange|Saft', 'Ein Koffer für die Reise|Reisekoffer|Reise|Koffer',
].map((t) => { const [umschreibung, ganz, vorne, kopf] = t.split('|'); return { umschreibung, ganz: ganz.split('/'), vorne, kopf } })

/** Der vordere Teil gleitet weg, übrig bleibt das Wort, das den Artikel bestimmt */
const kopfKarte = ({ ganz, kopf }: { ganz: string; kopf: string }): ErkKarte => {
  const vorne = ganz.slice(0, ganz.toLowerCase().lastIndexOf(klein(kopf)))
  return spielKarte('Der hintere Teil zählt', `Denk dir «${vorne}» weg. Welcher Artikel gehört zum Rest?`, { art: 'sLuecken', zeilen: [{ text: `□ ${kopf}`, richtig: [artikel(kopf)], tipp: `Sprich «${kopf}» laut mit allen drei Artikeln.` }] },
    `${gross(artikel(kopf))} ${kopf}, also auch ${artikel(kopf)} ${ganz}. Das letzte Wort bestimmt den Artikel.`, '', { art: 'wortteile', zeilen: [[vorne, ganz.slice(vorne.length)]], weg: true })
}
function zusammen(s: Schwierigkeit): Roh[] {
  if (s === 3) return BILDEN.map((x): Roh => {
    const a = artikel(x.kopf), ganz = x.ganz[0]
    return {
      art: 'z3', frage: 'Bilde daraus ein einziges Nomen. Schreibe es mit «der», «die» oder «das».', weg: `${gross(a)} ${ganz}. Es heisst ${a} ${x.kopf}, und «${x.kopf}» steht hinten.`,
      spiel: { art: 'sLuecken', zeilen: [{ text: `${x.umschreibung}: □`, richtig: x.ganz.map((g) => `${a} ${g}`), tipp: 'Setze die zwei Nomen zusammen. Was es ist, steht hinten.' }] },
      hinweise: ['Welche zwei Nomen stecken in der Beschreibung? Eines davon sagt, was es ist.', 'Was es ist, steht hinten. Das letzte Wort bestimmt den Artikel.', 'Sprich das neue Wort laut. Manchmal braucht es zwischen den Teilen noch ein «s», «n» oder «en».'],
      schritte: () => [spielKarte('Vorne oder hinten?', 'Welches Nomen kommt nach vorne, welches nach hinten?', { art: 'sKoerbe', koerbe: ['vorne', 'hinten'], karten: [x.kopf, x.vorne].map((t) => t.toUpperCase()), richtig: [1, 0], tipp: 'Hinten steht, was es ist.' }, `${gross(einArtikel(x.kopf))} ${ganz} ist ${einArtikel(x.kopf)} ${x.kopf}. Darum steht «${x.kopf}» hinten.`), kopfKarte({ ganz, kopf: x.kopf })],
    }
  })
  return (s === 1 ? ZWEI : DREI).map((l): Roh => {
    const k = l.at(-1)!
    return {
      art: `z${s}`, frage: 'Welcher Artikel passt zu jedem Wort? Schreibe «der», «die» oder «das».', weg: `${gross(l.map((x) => `${artikel(x.kopf)} ${x.ganz}`).join(', '))}. Das letzte Wort bestimmt den Artikel.`,
      spiel: { art: 'sLuecken', zeilen: l.map((x) => ({ text: `□ ${x.ganz}`, richtig: [artikel(x.kopf)], tipp: `Bei «${x.ganz}» stimmt der Artikel nicht. Welches Wort steht hinten?` })) },
      hinweise: [`Was für ein Ding ist es wirklich? Ist «${k.ganz}» ${einTeil(k.vorne)} oder ${einTeil(k.kopf)}?`, 'Das letzte Wort bestimmt den Artikel.', 'Decke den vorderen Teil zu. Welcher Artikel gehört zum Rest?'],
      schritte: () => [
        wahlKarte('Was ist es wirklich?', `Was ist «${k.ganz}»?`, { art: 'wortteile', zeilen: [[k.ganz.slice(0, k.ganz.toLowerCase().lastIndexOf(klein(k.kopf))), klein(k.kopf)]] }, [einTeil(k.vorne), einTeil(k.kopf)], einTeil(k.kopf), 'Stell es dir vor. Was siehst du?', `Es ist ${einTeil(k.kopf)}. Das steht hinten im Wort.`),
        kopfKarte(k)],
    }
  })
}
const einTeil = (w: string) => `${einArtikel(w)} ${w}`

/* ---------- 3. Mehrzahl eintippen ---------- */
const M_LEICHT = 'der Tisch:Tische, die Blume:Blumen, das Kind:Kinder, das Auto:Autos, die Tür:Türen, der Hund:Hunde, das Bild:Bilder, die Lampe:Lampen, der Brief:Briefe, die Frau:Frauen, der Schuh:Schuhe, das Ei:Eier, das Zebra:Zebras, die Uhr:Uhren, der Berg:Berge, das Kleid:Kleider, die Katze:Katzen, das Hotel:Hotels, das Pferd:Pferde, das Bett:Betten, das Feld:Felder, die Insel:Inseln, der Freund:Freunde, die Kamera:Kameras'
const M_MITTEL = 'der Apfel:Äpfel, der Baum:Bäume, das Haus:Häuser, der Vogel:Vögel, das Buch:Bücher, die Maus:Mäuse, der Bruder:Brüder, die Wurst:Würste, der Fuss:Füsse, der Mantel:Mäntel, die Nuss:Nüsse, die Kuh:Kühe, das Fenster:Fenster, der Lehrer:Lehrer, das Messer:Messer, das Mädchen:Mädchen'
const M_ZURUECK = 'der Wald:Wälder, der Garten:Gärten, die Tochter:Töchter, der Zahn:Zähne, das Dorf:Dörfer, die Hand:Hände, der Ball:Bälle, der Löffel:Löffel'
const M_SCHWER = 'das Museum:Museen, der Kaktus:Kakteen/Kaktusse, das Album:Alben/Albums, das Thema:Themen/Themata, das Zentrum:Zentren, das Gymnasium:Gymnasien, der Globus:Globen/Globusse, das Lexikon:Lexika/Lexiken, das Konto:Konten/Kontos/Konti, die Firma:Firmen, das Datum:Daten, das Praktikum:Praktika, das Stadion:Stadien, der Atlas:Atlanten/Atlasse, das Risiko:Risiken/Risikos, die Villa:Villen, das Drama:Dramen, der Rhythmus:Rhythmen, das Medium:Medien, die Pizza:Pizzen/Pizzas, das Zeugnis:Zeugnisse, das Ergebnis:Ergebnisse, das Geheimnis:Geheimnisse, der Bus:Busse'
interface Paar { ein: string; e: string; m: string[]; zurueck?: boolean }
const paare = (t: string, zurueck = false): Paar[] => worte(t).map((x) => { const [a, m] = x.split(':'), [art, e] = a.split(' '); return { ein: art === 'die' ? 'eine' : 'ein', e, m: m.split('/'), zurueck } })
const ohneUmlaut = (t: string) => klein(t).replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u')
const AENDERT = ['nur die Endung', 'nur der Vokal', 'Vokal und Endung', 'nichts']
const AENDERT_FREMD = ['Es kommt nur etwas dazu.', 'Die Endung wird ausgetauscht.', 'Nichts ändert sich.']
/** Was ändert sich von der Einzahl zur Mehrzahl? */
function aenderung({ e, m: [m] }: Paar): number {
  const umlaut = ohneUmlaut(m) !== klein(m) && ohneUmlaut(m).startsWith(ohneUmlaut(e)) && !klein(m).startsWith(klein(e)), laenger = m.length > e.length
  return umlaut ? (laenger ? 2 : 1) : laenger ? 0 : 3
}
const fremdArt = (p: Paar) => (p.m[0].startsWith(p.e) ? 0 : 1)
function mehrzahl(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9820 + s)
  const l = mische(z, s === 1 ? paare(M_LEICHT) : s === 2 ? [...paare(M_MITTEL), ...paare(M_ZURUECK, true)] : paare(M_SCHWER))
  const art = (p: Paar) => (s === 3 ? fremdArt(p) : aenderung(p))
  const ganz = (p: Paar) => `${p.ein} ${p.e}, viele ${p.m.join(', ').replace(/, (?=[^,]*$)/, ' oder ')}`
  const bau = (p: Paar): SpracheSpiel => {
    if (p.zurueck) return { art: 'sForm', genau: true, reihe: [`viele ${p.m[0]}`, `${p.ein} □`], richtig: [p.e], fehler: p.m[0] === p.e ? [] : [{ wert: p.m[0], text: 'Das ist die Mehrzahl. Gesucht ist die Form für nur eines.' }], tipp: 'Stell dir nur eines davon vor. Wie sagst du dann?' }
    const tipp = s === 1 ? 'Versuche eine andere Endung.' : s === 2 ? [ 'Versuche eine andere Endung.', 'Achte auf den Vokal in der Mitte.', 'Achte auf den Vokal und auf die Endung.', 'Braucht es hier überhaupt eine Endung?'][aenderung(p)] : fremdArt(p) ? 'Bei diesem Wort fällt die alte Endung weg.' : 'Der letzte Buchstabe wird verdoppelt.'
    const falsch = ['s', 'e', 'en', 'n', 'er', ...(s === 3 ? ['se'] : [])].map((x) => p.e + x).filter((x) => !p.m.includes(x))
    return { art: 'sForm', genau: true, reihe: [`${p.ein} ${p.e}`, 'viele □'], richtig: p.m, tipp: `Stell dir mehrere davon vor. ${tipp}`,
      fehler: [...(p.m.includes(p.e) ? [] : [{ wert: p.e, text: 'Das ist die Einzahl. Gesucht ist die Form für mehrere.' }]), ...falsch.map((x) => ({ wert: x, text: `«${x}» sagt man nicht. ${tipp}` }))] }
  }
  return l.map((p, i): Roh => {
    /* Als Muster ein Wort, das sich gleich verändert */
    const gleich = l.filter((x) => x !== p && art(x) === art(p) && !x.zurueck), m = gleich[i % gleich.length]
    const aend = s === 3 ? AENDERT_FREMD : AENDERT, k = art(p)
    return {
      art: `m${s}${p.zurueck ? 'z' : ''}`, frage: p.zurueck ? 'Wie heisst die Einzahl? Schreibe sie in die Lücke.' : 'Wie heisst die Mehrzahl? Schreibe sie in die Lücke.', weg: `${gross(ganz(p))}.`, spiel: bau(p),
      hinweise: ['Sprich die Reihe laut. Was kommt in die Lücke?',
        s === 1 ? 'In der Mehrzahl kommt eine Endung dazu, zum Beispiel -e, -n, -er oder -s.' : s === 2 ? 'Oft wird in der Mehrzahl aus a, o oder u ein Umlaut. Manche Wörter bleiben auch gleich.' : 'Viele Fremdwörter tauschen in der Mehrzahl ihre Endung aus.',
        `Ein ähnliches Wort als Muster: ${m.ein} ${m.e}, viele ${m.m[0]}.`],
      schritte: () => [
        wahlKarte('Was ändert sich?', `Vergleiche «${p.ein} ${p.e}» und «viele ${p.m[0]}». Was ändert sich?`, null, aend, aend[k], 'Vergleiche die beiden Wörter Buchstabe für Buchstabe.', s === 3 ? (k ? 'Die alte Endung fällt weg, eine neue kommt.' : 'Das Wort bleibt ganz, und hinten kommt etwas dazu.') : ['Das Wort bekommt nur eine Endung.', 'Aus dem Vokal wird ein Umlaut. Eine Endung braucht es nicht.', 'Aus dem Vokal wird ein Umlaut, und eine Endung kommt dazu.', 'Das Wort bleibt gleich. Nur «viele» zeigt, dass es mehrere sind.'][k]),
        spielKarte('Ein ähnliches Wort', 'Hier geht es gleich. Wie heisst die Mehrzahl?', bau(m), `${gross(ganz(m))}.`)],
    }
  })
}

/* ---------- 4. Einzahl, Mehrzahl oder beides? ---------- */
const ANZAHL_KOERBE = ['Einzahl', 'Mehrzahl', 'beides']
const EM = [
  ['Baum, Blume, Hund, Tisch, Stadt, Ball, Lampe, Schuh, Vogel, Apfel, Katze, Brief', 'Kinder, Tische, Häuser, Blumen, Autos, Bälle, Katzen, Briefe, Schuhe, Bäume, Uhren, Städte', 'Fenster, Lehrer, Messer, Mädchen, Koffer, Teller, Löffel, Schlüssel, Zimmer, Kissen, Computer, Schüler'],
  ['Feder, Gabel, Insel, Mauer, Nudel, Schwester, Regel, Nummer, Tochter, Bruder, Garten, Mantel, Vogel, Ofen', 'Bilder, Kinder, Gabeln, Bücher, Kleider, Lieder, Hühner, Inseln, Nudeln, Blätter, Gesichter, Geister, Schwestern, Nummern', 'Messer, Lehrer, Kissen, Fehler, Zettel, Käfer, Sessel, Hamster, Gewitter, Stiefel, Tiger, Adler, Hügel, Spiegel, Pullover, Kuchen'],
].map((l) => l.map(worte))
/** Der Stamm: BLUME und BLUMEN kommen nie in derselben Aufgabe vor */
const stamm = (w: string) => ohneUmlaut(w).slice(0, 4)
/** Ersatzwort, bei dem man den Unterschied hört. E oder M: Einzahl oder Mehrzahl. *…* ist markiert */
const SAETZE: [string, string, string, string, string, string][] = [
  ['Mann', 'Männer', 'E*Der Lehrer* wartet vor der Tür.', 'EIch frage *den Lehrer*.', 'M*Die Lehrer* trinken Kaffee.', 'MDas Zimmer *der Lehrer* ist abgeschlossen.'],
  ['Mann', 'Männer', 'E*Der Schüler* sucht sein Heft.', 'EWir helfen *dem Schüler*.', 'MIch kenne *die Schüler* gut.', 'MDie Ideen *der Schüler* sind lustig.'],
  ['Mann', 'Männer', 'E*Der Spieler* schiesst ein Tor.', 'EDie Trainerin lobt *den Spieler*.', 'M*Die Spieler* jubeln laut.', 'MDie Namen *der Spieler* stehen auf der Liste.'],
  ['Mann', 'Männer', 'E*Der Bäcker* steht früh auf.', 'EIch danke *dem Bäcker*.', 'MIn der Nacht arbeiten *die Bäcker*.', 'MDie Arbeit *der Bäcker* ist streng.'],
  ['Tisch', 'Tische', 'E*Der Koffer* ist sehr schwer.', 'EIch trage *den Koffer* ins Haus.', 'M*Die Koffer* stehen im Flur.', 'MDie Farben *der Koffer* gefallen mir.'],
  ['Tisch', 'Tische', 'E*Der Computer* steht im Büro.', 'EPapa repariert *den Computer*.', 'MIm Schulzimmer stehen *die Computer*.', 'MDie Preise *der Computer* sinken.'],
  ['Tisch', 'Tische', 'E*Der Teller* ist zerbrochen.', 'ESie wäscht *den Teller* ab.', 'M*Die Teller* sind noch schmutzig.', 'MDie Ränder *der Teller* sind blau.'],
  ['Tisch', 'Tische', 'E*Der Kuchen* sieht schön aus.', 'EOma zeigt mir *den Kuchen*.', 'M*Die Kuchen* stehen in der Küche.', 'MDie Grösse *der Kuchen* überrascht mich.'],
  ['Tisch', 'Tische', 'E*Der Löffel* ist aus Holz.', 'EIch brauche *den Löffel* für die Suppe.', 'M*Die Löffel* kommen in die Küche.', 'MEr zählt *die Löffel*.'],
  ['Tisch', 'Tische', 'E*Der Schlüssel* ist verschwunden.', 'ELea sucht *den Schlüssel*.', 'M*Die Schlüssel* gehören meiner Tante.', 'MTim findet *die Schlüssel* im Keller.'],
  ['Tisch', 'Tische', 'E*Der Roller* ist neu.', 'EMia putzt *den Roller*.', 'M*Die Roller* stehen vor dem Haus.', 'MDie Besitzer *der Roller* sind nicht da.'],
  ['Tisch', 'Tische', 'E*Der Pullover* ist zu klein.', 'ENoah verkauft *den Pullover*.', 'M*Die Pullover* sind schön geworden.', 'MDie Muster *der Pullover* sind bunt.'],
  ['Kind', 'Kinder', 'E*Das Mädchen* spielt Fussball.', 'EDer Hund folgt *dem Mädchen*.', 'M*Die Mädchen* gewinnen das Spiel.', 'MDas Zimmer *der Mädchen* ist gross.'],
  ['Buch', 'Bücher', 'E*Das Fenster* ist offen.', 'EIch schliesse *das Fenster*.', 'MWir putzen *die Fenster*.', 'MDie Rahmen *der Fenster* sind weiss.'],
  ['Buch', 'Bücher', 'E*Das Messer* liegt auf dem Tisch.', 'EAn *dem Messer* klebt Butter.', 'M*Die Messer* liegen rechts.', 'MDie Farben *der Messer* sind verschieden.'],
  ['Buch', 'Bücher', 'E*Das Zimmer* ist aufgeräumt.', 'EEr schaut sich *das Zimmer* an.', 'M*Die Zimmer* gefallen uns gut.', 'MDie Anzahl *der Zimmer* ist klein.'],
  ['Buch', 'Bücher', 'E*Das Kissen* ist weich.', 'EDie Katze schläft auf *dem Kissen*.', 'M*Die Kissen* liegen auf dem Sofa.', 'MSie zählt *die Kissen*.'],
  ['Buch', 'Bücher', 'E*Das Rätsel* ist schwierig.', 'EAnna versteht *das Rätsel*.', 'M*Die Rätsel* machen Spass.', 'MDie Titel *der Rätsel* sind lustig.'],
]
interface Satz { text: string; mehr: boolean; wort: string; nomen: string; ersatz: string; paar: [string, string] }
const saetze: Satz[] = SAETZE.flatMap(([e, m, ...l]) => l.map((t): Satz => { const mehr = t[0] === 'M', wort = t.split('*')[1]; return { text: t.slice(1), mehr, wort, nomen: wort.split(' ')[1], ersatz: mehr ? m : e, paar: [e, m] } }))

function anzahl(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9830 + s)
  if (s === 3) {
    /* Jeder Satz kommt genau einmal vor. In einer Aufgabe stehen drei verschiedene Nomen */
    let gruppen: Satz[][]
    do {
      const E = mische(z, saetze.filter((x) => !x.mehr)), M = mische(z, saetze.filter((x) => x.mehr))
      const nimm = (n: number, q: Satz[], l: Satz[]) => { for (let k = 0; k < n; k++) l.push(...q.splice(Math.max(0, q.findIndex((x) => l.every((y) => y.nomen !== x.nomen))), 1)) }
      gruppen = mische(z, Array.from({ length: ANZAHL }, (_, i) => (i < 9 ? 1 : i < 18 ? 2 : i < 21 ? 3 : 0))).map((n) => { const l: Satz[] = []; nimm(n, E, l); nimm(3 - n, M, l); return mische(z, l) })
    } while (gruppen.some((l) => new Set(l.map((x) => x.nomen)).size < 3))
    return gruppen.map((l): Roh => {
      const teile = l.flatMap((x, i) => { const [a, b, c] = x.text.split('*'); return [...a.trim().split(' ').filter(Boolean).map((t) => ({ t })), { t: b + /^[.,]*/.exec(c)![0], an: true, nr: i + 1 }, ...c.replace(/^[.,]+/, '').trim().split(' ').filter(Boolean).map((t) => ({ t }))] })
      const zeigen = l.some((x) => x.mehr) && l.some((x) => !x.mehr) ? [l.find((x) => x.mehr)!, l.find((x) => !x.mehr)!] : l.slice(0, 2)
      return {
        art: 'e3', frage: 'Sind die markierten Wörter Einzahl oder Mehrzahl? Lege jede Karte in den richtigen Korb.', weg: `${l.map((x, i) => `${i + 1}. ${x.wort}: ${x.mehr ? 'Mehrzahl' : 'Einzahl'}`).join('. ')}.`,
        spiel: { art: 'sKoerbe', koerbe: ANZAHL_KOERBE.slice(0, 2), karten: l.map((x, i) => `${i + 1}. ${x.wort}`), richtig: l.map((x) => (x.mehr ? 1 : 0)), satz: teile, tipp: 'Lies den ganzen Satz.', fragen: ['Ist in diesem Satz wirklich nur eines gemeint?', 'Sind in diesem Satz wirklich mehrere gemeint?'] },
        hinweise: ['Geht es im Satz um eines oder um mehrere?', 'Das Nomen sieht immer gleich aus. Achte auf den Artikel und auf den Rest des Satzes.', `Setze bei der ersten Karte ein anderes Wort ein: «${l[0].paar[0]}» oder «${l[0].paar[1]}». Was passt in den Satz?`],
        schritte: () => zeigen.map((x, i): ErkKarte => {
          const [a, b, c] = x.text.split('*'), satz: [string, string] = [`${a}${b.split(' ')[0]}`, c.trim()]
          return wahlKarte(i ? 'Noch ein Satz' : 'Ein anderes Wort einsetzen', `Statt «${x.nomen}»: Passt «${x.paar[0]}» oder «${x.paar[1]}»?`, { art: 'wortprobe', wort: x.ersatz, satz, form: x.ersatz, raten: true, wortart: 0, schild: x.mehr ? 'Mehrzahl' : 'Einzahl' }, x.paar, x.ersatz, 'Lies den Satz mit beiden Wörtern laut.', `«${x.ersatz}» passt. Darum ist «${x.wort}» hier ${x.mehr ? 'Mehrzahl' : 'Einzahl'}.`)
        }),
      }
    })
  }
  const quelle = EM[s - 1].map((l) => stapel(z, l)), VERTEILT = s === 1 ? [[2, 2, 1], [1, 3, 1], [3, 1, 1]] : [[2, 2, 2], [1, 2, 3], [2, 1, 3], [3, 1, 2], [1, 3, 2]]
  return Array.from({ length: ANZAHL }, (_, i): Roh => {
    const n = VERTEILT[i % VERTEILT.length]
    let l: { w: string; k: number }[]
    do l = n.flatMap((x, k) => quelle[k](x).map((w) => ({ w, k }))); while (new Set(l.map((x) => stamm(x.w))).size < l.length)
    const w = mische(z, l), beides = w.find((x) => x.k === 2)!, nur = w.find((x) => x.k === 1)!
    const einVon = (t: string) => (EINE.has(t) ? 'eine' : 'ein')
    const probe = (x: { w: string; k: number }, vor: string, geht: boolean, lob: string): ErkKarte => wahlKarte(`Probe mit «${vor}»`, `Lies laut: «${vor} ${x.w}». Klingt das richtig?`, { art: 'wortprobe', wort: x.w.toUpperCase(), satz: [vor, ''], form: x.w, wortart: geht ? 0 : null, schild: 'passt' }, ['Ja', 'Nein'], geht ? 'Ja' : 'Nein', 'Sprich es wie im Alltag. Würdest du das so sagen?', lob)
    return {
      art: `e${s}`, frage: 'Einzahl, Mehrzahl oder beides? Lege jede Karte in den richtigen Korb.', weg: `${w.map((x) => (x.k === 0 ? `${einVon(x.w)} ${x.w}` : x.k === 1 ? `viele ${x.w}` : `ein ${x.w} und viele ${x.w}`)).join(', ')}.`,
      spiel: { art: 'sKoerbe', koerbe: ANZAHL_KOERBE, karten: w.map((x) => x.w.toUpperCase()), richtig: w.map((x) => x.k), tipp: 'Probiere es mit «ein» oder «eine» und dann mit «viele».' },
      hinweise: ['Setze «ein» oder «eine» vor das Wort. Setze dann «viele» davor. Was geht?', 'Geht nur «ein» oder «eine», ist es Einzahl. Geht nur «viele», ist es Mehrzahl. Geht beides, gehört das Wort zu «beides».', 'Beginne mit den Wörtern, die sicher nur mit «viele» gehen.'],
      schritte: () => [
        probe(nur, 'ein', false, `«${nur.w}» geht nur mit «viele». Es ist Mehrzahl.`),
        probe(beides, 'ein', true, `Mit «ein» geht es. Jetzt kommt die zweite Probe.`),
        probe(beides, 'viele', true, `Beides geht: ein ${beides.w}, viele ${beides.w}.`)],
    }
  })
}
const EINE = new Set(worte('Blume, Stadt, Lampe, Katze, Feder, Gabel, Insel, Mauer, Nudel, Schwester, Regel, Nummer, Tochter'))

const ERZEUGER: Record<string, (s: Schwierigkeit) => Roh[]> = { 'faelle1-artikel': sortieren, 'faelle1-zusammen': zusammen, 'faelle1-mehrzahl': mehrzahl, 'faelle1-anzahl': anzahl,
  'faelle2-antippen': antippen, 'faelle2-frage': frageWaehlen, 'faelle2-ersatz': ersatzprobe, 'faelle2-form': formTippen,
  'faelle3-antippen': dativAntippen, 'faelle3-fall': akkOderDativ, 'faelle3-form': dativForm, 'faelle3-luecken': dativLuecken,
  'faelle4-antippen': genitivAntippen, 'faelle4-von': ohneVon, 'faelle4-tabelle': falltabelle, 'faelle4-fall': welcherFall,
  'faelle5-anmalen': satzAnmalen, 'faelle5-fehler': fallFehler, 'faelle5-verben': verbenSortieren, 'faelle5-bauen': satzBauen,
  'faelle6-sortieren': praepSortieren, 'faelle6-form': formNachPraep, 'faelle6-wo': woOderWohin, 'faelle6-bild': satzZumBild,
  'faelle7-gleich': gleicheForm, 'faelle7-wer': werTutWas, 'faelle7-endungen': endungen, 'faelle7-fehler': fehlerVerbessern }
export const FAELLE_VORLAGEN = Object.keys(ERZEUGER)
export const FAELLE_NAMEN: Record<string, string> = { 'faelle1-artikel': 'Nach Artikel sortieren', 'faelle1-zusammen': 'Zusammengesetzte Nomen', 'faelle1-mehrzahl': 'Mehrzahl eintippen', 'faelle1-anzahl': 'Einzahl, Mehrzahl oder beides?',
  'faelle2-antippen': 'Satzteil antippen', 'faelle2-frage': 'Welche Frage passt?', 'faelle2-ersatz': 'Ersatzprobe machen', 'faelle2-form': 'Form eintippen',
  'faelle3-antippen': 'Dativ antippen', 'faelle3-fall': 'Akkusativ oder Dativ?', 'faelle3-form': 'Form im Dativ eintippen', 'faelle3-luecken': 'Lücken füllen',
  'faelle4-antippen': 'Genitiv antippen', 'faelle4-von': 'Ohne «von» sagen', 'faelle4-tabelle': 'Falltabelle ergänzen', 'faelle4-fall': 'Welcher Fall?',
  'faelle5-anmalen': 'Satz anmalen', 'faelle5-fehler': 'Fehlerjagd', 'faelle5-verben': 'Verben sortieren', 'faelle5-bauen': 'Satz fertig bauen',
  'faelle6-sortieren': 'Präpositionen sortieren', 'faelle6-form': 'Form nach der Präposition', 'faelle6-wo': 'Wo oder wohin?', 'faelle6-bild': 'Welcher Satz passt zum Bild?',
  'faelle7-gleich': 'Gleiche Form, anderer Fall', 'faelle7-wer': 'Wer tut was?', 'faelle7-endungen': 'Endungen ergänzen', 'faelle7-fehler': 'Fehler verbessern' }
/** Alle Aufgaben einer Vorlage */
export const faelleAufgaben = (vorlage: string): Aufgabe[] => sprachAufgaben(vorlage, 'd6', Number(vorlage[6]) as Aufgabe['stufe'], ERZEUGER[vorlage])
