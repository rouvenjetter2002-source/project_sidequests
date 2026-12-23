/*
  «Nomen und die 4 Fälle», Level 7: gleiche Formen, ungewohnte Sätze, Endungen und Fehler (docs/FAELLE-STUFE-7.md).
  Jeder Satz ist von Hand bestimmt und kommt nur einmal vor, auch nicht in Level 2 bis 6. Bei «Wer tut was?» zeigt immer ein Begleitwort den Fall klar an.
  Nicht dabei: «wegen» und «trotz», «Nachbar» und «Bauer» (dort sind mehrere Formen üblich).
*/
import type { ErkKarte } from './erklaerungKarte'
import { gross, lies, malen, wahlKarte, zeilen, type Fall } from './faelle2'
import { forme, type Genus } from './faelle3'
import { FALLFRAGE, FALLNAMEN, nurWort, type FallSpiel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import type { Roh } from './wortarten'

const NR = ['erste', 'zweite', 'dritte']
/** Der Grund für den Fall: «@mit» steht für eine Präposition, sonst der Rest der Frage («suche ich») */
const fragt = (rest: string, f: Fall) => (rest[0] === '@' ? `Nach «${rest.slice(1)}» steht der ${FALLNAMEN[f]}.` : `${FALLFRAGE[f]} ${rest}?`)
const FALLTIPP = 'Frage nach dem Satzteil: «Wer oder was?», «Wen oder was?», «Wem?» oder «Wessen?»'
/** Der Satz mit einer offenen Stelle, darunter die vier Fälle */
const fallKarte = (titel: string, auftrag: string, vor: string, stelle: string, nach: string, rest: string, f: Fall): ErkKarte =>
  wahlKarte(titel, auftrag, { art: 'wortprobe', still: true, wort: '', satz: [vor, nach], form: stelle, wortart: null }, [...FALLNAMEN], FALLNAMEN[f], rest[0] === '@' ? `Schau auf «${rest.slice(1)}». Denk an die Präpositionen: Passt danach «den Hund» oder «dem Hund»?` : FALLTIPP, rest[0] === '@' ? fragt(rest, f) : `${fragt(rest, f)} Das ist der ${FALLNAMEN[f]}.`)

/* ---------- Gleiche Form, anderer Fall ---------- */
/** Männliches Nomen für die Ersatzprobe, mit der Form im Genitiv */
const ERSATZ: Record<string, string> = { Hund: 'Hundes', Mann: 'Mannes', Ball: 'Balles', Koffer: 'Koffers', Tisch: 'Tisches', Vogel: 'Vogels', Bus: 'Busses', Käse: 'Käses', Schal: 'Schals', Vater: 'Vaters', Baum: 'Baumes', Berg: 'Berges' }
/** Zwei Sätze, Ersatzwort, Rest der Frage zum ersten und zum zweiten Satz. <Nominativ> {Akkusativ} [Dativ] (Genitiv) */
const GLEICH = [`
<Die Katze> schläft. / Ich suche {die Katze}.|Hund|schläft|suche ich
Ich öffne {das Fenster}. / <Das Fenster> klemmt.|Koffer|öffne ich|klemmt
<Die Suppe> ist heiss. / Papa salzt {die Suppe}.|Käse|ist heiss|salzt Papa
Wir umarmen {die Tante}. / <Die Tante> lacht laut.|Vater|umarmen wir|lacht laut
<Das Baby> lächelt. / Mama badet {das Baby}.|Hund|lächelt|badet Mama
Tim verliert {die Mütze}. / <Die Mütze> ist blau.|Ball|verliert Tim|ist blau
<Das Pferd> trabt davon. / Lea striegelt {das Pferd}.|Hund|trabt davon|striegelt Lea
Alle loben {die Köchin}. / <Die Köchin> strahlt.|Vater|loben alle|strahlt
<Die Lampe> flackert. / Ich repariere {die Lampe}.|Bus|flackert|repariere ich
Der Wind schliesst {das Tor}. / <Das Tor> quietscht.|Koffer|schliesst der Wind|quietscht
<Das Schiff> sinkt. / Der Sturm trifft {das Schiff}.|Baum|sinkt|trifft der Sturm
Opa pflückt {die Birne}. / <Die Birne> ist reif.|Käse|pflückt Opa|ist reif
<Die Maus> huscht weg. / Der Kater fängt {die Maus}.|Vogel|huscht weg|fängt der Kater
Mia bemalt {das Ei}. / <Das Ei> zerbricht.|Tisch|bemalt Mia|zerbricht
<Die Ärztin> kommt gleich. / Ben ruft {die Ärztin}.|Vater|kommt gleich|ruft Ben
Ich falte {das Papier}. / <Das Papier> zerreisst.|Schal|falte ich|zerreisst
<Die Wolke> zieht vorbei. / Ich beobachte {die Wolke}.|Vogel|zieht vorbei|beobachte ich
Der Hund bewacht {das Haus}. / <Das Haus> steht leer.|Baum|bewacht der Hund|steht leer
<Das Kaninchen> knabbert. / Noah füttert {das Kaninchen}.|Vogel|knabbert|füttert Noah
Der Regen löscht {die Kerze}. / <Die Kerze> raucht noch.|Baum|löscht der Regen|raucht noch
<Die Tänzerin> verbeugt sich. / Wir bewundern {die Tänzerin}.|Mann|verbeugt sich|bewundern wir
Oma giesst {das Gemüse}. / <Das Gemüse> wächst schnell.|Baum|giesst Oma|wächst schnell
<Das Kind> weint. / Der Clown tröstet {das Kind}.|Mann|weint|tröstet der Clown
Der Kran hebt {die Mauer}. / <Die Mauer> wackelt.|Tisch|hebt der Kran|wackelt`, `
Ich danke [der Frau]. / Die Tasche (der Frau) ist rot.|Mann|danke ich|Tasche ist rot
Der Hut (der Lehrerin) fliegt weg. / Wir helfen [der Lehrerin].|Mann|Hut fliegt weg|helfen wir
Das Futter schmeckt [der Katze]. / Die Pfote (der Katze) blutet.|Hund|schmeckt das Futter|Pfote blutet
Die Stimme (der Sängerin) ist schön. / Alle gratulieren [der Sängerin].|Vater|Stimme ist schön|gratulieren alle
Tim antwortet [der Polizistin]. / Das Auto (der Polizistin) steht dort.|Mann|antwortet Tim|Auto steht dort
Das Fell (der Kuh) ist braun. / Der Hirt folgt [der Kuh].|Hund|Fell ist braun|folgt der Hirt
Das Velo gehört [der Bäckerin]. / Der Laden (der Bäckerin) ist offen.|Vater|gehört das Velo|Laden ist offen
Die Schuhe (der Tänzerin) glänzen. / Das Lied gefällt [der Tänzerin].|Mann|Schuhe glänzen|gefällt das Lied
Ich vertraue [der Trainerin]. / Der Plan (der Trainerin) ist gut.|Mann|vertraue ich|Plan ist gut
Die Farbe (der Blume) leuchtet. / Der Regen schadet [der Blume].|Baum|Farbe leuchtet|schadet der Regen
Mia winkt [der Fahrerin]. / Der Helm (der Fahrerin) ist neu.|Vater|winkt Mia|Helm ist neu
Der Ast (der Tanne) bricht ab. / Die Sonne nützt [der Tanne].|Baum|Ast bricht ab|nützt die Sonne
Der Brief gehört [der Königin]. / Die Krone (der Königin) funkelt.|Mann|gehört der Brief|Krone funkelt
Der Garten (der Nachbarin) blüht. / Wir begegnen [der Nachbarin].|Hund|Garten blüht|begegnen wir
Lea hört [der Pilotin] zu. / Der Koffer (der Pilotin) ist schwer.|Vater|hört Lea zu|Koffer ist schwer
Der Käfig (der Maus) ist leer. / Der Käse schmeckt [der Maus].|Vogel|Käfig ist leer|schmeckt der Käse
Ben gehorcht [der Mutter]. / Das Büro (der Mutter) ist hell.|Vater|gehorcht Ben|Büro ist hell
Der Rat (der Ärztin) hilft mir. / Ich glaube [der Ärztin].|Mann|Rat hilft mir|glaube ich
Die Medaille gehört [der Siegerin]. / Die Zeit (der Siegerin) ist super.|Hund|gehört die Medaille|Zeit ist super
Der Korb (der Oma) ist voll. / Der Kuchen gelingt [der Oma].|Vater|Korb ist voll|gelingt der Kuchen
Das Kleid passt [der Puppe]. / Der Arm (der Puppe) ist kaputt.|Hund|passt das Kleid|Arm ist kaputt
Der Turm (der Kirche) ist hoch. / Der Blitz schadet [der Kirche].|Berg|Turm ist hoch|schadet der Blitz
Der Dieb entkommt [der Detektivin]. / Der Trick (der Detektivin) klappt.|Mann|entkommt der Dieb|Trick klappt
Die Flügel (der Biene) summen. / Der Honig gehört [der Biene].|Vogel|Flügel summen|gehört der Honig`, `
<Der Schüler> lacht. / Die Hefte (der Schüler) liegen da.|Mann|lacht|Hefte liegen da
Die Trikots (der Spieler) sind blau. / <Der Spieler> jubelt.|Hund|Trikots sind blau|jubelt
<Der Maler> kommt heute. / Die Leitern (der Maler) sind lang.|Mann|kommt heute|Leitern sind lang
Papa wäscht {den Wagen}. / Wir laufen zu [den Wagen].|Hund|wäscht Papa|@zu
Die Körbe (der Bäcker) sind voll. / <Der Bäcker> gähnt.|Mann|Körbe sind voll|gähnt
<Der Fahrer> hupt. / Die Lastwagen (der Fahrer) stehen still.|Bus|hupt|Lastwagen stehen still
Wir warten bei [den Kuchen]. / Oma verziert {den Kuchen}.|Tisch|@bei|verziert Oma
<Der Fischer> wartet. / Die Netze (der Fischer) sind leer.|Vogel|wartet|Netze sind leer
Die Rucksäcke (der Wanderer) sind schwer. / <Der Wanderer> rastet.|Mann|Rucksäcke sind schwer|rastet
<Der Sänger> übt. / Die Stimmen (der Sänger) klingen gut.|Vogel|übt|Stimmen klingen gut
Tim filmt {den Brunnen}. / Das Wasser fliesst aus [den Brunnen].|Berg|filmt Tim|@aus
Die Schürzen (der Kellner) sind weiss. / <Der Kellner> stolpert.|Vater|Schürzen sind weiss|stolpert
<Der Reiter> stürzt. / Die Helme (der Reiter) glänzen.|Mann|stürzt|Helme glänzen
Die Hütte besteht aus [den Balken]. / Der Arbeiter sägt {den Balken}.|Baum|@aus|sägt der Arbeiter
<Der Zauberer> verschwindet. / Die Tricks (der Zauberer) sind geheim.|Vogel|verschwindet|Tricks sind geheim
Die Schaufeln (der Gärtner) rosten. / <Der Gärtner> pfeift.|Mann|Schaufeln rosten|pfeift
Der Hund vergräbt {den Knochen}. / Der Welpe spielt mit [den Knochen].|Ball|vergräbt der Hund|@mit
<Der Tänzer> schwitzt. / Die Kostüme (der Tänzer) sind bunt.|Mann|schwitzt|Kostüme sind bunt
Die Brillen (der Schwimmer) beschlagen. / <Der Schwimmer> taucht.|Hund|Brillen beschlagen|taucht
Die Kinder rennen mit [den Drachen]. / Ben bastelt {den Drachen}.|Ball|@mit|bastelt Ben
<Der Lehrer> liest vor. / Die Taschen (der Lehrer) sind braun.|Vater|liest vor|Taschen sind braun
Papa schraubt {den Haken} fest. / Die Jacken fallen von [den Haken].|Tisch|schraubt Papa fest|@von
Die Fragen (der Forscher) sind schwierig. / <Der Forscher> überlegt.|Mann|Fragen sind schwierig|überlegt
<Der Räuber> flieht. / Die Spuren (der Räuber) enden hier.|Vogel|flieht|Spuren enden hier`]
const HINWEIS_FORMEN = (w: string) => [`der ${w}`, `den ${w}`, `dem ${w}`, `des ${ERSATZ[w]}`]

export function gleicheForm(s: Schwierigkeit): Roh[] {
  return zeilen(GLEICH[s - 1]).map((t): Roh => {
    const [paar, wort, ...rest] = t.split('|'), l = paar.split(' / ').map((y) => lies(y, 0)), formen = HINWEIS_FORMEN(wort)
    const saetze = l.map((x, i) => {
      const da = x.rolle.flatMap((r, k) => (r ? [k] : [])), f = (Number(x.rolle[da[0]]) - 6) as Fall, teil = da.map((k) => nurWort(x.woerter[k])).join(' '), punkt = /[.]$/.test(x.woerter[da.at(-1)!]) ? '.' : ''
      return { x, da, f, teil, vor: x.woerter.slice(0, da[0]).join(' '), nach: `${x.woerter.slice(da.at(-1)! + 1).join(' ')}${punkt}`, rest: rest[i] }
    })
    const ab = l[0].woerter.length, alle = [...l[0].woerter, ...l[1].woerter], nur = [...saetze[0].da, ...saetze[1].da.map((k) => k + ab)]
    const tipp = (i: number) => `Prüfe den ${NR[i]}n Satz. Setze «${wort}» ein: ${formen.slice(0, 3).join(', ')} oder ${formen[3]}?`
    const spiel: SatzSpiel = { art: 'sSatz', woerter: alle, richtig: l.flatMap((x) => x.rolle), farben: [6, 7, 8, 9], nur, umbruch: [ab], teile: alle.map((_, k) => (nur.includes(k) ? saetze[k < ab ? 0 : 1].teil : '')), fragen: alle.map((_, k) => (nur.includes(k) ? tipp(k < ab ? 0 : 1) : '')) }
    const klar = saetze.findIndex((y) => y.rest[0] !== '@')
    return {
      art: `g${s}${saetze.map((y) => y.f).join('')}`, frage: 'Gleiche Wörter, aber nicht der gleiche Fall. Male die umrandeten Satzteile in der richtigen Farbe an.', spiel,
      weg: saetze.map((y) => (y.rest[0] === '@' ? `${fragt(y.rest, y.f)} Hier ist «${y.teil}» Mehrzahl.` : `${fragt(y.rest, y.f)} ${gross(y.teil)}: ${FALLNAMEN[y.f]}.`)).join(' '),
      hinweise: ['Die Wörter sind gleich. Schau, was sie im Satz tun.', `Setze in beiden Sätzen «${wort}» ein. Dort sieht jeder Fall anders aus.`, `Frage beim ${NR[klar]}n Satz: «${fragt(rest[klar], saetze[klar].f)}»`],
      schritte: () => saetze.map((y, i) => {
        const z = formen.map((w) => (y.vor ? w : gross(w))), form = z[y.f]
        return wahlKarte(`Der ${NR[i]} Satz`, `Statt «${y.teil.replace(/^D/, 'd')}»: Welche Form von «${wort}» passt?`, { art: 'wortprobe', wort: form, satz: [y.vor, y.nach], form, raten: true, wortart: 6 + y.f, schild: FALLNAMEN[y.f] }, z, form, 'Lies den Satz mit jeder Form laut.', `«${formen[y.f]}» passt. Das ist der ${FALLNAMEN[y.f]}.`)
      }),
    }
  })
}

/* ---------- Wer tut was? ---------- */
/** Mit wem etwas geschieht | Verb | Grundform | wer es tut | Fall des ersten Satzteils */
const WER = `
der Hund|jagt|jagen|die Katze|A
der Bruder|tröstet|trösten|die Schwester|A
der Arzt|sucht|suchen|der Vater|A
der Onkel|dankt|danken|die Tante|D
der Vogel|beobachtet|beobachten|das Kind|A
der Trainer|lobt|loben|die Spielerin|A
der Lehrer|hilft|helfen|die Schülerin|D
der Esel|zieht|ziehen|das Pferd|A
der König|begleitet|begleiten|die Königin|A
der Fuchs|folgt|folgen|der Wolf|D
der Koch|ruft|rufen|die Kellnerin|A
der Opa|umarmt|umarmen|das Mädchen|A
der Seemann|glaubt|glauben|die Seefahrerin|D
der Frosch|küsst|küssen|die Prinzessin|A
der Dieb|erkennt|erkennen|die Polizistin|A
der Papagei|antwortet|antworten|die Forscherin|D
der Tiger|sieht|sehen|das Zebra|A
der Sohn|weckt|wecken|die Mutter|A
der Ritter|begegnet|begegnen|die Hexe|D
der Clown|kitzelt|kitzeln|der Zauberer|A
der Freund|überholt|überholen|die Freundin|A
der Fahrer|winkt|winken|die Sängerin|D
der Sieger|fotografiert|fotografieren|die Siegerin|A
der Roboter|besiegt|besiegen|das Monster|A`
const ANTIPPEN = `
[Dem Vater] *hilft* <der Sohn> (der Nachbarin).
{Den Koch} *fragt* <das Kind> (des Lehrers).
[Dem Opa] *dankt* <die Freundin> (der Enkelin).
{Den Ball} *holt* <der Hund> (des Gärtners).
[Dem Trainer] *gratuliert* <der Vater> (des Spielers).
{Den Brief} *liest* <die Schwester> (des Königs).
[Dem Fahrer] *winkt* <die Tochter> (der Pilotin).
{Den Dieb} *verfolgt* <das Pferd> (des Ritters).
[Dem Kellner] *antwortet* <die Mutter> (der Kinder).
{Den Schatz} *findet* <der Papagei> (des Seemanns).
[Dem Arzt] *vertraut* <der Bruder> (der Sängerin).
{Den Kuchen} *stiehlt* <die Katze> (der Bäckerin).
[Dem Lehrer] *folgt* <die Klasse> (der Trainerin).
{Den Wagen} *repariert* <der Onkel> (des Mädchens).
[Dem Gast] *gefällt* <das Haus> (der Familie).
{Den Baum} *giesst* <die Tante> (des Försters).
[Dem Esel] *gehorcht* <der Hund> (der Bäuerin).
{Den Zug} *verpasst* <das Team> (der Lehrerin).
[Dem Maler] *glaubt* <die Frau> (des Richters).
{Den Zaun} *streicht* <der Freund> (der Gärtnerin).
[Dem Clown] *applaudiert* <das Publikum> (der Show).
{Den Koffer} *trägt* <der Sohn> (des Fahrers).
[Dem Reiter] *begegnet* <die Schwester> (der Ärztin).
{Den Korb} *leert* <das Baby> (der Köchin).`
/** Mit wem etwas geschieht, mit Nebensatz | Verb | wer es tut | Fall */
const NEBENSATZ = `
den Mann, dem der Hund gehört,|kennt|meine Schwester|A
dem Spieler, der das Tor schoss,|gratuliert|der Trainer|D
den Koffer, den Papa sucht,|findet|unsere Tante|A
dem Mädchen, das weint,|hilft|ein Lehrer|D
den Fisch, der im Teich schwimmt,|beobachtet|die Katze|A
dem Opa, der gern singt,|dankt|der Enkel|D
den Kuchen, den Oma gebacken hat,|isst|mein Onkel|A
der Frau, die im Bus sitzt,|winkt|das Kind|D
den Dieb, der über die Mauer klettert,|sieht|die Polizistin|A
dem Gast, der zu spät kommt,|antwortet|die Kellnerin|D
den Schlüssel, den Tim verloren hat,|bringt|unser Hund|A
dem Team, das gewonnen hat,|applaudiert|die Schule|D
den Baum, den der Sturm traf,|fällt|ein Förster|A
der Königin, die alle fürchten,|vertraut|der Ritter|D
den Brief, der auf dem Tisch lag,|liest|meine Mutter|A
dem Hund, der so laut bellt,|folgt|das Schaf|D
den Pullover, den Lea strickt,|trägt|ihr Bruder|A
dem Sänger, der auf der Bühne steht,|gefällt|die Musik|D
den Wagen, den niemand will,|kauft|der Gärtner|A
der Hexe, die im Wald wohnt,|begegnet|ein Mädchen|D
den Ball, den Ben geworfen hat,|fängt|die Lehrerin|A
dem Vater, der krank ist,|glaubt|die Ärztin|D
den Turm, den wir gebaut haben,|zerstört|das Baby|A
dem Förster, der die Spuren kennt,|gehorcht|unser Esel|D`
/** Der Fall des ersten Satzteils, danach tauschen die zwei Satzteile die Plätze */
function tauschKarten(erst: string, verb: string, wer: string, f: Fall, kurz = false): ErkKarte[] {
  const x = lies(`${f === 1 ? '{' : '['}${gross(erst)}${f === 1 ? '}' : ']'} *${verb}* <${wer}>.`, 0), spiel = malen(x, [6, 7, 8, 9]), leer = x.woerter.map(() => '')
  return [
    wahlKarte('Der Anfang des Satzes', `${kurz ? 'Ohne den Teil zwischen den Kommas ist der Satz kurz. ' : ''}In welchem Fall steht «${erst}»?`, { art: 'satz', spiel, vorher: leer, nachher: x.rolle.map((r) => (r === String(6 + f) ? r : '')) }, [...FALLNAMEN], FALLNAMEN[f], `Schau auf «${erst.split(' ')[0]}». Welcher Fall sieht so aus?`, `«${erst}» ist ${FALLNAMEN[f]}. Hier steht nicht, wer etwas tut.`),
    wahlKarte('Wer tut es?', `Wer oder was ${verb}?`, { art: 'tausch', erst, mitte: verb, zweit: wer }, [erst, wer], wer, 'Wer etwas tut, steht im Nominativ.', `${gross(wer)} ${verb} ${erst}. Der Satz sagt das Gleiche.`),
  ]
}
const WER_HINWEISE = (erst: string, f: Fall): [string, string, string] => ['Wer etwas tut, steht nicht immer am Anfang.', 'Wer etwas tut, steht im Nominativ. Frage: «Wer oder was?»', `«${gross(erst)}» ist ${FALLNAMEN[f]}.`]

export function werTutWas(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(WER).map((t): Roh => {
    const [opfer, verb, infinitiv, wer, a] = t.split('|'), f: Fall = a === 'A' ? 1 : 2, erst = forme(opfer, f), stimmt = `${gross(wer)} ${verb} ${erst}.`
    return {
      art: `w1${f}`, frage: `«${gross(erst)} ${verb} ${wer}.» Was stimmt?`, weg: `Wer oder was ${verb}? ${gross(wer)}. «${erst}» ist ${FALLNAMEN[f]}.`,
      wahl: [{ text: stimmt, feedback: '' }, { text: `${gross(opfer)} ${verb} ${forme(wer, f)}.`, feedback: `«${gross(erst)}» steht im ${FALLNAMEN[f]}. Kann ${opfer} hier ${infinitiv}?` },
        { text: `Beide ${infinitiv} einander.`, feedback: 'Nur ein Satzteil steht im Nominativ. Also tut es nur einer.' }, { text: 'Das verrät der Satz nicht.', feedback: `Der Satz verrät es. Schau auf das Wort «${erst.split(' ')[0]}».` }],
      hinweise: WER_HINWEISE(erst, f), schritte: () => tauschKarten(erst, verb, wer, f),
    }
  })
  if (s === 2) return zeilen(ANTIPPEN).map((t): Roh => {
    const x = lies(t, 0), f: Fall = x.teil[1] ? 1 : 2, verb = x.verb[0], erst = x.teil[f], wer = x.teil[0], kern = nurWort(x.woerter[x.rolle.lastIndexOf('6')])
    const fallen = x.rolle.map((r) => (r === '1' ? `«${verb}» ist das Verb. Gesucht ist, wer es tut.` : r === '9' ? `«${x.teil[3]}» sagt nur genauer, wessen ${kern} gemeint ist. Tippe diese Wörter nicht an.` : `«${gross(erst)}» steht im ${FALLNAMEN[f]}. Gesucht ist der Nominativ.`))
    return {
      art: `w2${f}`, frage: `Wer oder was ${verb}? Tippe Begleitwort und Nomen an.`, weg: `${gross(wer)} ${verb} ${erst}. «${wer}» ist Nominativ.`, spiel: malen(x, [6], [], fallen),
      hinweise: WER_HINWEISE(erst, f), schritte: () => tauschKarten(erst, verb, wer, f),
    }
  })
  return zeilen(NEBENSATZ).map((t): Roh => {
    const [lang, verb, wer, a] = t.split('|'), f: Fall = a === 'A' ? 1 : 2, erst = lang.split(',')[0], sache = /^den (Koffer|Kuchen|Schlüssel|Baum|Brief|Pullover|Wagen|Ball|Turm)$/.test(erst)
    return {
      art: `w3${f}`, frage: `«${gross(lang)} ${verb} ${wer}.» ${wer === 'die Musik' ? 'Wer oder was' : 'Wer'} ${verb} ${f === 2 ? 'wem' : sache ? 'was' : 'wen'}? Ergänze den Satz.`, weg: `${gross(wer)} ${verb} ${erst}. «${wer}» ist Nominativ, «${erst}» ist ${FALLNAMEN[f]}.`,
      spiel: { art: 'sFall', satz: `□ ${verb} □.`, grund: ['', ''], ohneGrund: true, richtig: [gross(wer), erst], eigen: [`Prüfe die erste Lücke. Welcher Satzteil steht im Nominativ?`, `Prüfe die zweite Lücke. Schreibe die Wörter genau so wie im Satz oben.`] },
      hinweise: WER_HINWEISE(erst, f), schritte: () => tauschKarten(erst, verb, wer, f, true),
    }
  })
}

/* ---------- Endungen ergänzen ---------- */
/** Satz mit {Endung}, zweite übliche Form nach «/» | Fall | Geschlecht | Rest der Frage oder @Präposition */
const ENDUNGEN = [`
Ich spiele mit ein{em} Freund.|D|m|@mit
Wir suchen d{en} Ausgang.|A|m|suchen wir
Die Kette gehört mein{er} Tante.|D|f|gehört die Kette
Der Bus fährt durch ein{en} Tunnel.|A|m|@durch
Lea hilft d{em} Kind.|D|n|hilft Lea
Ich trinke aus mein{er} Tasse.|D|f|@aus
Tim zeichnet ein{en} Drachen.|A|m|zeichnet Tim
Wir wandern ohne unser{en} Hund.|A|m|@ohne
Das Lied gefällt mein{em} Bruder.|D|m|gefällt das Lied
Papa kocht für sein{e} Mutter.|A|f|@für
Das ist der Helm mein{er} Schwester.|G|f|Helm ist das
Oma wohnt bei mein{em} Onkel.|D|m|@bei
Mia kauft ein{en} Ballon.|A|m|kauft Mia
Der Hund folgt sein{em} Herrchen.|D|n|folgt der Hund
Seit ein{er} Woche schneit es.|D|f|@seit
Ich kenne d{en} Weg.|A|m|kenne ich
Wir gratulieren unser{er} Lehrerin.|D|f|gratulieren wir
Der Ball rollt gegen ein{en} Stein.|A|m|@gegen
Das ist das Zimmer mein{es} Bruders.|G|m|Zimmer ist das
Noah dankt sein{em} Opa.|D|m|dankt Noah
Nach d{em} Training habe ich Hunger.|D|n|@nach
Ben umarmt sein{e} Grossmutter.|A|f|umarmt Ben
Die Kinder rennen um d{en} Turm.|A|m|@um
Der Pilot vertraut sein{er} Karte.|D|f|vertraut der Pilot`, `
Er trägt ein{en} rot{en} Pullover.|A|m|trägt er
Ich fahre mit d{em} neu{en} Velo.|D|n|@mit
Lea streichelt d{ie} klein{e} Ziege.|A|f|streichelt Lea
Wir danken d{em} nett{en} Fahrer.|D|m|danken wir
Tim träumt von ein{er} gross{en} Reise.|D|f|@von
Oma strickt ein{en} warm{en} Schal.|A|m|strickt Oma
Das Geschenk ist für mein{en} best{en} Freund.|A|m|@für
Der Hund bellt nach ein{em} laut{en} Knall.|D|m|@nach
Mia liest d{as} dick{e} Buch.|A|n|liest Mia
Der Ring gehört ein{er} reich{en} Frau.|D|f|gehört der Ring
Wir gehen durch ein{en} dunkl{en} Wald.|A|m|@durch
Papa hilft sein{em} alt{en} Lehrer.|D|m|hilft Papa
Ben kommt aus d{em} kalt{en} Wasser.|D|n|@aus
Ich suche mein{e} blau{e} Jacke.|A|f|suche ich
Der Vogel fliegt gegen d{ie} sauber{e} Scheibe.|A|f|@gegen
Die Musik gefällt d{em} müd{en} Kind.|D|n|gefällt die Musik
Wir sehen ein{en} hell{en} Stern.|A|m|sehen wir
Sie spielt mit ihr{er} klein{en} Schwester.|D|f|@mit
Noah öffnet ein{en} schwer{en} Koffer.|A|m|öffnet Noah
Ich warte seit ein{er} halb{en} Stunde.|D|f|@seit
Der Koch schält ein{e} gelb{e} Karotte.|A|f|schält der Koch
Ohne mein{en} warm{en} Hut friere ich.|A|m|@ohne
Der Kater folgt ein{er} grau{en} Maus.|D|f|folgt der Kater
Ich komme von mein{em} erst{en} Konzert.|D|n|@von`, `
Das Dach d{es} alt{en} Haus{es} ist kaputt.|G|n|Dach ist kaputt
Der Name d{es} klein{en} Dorf{es/s} gefällt mir.|G|n|Name gefällt mir
Wir spielen mit d{en} klein{en} Kinder{n}.|D|p|@mit
Das Ende d{es} lang{en} Traum{s/es} ist traurig.|G|m|Ende ist traurig
Der Besitzer d{es} rot{en} Koffer{s} wartet.|G|m|Besitzer wartet
Lea hilft d{en} jung{en} Tiere{n}.|D|p|hilft Lea
Die Mutter d{es} krank{en} Mädchen{s} ruft an.|G|n|Mutter ruft an
Das Glas d{es} rund{en} Spiegel{s} glänzt.|G|m|Glas glänzt
Wir wohnen bei d{en} hoh{en} Berge{n}.|D|p|@bei
Der Geruch d{es} frisch{en} Kuchen{s} weckt mich.|G|m|Geruch weckt mich
Die Stimme d{es} streng{en} Lehrer{s} ist laut.|G|m|Stimme ist laut
Das Futter schmeckt d{en} hungrig{en} Vögel{n}.|D|p|schmeckt das Futter
Der Deckel d{es} heiss{en} Topf{es/s} klappert.|G|m|Deckel klappert
Die Räder d{es} klein{en} Wagen{s} sind gelb.|G|m|Räder sind gelb
Tim erzählt von d{en} mutig{en} Ritter{n}.|D|p|@von
Die Blätter d{es} gross{en} Baum{es/s} sind rot.|G|m|Blätter sind rot
Das Fell d{es} schwarz{en} Wolf{es/s} glänzt.|G|m|Fell glänzt
Papa folgt d{en} gelb{en} Pfeile{n}.|D|p|folgt Papa
Der Anfang d{es} spannend{en} Buch{es/s} ist gut.|G|n|Anfang ist gut
Der Bart d{es} alt{en} Zauberer{s} ist weiss.|G|m|Bart ist weiss
Ich komme von d{en} nett{en} Freunde{n}.|D|p|@von
Der Preis d{es} schnell{en} Computer{s} ist hoch.|G|m|Preis ist hoch
Das Ufer d{es} tief{en} Fluss{es} ist steil.|G|m|Ufer ist steil
Wir danken d{en} fleissig{en} Helfer{n}.|D|p|danken wir`]
const GESCHLECHT: Record<Genus, string> = { m: 'männlich', f: 'weiblich', n: 'sächlich', p: 'Mehrzahl' }
/** Muster mit anderen Wörtern: Fall, Geschlecht, mit Adjektiv */
const MUSTER: Record<string, string> = {
  Am1: 'Sie holt den Eimer. Sie holt einen Eimer.', Af1: 'Ich hole die Leiter. Ich hole eine Leiter.', Dm1: 'Ich winke dem Clown. Ich winke einem Clown.', Dn1: 'Ich winke dem Baby. Ich winke einem Baby.', Df1: 'Ich winke der Pilotin. Ich winke einer Pilotin.', Gf1: 'Der Name der Puppe ist Lilli.', Gm1: 'Der Name des Katers ist Mio.',
  Am2: 'Sie kauft einen neuen Ball. Sie kauft den neuen Ball.', Af2: 'Sie kauft eine neue Lampe. Sie kauft die neue Lampe.', An2: 'Sie kauft das neue Bett.', Dm2: 'Ich winke dem lustigen Clown. Ich winke einem lustigen Clown.', Dn2: 'Ich winke dem lustigen Baby. Ich winke einem lustigen Baby.', Df2: 'Ich winke der lustigen Ärztin. Ich winke einer lustigen Ärztin.',
  Gm3: 'Die Tür des schmalen Kellers ist zu.', Gn3: 'Die Scheibe des schmalen Fensters ist sauber.', Dp3: 'Ich winke den lustigen Bäckern.' }
const muster = (f: string, g: string, s: number) => MUSTER[`${f}${g}${s}`]
const FALLBUCHSTABE: Record<string, Fall> = { A: 1, D: 2, G: 3 }

export function endungen(s: Schwierigkeit): Roh[] {
  return zeilen(ENDUNGEN[s - 1]).map((t): Roh => {
    const [satz, a, g, rest] = t.split('|'), f = FALLBUCHSTABE[a], teile = [...satz.matchAll(/(\S+)\{([^}]+)\}/g)].map((m) => ({ stamm: m[1], formen: m[2].split('/') })), ganz = satz.replace(/\{([^}/]+)[^}]*\}/g, '$1')
    const nomen = nurWort(ganz.split(' ')[satz.split(' ').findIndex((w) => w.startsWith(teile.at(-1)!.stamm + '{')) + (s === 3 ? 0 : 1)]), grundNomen = s === 3 ? teile[2].stamm : a === 'G' && g !== 'f' ? nomen.replace(/s$/, '') : nomen, art = g === 'p' ? 'ist hier Mehrzahl' : `ist ${GESCHLECHT[g as Genus]}`
    const fallTipp = rest[0] === '@' ? `Welcher Fall steht nach «${rest.slice(1)}»?` : `Frage: «${fragt(rest, f)}» Welcher Fall ist das?`
    const tipps = [`${s === 1 ? '' : 'Prüfe die erste Endung. '}${fallTipp}`, 'Die erste Endung stimmt. Prüfe die zweite: Welche Endung hat das Adjektiv?', `Die ersten zwei Endungen stimmen. Auch das Nomen hat im ${FALLNAMEN[f]}${g === 'p' ? ' Mehrzahl' : ''} eine Endung.`]
    const spiel: FallSpiel = { art: 'sFall', satz: satz.replace(/\{[^}]+\}/g, '□'), grund: teile.map((x) => x.stamm), richtig: teile.map((x) => x.formen[0]), auch: teile.map((x) => x.formen[1] ?? ''), endung: true, eigen: tipps.slice(0, teile.length) }
    const ersteStelle = satz.search(/\S+\{/), vor = satz.slice(0, ersteStelle).trim(), hinten = satz.slice(satz.lastIndexOf('}') + 1).trim().split(' '), nach = s === 3 ? hinten : hinten.slice(1), punkt = !nach.join(' ') || nach.join(' ') === '.' ? '.' : ''
    return {
      art: `e${s}${a}`, frage: s === 1 ? 'Welche Endung fehlt? Schreibe nur die fehlenden Buchstaben.' : 'Welche Endungen fehlen? Schreibe nur die fehlenden Buchstaben.', weg: `${ganz} ${rest[0] === '@' ? fragt(rest, f) : `${fragt(rest, f)} Das ist der ${FALLNAMEN[f]}.`} «${grundNomen}» ${art}.`, spiel,
      hinweise: [`Suche zuerst das Nomen. ${g === 'p' ? 'Ist es Einzahl oder Mehrzahl?' : 'Ist es männlich, weiblich oder sächlich?'}`, 'Bestimme den Fall. Das Verb, die Präposition oder die Frage hilft dir.', `Ein Muster mit anderen Wörtern im gleichen Fall: «${muster(a, g, s)}»`],
      schritte: () => [fallKarte('Der Fall', 'In welchem Fall steht der Satzteil mit der Lücke?'.replace('der Lücke', s === 1 ? 'der Lücke' : 'den Lücken'), vor, `${teile.map((x) => `${x.stamm}…`).join(' ')}${s === 3 ? '' : ` ${nomen}`}`, punkt || nach.join(' '), rest, f),
        ...teile.map((x, i): ErkKarte => {
          const davor = teile.slice(0, i).map((y) => y.stamm + y.formen[0]).join(' '), richtig = x.formen[0], andere = (i === 2 ? ['en', 'er', 'n', 'e'] : ['en', 'em', 'er', 'es', 'e']).filter((e) => e !== richtig && !x.formen.includes(e) && !(x.stamm === 'd' && e === 'e')).slice(0, 3)
          return wahlKarte(i === 0 ? 'Die Endung am Begleitwort' : i === 1 ? 'Die Endung am Adjektiv' : 'Die Endung am Nomen', `${i ? '' : `«${grundNomen}» ${art}. `}Welche Endung bekommt «${x.stamm}…» im ${FALLNAMEN[f]}?`, { art: 'zusammen', teile: [`${davor}${davor ? '\u00a0' : ''}${x.stamm}`, richtig] }, [richtig, ...andere].sort().map((e) => `-${e}`), `-${richtig}`,
            i === 0 && x.stamm !== 'd' ? `Denk an «${{ m: ['der', 'den', 'dem', 'des'], f: ['die', 'die', 'der', 'der'], n: ['das', 'das', 'dem', 'des'], p: ['die', 'die', 'den', 'der'] }[g as Genus][f]} …». Die Endung klingt gleich.` : i < 2 ? 'Lies die Wörter mit jeder Endung laut.' : f === 3 ? 'Denk an «des Vaters» und «des Mannes».' : 'Denk an «mit den Hunden».', `${davor}${davor ? ' ' : ''}${x.stamm}${richtig}${i < teile.length - 1 || s === 3 ? '' : ` ${nomen}`}: Das ist richtig.`)
        })],
    }
  })
}

