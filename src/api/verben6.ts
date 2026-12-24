/*
  Verben und Zeitformen, Level 6: alle fünf Zeitformen (docs/VERBEN-STUFE-6.md).
  Die Sätze sind als Verb|Wer|Person|Rest|Grund für «haben» oder «sein» notiert, das Programm setzt sie in jede Zeitform.
  Nicht dabei: Passiv, Vermutungen und Verben, bei denen «haben» und «sein» möglich sind.
  Trennbare Verben stehen mit «+» da: an+rufen.
*/
import type { ErkKarte } from './erklaerungKarte'
import { wahlKarte, zeilen } from './faelle2'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import { formTipps as praesensTipps, praesens, type Person } from './verben'
import { formTipps as praeteritumTipps, praeteritum, unregelmaessig } from './verben2'
import { name, partizipEigen, partizipTipps, partizipVon, pruefe, stelle, zerlege, type Grund, type Hilfsverb } from './verben3'
import { DAMALS, HEUTE, infinitivTipps, klein, WERDEN, werdenTipps } from './verben5'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

/* ---------- Zeitformen ---------- */
/** 0 Präsens, 1 Präteritum, 2 Perfekt, 3 Plusquamperfekt, 4 Futur */
export type Zeit = 0 | 1 | 2 | 3 | 4
export const ZEITEN = ['Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt', 'Futur'], ALLE: Zeit[] = [0, 1, 2, 3, 4], KUERZEL = 'PTKQF'
/** Die Farbnummern der Zeitformen beginnen hier */
const FARBE = 12
export const farbe = (z: Zeit) => FARBE + z
export interface Eintrag { x: string; wer: string; p: Person; rest: string; grund: Grund }
export function liesEintrag(t: string): Eintrag { const [x, wer, p, rest, grund = 'h'] = t.split('|'); return { x, wer, p: Number(p) as Person, rest, grund: grund as Grund } }
const hilfe = (e: Pick<Eintrag, 'grund'>): Hilfsverb => (e.grund === 'h' ? 'haben' : 'sein')
/** Die zwei Verbteile: «fährt … weg», «ist … weggefahren», «wird … wegfahren». Der zweite kann leer sein */
export function teileIn({ x, p, grund }: Omit<Eintrag, 'wer' | 'rest'>, z: Zeit): [string, string] {
  const [vorn, v] = zerlege(x)
  if (z < 2) return [z ? praeteritum(v, p) : praesens(v, p), vorn]
  return z === 4 ? [WERDEN[p], name(x)] : [(z === 2 ? HEUTE : DAMALS)[hilfe({ grund })][p], partizipVon(x)]
}
export const formIn = (e: Omit<Eintrag, 'wer' | 'rest'>, z: Zeit) => teileIn(e, z).filter(Boolean).join(' ')

