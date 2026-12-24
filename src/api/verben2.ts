/*
  Verben und Zeitformen, Level 2: Präteritum (docs/VERBEN-STUFE-2.md).
  Jeder Satz ist von Hand geschrieben. Nicht dabei: Verben mit zwei Formen im Präteritum (backte, buk)
  und Lücken mit «du» und «ihr» (du gingst), weil man diese Formen im Alltag kaum braucht.
*/
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { wahlKarte, zeilen } from './faelle2'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import { MIT_E, praesens, stammVon, vokal, vorderenTeilKarte, type Person } from './verben'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const PRAESENS = 12, PRAETERITUM = 13

/* ---------- Formen ---------- */
/** Unregelmässige Verben: Infinitiv, Präteritum, Partizip */
const UNREGELMAESSIG = new Map(`beginnen begann begonnen|beissen biss gebissen|biegen bog gebogen|bieten bot geboten|binden band gebunden|bitten bat gebeten|blasen blies geblasen|bleiben blieb geblieben|brechen brach gebrochen|brennen brannte gebrannt|bringen brachte gebracht|denken dachte gedacht|erschrecken erschrak erschrocken|essen ass gegessen|fahren fuhr gefahren|fallen fiel gefallen|fangen fing gefangen|finden fand gefunden|fliegen flog geflogen|fliehen floh geflohen|fressen frass gefressen|frieren fror gefroren|geben gab gegeben|gehen ging gegangen|gewinnen gewann gewonnen|giessen goss gegossen|graben grub gegraben|greifen griff gegriffen|haben hatte gehabt|halten hielt gehalten|heben hob gehoben|helfen half geholfen|kennen kannte gekannt|kommen kam gekommen|kriechen kroch gekrochen|laden lud geladen|lassen liess gelassen|laufen lief gelaufen|lesen las gelesen|liegen lag gelegen|nehmen nahm genommen|nennen nannte genannt|pfeifen pfiff gepfiffen|reissen riss gerissen|reiten ritt geritten|rennen rannte gerannt|rufen rief gerufen|scheinen schien geschienen|schieben schob geschoben|schiessen schoss geschossen|schlafen schlief geschlafen|schlagen schlug geschlagen|schleichen schlich geschlichen|schliessen schloss geschlossen|schneiden schnitt geschnitten|schreiben schrieb geschrieben|schreien schrie geschrien|schweigen schwieg geschwiegen|schwimmen schwamm geschwommen|sehen sah gesehen|sein war gewesen|singen sang gesungen|sinken sank gesunken|sitzen sass gesessen|sprechen sprach gesprochen|springen sprang gesprungen|stehen stand gestanden|stehlen stahl gestohlen|steigen stieg gestiegen|streiten stritt gestritten|tragen trug getragen|treffen traf getroffen|treten trat getreten|trinken trank getrunken|tun tat getan|verlieren verlor verloren|verschwinden verschwand verschwunden|vergessen vergass vergessen|wachsen wuchs gewachsen|waschen wusch gewaschen|werfen warf geworfen|wissen wusste gewusst|ziehen zog gezogen|zerreissen zerriss zerrissen|verstehen verstand verstanden|entkommen entkam entkommen|bekommen bekam bekommen|besprechen besprach besprochen|entscheiden entschied entschieden|erfinden erfand erfunden|erkennen erkannte erkannt|verbieten verbot verboten|heissen hiess geheissen|riechen roch gerochen|raten riet geraten|messen mass gemessen|stechen stach gestochen|sterben starb gestorben`
  .split('|').map((x) => { const [v, h, t] = x.split(' '); return [v, [h, t] as const] }))
