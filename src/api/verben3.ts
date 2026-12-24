/*
  Verben und Zeitformen, Level 3: Partizip und Perfekt (docs/VERBEN-STUFE-3.md).
  Jeder Satz ist von Hand geschrieben. Nicht dabei: Verben mit zwei Partizipien (gewinkt, gewunken), Verben, bei denen
  «haben» und «sein» möglich sind (schwimmen, ein Auto fahren) oder die in der Schweiz anders sind (sitzen, liegen, stehen).
  Trennbare Verben stehen mit «+» da: an+rufen.
*/
import type { ErkKarte } from './erklaerungKarte'
import { mitte, wahlKarte, zeilen } from './faelle2'
import { mische, zufallVon } from './grundStufe1'
import { wortSchluessel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import { praesens, stammVon, type Person } from './verben'
import { mitE, ohneGe, partizip, praeteritum, stapel, unregelmaessig } from './verben2'
import type { Roh } from './wortarten'

const PERFEKT = 14

/* ---------- Formen ---------- */
/** Vorderer Teil und Verb: an+rufen → ['an', 'rufen'] */
export const zerlege = (x: string): [string, string] => { const i = x.indexOf('+'); return i < 0 ? ['', x] : [x.slice(0, i), x.slice(i + 1)] }
export const name = (x: string) => x.replace('+', '')
export const partizipVon = (x: string) => { const [vorn, v] = zerlege(x); return `${vorn}${partizip(v)}` }
/** «ich rufe», «er ruft an»: im Hauptsatz steht der vordere Teil am Schluss */
const FORMEN = { haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'] } as const
export type Hilfsverb = keyof typeof FORMEN
const HILFSVERBEN = ['haben', 'sein'] as const
/** So würde ein Kind das Partizip regelmässig bilden: geschreibt */
const regelmaessig = (v: string) => `${ohneGe(v) ? '' : 'ge'}${stammVon(v)}${mitE(v)}t`

/** Was gehört zu diesem Verb? Gilt, wenn das Kind etwas anderes schreibt */
export function partizipEigen(x: string): string {
  const [vorn, v] = zerlege(x)
  if (vorn) return 'Das Verb ist trennbar. «ge» steht zwischen den zwei Teilen.'
  if (ohneGe(v)) return 'Dieses Verb bekommt kein «ge». Prüfe auch die Endung.'
  if (!unregelmaessig(v)) return 'Dieses Verb ist regelmässig. Das Partizip endet auf «-t».'
  return partizip(v).endsWith('en') ? 'Dieses Verb ist unregelmässig. Das Partizip endet auf «-en».' : 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.'
}
export function partizipTipps(x: string, hilfe: string): Record<string, string> {
  const [vorn, v] = zerlege(x), l: Record<string, string> = {}, da = (t: string, tipp: string) => { l[wortSchluessel(t)] ??= tipp }, soll = partizip(v), st = stammVon(v)
  const statt = `Nach «${hilfe}» steht hier das Partizip.`
  da(name(x), `Das ist der Infinitiv. ${statt}`)
  for (const p of [0, 1, 2, 4] as Person[]) for (const y of [praesens(v, p), `${vorn}${praesens(v, p)}`]) da(y, `Das ist Präsens. ${statt}`)
  for (const p of [0, 3] as Person[]) for (const y of [praeteritum(v, p), `${vorn}${praeteritum(v, p)}`]) da(y, `Das ist Präteritum. ${statt}`)
  if (vorn) {
    const mitte = 'Das Verb ist trennbar. «ge» steht zwischen den zwei Teilen.'
    for (const y of [`ge${vorn}${v}`, `ge${vorn}${soll}`, `ge${vorn}${soll.slice(2)}`, `ge${vorn}${st}t`, `ge${vorn}${praesens(v, 2)}`, `${vorn}${soll.slice(2)}`]) da(y, mitte)
    da(soll, 'Fast. Der vordere Teil des Verbs fehlt noch.')
  } else if (ohneGe(v)) {
    const kein = 'Dieses Verb bekommt kein «ge».'
    for (const y of [`ge${soll}`, `ge${v}`, `ge${st}t`, `ge${praesens(v, 2)}`, ...(/ieren$/.test(v) ? [] : [soll.replace(/^(be|er|ver|zer|ent)/, '$1ge')])]) da(y, kein)
  } else da(soll.slice(2), 'Vorne fehlt noch etwas. Sprich das Partizip laut.')
  if (unregelmaessig(v)) {
    const tipp = soll.endsWith('en') ? 'Dieses Verb ist unregelmässig. Das Partizip endet auf «-en».' : 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.', ge = ohneGe(v) ? '' : 'ge'
    for (const y of [regelmaessig(v), `${ge}${praesens(v, 2)}`]) da(`${vorn}${y}`, tipp)
    da(`${vorn}${ge}${v}`, 'Die Endung stimmt. Prüfe den Vokal in der Mitte.')
  } else for (const y of [`${soll.slice(0, -1)}en`, `${soll}et`, `${soll.slice(0, -1)}d`, `${soll.slice(0, -1)}et`]) da(`${vorn}${y}`, 'Der Anfang stimmt. Prüfe die Endung.')
  delete l[wortSchluessel(partizipVon(x))]
  return l
}
/** Drei Formen zur Auswahl: das Partizip und zwei typische Fehler */
export function dreiFormen(x: string): string[] {
  const [vorn, v] = zerlege(x), soll = partizipVon(x), rest = partizip(v).slice(2)
  const l = vorn ? [`ge${vorn}${rest}`, `${vorn}${praeteritum(v)}`] : ohneGe(v) ? [`ge${soll}`, praeteritum(v)] : unregelmaessig(v) ? [regelmaessig(v), praeteritum(v)] : [praesens(v, 2), praeteritum(v)]
  return [soll, ...l].sort()
}

/* ---------- 1. Mit oder ohne «ge»? ---------- */
const POOL: [string, string][] = [
  ['spielen kaufen lesen trinken suchen fragen bauen tanzen singen lernen kochen schreiben', 'begleiten verlieren bezahlen vergessen verstecken bekommen verletzen beginnen versuchen bestellen verdienen besprechen'],
  ['an+rufen zu+hören mit+nehmen ein+kaufen auf+machen putzen werfen helfen zeigen ziehen wohnen finden', 'verkaufen erzählen entdecken erklären entscheiden verlangen erfinden beobachten erlauben entfernen verbieten erreichen'],
  ['beten ernten erben bellen beissen auf+räumen vor+lesen weg+werfen aus+ruhen zu+machen ab+holen mit+bringen', 'telefonieren probieren reparieren fotografieren trainieren gratulieren diskutieren notieren verstehen erkennen entschuldigen besichtigen'],
]
const vorsilbe = (v: string) => /^(be|er|ver|zer|ent)/.exec(v)![0]
const GRUENDE = ['eine Vorsilbe', 'die Endung «-ieren»', 'es ist trennbar']
function geKarten(v: string): ErkKarte[] {
  const p = partizip(v), ieren = v.endsWith('ieren'), vs = ieren ? '' : vorsilbe(v)
  return [
    wahlKarte('Das Partizip', `Heute ${praesens(v, 2)} er … Und gestern?`, { art: 'umdrehen', satz: ['Gestern hat er …', '.'], vorn: '…', hinten: p, wortart: PERFEKT, vonArt: 4 }, dreiFormen(v), p, 'Sprich jede Form laut mit «Gestern hat er …». Was klingt richtig?', `Gestern hat er … ${p}. Du hörst kein «ge».`),
    wahlKarte('Warum ohne «ge»?', `Schau «${v}» genau an. Warum bekommt es kein «ge»?`, { art: 'wortteile', zeilen: [ieren ? [v.slice(0, -5), 'ieren'] : ['', vs, v.slice(vs.length)]] }, GRUENDE, GRUENDE[ieren ? 1 : 0], ieren ? 'Schau den Schluss des Verbs an.' : 'Schau den Anfang des Verbs an.', ieren ? 'Verben auf «-ieren» bekommen kein «ge».' : `«${vs}-» ist eine Vorsilbe. Darum kommt kein «ge» dazu.`),
  ]
}
export function mitOderOhneGe(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9940 + s), [mit, ohne] = POOL[s - 1].map((t) => t.split(' ')), n = s + 3, nimmMit = stapel(z, mit), nimmOhne = stapel(z, ohne)
  return Array.from({ length: 24 }, (_, i): Roh => {
    const u = Math.floor(n / 2) + (n % 2 && i % 2 ? 1 : 0), karten = mische(z, [...nimmOhne(u), ...nimmMit(n - u)]), ist = (x: string) => !x.includes('+') && ohneGe(x), K = (x: string) => name(x).toUpperCase()
    const liste = (o: boolean) => karten.filter((x) => ist(x) === o).map((x) => `${name(x)} (${partizipVon(x)})`).join(', ')
    return {
      art: `g${s}`, frage: 'Wie heisst das Partizip? Lege jede Karte in den richtigen Korb.', weg: `Mit «ge»: ${liste(false)}. Ohne «ge»: ${liste(true)}.`,
      spiel: { art: 'sKoerbe', koerbe: ['mit ge', 'ohne ge'], hilfe: ['malen, gemalt', 'bemalen, bemalt'], karten: karten.map(K), richtig: karten.map((x) => (ist(x) ? 1 : 0)), tipp: 'Sage: Er hat …',
        tipps: karten.map((x) => `Prüfe «${K(x)}». Sage: Er hat … ${x.includes('+') ? 'Achte auch auf die Mitte des Wortes.' : 'Hörst du ein «ge»?'}`) },
      hinweise: ['Sprich jedes Verb mit «Er hat …».', `Kein «ge» bekommen Verben mit der Vorsilbe «be-», «ver-», «er-» oder «ent-» und Verben auf «-ieren». Bei trennbaren Verben steht «ge» in der Mitte.${s === 3 ? ' Achtung: Nicht jedes «be» oder «er» am Anfang ist eine Vorsilbe.' : ''}`, 'Drei Beispiele mit anderen Verben: kleben, geklebt (mit). bekleben, beklebt (ohne). ankleben, angeklebt (mit).'],
      schritte: () => geKarten(karten.find(ist)!),
    }
  })
}

/* ---------- 2. Partizip eintippen ---------- */
const TIPPEN = [`
machen|Ich habe einen Fehler □.
kochen|Papa hat Spaghetti □.
suchen|Wir haben den Schlüssel □.
spielen|Die Kinder haben Fussball □.
lernen|Mia hat das Gedicht □.
kaufen|Oma hat frisches Brot □.
warten|Ich habe eine Stunde □.
tanzen|Am Fest haben alle □.
arbeiten|Mama hat heute lange □.
reisen|Im Sommer sind wir nach Italien □.
zeichnen|Ben hat einen Drachen □.
hören|Ich habe ein lautes Geräusch □.
fragen|Anna hat den Lehrer □.
putzen|Tim hat seine Schuhe □.
bauen|Wir haben eine Hütte □.
landen|Das Flugzeug ist pünktlich □.
lachen|Über den Witz haben alle □.
öffnen|Der Nachbar hat das Fenster □.
packen|Lea hat ihren Koffer □.
weinen|Das Baby hat die ganze Nacht □.
wandern|Am Sonntag sind wir auf einen Berg □.
pflücken|Nina hat Blumen □.
regnen|In der Nacht hat es stark □.
sammeln|Noah hat viele Steine □.`, `
schreiben|Sie hat einen Brief □.
lesen|Tom hat das ganze Buch □.
trinken|Der Hund hat das Wasser □.
essen|Ich habe zwei Äpfel □.
finden|Ben hat eine Münze □.
gehen|Opa ist früh ins Bett □.
kommen|Der Bus ist zu spät □.
fahren|Wir sind mit dem Zug □.
sehen|Ich habe einen Fuchs □.
helfen|Nina hat dem Nachbarn □.
nehmen|Er hat den letzten Keks □.
springen|Das Pferd ist über den Zaun □.
schlafen|Die Katze hat auf dem Sofa □.
werfen|Mia hat den Ball ins Tor □.
bleiben|Am Samstag sind wir zu Hause □.
rufen|Der Trainer hat laut □.
fliegen|Der Ballon ist über das Dorf □.
schneiden|Papa hat die Zwiebeln □.
treffen|Anna hat ihre Tante □.
fallen|Der Teller ist auf den Boden □.
geben|Tim hat mir einen Tipp □.
denken|Ich habe an dich □.
bringen|Der Kellner hat die Suppe □.
rennen|Das Kind ist zur Schule □.`, `
ein+laden|Er hat mich □.
auf+räumen|Lea hat ihr Zimmer □.
an+rufen|Ich habe meine Cousine □.
ein+kaufen|Papa hat auf dem Markt □.
mit+nehmen|Tim hat seinen Hund □.
an+kommen|Der Zug ist pünktlich □.
ein+schlafen|Das Baby ist endlich □.
vor+lesen|Die Lehrerin hat eine Geschichte □.
zu+hören|Wir haben gut □.
weg+werfen|Mama hat die alte Zeitung □.
ab+holen|Oma hat uns am Bahnhof □.
auf+wachen|In der Nacht bin ich □.
bemerken|Niemand hat den Fehler □.
verlieren|Ben hat seinen Handschuh □.
erzählen|Opa hat einen Witz □.
vergessen|Ich habe meinen Turnsack □.
verstehen|Die Klasse hat die Aufgabe □.
bezahlen|Der Mann hat die Rechnung □.
entdecken|Die Forscherin hat eine Höhle □.
reparieren|Der Mechaniker hat das Velo □.
telefonieren|Anna hat lange mit Mia □.
verstecken|Der Hund hat seinen Knochen □.
probieren|Nina hat die Suppe □.
beginnen|Der Film hat schon □.`]
const ANFANG = ['«ge» am Anfang', '«ge» in der Mitte', 'kein «ge»']
/** Das Hilfsverb im Satz: habe, ist, sind … */
const hilfeIn = (satz: string) => /\b(habe|hat|haben|bin|ist|sind)\b/.exec(satz)![0]
function partizipKarten(x: string, satz: string): ErkKarte[] {
  const [vorn, v] = zerlege(x), soll = partizipVon(x), art = vorn ? 1 : ohneGe(v) ? 2 : 0, e = /en$/.test(soll) ? 'en' : mitE(v) && !unregelmaessig(v) ? 'et' : 't', anfang = art === 1 ? `${vorn}ge…` : art === 0 ? 'ge…' : `${v.endsWith('ieren') ? v.slice(0, -5) : vorsilbe(v)}…`
  return [
    wahlKarte('Der Anfang', `Wie beginnt das Partizip von «${name(x)}»?`, { art: 'umdrehen', vorn: name(x), hinten: anfang, wortart: PERFEKT, vonArt: 4 }, ANFANG, ANFANG[art], 'Sprich den ganzen Satz laut. Wo hörst du «ge»?', art === 1 ? `«${name(x)}» ist trennbar: «ge» steht in der Mitte.` : art === 2 ? `«${name(x)}» bekommt kein «ge».` : 'Das Partizip beginnt mit «ge».'),
    wahlKarte('Die Endung', `Welche Endung hat das Partizip?`, { art: 'zusammen', teile: [soll.slice(0, -e.length), e] }, [...new Set([e, e === 'en' ? 't' : 'en', 'te'])].map((y) => `-${y}`).sort(), `-${e}`, `Sprich laut: «${satz.replace(' □.', '')} ${soll.slice(0, -e.length)}…». Wie geht das Wort weiter?`, satz.replace('□', soll)),
  ]
}
export function partizipTippen(s: Schwierigkeit): Roh[] {
  return zeilen(TIPPEN[s - 1]).map((t): Roh => {
    const [x, satz] = t.split('|'), [vorn, v] = zerlege(x), soll = partizipVon(x)
    const muster = s === 1 ? 'malen, gemalt' : s === 2 ? 'singen, gesungen' : vorn ? 'aufstehen, aufgestanden' : v.endsWith('ieren') ? 'studieren, studiert' : 'bemalen, bemalt'
    return {
      art: `t${s}${vorn ? 'v' : ohneGe(v) ? 'o' : unregelmaessig(v) ? 'u' : 'r'}`, frage: 'Schreibe das Partizip.', weg: `${satz.replace('□', soll)} ${vorn ? `«${name(x)}» ist trennbar: «ge» steht in der Mitte.` : ohneGe(v) ? `«${v}» bekommt kein «ge».` : unregelmaessig(v) ? `«${v}» ist unregelmässig.` : `«${v}» ist regelmässig: Das Partizip endet auf «-t».`}`,
      spiel: { art: 'sFall', satz, grund: [name(x)], richtig: [soll], verb: [partizipTipps(x, hilfeIn(satz))], eigen: [partizipEigen(x)] },
      hinweise: ['Sprich den ganzen Satz laut. Welches Wort fehlt am Schluss?', 'Regelmässige Verben enden auf «-t», unregelmässige meistens auf «-en». Vorne steht oft «ge».', `Ein ähnliches Verb als Muster: ${muster}.`],
      schritte: () => partizipKarten(x, satz),
    }
  })
}

/* ---------- 3. haben oder sein? ---------- */
/** o: anderer Ort, v: Veränderung, b: bleiben und sein, h: nichts davon */
export type Grund = 'o' | 'v' | 'b' | 'h'
/** Satz|Person|Infinitiv|Grund */
const HILFSVERB = [`
Er □ nach Hause gegangen.|2|gehen|o
Wir □ ans Meer gefahren.|3|fahren|o
Das Flugzeug □ nach Rom geflogen.|2|fliegen|o
Die Kinder □ auf den Baum geklettert.|5|klettern|o
Ich □ zum Bus gerannt.|0|rennen|o
Der Hase □ in den Wald gelaufen.|2|laufen|o
Lea □ in den See gesprungen.|2|springen|o
Meine Eltern □ auf den Berg gewandert.|5|wandern|o
Du □ zu spät gekommen.|1|kommen|o
Der Reiter □ ins Dorf geritten.|2|reiten|o
Das Glas □ vom Tisch gefallen.|2|fallen|o
Die Schlange □ in das Loch gekrochen.|2|kriechen|o
Wir □ Pizza gegessen.|3|essen|h
Tim □ ein Lied gesungen.|2|singen|h
Ich □ einen Brief geschrieben.|0|schreiben|h
Die Kinder □ im Garten gespielt.|5|spielen|h
Oma □ Tee getrunken.|2|trinken|h
Der Hund □ laut gebellt.|2|bellen|h
Du □ das Fenster geöffnet.|1|öffnen|h
Nina □ ihre Hausaufgaben gemacht.|2|machen|h
Meine Freunde □ lange gelacht.|5|lachen|h
Papa □ das Auto gewaschen.|2|waschen|h
Ich □ ein Buch gelesen.|0|lesen|h
Die Lehrerin □ eine Frage gestellt.|2|stellen|h`, `
Die Blume □ schnell gewachsen.|2|wachsen|v
Das Eis □ in der Sonne geschmolzen.|2|schmelzen|v
Ich □ früh aufgewacht.|0|aufwachen|v
Der Schnee □ über Nacht verschwunden.|2|verschwinden|v
Wir □ den ganzen Tag zu Hause geblieben.|3|bleiben|b
Lea □ gestern krank gewesen.|2|sein|b
Das Wasser □ zu Eis gefroren.|2|gefrieren|v
Die Kinder □ müde geworden.|5|werden|v
Opa □ im Sessel eingeschlafen.|2|einschlafen|v
Der Ballon □ laut geplatzt.|2|platzen|v
Du □ gross geworden.|1|werden|v
Meine Schwestern □ im Bett geblieben.|5|bleiben|b
Die Paare □ lange getanzt.|5|tanzen|h
Das Baby □ die ganze Nacht geschlafen.|2|schlafen|h
Ich □ auf den Bus gewartet.|0|warten|h
Der Wind □ stark geweht.|2|wehen|h
Tom □ im Sand gegraben.|2|graben|h
Du □ mir geholfen.|1|helfen|h
Die Sterne □ hell geleuchtet.|5|leuchten|h
Das Feuer □ hell gebrannt.|2|brennen|h
Mein Bruder □ laut geschnarcht.|2|schnarchen|h
Ich □ den ganzen Tag gearbeitet.|0|arbeiten|h
Die Gäste □ viel geredet.|5|reden|h
Anna □ ihren Schlüssel gesucht.|2|suchen|h`, `
Lea □ früh eingeschlafen. Sie □ gut geschlafen.|2|einschlafen|v|2|schlafen|h
Wir □ an den See gefahren. Dort □ wir gebadet.|3|fahren|o|3|baden|h
Tim □ den Schlüssel verloren. Er □ sofort zurückgelaufen.|2|verlieren|h|2|zurücklaufen|o
Ich □ zu schnell gerannt. Dann □ ich hingefallen.|0|rennen|o|0|hinfallen|o
Der Zug □ pünktlich abgefahren. Wir □ ihn verpasst.|2|abfahren|o|3|verpassen|h
Die Katze □ auf das Dach gesprungen. Dort □ sie einen Vogel gesehen.|2|springen|o|2|sehen|h
Oma □ einen Kuchen gebacken. Wir □ ihn sofort gegessen.|2|backen|h|3|essen|h
Das Telefon □ geklingelt. Ich □ davon aufgewacht.|2|klingeln|h|0|aufwachen|v
Die Kinder □ im Regen gespielt. Sie □ ganz nass geworden.|5|spielen|h|5|werden|v
Der Affe □ auf die Palme geklettert. Er □ eine Banane gepflückt.|2|klettern|o|2|pflücken|h
Mein Bruder □ krank gewesen. Er □ im Bett geblieben.|2|sein|b|2|bleiben|b
Ich □ die Tür geöffnet. Niemand □ hereingekommen.|0|öffnen|h|2|hereinkommen|o
Der Schnee □ geschmolzen. Der Fluss □ gestiegen.|2|schmelzen|v|2|steigen|v
Nina □ laut gerufen. Ihr Hund □ sofort gekommen.|2|rufen|h|2|kommen|o
Wir □ auf den Gipfel gewandert. Oben □ wir die Aussicht genossen.|3|wandern|o|3|geniessen|h
Papa □ Wasser gekocht. Die Nudeln □ weich geworden.|2|kochen|h|5|werden|v
Die Vögel □ weggeflogen. Sie □ die Katze gehört.|5|wegfliegen|o|5|hören|h
Das Glas □ heruntergefallen. Ich □ die Scherben aufgewischt.|2|herunterfallen|o|0|aufwischen|h
Ben □ fleissig geübt. Er □ viel besser geworden.|2|üben|h|2|werden|v
Die Gäste □ spät angekommen. Sie □ den Weg nicht gefunden.|5|ankommen|o|5|finden|h
Anna □ ein Geschenk gebastelt. Sie □ damit zu Opa gefahren.|2|basteln|h|2|fahren|o
Der Dieb □ aus dem Fenster gestiegen. Die Polizei □ ihn gesehen.|2|steigen|o|2|sehen|h
Ich □ zur Bäckerei gelaufen. Dort □ ich Brot gekauft.|0|laufen|o|0|kaufen|h
Die Suppe □ kalt geworden. Niemand □ sie probiert.|2|werden|v|2|probieren|h`]
interface Stelle { p: Person; /** Wer es tut, wie mitten im Satz: «er», «die Kinder» */ wer: string; verb: string; /** So heisst das Verb in den Tipps. Ist das Partizip gesucht, steht hier der Infinitiv */ part: string; grund: Grund; hilfe: Hilfsverb; form: string }
export const stelle = (wer: string, p: number, verb: string, part: string, grund: Grund): Stelle => { const hilfe = grund === 'h' ? 'haben' : 'sein'; return { wer: mitte(wer).replace('Niemand', 'niemand'), p: p as Person, verb, part, grund, hilfe, form: FORMEN[hilfe][p] } }
/** Wer tut es? «Dort □ wir gebadet» → wir */
const werIn = (satz: string) => { const [vor, nach] = satz.split(' □ '); return /^(Dort|Dann|Oben)$/.test(vor) ? nach.split(' ')[0] : vor }
export const pruefe = (x: Stelle) => (x.grund === 'b' ? `Prüfe «${x.part}»: «${x.verb}» ist eine Ausnahme. Sprich den Satz mit beiden Wörtern laut.` : `Prüfe «${x.part}»: Geht es bei «${x.wer}» um einen anderen Ort oder eine Veränderung?`)
const PERSON = 'Das Hilfsverb stimmt. Prüfe die Form: Wer tut es?'
export const warum = (x: Stelle) => ({ o: 'anderer Ort, darum «sein»', v: 'Veränderung, darum «sein»', b: 'steht immer mit «sein»', h: `bei «${x.wer}» kein anderer Ort und keine Veränderung, darum «haben»` }[x.grund])
function hilfsTipps(x: Stelle): Record<string, string> {
  const l: Record<string, string> = {}, andere = x.hilfe === 'haben' ? 'sein' : 'haben'
  for (const f of FORMEN[andere]) l[f] = pruefe(x)
  for (const f of FORMEN[x.hilfe]) l[f] = PERSON
  for (const f of ['war', 'waren', 'warst', 'hatte', 'hatten', 'hattest']) l[f] = 'Das ist Präteritum. Schreibe das Hilfsverb im Präsens.'
  l.sein = x.hilfe === 'sein' ? 'Das ist der Infinitiv. Welche Form passt hier?' : pruefe(x)
  delete l[x.form]
  return l
}
const HILFS_EIGEN = 'In diese Lücke kommt eine Form von «haben» oder «sein».'
const FRAGEN = ['anderer Ort', 'Veränderung', 'keines von beidem']
function hilfsKarten(x: Stelle, satz: [string, string]): ErkKarte[] {
  const k = x.grund === 'o' ? 0 : x.grund === 'v' ? 1 : 2
  return [
    wahlKarte('Was geschieht?', `«${x.part}»: Worum geht es bei «${x.wer}»?`, { art: 'umdrehen', vorn: x.verb, hinten: FRAGEN[k], wortart: PERFEKT, vonArt: 4 }, FRAGEN, FRAGEN[k], `Stell dir «${x.verb}» vor. Was ist nachher anders?`,
      { o: `Bei «${x.wer}» geht es um einen anderen Ort.`, v: `Bei «${x.wer}» geht es um eine Veränderung.`, b: `Keines von beidem. Aber «${x.verb}» ist eine Ausnahme.`, h: `Bei «${x.wer}» gibt es keinen anderen Ort und keine Veränderung.` }[x.grund]),
    hilfsWahl(x, satz),
  ]
}
const hilfsWahl = (x: Stelle, satz: [string, string]): ErkKarte => wahlKarte('haben oder sein?', `Womit bildet «${x.verb}» das Perfekt?`, { art: 'wortprobe', wort: x.hilfe, satz, form: x.form, raten: true, wortart: PERFEKT, schild: 'Perfekt' }, [...HILFSVERBEN], x.hilfe, x.grund === 'b' ? `«${x.verb}» ist eine Ausnahme. Sprich den Satz mit beiden Wörtern laut.` : 'Anderer Ort oder Veränderung: «sein». Sonst meistens «haben».', `«${x.verb}»: ${warum(x)}.`)
const HILFS_HINWEISE: Roh['hinweise'] = ['Sprich den Satz mit beiden Wörtern laut.', '«sein» steht bei einer Bewegung an einen anderen Ort, bei einer Veränderung und bei «bleiben» und «sein». Sonst steht meistens «haben».', 'Zwei Beispiele mit anderen Verben: Sie ist nach Bern gereist (anderer Ort). Sie hat ein Bild gemalt (kein anderer Ort).']
/** Das Partizip steht am Schluss des Satzes */
const letztes = (satz: string) => satz.replace('.', '').split(' ').at(-1)!
export function habenOderSein(s: Schwierigkeit): Roh[] {
  return zeilen(HILFSVERB[s - 1]).map((t): Roh => {
    const [satz, ...d] = t.split('|'), saetze = satz.split(/(?<=\.) /), l = saetze.map((y, i) => stelle(werIn(y), Number(d[3 * i]), d[3 * i + 1], letztes(y), d[3 * i + 2] as Grund))
    const voll = saetze.map((y, i) => y.replace('□', l[i].form)).join(' '), weg = `${voll} ${l.map((x) => `«${x.verb}»: ${warum(x)}.`).join(' ')}`
    /* Die Erklärung nimmt das erste Verb mit «sein» */
    const k = Math.max(0, l.findIndex((x) => x.hilfe === 'sein')), [vor, nach] = saetze[k].split(/ ?□ ?/), schritte = () => hilfsKarten(l[k], [vor, nach]), gleich = { weg, hinweise: HILFS_HINWEISE, schritte }
    if (s === 3) return { ...gleich, art: `h3${l.map((x) => x.hilfe[0]).join('')}`, frage: 'Schreibe in jede Lücke die passende Form von «haben» oder «sein».', spiel: { art: 'sFall', satz, grund: l.map((x) => x.verb), ohneGrund: true, richtig: l.map((x) => x.form), verb: l.map(hilfsTipps), eigen: l.map(() => HILFS_EIGEN) } }
    const [x] = l, andere = x.hilfe === 'haben' ? 'sein' : 'haben', q = x.p === 2 ? 3 : 2
    return { ...gleich, art: `h${s}${x.grund}`, frage: `«${satz}» Welches Wort passt in die Lücke?`, wahl: [
      { text: x.form, feedback: '' }, { text: FORMEN[andere][x.p], feedback: pruefe(x) }, { text: FORMEN[x.hilfe][q], feedback: PERSON }, { text: FORMEN[andere][q], feedback: pruefe(x) }] }
  })
}

/* ---------- 4. Satz ins Perfekt setzen ---------- */
/** Wer|Person|Infinitiv|Rest|Grund */
const PERFEKT_SATZ = [`
Tim|2|spielen|Ball|h
Ich|0|kochen|eine Suppe|h
Wir|3|bauen|ein Baumhaus|h
Nina|2|suchen|ihre Brille|h
Die Kinder|5|tanzen|im Regen|h
Opa|2|sammeln|Pilze|h
Du|1|kaufen|neue Schuhe|h
Mia|2|lernen|Spanisch|h
Der Hund|2|bellen|die ganze Nacht|h
Ich|0|warten|auf Post|h
Papa|2|putzen|das Bad|h
Wir|3|feiern|ein grosses Fest|h
Die Mädchen|5|üben|den Tanz|h
Der Clown|2|zeigen|einen Trick|h
Ben|2|zeichnen|ein Monster|h
Mama|2|arbeiten|im Spital|h
Du|1|stellen|viele Fragen|h
Die Hühner|5|legen|sechs Eier|h
Ich|0|öffnen|das Paket|h
Der Bauer|2|pflanzen|einen Apfelbaum|h
Unsere Nachbarn|5|reden|über das Wetter|h
Der Lehrer|2|loben|die Klasse|h
Wir|3|zählen|die Sterne|h
Anna|2|basteln|eine Laterne|h`, `
Wir|3|fahren|nach Bern|o
Ich|0|schreiben|eine Karte|h
Der Vogel|2|fliegen|aufs Dach|o
Tim|2|essen|einen Apfel|h
Lea|2|gehen|in den Keller|o
Die Kinder|5|finden|einen Igel|h
Du|1|sprechen|sehr leise|h
Der Bus|2|kommen|um acht Uhr|o
Oma|2|lesen|die Zeitung|h
Wir|3|bleiben|am Strand|b
Ich|0|nehmen|ein Stück Kuchen|h
Der Frosch|2|springen|ins Wasser|o
Noah|2|trinken|warme Milch|h
Meine Cousins|5|laufen|zum Kiosk|o
Das Mädchen|2|helfen|dem Opa|h
Der Apfel|2|fallen|vom Baum|o
Papa|2|schneiden|die Hecke|h
Du|1|rennen|zum Tor|o
Ich|0|sehen|einen Regenbogen|h
Die Schnecke|2|kriechen|unter den Stein|o
Nina|2|treffen|ihren Onkel|h
Das Pferd|2|fressen|eine Karotte|h
Die Blumen|5|wachsen|sehr schnell|v
Der Trainer|2|geben|ein Zeichen|h`, `
Der Zug|2|an+kommen|zu spät|o
Ich|0|auf+räumen|mein Zimmer|h
Mama|2|an+rufen|die Schule|h
Wir|3|ein+steigen|in den Bus|o
Das Kind|2|ein+schlafen|im Auto|v
Der Wirt|2|ab+schliessen|die Haustür|h
Tim|2|mit+bringen|ein Spiel|h
Die Gäste|5|weg+gehen|früh|o
Lea|2|aus+ziehen|ihre Stiefel|h
Du|1|aus+trinken|den Sirup|h
Der Lehrer|2|vor+lesen|einen Brief|h
Wir|3|ab+fahren|um sieben Uhr|o
Opa|2|auf+wachen|um fünf Uhr|v
Ich|0|ein+laden|meine Freunde|h
Der Gärtner|2|aus+graben|eine Kartoffel|h
Die Kinder|5|zu+hören|der Autorin|h
Ben|2|weg+werfen|die leere Dose|h
Das Bild|2|herunter+fallen|von der Wand|o
Nina|2|auf+schreiben|ihre Ideen|h
Der Hund|2|weg+laufen|im Park|o
Die Nachbarn|5|um+ziehen|nach Luzern|o
Papa|2|ein+kaufen|am Samstag|h
Ich|0|hin+fallen|auf der Treppe|o
Mia|2|zurück+geben|das Buch|h`]
export function insPerfekt(s: Schwierigkeit): Roh[] {
  return zeilen(PERFEKT_SATZ[s - 1]).map((t): Roh => {
    const [wer, nr, x, rest, grund] = t.split('|'), p = Number(nr) as Person, [vorn, v] = zerlege(x), heute = praesens(v, p), part = partizipVon(x), h = stelle(wer, p, name(x), name(x), grund as Grund)
    return {
      art: `p${s}${h.hilfe[0]}`, frage: 'Setze den Satz ins Perfekt.', weg: `${wer} ${h.form} ${rest} ${part}. «${name(x)}»: ${warum(h)}.`,
      spiel: { art: 'sFall', oben: `${wer} ${heute} ${rest}${vorn && ` ${vorn}`}.`, unter: heute, satz: `${wer} □ ${rest} □.`, grund: [name(x), name(x)], ohneGrund: true, richtig: [h.form, part], verb: [hilfsTipps(h), partizipTipps(x, h.form)], eigen: [HILFS_EIGEN, partizipEigen(x)] },
      hinweise: ['Das Perfekt hat zwei Teile. Erzähle laut, was gestern geschehen ist.', 'In die erste Lücke kommt eine Form von «haben» oder «sein», ans Ende das Partizip.', 'Ein Beispiel mit anderen Wörtern: Nina malt ein Bild. Nina hat ein Bild gemalt.'],
      schritte: () => [
        hilfsWahl(h, [wer, `${rest} …`]),
        wahlKarte('Das Partizip', `Welches Wort steht am Schluss?`, { art: 'umdrehen', satz: [`${wer} ${h.form} ${rest}`, '.'], vorn: '…', hinten: part, wortart: PERFEKT, vonArt: 4 }, dreiFormen(x), part, partizipEigen(x), `${wer} ${h.form} ${rest} ${part}.`),
      ],
    }
  })
}
