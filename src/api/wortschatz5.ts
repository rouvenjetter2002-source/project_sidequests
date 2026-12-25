/*
  «Wortschatz und Wortbildung», Level 5: Wörter ordnen und treffend wählen (docs/WORTSCHATZ-STUFE-5.md).
  Jedes Wort ist von Hand ausgewählt. Beim Ordnen kommen nur Reihen vor, bei denen die Reihenfolge eindeutig ist.
*/
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { antippen } from './wortschatz2'
import { bild, ohneUmlaut, satzMit, tippListe, UMLAUTTIPP } from './wortschatz4'

const paare = (t: string): Record<string, string> => Object.fromEntries(zeilen(t).map((z) => { const i = z.indexOf('='); return [z.slice(0, i), z.slice(i + 1)] }))
const und = (l: string[]) => `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`
const mische = <T>(l: T[], i: number): T[] => l.map((_, k) => l[(k + i) % l.length])

/* ---------- 1. Oberbegriffe ---------- */
/** Beispiele zu jedem Oberbegriff, für die Rückmeldung zu einer falschen Wahl */
export const BEISPIEL5 = paare(`
Werkzeuge=Bohrer und Feile
Möbel=Sofa und Bett
Spielsachen=Puppe und Teddybär
Metalle=Gold und Kupfer
Kleider=Rock und Mantel
Schmuck=Ring und Halskette
Taschen=Rucksack und Koffer
Fahrzeuge=Velo und Traktor
Früchte=Kirsche und Traube
Gemüse=Spinat und Kohl
Getränke=Wasser und Sirup
Gewürze=Pfeffer und Zimt
Berufe=Pilotin und Gärtner
Vögel=Amsel und Eule
Fische=Forelle und Karpfen
Insekten=Mücke und Wespe
Haustiere=Hund und Hamster
Muscheln=Auster und Miesmuschel
Spinnen=Kreuzspinne und Vogelspinne
Formen=Kreis und Dreieck
Zahlen=Zwei und Neun
Stifte=Bleistift und Filzstift
Blumen=Primel und Lilie
Bäume=Tanne und Eiche
Suppen=Gemüsesuppe und Kürbissuppe
Geschirr=Teller und Tasse
Besteck=Gabel und Löffel
Musikinstrumente=Geige und Flöte
Sportarten=Judo und Handball
Verwandte=Tante und Cousin
Geschäfte=Bäckerei und Metzgerei
Wochentage=Dienstag und Samstag
Jahreszeiten=Sommer und Herbst
Monate=Januar und Juni
Feste=Ostern und Weihnachten
Krankheiten=Grippe und Masern
Organe=Herz und Lunge
Städte=Rom und Paris
Kontinente=Afrika und Asien
Sprachen=Deutsch und Englisch`)
/** Drei Wörter | Oberbegriff | drei falsche | was alle gemeinsam haben */
const OBER1 = `
Hammer Säge Zange|Werkzeuge|Möbel Spielsachen Metalle|Man arbeitet damit.
Tisch Stuhl Schrank|Möbel|Werkzeuge Fahrzeuge Kleider|Sie stehen in der Wohnung.
Hose Pullover Jacke|Kleider|Schmuck Möbel Taschen|Man zieht sie an.
Apfel Birne Banane|Früchte|Gemüse Blumen Getränke|Man isst sie, und sie schmecken süss.
Rüebli Lauch Gurke|Gemüse|Früchte Getränke Gewürze|Man isst sie gekocht oder als Salat.
Auto Bus Lastwagen|Fahrzeuge|Werkzeuge Möbel Berufe|Man fährt damit.
Spatz Adler Ente|Vögel|Fische Insekten Haustiere|Sie haben Federn.
Hai Lachs Hecht|Fische|Vögel Insekten Muscheln|Sie leben im Wasser und schwimmen.
Biene Fliege Ameise|Insekten|Vögel Spinnen Fische|Sie haben sechs Beine.
Rot Blau Gelb|Farben|Formen Zahlen Stifte|Man sieht sie im Regenbogen.
Tulpe Rose Nelke|Blumen|Bäume Früchte Gemüse|Sie blühen im Garten.
Milch Tee Kaffee|Getränke|Suppen Früchte Geschirr|Man trinkt sie.
Glas Schüssel Krug|Geschirr|Besteck Möbel Getränke|Man füllt etwas zum Essen oder Trinken hinein.
Messer Gabel Löffel|Besteck|Geschirr Kleider Spielsachen|Man hält es beim Essen in der Hand.
Ring Kette Armband|Schmuck|Kleider Metalle Spielsachen|Man trägt sie, um schön auszusehen.
Fussball Tennis Schwimmen|Sportarten|Spielsachen Berufe Musikinstrumente|Man bewegt sich dabei viel.
Bäcker Ärztin Lehrer|Berufe|Verwandte Sportarten Geschäfte|Man verdient damit Geld.
Mai Juli März|Monate|Wochentage Jahreszeiten Feste|Sie dauern etwa dreissig Tage.
Montag Freitag Sonntag|Wochentage|Monate Jahreszeiten Feste|Jeder kommt einmal pro Woche.
Frühling Herbst Winter|Jahreszeiten|Monate Wochentage Feste|Jede dauert drei Monate.
Arm Bein Kopf|Körperteile|Kleider Krankheiten Organe|Sie gehören zu deinem Körper.
Ball Puppe Kreisel|Spielsachen|Sportarten Möbel Werkzeuge|Kinder spielen damit.
Tante Onkel Cousin|Verwandte|Berufe Haustiere Feste|Sie gehören zur Familie.
Italien Spanien Frankreich|Länder|Städte Kontinente Sprachen|Man findet sie auf der Karte von Europa.`
/** Eigene Rückmeldungen, wo der falsche Oberbegriff nahe liegt */
const NAHE: Record<string, string> = {
  'Werkzeuge Metalle': 'Metall ist das Material. Der Stiel vom Hammer ist oft aus Holz. Was macht man mit allen drei Dingen?',
  'Schmuck Metalle': 'Metall ist das Material. Es gibt auch Ketten aus Holz. Wozu trägt man alle drei Dinge?',
  'Geschirr Getränke': 'Getränke sind zum Trinken. Hier geht es um das, was man auf den Tisch stellt.',
  'Vögel Haustiere': 'Ein Adler lebt nicht bei Menschen im Haus. Was haben alle drei Tiere?',
  'Länder Sprachen': 'Sprachen spricht man, zum Beispiel Italienisch. Hier geht es um Orte.',
  'Berufe Geschäfte': 'Ein Geschäft ist ein Laden, zum Beispiel eine Bäckerei. Hier geht es um Menschen und ihre Arbeit.',
  'Körperteile Organe': 'Organe sind im Körper, zum Beispiel das Herz. Diese drei sieht man von aussen.',
}
/** Drei Wörter | richtige Oberbegriffe | Einzahl | zu weite Oberbegriffe | was alle gemeinsam haben | zwei falsche für die Erklärung */
const OBER2 = `
Tanne Eiche Buche|Bäume|Baum|Pflanzen Gewächse|Sie haben einen Stamm aus Holz.|Blumen Früchte
Sonnenblume Primel Tulpe|Blumen|Blume|Pflanzen Gewächse|Sie haben bunte Blüten.|Bäume Gemüse
Katze Hund Hamster|Haustiere Säugetiere|Haustier|Tiere Lebewesen|Sie leben oft bei Menschen.|Vögel Insekten
Geige Flöte Klavier|Instrumente Musikinstrumente|Instrument|Dinge Sachen|Man macht damit Musik.|Werkzeuge Möbel
Amsel Eule Schwan|Vögel|Vogel|Tiere Lebewesen|Sie haben Federn und einen Schnabel.|Fische Insekten
Karpfen Hai Forelle|Fische|Fisch|Tiere Lebewesen|Sie atmen mit Kiemen.|Vögel Insekten
Mücke Wespe Käfer|Insekten|Insekt|Tiere Lebewesen|Sie haben sechs Beine.|Vögel Fische
Kirsche Apfel Traube|Früchte Obst|Frucht|Lebensmittel Esswaren Nahrungsmittel Nahrung|Man isst sie, und sie schmecken süss.|Gemüse Getränke
Kreis Dreieck Quadrat|Formen Figuren Flächen|Form|Dinge Sachen|Man zeichnet sie im Fach Mathematik.|Zahlen Stifte
Grün Violett Orange|Farben|Farbe|Dinge Sachen|Man kann damit malen.|Formen Blumen
Deutsch Englisch Italienisch|Sprachen Fächer Schulfächer|Sprache|Dinge Sachen|Man kann so miteinander reden.|Städte Berufe
Rom Paris Zürich|Städte|Stadt|Orte Ortschaften|Dort wohnen sehr viele Menschen nahe beieinander.|Kontinente Sprachen
Rhein Aare Reuss|Flüsse|Fluss|Gewässer|Ihr Wasser fliesst bis ins Meer.|Berge Städte
Schweden Portugal Polen|Länder Staaten|Land|Orte Gebiete|Jedes hat eine eigene Fahne und eine Hauptstadt.|Städte Sprachen
Bodensee Zürichsee Genfersee|Seen|See|Gewässer|Man kann darin baden, und das Wasser fliesst kaum.|Flüsse Berge
Afrika Asien Europa|Kontinente Erdteile|Kontinent|Orte Gebiete|Auf jedem liegen viele Länder.|Länder Städte
Weihnachten Ostern Pfingsten|Feste Feiertage|Fest|Tage|Viele Leute haben dann frei und feiern.|Monate Jahreszeiten
Coiffeur Pilotin Gärtner|Berufe|Beruf|Menschen Leute Personen|Man verdient damit Geld.|Verwandte Sportarten
Grippe Masern Angina|Krankheiten|Krankheit|Dinge Sachen|Man bleibt damit im Bett.|Organe Gefühle
Stiefel Sandale Turnschuh|Schuhe|Schuh|Kleider Dinge Sachen|Man trägt sie an den Füssen.|Taschen Möbel
Gold Silber Eisen|Metalle|Metall|Materialien Stoffe|Sie glänzen, und man kann sie schmelzen.|Farben Werkzeuge
Zwei Neun Zwölf|Zahlen|Zahl|Wörter|Man kann damit rechnen.|Formen Farben
Tennis Judo Handball|Sportarten|Sportart|Spiele Hobbys Hobbies|Man bewegt sich dabei viel.|Spielsachen Berufe
Rock Mantel Hose|Kleider Kleidungsstücke Kleidung|Kleid|Dinge Sachen|Man zieht sie an.|Schmuck Taschen`
/** Zwei Oberbegriffe | Karten | Karten | Frage für den Tipp */
const OBER3 = `
Saiteninstrument Blasinstrument|Geige Gitarre|Trompete Flöte|Zupft oder streicht man es, oder bläst man hinein?
Laubbaum Nadelbaum|Eiche Buche|Tanne Föhre|Hat er breite Blätter oder Nadeln?
Frucht Gemüse|Birne Zwetschge|Lauch Kohlrabi|Isst man es süss zum Dessert, oder kocht man es zum Mittagessen?
Fleischfresser Pflanzenfresser|Löwe Wolf|Kuh Reh|Jagt es andere Tiere, oder frisst es Gras?
Säugetier Vogel|Wal Fledermaus|Pinguin Strauss|Trinken die Jungen Milch, oder schlüpfen sie aus einem Ei?
Fisch Säugetier|Hai Forelle|Delfin Seehund|Atmet es unter Wasser, oder muss es an die Luft?
Wintersport Wassersport|Langlauf Skispringen|Rudern Segeln|Braucht man dafür Schnee oder einen See?
Strassenfahrzeug Wasserfahrzeug|Lastwagen Velo|Fähre Kanu|Fährt es auf Rädern, oder schwimmt es?
Stadt Land|Rom London|Norwegen Portugal|Hat es selbst viele Städte, oder ist es eine davon?
Fluss Berg|Aare Rhein|Matterhorn Eiger|Fliesst dort Wasser, oder kann man hinaufsteigen?
Bauberuf Spitalberuf|Maurer Dachdecker|Pfleger Chirurg|Arbeitet diese Person an Häusern oder bei Kranken?
Möbel Elektrogerät|Sofa Kommode|Staubsauger Toaster|Braucht es Strom?
Schmuck Kleidung|Ohrring Halskette|Mantel Socke|Hält es warm, oder trägt man es nur, weil es schön ist?
Getreide Gewürz|Weizen Gerste|Pfeffer Zimt|Macht man Mehl daraus, oder streut man nur wenig davon ins Essen?
Gesicht Bein|Stirn Kinn|Knie Wade|Wo am Körper zeigst du es?
Gefühl Krankheit|Freude Wut|Grippe Masern|Geht man deswegen zum Arzt?
Edelstein Metall|Rubin Smaragd|Silber Kupfer|Ist es bunt und durchsichtig, oder glänzt es wie ein Löffel?
Milchprodukt Fleischprodukt|Joghurt Quark|Salami Schinken|Kommt es von der Kuhmilch oder vom Metzger?
Schreibzeug Werkzeug|Füller Kreide|Bohrer Feile|Schreibt man damit, oder bearbeitet man damit Holz?
Insekt Vogel|Hummel Libelle|Amsel Möwe|Hat es sechs Beine oder Federn?
Reptil Insekt|Eidechse Krokodil|Wespe Heuschrecke|Hat es Schuppen oder sechs Beine?
Fläche Körper|Kreis Quadrat|Würfel Kugel|Ist es flach wie Papier, oder kannst du es in die Hand nehmen?
Blume Baum|Tulpe Nelke|Ahorn Birke|Hat es einen dünnen Stängel oder einen Stamm aus Holz?
Fest Jahreszeit|Ostern Weihnachten|Herbst Frühling|Dauert es ein paar Tage oder drei Monate?`
const OBER_HINWEISE = (s: Schwierigkeit): Roh['hinweise'] => [
  s === 3 ? 'Stell dir jedes Ding genau vor. Worin unterscheiden sie sich?' : 'Was haben alle drei gemeinsam?',
  s === 3 ? 'Beginne mit dem Wort, das du am besten kennst.' : 'Der Oberbegriff passt zu jedem Wort. Prüfe jedes Wort einzeln.',
  'Ein Beispiel mit anderen Wörtern: Teich, Weiher und Bach sind Gewässer.',
]
const dach = (karten: string[], ober: string, an = false): ErkBild => ({ art: 'dach', karten, ober, an })
const dachKarte = (titel: string, karten: string[], ober: string, andere: string[], tipp: string): ErkKarte =>
  wahlKarte(titel, `Welcher Oberbegriff passt zu ${karten.length > 2 ? 'allen drei' : 'beiden'} Wörtern?`, dach(karten, ober), [ober, ...andere].sort(), ober, tipp, `«${ober}» passt zu ${und(karten)}.`)