/** Ein Satz mit seiner Zeitform. teile: Stellen der Verbteile */
interface Satz { woerter: string[]; teile: number[]; zeit: Zeit }
const verbVon = (s: Satz) => s.teile.map((i) => nurWort(s.woerter[i]))
export function satzIn(e: Eintrag, z: Zeit): Satz {
  const [a, b] = teileIn(e, z), vor = e.wer.split(' '), w = [...vor, a, ...(e.rest ? e.rest.split(' ') : []), ...(b ? [b] : [])]
  w[w.length - 1] += '.'
  return { woerter: w, teile: b ? [vor.length, w.length - 1] : [vor.length], zeit: z }
}
/** «Es {war} dunkel {geworden}.» */
function liesSatz(t: string, z: Zeit): Satz {
  const roh = t.split(' ')
  return { woerter: roh.map((w) => w.replace(/[{}]/g, '')), teile: roh.flatMap((w, i) => (w[0] === '{' ? [i] : [])), zeit: z }
}
export const text = (s: Satz) => s.woerter.join(' ')
/** Woran sieht man die Zeitform? */
function woran(s: Satz): string {
  const [a, b] = verbVon(s)
  return [`«${a}» passt zu «heute»: Präsens.`, `«${a}» passt zu «gestern»: Präteritum.`, `«${a}» steht im Präsens, dazu kommt das Partizip «${b}»: Perfekt.`, `«${a}» steht im Präteritum, dazu kommt das Partizip «${b}»: Plusquamperfekt.`, `Zu «${a}» gehört der Infinitiv «${b}»: Futur.`][s.zeit]
}
/** Tipp, wenn das Kind diese Zeitform gewählt hat. Er nennt die richtige nicht */
function zeitTipp(s: Satz, wahl: Zeit): string {
  const [a, b] = verbVon(s)
  if (s.zeit < 2) return wahl < 2 ? `Prüfe «${a}»: Passt es zu «${wahl ? 'gestern' : 'heute'}»?` : wahl === 4 ? 'Zum Futur gehört ein Infinitiv. Suche ihn im Satz.' : `Zum ${ZEITEN[wahl]} gehört ein Partizip. Suche es im Satz.`
  if (wahl < 2) return `«${b}» gehört auch zum Verb. Beim ${ZEITEN[wahl]} gibt es ${s.zeit === 4 ? 'keinen Infinitiv' : 'kein Partizip'}.`
  if (s.zeit === 4) return `Prüfe «${b}»: Ist das ein Partizip oder ein Infinitiv?`
  return wahl === 4 ? `Zum Futur gehört ein Infinitiv. Prüfe «${b}».` : `Prüfe «${a}»: Passt es zu «heute» oder zu «gestern»?`
}
const an = (s: Satz, f: number) => s.woerter.map((_, i) => (s.teile.includes(i) ? String(f) : ''))
const sucheKarte = (s: Satz, titel = 'Zuerst das Verb'): ErkKarte => {
  const teile = verbVon(s), spiel: SatzSpiel = { art: 'sSatz', woerter: s.woerter, richtig: an(s, 1), farben: [1], fallen: s.woerter.map((w) => `«${nurWort(w)}» gehört nicht zum Verb.`), fehlt: 'Das Verb hat noch einen Teil. Lies den Satz bis zum Schluss.' }
  return spielKarte(titel, 'Tippe alle Teile des Verbs an.', spiel, teile.length > 1 ? `Das Verb hat zwei Teile: «${teile.join(' … ')}».` : `Das Verb hat nur einen Teil: «${teile[0]}».`)
}
/** Die Verbteile bekommen ihre Farbe. vorher: Mias falsche Farbe, sonst noch offen */
const zeitKarte = (s: Satz, vorher = 4, titel = 'Die Zeitform'): ErkKarte => wahlKarte(titel, `Welche Zeitform ist «${verbVon(s).join(' … ')}» wirklich?`.replace(vorher === 4 ? ' wirklich' : '#', ''), { art: 'satz', spiel: { art: 'sSatz', woerter: s.woerter, richtig: an(s, farbe(s.zeit)), farben: [farbe(s.zeit)] }, vorher: an(s, vorher), nachher: an(s, farbe(s.zeit)) },
  ZEITEN, ZEITEN[s.zeit], s.teile.length < 2 ? 'Passt das Verb zu «heute» oder zu «gestern»?' : 'Schau den hinteren Verbteil an: Ist er ein Partizip, ein Infinitiv oder nur der vordere Teil eines trennbaren Verbs?', woran(s))
const BAU = ['Das Präsens passt zu «heute»', 'Das Präteritum passt zu «gestern»', 'Das Perfekt hat eine Form von «haben» oder «sein» im Präsens und das Partizip', 'Das Plusquamperfekt hat eine Form von «haben» oder «sein» im Präteritum und das Partizip', 'Das Futur hat eine Form von «werden» und den Infinitiv']

