/*
  Verben und Zeitformen, Level 5: Futur und Plusquamperfekt (docs/VERBEN-STUFE-5.md).
  Jeder Satz ist von Hand geschrieben. Nicht dabei: Passiv (Das Brot wird gebacken), Vermutungen (Er wird wohl krank sein)
  und Verben, bei denen «hatte» und «war» möglich sind (sitzen, stehen, liegen).
  Trennbare Verben stehen mit «+» da: an+rufen.
*/
import type { ErkKarte } from './erklaerungKarte'
import { wahlKarte, zeilen } from './faelle2'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import { praesens, type Person } from './verben'
import { partizip, praeteritum } from './verben2'
import { dreiFormen, name, partizipEigen, partizipTipps, partizipVon, pruefe, stelle, warum, zerlege, type Grund, type Hilfsverb } from './verben3'
import { liesZeitsatz, type Zeitsatz } from './verben4'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const PRAESENS = 12, PLUSQUAM = 15, FUTUR = 16
const PERSONEN = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'] as const
export const WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden']

/* ---------- 1. Ist das Futur? ---------- */
/** [werden allein: Präsens], <werden im Futur>, {Infinitiv}. Der Infinitiv steht immer nach «werden» */
const NUR_PRAESENS = `
Lea [wird] Ärztin.
Es [wird] dunkel.
Ich [werde] langsam müde.
Das Wasser [wird] heiss.
Mein Bruder [wird] bald zwölf.
Du [wirst] ganz rot.
Die Tage [werden] kürzer.
Der Himmel [wird] grau.
Tim [wird] wütend.
Die Äpfel [werden] reif.
Oma [wird] morgen siebzig.
Wir [werden] immer besser.
Das Brot [wird] hart.
Nina [wird] schnell nervös.
Die Milch [wird] sauer.
Im Herbst [werden] die Blätter gelb.
Die Kinder [werden] ungeduldig.
Du [wirst] ein guter Koch.
Der Lärm [wird] lauter.
Ich [werde] nächste Woche elf.
Die Strasse [wird] glatt.
Ben [wird] Bäcker.
Das Wetter [wird] schlecht.
Im Winter [wird] der See zu Eis.
Die Schuhe [werden] mir zu klein.
Die Raupe [wird] ein Schmetterling.
Der Hund [wird] alt.
Meine Hände [werden] kalt.
Heute [wird] ein schöner Tag.
Der Fluss [wird] breiter.
Anna [wird] im Sommer Tante.
Wir [werden] nass.
Die Suppe [wird] dick.
Opa [wird] wieder gesund.
Das Kleid [wird] zu eng.
Du [wirst] mutiger.`
const NUR_FUTUR = `
Ich <werde> dich {anrufen}.
Wir <werden> das Spiel {gewinnen}.
Tim <wird> dir {helfen}.
Es <wird> bald {regnen}.
Du <wirst> den Weg {finden}.
Die Kinder <werden> im Zelt {schlafen}.
Oma <wird> uns {abholen}.
Ich <werde> einen Brief {schreiben}.
Der Zug <wird> pünktlich {abfahren}.
Lea <wird> ein Lied {singen}.
Wir <werden> in die Berge {reisen}.
Der Hund <wird> laut {bellen}.
Du <wirst> viel {lachen}.
Papa <wird> Pizza {backen}.
Meine Eltern <werden> das Haus {verkaufen}.
Nina <wird> ihre Tante {treffen}.
Der Lehrer <wird> die Hefte {verteilen}.
Ich <werde> früh {aufstehen}.
Ben <wird> den Ball {holen}.
Die Vögel <werden> nach Süden {fliegen}.
Das Eis <wird> in der Sonne {schmelzen}.
Wir <werden> ein Zelt {kaufen}.
Du <wirst> die Prüfung {schaffen}.
Anna <wird> eine Rede {halten}.
Der Ballon <wird> gleich {platzen}.
Ich <werde> das Velo {putzen}.
Die Gäste <werden> um acht {kommen}.
Opa <wird> den Rasen {mähen}.
Das Schiff <wird> im Hafen {bleiben}.
Mia <wird> am Rennen {teilnehmen}.
Wir <werden> die Sterne {beobachten}.
Der Bus <wird> hier {anhalten}.
Die Katze <wird> die Maus {fangen}.
Ich <werde> dir alles {erzählen}.
Du <wirst> dich {freuen}.
Tom <wird> die Tür {reparieren}.`
const ZWEI_TEILE = [`
Morgen [wird] es kalt, darum <werde> ich eine Mütze {anziehen}.
Ich <werde> dir {helfen}, sonst [wirst] du nie fertig.
Es [wird] dunkel, und bald <werden> die Sterne {leuchten}.
Lea [wird] Ärztin und <wird> vielen Menschen {helfen}.
Nächste Woche [wird] Opa achtzig, und wir <werden> ein Fest {feiern}.
Tim <wird> zu Hause {bleiben}, denn er [wird] krank.
Morgen [wird] es heiss, und im Juli [wird] es noch heisser.
Nina <wird> {kochen}, und ich <werde> den Tisch {decken}.
Wenn es neblig [wird], <werden> wir {umkehren}.
Das Brot [wird] hart, darum <werde> ich es heute {essen}.
Du <wirst> {staunen}, denn die Raupe [wird] ein Schmetterling.
Bald [werden] die Tage länger, und der Schnee <wird> {schmelzen}.
Ben <wird> viel {üben}, dann [wird] er besser.
Morgen [wird] Mia zehn, und Oma <wird> eine Torte {backen}.
Der Himmel [wird] schwarz, gleich <wird> es {donnern}.
Wir <werden> {gewinnen}, denn wir [werden] immer schneller.
Im Herbst [werden] die Blätter bunt, und im Winter [werden] die Wiesen weiss.
Ich <werde> dich {abholen}, und dann <werden> wir Eis {essen}.
Der Kaffee [wird] stark, darum <wird> Mama ihn nicht {trinken}.
Papa <wird> die Heizung {reparieren}, dann [wird] es warm.
Wenn der Regen stärker [wird], <werden> wir drinnen {spielen}.
Am Abend [wird] es kühl, und Anna <wird> ein Feuer {machen}.
Der Bach [wird] breiter und <wird> die Wiese {überschwemmen}.
Tom <wird> uns alles {erklären}, sonst [werden] wir nervös.`, `
Lea [wird] langsam müde, sie <wird> bald {einschlafen}.
Morgen [wird] es windig, und wir <werden> einen Drachen {basteln}.
Ich <werde> die Jacke {mitnehmen}, denn am Abend [wird] es kalt.
Der Hund [wird] unruhig, er <wird> gleich {bellen}.
Opa <wird> im Garten {arbeiten}, bis es dunkel [wird].
Nina [wird] Pilotin und <wird> um die Welt {fliegen}.
Die Pfützen [werden] zu Eis, du <wirst> {ausrutschen}.
Wir <werden> lange {wandern}, darum [werden] unsere Beine schwer.
Nächsten Monat [wird] Tim dreizehn, und er <wird> alle Freunde {einladen}.
Das Meer [wird] wild, und das Schiff <wird> {schaukeln}.
Du <wirst> die Brille {brauchen}, denn die Schrift [wird] kleiner.
Wenn die Birnen reif [werden], <wird> Oma Kuchen {backen}.
Mein Bruder <wird> laut {schreien}, wenn er wütend [wird].
Die Musik [wird] lauter, und alle <werden> {tanzen}.
Ich [werde] nervös, denn gleich <wird> der Arzt {kommen}.
Der Schnee [wird] nass, wir <werden> keinen Schneemann {bauen}.
Anna <wird> Tee {kochen}, weil Papa krank [wird].
Im Sommer [werden] die Nächte kurz, und wir <werden> draussen {schlafen}.
Die Katze [wird] alt, sie <wird> keine Mäuse mehr {fangen}.
Ben [wird] Koch und <wird> ein Restaurant {eröffnen}.
Es [wird] still, der Film <wird> gleich {beginnen}.
Die Farbe <wird> {trocknen}, dann [wird] sie heller.
Morgen [wird] ein langer Tag, darum <werde> ich früh {aufstehen}.
Mia <wird> das Zimmer {putzen}, bis alles sauber [wird].`]
const DAZU = 'Gehört ein Infinitiv dazu?', KEINER = 'keiner'
/** Der Infinitiv zum «werden» an der Stelle h: der nächste danach */
const infinitivZu = (rolle: Zeitsatz['rolle'], h: number) => rolle.indexOf('p', h)
/** Das Kind sucht zuerst den Infinitiv, dann wählt es die Zeitform. Gibt es im Satz kein Futur, geht es um das erste «werden» */
function futurKarten({ woerter, rolle }: Zeitsatz): ErkKarte[] {
  const mit = rolle.includes('h'), h = rolle.indexOf(mit ? 'h' : 'g'), beide = mit ? [h, infinitivZu(rolle, h)] : [h], w = (i: number) => nurWort(woerter[i]), an = (l: number[], f: number) => woerter.map((_, i) => (l.includes(i) ? String(f) : ''))
  /* Falsche Antworten: die längsten anderen Wörter, ohne das erste (es ist gross geschrieben) */
  const andere = woerter.flatMap((_, i) => (i && rolle[i] === '' ? [w(i)] : [])).sort((a, b) => b.length - a.length)
  const spiel = (f: number): SatzSpiel => ({ art: 'sSatz', woerter, richtig: an(beide, f), farben: [f] }), farbe = mit ? FUTUR : PRAESENS
  return [
    wahlKarte('Den Infinitiv suchen', `Welcher Infinitiv gehört zu «${w(h)}»?`, { art: 'satz', spiel: spiel(4), vorher: an([h], 4), nachher: an(beide, 4) }, [...(mit ? [w(beide[1]), andere[0]] : andere.slice(0, 2)).sort(), KEINER], mit ? w(beide[1]) : KEINER, 'Ein Infinitiv passt in «Er muss …», zum Beispiel «malen».', mit ? `«${w(h)}» und «${w(beide[1])}» gehören zusammen.` : `Zu «${w(h)}» gehört kein Infinitiv. Es steht allein.`),
    wahlKarte('Die Zeitform', `Welche Zeitform ist «${beide.map(w).join(' … ')}»?`, { art: 'satz', spiel: spiel(farbe), vorher: an(beide, 4), nachher: an(beide, farbe) }, ['Präsens', 'Futur'], mit ? 'Futur' : 'Präsens', 'Steht das Wort allein, oder gehört ein Infinitiv dazu?', mit ? 'Mit einem Infinitiv ist es das Futur. Allein wäre es Präsens.' : 'Ohne Infinitiv ist es Präsens.'),
  ]
}
const FUTUR_HINWEISE: Roh['hinweise'] = ['Lies jeden Satz bis zum Schluss. Welche Verben findest du?', 'Steht «werden» allein, ist es Präsens. Gehört ein Infinitiv dazu, ist es Futur. Das Wort «morgen» reicht nicht als Zeichen.', 'Zwei Beispiele mit anderen Wörtern: Der Tee wird kalt (Präsens). Der Tee wird dir schmecken (Futur).']
export function istFutur(s: Schwierigkeit): Roh[] {
  const farbe = (r: string) => (r === 'g' ? String(PRAESENS) : r === '' ? '' : String(FUTUR)), frage = 'Gehört jedes umrandete Wort zum Präsens (er malt) oder zum Futur (er wird malen)? Male es an.'
  const wegVon = (x: Zeitsatz) => x.rolle.flatMap((r, i) => (r === 'g' ? [`«${nurWort(x.woerter[i])}» steht allein: Präsens.`] : r === 'h' ? [`«${nurWort(x.woerter[i])} … ${nurWort(x.woerter[infinitivZu(x.rolle, i)])}»: Futur.`] : [])).join(' ')
  if (s === 3) return zeilen(ZWEI_TEILE[1]).map((t): Roh => {
    const x = liesZeitsatz(t), { woerter, rolle } = x
    return {
      art: 'w3', frage: 'Suche alle Verben. Male Präsens (er malt) und Futur (er wird malen) an.', weg: wegVon(x),
      spiel: { art: 'sSatz', woerter, richtig: rolle.map(farbe), farben: [PRAESENS, FUTUR], fallen: woerter.map((w, i) => (rolle[i] === 'p' ? `Prüfe «${nurWort(w)}». Steht dieses Wort allein, oder gehört es zu «werden»?` : rolle[i] ? `Prüfe «${nurWort(w)}». ${DAZU}` : `«${nurWort(w)}» ist hier kein Verb.`)), fehlt: 'Da fehlt noch etwas. Das Futur hat zwei Teile.' },
      hinweise: FUTUR_HINWEISE, schritte: () => futurKarten(x),
    }
  })
  if (s === 2) return zeilen(ZWEI_TEILE[0]).map((t): Roh => {
    const x = liesZeitsatz(t), nur = x.rolle.flatMap((r, i) => (r === 'g' || r === 'h' ? [i] : []))
    return {
      art: `w2${nur.map((i) => x.rolle[i]).join('')}`, frage, weg: wegVon(x),
      spiel: { art: 'sSatz', woerter: x.woerter, richtig: x.rolle.map((r) => (r === 'p' ? '' : farbe(r))), farben: [PRAESENS, FUTUR], nur, fragen: x.woerter.map((w, i) => (nur.includes(i) ? `Prüfe das ${nur[0] === i ? 'erste' : 'zweite'} umrandete Wort «${nurWort(w)}». ${DAZU}` : '')) },
      hinweise: FUTUR_HINWEISE, schritte: () => futurKarten(x),
    }
  })
  const z = zufallVon(9991), G = mische(z, zeilen(NUR_PRAESENS)), H = mische(z, zeilen(NUR_FUTUR)), MUSTER = ['HGH', 'GHG', 'GGH', 'HHG', 'GHH', 'HGG']
  return Array.from({ length: 24 }, (_, i): Roh => {
    const l = MUSTER[i % 6].split('').map((x) => liesZeitsatz((x === 'G' ? G : H).pop()!)), woerter = l.flatMap((x) => x.woerter), rolle = l.flatMap((x) => x.rolle)
    const ab = l.map((_, k) => l.slice(0, k).reduce((n, x) => n + x.woerter.length, 0)), nur = rolle.flatMap((r, k) => (r === 'g' || r === 'h' ? [k] : []))
    return {
      art: `w1${i % 6}`, frage, weg: l.map(wegVon).join(' '),
      spiel: { art: 'sSatz', woerter, richtig: rolle.map((r) => (r === 'p' ? '' : farbe(r))), farben: [PRAESENS, FUTUR], nur, umbruch: ab.slice(1), fragen: woerter.map((w, k) => (nur.includes(k) ? `Prüfe «${nurWort(w)}» im ${['ersten', 'zweiten', 'dritten'][nur.indexOf(k)]} Satz. ${DAZU}` : '')) },
      hinweise: FUTUR_HINWEISE, schritte: () => futurKarten(l.find((x) => x.rolle.includes('h'))!),
    }
  })
}