const gemeinsamKarte = (karten: string[], ober: string, was: string, andere: string[]): ErkKarte =>
  wahlKarte('Gemeinsam', 'Was stimmt für alle drei Wörter?', dach(karten, ober, true), [was, ...andere].sort(), was, 'Prüfe jedes Wort einzeln. Es muss für alle drei stimmen.', was)
/** Zwei Sätze aus anderen Zeilen. Gleiche Sätze und solche, die hier auch stimmen, kommen nicht vor */
const andere = (l: { was: string; ober: string }[], i: number) => {
  const auch: Record<string, string> = { Früchte: 'Gemüse', Gemüse: 'Früchte', Vögel: 'Insekten Haustiere', Haustiere: 'Vögel', Länder: 'Städte Kontinente', Städte: 'Länder', Kontinente: 'Städte Länder', Schuhe: 'Kleider', Schmuck: 'Kleider', Sportarten: 'Spielsachen', Flüsse: 'Seen', Geschirr: 'Besteck', Metalle: 'Farben' }
  return mische(l, i + 5).filter((x) => x.was !== l[i].was && x.ober !== l[i].ober && !(auch[l[i].ober] ?? '').split(' ').includes(x.ober)).slice(0, 2).map((x) => x.was)
}
function oberbegriffe(s: Schwierigkeit): Roh[] {
  if (s === 1) { const l = zeilen(OBER1).map((z) => { const [k, ober, f, was] = z.split('|'); return { k: k.split(' '), ober, f: f.split(' '), was } }); return l.map(({ k, ober, f, was }, i): Roh => ({
    art: 'a1', frage: `${und(k)} sind … Welcher Oberbegriff passt?`, weg: `${und(k)} sind ${ober}.`,
    wahl: [{ text: ober, feedback: '' }, ...f.map((x) => ({ text: x, feedback: NAHE[`${ober} ${x}`] ?? `«${x}» sind zum Beispiel ${BEISPIEL5[x]}. Was haben ${und(k)} gemeinsam?`.replace(/^«(Schmuck|Gemüse|Geschirr|Besteck)» sind/, '«$1» ist') }))],
    hinweise: OBER_HINWEISE(1), schritte: () => [gemeinsamKarte(k, ober, was, andere(l, i)), dachKarte('Der Oberbegriff', k, ober, f.slice(0, 2), 'Das Dach muss über alle drei Wörter passen.')],
  })) }
  if (s === 2) { const l = zeilen(OBER2).map((z) => { const [k, r, ein, weit, was, f] = z.split('|'); return { k: k.split(' '), r: r.split(' '), ober: r.split(' ')[0], ein, weit: weit.split(' '), was, f: f.split(' ') } }); return l.map(({ k, r, ober, ein, weit, was, f }, i): Roh => ({
    art: 'a2', frage: `Schreibe den Oberbegriff zu ${und(k.map((x) => `«${x}»`))}.`, weg: `${und(k)} sind ${ober}.`,
    spiel: { art: 'sFall', satz: `${und(k)} sind □.`, grund: [ober], ohneGrund: true, richtig: [ober], mehr: [r.slice(1)], genau: true, eigen: ['Prüfe jedes Wort: Passt dein Oberbegriff zu allen drei?'],
      verb: [tippListe(r, [[ein, 'Fast. Es sind drei. Schreibe die Mehrzahl.'], ...weit.map((w): [string, string] => [w, 'Das stimmt, aber es geht genauer. Was haben die drei Wörter noch gemeinsam?']), ...k.map((w): [string, string] => [w, 'Das ist eines der drei Wörter. Gesucht ist ein Wort für alle drei.']), [ohneUmlaut(ober), UMLAUTTIPP]])] },
    hinweise: OBER_HINWEISE(2), schritte: () => [gemeinsamKarte(k, ober, was, andere(l, i)), dachKarte('Der Oberbegriff', k, ober, f, 'Das Dach muss über alle drei Wörter passen.')],
  })) }
  return zeilen(OBER3).map((z, i, l): Roh => {
    const [o, x, y, frage] = z.split('|'), [oa, ob] = o.split(' '), a = x.split(' '), b = y.split(' '), alle = i % 2 ? [b[0], a[0], a[1], b[1]] : [a[0], b[0], b[1], a[1]], fremd = l[(i + 9) % l.length].split(' ')[0]
    return {
      art: 'a3', frage: `${oa} oder ${ob}? Lege die Karten in die Körbe.`, weg: `${oa}: ${a.join(', ')}. ${ob}: ${b.join(', ')}.`,
      spiel: { art: 'sKoerbe', koerbe: [oa, ob], karten: alle.map((w) => w.toUpperCase()), richtig: alle.map((w) => (a.includes(w) ? 0 : 1)), tipp: '', tipps: alle.map((w) => `Denke an «${w}»: ${frage}`) },
      hinweise: OBER_HINWEISE(3), schritte: () => [dachKarte('Die ersten zwei', a, oa, [ob, fremd], frage), dachKarte('Die anderen zwei', b, ob, [oa, fremd], frage)],
    }
  })
}