/* ---------- 1. Welche Zeitform? ---------- */
/** Zeitform, dann der Eintrag */
const WELCHE = [`
P|malen|Nina|2|einen Drachen
P|rennen|Die Kinder|5|zum Bus|o
P|hören|Opa|2|gern Radio
P|suchen|Wir|3|den Eingang
P|wohnen|Meine Tante|2|in Genf
T|lachen|Sie|2|laut
T|tanzen|Die Gäste|5|die ganze Nacht
T|gehen|Tom|2|allein nach Hause|o
T|finden|Ich|0|einen Franken
T|schreien|Das Baby|2|im Wagen
K|kaufen|Wir|3|frisches Brot
K|springen|Der Frosch|2|auf das Blatt|o
K|trinken|Ben|2|kalten Tee
K|bauen|Die Kinder|5|eine Burg
K|wandern|Ich|0|auf den Gipfel|o
Q|lernen|Mia|2|jeden Tag
Q|fliegen|Der Vogel|2|auf das Dach|o
Q|schreiben|Ich|0|eine Karte
Q|reisen|Wir|3|nach Wien|o
Q|kochen|Papa|2|eine Suppe
F|schneien|Es|2|in den Bergen
F|spielen|Du|1|im Tor
F|treffen|Wir|3|den Trainer
F|singen|Lea|2|im Chor`, `
P|auf+stehen|Anna|2|immer um sechs Uhr|v
P|an+rufen|Ich|0|meine Grossmutter
P|ab+fahren|Der Zug|2|auf Gleis drei|o
P|ein+kaufen|Meine Eltern|5|auf dem Markt
P|vor+lesen|Der Lehrer|2|eine Geschichte
T|aus+steigen|Die Fahrgäste|5|in Olten|o
T|ein+schlafen|Tim|2|vor dem Fernseher|v
T|mit+nehmen|Ich|0|einen warmen Pullover
T|auf+hören|Der Sturm|2|am frühen Morgen
T|weg+laufen|Unser Kater|2|in der Nacht|o
K|auf+stehen|Wir|3|am Sonntag früh|v
K|ein+laden|Nina|2|die ganze Nachbarschaft
K|auf+räumen|Ihr|4|euer Zimmer endlich
K|um+fallen|Der Baum|2|im starken Wind|v
K|zu+hören|Du|1|mir gestern gut
Q|an+kommen|Das Paket|2|schon am Vormittag|o
Q|aus+trinken|Ben|2|die ganze Flasche
Q|verlieren|Die Mannschaft|2|das erste Spiel
Q|zurück+kehren|Die Störche|5|aus dem Süden|o
Q|verstecken|Oma|2|die Geschenke im Keller
F|ein+ziehen|Die neuen Nachbarn|5|nächste Woche|o
F|mit+bringen|Ich|0|dir eine Muschel
F|an+fangen|Der Film|2|in wenigen Minuten
F|weg+fliegen|Die Schwalben|5|im Oktober|o`]
const VERWECHSELBAR = `
Q|Es {war} schon dunkel {geworden}.
P|Es {wird} langsam hell.
T|Nina {war} am Abend müde.
K|Wir {sind} am Strand {gewesen}.
K|Ich {habe} grossen Hunger {gehabt}.
T|Ich {hatte} grossen Durst.
Q|Tim {hatte} nie Angst {gehabt}.
F|Morgen {wird} es neblig {sein}.
F|Du {wirst} viel Spass {haben}.
P|Lea {hat} ein neues Velo.
P|Die Kinder {sind} im Garten.
T|Der Schnee {wurde} nass.
T|Meine Hände {wurden} rot.
K|Der Teig {ist} hart {geworden}.
F|Der Kuchen {wird} gut {werden}.
Q|Wir {waren} noch nie in Paris {gewesen}.
P|Ben {wird} nächstes Jahr zwölf.
K|Oma {ist} beim Arzt {gewesen}.
Q|Ich {hatte} hohes Fieber {gehabt}.
P|Ihr {habt} heute Glück.
T|Die Kerzen {waren} aus Wachs.
F|Wir {werden} am Abend Zeit {haben}.
P|Morgen {werde} ich dreizehn.
K|Das Wetter {ist} besser {geworden}.`
export function welcheZeitform(s: Schwierigkeit): Roh[] {
  return zeilen(s === 3 ? VERWECHSELBAR : WELCHE[s - 1]).map((t): Roh => {
    const zeit = KUERZEL.indexOf(t[0]) as Zeit, x = s === 3 ? liesSatz(t.slice(2), zeit) : satzIn(liesEintrag(t.slice(2)), zeit)
    return {
      art: `a${s}${zeit}`, frage: `«${text(x)}» In welcher Zeitform steht der Satz?`, weg: woran(x),
      wahl: [zeit, ...ALLE.filter((z) => z !== zeit)].map((z, i) => ({ text: ZEITEN[z], feedback: i ? zeitTipp(x, z) : '' })),
      hinweise: ['Suche zuerst alle Teile des Verbs. Ist ein Partizip oder ein Infinitiv dabei?', 'Ohne Partizip und Infinitiv ist es Präsens oder Präteritum. Mit Partizip ist es Perfekt oder Plusquamperfekt. «werden» mit Infinitiv ist Futur.', 'Fünf Beispiele mit einem anderen Verb, vom Präsens bis zum Futur: er zeichnet, er zeichnete, er hat gezeichnet, er hatte gezeichnet, er wird zeichnen.'],
      schritte: () => [sucheKarte(x), zeitKarte(x)],
    }
  })
}