/* ---------- 2. Futur bilden ---------- */
/** Infinitiv|Wer|Person|Rest */
const BILDEN = [`
kommen|Wir|3|
warten|Ich|0|
lachen|Tim|2|
bellen|Die Hunde|5|
singen|Du|1|
tanzen|Lea|2|
klatschen|Die Gäste|5|
weinen|Das Baby|2|
klettern|Ich|0|
klingeln|Der Wecker|2|
staunen|Ihr|4|
üben|Wir|3|
zwitschern|Der Vogel|2|
turnen|Du|1|
blühen|Die Blumen|5|
schnarchen|Opa|2|
baden|Ihr|4|
rauchen|Der Ofen|2|
zeichnen|Ich|0|
läuten|Die Glocken|5|
leuchten|Das Licht|2|
rechnen|Nina|2|
feiern|Wir|3|
brummen|Der Motor|2|`, `
helfen|Er|2|dir gern
lesen|Lea|2|einen Krimi
schlafen|Der Bär|2|den ganzen Winter
sehen|Du|1|den Eiffelturm
tragen|Papa|2|die Kiste
essen|Tim|2|drei Brötchen
geben|Die Kuh|2|viel Milch
nehmen|Du|1|den Bus
sprechen|Der Zauberer|2|einen Spruch
treffen|Anna|2|ihre Cousine
werfen|Ich|0|den Würfel
laufen|Das Reh|2|in den Wald
fangen|Die Katze|2|den Schmetterling
waschen|Mama|2|die Vorhänge
fallen|Das Laub|2|auf die Erde
wachsen|Der Kaktus|2|sehr langsam
schwimmen|Ihr|4|im See
fressen|Der Hase|2|den Salat
vergessen|Du|1|den Streit
messen|Die Köchin|2|das Mehl
brechen|Das Eis|2|unter dem Gewicht
graben|Der Maulwurf|2|einen Tunnel
fahren|Mein Onkel|2|nach Wien
halten|Der Torwart|2|den Ball`, `
ab+fahren|Der Zug|2|gleich
an+rufen|Ich|0|den Arzt
auf+stehen|Wir|3|um sechs Uhr
ein+schlafen|Das Kind|2|sofort
mit+nehmen|Du|1|den Schirm
vor+lesen|Opa|2|ein Märchen
auf+räumen|Ihr|4|den Keller
aus+steigen|Die Leute|5|in Zürich
zu+hören|Ich|0|dir genau
weg+werfen|Tom|2|die Schachtel
an+fangen|Das Konzert|2|um acht Uhr
ein+kaufen|Wir|3|auf dem Markt
aus+blasen|Nina|2|die Kerzen
zurück+geben|Du|1|mir den Stift
ein+laden|Mia|2|die ganze Klasse
auf+wachen|Der Bär|2|im Frühling
mit+bringen|Ihr|4|gute Laune
an+kommen|Das Paket|2|am Montag
aus+graben|Der Hund|2|den Knochen
weg+fliegen|Die Störche|5|im Herbst
an+ziehen|Lea|2|ihre Stiefel
ab+schliessen|Der Nachbar|2|das Tor
um+ziehen|Meine Tante|2|nach Chur
auf+essen|Ben|2|den Rest`]
/** Wer, mitten im Satz: «Der Zug» wird zu «der Zug», Namen bleiben gross */
export const klein = (wer: string) => (/^(der|die|das|ich|du|er|wir|ihr|mein|meine)\b/i.test(wer) ? `${wer[0].toLowerCase()}${wer.slice(1)}` : wer)
export function werdenTipps(p: Person): Record<string, string> {
  const l: Record<string, string> = {}
  WERDEN.forEach((f, q) => { l[f] ??= q === 3 ? '«werden» ist der Infinitiv. Wer tut es hier?' : `«${f}» passt zu «${PERSONEN[q]}». Wer tut es hier?` })
  for (const f of ['wurde', 'wurden', 'wurdest']) l[f] = `«${f}» erzählt von gestern. Das Futur erzählt, was noch kommt.`
  delete l[WERDEN[p]]
  return l
}
const PROBE = 'Hier gehört der Infinitiv hin. Mache die Probe: Er muss …'
export function infinitivTipps(x: string): Record<string, string> {
  const [vorn, v] = zerlege(x), l: Record<string, string> = {}, da = (t: string, tipp: string) => { l[wortSchluessel(t)] ??= tipp }, teil = 'Im Satz oben hat das Verb zwei Teile. Ein Teil fehlt noch.'
  if (vorn) for (const t of [v, vorn, ...([0, 1, 2, 4] as Person[]).map((p) => praesens(v, p))]) da(t, teil)
  if (vorn) { da(`${vorn} ${v}`, 'Beide Teile stimmen. Schreibe sie als ein Wort.'); da(`${v}${vorn}`, 'Beide Teile stimmen. Prüfe die Reihenfolge.') }
  for (const t of [`zu ${v}`, `${vorn}zu${v}`]) da(t, 'Im Futur steht der Infinitiv ohne «zu».')
  for (const p of [0, 1, 2, 4] as Person[]) da(`${vorn}${praesens(v, p)}`, PROBE)
  for (const p of [0, 3] as Person[]) da(`${vorn}${praeteritum(v, p)}`, PROBE)
  da(`${vorn}${partizip(v)}`, `Das ist das Partizip. ${PROBE}`)
  delete l[wortSchluessel(name(x))]
  return l
}
function werdenKarte(wer: string, p: Person, rest: string): ErkKarte {
  const wahl = [...new Set([WERDEN[p], ...(p === 2 ? ['werden', 'wirst'] : p === 3 || p === 5 ? ['wird', 'werdet'] : ['wird', 'werden'])])].sort()
  return wahlKarte('Die Form von «werden»', `Welche Form passt zu «${klein(wer)}»?`, { art: 'umdrehen', satz: [wer, `${rest ? `${rest} ` : ''}…`], vorn: 'werden', hinten: WERDEN[p], wortart: FUTUR, vonArt: 4 }, wahl, WERDEN[p], `Sprich jede Form laut mit «${klein(wer)}». Was klingt richtig?`, `${wer} ${WERDEN[p]} …: Das passt zusammen.`)
}
export function futurBilden(s: Schwierigkeit): Roh[] {
  return zeilen(BILDEN[s - 1]).map((t): Roh => {
    const [x, wer, nr, rest] = t.split('|'), p = Number(nr) as Person, [vorn, v] = zerlege(x), inf = name(x), heute = praesens(v, p), er = `${vorn}${praesens(v, 2)}`, mitte = rest && ` ${rest}`, ganz = `${wer} ${WERDEN[p]}${mitte} ${inf}.`
    return {
      art: `f${s}${p}`, frage: 'Setze den Satz ins Futur (er wird malen).', weg: `${ganz} Das Futur besteht aus «${WERDEN[p]}» und dem Infinitiv «${inf}».`,
      spiel: { art: 'sFall', oben: `${wer} ${heute}${mitte}${vorn && ` ${vorn}`}.`, unter: heute, satz: `${wer} □${mitte} □.`, grund: [inf, inf], ohneGrund: true, richtig: [WERDEN[p], inf], verb: [werdenTipps(p), infinitivTipps(x)], eigen: [`Hier fehlt das Hilfsverb vom Futur. Denke an «${p === 0 ? 'du wirst' : 'ich werde'}».`, vorn ? `${PROBE} Denke an beide Teile.` : PROBE] },
      hinweise: ['Wer macht etwas? Suche die Form des Hilfsverbs, die dazu passt.', 'Das Futur hat zwei Teile: eine Form von «werden» und den Infinitiv. Der Infinitiv steht am Schluss.', 'Ein Beispiel mit einem anderen Verb: Sie malt ein Bild. Sie wird ein Bild malen.'],
      schritte: () => [
        werdenKarte(wer, p, rest),
        wahlKarte('Der Infinitiv', `${wer} ${heute}${mitte}${vorn && ` ${vorn}`}. Wie heisst der Infinitiv?`, { art: 'umdrehen', satz: [`${wer} ${WERDEN[p]}${mitte}`, '.'], vorn: '…', hinten: inf, wortart: FUTUR, vonArt: 4 }, [...new Set([inf, er, partizipVon(x)])].sort(), inf, 'Sprich jede Form laut mit «Er muss …». Was klingt richtig?', ganz),
      ],
    }
  })
}