/* ---------- 2. Nach Stärke ordnen ---------- */
/** Die Reihe | Beginne mit … | Frage, wenn zwei Wörter vertauscht sind */
const REIHEN = [`
kalt warm heiss|dem kältesten Wort|Was ist kälter?
klein gross riesig|dem kleinsten Wort|Was ist kleiner?
langsam schnell blitzschnell|dem langsamsten Wort|Was ist langsamer?
leise laut ohrenbetäubend|dem leisesten Wort|Was ist leiser?
jung alt uralt|der jüngsten Person|Wer hat weniger Geburtstage gefeiert?
leer halbvoll voll|dem leersten Glas|In welchem Glas ist weniger?
nie manchmal immer|dem, was am seltensten geschieht|Was geschieht weniger oft?
dunkel dämmrig hell|dem dunkelsten Wort|Wo siehst du weniger?
trocken feucht nass|dem trockensten Wort|Wo hat es weniger Wasser?
hässlich hübsch wunderschön|dem hässlichsten Wort|Was ist weniger schön?
Dorf Stadt Land|dem kleinsten Ort|Was ist kleiner?
Minute Stunde Tag|der kürzesten Zeit|Was dauert weniger lang?
schleichen gehen rennen|dem langsamsten Verb|Wobei bist du langsamer?
Baby Schulkind Grossvater|der jüngsten Person|Wer ist jünger?
Pfütze Teich See|dem kleinsten Gewässer|Wo hat es weniger Wasser?
schlecht gut ausgezeichnet|dem schlechtesten Wort|Was ist weniger gut?
leicht schwierig unlösbar|dem leichtesten Rätsel|Welches Rätsel löst du schneller?
billig teuer unbezahlbar|dem billigsten Preis|Was kostet weniger?
arm reich steinreich|der ärmsten Person|Wer hat weniger Geld?
wach müde todmüde|der wachsten Person|Wer braucht weniger Schlaf?
sauber schmutzig verdreckt|dem saubersten Wort|Was ist sauberer?
satt hungrig ausgehungert|der sattesten Person|Wer hat weniger Hunger?
Brise Wind Sturm|dem schwächsten Wind|Was bläst schwächer?
nieseln regnen schütten|dem schwächsten Regen|Wobei wirst du weniger nass?`, `
flüstern sprechen schreien brüllen|dem leisesten Verb|Was ist leiser?
kalt lauwarm warm heiss|dem kältesten Wort|Was ist kälter?
winzig klein gross riesig|dem kleinsten Wort|Was ist kleiner?
nie selten oft immer|dem, was am seltensten geschieht|Was geschieht weniger oft?
niemand wenige viele alle|der kleinsten Menge|Wo sind es weniger Leute?
Sekunde Minute Stunde Tag|der kürzesten Zeit|Was dauert weniger lang?
Pfütze Teich See Meer|dem kleinsten Gewässer|Wo hat es weniger Wasser?
schleichen gehen rennen rasen|dem langsamsten Verb|Wobei bist du langsamer?
Zimmer Haus Dorf Stadt|dem kleinsten Ort|Was ist kleiner?
Dorf Stadt Land Kontinent|dem kleinsten Ort|Was ist kleiner?
Windstille Brise Wind Sturm|dem schwächsten Wind|Was bläst schwächer?
Baby Schulkind Mutter Urgrossmutter|der jüngsten Person|Wer ist jünger?
furchtbar schlecht gut ausgezeichnet|dem schlechtesten Wort|Was ist weniger gut?
trocken feucht nass klatschnass|dem trockensten Wort|Wo hat es weniger Wasser?
leer halbvoll voll überfüllt|dem leersten Bus|In welchem Bus sind weniger Leute?
stockdunkel dämmrig hell grell|dem dunkelsten Wort|Wo hat es weniger Licht?
kinderleicht einfach schwierig unlösbar|dem leichtesten Rätsel|Welches Rätsel löst du schneller?
gratis billig teuer unbezahlbar|dem billigsten Preis|Was kostet weniger?
bettelarm arm reich steinreich|der ärmsten Person|Wer hat weniger Geld?
hellwach wach müde todmüde|der wachsten Person|Wer braucht weniger Schlaf?
blitzsauber sauber schmutzig verdreckt|dem saubersten Wort|Was ist sauberer?
lautlos leise laut ohrenbetäubend|dem leisesten Wort|Was ist leiser?
Tag Woche Monat Jahr|der kürzesten Zeit|Was dauert weniger lang?
Wort Satz Kapitel Buch|dem kürzesten Text|Was ist kürzer?`, `
eiskalt kühl lauwarm warm heiss|dem kältesten Wort|Was ist kälter?
winzig klein mittelgross gross riesig|dem kleinsten Wort|Was ist kleiner?
nie selten manchmal oft immer|dem, was am seltensten geschieht|Was geschieht weniger oft?
niemand wenige einige viele alle|der kleinsten Menge|Wo sind es weniger Leute?
Sekunde Minute Stunde Tag Woche|der kürzesten Zeit|Was dauert weniger lang?
Tag Woche Monat Jahr Jahrhundert|der kürzesten Zeit|Was dauert weniger lang?
Tropfen Pfütze Teich See Meer|dem wenigsten Wasser|Wo hat es weniger Wasser?
stehen schleichen gehen rennen rasen|dem langsamsten Verb|Wobei bist du langsamer?
Zimmer Wohnung Haus Dorf Stadt|dem kleinsten Ort|Was ist kleiner?
Dorf Stadt Kanton Land Kontinent|dem kleinsten Ort|Was ist kleiner?
Windstille Brise Wind Sturm Orkan|dem schwächsten Wind|Was bläst schwächer?
Baby Kindergartenkind Schulkind Mutter Urgrossmutter|der jüngsten Person|Wer ist jünger?
furchtbar schlecht mittelmässig gut ausgezeichnet|dem schlechtesten Wort|Was ist weniger gut?
staubtrocken trocken feucht nass klatschnass|dem trockensten Wort|Wo hat es weniger Wasser?
leer viertelvoll halbvoll voll überfüllt|dem leersten Bus|In welchem Bus sind weniger Leute?
stockdunkel dunkel dämmrig hell grell|dem dunkelsten Wort|Wo hat es weniger Licht?
kinderleicht leicht mittelschwer schwierig unlösbar|dem leichtesten Rätsel|Welches Rätsel löst du schneller?
bettelarm arm wohlhabend reich steinreich|der ärmsten Person|Wer hat weniger Geld?
schweigen flüstern sprechen rufen brüllen|dem leisesten Verb|Was ist leiser?
Buchstabe Wort Satz Kapitel Buch|dem kürzesten Text|Was ist kürzer?
Morgen Mittag Nachmittag Abend Nacht|der frühesten Zeit|Was kommt früher am Tag?
vorgestern gestern heute morgen übermorgen|dem frühesten Tag|Was kommt früher?
Kindergarten Primarschule Sekundarschule Lehre Beruf|dem, was zuerst kommt|Was kommt früher im Leben?
Sandkorn Kieselstein Felsblock Hügel Berg|dem kleinsten Ding|Was ist kleiner?`]
const REIHEN_HINWEISE: Roh['hinweise'] = ['Suche zuerst das erste und das letzte Wort der Reihe.', 'Vergleiche immer zwei Wörter miteinander. Tausche sie, wenn die Reihenfolge nicht stimmt.', 'Ein Beispiel mit anderen Wörtern: Ast, Baum, Wald. Jedes Wort ist grösser als das vorherige.']
function nachStaerke(s: Schwierigkeit): Roh[] {
  return zeilen(REIHEN[s - 1]).map((z, i): Roh => {
    const [r, start, frage] = z.split('|'), w = r.split(' '), n = w.length
    /* Feste, aber je nach Zeile andere Mischung, die nie schon geordnet und nie genau umgekehrt ist */
    const plan = { 3: [[2, 0, 1], [1, 0, 2], [1, 2, 0], [0, 2, 1]], 4: [[2, 0, 3, 1], [1, 3, 0, 2], [3, 1, 0, 2], [2, 3, 1, 0]], 5: [[4, 1, 0, 3, 2], [2, 0, 4, 1, 3], [3, 1, 4, 0, 2], [1, 4, 2, 0, 3]] }[n as 3 | 4 | 5][i % 4], karten = plan.map((k) => w[k])
    const treppe = (da: number[], neu: number[]): ErkBild => ({ art: 'treppe', stufen: w, da, neu })
    const mittlere = w.slice(1, -1)
    return {
      art: `b${s}`, frage: `Ordne die Wörter. Beginne mit ${start}.`, weg: `${gross(w.join(', '))}.`,
      spiel: { art: 'sPlan', plan: w.map(() => 0), karten, arten: w.map(() => 0), loesungen: [w.map((x) => karten.indexOf(x))], treppe: frage },
      hinweise: REIHEN_HINWEISE,
      schritte: () => [
        wahlKarte('Die unterste Stufe', `Beginne mit ${start}. Was kommt ganz nach unten?`, treppe([], [0]), karten, w[0], frage, `«${gross(w[0])}» steht ganz unten.`),
        wahlKarte('Die oberste Stufe', 'Was kommt ganz nach oben?', treppe([0], n === 3 ? [1, 2] : [n - 1]), karten.filter((x) => x !== w[0]), w[n - 1], 'Gesucht ist das andere Ende der Reihe.', n === 3 ? `«${gross(w[2])}» steht ganz oben, «${w[1]}» dazwischen.` : `«${gross(w[n - 1])}» steht ganz oben.`),
        ...(n > 3 ? [wahlKarte('Dazwischen', 'Was kommt auf die zweite Stufe?', treppe([0, n - 1], mittlere.map((_, k) => k + 1)), karten.filter((x) => mittlere.includes(x)), w[1], frage, `Die Reihe heisst: ${w.join(', ')}.`)] : []),
      ],
    }
  })
}