/* ---------- 2. Fehlerjagd ---------- */
const KURZ = `
rennen|Er|2||o
lachen|Wir|3|
singen|Ich|0|
staunen|Die Leute|5|
niesen|Oma|2|
tanzen|Tim|2|
bellen|Die Hunde|5|
klatschen|Die Gäste|5|
träumen|Nina|2|
wachsen|Das Gras|2||v
kochen|Papa|2|
schlafen|Das Kind|2|
frieren|Wir|3|
gähnen|Der Lehrer|2|
pfeifen|Der Wirt|2|
arbeiten|Mama|2|
lesen|Anna|2|
warten|Ich|0|
kommen|Der Bus|2||o
fallen|Die Blätter|5||o
rufen|Mia|2|
verschwinden|Der Dieb|2||v
gewinnen|Wir|3|
schreiben|Tom|2|
weinen|Das Baby|2|
blühen|Die Rosen|5|
regnen|Es|2|
stolpern|Ben|2||o`
/** Ähnliche Formen, pro Zeitform eine Liste */
const AEHNLICH = [`
Lea {hat} Hunger.
Opa {wird} alt.
Wir {sind} müde.
Es {wird} Abend.
Ich {habe} Zeit.
Die Tage {werden} länger.
Das Wasser {ist} kalt.
Der Tee {wird} kühl.`, `
Lea {hatte} Durst.
Es {wurde} still.
Der Weg {war} steil.
Die Suppe {wurde} kalt.
Wir {hatten} Glück.
Die Strassen {waren} leer.
Ich {hatte} Angst.
Tim {war} krank.`, `
Er {ist} {gestürzt}.
Wir {haben} {gewonnen}.
Nina {hat} {gewartet}.
Der Zug {ist} {abgefahren}.
Die Kinder {haben} {geschlafen}.
Mama {hat} {angerufen}.
Der Schnee {ist} {geschmolzen}.
Ihr {habt} {gelacht}.`, `
Sie {waren} {gegangen}.
Tom {hatte} {geträumt}.
Ich {war} {gestolpert}.
Wir {hatten} {gegessen}.
Die Maus {war} {entwischt}.
Oma {hatte} {gestrickt}.
Die Gäste {waren} {angekommen}.
Papa {hatte} {aufgeräumt}.`, `
Es {wird} {regnen}.
Du {wirst} {staunen}.
Wir {werden} {umziehen}.
Ich {werde} {warten}.
Mia {wird} {helfen}.
Die Blumen {werden} {blühen}.
Ben {wird} {gewinnen}.
Das Eis {wird} {schmelzen}.`]
/** So verwechselt Mia die Zeitform: «wird» allein mit dem Futur, «hatte» allein mit dem Plusquamperfekt */
const verwechselt = (s: Satz): Zeit => (/^w[ieu]rd/.test(verbVon(s)[0]) && s.zeit < 2 ? 4 : ([2, 3, 3, 2, 0] as Zeit[])[s.zeit])
const JAGD_HINWEISE: Roh['hinweise'] = ['Suche in jedem Satz alle Teile des Verbs. Passt der Name der Zeitform dazu?', 'Prüfe «haben», «sein» und «werden» genau. Allein sind sie Präsens oder Präteritum. Mit einem Partizip oder einem Infinitiv ist es eine andere Zeitform.', 'Zwei Beispiele mit anderen Wörtern: Er hatte Husten (Präteritum). Er hatte gehustet (Plusquamperfekt).']
export function zeitJagd(s: Schwierigkeit): Roh[] {
  const z = zufallVon(6200 + s), kurz = zeilen(KURZ).map(liesEintrag)
  const stapel = AEHNLICH.map((l, zeit) => { let da: Satz[] = []; return () => (da.length ? da : (da = mische(z, zeilen(l).map((t) => liesSatz(t, zeit as Zeit))))).pop()! })
  return Array.from({ length: 24 }, (_, i): Roh => {
    const soll = (i % 5) as Zeit
    if (s < 3) {
      /* Leicht: vier kurze Sätze in vier Zeitformen. Mittel: aus jeder Zeitform einer mit ähnlicher Form */
      const zeiten = s === 1 ? [soll, ...mische(z, ALLE.filter((t) => t !== soll)).slice(0, 3)] : [soll, ...ALLE.filter((t) => t !== soll)], verben = mische(z, kurz)
      const l = zeiten.map((t, k) => (s === 1 ? satzIn(verben[k], t) : stapel[t]())), falsch = l[0], mia = s === 1 ? ([1, 0, 4, 4, 2] as Zeit[])[soll] : verwechselt(falsch)
      return {
        art: `b${s}${soll}`, frage: 'Mia hat zu jedem Satz die Zeitform geschrieben. Welche ist falsch?', weg: `${text(falsch)} ${woran(falsch)}`,
        wahl: l.map((x, k) => ({ text: `${text(x).slice(0, -1)}: ${ZEITEN[k ? x.zeit : mia]}`, feedback: k ? `Diese Zeitform stimmt. ${woran(x)}` : '' })),
        hinweise: JAGD_HINWEISE, schritte: () => [sucheKarte(falsch, 'Der falsche Satz'), zeitKarte(falsch, farbe(mia))],
      }
    }
    const l = mische(z, ALLE).map((t) => stapel[t]()), zweit = ((soll + 1 + Math.floor(i / 5) % 4) % 5) as Zeit, falsch = l.filter((x) => x.zeit === soll || x.zeit === zweit)
    const woerter = l.flatMap((x) => x.woerter), von = l.flatMap((x) => x.woerter.map(() => x)), ab = l.map((_, k) => l.slice(0, k).reduce((n, x) => n + x.woerter.length, 0))
    const nur = l.flatMap((x, k) => x.teile.map((j) => ab[k] + j)), richtig = woerter.map((_, k) => (nur.includes(k) ? String(farbe(von[k].zeit)) : ''))
    return {
      art: `b3${soll}`, frage: 'Mia hat zwei Verben in der falschen Farbe angemalt. Finde beide und male sie richtig an.', weg: falsch.map((x) => `${text(x)} ${woran(x)}`).join(' '),
      spiel: { art: 'sSatz', woerter, richtig, farben: ALLE.map(farbe), nur, umbruch: ab.slice(1), mia: richtig.map((r, k) => (r && falsch.includes(von[k]) ? String(farbe(verwechselt(von[k]))) : r)), belege: woerter.map((_, k) => woran(von[k])), satzNr: woerter.map((_, k) => l.indexOf(von[k])) },
      hinweise: JAGD_HINWEISE, schritte: () => [sucheKarte(falsch[0], 'Der erste Fehler'), zeitKarte(falsch[0], farbe(verwechselt(falsch[0]))), zeitKarte(falsch[1], farbe(verwechselt(falsch[1])), 'Der zweite Fehler')],
    }
  })
}

