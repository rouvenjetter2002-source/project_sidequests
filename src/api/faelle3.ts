/*
  «Nomen und die 4 Fälle», Level 3: Dativ (docs/FAELLE-STUFE-3.md).
  Jeder Satz ist von Hand bestimmt und kommt nur einmal vor, auch nicht in Level 2. Nicht dabei: Präpositionen («mit dem Bus»),
  Verben mit zwei möglichen Fällen (rufen, lehren) und männliche Nomen mit besonderer Endung in der Einzahl (dem Löwen).
*/
import type { ErkKarte } from './erklaerungKarte'
import { akkusativ, frage, fragKarte, gross, kurzFrage, lies, malen, mitte, verbKarte, volleFrage, wahlKarte, zeilen, type Fall, type Satz } from './faelle2'
import { mische, zufallVon } from './grundStufe1'
import { FALLFRAGE, FALLNAMEN, nurWort, type SpracheSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'

/* ---------- Dativ antippen: <Nominativ>, {Akkusativ}, [Dativ], *Verb* ---------- */
const ANTIPPEN = [`
<Tim> *hilft* [seiner Oma].
<Das Velo> *gehört* [meinem Bruder].
<Der Hund> *folgt* [dem Kind].
<Lea> *dankt* [der Lehrerin].
<Die Suppe> *schmeckt* [dem Baby].
<Das Kleid> *gefällt* [meiner Tante].
<Mia> *antwortet* [dem Arzt].
<Papa> *gratuliert* [der Siegerin].
<Die Klasse> *winkt* [dem Busfahrer].
<Noah> *folgt* [seiner Schwester].
<Der Ball> *gehört* [dem Trainer].
<Anna> *hilft* [dem Gärtner].
<Oma> *dankt* [dem Verkäufer].
<Die Katze> *folgt* [der Maus].
<Das Geschenk> *gefällt* [dem Mädchen].
<Der Käse> *schmeckt* [dem Kater].
<Ben> *winkt* [seinem Freund].
<Der Direktor> *gratuliert* [dem Team].
<Die Schülerin> *antwortet* [der Lehrerin].
<Der Rucksack> *gehört* [meiner Freundin].
<Die Feuerwehr> *hilft* [der Familie].
<Der Film> *gefällt* [meinem Vater].
<Mama> *dankt* [dem Handwerker].
<Das Zelt> *gehört* [der Schule].`, `
<Die Lehrerin> *erklärt* [den Kindern] {das Spiel}.
<Mein Onkel> *schenkt* [meiner Schwester] {eine Kette}.
Heute *bringt* <der Kellner> [dem Gast] {die Suppe}.
<Tim> *leiht* [seinem Freund] {das Velo}.
<Oma> *erzählt* [den Enkeln] {eine Geschichte}.
Morgen *schickt* <Lea> [ihrer Tante] {ein Paket}.
<Der Verkäufer> *zeigt* [der Kundin] {einen Mantel}.
<Mama> *kauft* [dem Baby] {einen Schnuller}.
<Die Bäuerin> *gibt* [den Kühen] {frisches Heu}.
<Noah> *bringt* [seiner Mutter] {den Kaffee}.
Heute *erklärt* <Papa> [meinem Bruder] {die Regeln}.
<Der Trainer> *gibt* [dem Spieler] {den Ball}.
<Anna> *zeigt* [ihrer Freundin] {das Zimmer}.
Gestern *verkaufte* <der Händler> [dem Paar] {ein Sofa}.
<Opa> *schenkt* [dem Kind] {einen Drachen}.
<Die Ärztin> *gibt* [dem Mann] {eine Spritze}.
Abends *erzählt* <mein Vater> [den Zwillingen] {ein Märchen}.
<Ben> *leiht* [der Nachbarin] {einen Schirm}.
<Das Mädchen> *schickt* [seinem Vater] {ein Foto}.
<Die Köchin> *bringt* [den Gästen] {das Dessert}.
Heute *kauft* <Mia> [ihrem Hund] {eine Leine}.
<Die Polizistin> *zeigt* [dem Fahrer] {den Weg}.
<Unser Hauswart> *gibt* [der Lehrerin] {den Schlüssel}.
Sofort *schenkt* <der Clown> [den Kindern] {einen Ballon}.`, `
[Den Gästen] *schmeckt* <der Kuchen> sehr gut.
[Der Trainerin] *gehört* <der rote Ball>.
[Den Schülern] *gefällt* <das neue Buch>.
[Meiner kleinen Schwester] *schenkt* <Opa> {einen Teddy}.
[Den Kindern] *erzählt* <die Grossmutter> {ein Märchen}.
[Der alten Frau] *hilft* <ein Schüler> gern.
{Den Weg} *zeigt* <die Polizistin> [den Wanderern].
{Den Brief} *schickt* <Lea> [ihrer Freundin] erst morgen.
[Dem müden Hund] *folgt* langsam <die Katze>.
[Den Siegern] *gratuliert* <der Direktor> zuerst.
[Der Klasse] *erklärt* <die Lehrerin> {die Aufgabe} nochmals.
{Das Velo} *hat* <Tim> [seinem Cousin] *geliehen*.
[Dem Sänger] *hört* <das Publikum> gespannt *zu*.
[Den Vögeln] *gibt* <Oma> täglich {frische Körner}.
[Der Nachbarin] *hat* <mein Vater> {den Schlüssel} *gegeben*.
{Einen Blumenstrauss} *bringt* <Papa> heute [der Grossmutter].
[Den Eltern] *hat* <das Theater> gut *gefallen*.
[Unserer Lehrerin] *schenkt* <die Klasse> {eine Pflanze}.
[Dem neuen Schüler] *zeigt* <Mia> {das Schulhaus}.
{Den alten Traktor} *verkauft* <die Bäuerin> [dem Händler].
[Den Zuschauern] *winkt* <die Siegerin> fröhlich.
[Der Katze] *schmeckt* <der Fisch> nicht.
{Die Hausaufgaben} *erklärt* <Noah> [seinem Freund] geduldig.
[Den Enkeln] *kauft* <Opa> {ein grosses Eis}.`].map((t) => zeilen(t).map((x) => lies(x, 2)))

export function dativAntippen(s: Schwierigkeit): Roh[] {
  return ANTIPPEN[s - 1].map((x): Roh => {
    const fallen = x.rolle.map((r, i) => {
      const w = `«${nurWort(x.woerter[i])}»`
      if (r === '1') return `${w} ist das Verb. Es steckt schon in der Frage.`
      if (r === '') return `${w} gehört nicht zum Dativ. Frage: «${kurzFrage(x, 2)}»`
      return `«${x.teil[Number(r) - 6]}» antwortet auf «${FALLFRAGE[Number(r) - 6]}?». Gefragt ist ${s === 1 ? '«Wem?»' : 'der Dativ'}.`
    })
    return {
      art: `d${s}`, spiel: malen(x, [8], [], fallen), weg: `${volleFrage(x, 2)} ${gross(x.teil[2])}. Das ist der Dativ.`,
      frage: s === 1 ? `${volleFrage(x, 2)} Tippe die Antwort im Satz an.` : 'Welcher Satzteil ist der Dativ? Tippe alle seine Wörter an.',
      hinweise: ['Suche zuerst das Verb. Was geschieht in diesem Satz?', 'Nach dem Dativ fragst du «Wem?».', s === 1 ? 'Antworte laut, nur mit Wörtern aus dem Satz. Gehört noch ein Begleitwort dazu?' : `Stelle diese Frage: «${kurzFrage(x, 2)}»`],
      schritte: () => [verbKarte(x, 2), fragKarte(x, 2, ['1'], true)],
    }
  })
}

/* ---------- Akkusativ oder Dativ? ---------- */
const EINER = `
<Ich> *helfe* [dem Hund].
<Wir> *danken* [dem Arzt].
<Du> *folgst* [der Strasse].
<Er> *antwortet* [der Lehrerin].
<Ich> *winke* [meinem Vater].
<Sie> *gratuliert* [dem Sieger].
<Wir> *helfen* [der Nachbarin].
<Der Hut> *gehört* [dem Clown].
<Die Musik> *gefällt* [der Tänzerin].
<Das Futter> *schmeckt* [dem Esel].
<Du> *dankst* [deiner Mutter].
<Er> *folgt* [dem Zug].
<Ich> *sehe* {den Hund}.
<Wir> *begrüssen* {den Arzt}.
<Du> *malst* {die Strasse}.
<Er> *fragt* {die Lehrerin}.
<Ich> *suche* {meinen Vater}.
<Sie> *kennt* {den Sieger}.
<Wir> *hören* {die Nachbarin}.
<Das Kind> *findet* {den Hut}.
<Die Ärztin> *heilt* {die Patientin}.
<Ich> *führe* {den Esel}.
<Du> *umarmst* {deine Mutter}.
<Er> *zieht* {den Wagen}.`
/** Zwei Sätze pro Aufgabe. Mittel: Der zweite hat nur einen Satzteil, abwechselnd Dativ und Akkusativ */
const PAARE = [[`
<Sie> *schenkt* [dem Bruder] {ein Buch}.
<Ich> *gebe* [der Katze] {die Milch}.
<Wir> *zeigen* [dem Besuch] {den Garten}.
<Er> *bringt* [der Chefin] {die Post}.
<Du> *leihst* [dem Nachbarskind] {deinen Schlitten}.
<Ich> *schicke* [meinem Onkel] {eine Karte}.
<Tim> *erklärt* [dem Grossvater] {das Handy}.
<Wir> *kaufen* [der Lehrerin] {einen Blumentopf}.
<Sie> *erzählt* [dem Publikum] {einen Witz}.
<Ich> *verkaufe* [der Nachbarin] {mein Velo}.
<Er> *schenkt* [seiner Freundin] {einen Ring}.
<Du> *gibst* [dem Pferd] {eine Karotte}.
<Ich> *zeige* [dem Arzt] {die Wunde}.
<Wir> *bringen* [der Tante] {den Koffer}.
<Sie> *leiht* [dem Cousin] {das Zelt}.
<Lea> *schickt* [der Grossmutter] {ein Bild}.
<Er> *erklärt* [der Klasse] {den Versuch}.
<Ich> *kaufe* [dem Vater] {eine Mütze}.
<Mia> *erzählt* [der Freundin] {den Traum}.
<Wir> *verkaufen* [dem Händler] {das Auto}.
<Du> *schenkst* [deiner Schwester] {einen Stift}.
<Ich> *gebe* [dem Kellner] {das Geld}.
<Sie> *zeigt* [der Polizistin] {den Ausweis}.
<Er> *bringt* [dem Chef] {den Schlüssel}.`, `
<Er> *liest* {das Heft}.
<Wir> *folgen* [dem Weg].
<Ich> *putze* {die Küche}.
<Das Buch> *gehört* [der Schule].
<Wir> *suchen* {den Ausgang}.
<Er> *hilft* [der Mutter].
<Sie> *öffnet* {das Fenster}.
<Ich> *danke* [dem Koch].
<Du> *wirfst* {den Stein}.
<Das Spiel> *gefällt* [dem Kind].
<Ich> *trinke* {den Sirup}.
<Du> *antwortest* [der Ärztin].
<Er> *baut* {eine Hütte}.
<Die Pizza> *schmeckt* [dem Hund].
<Wir> *hören* {das Konzert}.
<Sie> *winkt* [der Freundin].
<Sie> *malt* {die Wand}.
<Wir> *gratulieren* [dem Brautpaar].
<Ich> *repariere* {den Drucker}.
<Ich> *folge* [der Spur].
<Du> *isst* {die Banane}.
<Der Koffer> *gehört* [dem Fahrer].
<Er> *findet* {den Ring}.
<Er> *dankt* [der Verkäuferin].`], [`
[Meiner Tante] *zeige* <ich> {die Fotos}.
[Den Kindern] *bringt* <Lea> {einen Kuchen}.
{Den Schlüssel} *gebe* <ich> [der Nachbarin].
[Den Eltern] *schicken* <wir> {einen Brief}.
{Die Regeln} *erklärt* <sie> [den Spielern].
[Der Freundin] *leihst* <du> {deine Jacke}.
{Das alte Auto} *verkauft* <er> [den Händlern].
[Den Vögeln] *geben* <wir> {die Brotkrümel}.
[Der kleinen Cousine] *schenke* <ich> {meine Puppe}.
{Die Geschichte} *erzählt* <Opa> [den Enkelinnen].
[Den Gästen] *bringt* <die Köchin> {die Vorspeise}.
{Einen Teddy} *kauft* <sie> [der Nichte].
[Unserer Klasse] *zeigt* <der Förster> {die Tierspuren}.
{Das Geheimnis} *erzähle* <ich> [meiner Schwester].
[Den Zuschauern] *zeigt* <der Zauberer> {den Trick}.
{Die Rechnung} *schicken* <wir> [der Kundin].
[Den Pferden] *gibt* <das Mädchen> {die Äpfel}.
{Den Ball} *gibt* <Ben> [der Torhüterin].
[Der Grossmutter] *bringen* <wir> {die Einkäufe}.
{Die Aufgabe} *erklärt* <Noah> [den Mitschülern].
[Den Geschwistern] *kaufe* <ich> {die Tickets}.
{Den Hammer} *leiht* <Papa> [der Handwerkerin].
[Meiner Lehrerin] *schenke* <ich> {eine Rose}.
{Den Hamster} *zeigt* <Mia> [den Freundinnen].`, `
[Der Königin] *bringt* <der Diener> {die Krone}.
{Das Futter} *geben* <wir> [den Hühnern].
[Den Schülerinnen] *erklärt* <er> {den Versuch}.
{Die Wahrheit} *erzählst* <du> [deiner Mutter].
[Der Siegerin] *gibt* <die Präsidentin> {den Pokal}.
{Die Bücher} *schicke* <ich> [den Brüdern].
[Den Nachbarinnen] *verkaufen* <wir> {die Tomaten}.
{Den Stadtplan} *zeigt* <er> [der Touristin].
[Den Babys] *gibt* <die Pflegerin> {den Brei}.
{Eine Decke} *bringt* <er> [der Patientin].
[Den Tieren] *kauft* <sie> {das Heu}.
{Die Halskette} *schenkt* <Onkel Paul> [seiner Frau].
[Der Ärztin] *zeige* <ich> {den Finger}.
{Den Witz} *erzählt* <Tim> [den Cousins].
[Den Mädchen] *leihen* <wir> {die Schlitten}.
{Die Münzen} *gebe* <ich> [der Musikerin].
[Den Lehrern] *schickt* <der Direktor> {die Einladung}.
{Den Kaffee} *bringt* <er> [der Dame].
[Der Katze] *kauft* <Anna> {ein Körbchen}.
{Die Stiefel} *verkauft* <sie> [den Wanderern].
[Den Söhnen] *erklärt* <die Mutter> {den Plan}.
{Das Rezept} *schicke* <ich> [der Tante].
[Den Eseln] *gibt* <die Bäuerin> {die Rüben}.
{Die Lösung} *zeigst* <du> [den Kindern].`]].map((l) => l.map((t) => zeilen(t).map((x) => lies(x, 2))))

/** Die markierten Satzteile in der Reihenfolge im Satz */
interface Teil { satz: Satz; fall: Fall; von: number; bis: number; text: string }
const teileVon = (x: Satz): Teil[] => ([1, 2] as Fall[]).filter((f) => x.teil[f]).map((fall): Teil => {
  const r = String(6 + fall), von = x.rolle.indexOf(r), bis = x.rolle.lastIndexOf(r)
  return { satz: x, fall, von, bis, text: x.woerter.slice(von, bis + 1).map(nurWort).join(' ') }
}).sort((a, b) => a.von - b.von)
/** Welche Frage passt? Danach leuchtet der Satzteil in der Farbe seines Falls */
const frageKarte = (t: Teil, titel = 'Zuerst die Frage'): ErkKarte => {
  const x = t.satz, spiel = malen(x, [6 + t.fall]), wahl = FALLFRAGE.map((_, k) => frage(x, k, x.teil[0]))
  return wahlKarte(titel, `Welche Frage passt zu «${t.text}»?`, { art: 'satz', spiel, vorher: x.woerter.map(() => ''), nachher: spiel.richtig }, wahl, wahl[t.fall], `Lies jede Frage laut und antworte mit «${t.text}».`, `«${FALLFRAGE[t.fall]}?» gehört zum ${FALLNAMEN[t.fall]}.`)
}
/** «den» oder «dem» in den Satz setzen */
export function denDem(titel: string, statt: string, vor: string, nach: string, wort: string, f: Fall, lob: (passt: string) => string): ErkKarte {
  const formen = [`den ${wort}`, `dem ${wort}`].map((t) => (vor ? t : gross(t))), passt = formen[f - 1]
  return wahlKarte(titel, `${statt ? `Statt «${statt}»: ` : ''}Passt «${mitte(formen[0])}» oder «${mitte(formen[1])}»?`, { art: 'wortprobe', wort: passt, satz: [vor, nach], form: passt, raten: true, wortart: 6 + f, schild: FALLNAMEN[f] }, formen, passt, 'Lies den Satz mit beiden Formen laut.', lob(mitte(passt)))
}
const probeKarte = (t: Teil) => denDem('Ersatzprobe', t.text, t.satz.woerter.slice(0, t.von).join(' '), `${t.satz.woerter.slice(t.bis + 1).join(' ')}${/[.]$/.test(t.satz.woerter[t.bis]) ? '.' : ''}`, 'Mann', t.fall, (p) => `«${p}» passt. Darum ist «${mitte(t.text)}» ${FALLNAMEN[t.fall]}.`)
const FALL_HINWEISE = ['«Wen oder was?» gehört zum Akkusativ, «Wem?» gehört zum Dativ.', 'Setze ein männliches Wort ein: «den Hund» oder «dem Hund». «den» gehört zum Akkusativ, «dem» zum Dativ.'] as const

export function akkOderDativ(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(EINER).map((z): Roh => {
    const x = lies(z, 2), [t] = teileVon(x), f = t.fall
    return {
      art: `o1${f}`, frage: `«${x.text}» In welchem Fall steht «${t.text}»?`, weg: `${volleFrage(x, f)} ${gross(t.text)}. Das ist der ${FALLNAMEN[f]}.`,
      wahl: [f, ...[0, 1, 2, 3].filter((k) => k !== f)].map((k) => ({ text: FALLNAMEN[k], feedback: k === f ? '' : `Lies laut: «${frage(x, k, x.teil[0])} ${gross(t.text)}.» Passt das zusammen?` })),
      hinweise: [`Stelle eine Frage. Die Antwort heisst «${t.text}».`, ...FALL_HINWEISE], schritte: () => [frageKarte(t), probeKarte(t)],
    }
  })
  const [a, b] = PAARE[s - 2]
  return a.map((x, i): Roh => {
    const l = i % 4 > 1 ? [b[i], x] : [x, b[i]], t = l.flatMap(teileVon)
    let nr = 0
    const satz = l.flatMap((y) => {
      const m = teileVon(y), w: { t: string; an?: boolean; nr?: number }[] = []
      for (let k = 0; k < y.woerter.length; k++) { const d = m.find((q) => q.von === k); if (d) { w.push({ t: y.woerter.slice(k, d.bis + 1).join(' '), an: true, nr: ++nr }); k = d.bis } else w.push({ t: y.woerter[k] }) }
      return w
    })
    const dat = t.find((q) => q.fall === 2)!, akk = t.find((q) => q.fall === 1)!
    return {
      art: `o${s}`, frage: 'Akkusativ oder Dativ? Lege jede Karte in den richtigen Korb.', weg: `${t.map((q, k) => `${k + 1}. ${q.text}: ${FALLNAMEN[q.fall]}`).join('. ')}.`,
      spiel: { art: 'sKoerbe', koerbe: ['Akkusativ', 'Dativ'], karten: t.map((q, k) => `${k + 1}. ${q.text}`), richtig: t.map((q) => q.fall - 1), satz, tipp: 'Stelle zu jedem Satzteil eine Frage.', fragen: ['Passt «Wen oder was?» wirklich?', 'Passt «Wem?» wirklich?'] },
      hinweise: ['Stelle zu jedem markierten Satzteil eine Frage.', ...FALL_HINWEISE], schritte: () => [frageKarte(dat), probeKarte(dat), frageKarte(akk, 'Und dieser Satzteil?')],
    }
  })
}

/* ---------- Formen bilden. «+» nach der Grundform: Mehrzahl ---------- */
const NEUTRUM = /^(Kind|Team|Pferd|Zimmer|Brötchen|Baby|Schwein|Fenster|Kissen)$/
export type Genus = 'm' | 'f' | 'n' | 'p'
export function genus(g: string): Genus {
  if (g.endsWith('+')) return 'p'
  const w = g.split(' ')
  if (/^(die|.*e)$/.test(w[0])) return 'f'
  if (/^(das|dieses)$/.test(w[0])) return 'n'
  return /^(ein|mein|dein)$/.test(w[0]) && w.length === 2 && NEUTRUM.test(w[1]) ? 'n' : 'm'
}
export const ohnePlus = (g: string) => g.replace('+', '')
/** der, das → dem; die → der; Mehrzahl: den und meist -n am Nomen */
export function dativ(roh: string): string {
  const art = genus(roh), w = ohnePlus(roh).split(' '), e = art === 'f' ? 'er' : art === 'p' ? 'en' : 'em'
  return w.map((x, i) => {
    if (i === 0) return /^d(er|ie|as)$/.test(x) ? `d${e}` : `${x.replace(/(?<=ein|dies)(e|er|es)$/, '')}${e}`
    if (i < w.length - 1) return x.replace(/(e|er|es)$/, 'en')
    return art === 'p' && !/[ns]$/.test(x) ? `${x}n` : x
  }).join(' ')
}
export const forme = (roh: string, f: Fall) => (f === 2 ? dativ(roh) : genus(roh) === 'm' ? akkusativ(roh) : ohnePlus(roh))

const FORMEN = [`
der Lehrer|Ich danke □.
die Ärztin|Tim dankt □.
das Kind|Wir helfen □.
der Hund|Das Futter schmeckt □.
die Tante|Lea hilft □.
das Baby|Der Brei schmeckt □.
der Fahrer|Das Taxi gehört □.
die Trainerin|Ben antwortet □.
das Pferd|Ich folge □.
der Gärtner|Oma hilft □.
die Klasse|Der Ausflug gefällt □.
das Team|Alle gratulieren □.
der Zug|Das Auto folgt □.
die Frau|Der Hut gehört □.
das Mädchen|Papa winkt □.
der Sänger|Wir hören □ zu.
die Siegerin|Der Trainer gratuliert □.
der Opa|Das Lied gefällt □.
der Fisch|Die Katze frisst □.|Vogel
die Strasse|Wir überqueren □.|Platz
das Haus|Er verkauft □.|Tisch
der Schatz|Sie sucht □.|Ball
die Suppe|Ich koche □.|Reis
das Geschenk|Mia öffnet □.|Koffer`, `
meine Schwester|Das Velo gehört □.
ein Freund|Ich helfe □.
dein Bruder|Wir gratulieren □.
dieser Mann|Alle folgen □.|D|Hund
eine Freundin|Mia antwortet □.
mein Vater|Das Essen schmeckt □.
dein Hund|Der Knochen gehört □.
diese Frau|Ich danke □.
ein Kind|Der Clown winkt □.
mein Team|Das Training gefällt □.
deine Mutter|Das Parfum gefällt □.
dieses Mädchen|Die Puppe gehört □.
ein Dieb|Die Polizei folgt □.
meine Lehrerin|Ich höre □ zu.
dein Arzt|Hast du □ gedankt?
eine Nachbarin|Heute hilft Papa □.
dieser Sänger|Das Publikum hört □ zu.
mein Pferd|Die Rüben schmecken □.
mein Rucksack|Ich packe □.|Koffer
eine Lösung|Wir finden □.|Weg
dieser Baum|Der Gärtner giesst □.|Strauch
dein Zimmer|Du räumst □ auf.|Keller
ein Brötchen|Lea isst □.|Apfel
diese Treppe|Ich fege □.|Platz`, `
die Kinder+|Wir helfen □.
die Eltern+|Das Konzert gefällt □.
die Vögel+|Die Körner schmecken □.
die Freunde+|Ich winke □.
meine Brüder+|Der Fussball gehört □.
die Hunde+|Das Fleisch schmeckt □.
die Sieger+|Der Trainer gratuliert □.
diese Leute+|Die Stadt hilft □.
die Schüler+|Die Pause gefällt □.
meine Grosseltern+|Ich danke □ von Herzen.
die Spuren+|Der Jäger folgt □.
die Autos+|Das Motorrad folgt □.
der alte Mann|Das Kind hilft □.|D|Hund
die nette Verkäuferin|Wir danken □.
das kranke Kind|Der Tee schmeckt □.
ein junger Arzt|Das Haus gehört □.
eine gute Freundin|Ich gratuliere □.
mein kleiner Bruder|Die Achterbahn gefällt □.
der bunte Vogel|Ich fotografiere □.|Hund
ein neuer Ball|Wir kaufen □.|Tisch
die alte Uhr|Opa repariert □.|Ofen
die Schuhe+|Ich putze □.|Boden
das grosse Zelt|Wir mieten □.|Saal
mein bester Freund|Ich umarme □.|Mann`].map((t) => zeilen(t).map((z) => {
  const [grund, satz, a, b] = z.split('|')
  return { grund, satz, f: (a && a !== 'D' ? 1 : 2) as Fall, ersatz: b ?? (a && a !== 'D' ? a : 'Mann') }
}))
const MUSTER: Record<Genus, [string, string, string, string]> = { m: ['der', 'nette', 'Onkel', 'Ich traue'], f: ['die', 'nette', 'Nichte', 'Ich winke'], n: ['das', 'kleine', 'Huhn', 'Ich folge'], p: ['die', 'kleinen', 'Hühner', 'Ich folge'] }
/** Ein Wort mit dem gleichen Geschlecht, gleich gebaut */
function muster(roh: string, f: Fall): string {
  const g = genus(roh), [a, adj, n, verb] = MUSTER[g], grund = [a, ...(ohnePlus(roh).split(' ').length > 2 ? [adj] : []), n].join(' ')
  return `Ein ähnlicher Satz als Muster: ${grund}: ${f === 2 ? verb : 'Ich sehe'} ${forme(grund + (g === 'p' ? '+' : ''), f)}.`
}
export const fragZurLuecke = (vor: string, nach: string, f: Fall): ErkKarte => wahlKarte('Zuerst die Frage', 'Welche Frage passt zur Lücke?', { art: 'wortprobe', still: true, wort: '', satz: [vor, nach], form: '…', wortart: null }, FALLFRAGE.map((t) => `${t}?`), `${FALLFRAGE[f]}?`, 'Lies jede Frage laut mit dem Verb zusammen.', `«${FALLFRAGE[f]}?» gehört zum ${FALLNAMEN[f]}.`)

export function dativForm(s: Schwierigkeit): Roh[] {
  return FORMEN[s - 1].map(({ grund, satz, f, ersatz }): Roh => {
    const [vor, nach] = satz.split('□'), g = ohnePlus(grund), richtig = forme(grund, f)
    return {
      art: `b${s}${f}`, frage: `Setze «${g}» in der richtigen Form ein.`, weg: `${vor}${richtig}${nach} Das ist der ${FALLNAMEN[f]}.`,
      spiel: { art: 'sFall', satz, grund: [g], richtig: [richtig] },
      hinweise: ['Stelle die Frage zur Lücke. Fängt sie mit «Wen?» oder mit «Wem?» an?', 'Im Dativ wird aus «der» und «das» ein «dem», aus «die» ein «der». In der Mehrzahl heisst es «den», und das Nomen endet fast immer auf -n.', muster(grund, f)],
      schritte: () => [fragZurLuecke(vor.trim(), nach.trim(), f), denDem('Ersatzprobe', g, vor.trim(), nach.trim(), ersatz, f, (p) => `«${p}» passt, also ${FALLNAMEN[f]}. ${richtig === g ? `Bei «${g}» ändert sich dabei nichts.` : `Darum heisst es «${richtig}».`}`)],
    }
  })
}

/* ---------- Lücken füllen ---------- */
const WAEHLEN = `
Hund|Ich gebe □ den Ball.|Hundes
Gast|Der Kellner bringt □ die Karte.|Gastes
Lehrer|Wir schenken □ einen Kalender.|Lehrers
Vater|Tim zeigt □ das Zeugnis.|Vaters
Arzt|Lea schickt □ eine Nachricht.|Arztes
Bruder|Ich leihe □ mein Taschenmesser.|Bruders
Trainer|Ben erklärt □ den Spielzug.|Trainers
Onkel|Mia erzählt □ eine Geschichte.|Onkels
Kater|Oma kauft □ ein Kissen.|Katers
Händler|Er verkauft □ sein Motorrad.|Händlers
Freund|Du gibst □ die Hälfte.|Freundes
Sohn|Die Mutter bringt □ den Rucksack.|Sohnes
Ball|Ich gebe dem Kind □.|Balles
Kuchen|Oma schenkt der Nachbarin □.|Kuchens
Garten|Wir zeigen der Familie □.|Gartens
Schlüssel|Papa bringt der Tante □.|Schlüssels
Brief|Lea schickt der Freundin □.|Briefes
Schlitten|Tim leiht dem Cousin □.|Schlittens
Plan|Die Chefin erklärt dem Team □.|Plans
Witz|Opa erzählt den Kindern □.|Witzes
Teppich|Er verkauft der Kundin □.|Teppichs
Apfel|Das Mädchen gibt dem Pferd □.|Apfels
Stift|Du leihst der Lehrerin □.|Stiftes
Mantel|Mama kauft dem Kind □.|Mantels`
/** Satz | Person | Sache */
const ZIEHEN = `
Er zeigt □ □.|der Gast|das Zimmer
Ich gebe □ □.|die Katze|der Napf
Wir schenken □ □.|das Baby|die Rassel
Sie bringt □ □.|der Vater|der Kaffee
Du leihst □ □.|die Freundin|das Fahrrad
Heute erklärt Tim □ □.|der Opa|der Computer
Lea schickt □ □.|die Tante|das Paket
Mama kauft □ □.|das Mädchen|der Ball
□ erzähle ich □.|die Schwester|der Traum
□ zeigt der Arzt □.|die Frau|das Röntgenbild
□ geben wir □.|das Pferd|der Apfel
□ bringt die Köchin □.|der Gast|die Suppe
□ schenkt Noah □.|die Lehrerin|die Blume
□ leiht Papa □.|der Freund|die Leiter
□ erklärt die Trainerin □.|das Team|die Regel
□ verkauft er □.|die Kundin|der Schrank
Morgen schenkt Ben □ □.|der Bruder|das Buch
Sofort bringt der Hund □ □.|die Besitzerin|der Stock
Der Kellner bringt □ □.|das Paar|die Rechnung
Mia zeigt □ □.|der Detektiv|die Spur
Der Bäcker verkauft □ □.|das Kind|das Brot
Oma erzählt □ □.|der Enkel|das Märchen
Wir schicken □ □.|die Firma|der Vertrag
Anna gibt □ □.|der Kutscher|das Geld`
/** Grundformen der Reihe nach | Satz. «AD»: zuerst die Sache */
const TIPPEN = `
die Frau, der Weg|Wir zeigen □ □.
mein Bruder, ein Stift|Ich leihe □ □.
die Kinder+, ein Ball|Er kauft □ □.
deine Mutter, der Brief|Du gibst □ □.
die kleine Schwester, mein Teddy|Ich schenke □ □.
ein Gast, der Nachtisch|Der Kellner bringt □ □.
der Pokal, die Siegerin|□ geben wir □.|AD
die Vögel+, ein Apfel|Wir geben □ □.
mein Freund, der Film|Ich erkläre □ □.
der Schlüssel, meine Tante|□ bringt Tim heute □.|AD
das Kind, ein Luftballon|Der Clown schenkt □ □.
die Eltern+, der Stundenplan|Lea zeigt □ □.
der alte Schrank, ein Händler|□ verkauft Opa □.|AD
die Nachbarin, ein Kuchen|Papa bringt □ □.
dieser Schüler, der Text|Die Lehrerin erklärt □ □.
ein Brief, die Grosseltern+|□ schicken wir □.|AD
mein Hund, ein Knochen|Ich kaufe □ □.
der Witz, die Freunde+|□ erzählt Ben sofort □.|AD
eine Kundin, der Teppich|Sie verkauft □ □.
der Rasenmäher, mein Onkel|□ leihen wir □.|AD
die Klasse, ein Versuch|Der Forscher zeigt □ □.
ein Blumenstrauss, die Köchin|□ schenke ich □.|AD
die Hühner+, der Salat|Oma gibt □ □.
das Publikum, ein Trick|Die Zauberin zeigt □ □.`
const LUECKEN_HINWEISE: [string, string, string] = ['Lies den Satz ohne Lücken laut. Wer bekommt etwas? Und was?', 'Wer etwas bekommt, steht im Dativ. Was die Person bekommt, steht im Akkusativ.', 'Ein ähnlicher Satz als Muster: Ich bringe dem Nachbarskind den Schlitten.']
/** Zuerst die Person, dann die Sache. Beide gleiten in den Satz */
export function personUndSache(satz: string, grund: string[], faelle: Fall[]): ErkKarte[] {
  const stuecke = satz.split('□'), k = faelle.indexOf(2), a = 1 - k, wort = grund.map((g, i) => forme(g, faelle[i]))
  /* Die andere Lücke zeigt «…», bis sie an der Reihe ist */
  const um = (i: number, andere: string): [string, string] => (i ? [`${stuecke[0]}${stuecke[0] ? andere : gross(andere)}${stuecke[1]}`.trim(), stuecke[2].trim()] : [stuecke[0].trim(), `${stuecke[1]}${andere}${stuecke[2]}`.trim().replace('….', '…')])
  const g = (i: number, t: string) => (!i && !stuecke[0] ? gross(t) : t), person = ohnePlus(grund[k]), sache = ohnePlus(grund[a]), falsch = dativ(grund[a])
  return [
    wahlKarte('Wer bekommt etwas?', 'Wer bekommt in diesem Satz etwas?', { art: 'wortprobe', wort: '', satz: um(k, '…'), form: g(k, wort[k]), raten: true, wortart: 8, schild: 'Dativ' }, [person, sache].sort(), person, 'Stell dir vor, was geschieht. Wer hat danach etwas Neues oder weiss etwas Neues?', `Wem? ${gross(wort[k])}. Das ist der Dativ.`),
    wahlKarte('Und was?', `Wen oder was? Passt «${wort[a]}» oder «${falsch}»?`, { art: 'wortprobe', wort: '', satz: um(a, wort[k]), form: g(a, wort[a]), raten: true, wortart: 7, schild: 'Akkusativ' }, [wort[a], falsch].sort(), wort[a], 'Lies den Satz mit beiden Formen laut.', `Wen oder was? ${gross(wort[a])}. Das ist der Akkusativ.`),
  ]
}

export function dativLuecken(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(WAEHLEN).map((t, i): Roh => {
    const [wort, satz, genitiv] = t.split('|'), f: Fall = i < 12 ? 2 : 1, [vor, nach] = satz.split('□'), formen = [`der ${wort}`, `den ${wort}`, `dem ${wort}`, `des ${genitiv}`], ganz = `${vor}${formen[f]}${nach}`
    return {
      art: `l1${f}`, frage: `«${satz}» Welche Form passt in die Lücke?`, weg: `${ganz} «${formen[f]}» ist der ${FALLNAMEN[f]}.`,
      wahl: [f, ...[0, 1, 2, 3].filter((k) => k !== f)].map((k) => ({ text: formen[k], feedback: k === f ? '' : `Lies laut: «${vor}${formen[k]}${nach}» Klingt das richtig?` })),
      hinweise: LUECKEN_HINWEISE,
      schritte: () => [fragZurLuecke(vor.trim(), nach.trim(), f), denDem('Die richtige Form', '', vor.trim(), nach.trim(), wort, f, (p) => `«${p}» passt. Das ist der ${FALLNAMEN[f]}.`)],
    }
  })
  if (s === 2) {
    const z = zufallVon(9862)
    return zeilen(ZIEHEN).map((t, i): Roh => {
      const [satz, person, sache] = t.split('|')
      /* Vier Karten: Person richtig und falsch, Sache richtig und falsch */
      const alle = [dativ(person), genus(person) === 'm' && i % 2 ? akkusativ(person) : person, forme(sache, 1), dativ(sache)], ordnung = mische(z, [0, 1, 2, 3]), an = (k: number) => ordnung.indexOf(k)
      const spiel: SpracheSpiel = { art: 'sPlan', satz, plan: [0, 0], karten: ordnung.map((k) => alle[k]), arten: [0, 0, 0, 0], loesungen: [[an(0), an(2)], [an(2), an(0)]],
        fallen: ordnung.map((k) => (k === 1 ? `Wer bekommt etwas? «${alle[1]}» passt nicht zur Frage «Wem?».` : k === 3 ? `Was bekommt die Person? «${alle[3]}» passt nicht zur Frage «Wen oder was?».` : '')) }
      const teile = satz.split('□'), ganz = `${teile[0]}${teile[0] ? alle[0] : gross(alle[0])}${teile[1]}${alle[2]}${teile[2]}`
      return { art: 'l2', frage: 'Welche zwei Karten passen in die Lücken?', weg: `${ganz} «${alle[0]}»: Dativ. «${alle[2]}»: Akkusativ.`, spiel, hinweise: LUECKEN_HINWEISE, schritte: () => personUndSache(satz, [person, sache], [2, 1]) }
    })
  }
  return zeilen(TIPPEN).map((t): Roh => {
    const [worte, satz, folge] = t.split('|'), grund = worte.split(', '), faelle: Fall[] = folge ? [1, 2] : [2, 1], teile = satz.split('□')
    const formen = grund.map((g, i) => forme(g, faelle[i])), richtig = formen.map((r, i) => (!i && !teile[0] ? gross(r) : r))
    return {
      art: `l3${faelle.join('')}`, frage: 'Setze die Wörter der Reihe nach in der richtigen Form ein.', weg: `${teile.map((x, i) => x + (richtig[i] ?? '')).join('')} ${formen.map((r, i) => `«${r}»: ${FALLNAMEN[faelle[i]]}.`).join(' ')}`,
      spiel: { art: 'sFall', satz, grund: grund.map(ohnePlus), richtig, fragen: [2, 1] }, hinweise: LUECKEN_HINWEISE, schritte: () => personUndSache(satz, grund, faelle),
    }
  })
}