/* ---------- 3. Das treffende Verb ---------- */
/** «Wer stampft, …» für die Rückmeldung zu einem falschen Verb */
const WER3 = paare(`
stampft=tritt fest auf und macht Lärm
rast=ist sehr schnell
stolpert=fällt fast hin
schleicht=ist leise und langsam
tanzt=bewegt sich zur Musik
kriecht=bewegt sich ganz nah am Boden
parkiert=bleibt mit dem Auto stehen
hält=bleibt stehen
rennt=ist schnell unterwegs
hüpft=macht kleine Sprünge
springt=ist kurz in der Luft
fliegt=ist in der Luft
hinkt=kann mit einem Bein nicht gut gehen
stürmt=rennt mit viel Kraft los
flieht=rennt vor einer Gefahr weg
spaziert=geht gemütlich
winkt=bewegt die Hand zum Gruss
brüllt=ist sehr laut
ruft=ist laut
singt=macht mit der Stimme Musik
flüstert=ist ganz leise
murmelt=ist leise und schwer zu verstehen
schweigt=sagt gar nichts
kichert=lacht leise
jubelt=freut sich laut
pfeift=macht mit den Lippen einen Ton
schluchzt=weint
jammert=ist unzufrieden
gähnt=ist müde
leckt=braucht nur die Zunge
saugt=braucht nur die Lippen
schluckt=braucht keine Zähne
niest=macht «hatschi»
schnarcht=schläft und atmet dabei laut
träumt=schläft ganz still
bellt=macht «wau»
winselt=hat Angst oder Schmerzen
wedelt=bewegt den Schwanz und freut sich`)
/** Dasselbe für Dinge: «Was donnert, …» */
const WAS3 = paare(`
donnert=macht grossen Lärm
tropft=ist nass
klappert=macht Lärm
spritzt=kommt mit viel Kraft heraus
sprudelt=kommt mit viel Kraft heraus
schiesst=ist sehr schnell
säuselt=tönt sanft und leise
funkelt=glänzt im Licht
duftet=riecht gut
knurrt=tönt wie ein böser Hund
brüllt=tönt sehr laut`)
/** Satz | treffendes Verb | falsche Verben | Wort, das hilft | zwei andere Wörter aus dem Satz */
const TREFFEND1 = `
Die Katze □ leise zur Maus.|schleicht|stampft rast stolpert|leise|Katze Maus
Der wütende Bub □ durch das Zimmer.|stampft|schleicht tanzt kriecht|wütende|Bub Zimmer
Der Rennfahrer □ mit viel Tempo ins Ziel.|rast|schleicht parkiert spaziert|Tempo|Rennfahrer viel
Die Frau □ mit dem kranken Bein über die Strasse.|hinkt|rennt hüpft tanzt|kranken|Frau Strasse
Das Baby □ auf Händen und Knien zum Ball.|kriecht|rennt springt fliegt|Knien|Baby Ball
Der Frosch □ mit vielen Sprüngen zum Teich.|hüpft|kriecht schleicht hinkt|Sprüngen|Frosch Teich
Die Familie □ gemütlich durch den Park.|spaziert|rast stürmt flieht|gemütlich|Familie Park
Der Dieb □ ängstlich vor der Polizei.|flieht|spaziert tanzt winkt|ängstlich|Dieb vor
Lea □ Tim ganz leise etwas ins Ohr.|flüstert|brüllt ruft singt|leise|Tim etwas
Der Trainer □ sehr laut über den Platz.|brüllt|flüstert murmelt schweigt|laut|Trainer Platz
Opa □ leise und undeutlich in seinen Bart.|murmelt|ruft singt brüllt|undeutlich|Opa Bart
Das traurige Kind □ in sein Kissen.|schluchzt|kichert jubelt pfeift|traurige|Kind Kissen
Der glückliche Fan □ über das Tor.|jubelt|schluchzt jammert gähnt|glückliche|Fan Tor
Der müde Tim □ hinter der Hand.|gähnt|jubelt brüllt pfeift|müde|Tim Hand
Emma □ heimlich über den Witz.|kichert|schluchzt brüllt jammert|Witz|Emma den
Der Hase □ mit kleinen Bissen am Rüebli.|knabbert|leckt saugt schluckt|Bissen|Hase am
Mia □ neugierig durch das Schlüsselloch.|späht|niest schnarcht gähnt|neugierig|Mia das
Der Vater schläft und □ dabei laut.|schnarcht|flüstert träumt schweigt|laut|Vater und
Der Stern □ hell am Himmel.|funkelt|donnert tropft klappert|hell|Stern am
Das Wasser □ langsam aus dem Hahn.|tropft|spritzt sprudelt schiesst|langsam|Wasser Hahn
Der dürre Ast □ laut und bricht ab.|knackt|säuselt funkelt duftet|laut|dürre und
Die Biene □ leise um die Blume.|summt|bellt knurrt brüllt|leise|Biene Blume
Der böse Hund □ und zeigt die Zähne.|knurrt|winselt wedelt gähnt|böse|Hund und
Nina □ vorsichtig über den schmalen Balken.|balanciert|rast stampft stürmt|vorsichtig|Nina den`
/** Alter Satz | altes Verb | neuer Satz | richtige Verben mit gleichem Anfang | Grundform | Bedeutung | Wort, das hilft | zwei andere Wörter | zwei falsche Verben */
const TREFFEND2 = `
Lea sagt Tim leise etwas ins Ohr.|sagt|Lea □ Tim etwas ins Ohr.|flüstert|flüstern|leise sprechen|leise|Tim etwas|ruft singt
Der Dieb geht leise ums Haus.|geht|Der Dieb □ ums Haus.|schleicht|schleichen|leise gehen|leise|Dieb Haus|rennt tanzt
Das Auto fährt viel zu schnell vorbei.|fährt|Das Auto □ vorbei.|rast rauscht|rasen|sehr schnell fahren|schnell|Auto vorbei|parkiert hält
Der Mann sagt laut: «Halt!»|sagt|Der Mann □: «Halt!»|ruft|rufen|laut sprechen|laut|Mann der|flüstert murmelt
Das Kind lacht leise hinter der Hand.|lacht|Das Kind □ hinter der Hand.|kichert|kichern|leise lachen|leise|Kind Hand|weint brüllt
Der Hase isst das Rüebli mit kleinen Bissen.|isst|Der Hase □ am Rüebli.|knabbert|knabbern|mit kleinen Bissen essen|kleinen|Hase Rüebli|leckt saugt
Das Mädchen geht ganz schnell zum Bus.|geht|Das Mädchen □ zum Bus.|rennt rast|rennen|sehr schnell gehen|schnell|Mädchen Bus|schleicht hinkt
Der Spieler geht mit dem kranken Fuss vom Platz.|geht|Der Spieler □ vom Platz.|hinkt humpelt|hinken|mit einem kranken Fuss gehen|kranken|Spieler Platz|rennt tanzt
Das Baby geht auf Händen und Knien zum Ball.|geht|Das Baby □ zum Ball.|krabbelt kriecht|krabbeln|auf Händen und Knien gehen|Knien|Baby Ball|rennt springt
Paul schaut lange auf den Bildschirm.|schaut|Paul □ auf den Bildschirm.|starrt stiert|starren|lange auf die gleiche Stelle schauen|lange|Paul Bildschirm|blinzelt zwinkert
Oma schläft und atmet dabei laut.|schläft|Oma □.|schnarcht|schnarchen|im Schlaf laut atmen|laut|Oma und|träumt flüstert
Das Kind weint sehr laut.|weint|Das Kind □.|heult|heulen|laut weinen|laut|Kind das|kichert lächelt
Das Wasser läuft ganz langsam aus dem Hahn.|läuft|Das Wasser □ aus dem Hahn.|tropft tröpfelt|tropfen|in kleinen Mengen herausfallen|langsam|Wasser Hahn|spritzt schiesst
Die Familie geht gemütlich durch den Wald.|geht|Die Familie □ durch den Wald.|spaziert schlendert streift|spazieren|gemütlich gehen|gemütlich|Familie Wald|rennt flieht
Der Hund macht laut «Wau!».|macht|Der Hund □.|bellt|bellen|«Wau!» machen|Wau|Hund laut|miaut grunzt
Die Katze macht leise «Miau».|macht|Die Katze □.|miaut mauzt|miauen|«Miau» machen|Miau|Katze leise|bellt grunzt
Mia wirft den Ball mit aller Kraft weg.|wirft|Mia □ den Ball weg.|schleudert schmeisst schiesst|schleudern|mit viel Kraft werfen|Kraft|Mia Ball|trägt rollt
Das Kind nimmt die Mutter fest in die Arme.|nimmt|Das Kind □ die Mutter.|umarmt umschlingt|umarmen|fest in die Arme nehmen|Arme|Kind Mutter|schubst ruft
Ben trinkt nur ganz wenig vom Tee.|trinkt|Ben □ am Tee.|nippt|nippen|nur ganz wenig trinken|wenig|Ben Tee|schlürft kaut
Das Kind schreibt unordentlich auf das Blatt.|schreibt|Das Kind □ auf das Blatt.|kritzelt krakelt|kritzeln|unordentlich schreiben|unordentlich|Kind Blatt|tippt malt
Die Lampe leuchtet immer wieder ganz kurz.|leuchtet|Die Lampe □.|blinkt blitzt|blinken|immer wieder kurz leuchten|kurz|Lampe die|brennt fehlt
Jan fragt sehr lange nach einem Eis.|fragt|Jan □ um ein Eis.|bettelt bittet|betteln|immer wieder um etwas fragen|lange|Jan Eis|dankt singt
Der Affe geht mit Händen und Füssen den Baum hinauf.|geht|Der Affe □ den Baum hinauf.|klettert kraxelt|klettern|mit Händen und Füssen hinaufsteigen|Händen|Affe Baum|hinkt schleicht
Tim sagt nicht die Wahrheit.|sagt|Tim □.|lügt|lügen|etwas Falsches erzählen|nicht|Tim die|schweigt flüstert`
/** Buchstabe | Satz | Verb | Hilfe im Satz. Darunter die Texte: immer drei Sätze, in denen jedes Verb nur an einen Platz passt */
const SAETZE3: { statt: string; da: string; texte: string; fremd: [string, string][] }[] = [
  { statt: 'ging', da: `
a|Der Dieb □ leise ums Haus.|schlich|leise
b|Lena war zu spät und □ schnell zum Bus.|rannte|schnell
c|Mit dem wunden Fuss □ Tim vom Platz.|hinkte|wunden Fuss
d|Das Baby □ auf Händen und Knien zum Ball.|krabbelte|Händen und Knien
e|Der wütende Bub □ laut die Treppe hinauf.|stampfte|wütende
f|Am Sonntag □ Oma gemütlich durch den Park.|spazierte|gemütlich
g|Der Affe □ auf den höchsten Ast.|kletterte|höchsten Ast
h|Der Frosch □ mit einem Satz ins Wasser.|hüpfte|mit einem Satz
i|Auf dem schmalen Balken □ Nina ganz vorsichtig.|balancierte|schmalen Balken
j|Im tiefen Schnee □ der Wanderer mühsam bergauf.|stapfte|tiefen Schnee
k|Die Forelle □ durch den See.|schwamm|Forelle
l|Zur Musik □ das Paar durch den Saal.|tanzte|Musik`, texte: 'abc def gkl hij akl bdg ceh fjk', fremd: [['flog', 'Wer flog, war in der Luft. Das passt in keinen Satz.'], ['ritt', 'Wer ritt, sass auf einem Pferd. Das passt in keinen Satz.']] },
  { statt: 'sagte', da: `
a|«Psst, das Baby schläft», □ Mama.|flüsterte|Psst
b|«Tor! Wir haben gewonnen!», □ Ben.|jubelte|gewonnen
c|«Wie spät ist es?», □ Lea.|fragte|?
d|«Es ist genau acht Uhr», □ Papa.|antwortete|Es ist genau acht Uhr
e|«Hilfe, ich falle!», □ Tim.|schrie|Hilfe
f|«Mein Bauch tut so weh», □ Ida.|jammerte|tut so weh
g|«Ich bin der Beste von allen», □ Paul.|prahlte|der Beste
h|«Bitte, bitte, kauf mir ein Eis», □ Mia.|bettelte|Bitte, bitte
i|«Das war ich nicht», □ der Dieb.|log|der Dieb
j|«Achtung, die Strasse ist glatt», □ der Vater.|warnte|Achtung
k|«Zuerst nimmst du zwei Eier», □ der Koch.|erklärte|Zuerst nimmst du
l|«Ich habe die Vase zerbrochen», □ Nina leise.|gestand|zerbrochen`, texte: 'abc cde fgj hkb bfc ghj ibj lge', fremd: [['sang', 'Wer sang, machte Musik. Das passt in keinen Satz.'], ['las', 'Wer las, hatte ein Buch in der Hand. Das passt in keinen Satz.']] },
  { statt: 'tönte', da: `
a|Der Hund □ laut vor der Tür.|bellte|Hund
b|Die Biene □ neben der Blume.|summte|Biene
c|Das Feuer □ gemütlich im Ofen.|knisterte|Feuer
d|Der Donner □ über den Bergen.|grollte|Donner
e|Die alte Tür □ beim Öffnen.|quietschte|alte Tür
f|Das Geschirr □ in der Küche.|klapperte|Geschirr
g|Die Glocke □ im Kirchturm.|läutete|Glocke
h|Die Schlange □ gefährlich.|zischte|Schlange
i|Der Löwe □ in der Steppe.|brüllte|Löwe
j|Das Schwein □ im Stall.|grunzte|Schwein
k|Der Wecker □ um sechs Uhr.|klingelte|Wecker
l|Der Regen □ auf dem Dach.|prasselte|Regen`, texte: 'abc dek ael bfi hjg ikl fgj dbh', fremd: [['miaute', 'Nur eine Katze miaute. Im Text kommt keine vor.'], ['wieherte', 'Nur ein Pferd wieherte. Im Text kommt keines vor.']] },
]
const VERB_HINWEISE: Roh['hinweise'] = ['Welche Wörter im Satz sagen, wie etwas geschieht?', 'Mache es vor: Bewege dich oder sprich so wie im Satz. Wie heisst das?', 'Ein Beispiel mit anderen Wörtern: Statt «Er isst gierig» sagt man «Er verschlingt das Essen».']
const hilftKarte = (satz: string, wort: string, zwei: string[], tipp: string): ErkKarte =>
  wahlKarte('Ein Wort hilft', 'Welches Wort im Satz hilft dir am meisten?', { art: 'bedeutung', modus: 'finden', satz: satz.split(wort) as [string, string], alt: wort, neu: '' }, [wort, ...zwei].sort(), wort, tipp, `«${wort}» hilft dir.`)