/* ---------- Tipps und Karten zu einer neuen Form ---------- */
const HILFSFORMEN = [...HEUTE.haben, ...HEUTE.sein, ...DAMALS.haben, ...DAMALS.sein]
const TRENNT = 'Das Verb ist trennbar. Der vordere Teil steht am Schluss.'
const stelleVon = (e: Eintrag) => stelle(klein(e.wer), e.p, name(e.x), name(e.x), e.grund)
/** Tipps zur Personalform: das Verb selbst oder das Hilfsverb */
export function ersteTipps(e: Eintrag, z: Zeit): Record<string, string> {
  const { x, p } = e, [vorn, v] = zerlege(x), form = teileIn(e, z)[0], l: Record<string, string> = {}, da = (t: string, tipp: string) => { l[wortSchluessel(t)] ??= tipp }, WER = 'Die Zeit stimmt. Prüfe die Form: Wer tut es?'
  if (z === 4) Object.assign(l, werdenTipps(p))
  else if (z > 1) {
    const h = hilfe(e), jetzt = z === 2 ? HEUTE : DAMALS, sonst = z === 2 ? DAMALS : HEUTE
    for (const y of ['haben', 'sein'] as const) for (const f of sonst[y]) da(f, `Mit «${f}» ist es ${ZEITEN[5 - z]}. Gesucht ist das ${ZEITEN[z]}.`)
    for (const f of jetzt[h === 'haben' ? 'sein' : 'haben']) da(f, pruefe(stelleVon(e)))
    for (const f of jetzt[h]) da(f, 'Das Hilfsverb stimmt. Prüfe die Form: Wer tut es?')
    da('sein', '«sein» ist der Infinitiv. Welche Form passt hier?')
  } else {
    if (vorn) for (const f of [`${vorn}${form}`, `${form} ${vorn}`, `${vorn} ${form}`]) da(f, TRENNT)
    if (z) Object.assign(l, praeteritumTipps(v, p, (f) => `«${f}» ist Präsens. Gesucht ist das Präteritum.`), l)
    else {
      for (const q of [0, 3] as Person[]) da(praeteritum(v, q), 'Das ist Präteritum. Gesucht ist das Präsens.')
      da(partizipVon(x), 'Das ist das Partizip. Gesucht ist das Präsens.')
      for (const q of [0, 1, 2, 4, 3] as Person[]) da(praesens(v, q), WER)
      for (const [k, t] of Object.entries(praesensTipps(v, p))) l[k] ??= t
    }
    da(partizipVon(x), `Das ist das Partizip. Gesucht ist das ${ZEITEN[z]}.`); da(name(x), 'Das ist der Infinitiv. Wer tut es?')
    for (const f of [...HILFSFORMEN, ...WERDEN]) da(f, `Beim ${ZEITEN[z]} braucht es hier kein Hilfsverb.`)
  }
  delete l[wortSchluessel(form)]
  return l
}
const ersteEigen = (x: string, z: Zeit, p: Person) => [
  'Sprich das Verb laut und beginne mit «heute».', unregelmaessig(zerlege(x)[1]) ? 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.' : 'Dieses Verb ist regelmässig. Der Vokal bleibt gleich.',
  'In diese Lücke kommt eine Form von «haben» oder «sein» im Präsens.', 'In diese Lücke kommt eine Form von «haben» oder «sein» im Präteritum.', `Hier fehlt das Hilfsverb vom Futur. Denke an «${p === 0 ? 'du wirst' : 'ich werde'}».`][z]