/* ---------- 3. Was geschah zuerst? ---------- */
/** Satz mit {Partizip} und <hatte/war>|zuerst|danach|Verb im Präteritum */
const ZUERST = [`
Nachdem Tim {gegessen} <hatte>, ging er spielen.|Tim ass.|Tim ging spielen.|ging
Nachdem der Regen {aufgehört} <hatte>, schien die Sonne.|Der Regen hörte auf.|Die Sonne schien.|schien
Nachdem Lea die Zähne {geputzt} <hatte>, las sie ein Buch.|Lea putzte die Zähne.|Lea las ein Buch.|las
Nachdem der Zug {angekommen} <war>, stiegen wir ein.|Der Zug kam an.|Wir stiegen ein.|stiegen
Nachdem Papa {gekocht} <hatte>, deckten wir den Tisch.|Papa kochte.|Wir deckten den Tisch.|deckten
Wir assen, nachdem Oma {gekommen} <war>.|Oma kam.|Wir assen.|assen
Nachdem das Licht {ausgegangen} <war>, schrie Nina laut.|Das Licht ging aus.|Nina schrie laut.|schrie
Der Hund schlief ein, nachdem er {gefressen} <hatte>.|Der Hund frass.|Der Hund schlief ein.|schlief
Nachdem Ben {gestolpert} <war>, lachte er.|Ben stolperte.|Ben lachte.|lachte
Nachdem wir den Berg {bestiegen} <hatten>, tranken wir Tee.|Wir bestiegen den Berg.|Wir tranken Tee.|tranken
Die Kinder badeten, nachdem sie ein Loch {gegraben} <hatten>.|Die Kinder gruben ein Loch.|Die Kinder badeten.|badeten
Nachdem Mia den Brief {geschrieben} <hatte>, ging sie zur Post.|Mia schrieb den Brief.|Mia ging zur Post.|ging
Nachdem die Glocke {geläutet} <hatte>, rannten alle hinaus.|Die Glocke läutete.|Alle rannten hinaus.|rannten
Tom fand den Ball, nachdem er lange {gesucht} <hatte>.|Tom suchte lange.|Tom fand den Ball.|fand
Nachdem der Schnee {geschmolzen} <war>, blühten die Blumen.|Der Schnee schmolz.|Die Blumen blühten.|blühten
Nachdem Anna den Teig {gerührt} <hatte>, wusch sie die Schüssel.|Anna rührte den Teig.|Anna wusch die Schüssel.|wusch
Der Lehrer erzählte weiter, nachdem es still {geworden} <war>.|Es wurde still.|Der Lehrer erzählte weiter.|erzählte
Nachdem die Gäste {gegangen} <waren>, räumten wir auf.|Die Gäste gingen.|Wir räumten auf.|räumten
Nachdem Opa das Velo {geflickt} <hatte>, fuhr ich nach Hause.|Opa flickte das Velo.|Ich fuhr nach Hause.|fuhr
Nachdem der Ballon {geplatzt} <war>, weinte das Kind.|Der Ballon platzte.|Das Kind weinte.|weinte
Ich spielte draussen, nachdem ich alles {gelernt} <hatte>.|Ich lernte alles.|Ich spielte draussen.|spielte
Nachdem das Schiff {gesunken} <war>, kam ein Rettungsboot.|Das Schiff sank.|Ein Rettungsboot kam.|kam
Nachdem der Clown {gestürzt} <war>, klatschten die Leute.|Der Clown stürzte.|Die Leute klatschten.|klatschten
Nachdem Noah das Fenster {geöffnet} <hatte>, flog eine Biene herein.|Noah öffnete das Fenster.|Eine Biene flog herein.|flog`, `
Lea war müde, weil sie schlecht {geschlafen} <hatte>.|Lea schlief schlecht.|Lea war müde.|war
Tim weinte, weil er {hingefallen} <war>.|Tim fiel hin.|Tim weinte.|weinte
Wir froren, denn die Heizung <war> {ausgefallen}.|Die Heizung fiel aus.|Wir froren.|froren
Nina lachte, denn Ben <hatte> einen Witz {erzählt}.|Ben erzählte einen Witz.|Nina lachte.|lachte
Der Hund bellte, weil es {geläutet} <hatte>.|Es läutete.|Der Hund bellte.|bellte
Papa ärgerte sich, weil er den Bus {verpasst} <hatte>.|Papa verpasste den Bus.|Papa ärgerte sich.|ärgerte
Das Fenster war kaputt, denn ein Ball <hatte> es {getroffen}.|Ein Ball traf das Fenster.|Das Fenster war kaputt.|war
Weil Oma das Rezept {vergessen} <hatte>, rief sie Mama an.|Oma vergass das Rezept.|Oma rief Mama an.|rief
Mia hinkte, weil sie vom Baum {gefallen} <war>.|Mia fiel vom Baum.|Mia hinkte.|hinkte
Der Koch lüftete, denn die Suppe <war> {angebrannt}.|Die Suppe brannte an.|Der Koch lüftete.|lüftete
Anna jubelte, weil sie das Rennen {gewonnen} <hatte>.|Anna gewann das Rennen.|Anna jubelte.|jubelte
Wir suchten Holz, denn das Feuer <war> {ausgegangen}.|Das Feuer ging aus.|Wir suchten Holz.|suchten
Weil der Wecker nicht {geklingelt} <hatte>, kam Tom zu spät.|Der Wecker klingelte nicht.|Tom kam zu spät.|kam
Die Katze schlief, weil sie viel {gefressen} <hatte>.|Die Katze frass viel.|Die Katze schlief.|schlief
Ich kaufte ein neues Heft, denn ich <hatte> das alte {verloren}.|Ich verlor das alte Heft.|Ich kaufte ein neues Heft.|kaufte
Opa fror, weil er keine Jacke {mitgenommen} <hatte>.|Opa nahm keine Jacke mit.|Opa fror.|fror
Die Klasse klatschte, denn Lea <hatte> schön {gesungen}.|Lea sang schön.|Die Klasse klatschte.|klatschte
Weil ein Baum {umgestürzt} <war>, hielt der Zug an.|Ein Baum stürzte um.|Der Zug hielt an.|hielt
Der Bauer war froh, denn die Kuh <war> {zurückgekommen}.|Die Kuh kam zurück.|Der Bauer war froh.|war
Ben roch nach Rauch, weil er Würste {gebraten} <hatte>.|Ben briet Würste.|Ben roch nach Rauch.|roch
Das Baby lachte, denn die Mutter <hatte> es {gekitzelt}.|Die Mutter kitzelte das Baby.|Das Baby lachte.|lachte
Nina zitterte, weil sie ein Gespenst {gesehen} <hatte>.|Nina sah ein Gespenst.|Nina zitterte.|zitterte
Die Blumen waren welk, denn niemand <hatte> sie {gegossen}.|Niemand goss die Blumen.|Die Blumen waren welk.|waren
Weil der Strom {ausgefallen} <war>, suchte Papa eine Kerze.|Der Strom fiel aus.|Papa suchte eine Kerze.|suchte`, `
Als wir ankamen, <hatte> das Spiel schon {begonnen}.|Das Spiel begann.|Wir kamen an.|ankamen
Das Zimmer war leer. Jemand <hatte> die Stühle {weggetragen}.|Jemand trug die Stühle weg.|Das Zimmer war leer.|war
Als Tim die Tür öffnete, <war> die Katze schon {entwischt}.|Die Katze entwischte.|Tim öffnete die Tür.|öffnete
Als Papa kam, <hatten> wir alles {aufgegessen}.|Wir assen alles auf.|Papa kam.|kam
Lea suchte ihr Velo. Ihr Bruder <hatte> es {genommen}.|Leas Bruder nahm das Velo.|Lea suchte ihr Velo.|suchte
Als die Polizei eintraf, <waren> die Diebe {geflohen}.|Die Diebe flohen.|Die Polizei traf ein.|eintraf
Der Topf war schwarz. Ben <hatte> den Herd {vergessen}.|Ben vergass den Herd.|Der Topf war schwarz.|war
Der Film <hatte> schon {angefangen}, als Mia sich setzte.|Der Film fing an.|Mia setzte sich.|setzte
Oma lachte. Der Papagei <hatte> ihren Namen {gerufen}.|Der Papagei rief Omas Namen.|Oma lachte.|lachte
Als ich aufwachte, <war> der Zug schon {losgefahren}.|Der Zug fuhr los.|Ich wachte auf.|aufwachte
Der Stall war leer. Die Ziegen <waren> {weggelaufen}.|Die Ziegen liefen weg.|Der Stall war leer.|war
Als Nina zum Kiosk kam, <hatte> er schon {geschlossen}.|Der Kiosk schloss.|Nina kam zum Kiosk.|kam
Tom staunte. Über Nacht <hatte> es {geschneit}.|Es schneite.|Tom staunte.|staunte
Als der Arzt kam, <war> das Fieber schon {gesunken}.|Das Fieber sank.|Der Arzt kam.|kam
Anna <hatte> den Kuchen schon {versteckt}, als die Gäste kamen.|Anna versteckte den Kuchen.|Die Gäste kamen.|kamen
Wir standen im Dunkeln. Der Wind <hatte> die Kerze {ausgeblasen}.|Der Wind blies die Kerze aus.|Wir standen im Dunkeln.|standen
Als Opa zum Teich ging, <war> das Eis {geschmolzen}.|Das Eis schmolz.|Opa ging zum Teich.|ging
Mein Heft war nass. Die Flasche <war> {ausgelaufen}.|Die Flasche lief aus.|Mein Heft war nass.|war
Als wir zum Baum kamen, <hatten> die Vögel alle Kirschen {gefressen}.|Die Vögel frassen alle Kirschen.|Wir kamen zum Baum.|kamen
Noah gähnte. Er <war> sehr früh {aufgestanden}.|Noah stand sehr früh auf.|Noah gähnte.|gähnte
Als Mama anrief, <hatte> ich das Geschenk schon {eingepackt}.|Ich packte das Geschenk ein.|Mama rief an.|anrief
Der Hund wedelte. Ich <hatte> die Leine {geholt}.|Ich holte die Leine.|Der Hund wedelte.|wedelte
Als die Lehrerin zurückkam, <hatte> die Klasse alles {aufgeräumt}.|Die Klasse räumte alles auf.|Die Lehrerin kam zurück.|zurückkam
Der Fluss war braun. In den Bergen <hatte> es {gewittert}.|In den Bergen gewitterte es.|Der Fluss war braun.|war`]
const VERB_SUCHEN = 'Suche im Satz ein Verb mit «hatte» oder «war» und einem Partizip.'
export function wasZuerst(s: Schwierigkeit): Roh[] {
  return zeilen(ZUERST[s - 1]).map((t): Roh => {
    const [satz, zuerst, danach, verb] = t.split('|'), { woerter, rolle } = liesZeitsatz(satz), teile = rolle.flatMap((r, i) => (r ? [nurWort(woerter[i])] : [])), text = woerter.join(' ')
    const spiel: SatzSpiel = { art: 'sSatz', woerter, richtig: rolle.map((r) => (r ? String(PLUSQUAM) : '')), farben: [PLUSQUAM], fallen: woerter.map((w) => (nurWort(w) === verb ? `«${verb}» steht im Präteritum.` : `«${nurWort(w)}» gehört nicht zum Plusquamperfekt.`)), fehlt: 'Das Plusquamperfekt hat zwei Teile. Ein Teil fehlt noch.' }
    return {
      art: `z${s}`, frage: `«${text}» Was geschah zuerst?`, weg: `«${teile.join(' … ')}» ist Plusquamperfekt (er hatte gemalt). Es zeigt, was vorher war: ${zuerst}`,
      wahl: [{ text: zuerst, feedback: '' }, { text: danach, feedback: `Prüfe das Verb «${verb}». Es steht im Präteritum, nicht im Plusquamperfekt.` }, { text: 'Beides geschah gleichzeitig.', feedback: VERB_SUCHEN }, { text: 'Das kann man nicht wissen.', feedback: VERB_SUCHEN }],
      hinweise: ['Suche beide Verben. Welches hat zwei Teile?', '«hatte» oder «war» mit einem Partizip ist Plusquamperfekt. Es zeigt, was vorher war. Was im Satz vorne steht, geschah nicht immer zuerst.', 'Ein Beispiel mit anderen Wörtern: Der Boden war nass, weil es geregnet hatte. Zuerst kam der Regen, dann war der Boden nass.'],
      schritte: () => [
        spielKarte('Das Plusquamperfekt', 'Tippe die zwei Teile des Plusquamperfekts an (er hatte gemalt).', spiel, `«${teile.join(' … ')}» ist Plusquamperfekt. Es zeigt, was vorher war.`),
        wahlKarte('Die Reihenfolge', 'Was geschah zuerst?', { art: 'tausch', erst: danach.slice(0, -1), mitte: '?', zweit: zuerst.slice(0, -1), dann: 'danach' }, [zuerst, danach].sort(), zuerst, 'Das Plusquamperfekt zeigt, was vorher war.', `Zuerst: ${zuerst} Danach: ${danach}`),
      ],
    }
  })
}