function treffendesVerb(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(TREFFEND1).map((z): Roh => {
    const [satz, r, f, wie, zwei] = z.split('|'), falsch = f.split(' '), ding = /Stern|Wasser|Ast|Biene/.test(satz)
    const tipp = (w: string) => `${ding && WAS3[w] ? `Was ${w}, ${WAS3[w]}` : `Wer ${w}, ${WER3[w]}`}. Im Satz steht «${wie}».`
    return {
      art: 'c1', frage: `«${satz.replace('□', '…')}» Welches Verb passt am besten?`, weg: satzMit(satz, r),
      wahl: [{ text: r, feedback: '' }, ...falsch.map((w) => ({ text: w, feedback: tipp(w) }))], hinweise: VERB_HINWEISE,
      schritte: () => [hilftKarte(satz.replace('□', '…'), wie, zwei.split(' '), 'Welches Wort zeigt, wie es geschieht?'),
        wahlKarte('Das treffende Verb', `Welches Verb passt zu «${wie}»?`, bild('ersetzen', satz, '?', r), [r, ...falsch.slice(0, 2)].sort(), r, `Stell es dir vor. Im Satz steht «${wie}».`, satzMit(satz, r))],
    }
  })
  if (s === 2) return zeilen(TREFFEND2).map((z): Roh => {
    const [alter, alt, satz, rr, inf, sinn, wie, zwei, f] = z.split('|'), r = rr.split(' '), falsch = f.split(' ')
    return {
      art: 'c2', frage: `Welches Verb sagt es genauer als «${alt}»? Es beginnt mit «${r[0][0]}».`, weg: satzMit(satz, r[0]),
      spiel: { art: 'sFall', oben: alter, unter: alt, satz, grund: [alt], ohneGrund: true, richtig: [r[0]], mehr: [r.slice(1)], eigen: [`Gesucht ist ein Verb mit «${r[0][0]}» am Anfang. Es heisst: ${sinn}.`],
        verb: [tippListe(r, [[alt, 'Das ist noch das alte Verb. Suche ein genaueres.'], [inf, 'Fast. Passe das Verb an den Satz an.'], [ohneUmlaut(r[0]), UMLAUTTIPP], ...falsch.map((x): [string, string] => [x, `Mit «${x}» bedeutet der Satz etwas anderes.`])])] },
      hinweise: VERB_HINWEISE, schritte: () => [hilftKarte(alter, wie, zwei.split(' '), `Welches Wort zeigt genauer, was mit «${alt}» gemeint ist?`), wahlKarte('Das treffende Verb', `Welches Verb heisst: ${sinn}?`, bild('ersetzen', satz, alt, r[0]), [r[0], ...falsch].sort(), r[0], 'Mache es vor. Wie heisst das?', satzMit(satz, r[0]))],
    }
  })
  return SAETZE3.flatMap(({ statt, da, texte, fremd }) => {
    const alle = Object.fromEntries(zeilen(da).map((z) => { const [k, satz, verb, hilft] = z.split('|'); return [k, { satz, verb, hilft }] }))
    return texte.split(' ').map((t, i): Roh => {
      const drei = [...t].map((k) => alle[k]), extra = fremd[i % 2], karten = mische([drei[1].verb, extra[0], drei[2].verb, drei[0].verb], i), wo = ['ersten', 'zweiten', 'dritten']
      return {
        art: 'c3', frage: `Hier stand dreimal «${statt}». Setze treffende Verben ein. Eine Karte bleibt übrig.`, weg: drei.map((x) => satzMit(x.satz, x.verb)).join(' '),
        spiel: { art: 'sPlan', satz: drei.map((x) => x.satz).join('\n'), plan: [0, 0, 0], karten, arten: [0, 0, 0, 0], loesungen: [drei.map((x) => karten.indexOf(x.verb))], fallen: karten.map((k) => (k === extra[0] ? extra[1] : '')),
          feldTipps: drei.map((x, k) => (x.hilft === '?' ? `Prüfe den ${wo[k]} Satz: Welches Zeichen steht am Schluss?` : `Prüfe den ${wo[k]} Satz: «${x.hilft}» hilft dir.`)) },
        hinweise: VERB_HINWEISE,
        schritte: () => drei.map((x, k) => wahlKarte(`Der ${['erste', 'zweite', 'dritte'][k]} Satz`, `Welches Verb ist genauer als «${statt}»?`, bild('ersetzen', x.satz, statt, x.verb), drei.map((y) => y.verb).sort(), x.verb, x.hilft === '?' ? 'Welches Zeichen steht am Schluss?' : `Im Satz hilft dir «${x.hilft}».`, satzMit(x.satz, x.verb))),
      }
    })
  })
}