/** Tipps zum zweiten Teil: Partizip, Infinitiv oder der vordere Teil eines trennbaren Verbs */
function zweiteTipps(x: string, z: Zeit): Record<string, string> {
  if (z === 4) return Object.fromEntries(Object.entries(infinitivTipps(x)).map(([k, t]) => [k, t.replace('Im Satz oben hat das Verb zwei Teile. Ein Teil fehlt noch.', 'Fast. Der vordere Teil des Verbs fehlt noch.').replace(/^Fast\. (?=Der vordere)/, k === wortSchluessel(zerlege(x)[1]) ? 'Fast. ' : '')]))
  if (z > 1) return Object.fromEntries(Object.entries(partizipTipps(x, '')).map(([k, t]) => [k, t.replace(/Nach «.*?» steht hier/, 'Hier steht')]))
  return Object.fromEntries([name(x), zerlege(x)[1], partizipVon(x)].map((t) => [wortSchluessel(t), 'Das ist zu viel. Hierher gehört nur der vordere Teil des Verbs.']))
}
const zweiteEigen = (x: string, z: Zeit) => (z === 4 ? `Hier gehört der Infinitiv hin. Mache die Probe: Er muss …${x.includes('+') ? ' Denke an beide Teile.' : ''}` : z > 1 ? partizipEigen(x) : 'Das Verb ist trennbar. Welcher Teil steht am Schluss?')
/** «Er muss … bleiben» */
function infinitivKarte(e: Eintrag, frage: string): ErkKarte {
  const [vorn, v] = zerlege(e.x), inf = name(e.x)
  return wahlKarte('Der Infinitiv', `${frage} Wie heisst der Infinitiv?`, { art: 'umdrehen', satz: ['Er muss …', '.'], vorn: '…', hinten: inf, wortart: 10, vonArt: 4 }, [...new Set([inf, partizipVon(e.x), `${vorn}${praeteritum(v)}`, `${vorn}${praesens(v, 2)}`])].slice(0, 3).sort(), inf, 'Sprich jede Form laut mit «Er muss …». Was klingt richtig?', `Er muss … ${inf}. Das ist der Infinitiv.`)
}
/** Die Karte mit der alten Form dreht sich um und zeigt die neue */
function neueForm(e: Eintrag, von: Zeit, z: Zeit, lob: string, titel = 'Die neue Form'): ErkKarte {
  const soll = formIn(e, z), part = partizipVon(e.x), hilfen = z === 2 ? HEUTE : DAMALS
  const wahl = z === 4 ? [soll, `${WERDEN[e.p]} ${part}`, formIn(e, 2), formIn(e, 3)] : z > 1 ? [`${hilfen.haben[e.p]} ${part}`, `${hilfen.sein[e.p]} ${part}`, formIn(e, z === 2 ? 3 : 2)] : [soll, formIn(e, z ? 0 : 1), formIn(e, z ? 3 : 2)]
  const tipp = `${BAU[z]}.${z === 2 || z === 3 ? (e.grund === 'b' ? ` «${name(e.x)}» ist eine Ausnahme: Sprich beide laut.` : ' «sein» steht bei einem anderen Ort oder einer Veränderung.') : ''}`
  return wahlKarte(titel, `Wie heisst das ${ZEITEN[z]}?`, { art: 'umdrehen', satz: [e.wer, '.'], vorn: formIn(e, von), hinten: soll, wortart: farbe(z) as 12 | 13 | 14 | 15 | 16, vonArt: 4 }, [...new Set(wahl)].slice(0, 3).sort(), soll, tipp, lob)
}