export const mitE = (v: string) => (MIT_E.test(stammVon(v)) ? 'e' : '')
const mehrzahl = (p: Person) => p === 3 || p === 5
export const unregelmaessig = (v: string) => UNREGELMAESSIG.has(v)
/** Präteritum für ich, er, wir und sie */
export function praeteritum(v: string, p: Person = 2): string {
  const h = UNREGELMAESSIG.get(v)?.[0] ?? `${stammVon(v)}${mitE(v)}te`
  return mehrzahl(p) ? `${h}${h.endsWith('e') ? 'n' : 'en'}` : h
}
/** Diese Verben bekommen kein «ge». Bei «beten» und «ernten» gehört der Anfang zum Stamm */
export const ohneGe = (v: string) => /^(be|er|ver|zer|ent|umarm|gehör)|ieren$/.test(v) && !/^(beissen|bellen|beten|ernten|erben|frieren)$/.test(v)
export const partizip = (v: string) => UNREGELMAESSIG.get(v)?.[1] ?? `${ohneGe(v) ? '' : 'ge'}${stammVon(v)}${mitE(v)}t`
/** So würde ein Kind das Verb regelmässig machen: gehte, rennte */
const mitTe = (v: string, p: Person) => `${stammVon(v)}${mitE(v)}te${mehrzahl(p) ? 'n' : ''}`
const WER = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'] as const
/** Tipps zu allem, was ein Kind statt der richtigen Form schreiben kann. heute: Tipp, wenn noch das Präsens dasteht */
export function formTipps(v: string, p: Person, heute: (form: string) => string): Record<string, string> {
  const l: Record<string, string> = {}, da = (t: string, tipp: string) => { l[wortSchluessel(t)] ??= tipp }, h = praeteritum(v), un = unregelmaessig(v)
  for (const q of [0, 1, 2, 3, 4] as Person[]) da(praesens(v, q), heute(praesens(v, q)))
  if (un) for (const t of [mitTe(v, 0), mitTe(v, 3), `${stammVon(v)}te`]) da(t, 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.')
  if (un && !h.endsWith('e')) for (const t of [`${h}te`, `${h}e`, `${h}ten`, `${h}ete`]) da(t, 'Der Anfang stimmt. Hier kommt kein «-te» dazu.')
  da(partizip(v), 'Diese Form braucht «ist» oder «hat». Gesucht ist ein Verb, das allein steht.')
  for (const t of [h, praeteritum(v, 3), `${h}st`, `${h}t`]) da(t, 'Das ist die richtige Zeit. Prüfe die Endung: Wer tut es?')
  if (!un) for (const t of [`${stammVon(v)}te`, `${stammVon(v)}ete`, `${stammVon(v)}de`]) da(t, 'Fast. Sprich das Verb langsam und prüfe die Endung.')
  delete l[wortSchluessel(praeteritum(v, p))]
  return l
}
const eigen = (v: string) => (unregelmaessig(v) ? 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.' : 'Dieses Verb ist regelmässig. Der Vokal bleibt gleich.')

/* ---------- Karten der Erklärung ---------- */
/** Aus «ruft» wird «rief» */
export const gesternKarte = (v: string): ErkKarte => wahlKarte('Heute und gestern', `Heute ${praesens(v, 2)} er. Und gestern?`, { art: 'umdrehen', satz: ['Gestern', 'er.'], vorn: praesens(v, 2), hinten: praeteritum(v), wortart: 13, vonArt: 4 },
  [praesens(v, 2), mitTe(v, 2), praeteritum(v)].sort(), praeteritum(v), 'Sprich jede Form laut mit «Gestern … er». Was klingt richtig?', `Gestern ${praeteritum(v)} er.`)
/** Die Vokale leuchten auf */
function vokalLicht(v: string): ErkKarte {
  const teile = (t: string): [string, string, string] => { const x = vokal(t), i = t.indexOf(x); return [t.slice(0, i), x, t.slice(i + x.length)] }
  const un = unregelmaessig(v), richtig = un ? 'ändert sich' : 'bleibt gleich', a = praesens(v, 0), b = praeteritum(v)
  return wahlKarte('Der Vokal', `Vergleiche: ich ${a}, ich ${b}. Was geschieht mit dem Vokal?`, { art: 'wortteile', zeilen: [teile(a), teile(b)] }, ['bleibt gleich', 'ändert sich'], richtig, 'Sprich beide Formen laut. Klingen sie in der Mitte gleich?', un ? `Der Vokal ändert sich. Darum ist «${v}» unregelmässig.` : `Der Vokal bleibt gleich, und «-${mitE(v)}te» kommt dazu. Darum ist «${v}» regelmässig.`)
}

/* ---------- 1. Regelmässig oder unregelmässig? ---------- */
const POOL: [string, string][] = [
  ['spielen kochen tanzen hören kaufen lernen machen bauen fragen sagen turnen hüpfen', 'trinken gehen laufen essen kommen fahren schreiben sehen lesen springen geben schwimmen'],
  ['suchen zeigen wohnen packen träumen klettern putzen fühlen legen brauchen wünschen schicken', 'finden helfen ziehen sitzen liegen fliegen bleiben fallen nehmen treffen werfen stehen'],
  ['arbeiten antworten rechnen warten reden öffnen leiten retten zeichnen atmen landen melden', 'denken rufen bringen rennen kennen brennen nennen wissen steigen bitten schneiden reiten'],
]
/** Jedes Verb kommt gleich oft vor: Die Liste wird der Reihe nach verteilt und immer wieder gemischt */
export function stapel(z: () => number, l: string[]) {
  let da: string[] = []
  return (k: number, sperre: string[] = []) => Array.from({ length: k }, () => {
    if (!da.some((x) => !sperre.includes(x))) da = [...da, ...mische(z, l)]
    const i = da.findIndex((x) => !sperre.includes(x)), w = da.splice(i, 1)[0]
    sperre.push(w)
    return w
  })
}
function sortieren(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9920 + s), [gut, un] = POOL[s - 1].map((t) => t.split(' ')), n = s + 3
  const nimmGut = stapel(z, gut), nimmUn = stapel(z, un)
  return Array.from({ length: 24 }, (_, i): Roh => {
    const u = Math.floor(n / 2) + (n % 2 && i % 2 ? 1 : 0) + (i % 6 === 5 ? (s === 1 ? -1 : 1) : 0), karten = mische(z, [...nimmUn(u), ...nimmGut(n - u)]), erstes = karten.find(unregelmaessig)!
    const liste = (x: boolean) => karten.filter((v) => unregelmaessig(v) === x).map((v) => `${v} (${praeteritum(v)})`).join(', ')
    return {
      art: `s${s}`, frage: 'Wie heisst das Verb gestern? Lege jede Karte in den richtigen Korb.', weg: `Regelmässig: ${liste(false)}. Unregelmässig: ${liste(true)}.`,
      spiel: { art: 'sKoerbe', koerbe: ['regelmässig', 'unregelmässig'], hilfe: ['lachen, lachte', 'singen, sang'], karten: karten.map((v) => v.toUpperCase()), richtig: karten.map((v) => (unregelmaessig(v) ? 1 : 0)), tipp: 'Sage: Gestern … er.',
        tipps: karten.map((v) => `Prüfe «${v.toUpperCase()}». Sage: Gestern … er. ${unregelmaessig(v) && praeteritum(v).endsWith('te') ? 'Die Endung allein genügt nicht: ' : ''}Bleibt der Vokal gleich?`) },
      hinweise: ['Sprich jedes Verb mit «Gestern … er».', 'Regelmässig heisst: Der Vokal bleibt gleich, und am Schluss kommt «-te» dazu. Sonst ist das Verb unregelmässig.', 'Zwei Beispiele mit anderen Verben: malen, malte (regelmässig). schlafen, schlief (unregelmässig).'],
      schritte: () => [gesternKarte(erstes), vokalLicht(erstes)],
    }
  })
}

/* ---------- 2. Präteritum finden ---------- */
/** Satz mit <Präsens> und [Präteritum], danach der kurze Satz mit «Gestern» ohne das Verb */
const FINDEN = [`
Lea <lacht>. Tim [rief] laut.|Tim laut
Der Hund [bellte]. Die Katze <schläft>.|der Hund
Opa <kocht>. Oma [las] die Zeitung.|Oma die Zeitung
Das Baby [weinte]. Papa <singt>.|das Baby
Nina <malt>. Ben [ging] nach Hause.|Ben nach Hause
Der Bus [kam] spät. Wir <warten>.|der Bus spät
Mia <tanzt>. Noah [spielte] Geige.|Noah Geige
Der Vogel [flog] zum Nest. Der Hase <frisst>.|der Vogel zum Nest
Tom <schreibt>. Anna [fand] ihren Stift.|Anna ihren Stift
Die Sonne [schien]. Der Bach <rauscht>.|die Sonne
Ich <turne>. Mein Bruder [schwamm] im See.|mein Bruder im See
Der König [lachte]. Der Ritter <schweigt>.|der König
Wir <packen>. Der Zug [hielt] in Olten.|der Zug in Olten
Das Pferd [sprang] über den Graben. Der Esel <steht> im Stall.|das Pferd über den Graben
Mama <arbeitet>. Lea [bastelte] eine Maske.|Lea eine Maske
Der Dieb [rannte] zur Tür. Der Hund <knurrt>.|der Dieb zur Tür
Ben <liest>. Tim [trank] einen Saft.|Tim einen Saft
Die Uhr [tickte]. Der Wecker <klingelt>.|die Uhr
Papa <putzt>. Opa [sass] im Garten.|Opa im Garten
Es [schneite]. Der Wind <weht>.|es
Der Clown <stolpert>. Alle [klatschten].|alle
Noah [ass] einen Apfel. Nina <kaut>.|Noah einen Apfel
Die Kuh <muht>. Das Schaf [lief] zum Zaun.|das Schaf zum Zaun
Anna [öffnete] die Tür. Tom <winkt>.|Anna die Tür`, `
Am Morgen [stand] Tim früh [auf].|Tim früh
Im Sturm [fiel] der Zaun [um].|der Zaun
Um acht Uhr [fuhr] der Zug [ab].|der Zug
Nach dem Essen [räumte] Lea die Küche [auf].|Lea die Küche
In Zürich [stiegen] wir [aus].|wir
Im Kino [schlief] Opa [ein].|Opa
Vor der Schule [hielt] der Bus [an].|der Bus
Am Abend [rief] meine Tante [an].|meine Tante
Im Laden [kaufte] Papa Brot [ein].|Papa Brot
Beim Rennen [fiel] das Kind [hin].|das Kind
Am Mittag [hörte] der Regen [auf].|der Regen
Zum Markt [nahm] Mia den Hund [mit].|Mia den Hund
In der Nacht [wachte] das Baby [auf].|das Baby
Zum Fest [zog] Nina ein Kleid [an].|Nina ein Kleid
Im Sommer [lud] Ben alle Freunde [ein].|Ben alle Freunde
Am Bahnhof [holte] Mama uns [ab].|Mama uns
Nach dem Spiel [gab] Noah den Ball [zurück].|Noah den Ball
Im Wald [lief] unser Hund [weg].|unser Hund
Am Montag [fing] der Kurs [an].|der Kurs
Vor dem Haus [lud] der Bauer das Heu [ab].|der Bauer das Heu
In der Pause [ass] Tom sein Brot [auf].|Tom sein Brot
Im Dorf [brach] ein Feuer [aus].|ein Feuer
Am Fluss [bauten] wir das Zelt [auf].|wir das Zelt
Vor dem Schlafen [las] Oma ein Märchen [vor].|Oma ein Märchen`, `
Ich <weiss>, dass Tim gestern krank [war].|Tim krank
Weil es [regnete], <ist> der Boden nass.|es
Opa <erzählt>, was er gestern [träumte].|er etwas
Der Ball, den ich [suchte], <liegt> im Keller.|ich den Ball
Lea <trägt> den Pullover, den Oma [strickte].|Oma einen Pullover
Weil Ben zu viel [ass], <hat> er Bauchweh.|Ben zu viel
Wir <mögen> das Haus, das Papa [baute].|Papa ein Haus
Die Vase, die mir [gefiel], <kostet> viel.|mir die Vase
Nina <hinkt>, weil sie vom Velo [fiel].|sie vom Velo
Weil der Hund [bellte], <weint> das Baby.|der Hund
Das Bild, das Mia [zeichnete], <hängt> im Flur.|Mia ein Bild
Ich <glaube>, dass der Zug zu spät [kam].|der Zug zu spät
Noah <sucht> den Schlüssel, den er [verlor].|er den Schlüssel
Weil wir [gewannen], <feiern> wir ein Fest.|wir
Das Buch, das ich [las], <gehört> meiner Tante.|ich das Buch
Mama <sagt>, dass es in der Nacht [schneite].|es
Weil Tom schlecht [schlief], <gähnt> er dauernd.|Tom schlecht
Der Mann, der uns [half], <wohnt> in Bern.|uns der Mann
Ich <kenne> das Lied, das Anna [sang].|Anna ein Lied
Weil ich den Bus [verpasste], <gehe> ich zu Fuss.|ich den Bus
Die Suppe, die Papa [kochte], <schmeckt> gut.|Papa eine Suppe
Wir <wissen>, was der Lehrer [erklärte].|der Lehrer etwas
Weil der Schnee [schmolz], <steigt> der Fluss.|der Schnee
Lea <findet> die Münze, die Opa [versteckte].|Opa eine Münze`]
const FINDEN_FRAGE = ['Welches Verb steht im Präteritum? Tippe es an.', 'Das Verb im Präteritum hat zwei Teile. Tippe beide an.', 'Suche die zwei Verben. Male Präsens und Präteritum an.']
function finden(s: Schwierigkeit): Roh[] {
  return zeilen(FINDEN[s - 1]).map((t): Roh => {
    const [text, rest] = t.split('|'), roh = text.split(' '), woerter = roh.map((w) => w.replace(/[<>[\]]/g, '')), wort = woerter.map(nurWort)
    const rolle = roh.map((w) => (w[0] === '<' ? String(PRAESENS) : w[0] === '[' ? String(PRAETERITUM) : '')), da = rolle.flatMap((r, i) => (r === '13' ? [i] : [])), heute = rolle.indexOf('12'), verb = wort[da[0]], ende = s === 2 ? wort[da[1]] : ''
    const richtig = rolle.map((r) => (s === 3 || r === '13' ? r : ''))
    const tipp = (i: number) => (rolle[i] === '12' && s < 3 ? `«${wort[i]}» passt zu «heute». Welches Verb passt zu «gestern»?` : rolle[i] ? `Prüfe «${wort[i]}». Passt es zu «heute» oder zu «gestern»?` : `«${wort[i]}» ist hier kein Verb.`)
    const spiel: SatzSpiel = { art: 'sSatz', woerter, richtig, farben: s === 3 ? [PRAESENS, PRAETERITUM] : [PRAETERITUM], fallen: woerter.map((_, i) => tipp(i)) }
    const verben: SatzSpiel = { art: 'sSatz', woerter, richtig: rolle.map((r) => (r ? '1' : '')), farben: [1], fallen: woerter.map((_, i) => `«${wort[i]}» ist hier kein Verb.`), fehlt: s === 2 ? 'Das Verb hat noch einen Teil. Lies den Satz bis zum Schluss.' : 'Ein Verb fehlt noch.' }
    const probe: ErkBild = { art: 'wortprobe', wort: 'gestern', satz: ['', `${verb} ${rest}${ende && ` ${ende}`}.`], form: 'Gestern', raten: true, wortart: PRAETERITUM, schild: 'Präteritum' }
    return {
      art: `f${s}`, frage: FINDEN_FRAGE[s - 1], spiel, weg: s === 2 ? `«${verb} … ${ende}» passt zu «gestern». Das ist das Präteritum.` : `«${verb}» passt zu «gestern»: Präteritum. «${wort[heute]}» passt zu «heute»: Präsens.`,
      hinweise: ['Suche zuerst die Verben. Was tut jemand?', 'Sprich jedes Verb mit «heute» und mit «gestern». Das Präteritum passt zu «gestern».', 'Ein Beispiel mit anderen Wörtern: Heute klebt sie. Gestern klebte sie.'],
      schritte: () => [spielKarte(s === 2 ? 'Zuerst das Verb' : 'Zuerst die Verben', s === 2 ? 'Tippe das Verb an. Es hat zwei Teile.' : 'Tippe die zwei Verben an.', verben, s === 2 ? `Das Verb ist «${verb} … ${ende}».` : `Die Verben sind «${wort[Math.min(heute, da[0])]}» und «${wort[Math.max(heute, da[0])]}».`),
        wahlKarte('Heute oder gestern?', `Passt «${verb}» zu «heute» oder zu «gestern»?`, probe, ['heute', 'gestern'], 'gestern', 'Sprich den Satz mit beiden Wörtern laut. Was klingt richtig?', `«${verb}» passt zu «gestern». Das ist das Präteritum.`)],
    }
  })
}

/* ---------- 3. Form eintippen ---------- */
/** Verb | Person | Satz. Bei «schwer» steht vor dem «+» der vordere Teil */
const TIPPEN = [`
spielen|0|Gestern □ ich lange im Garten.
kochen|2|Am Sonntag □ Papa eine Suppe.
suchen|2|Letzte Woche □ Lea ihre Brille.
arbeiten|2|Früher □ mein Opa in der Fabrik.
hören|3|Gestern □ wir ein lautes Geräusch.
wohnen|2|Vor hundert Jahren □ hier ein Müller.
warten|0|Gestern □ ich lange auf den Arzt.
tanzen|5|Am Fest □ die Kinder im Kreis.
regnen|2|Gestern □ es den ganzen Tag.
kaufen|2|Letztes Jahr □ Mama ein neues Velo.
antworten|2|Auf die Frage □ niemand.
lernen|3|Letzten Winter □ wir das Skifahren.
putzen|2|Am Samstag □ Noah sein Zimmer.
öffnen|2|Um Mitternacht □ jemand die Tür.
träumen|0|Letzte Nacht □ ich von einem Wal.
zeichnen|2|Gestern □ Mia einen Tiger.
klettern|2|Am Mittwoch □ der Affe aus dem Gehege.
reisen|5|Im Sommer □ meine Eltern nach Schweden.
reden|2|Beim Essen □ Tom die ganze Zeit.
pflücken|0|Am Morgen □ ich Erdbeeren.
landen|2|Gestern □ ein Ballon auf der Wiese.
feiern|3|Letzten Freitag □ wir Geburtstag.
atmen|2|Nach dem Lauf □ der Hund schnell.
sammeln|2|Früher □ Oma alte Briefmarken.`, `
gehen|2|Gestern □ er früh nach Hause.
kommen|2|Am Montag □ der Brief endlich.
sehen|0|Gestern □ ich einen Regenbogen.
fahren|3|Im Herbst □ wir ans Meer.
essen|2|Am Mittag □ Ben drei Teller Reis.
trinken|2|Nach dem Turnen □ Nina viel Wasser.
schreiben|2|Aus den Ferien □ Lea eine Karte.
finden|0|Im Sand □ ich eine Muschel.
schlafen|5|Im Zelt □ die Kinder gut.
lesen|2|Am Abend □ Papa die Zeitung.
helfen|2|Gestern □ Tim seiner Oma.
laufen|2|Im Rennen □ Mia am schnellsten.
geben|2|Der Verkäufer □ mir ein Bonbon.
nehmen|2|Am Schluss □ Noah das letzte Stück.
singen|5|Am Konzert □ die Kinder vier Lieder.
fallen|2|In der Nacht □ viel Schnee.
bleiben|3|Am Sonntag □ wir zu Hause.
treffen|2|In der Stadt □ Anna ihren Trainer.
sprechen|2|Der Fremde □ kein Deutsch.
springen|2|Gestern □ der Frosch in den Teich.
bringen|2|Am Dienstag □ Opa einen Kuchen.
denken|0|Den ganzen Tag □ ich an die Prüfung.
rennen|2|Plötzlich □ der Hund über die Strasse.
wissen|2|Bei dieser Frage □ niemand die Antwort.`, `
an+fangen|2|Das Spiel □ um drei Uhr □.
ein+schlafen|2|Das Baby □ sofort □.
mit+nehmen|2|Lea □ ihren Schirm □.
an+rufen|0|Gestern □ ich meine Tante □.
weg+laufen|2|Die Katze □ schnell □.
ab+fahren|2|Das Schiff □ pünktlich □.
um+fallen|2|Beim Umzug □ der Schrank □.
aus+steigen|3|In Luzern □ wir □.
ein+laden|2|Zum Fest □ Tim alle Nachbarn □.
auf+räumen|2|Am Samstag □ Mia den Keller □.
zurück+geben|2|Gestern □ Ben das Buch □.
an+halten|2|Mitten auf der Brücke □ das Auto □.
vor+lesen|2|Die Lehrerin □ ein Gedicht □.
aus+trinken|2|Noah □ das Glas □.
ein+kaufen|5|Am Freitag □ meine Eltern □.
an+ziehen|2|Nina □ warme Socken □.
los+rennen|5|Nach dem Pfiff □ alle □.
auf+hören|2|Am Nachmittag □ der Sturm □.
weg+werfen|2|Papa □ den alten Teppich □.
hin+fallen|0|Auf dem Eis □ ich □.
nach+denken|2|Der Detektiv □ lange □.
zu+schliessen|2|Am Abend □ der Wirt die Tür □.
mit+bringen|2|Zum Picknick □ Anna Kirschen □.
aus+sehen|2|Das Monster □ gefährlich □.`]
const artKarte = (v: string, vorn = ''): ErkKarte => { const n = unregelmaessig(v) ? 'unregelmässig' : 'regelmässig'; return wahlKarte('Regelmässig oder nicht?', `Heute ${praesens(v, 2)} er${vorn && ` ${vorn}`}. Und gestern? Wie ist das Verb «${vorn}${v}»?`, { art: 'umdrehen', vorn: vorn + v, hinten: n, wortart: 13, vonArt: 4 }, ['regelmässig', 'unregelmässig'], n, 'Sage: Gestern … er. Bleibt der Vokal gleich?', unregelmaessig(v) ? 'Unregelmässig: Der Vokal ändert sich.' : 'Regelmässig: Der Vokal bleibt gleich, und «-te» kommt dazu.') }
function formKarte(v: string, p: Person, satz: [string, string]): ErkKarte {
  const h = praeteritum(v, p)
  if (!unregelmaessig(v)) {
    const st = stammVon(v), e = h.slice(st.length)
    return wahlKarte('Die Endung', `Welche Endung passt zu «gestern» und «${WER[p]}${p === 5 ? ' (Mehrzahl)' : ''}»?`, { art: 'zusammen', teile: [st, e] }, [e, mehrzahl(p) ? 'en' : 't', mehrzahl(p) ? 't' : 'e', 'st'].map((x) => `-${x}`).sort(), `-${e}`, `Sprich laut: «Gestern ${st}… ${WER[p]}». Wie geht das Verb weiter?`, `Gestern ${h} ${WER[p]}.`)
  }
  return wahlKarte('Die Form für gestern', `Wie heisst «${v}» im Präteritum?`, { art: 'umdrehen', satz, vorn: praesens(v, p), hinten: h, wortart: 13, vonArt: 4 }, [praesens(v, p), mitTe(v, p), h].sort(), h, `Sprich laut: «Gestern … ${WER[p]}». Welche Form klingt richtig?`, `Aus «${praesens(v, p)}» wird «${h}».`)
}
function formTippen(s: Schwierigkeit): Roh[] {
  return zeilen(TIPPEN[s - 1]).map((t): Roh => {
    const [x, nr, satz] = t.split('|'), [vorn, v] = x.includes('+') ? x.split('+') : ['', x], p = Number(nr) as Person, h = praeteritum(v, p)
    const tipps = formTipps(v, p, () => 'Das ist heute. Schreibe, was gestern geschah.')
    if (vorn) for (const w of [h, v, praesens(v, p), partizip(v)]) tipps[wortSchluessel(vorn + w)] = 'Das Verb hat zwei Teile. Der zweite gehört an den Schluss.'
    const ganz = satz.replace('□', h).replace('□', vorn), [vor, nach] = satz.split(/ ?□ ?/)
    const muster = unregelmaessig(v) ? 'stehen: heute steht er, gestern stand er' : mitE(v) ? 'baden: heute badet er, gestern badete er' : 'malen: heute malt er, gestern malte er'
    return {
      art: `t${s}${unregelmaessig(v) ? 'u' : 'r'}`, frage: `Schreibe das Verb im Präteritum (gestern).${vorn ? ' Es hat zwei Teile.' : ''}`,
      spiel: { art: 'sFall', satz, grund: vorn ? [vorn + v, vorn + v] : [v], richtig: vorn ? [h, vorn] : [h], verb: vorn ? [tipps, {}] : [tipps], eigen: [eigen(v), ...(vorn ? ['Schreibe in die zweite Lücke den vorderen Teil des Verbs.'] : [])] },
      weg: `${ganz} Das Verb «${vorn}${v}» ist ${unregelmaessig(v) ? 'unregelmässig: Der Vokal ändert sich.' : `regelmässig: Der Vokal bleibt gleich, und «-${h.slice(stammVon(v).length)}» kommt dazu.`}`,
      hinweise: ['Sprich den Satz laut. Klingt er nach gestern?', 'Regelmässige Verben bekommen «-te». Bei unregelmässigen ändert sich der Vokal, oft ohne «-te».', `Ein ähnliches Verb als Muster: ${vorn ? 'aufstehen: Lea stand früh auf' : muster}.`],
      schritte: () => [artKarte(v, vorn), formKarte(v, p, [vor, vorn ? '…' : nach]), ...(vorn ? [vorderenTeilKarte(vorn, v, h, `${satz.split('□')[0]}${h} …`, ganz)] : [])],
    }
  })
}

/* ---------- 4. Geschichte erzählen ---------- */
/** <Infinitiv> steht im Präsens im Feld. «+»: Mehrzahl, «1»: ich */
const GESCHICHTE = [`
Der Fuchs <suchen> Futter.
Ein Riese <wohnen> im Wald.
Die Hexe <lachen> laut.
Der Ritter <kämpfen> gegen den Drachen.
Die Prinzessin <tanzen> die ganze Nacht.
Ein Pirat <verstecken> seinen Schatz.
Der Müller <arbeiten> am Bach.
Die Zwerge <hämmern+> im Berg.
Das Gespenst <spuken> im Schloss.
Der Bär <öffnen> das Honigglas.
Die Mäuse <tanzen+> auf dem Tisch.
Der Zauberer <zeigen> einen Trick.
Eine Eule <warten> im Baum.
Der Igel <rollen> den Hügel hinunter.
Die Räuber <flüstern+> im Dunkeln.
Der Detektiv <folgen> der Spur.
Ich <klopfen1> an das alte Tor.
Das Einhorn <baden> im Mondlicht.
Der Kapitän <steuern> das Schiff.
Die Köchin <würzen> den Eintopf.
Ein Kobold <kichern> hinter dem Fass.
Der Hirte <zählen> seine Schafe.
Die Ameisen <bauen+> einen Turm.
Der Astronaut <landen> auf dem Mars.`, `
Ein Hund <sehen> einen Hasen und <rennen> los.
Der König <rufen> den Diener und <fragen> nach dem Schwert.
Das Mädchen <finden> einen Schlüssel und <öffnen> die Truhe.
Der Wolf <kommen> näher und <heulen> laut.
Die Katze <springen> vom Dach und <landen> im Heu.
Der Seemann <hören> ein Rauschen und <greifen> zum Fernrohr.
Ich <gehen1> in die Höhle und <suchen1> nach Spuren.
Der Junge <nehmen> eine Fackel und <leuchten> in den Keller.
Die Kinder <laufen+> zum See und <baden+> lange.
Der Rabe <stehlen> einen Ring und <fliegen> davon.
Die Fee <geben> ihm einen Trank und <lächeln> freundlich.
Der Jäger <schleichen> durch das Gras und <warten> auf das Reh.
Die Grossmutter <sitzen> am Feuer und <erzählen> ein Märchen.
Der Räuber <öffnen> die Tür und <erschrecken> sehr.
Das Pony <fressen> den Hafer und <trinken> Wasser.
Die Forscherin <schreiben> einen Bericht und <zeichnen> eine Karte.
Der Prinz <reiten> zum Schloss und <klopfen> ans Tor.
Die Freunde <finden+> einen Weg und <jubeln+> laut.
Der Bauer <schliessen> den Stall und <gehen> ins Haus.
Das Boot <schaukeln> stark und <sinken> dann.
Die Diebin <werfen> das Seil und <klettern> auf die Mauer.
Der Wind <blasen> kräftig und <rütteln> am Zelt.
Ich <lesen1> den Brief und <verstehen1> kein Wort.
Der Drache <schlafen> tief und <schnarchen> laut.`, `
Der Hase <erschrecken>, <springen> auf und <verschwinden> im Gebüsch.
Der Dieb <kommen>, <nehmen> das Geld und <fliehen>.
Das Mädchen <frieren>, <ziehen> die Jacke an und <laufen> weiter.
Der Pilot <steigen> ein, <winken> allen und <fliegen> los.
Die Schlange <kriechen> näher, <zischen> und <beissen> zu.
Der Reiter <verlieren> den Hut, <halten> an und <heben> ihn auf.
Der Riese <stehen> auf, <reissen> einen Baum aus und <werfen> ihn weg.
Die Kinder <schreien+>, <rennen+> weg und <schliessen+> die Tür.
Der Koch <schneiden> das Brot, <giessen> Tee ein und <bringen> alles zum Tisch.
Der Wanderer <sitzen> am Weg, <essen> einen Apfel und <denken> nach.
Die Spionin <lesen> den Zettel, <zerreissen> ihn und <gehen> hinaus.
Der Schütze <greifen> zum Bogen, <schiessen> und <treffen> das Ziel.
Ich <finden1> die Karte, <graben1> ein Loch und <heben1> den Schatz.
Das Schiff <brechen> auseinander, <sinken> und <liegen> auf dem Grund.
Die Hexe <pfeifen>, <rufen> den Raben und <geben> ihm Brot.
Der Junge <fallen> hin, <bleiben> liegen und <weinen> leise.
Die Wölfe <kommen+> näher, <fressen+> alles und <verschwinden+>.
Der Gefangene <biegen> das Gitter, <kriechen> hinaus und <entkommen>.
Die Königin <schweigen>, <denken> lange nach und <sprechen> dann.
Der Hund <schwimmen> zum Ufer, <schütteln> sich und <fressen> den Knochen.
Die Brüder <streiten+>, <schlagen+> die Tür zu und <gehen+> weg.
Der Magier <heben> den Stab, <sprechen> ein Wort und <verschwinden>.
Das Feuer <brennen> hell, <knistern> und <werfen> lange Schatten.
Die Läuferin <beginnen> langsam, <gewinnen> an Tempo und <schlagen> alle.`]
interface Verbstelle { v: string; p: Person }
export function liesGeschichte(t: string): { satz: string; verben: Verbstelle[] } {
  const verben: Verbstelle[] = []
  return { satz: t.replace(/<([^>+1]+)([+1]?)>/g, (_, v: string, z: string) => { verben.push({ v, p: z === '+' ? 5 : z ? 0 : 2 }); return '□' }), verben }
}
function geschichte(s: Schwierigkeit): Roh[] {
  return zeilen(GESCHICHTE[s - 1]).map((t): Roh => {
    const { satz, verben } = liesGeschichte(t), heute = verben.map((x) => praesens(x.v, x.p)), gestern = verben.map((x) => praeteritum(x.v, x.p)), fuelle = (l: string[]) => l.reduce((a, w) => a.replace('□', w), satz)
    /* Die Erklärung nimmt das letzte unregelmässige Verb, alle anderen stehen dort schon im Präteritum */
    const k = verben.reduce((a, x, i) => (unregelmaessig(x.v) ? i : a), verben.length - 1), { v, p } = verben[k], gemischt = gestern.map((w, i) => (i === k ? heute[i] : w))
    const andere = verben.length > 1 ? gemischt : [heute[0], ...satz.replace(/[.□]/g, '').split(' ').slice(1).filter((w) => w.length > 3 || /^[A-Z]/.test(w)).slice(-2)], teile = fuelle(gestern.map((w, i) => (i === k ? '|' : w))).split(/ ?\| ?/)
    return {
      art: `g${s}`, frage: `Die Geschichte war gestern. ${s === 1 ? 'Schreibe das Verb' : 'Schreibe die Verben'} im Präteritum.`, weg: fuelle(gestern),
      spiel: { art: 'sFall', satz, grund: verben.map((x) => x.v), ohneGrund: true, vorgabe: heute, richtig: gestern, verb: verben.map((x) => formTipps(x.v, x.p, (f) => `«${f}» ist noch Präsens. Sage: Gestern … ${WER[x.p]}.`)), eigen: verben.map((x) => eigen(x.v)) },
      hinweise: ['Erzähle die Geschichte laut und beginne mit «Gestern».', 'Prüfe jedes Verb: Ist es regelmässig («-te») oder ändert sich der Vokal?', 'Ein Beispiel mit anderen Wörtern: Der Hahn erwacht und kräht. Gestern erwachte der Hahn und krähte.'],
      schritte: () => [
        wahlKarte('Noch im Präsens', verben.length > 1 ? 'Nur ein Verb steht noch im Präsens. Welches?' : 'Welches Wort ist das Verb im Präsens?', { art: 'wortprobe', still: true, finde: true, wort: heute[k], satz: [teile[0], teile[1]], form: heute[k], wortart: PRAESENS }, andere, heute[k], 'Suche ein Verb, das zu «heute» passt.', `«${heute[k]}» passt zu «heute». Das ist noch Präsens.`),
        formKarte(v, p, [teile[0], teile[1]]),
      ],
    }
  })
}
export { finden, formTippen, geschichte, sortieren }