/* ---------- 4. Was ist genau gemeint? ---------- */
/** Verb | Bedeutung | Satz | B Bewegung, G Geräusch, A Augen | Gruppe: Diese Verben sind sich zu ähnlich und stehen nie zusammen */
const GENAU1 = `
stolpert|fällt fast hin|Tim stolpert über den Stein.|B|
schnarcht|macht beim Schlafen Lärm|Opa schnarcht im Sessel.|G|
starrt|schaut lange auf die gleiche Stelle|Ben starrt auf die Wand.|A|x
flieht|rennt vor einer Gefahr weg|Das Reh flieht in den Wald.|B|t
flüstert|spricht ganz leise|Lea flüstert in der Bibliothek.|G|l
klettert|steigt mit Händen und Füssen hinauf|Das Kind klettert auf den Baum.|B|
kichert|lacht leise und hoch|Emma kichert hinter der Hand.|G|l
hinkt|geht mit einem kranken Bein|Der Spieler hinkt vom Platz.|B|g
blinzelt|schliesst und öffnet schnell die Augen|Mia blinzelt in der Sonne.|A|z
brüllt|schreit sehr laut|Der Trainer brüllt über den Platz.|G|j
balanciert|hält auf einem schmalen Weg das Gleichgewicht|Nina balanciert über den Balken.|B|g
schluchzt|weint und holt dabei laut Luft|Das Kind schluchzt in sein Kissen.|G|
kriecht|bewegt sich auf dem Bauch oder auf den Knien|Der Hund kriecht unter das Bett.|B|g
niest|macht plötzlich «hatschi»|Papa niest in sein Taschentuch.|G|
späht|schaut heimlich und ganz genau|Der Dieb späht durch das Fenster.|A|x
hüpft|macht viele kleine Sprünge|Der Hase hüpft über die Wiese.|B|
murmelt|spricht leise und undeutlich|Opa murmelt in seinen Bart.|G|l
rast|bewegt sich viel zu schnell|Das Auto rast durch das Dorf.|B|t
jubelt|schreit vor Freude|Der Fan jubelt über das Tor.|G|j
winkt|bewegt die Hand zum Gruss|Oma winkt am Bahnhof.|B|
zwinkert|schliesst kurz ein Auge als Zeichen|Lea zwinkert ihrem Bruder zu.|A|z
pfeift|macht mit spitzen Lippen einen Ton|Der Bub pfeift ein Lied.|G|
taumelt|geht schwankend, als wäre ihm schwindlig|Nach dem Karussell taumelt Tim über den Platz.|B|g
schmatzt|isst mit lauten Geräuschen|Das Ferkel schmatzt am Trog.|G|`
/** «Wer nickt, …»: kurze Bedeutung zu jedem Verb, für die Rückmeldungen bei mittel und schwer */
export const WER5 = paare(`
backen=Wer backt, braucht einen Ofen
blinzeln=Wer blinzelt, schliesst die Augen immer wieder ganz kurz
brüllen=Wer brüllt, ist sehr laut
drücken=Wer drückt, braucht Kraft
flitzen=Wer flitzt, ist sehr schnell
flüstern=Wer flüstert, ist ganz leise
grinsen=Wer grinst, verzieht nur das Gesicht
halten=Wer etwas nur hält, bleibt dabei stehen
hinken=Wer hinkt, geht mit einem kranken Bein
horchen=Wer horcht, braucht die Ohren
hüpfen=Wer hüpft, macht kleine Sprünge
jammern=Wer jammert, ist unzufrieden
jubeln=Wer jubelt, freut sich laut
kauen=Wer kaut, braucht die Zähne
keuchen=Wer keucht, ist wach und atmet viele Male schnell
kichern=Wer kichert, lacht leise
klatschen=Wer klatscht, schlägt die Hände zusammen
klettern=Wer klettert, steigt hinauf
klopfen=Wer klopft, schlägt mit der Hand
kosten=Wer kostet, braucht den Mund
kratzen=Wer kratzt, braucht die Fingernägel
kriechen=Wer kriecht, bewegt sich auf dem Bauch oder auf den Knien
lachen=Wer lacht, freut sich
lauschen=Wer lauscht, braucht die Ohren
lecken=Wer leckt, braucht die Zunge
lesen=Wer liest, braucht nur die Augen
loben=Wer lobt, sagt etwas Gutes über andere
lächeln=Wer lächelt, macht kein Geräusch
malen=Wer malt, macht ein Bild
murmeln=Wer murmelt, ist leise und schwer zu verstehen
nicken=Wer nickt, bewegt nur den Kopf
niesen=Wer niest, macht «hatschi»
nippen=Wer nippt, trinkt nur ganz wenig
pfeifen=Wer pfeift, macht die Lippen spitz
prahlen=Wer prahlt, lobt sich selbst
rasen=Wer rast, ist viel zu schnell
rennen=Wer rennt, ist schnell
rufen=Wer ruft, ist laut
rutschen=Wer rutscht, macht keine Schritte
rühren=Wer rührt, braucht einen Löffel
saugen=Wer saugt, braucht die Lippen
sausen=Wer saust, ist sehr schnell
schieben=Wer schiebt, trägt nichts
schleichen=Wer schleicht, ist leise und will nicht gehört werden
schlendern=Wer schlendert, hat viel Zeit
schlucken=Wer schluckt, macht das fast ohne Geräusch
schlürfen=Wer schlürft, macht beim Trinken Lärm
schnarchen=Wer schnarcht, schläft
schneiden=Wer schneidet, braucht ein Messer
schnuppern=Wer schnuppert, braucht die Nase
schweigen=Wer schweigt, sagt nichts
schütten=Wer schüttet, leert viel auf einmal aus
seufzen=Wer seufzt, atmet nur einmal laut aus
singen=Wer singt, hat den Mund offen
stampfen=Wer stampft, macht mit den Füssen Lärm
starren=Wer starrt, schaut lange auf eine Stelle
strahlen=Wer strahlt, sieht sehr glücklich aus
summen=Wer summt, macht eine Melodie
tanzen=Wer tanzt, bewegt sich zur Musik
tippen=Wer tippt, schreibt mit einer Tastatur
träumen=Wer träumt, schläft ganz still
tuscheln=Wer tuschelt, spricht leise mit jemandem
weinen=Wer weint, ist oft traurig
werfen=Wer wirft, lässt etwas los
winken=Wer winkt, bewegt die Hand
zwinkern=Wer zwinkert, schliesst kurz ein Auge`)
/** Frage | Frage für ein einzelnes Verb | drei Aufgaben: passende Verben / unpassende Verben */
const GENAU2 = `
Was kann man hören?|Kann man es hören?|kichern seufzen/grinsen nicken;schnarchen niesen husten/lächeln;schmatzen klatschen/winken zwinkern
Wobei ist man langsam?|Ist man dabei langsam?|schleichen schlendern/rennen rasen;trödeln bummeln spazieren/flitzen;kriechen schlendern/sausen flitzen
Was macht man mit dem Mund?|Braucht man dafür den Mund?|kauen pfeifen/winken blinzeln;küssen flüstern schlürfen/klatschen;lecken schmatzen/stampfen nicken
Was macht man mit den Augen?|Braucht man dafür die Augen?|blinzeln starren/nicken horchen;zwinkern gucken spähen/schnuppern;starren zwinkern/kauen lauschen
Was macht man mit den Händen?|Braucht man dafür die Hände?|klatschen winken/stampfen nicken;kneten streicheln tippen/hinken;kritzeln kneten/summen blinzeln
Was macht man mit den Beinen?|Braucht man dafür die Beine?|stampfen hinken/winken nicken;rennen hüpfen schleichen/klatschen;hüpfen schlendern/zwinkern kauen
Welche Verben zeigen, dass jemand traurig ist?|Ist man dabei traurig?|weinen schluchzen/jubeln kichern;trauern heulen weinen/strahlen;schluchzen trauern/lachen strahlen
Was ist laut?|Ist es laut?|brüllen schreien/flüstern schleichen;kreischen poltern brüllen/murmeln;schreien poltern/tuscheln nippen`
/** Beschreibung | Verb | falsche Verben | Merkmale | falsches Verb der Erklärung und das Merkmal, das bei ihm nicht stimmt */
const GENAU3 = `
Mit geschlossenem Mund leise eine Melodie machen|summen|singen pfeifen brüllen|Der Mund ist zu.;Es ist leise.;Es gibt eine Melodie.|singen 0
Langsam und ohne Ziel durch die Stadt gehen|schlendern|rennen schleichen klettern|Man geht zu Fuss.;Es ist langsam.|rennen 1
So leise gehen, dass niemand etwas hört|schleichen|stampfen schlendern hüpfen|Man geht zu Fuss.;Man hört nichts.|stampfen 1
Etwas Schweres mit viel Mühe tragen|schleppen|schieben werfen halten|Es ist schwer.;Man trägt es.|schieben 1
Nur ganz kleine Schlucke trinken|nippen|schlürfen kauen schütten|Man trinkt etwas.;Es ist nur wenig.|schlürfen 1
Suppe so essen, dass man es laut hört|schlürfen|nippen kauen schlucken|Es ist flüssig.;Man hört es laut.|nippen 1
Mit den Zähnen viele kleine Stücke abbeissen|knabbern|lecken saugen schlucken|Man braucht die Zähne.;Die Stücke sind klein.|lecken 0
Lange auf eine Stelle schauen, ohne die Augen zu schliessen|starren|blinzeln zwinkern lauschen|Man braucht die Augen.;Die Augen bleiben offen.|blinzeln 1
Kurz ein Auge schliessen, um ein Zeichen zu geben|zwinkern|starren nicken winken|Man braucht ein Auge.;Es ist ein Zeichen.|winken 0
Leise und undeutlich vor sich hin sprechen|murmeln|rufen singen schweigen|Man spricht.;Es ist leise.|rufen 1
Jemandem ganz leise etwas ins Ohr sagen|flüstern|rufen schweigen jubeln|Man sagt etwas.;Es ist leise.|schweigen 0
Leise und hoch lachen, oft hinter der Hand|kichern|grinsen brüllen weinen|Man freut sich.;Man hört es.|grinsen 1
Vor Freude laut rufen|jubeln|jammern flüstern grinsen|Man freut sich.;Man ist laut.|grinsen 1
Lange davon reden, dass einem etwas weh tut|jammern|jubeln prahlen loben|Man redet.;Man ist unzufrieden.|prahlen 1
Laut erzählen, wie gut man selbst ist|prahlen|jammern loben schweigen|Man sagt etwas Gutes.;Es geht um einen selbst.|loben 1
Schnell und unordentlich mit einem Stift schreiben|kritzeln|malen tippen lesen|Man schreibt.;Man braucht einen Stift.|tippen 1
Mit einem kranken Bein gehen|hinken|hüpfen rennen klettern|Man geht zu Fuss.;Ein Bein tut weh.|rennen 1
Mit grossen Schritten durch den tiefen Schnee gehen|stapfen|tanzen rutschen kriechen|Es hat Schnee.;Man macht grosse Schritte.|rutschen 1
Im Schlaf laut atmen|schnarchen|träumen keuchen flüstern|Man schläft.;Man hört es.|träumen 1
Nach dem Rennen schnell und laut atmen|keuchen|schnarchen seufzen pfeifen|Man ist wach.;Man atmet schnell und laut.|schnarchen 0
Einmal lang und hörbar ausatmen, weil man traurig ist|seufzen|keuchen niesen lachen|Man hört den Atem.;Man macht es nur einmal.|keuchen 1
Mit der Hand sanft über ein Fell fahren|streicheln|kratzen klopfen drücken|Man braucht die Hand.;Es ist sanft.|kratzen 1
Einen Teig mit den Händen kräftig drücken|kneten|rühren schneiden backen|Es geht um einen Teig.;Man drückt ihn mit den Händen.|rühren 1
Kurz Luft durch die Nase holen, um etwas zu riechen|schnuppern|niesen lauschen kosten|Man braucht die Nase.;Man will etwas riechen.|niesen 1`
const GENAU_HINWEISE = (s: Schwierigkeit): Roh['hinweise'] => ['Mache das Verb vor oder stell es dir vor.', ['Denke an einen Satz mit dem Verb. Was geschieht dort?', 'Prüfe jedes Verb einzeln. Stelle dir immer die gleiche Frage.', 'Prüfe jedes Wort in der Beschreibung. Es muss alles stimmen.'][s - 1], 'Ein Beispiel mit anderen Wörtern: Wer gähnt, macht den Mund weit auf, weil er müde ist.']
const SORTE: Record<string, string> = { B: 'eine Bewegung', G: 'ein Geräusch', A: 'etwas mit den Augen' }
const merkmale = (titel: string, punkte: { t: string; ja?: boolean; neu?: boolean }[]): ErkBild => ({ art: 'merkmale', titel, punkte })
function genauGemeint(s: Schwierigkeit): Roh[] {
  if (s === 1) { const l = zeilen(GENAU1).map((z) => { const [verb, sinn, satz, sorte, gruppe] = z.split('|'); return { verb, sinn, satz, sorte, gruppe } }); return l.map((x, i): Roh => {
    const falsch = mische(l, i + 1).filter((y) => y !== x && !(y.gruppe && y.gruppe === x.gruppe)).filter((_, k) => k % 4 === 0).slice(0, 3)
    return {
      art: 'd1', frage: `Was bedeutet «${x.verb}»? Wer ${x.verb}, der …`, weg: `Wer ${x.verb}, der ${x.sinn}.`,
      wahl: [{ text: x.sinn, feedback: '' }, ...falsch.map((y) => ({ text: y.sinn, feedback: `Das tut jemand, der ${y.verb}. Denke an den Satz «${x.satz}»` }))], hinweise: GENAU_HINWEISE(1),
      schritte: () => [wahlKarte('Worum geht es?', `Was ist «${x.verb}»?`, bild('lesen', x.satz.replace(x.verb, '□'), x.verb), Object.values(SORTE), SORTE[x.sorte], 'Stell dir den Satz vor. Was fällt dir zuerst auf?', `Hier geht es um ${SORTE[x.sorte]}.`),
        wahlKarte('Die Bedeutung', 'Was passt an die Stelle von «?»', bild('ersetzen', `Wer ${x.verb}, der □.`, '?', x.sinn), [x.sinn, ...falsch.slice(0, 2).map((y) => y.sinn)].sort(), x.sinn, `Mache es vor: ${x.satz}`, `Wer ${x.verb}, der ${x.sinn}.`)],
    }
  }) }
  if (s === 2) return zeilen(GENAU2).flatMap((z, j) => {
    const [frage, eine, texte] = z.split('|')
    return texte.split(';').map((t, i): Roh => {
      const [ja, nein] = t.split('/').map((x) => x.split(' ')), karten = mische([ja[0], nein[0], ...ja.slice(1), ...nein.slice(1)], i + j)
      const karte = (w: string, geloest: string[]): ErkKarte => wahlKarte(`Prüfe «${w}»`, `Mache «${w}» vor. ${eine}`, merkmale(frage, karten.map((k) => ({ t: k, ...(k === w ? { ja: ja.includes(k), neu: true } : geloest.includes(k) ? { ja: ja.includes(k) } : {}) }))), ['Ja', 'Nein'], ja.includes(w) ? 'Ja' : 'Nein', 'Mache es wirklich vor und achte genau darauf.', ja.includes(w) ? `«${gross(w)}» passt.` : `«${gross(w)}» passt nicht. ${WER5[w]}.`)
      return {
        art: 'd2', frage: `${frage} Tippe alle Verben an, die passen.`, weg: `Es passen ${und(ja.map((x) => `«${x}»`))}.`,
        spiel: antippen(karten, karten.map((k) => ja.includes(k)), (k) => `${WER5[k]}. ${eine}`), hinweise: GENAU_HINWEISE(2),
        schritte: () => [karte(karten[0], []), karte(karten[1], [karten[0]]), karte(karten[2], karten.slice(0, 2)), karte(karten[3], karten.slice(0, 3))],
      }
    })
  })
  return zeilen(GENAU3).map((z): Roh => {
    const [was, r, f, m, f2] = z.split('|'), falsch = f.split(' '), punkte = m.split(';'), [v, nr] = f2.split(' ')
    return {
      art: 'd3', frage: `${was}: Wie heisst das Verb?`, weg: `${was}: Das heisst «${r}».`,
      wahl: [{ text: r, feedback: '' }, ...falsch.map((w) => ({ text: w, feedback: `${WER5[w]}. Lies die Beschreibung noch einmal genau.` }))], hinweise: GENAU_HINWEISE(3),
      schritte: () => [wahlKarte('Ein Verb prüfen', `Was stimmt bei «${v}» nicht?`, merkmale(v, punkte.map((t, k) => ({ t, ja: k !== Number(nr), neu: true }))), punkte, punkte[Number(nr)], `Mache «${v}» vor.`, `${WER5[v]}.`),
        wahlKarte('Das treffende Verb', 'Bei welchem Verb stimmt alles?', { ...(merkmale('?', punkte.map((t) => ({ t, ja: true, neu: true }))) as Extract<ErkBild, { art: 'merkmale' }>), danach: r }, [r, v, falsch.find((w) => w !== v)!].sort(), r, 'Prüfe jede Zeile einzeln.', `Bei «${r}» stimmt alles.`)],
    }
  })
}

export const ERZEUGER5: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortschatz5-ober': oberbegriffe, 'wortschatz5-ordnen': nachStaerke, 'wortschatz5-verb': treffendesVerb, 'wortschatz5-genau': genauGemeint }
export const NAMEN5: Record<string, string> = { 'wortschatz5-ober': 'Oberbegriffe', 'wortschatz5-ordnen': 'Nach Stärke ordnen', 'wortschatz5-verb': 'Das treffende Verb', 'wortschatz5-genau': 'Was ist genau gemeint?' }