/* ---------- 3. Zeitform wechseln ---------- */
/** Gesuchte Zeitform und Zeitform im Satz, dann der Eintrag */
const WECHSEL = [`
TP|lesen|Ich|0|einen Comic
TP|spielen|Wir|3|Verstecken
TP|fahren|Der Bus|2|zum See|o
TP|helfen|Lea|2|ihrem Bruder
TP|kaufen|Die Eltern|5|neue Stühle
TP|schreiben|Nina|2|einen Wunschzettel
TP|werfen|Ben|2|den Stein ins Wasser
TP|fragen|Ich|0|den Verkäufer
KP|lernen|Tom|2|ein Gedicht
KP|kommen|Meine Freunde|5|um vier Uhr|o
KP|essen|Wir|3|Nudeln
KP|bleiben|Ich|0|im Bett|b
KP|singen|Oma|2|ein altes Lied
KP|klettern|Die Affen|5|auf die Palme|o
KP|finden|Mia|2|einen Schlüssel
KP|putzen|Papa|2|die Fenster
FP|sehen|Wir|3|einen Regenbogen
FP|tragen|Anna|2|den Rucksack
FP|schlafen|Die Katze|2|auf dem Sofa
FP|bauen|Ich|0|ein Baumhaus
FP|nehmen|Opa|2|den Lift
FP|tanzen|Die Kinder|5|im Kreis
FP|warten|Tim|2|an der Ecke
FP|geben|Das Schaf|2|Wolle`, `
KT|bleiben|Er|2|zu Hause|b
KT|trinken|Nina|2|heissen Kakao
KT|laufen|Die Pferde|5|über die Wiese|o
KT|rufen|Ich|0|um Hilfe
TK|nehmen|Ben|2|das grösste Stück
TK|gehen|Wir|3|in den Zirkus|o
TK|arbeiten|Mein Vater|2|am Samstag
TK|verlieren|Ich|0|eine Socke
QT|schreiben|Lea|2|ein Tagebuch
QT|fallen|Der Apfel|2|ins Gras|o
QT|sammeln|Die Mädchen|5|Kastanien
QT|wachsen|Der Kürbis|2|sehr schnell|v
TQ|sprechen|Der Direktor|2|ganz leise
TQ|springen|Das Pferd|2|über den Zaun|o
TQ|schneiden|Papa|2|die Hecke
TQ|fangen|Wir|3|drei Fische
QK|verstecken|Der Pirat|2|das Gold
QK|fahren|Ich|0|mit dem Schiff|o
QK|vergessen|Tom|2|den Termin
QK|steigen|Die Touristen|5|auf den Turm|o
KQ|treffen|Anna|2|einen Clown
KQ|fliegen|Wir|3|über das Meer|o
KQ|waschen|Oma|2|den Salat
KQ|erzählen|Die Zwillinge|5|einen Witz`, `
FK|weg+fahren|Sie|2|am Morgen|o
FT|an+rufen|Der Arzt|2|am Nachmittag
FQ|auf+wachen|Die Igel|5|im März|v
FP|ein+kaufen|Ich|0|für das Fest
FK|zurück+kommen|Mein Bruder|2|aus Berlin|o
TK|auf+stehen|Der König|2|sehr spät|v
TF|aus+steigen|Wir|3|am Bahnhof|o
TP|ein+laden|Mia|2|ihre Cousins
TQ|ab+holen|Opa|2|mich von der Schule
TF|an+ziehen|Die Kinder|5|warme Socken
KP|mit+nehmen|Tom|2|seine Gitarre
KT|an+kommen|Die Wanderer|5|im Tal|o
KF|auf+räumen|Ich|0|den Estrich
KQ|ein+schlafen|Das Fohlen|2|im Stroh|v
KP|zu+hören|Die Klasse|2|dem Förster
QK|aus+blasen|Nina|2|alle Kerzen
QT|weg+laufen|Das Schwein|2|vom Hof|o
QP|vor+lesen|Die Lehrerin|2|ein Märchen
QF|ein+steigen|Ich|0|als Erster|o
QK|zu+machen|Papa|2|das Gartentor
PT|ab+fahren|Das Schiff|2|pünktlich|o
PK|an+fangen|Die Schule|2|um acht Uhr
PF|weg+fliegen|Die Gänse|5|im Herbst|o
PQ|auf+machen|Der Bäcker|2|den Laden`]
export function zeitWechseln(s: Schwierigkeit): Roh[] {
  return zeilen(WECHSEL[s - 1]).map((t): Roh => {
    const z = KUERZEL.indexOf(t[0]) as Zeit, von = KUERZEL.indexOf(t[1]) as Zeit, e = liesEintrag(t.slice(3)), oben = text(satzIn(e, von)), ganz = text(satzIn(e, z)), [a, b] = teileIn(e, z), beide = b !== '', inf = name(e.x)
    const muster: Eintrag = { x: s === 3 ? 'aus+malen' : 'malen', wer: 'Sie', p: 2, rest: 'ein Bild', grund: 'h' }
    return {
      art: `c${s}${z}`, frage: `Setze den Satz ins ${ZEITEN[z]}.`, weg: `${ganz} ${woran(satzIn(e, z))}`,
      spiel: { art: 'sFall', oben, unter: teileIn(e, von)[0], satz: `${e.wer} □ ${e.rest}${beide ? ' □' : ''}.`, grund: beide ? [inf, inf] : [inf], ohneGrund: true, richtig: beide ? [a, b] : [a], verb: [ersteTipps(e, z), ...(beide ? [zweiteTipps(e.x, z)] : [])], eigen: [ersteEigen(e.x, z, e.p), ...(beide ? [zweiteEigen(e.x, z)] : [])] },
      hinweise: ['Wie heisst der Infinitiv? Mache die Probe: Er muss …', `${BAU[z]}.${s === 3 && z < 2 ? ' Trennbare Verben teilen sich hier.' : ''}`, `Ein Beispiel mit einem anderen Verb: ${text(satzIn(muster, von))} ${text(satzIn(muster, z))}`],
      schritte: () => [infinitivKarte(e, oben), neueForm(e, von, z, ganz)],
    }
  })
}

