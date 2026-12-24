/*
  «Nomen und die 4 Fälle», Level 2: Nominativ und Akkusativ (docs/FAELLE-STUFE-2.md).
  Jeder Satz ist von Hand bestimmt und kommt nur einmal vor. Nicht dabei: Sätze, bei denen beides der Nominativ sein könnte
  («Die Katze jagt die Maus»), «sein» und «werden», Zeitangaben und Präpositionen mit Akkusativ in den bestimmten Sätzen,
  Nomen mit besonderer Endung (den Löwen).
*/
import type { ErkKarte } from './erklaerungKarte'
import { FALLFRAGE, FALLNAMEN, nurWort, type SatzSpiel, type SpracheSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

export const wahlKarte = (titel: string, auftrag: string, bild: ErkKarte['bild'], wahl: string[], richtig: string, tipp: string, lob: string): ErkKarte => ({ titel, auftrag, bild, label: '', art: 'wahl', wahl, richtig, tipp, loesung: lob, lob })
export const gross = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`
export const zeilen = (t: string) => t.trim().split('\n')
/** Mitten im Satz ist nur das Begleitwort klein, Namen und Nomen bleiben gross */
export const mitte = (t: string) => (/^(der|die|das|den|dem|des|(ein|mein|dein|sein|ihr|unser|dies)(e|er|en|em|es)?) |^(ich|du|er|sie|wir)$/i.test(t) ? `${t[0].toLowerCase()}${t.slice(1)}` : t)

/* ---------- Bestimmte Sätze: <Nominativ>, {Akkusativ}, [Dativ], (Genitiv), *Verb* ---------- */
/** 0 Nominativ, 1 Akkusativ, 2 Dativ, 3 Genitiv */
export type Fall = 0 | 1 | 2 | 3
export interface Satz { text: string; woerter: string[]; /** Farbe pro Wort: 6 Nominativ, 7 Akkusativ, 8 Dativ, 9 Genitiv, 1 Verb */ rolle: string[]; /** Pro Fall der Satzteil, leer, wenn er fehlt */ teil: string[]; verb: string[]; gesucht: Fall }
export function lies(t: string, gesucht: Fall): Satz {
  const woerter: string[] = [], rolle: string[] = []
  let r = ''
  for (const w of t.split(' ')) {
    if (w[0] === '<') r = '6'; else if (w[0] === '{') r = '7'; else if (w[0] === '[') r = '8'; else if (w[0] === '(') r = '9'; else if (w[0] === '*') r = '1'
    woerter.push(w.replace(/[<>{}[\]()*]/g, '')); rolle.push(r)
    if (/[>}\])]|.\*/.test(w)) r = ''
  }
  const mit = (f: string) => woerter.filter((_, i) => rolle[i] === f).map(nurWort)
  return { text: woerter.join(' '), woerter, rolle, teil: ['6', '7', '8', '9'].map((f) => mitte(mit(f).join(' '))), verb: mit('1'), gesucht }
}
/** Die erste Hälfte fragt nach dem Nominativ, die zweite nach dem Akkusativ */
const saetze = (t: string) => zeilen(t).map((x, i) => lies(x, i < 12 ? 0 : 1))
/** «Wen oder was hat Oma gebacken?» rest: der andere Satzteil oder «…» */
export const frage = (s: Satz, f: number, rest = '') => `${[FALLFRAGE[f], s.verb[0], rest, s.verb[1]].filter(Boolean).join(' ')}?`
export const kurzFrage = (s: Satz, f: Fall) => frage(s, f, '…')
/** Die anderen Satzteile in der Reihenfolge Nominativ, Dativ, Akkusativ: «Wem erklärt die Lehrerin das Spiel?» */
export const volleFrage = (s: Satz, f: Fall) => frage(s, f, [0, 2, 1].filter((k) => k !== f && s.teil[k]).map((k) => s.teil[k]).join(' '))
const antwort = (s: Satz, f: Fall) => `${volleFrage(s, f)} ${gross(s.teil[f])}. Das ist der ${FALLNAMEN[f]}.`

const ANTIPPEN = [`
<Der Hund> *bellt* laut.
<Die Katze> *schläft* auf dem Sofa.
<Mein Bruder> *singt* unter der Dusche.
<Das Baby> *weint* im Kinderwagen.
<Der Zug> *hält* am Bahnhof.
<Die Lehrerin> *lacht* laut.
<Das Telefon> *klingelt* in der Küche.
<Eine Biene> *summt* im Garten.
<Der Schnee> *schmilzt* in der Sonne.
<Meine Schwester> *tanzt* im Wohnzimmer.
<Das Pferd> *steht* im Stall.
<Die Suppe> *kocht* auf dem Herd.
<Tim> *isst* {einen Apfel}.
<Lea> *liest* {ein Buch}.
<Papa> *repariert* {das Velo}.
<Der Kater> *fängt* {eine Maus}.
<Mia> *malt* {ein Haus}.
<Der Bäcker> *backt* {das Brot}.
<Noah> *öffnet* {die Tür}.
<Oma> *trinkt* {den Tee}.
<Der Gärtner> *giesst* {die Blumen}.
<Anna> *sucht* {ihre Brille}.
<Mein Vater> *kocht* {die Nudeln}.
<Der Hund> *frisst* {den Knochen}.`, `
Auf dem Dach *baut* <ein Vogel> {sein Nest}.
Im Keller *findet* <Tim> {eine alte Kiste}.
Vor der Schule *verkauft* <die Klasse> {den Kuchen}.
Am Samstag *mäht* <unser Hauswart> {den Rasen}.
In der Küche *schneidet* <mein Bruder> {eine Zwiebel}.
Im Theater *singt* <die Sängerin> {ein Lied}.
Auf der Wiese *frisst* <das Schaf> {das Gras}.
Nach dem Training *trinkt* <der Spieler> {seinen Tee}.
Hinter dem Haus *vergräbt* <der Hund> {einen Knochen}.
Am Bahnhof *verliert* <ein Mann> {seinen Hut}.
In der Nacht *hört* <Mia> {ein Geräusch}.
Im Briefkasten *entdeckt* <mein Opa> {eine Karte}.
Am Morgen *sucht* <Lea> {ihren Schlüssel}.
Im Garten *pflückt* <Oma> {die Kirschen}.
Vor dem Haus *wäscht* <mein Onkel> {sein Auto}.
Am Nachmittag *besucht* <der Arzt> {eine alte Frau}.
In der Pause *isst* <Noah> {sein Brot}.
Nach dem Essen *spült* <der Vater> {das Geschirr}.
In der Werkstatt *repariert* <die Mechanikerin> {den Motor}.
Im Wald *sammelt* <das Mädchen> {bunte Blätter}.
Am Sonntag *putzt* <Papa> {die Fenster}.
Auf dem Markt *kauft* <meine Mutter> {einen Kürbis}.
Im Zoo *füttert* <der Tierpfleger> {die Pinguine}.
Am Abend *schliesst* <die Verkäuferin> {den Laden}.`, `
{Den alten Kater} *füttert* am Abend <mein Bruder>.
{Den grossen Koffer} *trägt* <mein Vater> zum Auto.
{Die kaputte Lampe} *ersetzt* am Montag <der Hauswart>.
{Einen langen Brief} *schreibt* <die Grossmutter> am Küchentisch.
{Das verlorene Handy} *findet* <ein Kind> im Bus.
{Den letzten Keks} *hat* heimlich <unser Hund> *gefressen*.
{Den neuen Lehrer} *begrüsst* <die ganze Klasse>.
{Das schwere Rätsel} *löst* am Schluss <die kleine Mia>.
{Den ersten Preis} *gewinnt* <eine junge Malerin>.
{Die wilden Pferde} *beobachtet* <der Förster> am Waldrand.
{Einen roten Drachen} *bastelt* <das Mädchen> in der Schule.
{Den schmalen Weg} *versperrt* <ein grosser Baum>.
Gestern *hat* <der Sturm> {den alten Zaun} *zerstört*.
Nach der Schule *holt* <meine Tante> {den kleinen Ben} *ab*.
In den Ferien *lernt* <mein Cousin> {die spanische Sprache}.
{Den kranken Vogel} *pflegt* <die Tierärztin> mit viel Geduld.
{Die schwere Kiste} *schiebt* <ein starker Mann> zur Seite.
Mit einem Lappen *putzt* <der Trainer> {die schmutzigen Schuhe}.
{Den steilen Berg} *bezwingt* <die mutige Kletterin> am frühen Morgen.
{Das ganze Zimmer} *hat* <mein kleiner Bruder> *aufgeräumt*.
{Den frischen Fisch} *verkauft* <die Fischerin> am Hafen.
Auf der Bühne *zeigt* <der Zauberer> {einen neuen Trick}.
{Die verschneite Strasse} *räumt* in der Nacht <ein grosser Pflug>.
{Den leeren Teller} *spült* <das Kind> am Abend.`].map(saetze)

/** Der Satz zum Anmalen. da: Diese Teile sind schon gefärbt */
export const malen = (s: Satz, farben: number[], da: string[] = [], fallen?: string[]): SatzSpiel => ({ art: 'sSatz', woerter: s.woerter, farben, richtig: s.rolle.map((r) => (farben.includes(Number(r)) || da.includes(r) ? r : '')), ...(da.length ? { fest: s.rolle.map((r) => (da.includes(r) ? r : '')) } : {}), ...(fallen ? { fallen } : {}) })
export const verbKarte = (s: Satz, f: Fall): ErkKarte => spielKarte('Zuerst das Verb', `Tippe das Verb an.${s.verb[1] ? ' Es hat zwei Teile.' : ''}`, malen(s, [1]), `Aus dem Verb machst du die Frage: «${kurzFrage(s, f)}»`, '', { art: 'zusammen', teile: [`${FALLFRAGE[f]}\u00a0`, `${s.verb[0]} … ${s.verb[1] ?? ''}`.trim() + '?'] })
export const fragKarte = (s: Satz, f: Fall, da: string[], mitRest: boolean): ErkKarte => spielKarte(`${FALLFRAGE[f]}?`, `${mitRest ? volleFrage(s, f) : frage(s, f)} Tippe die Antwort an.`, malen(s, [6 + f], da, s.rolle.map((_, i) => `«${nurWort(s.woerter[i])}» ist nicht die Antwort. Lies die Frage nochmals laut.`)), `${gross(s.teil[f])}: Das ist der ${FALLNAMEN[f]}.`)

export function antippen(s: Schwierigkeit): Roh[] {
  return ANTIPPEN[s - 1].map((x): Roh => {
    const f = x.gesucht, name = FALLNAMEN[f]
    const fallen = x.rolle.map((r, i) => {
      const w = `«${nurWort(x.woerter[i])}»`
      if (r === '1') return `${w} ist das Verb. Es steckt schon in der Frage.`
      if (r === '') return s === 1 ? `${w} ist nicht die Antwort. Lies die Frage nochmals laut.` : `${w} gehört nicht zum ${name}. Frage: «${kurzFrage(x, f)}»`
      return f ? `«${x.teil[0]}» sagt, wer ${x.verb[0]}. Gefragt ist ${s === 1 ? 'etwas anderes' : 'der Akkusativ'}.` : `«${x.teil[1]}» antwortet auf «Wen oder was?». Gefragt ist der Nominativ.`
    })
    return {
      art: `s${s}${s < 3 ? f : ''}`, spiel: s === 3 ? malen(x, [6, 7]) : malen(x, [6 + f], [], fallen),
      frage: s === 1 ? `${volleFrage(x, f)} Tippe die Antwort im Satz an.` : s === 2 ? `Welcher Satzteil ist der ${name}? Tippe alle seine Wörter an.` : 'Male den Nominativ und den Akkusativ an.',
      weg: s === 3 ? `${antwort(x, 0)} ${antwort(x, 1)}` : antwort(x, f),
      hinweise: ['Suche zuerst das Verb. Was geschieht in diesem Satz?', 'Nach dem Nominativ fragst du «Wer oder was?», nach dem Akkusativ «Wen oder was?».',
        s === 1 ? 'Antworte laut, nur mit Wörtern aus dem Satz. Gehört noch ein Begleitwort dazu?' : `Stelle diese Frage: «${kurzFrage(x, s === 3 ? 0 : f)}»`],
      schritte: () => (s === 3 ? [verbKarte(x, 0), fragKarte(x, 0, ['1'], false), fragKarte(x, 1, ['1', '6'], true)] : [verbKarte(x, f), fragKarte(x, f, ['1'], true)]),
    }
  })
}

/* ---------- Welche Frage passt? ---------- */
const FRAGEN = [`
<Der Frosch> *fängt* {eine Fliege}.
<Meine Tante> *backt* {eine Torte}.
<Das Eichhörnchen> *knackt* {eine Nuss}.
<Der Maler> *streicht* {die Wand}.
<Die Maus> *stiehlt* {den Käse}.
<Mia> *packt* {ihren Rucksack}.
<Der Kellner> *bringt* {die Rechnung}.
<Unsere Lehrerin> *erklärt* {die Aufgabe}.
<Ben> *zählt* {sein Geld}.
<Das Schiff> *verlässt* {den Hafen}.
<Die Polizistin> *stoppt* {das Auto}.
<Mein Hund> *liebt* {seinen Korb}.
<Tim> *malt* {einen Baum}.
<Lea> *baut* {einen Turm}.
<Der Koch> *schneidet* {das Gemüse}.
<Mama> *liest* {die Zeitung}.
<Noah> *wirft* {den Ball}.
<Die Ärztin> *untersucht* {den Fuss}.
<Opa> *füllt* {den Eimer}.
<Anna> *schreibt* {einen Brief}.
<Der Clown> *trägt* {eine rote Nase}.
<Das Kind> *zeichnet* {ein Schiff}.
<Mein Onkel> *fährt* {einen Traktor}.
<Die Köchin> *probiert* {die Sauce}.`, `
Heute *besucht* <meine Tante> {den Zoo}.
In der Stadt *sucht* <eine Familie> {das Museum}.
Am Mittag *serviert* <die Kellnerin> {eine Pizza}.
Im Winter *trägt* <das Kind> {eine warme Mütze}.
Auf dem Spielplatz *verliert* <Ben> {einen Handschuh}.
Vor dem Spiel *erklärt* <der Trainer> {die Regeln}.
Im Labor *untersucht* <die Forscherin> {ein Blatt}.
Nach dem Regen *sammelt* <das Mädchen> {die Schnecken}.
Am Strand *baut* <mein Cousin> {eine Sandburg}.
In der Bibliothek *liest* <die alte Frau> {ein Märchen}.
Am Fluss *fängt* <der Fischer> {eine Forelle}.
Zum Frühstück *isst* <meine Schwester> {ein Ei}.
Im Dorf *öffnet* <der Bäcker> {sein Geschäft}.
Am Wochenende *streicht* <mein Vater> {den Zaun}.
In der Garage *findet* <Lea> {die alte Puppe}.
Im Park *fotografiert* <eine Frau> {den Brunnen}.
Beim Umzug *trägt* <Onkel Max> {das Sofa}.
Auf dem Pausenplatz *teilt* <Mia> {eine Banane}.
Am Telefon *notiert* <die Sekretärin> {die Adresse}.
Nach der Schule *macht* <Noah> {die Hausaufgaben}.
Im Frühling *pflanzt* <die Gärtnerin> {einen Baum}.
Vor dem Schlafen *putzt* <Anna> {ihre Zähne}.
In der Werkstatt *schleift* <der Schreiner> {ein Brett}.
An der Kasse *bezahlt* <der Mann> {seinen Einkauf}.`, `
{Den Löffel} *hat* <das Baby> unter dem Tisch *versteckt*.
{Die Gitarre} *hat* <mein Cousin> selber *gebaut*.
{Den Wecker} *stellt* <Papa> am Sonntag *ab*.
{Das Tor} *hat* <die neue Spielerin> *geschossen*.
{Den Weg} *kennt* <der Förster> am besten.
{Das Rezept} *hat* <die Köchin> lange *gesucht*.
{Den Schal} *strickt* im Winter <meine Grossmutter>.
{Die Tiere} *versorgt* in den Ferien <unsere Nachbarin>.
{Den Ball} *hat* <der Torwart> sicher *gefangen*.
{Das Geschenk} *packt* <Noah> im Zimmer *ein*.
{Den Film} *hat* <die ganze Familie> im Kino *gesehen*.
{Die Brücke} *bewacht* <ein alter Zauberer>.
{Den Kuchen} *hat* <Oma> gestern *gebacken*.
{Den Brief} *hat* <die Postbotin> zu spät *gebracht*.
{Das Fenster} *hat* <der Wind> *aufgestossen*.
{Den Fernseher} *schaltet* <mein Vater> am Abend *aus*.
{Die Einladung} *hat* <Mia> leider *verloren*.
{Das Velo} *holt* <Ben> aus dem Keller.
{Den Schatz} *hat* <die Piratin> auf der Insel *versteckt*.
{Die Treppe} *fegt* am Freitag <der Hauswart>.
{Das Licht} *löscht* am Schluss <die Lehrerin>.
{Den Ausweis} *zeigt* <der Fahrer> an der Grenze.
{Die Äpfel} *hat* <meine Oma> im Herbst *gepflückt*.
{Den Rucksack} *packt* <Anna> am Abend *aus*.`].map(saetze)

export function frageWaehlen(s: Schwierigkeit): Roh[] {
  return FRAGEN[s - 1].map((x): Roh => {
    const f = x.gesucht, teil = x.teil[f], wort = x.text.includes(teil) ? teil : gross(teil)
    /* Die Frage nach dem anderen Satzteil. Beim Akkusativ bleibt der markierte Teil weg: «Wer oder was malt?» */
    const andere = f ? frage(x, 0) : volleFrage(x, 1), rest = f ? x.teil[0] : x.teil[1]
    return {
      art: `f${s}${f}`, frage: `«${x.text}» Welche Frage passt zu «${wort}»?`, weg: antwort(x, f),
      wahl: [{ text: volleFrage(x, f), feedback: '' }, { text: andere, feedback: `Auf diese Frage lautet die Antwort «${x.teil[1 - f]}». Gesucht ist die Frage zu «${wort}».` },
        ...[2, 3].map((k) => ({ text: frage(x, k, rest), feedback: `Lies laut: «${frage(x, k, rest)} ${gross(teil)}.» Passt das zusammen?` }))],
      hinweise: [`Lies jede Frage laut und antworte mit «${wort}».`, 'Wer tut in diesem Satz etwas? Und womit geschieht etwas?', 'Setze ein männliches Wort ein: «der Hund» oder «den Hund». Zu «der» gehört «Wer?», zu «den» gehört «Wen?».'],
      schritte: () => [fragKarte(x, 0, ['1'], false), fragKarte(x, 1, ['1', '6'], true)],
    }
  })
}

/* ---------- Ersatzprobe: <…> oder {…} wird durch das männliche Wort ersetzt ---------- */
const ERSATZ = [`
<Die Katze> schläft.|Hund
<Das Kind> lacht.|Mann
<Die Frau> wartet am Bahnhof.|Mann
<Das Pferd> trinkt Wasser.|Hund
<Die Lampe> fällt um.|Stuhl
<Die Tasse> fällt vom Tisch.|Becher
<Die Maus> rennt durch die Küche.|Hund
<Das Mädchen> klettert auf den Baum.|Mann
<Das Auto> steht vor dem Haus.|Bus
<Das Schaf> springt über den Zaun.|Hund
<Die Kugel> rollt unter das Bett.|Ball
<Die Sängerin> steht auf der Bühne.|Mann
Ich höre {die Katze}.|Hund
Wir suchen {das Kind}.|Mann
Tim malt {die Kuh}.|Hund
Ich kenne {die Frau}.|Mann
Lea wirft {die Kugel}.|Ball
Wir sehen {das Auto}.|Bus
Er trägt {die Kiste}.|Koffer
Ich brauche {die Gabel}.|Löffel
Papa badet {das Kaninchen}.|Hund
Du fragst {die Verkäuferin}.|Mann
Mia spült {die Tasse}.|Teller
Wir kaufen {das Brot}.|Kuchen`, `
Heute kommt <die Köchin> zu spät.|Mann
Im Garten gräbt <das Kaninchen> ein Loch.|Hund
Plötzlich fährt <die Strassenbahn> los.|Zug
Vor der Tür friert <das Mädchen>.|Mann
Nach der Pause platzt <die Tüte>.|Ball
Hinter dem Sofa sitzt <die Katze>.|Hund
<Das Velo> steht im Keller.|Koffer
Auf dem Fest tanzt <die Grossmutter>.|Mann
<Die Tasche> kostet viel Geld.|Koffer
Im Schrank hängt <die Jacke>.|Mantel
<Die Ziege> frisst das ganze Futter.|Hund
Im ersten Stock wohnt <die Studentin>.|Mann
Ich streichle {die Katze}.|Hund
Oma bürstet {das Pony}.|Hund
Am Eingang grüsse ich {die Frau}.|Mann
Wir tragen {die Bank} in den Garten.|Tisch
Er verliert {die Münze}.|Schlüssel
Er öffnet {die Truhe}.|Koffer
Ich schäle {die Birne}.|Apfel
Tim fängt {die Kugel}.|Ball
Der Arzt untersucht {das Baby}.|Mann
Ben findet {die Mütze} im Schulzimmer.|Schal
Wir füttern {das Kaninchen} am Abend.|Hund
Nach dem Unfall rufen wir {die Ärztin}.|Arzt`, `
<Das Kind> ruft den Hund ins Haus.|Mann
Den Einbrecher fasst <die Polizistin>.|Mann
Den Ball holt <das Mädchen> vom Dach.|Mann
Den Knochen vergräbt <die Hündin>.|Hund
Den Motor prüft <die Fahrerin> vor dem Rennen.|Mann
Den Boden fegt <die Nachbarin> am Samstag.|Mann
Den Eingang versperrt <die Kiste>.|Tisch
Den Briefträger begrüsst <die Katze> am Gartentor.|Hund
Den Käse hat <die Ratte> gefressen.|Hund
Am Ende gewinnt <die Läuferin> den Pokal.|Mann
Den Gast bedient <die Kellnerin> zuerst.|Mann
Im Sommer trägt <die Frau> einen Strohhut.|Mann
{Die Katze} suche ich überall.|Hund
{Das Paket} trägt der Briefträger ins Haus.|Koffer
{Die Tante} holen wir am Bahnhof ab.|Mann
{Das Pony} bürstet mein Bruder am Abend.|Hund
{Die Ärztin} haben wir lange gesucht.|Arzt
{Das Brot} schneidet der Koch in Stücke.|Kuchen
{Die Suppe} hat der Koch versalzen.|Salat
{Das Sofa} hat mein Onkel verkauft.|Tisch
{Die Ziege} hat mein Opa gefunden.|Hund
{Die Tasche} hat der Dieb gestohlen.|Koffer
{Die Schülerin} lobt der Lehrer vor der Klasse.|Schüler
{Die Kugel} fängt der Spieler mit einer Hand.|Ball`].map((t) => zeilen(t).map((z) => {
  const [satz, wort] = z.split('|'), f: Fall = satz.includes('<') ? 0 : 1, [vor, teil, nach] = satz.split(/[<>{}]/)
  return { alt: vor + teil + nach, vor, nach, teil, wort, f }
}))
const GENITIV: Record<string, string> = { Hund: 'Hundes', Mann: 'Mannes', Ball: 'Balles', Bus: 'Busses', Stuhl: 'Stuhls' }
/** Die Wortkarte gleitet in den Satz: Klingt es richtig? */
const klangKarte = (vor: string, nach: string, form: string, f: Fall, passt: boolean): ErkKarte => {
  const lob = passt ? `Ja. «${mitte(form)}» gehört zum ${FALLNAMEN[f]}.` : `«${mitte(form)}» passt nicht in diesen Satz.`
  return wahlKarte(passt ? 'Die andere Form' : 'Ersatzprobe', `Lies laut: «${vor}${form}${nach}» Klingt das richtig?`, { art: 'wortprobe', wort: mitte(form), satz: [vor.trim(), nach.trim()], form, wortart: passt ? 6 + f : null, schild: FALLNAMEN[f] }, ['Ja', 'Nein'], passt ? 'Ja' : 'Nein', 'Sprich es wie im Alltag. Würdest du das so sagen?', lob)
}
export function ersatzprobe(s: Schwierigkeit): Roh[] {
  return ERSATZ[s - 1].map(({ alt, vor, nach, teil, wort, f }): Roh => {
    const anfang = !vor, g = (t: string) => (anfang ? gross(t) : t)
    const formen = [`der ${wort}`, `den ${wort}`, `dem ${wort}`, `des ${GENITIV[wort] ?? `${wort}s`}`].map(g), neu = `${vor}□${nach}`, ganz = `${vor}${formen[f]}${nach}`
    const spiel: SpracheSpiel = { art: 'sFall', oben: alt, unter: teil, satz: neu, grund: [`der ${wort}`], richtig: [formen[f]], ...(s === 3 ? { fall: f } : {}) }
    return {
      art: `p${s}${f}`, weg: `${ganz} «${mitte(formen[f])}» gehört zum ${FALLNAMEN[f]}. Darum ist auch «${mitte(teil)}» hier ${FALLNAMEN[f]}.`,
      ...(s === 1 ? {
        frage: `«${alt}» Ersetze «${teil}» durch «${wort}». Was passt in die Lücke? «${neu}»`,
        wahl: [f, ...[0, 1, 2, 3].filter((k) => k !== f)].map((k) => ({ text: formen[k], feedback: k === f ? '' : `Lies laut: «${vor}${formen[k]}${nach}» Klingt das richtig?` })),
      } : { spiel, frage: `Ersetze die unterstrichenen Wörter durch «${wort}». Schreibe es mit dem Artikel.${s === 3 ? ' Wähle dann den Fall.' : ''}` }),
      hinweise: ['Lies den neuen Satz laut. Was klingt richtig?', '«der» gehört zum Nominativ, «den» gehört zum Akkusativ.', `Ein ähnlicher Satz als Muster: ${f ? 'Ich sehe die Kuh. Ich sehe den Vogel.' : 'Dort steht die Kuh. Dort steht der Vogel.'}`],
      schritte: () => [klangKarte(vor, nach, formen[1 - f], f, false), klangKarte(vor, nach, formen[f], f, true)],
    }
  })
}

/* ---------- Form eintippen: Grundformen | Satz | Fall pro Lücke (N, A) | männliches Wort für die Ersatzprobe ---------- */
const FORMEN = [`
der Ball|Ich suche □.|A|Hund
der Stift|Ich spitze □.|A|Pfahl
der Kaffee|Mama trinkt □.|A|Saft
der Schirm|Lea vergisst □.|A|Hut
der Bus|Wir verpassen □.|A|Zug
der Vogel|Tim hört □.|A|Hund
der Kuchen|Oma backt □.|A|Fisch
der Mantel|Opa holt □.|A|Hut
der Film|Wir schauen □ an.|A|Hund
der Ofen|Papa macht □ sauber.|A|Tisch
der Brief|Ich öffne □.|A|Koffer
der Esel|Mia füttert □.|A|Hund
die Lampe|Er kauft □.|A|Tisch
das Buch|Ich lese □.|A|Brief
die Tür|Noah schliesst □.|A|Koffer
das Zelt|Wir bauen □ auf.|A|Turm
die Hose|Ich wasche □.|A|Pullover
das Eis|Anna isst □.|A|Apfel
der Mond|□ scheint hell.|N|Stern
der Zug|□ kommt um acht Uhr.|N|Mann
die Sonne|□ geht auf.|N|Mond
der Tiger|□ schläft im Käfig.|N|Hund
das Schiff|□ fährt los.|N|Zug
der Regen|Am Abend beginnt □.|N|Film`, `
mein Bruder|Ich wecke □.|A|Mann
ein Igel|Im Garten sehe ich □.|A|Hund
dein Schlüssel|Tim hat □ gefunden.|A|Hund
dieser Weg|Wir kennen □ gut.|A|Mann
ein Kuchen|Zum Fest backt Papa □.|A|Fisch
mein Stuhl|Wer hat □ genommen?|A|Ball
dieser Pullover|Ich ziehe □ nicht an.|A|Schuh
dein Vater|Ich habe □ gesehen.|A|Mann
ein Schneemann|Die Kinder bauen □.|A|Turm
mein Zahn|Die Zahnärztin kontrolliert □.|A|Mann
dieser Satz|Lest □ noch einmal!|A|Brief
ein Hammer|Für die Arbeit brauchen wir □.|A|Tisch
meine Jacke|Ich finde □ nicht.|A|Hund
ein Geheimnis|Lea verrät □.|A|Plan
diese Frage|Niemand versteht □.|A|Mann
dein Heft|Die Lehrerin korrigiert □.|A|Text
eine Idee|Plötzlich hat Ben □.|A|Plan
dieses Lied|Wir singen □ oft.|A|Song
mein Hund|In der Nacht bellt □.|N|Fuchs
dieser Zug|□ fährt nach Bern.|N|Bus
ein Stern|Am Himmel leuchtet □.|N|Mond
dein Freund|Vor der Tür wartet □.|N|Mann
meine Tante|Am Sonntag kommt □ zu uns.|N|Mann
ein Wurm|Im Apfel wohnt □.|N|Käfer`, `
ein alter Mann, der Bus|□ verpasst □.|NA|Hund
der kleine Bruder, mein Ball|□ versteckt □.|NA|Hund
ein neuer Schüler, der Stundenplan|□ studiert □.|NA|Mann
der grüne Apfel, mein Vater|□ isst □.|AN|Fisch
der schwere Koffer, ein Mann|□ trägt □.|AN|Tisch
ein frecher Fuchs, der Käse|□ stiehlt □.|NA|Hund
ein hungriger Hund, der Knochen|□ findet □.|NA|Mann
der kaputte Stuhl, mein Onkel|□ repariert □.|AN|Tisch
die junge Köchin, ein Salat|□ macht □.|NA|Mann
der warme Tee, meine Oma|□ trinkt □ am Abend.|AN|Saft
ein starker Wind, der Baum|□ knickt in der Nacht □.|NA|Sturm
der alte Schrank, ein Schreiner|□ kauft □.|AN|Tisch
ein mutiger Taucher, der Schatz|□ entdeckt □.|NA|Mann
der lange Brief, meine Schwester|□ schreibt □.|AN|Text
mein kleiner Bruder, der Teller|□ zerbricht beim Abwasch □.|NA|Mann
das kleine Mädchen, ein Turm|□ baut □.|NA|Mann
der gelbe Regenschirm, ein Kind|□ vergisst □ im Zug.|AN|Hut
ein berühmter Maler, dieser Saal|□ gestaltet □.|NA|Mann
der hohe Berg, eine Frau|□ besteigt □.|AN|Turm
ein dicker Kater, mein Sessel|□ besetzt □.|NA|Hund
der wichtige Termin, dein Arzt|□ verschiebt □.|AN|Schrank
ein schneller Läufer, dieser Wettkampf|□ gewinnt □.|NA|Mann
der rote Faden, die Schneiderin|□ sucht □.|AN|Hund
ein junger Gärtner, der Strauch|□ schneidet □.|NA|Mann`].map((t) => zeilen(t).map((z) => { const [grund, satz, f, ersatz] = z.split('|'); return { grund: grund.split(', '), satz, f: [...f].map((x): Fall => (x === 'A' ? 1 : 0)), ersatz } }))
const maennlich = (g: string) => { const w = g.split(' '); return /^(der|dieser)$/.test(w[0]) || (/^(ein|mein|dein)$/.test(w[0]) && (w.length > 2 ? w[1].endsWith('er') : !/^(Geheimnis|Heft|Kind)$/.test(w[1]))) }
/** Akkusativ: Nur männliche Begleitwörter ändern sich (der → den, ein alter → einen alten) */
export const akkusativ = (g: string) => (!maennlich(g) ? g : g.split(' ').map((w, i, l) => (i === l.length - 1 ? w : i === 0 ? (w === 'der' ? 'den' : w === 'dieser' ? 'diesen' : `${w}en`) : w.replace(/er?$/, 'en'))).join(' '))

export function formTippen(s: Schwierigkeit): Roh[] {
  return FORMEN[s - 1].map(({ grund, satz, f, ersatz }): Roh => {
    const stuecke = satz.split('□'), g = (t: string, i: number) => (!i && !stuecke[0] ? gross(t) : t)
    const richtig = grund.map((x, i) => g(f[i] ? akkusativ(x) : x, i)), ganz = stuecke.map((t, i) => t + (richtig[i] ?? '')).join('')
    /* Erklärt wird die Lücke, bei der sich etwas ändert */
    const k = Math.max(0, grund.findIndex((x, i) => f[i] && maennlich(x))), fall = f[k], x = grund[k]
    const vor = stuecke.slice(0, k + 1).map((t, i) => t + (i < k ? richtig[i] : '')).join('').trim(), nach = stuecke.slice(k + 1).map((t, i) => t + (richtig[k + 1 + i] ?? '')).join('').trim()
    const artikelwort = s === 1 ? 'der' : 'ein', muster = !fall ? `Dort sitzt ${artikelwort} Frosch.` : maennlich(x) ? (s === 3 ? 'Ich sehe einen grünen Frosch.' : `Ich sehe ${artikelwort === 'der' ? 'den' : 'einen'} Frosch.`) : `Ich sehe ${artikelwort === 'der' ? 'das' : 'ein'} Huhn.`
    const [falsch, passt] = [`${fall ? 'der' : 'den'} ${ersatz}`, `${fall ? 'den' : 'der'} ${ersatz}`].map((t) => g(t, k))
    return {
      art: `t${s}${f.join('')}`, frage: s === 3 ? 'Setze die Wörter der Reihe nach in der richtigen Form ein.' : `Setze «${x}» in der richtigen Form ein.`,
      weg: `${ganz} ${s === 3 ? richtig.map((r, i) => `«${mitte(r)}»: ${FALLNAMEN[f[i]]}.`).join(' ') : `Das ist der ${FALLNAMEN[fall]}.`}`,
      spiel: { art: 'sFall', satz, grund, richtig },
      hinweise: ['Lies den Satz mit deinem Wort laut. Was klingt richtig?', 'Im Akkusativ ändern sich nur die männlichen Begleitwörter. Bei «die» und «das» bleibt alles gleich.', `Ein ähnlicher Satz als Muster: ${muster}`],
      schritte: () => [
        wahlKarte('Zuerst die Frage', `Welche Frage passt zur Lücke${s === 3 ? ` für «${x}»` : ''}?`, { art: 'wortprobe', still: true, wort: '', satz: [vor, nach], form: '…', wortart: null }, FALLFRAGE.map((t) => `${t}?`), `${FALLFRAGE[fall]}?`, 'Lies jede Frage laut mit dem Verb zusammen.', `«${FALLFRAGE[fall]}?» gehört zum ${FALLNAMEN[fall]}.`),
        wahlKarte('Ersatzprobe', `Statt «${x}»: Passt «${mitte(falsch)}» oder «${mitte(passt)}»?`, { art: 'wortprobe', wort: passt, satz: [vor, nach], form: passt, raten: true, wortart: 6 + fall, schild: FALLNAMEN[fall] }, [falsch, passt].sort((p) => (/der /i.test(p) ? -1 : 1)), passt, 'Lies den Satz mit beiden Formen laut.',
          !fall ? `«${mitte(passt)}» passt, also Nominativ. Das ist die Grundform: «${x}».` : maennlich(x) ? `«${passt}» passt, also Akkusativ. Darum heisst es «${akkusativ(x)}».` : `«${passt}» passt, also Akkusativ. Bei «${x}» ändert sich dabei nichts.`)],
    }
  })
}