/* ---------- Fehler verbessern ---------- */
/** Satz mit [falsch>richtig~Fall:Rest der Frage] oder [richtig] */
const FEHLER = [`
Ich helfe [den Mann>dem Mann~D:helfe ich].
Wir fahren mit [den Bus>dem Bus~D:@mit].
Lea sucht [der Ausweis>den Ausweis~A:sucht Lea].
Das Geschenk ist für [meinem Vater>meinen Vater~A:@für].
Der Hund gehört [meine Tante>meiner Tante~D:gehört der Hund].
Ben kauft [einem Apfel>einen Apfel~A:kauft Ben].
Wir spielen gegen [dem Verein>den Verein~A:@gegen].
Ich danke [die Verkäuferin>der Verkäuferin~D:danke ich].
Oma kommt aus [den Laden>dem Laden~D:@aus].
Mia sieht [ein Vogel>einen Vogel~A:sieht Mia].
Papa folgt [das Auto>dem Auto~D:folgt Papa].
Ohne [meinem Helm>meinen Helm~A:@ohne] fahre ich nicht.
Tim gratuliert [seinen Bruder>seinem Bruder~D:gratuliert Tim].
Der Kater jagt [dem Schmetterling>den Schmetterling~A:jagt der Kater].
Nach [die Schule>der Schule~D:@nach] gehe ich schwimmen.
Wir treffen [unser Onkel>unseren Onkel~A:treffen wir].
Das Eis schmeckt [das Kind>dem Kind~D:schmeckt das Eis].
Die Katze springt durch [dem Ring>den Ring~A:@durch].
Noah antwortet [die Trainerin>der Trainerin~D:antwortet Noah].
Ich brauche [einem Stift>einen Stift~A:brauche ich].
Seit [einen Monat>einem Monat~D:@seit] habe ich eine Brille.
Der Koch schneidet [der Käse>den Käse~A:schneidet der Koch].
Das Buch gefällt [meinen Freund>meinem Freund~D:gefällt das Buch].
Die Kinder tanzen um [dem Baum>den Baum~A:@um].`, `
Wir sehen im Zoo [den Löwe>den Löwen~A:sehen wir im Zoo].
Mia hilft [dem Junge>dem Jungen~D:hilft Mia].
Der Fuchs jagt [einen Hase>einen Hasen~A:jagt der Fuchs].
Das Boot gehört [einem Herr>einem Herrn~D:gehört das Boot].
Tim malt [einen Elefant>einen Elefanten~A:malt Tim].
Ich spiele mit [dem Affe>dem Affen~D:@mit].
Alle feiern [den Held>den Helden~A:feiern alle].
Der Wärter füttert [den Bär>den Bären~A:füttert der Wärter].
Papa fragt [einen Polizist>einen Polizisten~A:fragt Papa].
Die Krone gehört [dem Prinz>dem Prinzen~D:gehört die Krone].
Der Riese trägt [einen Mensch>einen Menschen~A:trägt der Riese].
Das Paket ist für [den Herr>den Herrn~A:@für] im Büro.
Lea dankt [dem Pilot>dem Piloten~D:dankt Lea].
Der Trainer lobt [den Junge>den Jungen~A:lobt der Trainer].
Die Banane schmeckt [dem Affe>dem Affen~D:schmeckt die Banane].
Ben trifft [einen Student>einen Studenten~A:trifft Ben].
Der Jäger folgt [dem Bär>dem Bären~D:folgt der Jäger].
Wir staunen über das Fell [des Löwe>des Löwen~G:Fell ist das].
Ich glaube [dem Polizist>dem Polizisten~D:glaube ich].
Die Hexe verzaubert [den Prinz>den Prinzen~A:verzaubert die Hexe].
Das Futter ist für [den Hase>den Hasen~A:@für].
Der Arzt hilft [einem Mensch>einem Menschen~D:hilft der Arzt].
Das ist der Rüssel [des Elefant>des Elefanten~G:Rüssel ist das].
Der Drache flieht vor dem Schwert [des Held>des Helden~G:Schwert ist das].`, `
[Meine Tante] erzählt [ihre Freundin>ihrer Freundin~D:erzählt meine Tante etwas] von [dem lustiger Film>dem lustigen Film~D:@von].
[Der Lehrer] gibt [den Kind>dem Kind~D:gibt der Lehrer etwas] [einen neues Heft>ein neues Heft~A:gibt der Lehrer dem Kind].
[Der kleines Hund>Der kleine Hund~N:jagt den Ball] jagt [der Ball>den Ball~A:jagt der Hund] durch [die Wiese].
Mit [meinen Bruder>meinem Bruder~D:@mit] baue ich [ein hohen Turm>einen hohen Turm~A:baue ich] für [unsere Katze].
[Mein Vater] kauft [seine Schwester>seiner Schwester~D:kauft mein Vater etwas] [einen roter Schal>einen roten Schal~A:kauft mein Vater].
Nach [das Essen>dem Essen~D:@nach] zeigt [der Koch] [die Gäste>den Gästen~D:zeigt der Koch etwas] die Küche.
[Die Ärztin] hilft [den kranken Junge>dem kranken Jungen~D:hilft die Ärztin] ohne [einem Helfer>einen Helfer~A:@ohne].
[Ein altes Mann>Ein alter Mann~N:sucht den Hund] sucht [seinem Hund>seinen Hund~A:sucht ein Mann] bei [der Kirche].
Für [den Ausflug] packt Oma [einem grossen Korb>einen grossen Korb~A:packt Oma] mit [frisches Brot>frischem Brot~D:@mit].
[Die Schülerin] schreibt [ihren Freund>ihrem Freund~D:schreibt die Schülerin etwas] [ein langen Brief>einen langen Brief~A:schreibt die Schülerin].
[Der neues Trainer>Der neue Trainer~N:erklärt das Spiel] erklärt [die Mannschaft>der Mannschaft~D:erklärt der Trainer etwas] [das Spiel].
Durch [dem dunklen Wald>den dunklen Wald~A:@durch] reitet [der Ritter] mit [die Königin>der Königin~D:@mit].
[Die Kinder] winken [den Pilot>dem Piloten~D:winken die Kinder] mit [ihre bunten Fahnen>ihren bunten Fahnen~D:@mit].
[Unser Nachbarin>Unsere Nachbarin~N:leiht uns etwas] leiht [meinen Vater>meinem Vater~D:leiht die Nachbarin etwas] [die Leiter].
Ohne [seiner Brille>seine Brille~A:@ohne] findet [der Opa] [der richtige Weg>den richtigen Weg~A:findet der Opa] nicht.
[Der Kellner] bringt [den Gast>dem Gast~D:bringt der Kellner etwas] [eine heissen Suppe>eine heisse Suppe~A:bringt der Kellner].
Seit [ein Jahr>einem Jahr~D:@seit] wohnt [meine Cousine] bei [ihren Grossvater>ihrem Grossvater~D:@bei].
[Der schlaues Fuchs>Der schlaue Fuchs~N:stiehlt den Käse] stiehlt [den Vogel>dem Vogel~D:stiehlt der Fuchs etwas] [den Käse].
[Meine Schwester] malt mit [einen dicken Pinsel>einem dicken Pinsel~D:@mit] [ein grünen Drachen>einen grünen Drachen~A:malt meine Schwester].
Gegen [der Wind>den Wind~A:@gegen] trägt [der Wanderer] [ein warme Mütze>eine warme Mütze~A:trägt der Wanderer].
[Die Verkäuferin] verkauft [den Kunde>dem Kunden~D:verkauft die Verkäuferin etwas] [einen teures Velo>ein teures Velo~A:verkauft die Verkäuferin].
Von [meine Patin>meiner Patin~D:@von] kommt [ein spannendes Buch] für [meinem Bruder>meinen Bruder~A:@für].
[Der müden Wanderer>Der müde Wanderer~N:schläft im Zelt] schläft nach [die Reise>der Reise~D:@nach] ohne [eine Decke].
[Das kleine Team] besiegt [dem Meister>den Meister~A:besiegt das Team] mit [ein guten Trick>einem guten Trick~D:@mit].`]
const FALL_N: Record<string, Fall> = { N: 0, ...FALLBUCHSTABE }
interface Feld { falsch: string; richtig: string; f: Fall; rest: string; fehler: boolean }
function fehlerSatz(t: string): { satz: string; felder: Feld[]; ganz: string } {
  const felder = [...t.matchAll(/\[([^\]]+)\]/g)].map(([, x]): Feld => {
    const [falsch, danach] = x.split('>')
    if (!danach) return { falsch, richtig: falsch, f: 0, rest: '', fehler: false }
    const [richtig, warum] = danach.split('~')
    return { falsch, richtig, f: FALL_N[warum[0]], rest: warum.slice(2), fehler: true }
  })
  let i = 0
  return { satz: t.replace(/\[[^\]]+\]/g, '□'), felder, ganz: t.replace(/\[[^\]]+\]/g, () => felder[i++].richtig) }
}
/** Was stimmt nicht: das Begleitwort, das Adjektiv oder das Nomen? */
function feldTipp(x: Feld, lang: boolean): string {
  const a = x.falsch.split(' '), b = x.richtig.split(' '), wo = lang ? `Prüfe «${x.falsch}». ` : ''
  if (!x.fehler) return 'Dieses Feld war schon richtig. Lies den Satz nochmals.'
  if (a[0] === b[0] && a.length > 1) return a.at(-1) === b.at(-1) ? `${wo}Das Begleitwort stimmt. Welche Endung hat das Adjektiv?` : `${wo}Das Begleitwort stimmt. Prüfe die Endung des Nomens.`
  if (x.rest[0] === '@') return `${wo}Schau auf «${x.rest.slice(1)}». Welcher Fall steht danach?`
  if (x.f === 0) return `${wo}Wer etwas tut, steht im Nominativ.`
  return `${wo}Frage mit dem Verb: «${FALLFRAGE[1]} ${x.rest}?» oder «${FALLFRAGE[2]} ${x.rest}?» Was passt?`
}
const FEHLER_MUSTER = ['Ich begleite den Clown. Ich winke dem Clown.', 'der Rabe, den Raben, dem Raben, des Raben', 'Der alte Clown schenkt dem alten Freund einen alten Hut.']