/* ---------- 4. Verbtabelle ergänzen ---------- */
/** Gesuchte Zeitformen < Zeitformen, die schon dastehen: Verb Person Grund */
const TABELLEN = [`
T<PK:gehen er o;spielen ich h;finden wir h;trinken sie h;lachen ich h;sehen er h;laufen wir o;schreiben ich h
K<PT:fragen ich h;fallen er o;singen wir h;kaufen sie h;helfen ich h;kommen er o;nehmen wir h;hören ich h
P<TK:fahren er o;lesen er h;essen ich h;schlafen er h;tragen er h;sprechen er h;geben er h;werfen er h`, `
TK<P:nehmen ich h;bleiben er b;rufen wir h;fliegen sie o;bringen ich h;schneiden er h;springen wir o;vergessen ich h
PK<T:sehen er h;helfen er h;laufen er o;denken ich h;geben er h;treffen er h;fangen er h;wachsen er v
PT<K:halten er h;fressen er h;messen er h;waschen er h;fallen er o;ziehen ich h;gewinnen ich h;schlafen er h`, `
TQF<P:fahren wir o;beginnen ich h;kennen ich h;kriechen er o;schreiben sie h;springen ich o;verlieren wir h;schweigen er h;finden ich h;kommen wir o;trinken er h;verschwinden sie v
PQF<T:laufen er o;nehmen er h;sprechen er h;fallen er o;tragen er h;lesen er h;helfen er h;wachsen er v;stehlen er h;graben er h;vergessen er h;steigen ich o`]
const PERSON: Record<string, Person> = { ich: 0, er: 2, wir: 3, sie: 5 }
/** Tipps zu einer ganzen Zeile, bei zwei Teilen zusammen in einem Feld */
function ganzeTipps(e: Eintrag, z: Zeit): Record<string, string> {
  const soll = formIn(e, z), [a, b] = teileIn(e, z), l: Record<string, string> = {}, da = (t: string, tipp: string) => { l[wortSchluessel(t)] ??= tipp }
  da(`${e.wer} ${soll}`, `Das Verb stimmt. Schreibe es ohne «${e.wer}».`)
  if (b) {
    da(`${b} ${a}`, 'Beide Wörter stimmen. Prüfe die Reihenfolge.')
    for (const y of ALLE) if (y !== z) da(formIn(e, y), `Das ist ${ZEITEN[y]}. Gesucht ist das ${ZEITEN[z]}.`)
    for (const t of [b, a, name(e.x), partizipVon(e.x)]) da(t, 'Diese Zeitform hat zwei Teile. Ein Teil fehlt noch.')
    for (const [k, t] of Object.entries(ersteTipps(e, z))) da(`${k} ${b}`, t)
    for (const [k, t] of Object.entries(zweiteTipps(e.x, z))) da(`${a} ${k}`, t)
  } else {
    for (const y of [2, 3, 4] as Zeit[]) da(formIn(e, y), `Das ist ${ZEITEN[y]}. Gesucht ist das ${ZEITEN[z]}.`)
    for (const [k, t] of Object.entries(ersteTipps(e, z))) da(k, t)
  }
  delete l[wortSchluessel(soll)]
  return l
}
export function verbTabelle(s: Schwierigkeit): Roh[] {
  return zeilen(TABELLEN[s - 1]).flatMap((zeile) => { const [kopf, l] = zeile.split(':'); return l.split(';').map((t): Roh => {
    const [x, wer, grund] = t.split(' '), e: Eintrag = { x, wer, p: PERSON[wer], rest: '', grund: grund as Grund }, [fehlt, da] = kopf.split('<').map((k) => [...k].map((c) => KUERZEL.indexOf(c) as Zeit)), reihen = [...fehlt, ...da].sort(), tabelle = fehlt.map((z) => reihen.indexOf(z))
    const ganz = reihen.map((z) => `${wer} ${formIn(e, z)}`).join(', ')
    return {
      art: `d${s}${kopf}`, frage: 'Ergänze die Tabelle.', weg: `${ganz}.`,
      spiel: { art: 'sFall', satz: reihen.map((z) => `${wer} ${fehlt.includes(z) ? '□' : formIn(e, z)}`).join(', '), grund: fehlt.map(() => x), ohneGrund: true, tabelle, richtig: fehlt.map((z) => formIn(e, z)), verb: fehlt.map((z) => ganzeTipps(e, z)), eigen: fehlt.map((z) => `${BAU[z]}.${z === 1 ? (unregelmaessig(x) ? ' Hier ändert sich der Vokal.' : ' Hier bleibt der Vokal gleich.') : z ? '' : ' Sprich die Form laut.'}`),
        zeilen: reihen.map((z) => ({ name: ZEITEN[z], probe: ['heute', 'gestern', 'ein Hilfsverb und Partizip', 'ein Hilfsverb und Partizip', 'ein Hilfsverb und Infinitiv'][z], farbe: farbe(z) })) },
      hinweise: [`Lies ${da.length > 1 ? 'die Zeilen, die schon ausgefüllt sind' : 'die Zeile, die schon ausgefüllt ist'}. Welches Verb ist es, und wer tut es?`, 'Präsens und Präteritum: nur das Verb. Perfekt: «habe» oder «bin» und Partizip. Plusquamperfekt: «hatte» oder «war» und Partizip. Futur: «werde» und Infinitiv.', 'Ein ganzes Beispiel mit einem anderen Verb: ich male, ich malte, ich habe gemalt, ich hatte gemalt, ich werde malen.'],
      schritte: () => [infinitivKarte(e, `${wer} ${formIn(e, da[0])}:`), ...fehlt.map((z) => neueForm(e, da[0], z, `${wer} ${formIn(e, z)}`, ZEITEN[z]))],
    }
  }) })
}