/* ---------- 4. Plusquamperfekt bilden ---------- */
/** Infinitiv|Satz mit zwei Lücken|Person|Grund (o anderer Ort, v Veränderung, b bleiben, h nichts davon) */
const VORHER = [`
essen|Ich □ schon □.|0|h
spielen|Die Kinder □ schon Karten □.|5|h
kochen|Papa □ die Suppe schon □.|2|h
lesen|Nina □ das Buch schon □.|2|h
kaufen|Wir □ die Karten schon □.|3|h
schreiben|Du □ den Brief schon □.|1|h
putzen|Tom □ das Bad vorher □.|2|h
finden|Lea □ den Schatz längst □.|2|h
trinken|Die Gäste □ den Saft schon □.|5|h
lernen|Ich □ das Gedicht schon □.|0|h
sehen|Wir □ den Film schon □.|3|h
packen|Mia □ den Koffer schon □.|2|h
singen|Der Chor □ das Lied vorher □.|2|h
fragen|Du □ die Lehrerin schon □.|1|h
bauen|Die Biber □ den Damm schon □.|5|h
schlafen|Das Baby □ vorher lange □.|2|h
suchen|Opa □ die Brille vorher □.|2|h
nehmen|Anna □ den Schlüssel schon □.|2|h
machen|Ihr □ die Aufgaben schon □.|4|h
werfen|Ben □ den Würfel schon □.|2|h
giessen|Der Gärtner □ die Rosen schon □.|2|h
waschen|Mama □ die Hosen schon □.|2|h
zählen|Ich □ das Geld vorher □.|0|h
schneiden|Der Koch □ die Zwiebeln schon □.|2|h`, `
gehen|Er □ schon nach Hause □.|2|o
helfen|Ich □ dem Bauern schon □.|0|h
fahren|Der Bus □ längst in die Stadt □.|2|o
rufen|Tim □ den Hund vorher □.|2|h
fallen|Das Bild □ vorher von der Wand □.|2|o
fangen|Die Katze □ die Maus längst □.|2|h
kommen|Die Gäste □ schon am Morgen □.|5|o
schliessen|Der Wirt □ die Tür schon □.|2|h
wachsen|Der Baum □ in einem Jahr stark □.|2|v
treffen|Wir □ den Trainer vorher □.|3|h
fliegen|Die Enten □ schon weit □.|5|o
arbeiten|Die Frauen □ den ganzen Tag □.|5|h
klettern|Ich □ vorher auf den Felsen □.|0|o
sammeln|Du □ viele Muscheln □.|1|h
bleiben|Wir □ lange im Wasser □.|3|b
warten|Lea □ eine Stunde im Regen □.|2|h
springen|Das Reh □ schon über den Bach □.|2|o
reparieren|Der Mechaniker □ das Auto schon □.|2|h
laufen|Du □ vorher zum Bahnhof □.|1|o
verlieren|Unser Team □ alle Spiele □.|2|h
steigen|Der Kater □ längst aufs Dach □.|2|o
stehlen|Der Fuchs □ das Huhn längst □.|2|h
wandern|Meine Tante □ zuerst über den Pass □.|2|o
beissen|Der Hamster □ mich schon einmal □.|2|h`, `
auf+hören|Nachdem der Regen □ □, spielten wir.|2|h
an+kommen|Nachdem der Zug □ □, winkte Oma.|2|o
auf+räumen|Nachdem wir □ □, assen wir Eis.|3|h
ein+schlafen|Nachdem das Baby □ □, war es still.|2|v
aus+steigen|Nachdem alle □ □, fuhr der Bus weiter.|5|o
an+rufen|Nachdem Mama □ □, ging ich heim.|2|h
auf+wachen|Nachdem Tim □ □, machte er Licht.|2|v
ein+kaufen|Nachdem wir □ □, kochte Papa.|3|h
ab+fahren|Nachdem das Schiff □ □, kam ein Sturm.|2|o
vor+lesen|Nachdem Opa □ □, schliefen alle.|2|h
hin+fallen|Nachdem Nina □ □, lachte sie.|2|o
zu+hören|Nachdem ich gut □ □, verstand ich alles.|0|h
weg+fliegen|Nachdem die Störche □ □, kam der Herbst.|5|o
aus+trinken|Nachdem Lea den Tee □ □, stand sie auf.|2|h
aus+wandern|Nachdem wir □ □, lernte ich Englisch.|3|o
ab+waschen|Nachdem Ben □ □, las er die Zeitung.|2|h
zurück+kommen|Nachdem die Katze □ □, jubelten alle.|2|o
auf+machen|Nachdem Anna das Paket □ □, staunte sie.|2|h
ein+steigen|Nachdem ich □ □, schloss sich die Tür.|0|o
auf+essen|Nachdem der Hund alles □ □, schlief er.|2|h
weg+laufen|Nachdem das Pony □ □, suchten wir es.|2|o
an+ziehen|Nachdem du die Schuhe □ □, gingen wir.|1|h
aus+blasen|Nachdem Mia die Kerzen □ □, klatschten alle.|2|h
um+kehren|Nachdem die Wanderer □ □, regnete es.|5|o`]
export const HEUTE: Record<Hilfsverb, string[]> = { haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'] }
export const DAMALS: Record<Hilfsverb, string[]> = { haben: ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'], sein: ['war', 'warst', 'war', 'waren', 'wart', 'waren'] }
/** Wer tut es? «Nachdem der Regen □ □» → der Regen, «Nachdem Lea den Tee □ □» → Lea */
function werIn(satz: string): string {
  if (!satz.startsWith('Nachdem ')) return satz.split(' □')[0]
  const w = satz.slice(8).split(' □')[0].split(' ')
  return /^(der|die|das)$/.test(w[0]) ? w.slice(0, 2).join(' ') : w[0]
}
export function plusquamBilden(s: Schwierigkeit): Roh[] {
  return zeilen(VORHER[s - 1]).map((t): Roh => {
    const [x, satz, nr, grund] = t.split('|'), p = Number(nr) as Person, st = stelle(klein(werIn(satz)), p, name(x), name(x), grund as Grund), { hilfe } = st, andere: Hilfsverb = hilfe === 'haben' ? 'sein' : 'haben', form = DAMALS[hilfe][p], part = partizipVon(x), er = HEUTE[hilfe][2]
    const hilfsTipps: Record<string, string> = {}, partTipps = Object.fromEntries(Object.entries(partizipTipps(x, form)).map(([k, v]) => [k, v.replace(/Nach «.*?» steht hier/, 'Hier steht')]))
    for (const h of ['haben', 'sein'] as const) HEUTE[h].forEach((f) => { hilfsTipps[f] = `Mit «${f}» ist es Perfekt. Hier geht es um etwas, das noch früher war.` })
    for (const f of DAMALS[andere]) hilfsTipps[f] = pruefe(st)
    for (const f of DAMALS[hilfe]) hilfsTipps[f] = 'Das Hilfsverb stimmt. Prüfe die Form: Wer tut es?'
    hilfsTipps.sein = '«sein» ist der Infinitiv. Welche Form passt hier?'
    delete hilfsTipps[form]
    const eigen = ['In diese Lücke kommt eine Form von «haben» oder «sein» im Präteritum.', partizipEigen(x)], hinten = s === 3
    if (hinten) {
      /* Im Nebensatz steht das Hilfsverb am Schluss */
      partTipps[wortSchluessel(form)] = `«${form}» kommt im Satz vor. Prüfe die Reihenfolge.`
      hilfsTipps[wortSchluessel(part)] = `«${part}» kommt im Satz vor. Prüfe die Reihenfolge.`
    }
    const folge = <T>(l: [T, T]): T[] => (hinten ? [l[1], l[0]] : l), richtig = folge([form, part]); let i = 0
    const voll = satz.replace(/□/g, () => richtig[i++]), [vor, mitte] = satz.split(' □')
    const falsch = dreiFormen(x).find((y) => y !== part)!
    return {
      art: `q${s}${grund}`, frage: 'Ergänze den Satz im Plusquamperfekt (er hatte gemalt).', weg: `${voll} «${name(x)}»: ${warum(st)}.`,
      spiel: { art: 'sFall', satz, grund: [name(x), name(x)], richtig, verb: folge([hilfsTipps, partTipps]), eigen: folge(eigen as [string, string]) },
      hinweise: ['Sprich zuerst das Perfekt laut: Er hat … oder er ist …', `Aus «hat» wird «hatte», aus «ist» wird «war». Das Partizip bleibt gleich.${hinten ? ' Nach «nachdem» steht das Hilfsverb ganz am Schluss.' : ''}`, 'Zwei Beispiele mit anderen Verben: Sie hat gemalt, sie hatte gemalt. Sie ist gereist, sie war gereist.'],
      schritte: () => [
        wahlKarte('Zuerst das Perfekt', `Wie heisst das Perfekt von «${name(x)}»?`, { art: 'umdrehen', satz: ['er', '.'], vorn: '…', hinten: `${er} ${part}`, wortart: 14, vonArt: 4 }, [`hat ${part}`, `ist ${part}`, `${er} ${falsch}`].sort(), `${er} ${part}`, grund === 'b' ? `«${name(x)}» ist eine Ausnahme. Sprich jede Form laut mit «er …».` : 'Sprich jede Form laut mit «er …». «ist» steht bei einem anderen Ort oder einer Veränderung.', `er ${er} ${part}: ${warum(st)}.`),
        wahlKarte('Noch früher', `Das war noch früher. Was wird aus «${HEUTE[hilfe][p]}»?`, { art: 'umdrehen', satz: hinten ? [`${vor} ${part}`, '…'] : [vor, `${mitte.trim()} ${part}.`], vorn: HEUTE[hilfe][p], hinten: form, wortart: PLUSQUAM, vonArt: 4 }, [HEUTE[hilfe][p], form, DAMALS[andere][p]].sort(), form, 'Wie heisst das Wort im Präteritum?', voll),
      ],
    }
  })
}
