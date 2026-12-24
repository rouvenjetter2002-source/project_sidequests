/*
  «Wortschatz und Wortbildung», Level 3: Wortfamilien (docs/WORTSCHATZ-STUFE-3.md).
  Jedes Wort ist von Hand ausgewählt. Nicht dabei: Wörter, bei denen man die Verwandtschaft nicht mehr spürt.
*/
import type { ErkBild } from './erklaerungKarte'
import { gross, wahlKarte, zeilen } from './faelle2'
import { wortSchluessel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'
import { antippen } from './wortschatz2'

type Tipps = Record<string, string>
type Zeile = Extract<ErkBild, { art: 'familie' }>['zeilen'][number]
const VOR = 17, STAMM = 18, NACH = 19
const UMLAUT: Record<string, string> = { a: 'ä', o: 'ö', u: 'ü' }
/** Wort in drei Stücke teilen: vor dem Stamm, Stamm (auch mit Umlaut), danach */
export function teile(wort: string, stamm: string): Zeile {
  const m = new RegExp([...stamm].map((c) => (UMLAUT[c] ? `[${c}${UMLAUT[c]}]` : c)).join(''), 'i').exec(wort)!
  return { v: wort.slice(0, m.index), s: m[0], n: wort.slice(m.index + m[0].length) }
}
/** Gleich verteilt mischen, aber für jede Aufgabe immer gleich */
const drehe = <T>(l: T[], i: number) => l.map((_, k) => l[(k + i) % l.length])

/* ---------- 1. Wer gehört nicht dazu? ---------- */
/** Stamm | drei Wörter der Familie | das fremde Wort = seine Bedeutung */
const FREMD = [`
fahr|fahren Fahrer Fahrt|Farbe=zum Beispiel Rot oder Blau
spiel|spielen Spieler Spielzeug|Spiegel=ein Glas, in dem man sich sieht
back|backen Backofen Backblech|Bach=ein kleiner Fluss
lauf|laufen Laufbahn Dauerlauf|Laus=ein sehr kleines Tier in den Haaren
les|lesen Leser Lesebuch|leise=fast nicht zu hören
schreib|schreiben Schreiber Schreibtisch|Schrei=ein sehr lauter Ruf
sing|singen Singvogel Singstunde|sinken=im Wasser untergehen
schwimm|schwimmen Schwimmer Schwimmbad|schwindeln=nicht die Wahrheit sagen
koch|kochen Koch Kochtopf|Knochen=ein harter Teil im Körper
turn|turnen Turner Turnhalle|Turm=ein sehr hohes Gebäude
wohn|wohnen Wohnung Wohnort|Wolle=die Haare vom Schaf
schlaf|schlafen Schlafsack Schlafzimmer|schlau=klug
kauf|kaufen Kaufhaus Einkauf|kauen=mit den Zähnen zerkleinern
freund|Freund Freundin freundlich|fremd=nicht bekannt
haus|Haus Haustür Hausschuh|Haut=die Hülle um den Körper
garten|Garten Gartentor Gartenzaun|Garn=ein Faden zum Nähen
wasser|Wasser Wasserhahn Mineralwasser|Wespe=ein gelbes und schwarzes Insekt
sonn|Sonne sonnig Sonnenbrille|Socke=ein Kleidungsstück für den Fuss
brot|Brot Brotkorb Butterbrot|Boot=ein kleines Schiff
licht|Licht Lichtschalter Blaulicht|Liste=Wörter, die untereinander stehen
reis|reisen Reisebus Reisepass|reich=mit sehr viel Geld
putz|putzen Putzlappen Putzmittel|Pult=ein Tisch in der Schule
kletter|klettern Kletterer Kletterwand|Kleid=ein Kleidungsstück
tier|Tier Tierarzt Haustier|Tinte=Farbe zum Schreiben`, `
zahl|zahlen bezahlen Zahlung|Zahn=ein harter Teil im Mund
find|finden erfinden Finder|Finger=ein Teil der Hand
hand|Hand handlich Handschuh|Hang=eine steile Wiese
kraft|Kraft kraftlos kräftig|krank=nicht gesund
glück|Glück glücklich verunglücken|Glocke=ein Ding, das im Kirchturm läutet
wort|Wort antworten wörtlich|Wurst=ein Essen aus Fleisch
freu|freuen erfreulich Freude|Frosch=ein grünes Tier am Teich
deck|decken entdecken Decke|Dackel=ein kleiner Hund
steck|stecken verstecken Stecker|Strecke=der Weg von einem Ort zum anderen
pack|packen verpacken Gepäck|Park=eine grosse Wiese in der Stadt
rett|retten Rettung Retter|Ritter=ein Kämpfer in einer Rüstung
kleb|kleben Kleber verkleben|Klee=eine Pflanze mit drei Blättern
stör|stören Störung zerstören|Stirn=der Teil über den Augen
warn|warnen Warnung vorwarnen|warm=nicht kalt
fern|fern entfernen Fernseher|fertig=ganz zu Ende gemacht
klar|klar erklären Klarheit|Klasse=alle Kinder in einem Schulzimmer
dank|danken bedanken dankbar|dunkel=ohne Licht
kleid|Kleid verkleiden Bekleidung|klein=nicht gross
schmutz|Schmutz schmutzig verschmutzen|Schmuck=zum Beispiel Ketten und Ringe
ruh|Ruhe ruhig beruhigen|Ruder=ein Ding, mit dem man ein Boot bewegt
bau|bauen Gebäude umbauen|braun=eine Farbe wie Holz
arbeit|arbeiten Arbeiter bearbeiten|Arzt=jemand, der Kranken hilft
rechn|rechnen Rechnung verrechnen|Regen=Wasser, das vom Himmel fällt
heil|heilen Heilung unheilbar|heiss=sehr warm`, `
lehr|lehren Lehrerin gelehrt|leer=ohne Inhalt
fühl|fühlen Gefühl gefühllos|füllen=voll machen
wahr|wahr Wahrheit unwahr|Ware=etwas, das man kaufen kann
fall|fallen Unfall Wasserfall|falten=Papier zusammenlegen
seh|sehen ansehen Fernseher|See=ein grosses Wasser
näh|nähen Näherin Nähmaschine|näher=weniger weit weg
reis|reisen Abreise verreisen|reissen=mit Kraft in Stücke ziehen
heiz|heizen Heizung beheizt|heissen=einen Namen haben
bitt|bitten Bitte erbitten|bieten=jemandem etwas hinhalten
bet|beten Gebet Beterin|Bett=ein Möbel zum Schlafen
miet|mieten Mieterin vermieten|Mitte=der Punkt genau zwischen zwei Seiten
stell|stellen bestellen Stellung|stehlen=heimlich wegnehmen
still|still Stille Stillstand|Stiel=der lange Griff am Besen
schiff|Schiff Schifffahrt verschiffen|schief=nicht gerade
ton|Ton betonen Betonung|Tonne=ein grosses Fass
kamm|Kamm kämmen ungekämmt|Kammer=ein kleines Zimmer
mut|Mut mutig ermutigen|Mutter=eine Frau, die Kinder hat
rat|raten erraten Ratgeber|Ratte=ein Tier mit langem Schwanz
hüt|hüten behüten Hüter|Hütte=ein kleines Haus in den Bergen
zieh|ziehen umziehen Erziehung|Ziege=ein Tier mit Hörnern
wiss|wissen unwissend Wissenschaft|Wiese=ein Feld mit Gras
schul|Schule Schüler Schulhaus|Schuld=der Grund, dass etwas Schlimmes geschah
end|Ende endlich beenden|Ente=ein Vogel, der schwimmt
wach|wach aufwachen Wache|wachsen=grösser werden`].map((t) => zeilen(t).map((z) => { const [stamm, l, f] = z.split('|'), [fremd, sinn] = f.split('='); return { stamm, familie: l.split(' '), fremd, sinn } }))
function fremdesWort(s: Schwierigkeit): Roh[] {
  const l = FREMD[s - 1]
  return l.map(({ stamm, familie, fremd, sinn }, i): Roh => {
    const reihe = familie.map((w) => teile(w, stamm)), an = i % 4, alle = [...reihe.slice(0, an), { v: fremd, s: '', n: '' }, ...reihe.slice(an)]
    const tipp = (w: string, z: Zeile) => (s === 3 ? `In «${w}» steckt «${z.s.toLowerCase()}». Welches Wort klingt nur ähnlich und bedeutet etwas anderes?`
      : s === 2 && z.v ? `Decke bei «${w}» den Anfang «${z.v}» zu. Welcher Stamm steckt darin?` : `In «${w}» steckt «${z.s.toLowerCase()}». Suche ein Wort mit einem anderen Stamm.`)
    return {
      art: `a${s}`, frage: 'Welches Wort gehört nicht zu dieser Wortfamilie?', weg: `«${fremd}» gehört nicht dazu. Die anderen Wörter haben den Stamm «${stamm}».`,
      wahl: [{ text: fremd, feedback: '' }, ...familie.map((w, k) => ({ text: w, feedback: tipp(w, reihe[k]) }))],
      hinweise: ['Welchen Teil haben fast alle Wörter gemeinsam?', 'Der gleiche Teil ist der Stamm. Frage bei jedem Wort auch: Hat es mit den anderen zu tun?', 'Ein Beispiel mit anderen Wörtern: «malen», «Maler» und «bemalen» haben den Stamm «mal». «Mantel» gehört nicht dazu.'],
      schritte: () => [
        wahlKarte('Der Stamm', 'Welchen Stamm haben drei von diesen Wörtern gemeinsam?', { art: 'familie', zeilen: alle }, [stamm, fremd.toLowerCase(), l[(i + 5) % l.length].stamm].sort(), stamm, 'Suche einen Teil, der in drei Wörtern steht.', `Drei Wörter haben den Stamm «${stamm}».`),
        wahlKarte('Das andere Wort', `«${fremd}» bleibt übrig. Was bedeutet dieses Wort?`, { art: 'familie', zeilen: alle, an: true, raus: an }, [sinn, l[(i + 7) % l.length].sinn, l[(i + 13) % l.length].sinn].sort(), sinn, `Stell dir «${fremd}» vor. Was ist das?`, `Das hat nichts mit «${familie[0]}» zu tun.`),
      ],
    }
  })
}

/* ---------- 2. Den Stamm finden ---------- */
const GETEILT = [
  'spiel:spiel-en Spiel-er Spiel-platz|trink:trink-en trink-bar Trink-glas|fisch:fisch-en Fisch-er Fisch-netz|sport:sport-lich Sport-ler Sport-platz|sand:sand-ig Sand-kasten Sand-burg|schul:Schul-e Schul-haus Schul-weg|brems:brems-en Brems-e Brems-spur|lern:lern-en ver-lern-en Lern-ziel|fest:fest-lich Fest-zelt Dorf-fest|wind:wind-ig Wind-rad Seiten-wind|stein:stein-ig Stein-bruch Edel-stein|tier:tier-isch Tier-arzt Haus-tier|wald:Wald-weg Wald-rand be-wald-et|zeichn:zeichn-en Zeichn-er Zeichn-ung|pflanz:pflanz-en Pflanz-e be-pflanz-en|milch:milch-ig Milch-glas Butter-milch|tisch:Tisch-tuch Tisch-bein Ess-tisch|farb:Farb-e farb-ig farb-los|blitz:blitz-en Blitz-licht blitz-schnell|rauch:rauch-en Rauch-er ver-rauch-t|schraub:schraub-en Schraub-e ver-schraub-en|geld:Geld-schein Geld-beutel Taschen-geld|frag:frag-en Frag-e be-frag-en|lach:lach-en Lach-anfall aus-lach-en',
  'back:back-en Bäck-er Ge-bäck|haus:Haus häus-lich Ge-häus-e|lauf:lauf-en Läuf-er Lauf-rad|kraft:Kraft kräft-ig kraft-los|angst:Angst ängst-lich Angst-hase|zahn:Zahn Zähn-e zahn-los|traum:Traum träum-en ver-träum-t|baum:Baum Bäum-e Baum-haus|ball:Ball Bäll-e Fuss-ball|zahl:Zahl zähl-en be-zahl-en|kampf:Kampf kämpf-en Kämpf-er|druck:Druck drück-en Drück-er|tag:Tag täg-lich Mit-tag|jahr:Jahr jähr-lich Jahr-zehnt|mund:Mund münd-lich Mund-art|stadt:Stadt städt-isch Stadt-plan|fuss:Fuss Füss-e Fuss-weg|land:Land länd-lich Land-ung|nacht:Nacht nächt-lich Nacht-hemd|wunsch:Wunsch Wünsch-e wünsch-en|sturm:Sturm stürm-isch Sturm-wind|luft:Luft lüft-en Lüft-ung|loch:Loch Löch-er loch-en|koch:koch-en Köch-in Koch-topf',
].map((t) => t.split('|').map((z) => { const [stamm, l] = z.split(':'); return { stamm, worte: l.split(' ').map((w) => w.split('-')) } }))
/** Grundform (mit dem Vokal dazwischen) | Wort mit anderem Vokal | drei Wörter der Familie | fremde Wörter = Erklärung */
const VOKAL = zeilen(`
fl-ie-gen|Fl-u-g|Flug Flügel Fliege|Pflug=Mit einem Pflug lockert man den Boden auf.;fleissig=Fleissig ist, wer viel arbeitet.
s-i-ngen|Ges-a-ng|Gesang Sängerin Singvogel|sinken=Wer sinkt, geht im Wasser unter.;Sand=Sand liegt am Strand.
spr-i-ngen|Spr-u-ng|Sprung Sprungbrett Springseil|Spritze=Mit einer Spritze bekommt man eine Impfung.;Spinne=Eine Spinne ist ein Tier mit acht Beinen.
z-ie-hen|Z-u-g|Zug Anzug umziehen|Ziege=Eine Ziege ist ein Tier mit Hörnern.;Ziel=Ein Ziel will man erreichen.
tr-i-nken|Getr-ä-nk|Getränk betrunken Trinkglas|Trick=Mit einem Trick kann man zaubern.;Treppe=Auf einer Treppe geht man hinauf.
b-i-nden|B-a-nd|Band Verband Bindfaden|Bad=Im Bad steht die Dusche.;Bild=Ein Bild hängt an der Wand.
br-e-chen|Br-u-ch|Bruch zerbrechlich Einbrecher|Brust=Die Brust ist ein Teil des Körpers.;Brei=Brei ist ein weiches Essen.
schr-ei-ben|Schr-i-ft|Schrift Schreiber Unterschrift|schreien=Wer schreit, ruft sehr laut.;Schritt=Einen Schritt macht man beim Gehen.
spr-e-chen|Spr-a-che|Sprache Gespräch Sprecherin|springen=Wer springt, ist kurz in der Luft.;sparen=Wer spart, gibt sein Geld nicht aus.
schn-ei-den|Schn-i-tt|Schnitt Schneiderin Abschnitt|Schnee=Schnee fällt im Winter.;schnell=Schnell heisst: mit viel Tempo.
sch-ie-ssen|Sch-u-ss|Schuss Geschoss Torschuss|Schüssel=Aus einer Schüssel isst man Salat.;Schaf=Ein Schaf ist ein Tier mit Wolle.
g-ie-ssen|G-u-ss|Guss Regenguss Giesskanne|Gast=Ein Gast kommt zu Besuch.;Gras=Gras wächst auf der Wiese.
fl-ie-ssen|Fl-u-ss|Fluss flüssig Flüssigkeit|fleissig=Fleissig ist, wer viel arbeitet.;Flasche=In einer Flasche ist ein Getränk.
schl-ie-ssen|Schl-o-ss|Schloss Schluss Schlüssel|Schlange=Eine Schlange ist ein Tier ohne Beine.;schlau=Schlau heisst: klug.
g-e-ben|G-a-be|Gabe Aufgabe angeben|Gabel=Mit einer Gabel isst man.;gelb=Gelb ist eine Farbe.
h-e-lfen|H-i-lfe|Hilfe hilflos Helferin|hell=Hell heisst: mit viel Licht.;Hals=Der Hals ist ein Teil des Körpers.
w-e-rfen|W-u-rf|Wurf Würfel Einwurf|Wurm=Ein Wurm lebt in der Erde.;Wurst=Eine Wurst ist aus Fleisch.
st-e-hen|St-a-nd|Stand aufstehen Verstand|Stein=Ein Stein ist sehr hart.;Stern=Einen Stern sieht man in der Nacht.
n-e-hmen|Ausn-a-hme|Ausnahme Teilnehmer wegnehmen|Nebel=Im Nebel sieht man nicht weit.;Nase=Die Nase ist im Gesicht.
s-i-tzen|s-e-tzen|setzen Sitzplatz Besitzer|Spitze=Die Spitze ist ganz oben.;Suppe=Suppe isst man mit dem Löffel.
l-ie-gen|L-a-ge|Lage Liegestuhl Unterlage|Lüge=Eine Lüge ist nicht wahr.;Leiter=Auf eine Leiter steigt man.
tr-e-ten|Tr-i-tt|Tritt betreten Auftritt|Traum=Einen Traum hat man im Schlaf.;trinken=Trinken muss man bei Durst.
r-ei-ten|R-i-tt|Ritt Ausritt Reiterin|Reihe=In einer Reihe steht man hintereinander.;Rest=Ein Rest bleibt übrig.
b-ei-ssen|B-i-ss|Biss bissig zerbeissen|Birne=Eine Birne ist eine Frucht.;Besen=Mit einem Besen putzt man den Boden.`)
const stammHinweise = (zwei: string): Roh['hinweise'] => ['Welcher Teil kommt in jedem Wort vor?', zwei, 'Ein Beispiel mit anderen Wörtern: «kaufen», «Käufer» und «Verkauf» gehören zusammen. Der Stamm heisst «kauf» oder «käuf».']
const GLEICH = 'Er bleibt überall gleich.'
function stammFinden(s: Schwierigkeit): Roh[] {
  if (s === 3) return VOKAL.map((t, i): Roh => {
    const [g, w, fam, f] = t.split('|'), [grund, wort] = [g, w].map((x) => { const [v, st, n] = x.split('-'); return { v, s: st, n } }), verb = g.replace(/-/g, ''), nomen = w.replace(/-/g, '')
    const fremde = f.split(';').map((x) => x.split('=')), karten = drehe([fam.split(' ')[0], fremde[0][0], ...fam.split(' ').slice(1), fremde[1][0]], i % 5), sinn = Object.fromEntries(fremde), [falsch, erkl] = fremde[0]
    const richtig = `Aus «${grund.s}» wird «${wort.s}».`, nein = `Nein. ${erkl}`
    return {
      art: 'b3', frage: `Welche Wörter gehören zur Familie von «${verb}»? Tippe alle an.`, weg: `Zu «${verb}» gehören ${fam.split(' ').map((x) => `«${x}»`).join(', ').replace(/,(?=[^,]*$)/, ' und')}.`,
      spiel: antippen(karten, karten.map((k) => !sinn[k]), (k) => `${sinn[k]} Hat das mit «${verb}» zu tun?`, 'Der Vokal im Stamm darf anders sein.'),
      hinweise: ['Welche Wörter haben in der Bedeutung mit dem Verb zu tun?', 'Der Vokal im Stamm kann sich ändern. Achte auch auf die Bedeutung.', 'Ein Beispiel mit anderen Wörtern: Zu «finden» gehören «Fund» und «erfinden», aber nicht «Pfund».'],
      schritte: () => [
        wahlKarte('Der Vokal', `«${nomen}» gehört zu «${verb}». Was ändert sich im Stamm?`, { art: 'familie', zeilen: [grund, wort] }, [GLEICH, richtig, `Aus «${grund.s}» wird «${wort.s === 'o' ? 'e' : 'o'}».`].sort(), richtig, 'Vergleiche die beiden Wörter Buchstabe für Buchstabe.', `${richtig} Die Wörter gehören trotzdem zusammen.`),
        wahlKarte('Die Bedeutung', `Gehört «${falsch}» auch zu «${verb}»?`, { art: 'familie', zeilen: [grund, wort, { v: falsch, s: '', n: '' }], an: true, raus: 2 }, [nein, 'Ja. Die Wörter klingen ähnlich.', 'Ja. Die Wörter beginnen fast gleich.'], nein, 'Ein ähnlicher Klang reicht nicht. Was bedeutet das Wort?', `«${falsch}» gehört zu einer anderen Familie.`),
      ],
    }
  })
  return GETEILT[s - 1].map(({ stamm, worte }, i): Roh => {
    const istStamm = (x: string) => wortSchluessel(x).replace(/([aou])e/g, '$1') === wortSchluessel(stamm).replace(/([aou])e/g, '$1'), stuecke = worte.flatMap((w) => (s === 1 ? w : [...w.join('')])), richtig = worte.flatMap((w) => w.flatMap((x) => (s === 1 ? [x] : [...x]).map(() => (istStamm(x) ? String(STAMM) : ''))))
    let n = 0; const reihen = worte.map((w) => { const da = n; n += s === 1 ? w.length : w.join('').length; return da })
    const bild = worte.map((w) => { const k = w.findIndex(istStamm); return { v: w.slice(0, k).join(''), s: w[k], n: w.slice(k + 1).join('') } })
    const uml = bild.find((z) => z.s.toLowerCase() !== stamm)?.s.toLowerCase(), k = uml ? [...uml].findIndex((c, j) => c !== stamm[j]) : -1, was = uml ? `Aus «${stamm[k]}» wird manchmal «${uml[k]}».` : GLEICH
    const andere = [...new Set(worte.flat().filter((x) => !istStamm(x)))].slice(0, 2), laut = ['a', 'o', 'u'].filter((v) => v !== stamm[k]).map((v) => `Aus «${v}» wird manchmal «${UMLAUT[v]}».`)
    return {
      art: `b${s}`, frage: s === 1 ? 'Welcher Teil ist in allen drei Wörtern gleich? Male den Stamm in jedem Wort an.' : 'Male in jedem Wort den Stamm an.', weg: `Der Stamm heisst «${stamm}»${uml ? ` oder «${uml}»` : ''}.`,
      spiel: { art: 'sSatz', woerter: stuecke, richtig, farben: [STAMM], bausteine: s === 1 ? 'stuecke' : 'buchstaben', reihen, ...(s === 1 ? { fallen: stuecke.map((x, j) => (richtig[j] ? '' : `«${x}» steht nicht in allen drei Wörtern. Welcher Teil ist überall gleich?`)) } : {}) },
      hinweise: stammHinweise(s === 1 ? 'Decke zu, was nur in einem Wort steht. Der Rest ist der Stamm.' : 'Der Stamm kann einen Umlaut haben. Aus a wird manchmal ä, aus o wird ö, aus u wird ü.'),
      schritte: () => [
        wahlKarte('Der gemeinsame Teil', `Welcher Teil steckt in allen drei Wörtern${uml ? ', manchmal mit einem Umlaut' : ''}?`, { art: 'familie', zeilen: bild }, [stamm, ...andere.map((x) => x.toLowerCase())].sort(), stamm, 'Schau dir die Wörter untereinander an. Was wiederholt sich?', `Der gemeinsame Teil ist «${stamm}».`),
        wahlKarte('Der Vokal', 'Was geschieht mit dem Vokal im Stamm?', { art: 'familie', zeilen: bild, an: true }, [was, ...(uml ? [GLEICH, laut[i % 2]] : laut.slice(0, 2))].sort(), was, 'Vergleiche den Stamm in den drei Wörtern.', uml ? `${was} Der Stamm bleibt der gleiche.` : 'Der Stamm sieht in allen drei Wörtern gleich aus.'),
      ],
    }
  })
}

/* ---------- 3. Das passende Wort ---------- */
const TYP: Record<string, string> = { p: 'eine Person', s: 'eine Sache', e: 'eine Eigenschaft' }
/** Was fehlt | Grundwort | Satz | passendes Wort | andere Wörter = Bedeutung */
const PASST1 = `
p|fahren|Der □ lenkt den Bus.|Fahrer|Fahrt=eine Reise;Fähre=ein Schiff für Autos;Fahrzeug=zum Beispiel ein Auto
s|spielen|Auf dem □ gibt es eine Rutsche.|Spielplatz|Spieler=jemand, der spielt;Spielzeug=Sachen zum Spielen;Spielkarte=eine Karte zum Spielen
p|kochen|Der □ macht die Suppe.|Koch|Kochtopf=ein Topf zum Kochen;Kochbuch=ein Buch mit Rezepten;Küche=der Raum zum Kochen
e|schlafen|Es ist spät. Ben ist sehr □.|schläfrig|Schlaf=die Ruhe in der Nacht;Schlafsack=ein Sack zum Schlafen;Schlafzimmer=das Zimmer mit dem Bett
s|lesen|Im □ stehen viele Geschichten.|Lesebuch|Leser=jemand, der liest;lesbar=gut zu lesen;Lesebrille=eine Brille zum Lesen
s|schreiben|Ich sitze am □ und mache Hausaufgaben.|Schreibtisch|Schreiber=jemand, der schreibt;Schrift=die Form der Buchstaben;Schreibheft=ein Heft zum Schreiben
s|schwimmen|Im Sommer gehen wir ins □.|Schwimmbad|Schwimmer=jemand, der schwimmt;Schwimmflügel=eine Hilfe für die Arme;Schwimmerin=eine Frau, die schwimmt
p|turnen|Die □ macht einen Handstand.|Turnerin|Turnhalle=ein grosser Raum zum Turnen;Turnschuh=ein Schuh zum Turnen;Turner=ein Mann, der turnt
s|wohnen|Unsere □ hat vier Zimmer.|Wohnung|Bewohner=jemand, der in einem Haus lebt;Wohnort=der Ort, an dem man lebt;wohnlich=gemütlich
e|Freund|Die neue Lehrerin ist sehr □.|freundlich|Freundin=ein Mädchen, das man gut kennt;Freundschaft=wenn sich zwei gern haben;befreundet=gern zusammen
e|Wind|Halte den Hut fest! Heute ist es □.|windig|Windrad=ein Rad, das der Wind dreht;Windjacke=eine Jacke gegen den Wind;windstill=ganz ohne Wind
s|backen|Der Kuchen ist noch im □.|Backofen|Bäcker=jemand, der Brot macht;Gebäck=zum Beispiel Guetzli;Backpulver=ein Pulver für den Teig
s|Zahn|Am Abend putze ich die Zähne mit der □.|Zahnbürste|Zahnarzt=jemand, der Zähne flickt;zahnlos=ohne Zähne;Zahnlücke=ein Loch zwischen den Zähnen
p|Garten|Der □ giesst die Blumen.|Gärtner|Gartentor=die Tür zum Garten;Gartenzaun=der Zaun um den Garten;Gärtnerei=ein Ort, an dem man Pflanzen kauft
p|singen|Die □ steht auf der Bühne und singt.|Sängerin|Gesang=die Musik mit der Stimme;Singvogel=ein Vogel, der singt;Sänger=ein Mann, der singt
s|putzen|Nimm den □ und wische den Tisch ab.|Putzlappen|Putzmittel=ein Mittel gegen Schmutz;Putzraum=ein Raum für die Putzsachen;geputzt=sauber gemacht
s|Schule|Ich packe mein Etui in den □.|Schulsack|Schüler=ein Kind, das zur Schule geht;Schulhaus=das Haus mit den Schulzimmern;Schulweg=der Weg zur Schule
p|lehren|Die □ erklärt uns die Aufgabe.|Lehrerin|Lehre=die Ausbildung in einem Beruf;gelehrt=sehr klug;Lehrer=ein Mann, der unterrichtet
s|Regen|Es ist nass. Nimm den □ mit.|Regenschirm|regnerisch=mit viel Regen;Regenbogen=ein bunter Bogen am Himmel;Regenwurm=ein Tier in der Erde
e|Schmutz|Putze deine Schuhe. Sie sind ganz □.|schmutzig|Schmutzwasser=Wasser, das nicht sauber ist;verschmutzen=etwas dreckig machen;Schmutzfleck=ein dreckiger Punkt
s|wandern|Am Samstag machen wir eine □ auf den Berg.|Wanderung|Wanderer=jemand, der wandert;Wanderschuh=ein Schuh zum Wandern;Wanderweg=ein Weg zum Wandern
e|Mut|Lea springt vom hohen Brett. Sie ist □.|mutig|Mutprobe=eine Aufgabe, für die man Mut braucht;ermutigen=jemandem Mut machen;entmutigt=ohne Mut
p|fischen|Der □ wirft sein Netz ins Wasser.|Fischer|Fischteich=ein Teich mit Fischen;Fischstäbchen=ein Essen aus Fisch;Fischgeschäft=ein Laden für Fisch
s|bauen|Auf der □ steht ein Kran.|Baustelle|Bauarbeiter=jemand, der Häuser baut;Gebäude=zum Beispiel ein Haus;Bauklotz=ein Holzstück zum Spielen`
/** Was fehlt | Grundwort | Satz | richtige Wörter, das erste ist die Lösung | ein anderes Wort der Familie */
const PASST2 = `
p|backen|Der □ verkauft frisches Brot.|Bäcker Bäckermeister|Gebäck
p|laufen|Der schnellste □ gewinnt das Rennen.|Läufer Langläufer Marathonläufer|Laufbahn
p|fahren|Die □ hält den Bus an.|Fahrerin Busfahrerin|Fahrt
p|spielen|Der □ schiesst ein Tor.|Spieler Fussballspieler Mitspieler Gegenspieler|Spielplatz
p|retten|Der □ zieht das Kind aus dem Wasser.|Retter Lebensretter Rettungsschwimmer|Rettung
p|arbeiten|Der □ trägt auf der Baustelle einen Helm.|Arbeiter Bauarbeiter Mitarbeiter|Arbeit
p|reiten|Die □ sitzt auf ihrem Pferd.|Reiterin|Reitstall
p|besuchen|Im Zoo sind heute viele □.|Besucher Besucherinnen Zoobesucher|Besuch
p|erfinden|Der □ hat eine neue Maschine gebaut.|Erfinder|Erfindung
p|finden|Der ehrliche □ gibt das Geld zurück.|Finder|Fund
s|sammeln|Ben zeigt mir seine □ mit 200 Karten.|Sammlung Kartensammlung|Sammler
s|hoffen|Gib nicht auf! Es gibt noch □.|Hoffnung|hoffentlich
s|sitzen|Im Bus war kein □ mehr frei.|Sitz Sitzplatz|Sitzung
s|ausstellen|Im Museum gibt es eine □ über Dinosaurier.|Ausstellung Sonderausstellung|Aussteller
s|verletzen|Nach dem Sturz hat Tim eine □ am Knie.|Verletzung|verletzt
s|kleben|Der Henkel ist ab. Ich brauche einen guten □.|Klebstoff Kleber Klebestift|klebrig
s|feiern|Zum Geburtstag gibt es eine grosse □.|Feier Geburtstagsfeier|Feiertag
s|fragen|Ich verstehe das nicht. Darf ich eine □ stellen?|Frage Zwischenfrage Gegenfrage Rückfrage|fraglich
e|essen|Diesen Pilz kannst du braten. Er ist □.|essbar|Esstisch
e|Schmerz|Die Wunde tut sehr weh. Sie ist □.|schmerzhaft schmerzvoll|schmerzlos
e|Geduld|Mia wartet lange und jammert nicht. Sie ist □.|geduldig|Geduldspiel
e|Eis|Im Winter ist der Wind □.|eisig eiskalt|Eiszapfen
e|Hunger|Ich habe seit dem Morgen nichts gegessen. Ich bin □.|hungrig|Hungersnot
e|Wolke|Man sieht die Sonne nicht. Der Himmel ist □.|bewölkt wolkig wolkenverhangen|wolkenlos`
const PASST3 = `
s|fliegen|Der □ nach Rom dauert nicht lange.|Flug Hinflug Rückflug|Flügel
s|springen|Mit einem grossen □ war die Katze auf dem Dach.|Sprung Luftsprung|Springseil
s|ziehen|Der □ nach Bern fährt auf Gleis 3.|Zug Schnellzug Nachtzug Extrazug|Anzug
s|trinken|An heissen Tagen bestelle ich ein kaltes □.|Getränk|Trinkglas
s|schreiben|Lea hat eine schöne □. Man kann alles gut lesen.|Schrift Handschrift|Schreibtisch
s|schneiden|Der □ mit dem Messer war tief.|Schnitt Einschnitt|Schneiderin
s|singen|Aus der Kirche hört man einen schönen □.|Gesang Chorgesang|Sängerin
s|sprechen|Englisch ist eine □.|Sprache Fremdsprache Weltsprache|Gespräch
s|helfen|Die Frau ist gestürzt und ruft um □.|Hilfe|hilflos
s|fliessen|Die Aare ist ein langer □.|Fluss|Flüssigkeit
s|schliessen|Die Tür ist zu, und ich finde den □ nicht.|Schlüssel Hausschlüssel Türschlüssel Haustürschlüssel Wohnungsschlüssel|Schluss
s|brechen|Nach dem Unfall hat er einen □ am Bein.|Bruch Knochenbruch|Einbrecher
s|werfen|Lea trifft mit dem ersten □ alle Büchsen.|Wurf|Würfel
s|beissen|Der □ des Hundes tut weh.|Biss|bissig
s|reiten|Nach dem langen □ ist das Pferd müde.|Ritt Ausritt|Reiterin
s|nehmen|Alle müssen still sein, ohne □.|Ausnahme|Teilnehmer
s|geben|Diese □ in Mathe kann ich nicht lösen.|Aufgabe Hausaufgabe Matheaufgabe Rechenaufgabe|Angeber
s|stehen|Auf dem Markt hat Oma einen □ mit Gemüse.|Stand Marktstand Gemüsestand Verkaufsstand|Verstand
s|liegen|Die Hütte hat eine schöne □ am See.|Lage|Liegestuhl
s|schiessen|Der □ ging am Tor vorbei.|Schuss Torschuss|Geschoss
s|binden|Um die Wunde kommt ein weisser □.|Verband|Bindfaden
s|treten|Die Band hat heute einen □ auf der Bühne.|Auftritt|Vertreter
e|fliessen|In der Hitze schmilzt Schokolade. Sie wird □.|flüssig|Fluss
s|frieren|In der Nacht gab es □. Der See hat jetzt Eis.|Frost Bodenfrost|Gefrierfach`
function passendesWort(s: Schwierigkeit): Roh[] {
  return zeilen([PASST1, PASST2, PASST3][s - 1]).map((t): Roh => {
    const [typ, grund, satz, r, l] = t.split('|'), [wort, ...mehr] = r.split(' '), [vor, nach] = satz.split('□'), punkte = satz.replace(/□\.?/, '…'), fehlt = TYP[typ]
    const sinn: Tipps = s === 1 ? Object.fromEntries(l.split(';').map((x) => x.split('='))) : {}, anders = s === 1 ? Object.keys(sinn) : [l]
    const verb: Tipps = {}, setze = (k: string, tipp: string) => { if (![wort, ...mehr].some((x) => wortSchluessel(x) === wortSchluessel(k))) verb[wortSchluessel(k)] ??= tipp }
    const stamm = grund.replace(/e?n$/, ''), flach = wort.replace(/[äöü]/g, (c) => ({ ä: 'a', ö: 'o', ü: 'u' })[c]!)
    setze(grund, `Das ist noch das alte Wort. Im Satz fehlt ${fehlt}.`); setze(l, `«${l}» gehört zur Familie, passt aber nicht in den Satz.`)
    if (flach !== wort) setze(flach, 'Fast. Ein Buchstabe im Stamm ändert sich.')
    if (typ === 'p') { setze(wort.endsWith('in') ? wort.slice(0, -2) : `${wort}in`, 'Fast. Lies auch das Wort vor der Lücke. Passt es dazu?'); setze(stamm, 'Das ist erst der Stamm. Im Satz fehlt eine Person.') }
    if (s === 3) setze(stamm, 'Der Vokal im Stamm ändert sich. Sprich verschiedene Formen des Verbs laut.'); else setze(stamm, `Das ist erst der Stamm. Im Satz fehlt ${fehlt}.`)
    return {
      art: `c${s}${typ}`, frage: s === 1 ? `«${punkte}» Welches Wort aus der Familie von «${grund}» passt?` : `Setze ein Wort aus der Familie von «${grund}» ein.`, weg: satz.replace('□', wort),
      ...(s === 1 ? { wahl: [{ text: wort, feedback: '' }, ...anders.map((x) => ({ text: x, feedback: `«${gross(x)}» heisst: ${sinn[x]}. Passt das in den Satz?` }))] }
        : { spiel: { art: 'sFall' as const, satz, grund: [wort], ohneGrund: true, richtig: [wort], mehr: [mehr], genau: true, verb: [verb], eigen: [`Das Wort muss zu «${grund}» gehören und in den Satz passen.`] } }),
      hinweise: ['Was fehlt im Satz: eine Person, eine Sache oder eine Eigenschaft?', s === 3 ? 'Der Vokal im Stamm ändert sich hier. Sprich verschiedene Formen des Verbs laut.' : 'Der Stamm bleibt gleich oder fast gleich. Manchmal ändert sich ein Vokal.', 'Ein Beispiel mit anderen Wörtern: Zu «tanzen» gehören «der Tänzer» und «der Tanz».'],
      schritte: () => [
        wahlKarte('Was fehlt?', `«${punkte}» Was fehlt in diesem Satz?`, null, Object.values(TYP), fehlt, 'Lies den Satz laut. Frage: Wer? Was? Oder wie?', `Es fehlt ${fehlt}.`),
        { ...wahlKarte('Das Wort', `Welches Wort aus der Familie von «${grund}» passt?`, { art: 'wortprobe', wort, satz: [vor.trim(), nach.trim()], form: wort, raten: true, wortart: typ === 'e' ? 2 : 0, schild: typ === 'e' ? 'Eigenschaft' : typ === 'p' ? 'Person' : 'Sache' }, [wort, ...(s === 1 ? anders.slice(0, 2) : [grund, l])].sort(), wort, 'Setze jedes Wort in den Satz ein.', `«${gross(wort)}» passt.`), tippZu: (e: string) => (sinn[e] ? `«${gross(e)}» heisst: ${sinn[e]}.` : `«${e}» passt nicht in den Satz. Es fehlt ${fehlt}.`) },
      ],
    }
  })
}

/* ---------- 4. Ein Wort bauen ---------- */
/** Grundwort | Satz | Bausteine (v: Vorsilbe, s: Stamm, n: Nachsilbe) | zwei Bausteine, die nicht passen */
const BAU1 = `
lesen|Jemand, der gern liest, ist ein □.|s:Les n:er|bar ung
rauchen|Jemand, der raucht, ist ein □.|s:Rauch n:er|bar los
fischen|Jemand, der Fische fängt, ist ein □.|s:Fisch n:er|bar ung
wandern|Jemand, der gern wandert, ist ein □.|s:Wander n:er|ung bar
denken|Etwas, das man denken kann, ist □.|s:denk n:bar|er ung
trinken|Wasser, das man trinken kann, ist □.|s:trink n:bar|er ung
dehnen|Ein Gummi, den man dehnen kann, ist □.|s:dehn n:bar|er ung
heilen|Eine Krankheit, die man heilen kann, ist □.|s:heil n:bar|er ung
Zahn|Ein Baby, das noch keine Zähne hat, ist □.|s:zahn n:los|ig bar
Ziel|Wer kein Ziel hat, läuft □ herum.|s:ziel n:los|ig bar
Schlaf|Eine Nacht ohne Schlaf ist □.|s:schlaf n:los|ig bar
Wind|Ein Tag mit viel Wind ist □.|s:wind n:ig|los bar
Schleim|Eine Schnecke mit viel Schleim ist □.|s:schleim n:ig|los bar
Haar|Ein Hund mit vielen Haaren ist □.|s:haar n:ig|los bar
schön|Ein Bild, das nicht schön ist, ist □.|v:un s:schön|ver miss
klar|Eine Frage, die nicht klar ist, ist □.|v:un s:klar|er be
treu|Ein Freund, der nicht treu ist, ist □.|v:un s:treu|be ver
echt|Gold, das nicht echt ist, ist □.|v:un s:echt|be miss
reif|Ein Apfel, der noch nicht reif ist, ist □.|v:un s:reif|be er
messen|Wenn man etwas misst, macht man eine □.|s:Mess n:ung|er bar
leiten|Das Wasser fliesst durch eine □.|s:Leit n:ung|er bar
gesund|Wer nicht krank ist, freut sich über seine □.|s:Gesund n:heit|ung bar
heiter|Alle sind heiter und lachen. Es herrscht □.|s:Heiter n:keit|ung los
neu|Etwas, das ganz neu ist, ist eine □.|s:Neu n:heit|ung los`
/** Grundwort | Satz | Stamm-Nachsilbe | weitere richtige Wörter */
const BAU2 = `
verkaufen|Jemand, der etwas verkauft, ist ein □.|Verkäuf-er|
tanzen|Jemand, der tanzt, ist ein □.|Tänz-er|
rauben|Jemand, der eine Bank ausraubt, ist ein □.|Räub-er|Bankräuber
jagen|Jemand, der Tiere jagt, ist ein □.|Jäg-er|
wählen|Jemand, der wählt, ist ein □.|Wähl-er|
träumen|Jemand, der viel träumt, ist ein □.|Träum-er|
schwimmen|Jemand, der schwimmt, ist ein □.|Schwimm-er|
gewinnen|Jemand, der ein Spiel gewinnt, ist ein □.|Gewinn-er|
verlieren|Jemand, der ein Spiel verliert, ist ein □.|Verlier-er|
zuschauen|Jemand, der bei einem Spiel zuschaut, ist ein □.|Zuschau-er|
lügen|Jemand, der oft lügt, ist ein □.|Lüg-ner|
reden|Jemand, der vor vielen Leuten redet, ist ein □.|Red-ner|
helfen|Jemand, der anderen hilft, ist ein □.|Helf-er|
mieten|Jemand, der eine Wohnung mietet, ist ein □.|Miet-er|
Musik|Jemand, der Musik macht, ist ein □.|Musik-er|Musikant
drucken|Eine Maschine, die druckt, ist ein □.|Druck-er|
wecken|Eine Uhr, die dich am Morgen weckt, ist ein □.|Weck-er|
rechnen|Ein Gerät, das für dich rechnet, ist ein □.|Rechn-er|Taschenrechner
öffnen|Ein Ding, das Flaschen öffnet, ist ein □.|Öffn-er|Flaschenöffner
bohren|Ein Werkzeug, das Löcher bohrt, ist ein □.|Bohr-er|
ordnen|Alles liegt am richtigen Platz. Es herrscht □.|Ordn-ung|
verspäten|Der Zug kommt zu spät. Er hat eine □.|Verspät-ung|
begrüssen|Am Anfang begrüsst uns der Direktor. Das ist die □.|Begrüss-ung|
entdecken|Wer etwas Neues entdeckt, macht eine □.|Entdeck-ung|`
/** Grundwort | Satz | un-Mitte-Nachsilbe | weitere richtige Wörter */
const BAU3 = `
lesen|Diese Schrift kann man nicht lesen. Sie ist □.|un-les-bar|unleserlich
trennen|Die zwei Freundinnen kann man nicht trennen. Sie sind □.|un-zertrenn-lich|untrennbar
hören|Diesen Ton kann man nicht hören. Er ist □.|un-hör-bar|
sehen|Einen Geist kann man nicht sehen. Er ist □.|un-sicht-bar|
glauben|Das kann ich nicht glauben. Es ist □.|un-glaub-lich|unglaubhaft
vergessen|Diesen Tag kann ich nie vergessen. Er ist □.|un-vergess-lich|
bezahlen|Dieses Haus kann niemand bezahlen. Es ist □.|un-bezahl-bar|
brauchen|Den kaputten Schirm kann man nicht brauchen. Er ist □.|un-brauch-bar|
lösen|Dieses Rätsel kann man nicht lösen. Es ist □.|un-lös-bar|
heilen|Diese Krankheit kann man nicht heilen. Sie ist □.|un-heil-bar|
besiegen|Den Drachen kann man nicht besiegen. Er ist □.|un-besieg-bar|
erreichen|Lea kann man heute nicht erreichen. Sie ist □.|un-erreich-bar|
zerbrechen|Dieses Glas kann man nicht zerbrechen. Es ist □.|un-zerbrech-lich|
denken|Ferien ohne Meer kann sich Mia nicht denken. Sie sind für sie □.|un-denk-bar|
trinken|Das schmutzige Wasser kann man nicht trinken. Es ist □.|un-trink-bar|
verstehen|Diesen Satz kann niemand verstehen. Er ist □.|un-verständ-lich|
bewohnen|Das alte Haus kann man nicht bewohnen. Es ist □.|un-bewohn-bar|
verwechseln|Seine Stimme kann man nicht verwechseln. Sie ist □.|un-verwechsel-bar|
berechnen|Das Wetter kann man nicht genau berechnen. Es ist □.|un-berechen-bar|
messen|Die Grösse des Weltalls kann man nicht messen. Sie ist □.|un-ermess-lich|unmessbar
beschreiben|Diese Freude kann man nicht beschreiben. Sie ist □.|un-beschreib-lich|
ertragen|Diesen Lärm kann man nicht ertragen. Er ist □.|un-erträg-lich|
zerstören|Diese Mauer kann man nicht zerstören. Sie ist □.|un-zerstör-bar|
überhören|Diese Sirene kann man nicht überhören. Sie ist □.|un-überhör-bar|`
const BAU_HINWEISE = (s: Schwierigkeit): Roh['hinweise'] => ['Ist im Satz eine Person, eine Sache oder eine Eigenschaft gesucht?',
  ['«er» am Schluss macht oft eine Person daraus. «bar» heisst oft: Man kann es tun. «un» macht das Gegenteil.', '«er» am Schluss macht oft eine Person oder ein Gerät daraus. «ung» macht eine Sache daraus.', '«bar» und «lich» heissen oft: Man kann es tun. «un» macht das Gegenteil daraus.'][s - 1],
  'Ein Beispiel mit anderen Wörtern: Wer malt, ist ein Maler. Was man nicht teilen kann, ist unteilbar.']
function wortBauen(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(BAU1).map((t, i): Roh => {
    const [grund, satz, b, f] = t.split('|'), stuecke = b.split(' ').map((x) => ({ f: { v: VOR, s: STAMM, n: NACH }[x[0]]!, t: x.slice(2) })), falsch = f.split(' '), stamm = stuecke.find((x) => x.f === STAMM)!.t, zusatz = stuecke.find((x) => x.f !== STAMM)!, vorn = zusatz.f === VOR
    const wort = stuecke.map((x) => x.t).join(''), mit = (x: string) => { const w = vorn ? x + stamm : stamm + x; return /^(er|ung|heit|keit)$/.test(x) && !vorn ? gross(w) : vorn ? w : w.toLowerCase() }, karten = drehe([stamm, zusatz.t, ...falsch], i % 4), punkte = satz.replace(/□\.?/, '…'), name = vorn ? 'Vorsilbe' : 'Nachsilbe'
    return {
      art: `d1${zusatz.t}`, frage: `«${punkte}» Baue das Wort, das fehlt.`, weg: satz.replace('□', wort),
      spiel: { art: 'sPlan', bau: true, plan: stuecke.map((x) => x.f), karten, arten: karten.map((k) => (k === stamm ? STAMM : zusatz.f)), loesungen: [stuecke.map((x) => karten.indexOf(x.t))], fallen: karten.map((k) => (falsch.includes(k) ? `Das gibt «${mit(k)}». Passt das in den Satz?` : '')) },
      hinweise: BAU_HINWEISE(s),
      schritte: () => [
        wahlKarte('Der Stamm', `Das Wort gehört zu «${grund}». Welcher Baustein ist der Stamm?`, { art: 'bausteine', teile: [{ t: stamm, vorher: grund, f: STAMM }], modus: 'farbe' }, [stamm, zusatz.t, falsch[0]].sort(), stamm, `Welcher Baustein steckt in «${grund}»?`, `Der Stamm ist «${stamm.toLowerCase()}».`),
        wahlKarte(`Die ${name}`, `«${punkte}» Welches Wort passt?`, { art: 'bausteine', teile: stuecke, modus: 'dazu' }, [zusatz.t, ...falsch].map(mit).sort(), wort, 'Setze jedes Wort in den Satz ein. Welches gibt es?', `Die ${name} «${zusatz.t}» passt: ${wort}.`),
      ],
    }
  })
  return zeilen(s === 2 ? BAU2 : BAU3).map((t): Roh => {
    const [grund, satz, b, m] = t.split('|'), st = b.split('-'), wort = st.join(''), mehr = m ? m.split(' ') : [], punkte = satz.replace(/□\.?/, '…'), end = st.at(-1)!, mitte = st.at(-2)!, stamm = grund.replace(/e?n$/, '')
    const verb: Tipps = {}, setze = (k: string, tipp: string) => { if (![wort, ...mehr].some((x) => wortSchluessel(x) === wortSchluessel(k))) verb[wortSchluessel(k)] ??= tipp }
    const flach = wort.replace(/[äöü]/g, (c) => ({ ä: 'a', ö: 'o', ü: 'u' })[c]!)
    setze(grund, 'Das ist noch das alte Wort. Baue daraus ein neues.'); if (flach !== wort) setze(flach, /[äöü]/.test(grund) ? 'Fast. Schau dir den Vokal im Stamm genau an.' : 'Fast. Ein Buchstabe im Stamm ändert sich.')
    if (s === 2) { setze(stamm, 'Das ist erst der Stamm. Welche Nachsilbe passt dazu?'); for (const x of [mitte, stamm]) for (const e of ['er', 'ung', 'bar', 'lich', 'los', 'ling']) setze(x + e, 'Der Anfang stimmt. Lies den Satz laut und probiere eine andere Nachsilbe.'); setze(`${wort}in`, 'Im Satz steht «ein». Passt dein Wort dazu?') }
    else {
      for (const x of [mitte, stamm]) for (const e of ['bar', 'lich']) setze(x + e, 'Hier fehlt das Gegenteil. Welche Vorsilbe heisst «nicht»?')
      for (const x of [mitte, stamm, grund]) setze(`un${x}`, 'Der Anfang stimmt. Welche Nachsilbe macht daraus ein Adjektiv?')
      for (const x of [mitte, stamm]) for (const e of ['bar', 'lich', 'ig', 'los', 'haft', 'sam', 'isch']) setze(`un${x}${e}`, 'Die Vorsilbe stimmt. Sprich das Wort laut. Klingt es so, wie du es kennst?')
    }
    const klein = mitte.toLowerCase(), neu = klein !== stamm.toLowerCase()
    return {
      art: `d${s}${end}`, frage: `Baue aus «${grund}» das Wort, das fehlt.`, weg: satz.replace('□', wort),
      spiel: { art: 'sFall', satz, grund: [wort], ohneGrund: true, richtig: [wort], mehr: [mehr], genau: true, verb: [verb], eigen: [s === 2 ? `Das Wort hat den Stamm von «${grund}» und eine Nachsilbe.` : 'Baue das Gegenteil: eine Vorsilbe, den Stamm und eine Nachsilbe.'] },
      hinweise: BAU_HINWEISE(s),
      schritte: () => (s === 2 ? [
        wahlKarte('Der Anfang', `Wie beginnt das neue Wort zu «${grund}»?`, { art: 'bausteine', teile: [{ t: mitte, vorher: grund, f: STAMM }], modus: 'farbe', ohneNamen: true }, [...new Set([klein, stamm.toLowerCase(), grund.toLowerCase() === klein ? `${klein}e` : grund.toLowerCase(), klein.slice(0, -1)])].slice(0, 3).sort(), klein, 'Sprich das neue Wort laut, das du suchst.', neu ? `Ein Buchstabe ändert sich: ${klein}.` : `Das neue Wort beginnt mit «${klein}».`),
        wahlKarte('Die Nachsilbe', `«${punkte}» Welches Wort passt?`, { art: 'bausteine', teile: [{ t: mitte }, { t: end, f: NACH }], modus: 'dazu' }, [end, ...['ung', 'bar', 'er'].filter((x) => x !== end && !(end === 'ner' && x === 'er'))].slice(0, 3).map((x) => mitte + x).sort(), wort, 'Setze jedes Wort in den Satz ein.', `Die Nachsilbe «${end}» passt: ${wort}.`),
      ] : [
        wahlKarte('Die Vorsilbe', `«${punkte}» Welche Vorsilbe macht das Gegenteil daraus?`, { art: 'bausteine', teile: [{ t: 'un', f: VOR }, { t: mitte }], modus: 'dazu' }, ['be', 'un', 'ver'], 'un', 'Im Satz steht: Man kann es nicht. Welche Vorsilbe heisst «nicht»?', '«un» heisst: nicht.'),
        wahlKarte('Die Nachsilbe', 'Welches Wort gibt es?', { art: 'bausteine', teile: [{ t: `un${mitte}` }, { t: end, f: NACH }], modus: 'dazu' }, [end, 'ung', 'er'].map((x) => `un${mitte}${x}`).sort(), wort, 'Gesucht ist eine Eigenschaft. Sprich die Wörter laut.', `Die Nachsilbe «${end}» passt: ${wort}.`),
      ]),
    }
  })
}

export const ERZEUGER3: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortschatz3-fremd': fremdesWort, 'wortschatz3-stamm': stammFinden, 'wortschatz3-passend': passendesWort, 'wortschatz3-bauen': wortBauen }
export const NAMEN3: Record<string, string> = { 'wortschatz3-fremd': 'Wer gehört nicht dazu?', 'wortschatz3-stamm': 'Den Stamm finden', 'wortschatz3-passend': 'Das passende Wort', 'wortschatz3-bauen': 'Ein Wort bauen' }
