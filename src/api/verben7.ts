/*
  Verben und Zeitformen, Level 7: Zeitformen richtig brauchen (docs/VERBEN-STUFE-7.md).
  Verben in Geschichten stehen als {Verb:Person} da, trennbare als {auf+machen:2}. {} ist der Platz für den vorderen Teil.
  Personen: 0 ich, 2 er/sie/es, 3 wir, 5 sie (Mehrzahl). Grund für «haben» oder «sein» wie in verben3.ts.
  Nicht dabei: direkte Rede und Verben, bei denen «haben» und «sein» möglich sind.
*/
import type { ErkKarte } from './erklaerungKarte'
import { wahlKarte, zeilen } from './faelle2'
import { nurWort, wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import { praesens, type Person } from './verben'
import { formTipps as praeteritumTipps, praeteritum, unregelmaessig } from './verben2'
import { name, partizipEigen, partizipTipps, partizipVon, zerlege, type Grund } from './verben3'
import { DAMALS, HEUTE, WERDEN } from './verben5'
import { ersteTipps, farbe, formIn, liesEintrag, satzIn, teileIn, text, ZEITEN, type Eintrag, type Zeit } from './verben6'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const P: Zeit = 0, T: Zeit = 1, K: Zeit = 2, Q: Zeit = 3
type Tipps = Record<string, string>
/** Farbe «gewählt», ohne Namen auf der Wortkarte */
const GEWAEHLT = 4
/** Die Markierung [Wort] im Satz: Wörter und welche davon markiert sind */
function markiert(t: string) { const roh = t.split(' '); let drin = false; const an = roh.map((w) => { if (w.includes('[')) drin = true; const x = drin; if (w.includes(']')) drin = false; return x }); return { woerter: roh.map((w) => w.replace(/[[\]]/g, '')), an } }
const tippSpiel = (woerter: string[], an: boolean[], f: number, falle: (w: string) => string, fehlt: string): SatzSpiel => ({ art: 'sSatz', woerter, richtig: an.map((x) => (x ? String(f) : '')), farben: [f], fallen: woerter.map((w, i) => (an[i] ? '' : falle(nurWort(w)))), fehlt })
/** Eine Karte im Satz dreht sich um und zeigt die richtige Form */
const drehKarte = (titel: string, auftrag: string, satz: [string, string], vorn: string, hinten: string, z: Zeit, wahl: string[], tipp: string, lob: string): ErkKarte =>
  wahlKarte(titel, auftrag, { art: 'umdrehen', satz, vorn, hinten, wortart: farbe(z) as 12 | 13 | 14 | 15 | 16, vonArt: 4 }, [...new Set([hinten, ...wahl])].slice(0, 3).sort(), hinten, tipp, lob)
const leer = (x: string, p: Person, grund: Grund = 'h', wer = ''): Eintrag => ({ x, wer, p, rest: '', grund })

/* ---------- 1. Welche Zeit ist gemeint? ---------- */
const ZEIT = ['Vergangenheit', 'Gegenwart', 'Zukunft', 'Das gilt immer']
/** V, G, Z oder I (gilt immer). [Das] verrät die Zeit. Bei schwer ist der zweite Satz gemeint */
const GEMEINT = [`
Z|[Morgen] fahre ich nach Bern.
G|[Gerade] klingelt das Telefon.
V|[Gestern] hat es gehagelt.
Z|[Nächste Woche] zieht Tim in ein neues Haus.
G|Papa duscht [gerade].
V|[Letzte Woche] war ich krank.
Z|[Bald] haben wir Ferien.
G|[Jetzt] scheint die Sonne.
V|[Vorgestern] schrieb Lea einen Test.
Z|[Übermorgen] kommt der Zirkus.
G|Das Baby schläft [im Moment].
V|[Früher] hatte Opa ein Motorrad.
Z|[Nächstes Jahr] lernt Mia Klavier.
G|[Im Moment] regnet es stark.
V|[Letztes Jahr] bekam Ben eine Brille.
Z|[In einer Stunde] beginnt der Film.
G|Wir essen [gerade] Suppe.
V|[Vor zwei Tagen] ist der Krug zerbrochen.
Z|[Nächsten Sommer] reisen wir ans Meer.
G|Lea telefoniert [jetzt].
V|[Am letzten Montag] fiel die Schule aus.
Z|Ich komme [gleich] zu dir.
G|[Jetzt gerade] landet ein Flugzeug.
V|[Damals] gab es noch keine Computer.`, `
I|Die Erde dreht sich um die Sonne.
Z|[Nach den Ferien] schreiben wir einen Test.
V|Die Ritter [wohnten] in Burgen.
G|[Pst,] das Baby schläft!
I|Ein Dreieck hat drei Ecken.
Z|[Im nächsten Juli] fliegen wir nach Island.
V|Mama [hat] den Schlüssel [gefunden].
G|[Schau,] dort fliegt ein Ballon!
I|Spinnen haben acht Beine.
Z|[Um Mitternacht] startet die Rakete.
V|Mozart [komponierte] viele Lieder.
G|[Hilfe,] mein Drachen hängt im Baum!
I|Auf den Frühling folgt der Sommer.
Z|Der Arzt [wird] dir [helfen].
V|Der Dieb [ist] über den Zaun [geklettert].
G|[Aua,] mein Zahn tut weh!
I|Eis schmilzt in der Wärme.
Z|[Am Samstag] heiratet meine Tante.
V|Die Römer [bauten] lange Strassen.
G|[Achtung,] da kommt ein Auto!
I|Ein Tag hat 24 Stunden.
Z|[Am Ende des Schuljahres] zieht unsere Lehrerin weg.
V|Das Schiff [sank] im Sturm.
G|[Hör zu,] draussen singt eine Amsel!`, `
G|Lea fehlt heute. Sie wird [wohl] krank sein.
Z|Die Koffer sind gepackt. Wir fliegen [in zwei Stunden].
V|Ich bin müde. Ich schlief [letzte Nacht] schlecht.
I|Lisa hält einen Magneten. Magnete ziehen Eisen an.
G|Das Licht ist aus. Oma wird [wohl] schon schlafen.
Z|Der Wecker ist gestellt. Ich stehe [morgen] früh auf.
V|Opa lacht. Er [hat] einen Witz [gehört].
I|Wir zeichnen ein Quadrat. Ein Quadrat hat vier gleiche Seiten.
G|Niemand öffnet die Tür. Alle werden [wohl] im Garten sein.
Z|Die Wolken sind schwarz. [Bald] donnert es.
V|Der Boden ist weiss. Es [hat] in der Nacht [geschneit].
I|Im Zoo schläft ein Pinguin. Pinguine können nicht fliegen.
G|Der Hund bellt laut. Er wird [wohl] Hunger haben.
Z|Mia übt jeden Tag. [Im nächsten Mai] spielt sie im Konzert.
V|Tom hinkt. Er [ist] beim Training [gestürzt].
I|Tim zählt seine Finger. Eine Hand hat fünf Finger.
G|Das Telefon klingelt. Das wird [wohl] Papa sein.
Z|Mein Geld reicht nicht. Das Velo kaufe ich [nächstes Jahr].
V|Die Vase ist kaputt. Die Katze [hat] sie [umgestossen].
I|Ben sucht den Osten. Die Sonne geht im Osten auf.
G|Tim antwortet nicht. Er wird [wohl] gerade lernen.
Z|Der Teig ruht noch. Wir backen ihn [nach dem Mittag].
V|Das Schloss ist alt. Ein König [baute] es.
I|Nina steht im Regen. Regen fällt aus den Wolken.`]
const JETZT = 'nur jetzt gerade', IMMER = 'heute, morgen und in hundert Jahren'
/** Tipp zu einer falschen Wahl. Er nennt die richtige Zeit nicht */
function gemeintTipp(soll: string, wahl: string, verrat: string): string {
  if (wahl === 'V') return 'Passt das Verb zu «gestern»? Lies den Satz noch einmal.'
  if (wahl === 'G') return soll === 'V' ? 'Prüfe das Verb: Passiert es noch, oder ist es vorbei?' : soll === 'Z' ? (/^wird/.test(verrat) ? 'Schau beide Teile des Verbs an. Passiert es schon?' : 'Das Verb steht im Präsens. Aber wann passiert es? Suche ein Wort, das es sagt.') : 'Stimmt der Satz nur jetzt gerade? Oder auch in hundert Jahren?'
  if (wahl === 'Z') return verrat === 'wohl' ? '«wohl» zeigt eine Vermutung. Wann soll das sein?' : soll === 'V' ? 'Prüfe das Verb: Kommt es erst, oder ist es schon passiert?' : 'Kommt das erst später? Suche ein Wort dafür.'
  return soll === 'V' ? 'Prüfe das Verb: Ist es heute noch so?' : 'Ist das wirklich immer so? Stell dir vor, du liest den Satz in einem Jahr noch einmal.'
}
export function welcheZeitGemeint(s: Schwierigkeit): Roh[] {
  return zeilen(GEMEINT[s - 1]).map((t): Roh => {
    const [soll, satz] = t.split('|'), z = 'VGZI'.indexOf(soll), alle = markiert(satz), ganz = alle.woerter.join(' '), ab = s === 3 ? alle.woerter.findIndex((w) => w.endsWith('.')) + 1 : 0, woerter = alle.woerter.slice(ab), an = alle.an.slice(ab)
    const teile = woerter.filter((_, i) => an[i]).map(nurWort), verb = /^(hat|ist|wird)$/.test(teile[0]) || (soll === 'V' && teile.length === 1 && /(ten|te|sank)$/.test(teile[0])), verrat = teile.join(verb ? ' … ' : ' '), aus = /^(Pst|Schau|Hilfe|Aua|Achtung|Hör zu)$/.test(verrat)
    const weg = soll === 'I' ? 'Der Satz stimmt heute, morgen und in hundert Jahren.' : verrat === 'wohl' ? '«wohl» zeigt eine Vermutung über jetzt. Das ist die Gegenwart.' : `«${verrat}» zeigt: ${{ V: 'Es ist schon vorbei. Das ist die Vergangenheit.', G: 'Es passiert jetzt. Das ist die Gegenwart.', Z: 'Es kommt noch. Das ist die Zukunft.' }[soll]}`
    return {
      art: `a${s}${soll}`, frage: `«${ganz}» Welche Zeit ist ${s === 3 ? 'im zweiten Satz ' : ''}gemeint?`, weg,
      wahl: [z, ...[0, 1, 2, 3].filter((i) => i !== z)].map((i, k) => ({ text: ZEIT[i], feedback: k ? gemeintTipp(soll, 'VGZI'[i], verrat) : '' })),
      hinweise: ['Wann passiert das? Achte nicht nur auf das Verb.', 'Das Präsens kann von jetzt erzählen, von später oder von etwas, das immer so ist. «werden» mit «wohl» ist oft eine Vermutung über jetzt.', 'Drei Beispiele mit anderen Sätzen: Ich lese gerade (Gegenwart). Ich lese morgen weiter (Zukunft). Kühe fressen Gras (Das gilt immer).'],
      schritte: () => [
        soll === 'I' ? wahlKarte('Wann stimmt der Satz?', `«${woerter.join(' ')}» Wann stimmt das?`, null, [JETZT, IMMER, 'erst in einem Jahr'], IMMER, 'Stell dir vor, jemand liest den Satz in hundert Jahren. Stimmt er dann noch?', 'Der Satz stimmt immer.')
          : spielKarte('Was verrät die Zeit?', `Tippe an, was die Zeit verrät${teile.length > 1 ? `: ${verb ? 'beide Teile des Verbs' : `${['', '', 'zwei', 'drei', 'vier'][teile.length]} Wörter`}` : verb ? ': das Verb' : ''}.`, tippSpiel(woerter, an, GEWAEHLT, (w) => `«${w}» verrät nicht, wann es ist.`, 'Sie gehören zusammen.'), aus ? `«${verrat}» ruft man, wenn etwas jetzt passiert.` : verrat === 'wohl' ? '«wohl» zeigt: Das ist eine Vermutung.' : `«${verrat}» verrät die Zeit.`),
        wahlKarte('Der Zeitstrahl', 'Wohin gehört der Satz?', { art: 'zeitstrahl', satz: woerter.join(' '), ziel: z as 0 | 1 | 2 | 3 }, [...ZEIT], ZEIT[z], soll === 'I' ? 'Stimmt der Satz nur an einem Tag oder an jedem?' : verrat === 'wohl' ? 'Jemand vermutet etwas. Ist es jetzt so oder erst später?' : `Denke an «${verrat}». Ist es vorbei, jetzt oder später?`, weg),
      ],
    }
  })
}

/* ---------- 2. Was passt? ---------- */
/** Zeitform | Satz mit Lücke | Verb | Person | Grund. Bei F und K fehlt das Hilfsverb */
const PASST = `
T|Gestern □ wir ins Kino.|gehen|3
P|Gerade jetzt □ die Katze auf dem Dach.|sitzen|2
F|Morgen □ es schneien.|schneien|2
K|Gestern □ ich vom Velo gefallen.|fallen|0|o
T|Letzten Sommer □ ich im See.|schwimmen|0
P|Im Moment □ Nina einen Apfel.|essen|2
T|Vorgestern □ Lea einen Ohrring.|finden|2
F|Nächste Woche □ wir ein Theater spielen.|spielen|3
T|Damals □ die Menschen in Höhlen.|leben|5
K|Gestern □ Mia den Bus verpasst.|verpassen|2|h
P|Gerade jetzt □ die Kinder Fussball.|spielen|5
T|Letzte Nacht □ ein Baum auf die Strasse.|fallen|2
T|Vor einem Jahr □ Tim ein Krokodil.|sehen|2
P|Im Moment □ Papa die Hecke.|schneiden|2
F|Übermorgen □ die Gäste abreisen.|ab+reisen|5
T|Letzte Woche □ ein Boot im See.|sinken|2
K|Am letzten Sonntag □ wir auf den Berg gestiegen.|steigen|3|o
T|Früher □ Opa bei der Post.|arbeiten|2
P|Gerade jetzt □ ich das Fenster.|schliessen|0
T|Gestern Abend □ wir Pizza.|essen|3
F|Nächstes Jahr □ Mia ein Boot bauen.|bauen|2
T|Im letzten Winter □ ich einen Schneemann.|bauen|0
K|Vorhin □ die Kinder den Kuchen gegessen.|essen|5|h
P|Im Moment □ der Hund im Korb.|liegen|2`
/** Nebensatz mit Lücken | Verb | Person | Grund | [Verb] im anderen Satzteil */
const NACHDEM = `
Nachdem er □ □,|essen|2|h|[putzte] er die Zähne.
Nachdem wir den Film □ □,|sehen|3|h|[gingen] wir heim.
Nachdem der Zug □ □,|ab+fahren|2|o|[wurde] es still.
Nachdem Lea □ □,|duschen|2|h|[trocknete] sie ihre Haare.
Nachdem ich das Rätsel □ □,|lösen|0|h|[klatschten] alle.
Nachdem die Gäste □ □,|gehen|5|o|[putzten] wir die Küche.
Nachdem die Rakete □ □,|starten|2|o|[jubelten] die Leute.
Nachdem Tim das Licht □ □,|aus+machen|2|h|[sah] er nichts mehr.
Nachdem Oma den Brief □ □,|lesen|2|h|[weinte] sie.
Nachdem wir lange □ □,|wandern|3|o|[machten] wir eine Pause.
Nachdem das Gewitter □ □,|vorbei+ziehen|2|o|[spielten] wir draussen.
Nachdem Papa den Reifen □ □,|flicken|2|h|[fuhren] wir weiter.
Nachdem die Katze vom Dach □ □,|springen|2|o|[miaute] sie laut.
Nachdem ich die Nachricht □ □,|hören|0|h|[schrieb] ich Mia einen Brief.
Nachdem die Kinder ins Wasser □ □,|fallen|5|o|[froren] sie.
Nachdem der Dieb den Schmuck □ □,|stehlen|2|h|[floh] er.
Nachdem wir in Rom □ □,|an+kommen|3|o|[suchten] wir das Hotel.
Nachdem der Koch das Fleisch □ □,|schneiden|2|h|[wusch] er sich die Hände.
Nachdem das Baby □ □,|auf+wachen|2|v|[lachte] es.
Nachdem ich den Schlüssel □ □,|finden|0|h|[öffnete] ich die Tür.
Nachdem die Sonne □ □,|unter+gehen|2|o|[wurde] es kühl.
Nachdem Mia das Lied □ □,|singen|2|h|[klatschten] wir.
Nachdem der Vogel aus dem Nest □ □,|klettern|2|o|[piepste] er laut.
Nachdem die Mannschaft □ □,|gewinnen|2|h|[feierte] sie die ganze Nacht.`
/** Eine Lücke: Präteritum neben Plusquamperfekt. Zwei Lücken: Perfekt neben Präsens */
const SELBER = `
Bevor wir □,|ab+fahren|3|o|[hatten] wir alles [eingepackt].
Nachdem er □ □,|essen|2|h|[putzt] er die Zähne.
Als wir □,|an+kommen|3|o|[hatte] das Konzert schon [angefangen].
Bevor der Regen □,|kommen|2|o|[hatte] Papa das Zelt [aufgebaut].
Nachdem der Hund □ □,|fressen|2|h|[schläft] er im Korb.
Als ich □,|auf+wachen|0|v|[war] Mama schon zur Arbeit [gegangen].
Bevor die Gäste □,|klingeln|5|h|[hatte] Oma den Tisch [gedeckt].
Nachdem wir □ □,|turnen|3|h|[trinken] wir viel Wasser.
Als die Polizei □,|kommen|2|o|[war] der Dieb schon [geflohen].
Bevor das Spiel □,|beginnen|2|h|[hatten] alle ein Lied [gesungen].
Nachdem ich nach Hause □ □,|kommen|0|o|[esse] ich ein Brot.
Als Mama □,|heim+kommen|2|o|[hatten] wir die Küche schon [geputzt].
Bevor Tim □,|ein+schlafen|2|v|[hatte] er die Lampe [ausgemacht].
Nachdem Lea die Blumen □ □,|giessen|2|h|[putzt] sie den Boden.
Als der Lehrer die Tür □,|auf+machen|2|h|[hatten] wir uns schon [versteckt].
Bevor der Bus □,|los+fahren|2|o|[hatten] wir Karten [gekauft].
Nachdem die Kinder im Schnee □ □,|spielen|5|h|[trinken] sie heissen Tee.
Als Nina den Brief □,|finden|2|h|[war] ihr Zug schon [abgefahren].
Bevor ich ins Bett □,|gehen|0|o|[hatte] ich lange [geduscht].
Nachdem der Zug □ □,|an+kommen|2|o|[steigen] alle [aus].
Als die Sonne □,|auf+gehen|2|o|[waren] die Fischer schon [zurückgekehrt].
Bevor Lea den Kuchen □,|schneiden|2|h|[hatte] sie die Kerzen [ausgeblasen].
Nachdem Opa die Zeitung □ □,|lesen|2|h|[löst] er das Rätsel.
Als wir den Gipfel □,|erreichen|3|h|[hatte] sich der Nebel schon [verzogen].`
const NACH = 'Zuerst geschieht der Teil mit «nachdem». Er steht im Plusquamperfekt, wenn der andere Teil im Präteritum steht. Er steht im Perfekt, wenn der andere Teil im Präsens steht.'
function formWaehlen(): Roh[] {
  return zeilen(PASST).map((t): Roh => {
    const [k, satz, x, nr, grund = 'h'] = t.split('|'), z = 'PTKQF'.indexOf(k) as Zeit, p = Number(nr) as Person, e = leer(x, p, grund as Grund), v = zerlege(x)[1], soll = teileIn(e, z)[0], [vor, nach] = satz.split(' □ '), viele = p === 3 || p === 5, andere: Person = viele ? 2 : 3, letztes = nurWort(satz.split(' ').at(-1)!)
    const falsch: [string, string][] = z < 2
      ? [[z ? praesens(v, p) : praeteritum(v, p), `«${z ? praesens(v, p) : praeteritum(v, p)}» passt zu «${z ? 'heute' : 'gestern'}». Welche Wörter im Satz sagen, wann es ${z ? 'war' : 'ist'}?`], [z ? praeteritum(v, andere) : praesens(v, andere), 'Die Zeit stimmt. Prüfe die Form: Wer tut es?'], [partizipVon(v), `«${partizipVon(v)}» ist ein Partizip. Dazu braucht es «haben» oder «sein».`]]
      : z === 4 ? [[HEUTE.haben[p], `Zu «${HEUTE.haben[p]}» gehört hier ein Partizip. Im Satz steht «${letztes}».`], [HEUTE.sein[p], `Zu «${HEUTE.sein[p]}» gehört hier ein Partizip. Im Satz steht «${letztes}».`], [WERDEN[andere], 'Das Hilfsverb stimmt. Prüfe die Form: Wer tut es?']]
        : [[HEUTE[grund === 'h' ? 'sein' : 'haben'][p], `Prüfe «${letztes}»: Geht es um einen anderen Ort oder eine Veränderung?`], [WERDEN[p], `«${WERDEN[p]}» passt nicht zu «${vor}». Was sagt dir, wann es war?`], [HEUTE[grund === 'h' ? 'haben' : 'sein'][andere], 'Das Hilfsverb stimmt. Prüfe die Form: Wer tut es?']]
    const ganz = satz.replace('□', soll), signal = vor.split(' ')
    return {
      art: `b1${k}`, frage: `«${satz.replace('□', '…')}» Welches Wort passt?`, weg: `${ganz} «${vor}» passt zum ${ZEITEN[z]}.`, wahl: [{ text: soll, feedback: '' }, ...falsch.map(([a, b]) => ({ text: a, feedback: b }))],
      hinweise: ['Lies den ganzen Satz. Was sagt dir, wann es passiert?', z < 2 ? 'Zu «gestern» passt das Präteritum, zu «jetzt» das Präsens. Prüfe danach, wer es tut.' : 'Schau das letzte Wort an. Zum Partizip gehört «haben» oder «sein», zum Infinitiv «werden».', `Ein Beispiel mit einem anderen Verb: ${['Jetzt gerade malt sie.', 'Gestern malte sie.', 'Gestern hat sie gemalt.', '', 'Morgen wird sie malen.'][z]}`],
      schritte: () => [spielKarte('Wann ist es?', `Tippe an, was die Zeit verrät${signal.length > 1 ? `: ${['', '', 'zwei', 'drei'][signal.length]} Wörter` : ''}.`, tippSpiel(satz.replace('□', '…').split(' '), satz.split(' ').map((_, i) => i < signal.length), GEWAEHLT, (w) => (w === '…' ? 'Hier fehlt das Verb.' : `«${w}» verrät nicht, wann es ist.`), 'Sie gehören zusammen.'), `«${vor}» sagt, wann es ist.`),
        drehKarte('Das passende Wort', 'Welches Wort passt?', [vor, nach], '…', soll, z, falsch.map((y) => y[0]), z < 2 ? `Sprich den Satz laut mit «${vor}». Prüfe auch, wer es tut.` : `Achte auf «${letztes}» und darauf, wer es tut.`, ganz)],
    }
  })
}
export function wasPasst(s: Schwierigkeit): Roh[] {
  if (s === 1) return formWaehlen()
  return zeilen(s === 2 ? NACHDEM : SELBER).map((t): Roh => {
    const [vorn, x, nr, grund, hinten] = t.split('|'), p = Number(nr) as Person, zwei = /□ □/.test(vorn), z = s === 2 ? Q : zwei ? K : T, wer = vorn.replace(/^\S+ /, '').replace(/ □.*/, ''), e = leer(x, p, grund as Grund, wer.replace(/ (den|das|die|ins|im|vom|aus|in|nach|lange)( .*|$)/, '')), inf = name(x), [vor, v] = zerlege(x), [aux, part] = teileIn(e, z), m = markiert(hinten), verb = m.woerter.filter((_, i) => m.an[i]).map(nurWort), nebenan: Zeit = s === 2 ? T : zwei ? P : Q
    const richtig = zwei ? [part, aux] : [`${vor}${praeteritum(v, p)}`]; let i = 0
    const ganz = `${vorn.replace(/□/g, () => richtig[i++])} ${m.woerter.join(' ')}`, blick = `Schau den anderen Teil an: «${verb.join(' … ')}» ist ${ZEITEN[nebenan]}.`
    const l: Tipps[] = zwei ? [partizipOhne(x), ersteTipps(e, z)] : [ersteTipps(leer(v, p), T)]
    if (zwei && x === 'essen') l[0].geessen = 'Fast. Sprich das Wort laut: In der Mitte fehlt ein Buchstabe.'
    if (zwei) {
      for (const [k, tipp] of Object.entries(l[1])) if (tipp.startsWith('Mit «')) l[1][k] = `${blick} Was vorher war, steht dann im ${ZEITEN[z]}.`
      l[0][wortSchluessel(aux)] = `«${aux}» kommt im Satz vor. Prüfe die Reihenfolge.`; l[1][wortSchluessel(part)] = `«${part}» kommt im Satz vor. Prüfe die Reihenfolge.`
    } else {
      const hilfsverben = new Set([...HEUTE.haben, ...HEUTE.sein, ...DAMALS.haben, ...DAMALS.sein, ...WERDEN])
      if (vor) { for (const [k, tipp] of Object.entries(l[0])) if (!hilfsverben.has(k)) { l[0][vor + k] ??= tipp.replace(/«([^»]+)» ist Präsens/, `«${vor}$1» ist Präsens`); l[0][k] = 'Der vordere Teil des Verbs fehlt noch.' }
        l[0][wortSchluessel(praeteritum(v, p))] = 'Der vordere Teil des Verbs fehlt noch.'; l[0][wortSchluessel(`${praeteritum(v, p)} ${vor}`)] = l[0][wortSchluessel(`${vor} ${praeteritum(v, p)}`)] = `Nach «${vorn.split(' ')[0].toLowerCase()}» bleibt das Verb zusammen. Schreibe ein einziges Wort.` }
      for (const y of [K, Q, 4] as Zeit[]) { const [a, b] = teileIn(e, y); for (const k of [`${b} ${a}`, `${a} ${b}`]) l[0][wortSchluessel(k)] = `In die Lücke gehört nur ein Wort. ${blick}` }
      for (const [k, tipp] of Object.entries(l[0])) if (tipp.includes('Gesucht ist das Präteritum')) l[0][k] = `${tipp.split(' Gesucht')[0]} ${blick} Das andere geschah danach.`
    }
    const mitteSatz = vorn.split(' □')[0], falschesPart = Object.keys(l[0]).length ? [part] : []
    return {
      art: `b${s}${ZEITEN[z][3]}${grund === 'h' ? 'h' : 's'}`, frage: `Welche Form von «${inf}» passt? Achte auf den anderen Teil des Satzes.`, weg: `${ganz} «${verb.join(' … ')}» ist ${ZEITEN[nebenan]}. ${zwei ? 'Was vorher war, steht' : 'Was danach geschah, steht'} im ${ZEITEN[z]}.`,
      spiel: { art: 'sFall', satz: `${vorn} ${m.woerter.join(' ')}`, grund: richtig.map(() => inf), ohneGrund: true, richtig, verb: l, eigen: zwei ? [partizipEigen(x), `In diese Lücke kommt eine Form von «haben» oder «sein». ${blick}`] : [`${blick} Was geschah danach?`] },
      hinweise: ['Lies den ganzen Satz. Was geschah zuerst, was danach?', zwei ? NACH : 'Was zuerst war, steht hier im Plusquamperfekt. Was danach geschah, steht im Präteritum.', `Ein Beispiel mit einem anderen Verb: ${s === 2 ? 'Nachdem sie gemalt hatte, räumte sie auf.' : zwei ? 'Nachdem sie gemalt hat, räumt sie auf.' : 'Bevor sie malte, hatte sie Papier geholt.'}`],
      schritte: () => [spielKarte('Der andere Teil', `Tippe im anderen Teil ${verb.length > 1 ? 'beide Teile des Verbs' : 'das Verb'} an.`, tippSpiel(m.woerter, m.an, farbe(nebenan), (w) => `«${w}» gehört nicht zum Verb.`, 'Das Verb hat noch einen Teil. Lies bis zum Schluss.'), `«${verb.join(' … ')}» ist ${ZEITEN[nebenan]}.`),
        zwei ? drehKarte('Was vorher war', `Zuerst geschieht der Teil mit «nachdem». Was passt zu «${verb[0]}»?`, [mitteSatz, ''], '…', `${part} ${aux}`, z, [`${part} ${(z === Q ? HEUTE : DAMALS)[grund === 'h' ? 'haben' : 'sein'][p]}`, `${falschesPart[0]} ${(z === Q ? DAMALS : HEUTE)[grund === 'h' ? 'sein' : 'haben'][p]}`], z === Q ? 'Neben dem Präteritum steht das Plusquamperfekt. Es hat «hatte» oder «war».' : 'Neben dem Präsens steht das Perfekt. Es hat eine Form von «haben» oder «sein» im Präsens.', ganz)
          : drehKarte('Was danach geschah', `Was passt zu «${verb.join(' … ')}»?`, [mitteSatz, ''], '…', richtig[0], T, [`${vor}${praesens(v, p)}`, name(x) === `${vor}${praesens(v, p)}` ? partizipVon(x) : name(x)], 'Neben dem Plusquamperfekt steht hier das Präteritum. Es passt zu «gestern».', ganz)],
    }
  })
}
/** Tipps zum Partizip ohne Hinweis auf das Hilfsverb davor */
const partizipOhne = (x: string): Tipps => Object.fromEntries(Object.entries(partizipTipps(x, '')).map(([k, t]) => [k, t.replace(/Nach «.*?» steht hier/, 'Hier steht')]))

/* ---------- 3. Zeitsprung finden ---------- */
const KURZ = `
Tim {öffnen:2} die Tür. / Er {sehen:2} einen Hund. / Der Hund {bellen:2}. / Tim {lachen:2}.
Nina {gehen:2} in den Keller. / Dort {brennen:2} kein Licht. / Etwas {rascheln:2} leise. / Nina {rennen:2} nach oben.
Der Clown {kommen:2} auf die Bühne. / Er {tragen:2} grosse Schuhe. / Er {stolpern:2} über den Hut. / Alle {klatschen:5}.
Das Telefon {klingeln:2}. / Papa {suchen:2} es überall. / Es {liegen:2} im Kühlschrank. / Mama {lachen:2} laut.
Der Wecker {läuten:2}. / Ich {liegen:0} noch im Bett. / Meine Mutter {rufen:2} mich. / Ich {springen:0} auf den Boden.
Wir {bauen:3} eine Hütte. / Ben {holen:2} Äste. / Ich {suchen:0} Moos. / Am Abend {sitzen:3} wir darin.
Die Maus {finden:2} Käse. / Sie {nehmen:2} ein Stück. / Die Katze {warten:2} schon. / Die Maus {fliehen:2} ins Loch.
Lea {malen:2} ein Bild. / Ihr Bruder {rennen:2} ins Zimmer. / Er {treffen:2} den Farbtopf. / Lea {schreien:2} laut.
Der Bus {halten:2} im Dorf. / Eine Frau {kommen:2} zur Tür. / Sie {tragen:2} einen Korb. / Darin {sitzen:2} ein Huhn.
Opa {angeln:2} am See. / Die Schnur {wackeln:2}. / Er {ziehen:2} fest daran. / Am Haken {stecken:2} ein Stiefel.
Der Wind {blasen:2} stark. / Mein Hut {fliegen:2} über den Zaun. / Ich {laufen:0} zum Nachbarn. / Der Hut {liegen:2} im Teich.
Das Baby {weinen:2}. / Papa {singen:2} ein Lied. / Das Baby {lächeln:2}. / Papa {gähnen:2}.
Wir {kochen:3} Suppe. / Tim {nehmen:2} viel Salz. / Wir {probieren:3} sie. / Alle {trinken:5} schnell Wasser.
Die Hexe {rühren:2} im Topf. / Rauch {füllen:2} das Haus. / Der Topf {platzen:2}. / Die Hexe {husten:2}.
Der Zug {fahren:2} langsam. / Ich {schauen:0} aus dem Fenster. / Ein Reh {stehen:2} im Feld. / Es {verschwinden:2} im Wald.
Mia {spielen:2} Fussball. / Sie {schiessen:2} hoch. / Der Ball {treffen:2} ein Fenster. / Der Nachbar {schimpfen:2}.
Es {regnen:2} stark. / Wir {warten:3} unter einem Baum. / Ein Frosch {hüpfen:2} über den Weg. / Dann {scheinen:2} die Sonne.
Der Pirat {graben:2} im Sand. / Er {finden:2} eine Kiste. / Er {öffnen:2} den Deckel. / Darin {liegen:5} nur Steine.
Oma {öffnen:2} den Ofen. / Der Kuchen {duften:2} gut. / Wir {essen:3} drei Stücke. / Oma {schmunzeln:2}.
Das Pferd {stehen:2} im Stall. / Ich {bringen:0} ihm Heu. / Es {fressen:2} langsam. / Ich {putzen:0} sein Fell.
Der König {sitzen:2} auf dem Thron. / Ein Ritter {klopfen:2} ans Tor. / Er {bringen:2} einen Brief. / Der König {nicken:2}.
Der Affe {klettern:2} auf den Baum. / Er {pflücken:2} Bananen. / Eine Banane {fallen:2} ins Gras. / Ein Löwe {schnuppern:2} daran.
Ben {lesen:2} im Bett. / Seine Lampe {flackern:2}. / Dann {brennen:2} sie nicht mehr. / Ben {holen:2} eine Kerze.
Ich {verlieren:0} meinen Schlüssel. / Ich {fragen:0} den Hauswart. / Er {geben:2} mir einen Draht. / Wir {öffnen:3} das Schloss.`
const LANG = `
Der Bus {an+halten:2} {}. / Lea {ein+steigen:2} {}. / Sie {suchen:2} einen Platz. / Neben ihr {sitzen:2} ein Papagei. / Er {fragen:2} nach dem Weg.
Lea {suchen:2} ihren Ball. / Er {liegen:2} im Gras. / Ein Hund {nehmen:2} ihn ins Maul. / Lea {nach+laufen:2} dem Hund {}. / Der Hund {los+lassen:2} den Ball {}.
Tim {auf+wachen:2} {}. / Draussen {scheinen:2} der Mond. / Ein Schatten {schleichen:2} durch den Garten. / Tim {an+machen:2} das Licht {}. / Im Garten {stehen:2} nur sein Vater.
Wir {wandern:3} auf einen Berg. / Unterwegs {kommen:2} dichter Nebel. / Papa {heraus+holen:2} die Karte {}. / Er {halten:2} sie verkehrt. / Wir {lachen:3} alle.
Der Koch {schneiden:2} Zwiebeln. / Seine Augen {brennen:5}. / Eine Träne {fallen:2} in die Suppe. / Der Gast {probieren:2} sie. / Er {loben:2} den Koch.
Mia {auf+machen:2} ein Paket {}. / Darin {liegen:2} ein Ei. / Das Ei {wackeln:2}. / Die Schale {brechen:2}. / Ein Drache {heraus+schauen:2} {}.
Die Klasse {reisen:2} nach Bern. / Im Zug {singen:5} alle. / Der Lehrer {zählen:2} die Kinder. / Ein Kind {fehlen:2}. / Es {schlafen:2} unter der Bank.
Oma {hören:2} ein Geräusch. / Sie {nehmen:2} den Besen. / Leise {gehen:2} sie in die Küche. / Am Tisch {sitzen:2} Opa. / Er {essen:2} heimlich Schokolade.
Ein Sturm {auf+kommen:2} {}. / Das Boot {schaukeln:2}. / Der Kapitän {rufen:2} um Hilfe. / Ein Schiff {vorbei+fahren:2} {}. / Es {retten:2} die Leute.
Das Spiel {beginnen:2}. / Ben {schiessen:2} ein Tor. / Die Zuschauer {jubeln:5}. / Der Schiedsrichter {ab+pfeifen:2} das Spiel {}. / Alle {umarmen:5} Ben.
Der Fuchs {schleichen:2} zum Stall. / Die Hühner {schlafen:5}. / Plötzlich {krähen:2} der Hahn. / Der Bauer {heraus+rennen:2} {}. / Der Fuchs {verschwinden:2} im Wald.
Nina {ein+schlafen:2} im Zug {}. / Sie {träumen:2} vom Meer. / Der Zug {halten:2} in Basel. / Nina {auf+springen:2} {}. / Ihr Koffer {bleiben:2} im Zug.
Der Zauberer {klopfen:2} auf den Hut. / Ein Hase {heraus+springen:2} {}. / Er {fressen:2} die Blumen. / Das Publikum {lachen:2}. / Der Zauberer {weg+laufen:2} {}.
Wir {wohnen:3} in einem alten Haus. / Die Treppe {knarren:2}. / Im Keller {finden:3} wir eine Truhe. / Sie {gehören:2} einem König. / Niemand {glauben:2} uns.
Tom {verlieren:2} seine Mütze. / Er {fragen:2} den Abwart. / Der Abwart {auf+machen:2} einen Schrank {}. / Dort {liegen:5} hundert Mützen. / Toms Mütze {fehlen:2}.
Das Schaf {springen:2} über den Zaun. / Der Hirt {nach+rennen:2} ihm {}. / Das Schaf {laufen:2} ins Dorf. / Dort {fressen:2} es alle Blumen. / Die Leute {schimpfen:5}.
Der Strom {aus+fallen:2} {}. / Papa {an+zünden:2} Kerzen {}. / Wir {erzählen:3} Geschichten. / Draussen {donnern:2} es. / Meine Schwester {verstecken:2} sich.
Die Forscherin {finden:2} eine Höhle. / Drinnen {tropfen:2} Wasser. / Sie {ein+schalten:2} die Lampe {}. / An der Wand {sehen:2} sie Bilder. / Die Bilder {zeigen:5} Mammuts.
Der Schneemann {stehen:2} im Hof. / Die Sonne {scheinen:2} warm. / Seine Nase {ab+fallen:2} {}. / Ein Hase {weg+tragen:2} sie {}. / Die Kinder {holen:5} eine neue Rübe.
Ich {warten:0} auf den Lift. / Die Tür {auf+gehen:2} {}. / Im Lift {stehen:2} ein Esel. / Er {nicken:2} freundlich. / Ich {nehmen:0} die Treppe.
Die Prinzessin {küssen:2} den Frosch. / Der Frosch {quaken:2}. / Er {bleiben:2} grün. / Die Prinzessin {seufzen:2}. / Sie {mit+nehmen:2} ihn trotzdem {}.
Opa {ein+kaufen:2} auf dem Markt {}. / Er {vergessen:2} den Korb. / Ein Mädchen {nach+tragen:2} ihm den Korb {}. / Opa {schenken:2} ihr einen Apfel. / Das Mädchen {danken:2} ihm.
Die Mannschaft {trainieren:2} hart. / Am Samstag {verlieren:2} sie trotzdem. / Der Trainer {trösten:2} alle. / Er {ein+laden:2} sie zum Eis {}. / Da {lachen:5} die Kinder wieder.
Lisa {ab+schliessen:2} die Tür {}. / Der Schlüssel {fallen:2} in den Bach. / Lisa {nach+schauen:2} ihm {}. / Ein Fisch {schlucken:2} ihn. / Lisa {klettern:2} durch das Fenster.`
interface Verbsatz { x: string; p: Person; vor: string; nach: string }
const liesVerbsatz = (t: string): Verbsatz => { const m = /^(.*?)\s*\{([^:}]+):(\d)\}(.*)$/.exec(t.trim())!; return { x: m[2], p: Number(m[3]) as Person, vor: m[1], nach: m[4].replace('{}', zerlege(m[2])[0]) } }
const formVon = (v: Verbsatz, z: Zeit) => teileIn(leer(v.x, v.p), z)[0]
const satzVon = (v: Verbsatz, z: Zeit) => `${v.vor} ${formVon(v, z)}${v.nach}`
const springt = (v: Verbsatz, z: Zeit) => `«${formVon(v, z)}» springt ins ${ZEITEN[z]}.`
/** Das falsche Verb dreht sich um und zeigt die Form, die zur Geschichte passt */
const sprungKarte = (v: Verbsatz, z: Zeit, titel: string) => drehKarte(titel, `Wie heisst «${formVon(v, 1 - z as Zeit)}» im ${ZEITEN[z]}?`, [v.vor, v.nach.trim()], formVon(v, 1 - z as Zeit), formVon(v, z), z, [formVon(v, 1 - z as Zeit), partizipVon(zerlege(v.x)[1]), name(zerlege(v.x)[1])], z ? 'Sprich den Satz laut mit «gestern».' : 'Sprich den Satz laut mit «heute».', satzVon(v, z))
export function zeitsprung(s: Schwierigkeit): Roh[] {
  return zeilen(s === 1 ? KURZ : LANG).map((t, nr): Roh => {
    /* Mittel und schwer erzählen dieselben Geschichten in der anderen Zeitform und mit anderen Zeitsprüngen */
    const l = t.split(' / ').map(liesVerbsatz), z: Zeit = s === 1 ? (nr % 4 === 3 ? P : T) : (nr + s) % 2 ? P : T, weit: Zeit = z ? P : T
    const wo = s === 1 ? [nr % 3 + 1] : s === 2 ? [(nr * 2 + 1) % 5] : [(nr * 2) % 5, (nr * 2 + 2 + nr % 2) % 5].sort(), formen = l.map((v, i) => formVon(v, wo.includes(i) ? weit : z))
    const woerter: string[] = [], nur: number[] = [], satzNr: number[] = [], umbruch: number[] = []
    l.forEach((v, i) => {
      if (i) umbruch.push(woerter.length)
      const vorn = zerlege(v.x)[0], w = `${v.vor} ${formen[i]}${v.nach}`.split(' '), stelle = v.vor.split(' ').length
      w.forEach((_, k) => { if (k === stelle || (vorn && k === w.length - 1)) nur.push(woerter.length + k); satzNr.push(i) })
      woerter.push(...w)
    })
    const warum = wo.map((i) => springt(l[i], weit)).join(' '), malen: SatzSpiel = { art: 'sSatz', woerter, richtig: woerter.map((_, k) => (nur.includes(k) ? String(farbe(wo.includes(satzNr[k]) ? weit : z)) : '')), farben: [farbe(P), farbe(T)], nur, umbruch, fragen: woerter.map((_, k) => `Prüfe «${formen[satzNr[k]]}»: Passt es zu «heute» oder zu «gestern»?`) }
    const geschichte = `Die Geschichte steht im ${ZEITEN[z]}.`
    return {
      art: `c${s}${z}`, frage: `${geschichte} ${s === 3 ? 'Zwei Verben springen in eine andere Zeit. Verbessere sie.' : `Welches Verb passt nicht? Tippe es an.${s === 2 ? ' Es kann zwei Teile haben.' : ''}`}`, weg: `${warum} Richtig ist: ${wo.map((i) => satzVon(l[i], z)).join(' ')}`,
      spiel: s === 3 ? {
        art: 'sFall', satz: l.map((v) => `${v.vor} □${v.nach}`).join('\n'), grund: l.map((v) => name(v.x)), ohneGrund: true, einzeln: true, vorgabe: formen, richtig: l.map((v) => formVon(v, z)),
        verb: l.map((v, i) => (wo.includes(i) ? ersteTipps(leer(zerlege(v.x)[1], v.p), z) : {})), eigen: l.map((v, i) => (!wo.includes(i) ? `«${formen[i]}» war schon richtig.` : z && unregelmaessig(zerlege(v.x)[1]) ? 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.' : `Dieses Verb hast du gefunden. Sprich es laut mit «${z ? 'gestern' : 'heute'}».`)),
      } : { art: 'sSatz', woerter, richtig: woerter.map((_, k) => (nur.includes(k) && wo.includes(satzNr[k]) ? String(GEWAEHLT) : '')), farben: [GEWAEHLT], nur, umbruch, fragen: woerter.map((_, k) => `«${formen[satzNr[k]]}» steht im ${ZEITEN[z]}. Das passt zur Geschichte.`) },
      hinweise: ['Lies jedes Verb für sich. Passt es zu «heute» oder zu «gestern»?', 'In einer Geschichte im Präteritum passen alle Verben zu «gestern». In einer Geschichte im Präsens passen alle zu «heute».', z ? 'Ein Beispiel mit anderen Sätzen: Er kam heim. Er kocht Tee. Hier springt «kocht» ins Präsens. Richtig ist: Er kochte Tee.' : 'Ein Beispiel mit anderen Sätzen: Er kommt heim. Er kochte Tee. Hier springt «kochte» ins Präteritum. Richtig ist: Er kocht Tee.'],
      schritte: () => [spielKarte('Alle Verben', 'Welche Verben passen zu «heute», welche zu «gestern»? Male alle an.', malen, warum), ...wo.map((i, k) => sprungKarte(l[i], z, wo.length > 1 ? `Der ${['erste', 'zweite'][k]} Zeitsprung` : 'Der Zeitsprung'))],
    }
  })
}

/* ---------- 4. Fehler verbessern ---------- */
/** Falsche Form, Zeitform, dann der Eintrag */
const FALSCH = `
gehte|T|gehen|Er|2|nach Hause
fahrt|P|fahren|Lea|2|mit dem Velo zur Schule
schreibte|T|schreiben|Mia|2|einen Brief
lest|P|lesen|Der Lehrer|2|eine Geschichte
trinkten|T|trinken|Wir|3|kalten Sirup
fresste|T|fressen|Der Hund|2|die Wurst
fresst|P|fressen|Die Ziege|2|Gras
findete|T|finden|Ich|0|eine Münze
nehmt|P|nehmen|Er|2|den Bus
rufte|T|rufen|Tim|2|laut um Hilfe
lauften|T|laufen|Die Kinder|5|zum Spielplatz
helft|P|helfen|Nina|2|ihrer Tante
fliegte|T|fliegen|Der Vogel|2|auf den Ast
gebt|P|geben|Tom|2|mir die Hand
helfte|T|helfen|Papa|2|der Nachbarin
singte|T|singen|Ich|0|im Schulchor
schlaft|P|schlafen|Das Kind|2|tief
wachste|T|wachsen|Die Blume|2|im Topf
tragt|P|tragen|Opa|2|eine Brille
sehten|T|sehen|Wir|3|einen Film
denkte|T|denken|Oma|2|an die Ferien
trefft|P|treffen|Der Ball|2|den Pfosten
verlierte|T|verlieren|Ben|2|seine Uhr
wascht|P|waschen|Die Köchin|2|den Salat`
/** Falsches Hilfsverb oder falsches Partizip, dann der Eintrag im Perfekt */
const PERFEKT = `
haben|fahren|Wir|3|nach Genf|o
geschreibt|schreiben|Ich|0|den Brief|h
ist|kochen|Papa|2|einen Brei|h
gefindet|finden|Nina|2|ihren Ring|h
habe|gehen|Ich|0|ins Hallenbad|o
getrinkt|trinken|Wir|3|Apfelsaft|h
hat|laufen|Der Hund|2|in den Wald|o
genehmt|nehmen|Ben|2|den letzten Keks|h
sind|warten|Wir|3|lange auf dich|h
gefangt|fangen|Die Katze|2|eine Maus|h
hat|fallen|Lea|2|vom Stuhl|o
gesingt|singen|Opa|2|unter der Dusche|h
haben|kommen|Die Gäste|5|zu spät|o
geverloren|verlieren|Ich|0|mein Heft|h
bin|helfen|Ich|0|meiner Cousine|h
geabfahren|ab+fahren|Der Zug|2|pünktlich|o
hat|bleiben|Tim|2|den ganzen Tag hier|b
geeinladen|ein+laden|Wir|3|alle Nachbarn|h
hat|auf+wachen|Das Baby|2|um fünf Uhr|v
gerepariert|reparieren|Tom|2|sein Velo|h
ist|lachen|Mia|2|über den Witz|h
gesprecht|sprechen|Lea|2|mit dem Direktor|h
hat|wachsen|Die Pflanze|2|sehr schnell|v
gesprungt|springen|Die Kinder|5|über den Bach|o`
/** Nebensatz | Verb | Person | Grund | Verb:Person | Mitte | Verb:Person | Schluss | zwei Fehler: a Hilfsverb im Präsens, s falsches Hilfsverb, b und c Präsens, sonst das falsche Partizip */
const SATZ = `
Nachdem sie|essen|2|h|gehen:2|sie hinaus und|pflücken:2|Blumen.|a c
Nachdem der Regen|nach+lassen|2|h|laufen:5|die Kinder hinaus und|spielen:5|im Hof.|s b
Nachdem Tim|auf+stehen|2|v|trinken:2|er Milch und|packen:2|seine Tasche.|a b
Nachdem wir|an+kommen|3|o|suchen:3|wir das Zelt und|kochen:3|eine Suppe.|s c
Nachdem Lea den Brief|schreiben|2|h|kaufen:2|sie eine Marke und|bringen:2|ihn zur Post.|geschreibt c
Nachdem der Zug|halten|2|h|kommen:5|viele Leute heraus und|rennen:5|zum Bus.|a c
Nachdem ich das Licht|löschen|0|h|hören:0|ich Schritte und|rufen:0|meinen Vater.|s c
Nachdem die Katze|verschwinden|2|v|suchen:2|Mia im Garten und|finden:2|ihre Spuren.|a b
Nachdem Opa|ein+schlafen|2|v|schleichen:3|wir aus dem Zimmer und|schliessen:3|die Tür.|s b
Nachdem Ben den Ast|brechen|2|h|fallen:2|er ins Gras und|schreien:2|laut.|gebrecht b
Nachdem die Schüler die Prüfung|schreiben|5|h|gehen:5|sie nach draussen und|jubeln:5|vor Freude.|a c
Nachdem Papa den Kuchen|schneiden|2|h|nehmen:2|er ein Stück und|verstecken:2|den Rest.|geschneidet c
Nachdem wir den Film|sehen|3|h|reden:3|wir lange und|lachen:3|viel.|a b
Nachdem die Gäste|gehen|5|o|waschen:2|Mama die Teller und|lesen:2|die Zeitung.|s c
Nachdem Nina das Tor|öffnen|2|h|rennen:2|der Hund hinaus und|jagen:2|die Hühner.|s b
Nachdem das Schiff|sinken|2|v|schwimmen:5|die Matrosen zur Insel und|rufen:5|um Hilfe.|a c
Nachdem ich mein Velo|putzen|0|h|fahren:0|ich zum See und|treffen:0|meine Freunde.|a b
Nachdem Tom den Ball|werfen|2|h|treffen:2|er die Lampe und|verstecken:2|sich im Schrank.|gewerft b
Nachdem die Sonne|auf+gehen|2|o|singen:5|die Vögel und|fliegen:5|über das Feld.|s c
Nachdem der Arzt den Zahn|ziehen|2|h|lächeln:2|er freundlich und|schenken:2|mir einen Ball.|gezieht c
Nachdem wir lange|warten|3|h|kommen:2|der Bus und|bringen:2|uns nach Hause.|s b
Nachdem die Hexe den Trank|trinken|2|h|lachen:2|sie laut und|fliegen:2|zum Mond.|getrinkt c
Nachdem Ben|gewinnen|2|h|umarmen:2|er seinen Trainer und|tanzen:2|auf dem Platz.|a c
Nachdem der Räuber|fliehen|2|o|finden:2|die Polizei seine Schuhe und|folgen:2|der Spur.|s c`
const HILFSVERB = '«sein» steht bei einem anderen Ort oder einer Veränderung. Sonst steht meistens «haben».'
/** Das falsche Wort suchen */
const sucheFehler = (woerter: string[], stellen: number[]) => spielKarte(stellen.length > 1 ? 'Die Fehler finden' : 'Den Fehler finden', stellen.length > 1 ? 'Welche zwei Wörter sind falsch? Tippe sie an.' : 'Welches Wort ist falsch? Tippe es an.', tippSpiel(woerter, woerter.map((_, i) => stellen.includes(i)), GEWAEHLT, (w) => `«${w}» ist hier richtig.`, 'Sprich den Satz laut.'), `${stellen.map((i) => `«${nurWort(woerter[i])}»`).join(' und ')} ${stellen.length > 1 ? 'sind' : 'ist'} falsch.`)
export function verbenVerbessern(s: Schwierigkeit): Roh[] {
  if (s === 1) return zeilen(FALSCH).map((t): Roh => {
    const [falsch, k, ...rest] = t.split('|'), z: Zeit = k === 'T' ? T : P, e = liesEintrag(rest.join('|')), soll = formIn(e, z), satz = text(satzIn(e, z)), oben = satz.replace(soll, falsch), v = e.x
    const l = { ...ersteTipps(e, z), [wortSchluessel(falsch)]: 'So steht es schon im falschen Satz. Sprich das Verb laut.' }
    return {
      art: `d1${k}`, frage: 'Das unterstrichene Verb ist falsch. Verbessere es. Die Zeitform bleibt gleich.', weg: `${satz} ${z ? `«${v}» ist unregelmässig: Der Vokal ändert sich.` : 'Bei «er», «sie» und «es» ändert sich hier der Vokal.'}`,
      spiel: { art: 'sFall', oben, unter: falsch, satz: satz.replace(soll, '□'), grund: [v], ohneGrund: true, richtig: [soll], verb: [l], eigen: [z ? 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.' : 'Sprich das Verb laut mit «er …». Der Vokal ändert sich.'] },
      hinweise: ['Sprich den Satz laut. Wie klingt das Verb richtig?', z ? 'Manche Verben ändern im Präteritum den Vokal. Sie bekommen dann meistens kein «-te».' : 'Bei «er», «sie» und «es» ändern manche Verben im Präsens den Vokal.', z ? 'Ein Beispiel mit einem anderen Verb: Er steigte auf den Turm. Richtig ist: Er stieg auf den Turm.' : 'Ein Beispiel mit einem anderen Verb: Er stosst den Wagen. Richtig ist: Er stösst den Wagen.'],
      schritte: () => [sucheFehler(oben.split(' '), [e.wer.split(' ').length]), drehKarte('Die richtige Form', `Wie heisst «${falsch}» richtig?`, [e.wer, `${e.rest}.`], falsch, soll, z, [falsch, z ? `${praeteritum(v)}te` : `${praesens(v, 0)}st`, v], z ? 'Sprich jede Form laut mit «gestern».' : 'Sprich jede Form laut mit «er».', satz)],
    }
  })
  if (s === 2) return zeilen(PERFEKT).map((t): Roh => {
    const [falsch, ...rest] = t.split('|'), e = liesEintrag(rest.join('|')), [aux, part] = teileIn(e, K), hilfsverb = [...HEUTE.haben, ...HEUTE.sein].includes(falsch), da = hilfsverb ? [falsch, part] : [aux, falsch], satz = text(satzIn(e, K)), wer = e.wer.split(' ').length, woerter = satz.split(' ').map((w, i, a) => (hilfsverb && i === wer ? falsch : !hilfsverb && i === a.length - 1 ? `${falsch}.` : w))
    const eigen = hilfsverb ? [ersteTipps(e, K)[falsch], ''] : ['', partizipEigen(e.x)]
    return {
      art: `d2${hilfsverb ? 'h' : 'p'}`, frage: 'Der Satz steht im Perfekt. Ein Wort in den Feldern ist falsch. Verbessere es.', weg: `${satz} ${hilfsverb ? (e.grund === 'b' ? `«${name(e.x)}» steht immer mit «sein».` : e.grund === 'h' ? 'Hier gibt es keinen anderen Ort und keine Veränderung, darum «haben».' : `Hier geht es um ${e.grund === 'o' ? 'einen anderen Ort' : 'eine Veränderung'}, darum «sein».`) : `Das Partizip heisst «${part}».`}`,
      spiel: { art: 'sFall', satz: `${e.wer} □ ${e.rest} □.`, grund: [name(e.x), name(e.x)], ohneGrund: true, einzeln: true, vorgabe: da, richtig: [aux, part], verb: [hilfsverb ? ersteTipps(e, K) : {}, hilfsverb ? {} : partizipOhne(e.x)], eigen: hilfsverb ? [eigen[0], `«${part}» war schon richtig.`] : [`«${aux}» war schon richtig.`, eigen[1]] },
      hinweise: ['Sprich den Satz laut. Welches Wort klingt falsch?', hilfsverb ? HILFSVERB : 'Prüfe das Partizip: Hat es vorne «ge-» oder nicht? Endet es auf «-t» oder auf «-en»?', hilfsverb ? 'Zwei Beispiele mit anderen Verben: Er hat gemalt. Er ist gereist.' : 'Drei Beispiele mit anderen Verben: gemalt, gestohlen, aufgegessen.'],
      schritte: () => [sucheFehler(woerter, [hilfsverb ? wer : woerter.length - 1]), hilfsverb
        ? drehKarte('Das richtige Wort', `Welches Wort passt zu «${part}»?`, [e.wer, `${e.rest} ${part}.`], falsch, aux, K, [falsch, WERDEN[e.p]], e.grund === 'b' ? `«${name(e.x)}» ist eine Ausnahme. Sprich beide Sätze laut.` : 'Geht es um einen anderen Ort oder eine Veränderung?', satz)
        : drehKarte('Das richtige Partizip', `Wie heisst das Partizip von «${name(e.x)}»?`, [`${e.wer} ${aux} ${e.rest}`, '.'], falsch, part, K, [falsch, name(e.x) === part ? `${zerlege(e.x)[0]}${praeteritum(zerlege(e.x)[1])}` : name(e.x)], 'Sprich jede Form laut mit «er hat …» oder «er ist …».', satz)],
    }
  })
  return zeilen(SATZ).map((t): Roh => {
    const [vor, x, nr, grund, b, mitte, c, schluss, f] = t.split('|'), p = Number(nr) as Person, e = leer(x, p, grund as Grund, vor.replace(/^Nachdem /, '').replace(/ (den|das|die|mein) \S+$| lange$/, '')), fehler = f.split(' '), hat = (k: string) => fehler.includes(k)
    const [aux, part] = teileIn(e, Q), verben = [b, c].map((y) => { const [v, q] = y.split(':'); return { v, p: Number(q) as Person } }), richtig = [part, aux, ...verben.map((y) => praeteritum(y.v, y.p))], falschesPart = fehler.find((k) => k.length > 1)
    const da = [falschesPart ?? part, hat('a') ? HEUTE[grund === 'h' ? 'haben' : 'sein'][p] : hat('s') ? DAMALS[grund === 'h' ? 'sein' : 'haben'][p] : aux, hat('b') ? praesens(verben[0].v, verben[0].p) : richtig[2], hat('c') ? praesens(verben[1].v, verben[1].p) : richtig[3]], falsche = [0, 1, 2, 3].filter((i) => da[i] !== richtig[i])
    const bauen = (w: string[]) => `${vor} ${w[0]} ${w[1]}, ${w[2]} ${mitte} ${w[3]} ${schluss}`, ganz = bauen(richtig), woerter = bauen(da).split(' '), n = vor.split(' ').length, stellen = [n, n + 1, n + 2, n + 3 + mitte.split(' ').length]
    const auxTipps = ersteTipps(e, Q), grundTipp = (i: number) => (i === 0 ? partizipEigen(x) : i === 1 ? 'Hier braucht es das Plusquamperfekt: eine Form von «hatte» oder «war».' : 'Dieses Verb hast du gefunden. Sprich es laut mit «gestern».')
    return {
      art: `d3${fehler.map((k) => k[0]).join('')}`, frage: 'Erzähle im Präteritum. Zwei Felder sind falsch. Verbessere sie.', weg: `${ganz} Was vorher war, steht im Plusquamperfekt.`,
      spiel: { art: 'sFall', satz: `${vor} □ □, □ ${mitte} □ ${schluss}`, grund: richtig, ohneGrund: true, einzeln: true, vorgabe: da, richtig, verb: [partizipOhne(x), auxTipps, ...verben.map((y) => praeteritumTipps(y.v, y.p, (k) => `«${k}» ist Präsens. Gesucht ist das Präteritum.`))].map((l, i) => (falsche.includes(i) ? l : {})), eigen: richtig.map((_, i) => (falsche.includes(i) ? grundTipp(i) : `«${da[i]}» war schon richtig.`)) },
      hinweise: ['Lies jedes Feld für sich. Passt es zu einer Geschichte von gestern?', 'Nach «nachdem» stehen hier das Partizip und «hatte» oder «war». Die anderen Verben stehen im Präteritum.', 'Ein Beispiel mit anderen Verben: Nachdem sie gemalt hatte, räumte sie auf und machte eine Pause.'],
      schritte: () => [sucheFehler(woerter, falsche.map((i) => stellen[i])), ...falsche.map((i, k) => {
        const titel = `Der ${['erste', 'zweite'][k]} Fehler`, danach = `${mitte.replace(/ und$/, '')} …`
        const wahl = i === 0 ? [da[0], name(x)] : i === 1 ? [da[1], DAMALS[grund === 'h' ? 'sein' : 'haben'][p], HEUTE[grund === 'h' ? 'haben' : 'sein'][p]] : [da[i], partizipVon(verben[i - 2].v), verben[i - 2].v]
        return drehKarte(titel, `Was passt statt «${da[i]}»?`, i < 2 ? [i ? `${vor} ${part}` : vor, i ? '…' : `${aux} …`] : [i === 2 ? '…' : '… und', i === 2 ? danach : schluss], da[i], richtig[i], i < 2 ? Q : T, wahl, i === 0 ? 'Sprich jede Form laut mit «er hat …» oder «er ist …».' : i === 1 ? 'Es war noch früher: «hatte» oder «war»? Prüfe, ob es um einen anderen Ort oder eine Veränderung geht.' : 'Sprich jede Form laut mit «gestern».', i === 0 ? `Das Partizip heisst «${part}».` : i === 1 ? `${vor} ${part} ${aux}: Das war zuerst.` : `«${richtig[i]}» ist Präteritum.`)
      })],
    }
  })
}