export function fehlerVerbessern(s: Schwierigkeit): Roh[] {
  return zeilen(FEHLER[s - 1]).map((t): Roh => {
    const { satz, felder, ganz } = fehlerSatz(t), falsche = felder.filter((x) => x.fehler)
    return {
      art: `f${s}${falsche.map((x) => x.f).join('')}`, frage: s === 3 ? 'Zwei von drei Feldern sind falsch. Finde und verbessere sie.' : 'Im Feld steckt ein Fehler. Verbessere ihn.',
      weg: `${ganz} ${falsche.map((x) => (x.rest[0] === '@' ? fragt(x.rest, x.f) : `«${x.richtig}» ist ${FALLNAMEN[x.f]}.`)).join(' ')}${s === 2 ? ` «${nurWort(falsche[0].falsch.split(' ').at(-1)!)}» bekommt ausser im Nominativ immer eine Endung.` : ''}`,
      spiel: { art: 'sFall', satz, grund: felder.map((x) => x.falsch), ohneGrund: true, vorgabe: felder.map((x) => x.falsch), richtig: felder.map((x) => x.richtig), eigen: felder.map((x) => feldTipp(x, s === 3)) },
      hinweise: ['Lies den Satz laut. Wo klingt er falsch?', s === 2 ? 'Manche männlichen Nomen bekommen ausser im Nominativ immer -n oder -en.' : 'Welchen Fall verlangt das Verb oder die Präposition?', `${s === 2 ? 'So geht es bei einem ähnlichen Nomen' : 'Ein richtiger Satz als Muster'}: «${FEHLER_MUSTER[s - 1]}»`],
      schritte: () => falsche.flatMap((x, k): ErkKarte[] => {
        const nr = felder.indexOf(x), stuecke = satz.split('□'), vor = stuecke.slice(0, nr + 1).map((y, i) => y + (i < nr ? felder[i].richtig : '')).join('').trim(), nach = stuecke.slice(nr + 1).map((y, i) => y + (felder[nr + 1 + i]?.richtig ?? '')).join('').trim()
        const titel = falsche.length > 1 ? `Der ${NR[k]} Fehler` : 'Welcher Fall?', formen = [...new Set([x.falsch, x.richtig])].sort((p, q) => p.split('').reverse().join('').localeCompare(q.split('').reverse().join('')))
        return [fallKarte(titel, 'Welcher Fall muss hier stehen?', vor, '…', nach, x.rest, x.f),
          wahlKarte('Die richtige Form', `Hier steht der ${FALLNAMEN[x.f]}. Welche Form passt?`, { art: 'umdrehen', satz: [vor, nach], vorn: x.falsch, hinten: x.richtig, wortart: 2, vonArt: 4 }, formen, x.richtig, feldTipp(x, false), `«${x.richtig}» ist richtig.`)]
      }),
    }
  })
}
