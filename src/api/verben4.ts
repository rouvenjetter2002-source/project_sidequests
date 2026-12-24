/*
  Verben und Zeitformen, Level 4: Präsens, Präteritum und Perfekt unterscheiden, Stammformen (docs/VERBEN-STUFE-4.md).
  Nicht dabei: trennbare Verben beim Sortieren (Er kommt an: zwei Teile, aber Präsens), Sätze wie «Die Tür ist geschlossen»
  (kein Perfekt) und als Stammform Verben, bei denen «haben» und «sein» möglich sind (sitzen, stehen, reiten).
*/
import type { ErkKarte } from './erklaerungKarte'
import { wahlKarte, zeilen } from './faelle2'
import { mische, zufallVon } from './grundStufe1'
import { nurWort, wortSchluessel, type SatzSpiel } from './spracheSpiel'
import type { Schwierigkeit } from './types'
import { praesens, stammVon, vokal, type Person } from './verben'
import { formTipps, gesternKarte, mitE, partizip, praeteritum, stapel, unregelmaessig } from './verben2'
import { dreiFormen, partizipEigen, partizipTipps } from './verben3'
import type { Roh } from './wortarten'
import { spielKarte } from './wortarten2'

const PRAESENS = 12, PERFEKT = 14, INFINITIV = 11, PRAETERITUM = 13
const ZEITEN = ['Präsens', 'Präteritum', 'Perfekt']
/** Diese Verben bilden das Perfekt mit «sein» */
const MIT_SEIN = new Set('klettern wandern hüpfen bleiben gehen fahren kommen laufen fliegen springen fallen wachsen steigen kriechen erschrecken sinken verschwinden schleichen sein'.split(' '))
const HABEN = ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], SEIN = ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']

/* ---------- 1. Sätze sortieren ---------- */
/** Regelmässige Verben mit dem Rest des Satzes */
const LEICHT = 'lachen|laut;spielen|Karten;kochen|Reis;warten|im Regen;hören|Musik;kaufen|Brot;lernen|Englisch;bauen|eine Hütte;putzen|die Schuhe;suchen|den Schlüssel;turnen|am Morgen;basteln|einen Stern;fragen|den Lehrer;arbeiten|im Garten;klettern|auf den Baum;wandern|im Wald;hüpfen|über den Bach;sammeln|Steine;reden|leise;wohnen|in Bern;packen|den Koffer;zeichnen|ein Pferd;füttern|die Enten;träumen|vom Meer'
const MITTEL = 'bleiben|zu Hause;lesen|ein Buch;gehen|in den Wald;essen|einen Apfel;trinken|Tee;singen|ein Lied;fahren|nach Basel;schlafen|gut;schreiben|einen Brief;kommen|zu spät;sehen|einen Fuchs;helfen|dem Opa;rufen|laut;finden|eine Münze;laufen|zum See;fliegen|nach Rom;werfen|den Ball;sprechen|leise;tragen|einen Hut;springen|ins Wasser;ziehen|am Seil;fallen|vom Stuhl;schneiden|das Brot;gewinnen|das Spiel'
const NUR_HABEN = 'Hunger;Durst;Angst;Glück;Zeit;Ferien;Besuch;Streit;Fieber;Husten;Pech;Bauchweh', NUR_SEIN = 'krank;müde;zu Hause;traurig;wach;nass;allein;draussen;in Bern;fröhlich;mutig;im Keller'
const WER: [string, Person][] = [['Ich', 0], ['Er', 2], ['Wir', 3], ['Lea', 2], ['Tim', 2], ['Die Kinder', 5]]
/** Welche Zeitformen kommen vor? 0 Präsens, 1 Präteritum, 2 Perfekt */
const MISCHUNG = [['012', '012', '022', '012', '112', '002'], ['0122', '0112', '0012', '1122'], ['01122', '00122', '00112']]
interface Satz { text: string; zeit: number; verb: string; /** Stellen der Verbteile */ teile: number[] }
/** «haben» und «sein» im Präsens stehen nicht in den Formen von Level 1 */
const heute = (v: string, p: Person) => (v === 'haben' ? HABEN[p] : v === 'sein' ? SEIN[p] : praesens(v, p))
function satzVon(verb: string, rest: string, [wer, p]: [string, Person], zeit: number): Satz {
  const anfang = wer.split(' ').length, form = zeit === 0 ? heute(verb, p) : zeit === 1 ? praeteritum(verb, p) : (MIT_SEIN.has(verb) ? SEIN : HABEN)[p]
  const w = [...wer.split(' '), form, ...rest.split(' '), ...(zeit === 2 ? [partizip(verb)] : [])]
  return { text: `${w.join(' ')}.`, zeit, verb, teile: zeit === 2 ? [anfang, w.length - 1] : [anfang] }
}
const ZWEI_TEILE = 'Besteht das Verb aus einem oder aus zwei Teilen?'
function zeitKarten(x: Satz): ErkKarte[] {
  const woerter = x.text.split(' '), leer = woerter.map(() => ''), an = (f: number) => leer.map((_, i) => (x.teile.includes(i) ? String(f) : '')), teile = x.teile.map((i) => nurWort(woerter[i])), farbe = PRAESENS + x.zeit
  const suche: SatzSpiel = { art: 'sSatz', woerter, richtig: an(1), farben: [1], fallen: woerter.map((w) => `«${nurWort(w)}» gehört nicht zum Verb.`), fehlt: 'Das Verb hat noch einen Teil. Lies den Satz bis zum Schluss.' }
  return [
    spielKarte('Zuerst das Verb', 'Tippe alle Teile des Verbs an.', suche, teile.length > 1 ? `Das Verb hat zwei Teile: «${teile.join(' … ')}».` : `Das Verb hat nur einen Teil: «${teile[0]}».`),
    wahlKarte('Die Zeitform', `Welche Zeitform ist «${teile.join(' … ')}»?`, { art: 'satz', spiel: { art: 'sSatz', woerter, richtig: an(farbe), farben: [farbe] }, vorher: an(4), nachher: an(farbe) }, ZEITEN, ZEITEN[x.zeit], teile.length > 1 ? 'Das Verb hat zwei Teile. Welche Zeitform braucht «haben» oder «sein» und ein Partizip?' : 'Das Verb hat nur einen Teil. Passt es zu «heute» oder zu «gestern»?',
      [`«${teile[0]}» passt zu «heute»: Präsens.`, `«${teile[0]}» passt zu «gestern»: Präteritum.`, `«${teile[0]}» und das Partizip «${teile[1]}» gehören zusammen: Perfekt.`][x.zeit]),
  ]
}
export function saetzeSortieren(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9960 + s), paare = (t: string) => t.split(';').map((x) => x.split('|') as [string, string]), l = paare(s === 1 ? LEICHT : MITTEL), hat = NUR_HABEN.split(';'), ist = NUR_SEIN.split(';')
  return Array.from({ length: 24 }, (_, i): Roh => {
    const wer = mische(z, WER), art = MISCHUNG[s - 1][i % MISCHUNG[s - 1].length], zeiten = mische(z, art.split('').map(Number))
    const a: [string, string] = s === 3 ? ['haben', hat[i % 12]] : l[i], b: [string, string] = s === 3 ? ['sein', ist[(i + (i > 11 ? 5 : 0)) % 12]] : l[(i + 7) % 24]
    const saetze = zeiten.map((t, k) => satzVon(...(s === 1 || k % 2 === i % 2 ? a : b), wer[k], t)), erster = saetze.find((x) => x.zeit === 2)!
    return {
      art: `s${s}${art}`, frage: 'Welche Zeitform ist das? Lege jeden Satz in den richtigen Korb.', weg: ZEITEN.map((n, t) => [n, saetze.filter((x) => x.zeit === t).map((x) => x.text).join(' ')]).filter((x) => x[1]).map((x) => `${x[0]}: ${x[1]}`).join(' '),
      spiel: { art: 'sKoerbe', koerbe: ZEITEN, hilfe: ['er malt', 'er malte', 'er hat gemalt'], farbeAb: PRAESENS, karten: saetze.map((x) => x.text), richtig: saetze.map((x) => x.zeit), tipp: ZWEI_TEILE,
        tipps: saetze.map((x) => `Prüfe «${x.text.slice(0, -1)}». ${x.zeit === 2 ? ZWEI_TEILE : 'Passt «heute» oder «gestern» dazu?'}`) },
      hinweise: ['Suche in jedem Satz zuerst das Verb. Ist es ein Teil, oder sind es zwei?', 'Das Perfekt hat zwei Teile: eine Form von «haben» oder «sein» und das Partizip. Bei einem Teil hilft die Probe mit «heute» und «gestern».', 'Ein Beispiel mit einem anderen Verb: Sie tanzt (Präsens). Sie tanzte (Präteritum). Sie hat getanzt (Perfekt).'],
      schritte: () => zeitKarten(erster),
    }
  })
}

/* ---------- 2. Präsens oder Perfekt? ---------- */
/** [Präsens], <Hilfsverb im Perfekt>, {Partizip} */
const NUR_PRAESENS = `
Ich [habe] ein rotes Velo.
Tim [ist] krank.
Wir [haben] heute Turnen.
Meine Schuhe [sind] nass.
Der Hund [hat] lange Ohren.
Ich [bin] im Garten.
Lea [hat] eine Zahnspange.
Die Suppe [ist] zu heiss.
Du [hast] schöne Augen.
Die Kinder [sind] auf dem Spielplatz.
Unser Haus [hat] ein grünes Dach.
Du [bist] mein bester Freund.
Der Zug [ist] sehr lang.
Wir [sind] in der Bibliothek.
Meine Eltern [haben] einen Laden.
Das Messer [ist] scharf.
Nina [hat] drei Katzen.
Ich [bin] elf Jahre alt.
Die Vögel [haben] ein Nest im Baum.
Der Lehrer [ist] im Schulzimmer.
Oma [hat] kalte Hände.
Wir [sind] Nachbarn.
Mein Bruder [hat] ein Aquarium.
Die Äpfel [sind] noch grün.
Ich [habe] keine Mütze.
Das Kino [ist] neben der Post.
Die Spinne [hat] acht Beine.
Du [bist] heute sehr leise.
Papa [ist] Koch.
Die Giraffen [haben] lange Hälse.
Der See [ist] tief.
Anna [hat] eine Schwester.
Wir [haben] noch Milch.
Der Rucksack [ist] schwer.
Die Berge [sind] weiss.
Ben [hat] einen neuen Ball.`
const NUR_PERFEKT = `
Ich <habe> ein Velo {gekauft}.
Tim <ist> spät {aufgewacht}.
Wir <haben> laut {gesungen}.
Die Gäste <sind> früh {gegangen}.
Der Hund <hat> den Knochen {vergraben}.
Ich <bin> in den Bach {gefallen}.
Lea <hat> einen Zahn {verloren}.
Die Suppe <ist> kalt {geworden}.
Du <hast> das Licht {gelöscht}.
Die Kinder <sind> um die Wette {gerannt}.
Papa <hat> das Dach {geflickt}.
Du <bist> schnell {gelaufen}.
Der Zug <ist> soeben {abgefahren}.
Wir <sind> auf den Turm {gestiegen}.
Meine Eltern <haben> Kaffee {getrunken}.
Das Glas <ist> auf den Boden {gefallen}.
Nina <hat> die Katze {gefüttert}.
Ich <bin> nach Genf {gereist}.
Die Vögel <haben> im Baum {gezwitschert}.
Der Lehrer <ist> kurz {hinausgegangen}.
Oma <hat> ihre Brille {gesucht}.
Wir <sind> um den See {gewandert}.
Mein Bruder <hat> die Fische {gezählt}.
Die Frösche <sind> ins Wasser {gehüpft}.
Ich <habe> die Mütze {gefunden}.
Der Mann <ist> über die Mauer {geklettert}.
Die Spinne <hat> ein Netz {gebaut}.
Du <hast> lange {geschlafen}.
Der Koch <ist> in die Küche {geeilt}.
Die Affen <haben> Bananen {gefressen}.
Das Boot <ist> im Sturm {gesunken}.
Anna <hat> ihre Schwester {getroffen}.
Wir <haben> die Milch {verschüttet}.
Der Ballon <ist> hoch {hinaufgestiegen}.
Die Pferde <sind> zum Stall {galoppiert}.
Ben <hat> den Ball {geworfen}.`
const ZWEI_VERBEN = [`
Ich [habe] Hunger, weil ich nichts {gegessen} <habe>.
Lea [ist] traurig, denn ihr Hamster <ist> {gestorben}.
Wir <haben> lange {geübt}, darum [sind] wir gut.
Tim <ist> {gerannt}, und jetzt [ist] er müde.
Der Boden [ist] nass, weil es {geregnet} <hat>.
Ich [bin] stolz, weil ich {gewonnen} <habe>.
Opa <hat> das Velo {geputzt}, und nun [ist] es sauber.
Die Kinder [haben] Bauchweh, denn sie <haben> zu viel {genascht}.
Nina [hat] Husten, weil sie im Regen {gespielt} <hat>.
Das Brot <ist> hart {geworden}, aber wir [haben] noch Reis.
Mama [ist] froh, dass der Zug {gekommen} <ist>.
Ben <hat> {gelacht}, und Anna <hat> {geweint}.
Der Hund [hat] Durst, denn er <ist> weit {gelaufen}.
Wir <sind> nach Bern {gefahren} und <haben> Oma {gesehen}.
Ich [habe] Zeit, denn ich [bin] fertig.
Papa [ist] im Keller, weil es dort {geknallt} <hat>.
Die Suppe [ist] kalt, aber ich [habe] Hunger.
Mia <hat> {geläutet}, doch niemand <ist> {gekommen}.
Das Haus [hat] ein Loch im Dach und [ist] alt.
Wir [sind] nass, denn wir <sind> in den Bach {gefallen}.
Tom <hat> sein Heft {gesucht}, aber es [ist] im Schulsack.
Der Bär [ist] satt, weil er den Honig {gefunden} <hat>.
Du [hast] Glück, denn der Bus <ist> noch nicht {abgefahren}.
Die Katze <hat> {gefressen}, und jetzt [ist] sie zufrieden.`, `
Lea [ist] müde, denn sie <ist> spät {eingeschlafen}.
Der Rasen [ist] trocken, weil es nie {geregnet} <hat>.
Ich [habe] Muskelkater, weil ich gestern {geturnt} <habe>.
Wir <haben> einen Kuchen {gebacken}, und er [ist] fein.
Tim [ist] wütend, denn jemand <hat> seinen Stift {genommen}.
Oma <ist> in die Ferien {gereist}, und wir [haben] ihren Hund.
Die Strasse [ist] zu, weil ein Baum {umgefallen} <ist>.
Mein Velo [ist] kaputt, denn ich <bin> {gestürzt}.
Der Clown <hat> {gestolpert}, und alle [haben] Spass.
Anna [hat] eine Narbe, weil ein Hund sie {gebissen} <hat>.
Die Kinder <sind> {heimgegangen}, und nun [ist] es still.
Papa [hat] rote Hände, weil er Beeren {gepflückt} <hat>.
Nina <hat> den Schlüssel {verloren}, darum [ist] sie draussen.
Wir [sind] froh, dass du uns {geholfen} <hast>.
Ben [hat] Angst, denn er <hat> ein Geräusch {gehört}.
Der König [ist] arm, weil er alles {verschenkt} <hat>.
Der Schnee <ist> {geschmolzen}, und die Wiese [ist] grün.
Ich [bin] sicher, dass ich die Tür {geschlossen} <habe>.
Das Baby <hat> {geschrien}, aber jetzt [ist] es ruhig.
Mia [hat] kurze Haare, weil sie beim Coiffeur {gewesen} <ist>.
Die Diebe <sind> {geflohen}, aber die Polizei [hat] ein Foto.
Opa [ist] im Spital, denn er <hat> sich das Bein {gebrochen}.
Mein Ballon <ist> {geplatzt}, aber ich [habe] noch einen.
Du [bist] braun, weil du am Meer {gewesen} <bist>.`]
export interface Zeitsatz { woerter: string[]; rolle: ('' | 'g' | 'h' | 'p')[] }
export function liesZeitsatz(t: string): Zeitsatz {
  const roh = t.split(' ')
  return { woerter: roh.map((w) => w.replace(/[[\]<>{}]/g, '')), rolle: roh.map((w) => (w[0] === '[' ? 'g' : w[0] === '<' ? 'h' : w[0] === '{' ? 'p' : '')) }
}
const DAZU = 'Gehört ein Partizip dazu?', KEINES = 'keines'
/** Das Kind sucht zuerst das Partizip, dann wählt es die Zeitform. Steht im Satz kein Perfekt, geht es um das erste Verb */
function perfektKarten({ woerter, rolle }: Zeitsatz): ErkKarte[] {
  const mit = rolle.includes('h'), h = rolle.indexOf(mit ? 'h' : 'g'), beide = mit ? [h, naechstes(rolle, h)] : [h], w = (i: number) => nurWort(woerter[i]), an = (l: number[], f: number) => woerter.map((_, i) => (l.includes(i) ? String(f) : ''))
  /* Falsche Antworten: die längsten anderen Wörter, ohne das erste (es ist gross geschrieben) */
  const andere = woerter.flatMap((_, i) => (i && rolle[i] === '' ? [w(i)] : [])).sort((a, b) => b.length - a.length)
  const spiel = (f: number): SatzSpiel => ({ art: 'sSatz', woerter, richtig: an(beide, f), farben: [f] }), farbe = mit ? PERFEKT : PRAESENS, name = beide.map(w).join(' … ')
  return [
    wahlKarte('Das Partizip suchen', `Welches Partizip gehört zu «${w(h)}»?`, { art: 'satz', spiel: spiel(4), vorher: an([h], 4), nachher: an(beide, 4) }, [...(mit ? [w(beide[1]), andere[0]] : andere.slice(0, 2)).sort(), KEINES], mit ? w(beide[1]) : KEINES, 'Ein Partizip passt in «Er hat …» oder «Er ist …», zum Beispiel «gemalt».', mit ? `«${w(h)}» und «${w(beide[1])}» gehören zusammen.` : `In diesem Satz steht kein Partizip. «${w(h)}» steht allein.`),
    wahlKarte('Die Zeitform', `Welche Zeitform ist «${name}»?`, { art: 'satz', spiel: spiel(farbe), vorher: an(beide, 4), nachher: an(beide, farbe) }, ['Präsens', 'Perfekt'], mit ? 'Perfekt' : 'Präsens', 'Steht das Wort allein, oder gehört ein Partizip dazu?', mit ? 'Mit einem Partizip ist es das Perfekt. Allein wäre es Präsens.' : 'Ohne Partizip ist es Präsens.'),
  ]
}
/** Das Partizip, das zum Hilfsverb an der Stelle h gehört: das nächste im selben Teilsatz */
const naechstes = (rolle: Zeitsatz['rolle'], h: number) => rolle.reduce((a, r, i) => (r === 'p' && (a < 0 || Math.abs(i - h) <= Math.abs(a - h)) ? i : a), -1)
const PERFEKT_HINWEISE: Roh['hinweise'] = ['Lies jeden Satz bis zum Schluss. Welche Verben findest du?', 'Steht «haben» oder «sein» allein, ist es Präsens. Gehört ein Partizip dazu, ist es Perfekt.', 'Zwei Beispiele mit anderen Wörtern: Er hat einen Papagei (Präsens). Er hat einen Papagei gemalt (Perfekt).']
export function praesensOderPerfekt(s: Schwierigkeit): Roh[] {
  const FRAGE = 'Gehört das umrandete Wort zum Präsens oder zum Perfekt? Male es an.', farbe = (r: string) => (r === 'g' ? String(PRAESENS) : r === '' ? '' : String(PERFEKT))
  const wegVon = (x: Zeitsatz) => x.rolle.flatMap((r, i) => (r === 'g' ? [`«${nurWort(x.woerter[i])}» steht allein: Präsens.`] : r === 'h' ? [`«${nurWort(x.woerter[i])} … ${nurWort(x.woerter[naechstes(x.rolle, i)])}»: Perfekt.`] : [])).join(' ')
  if (s === 3) return zeilen(ZWEI_VERBEN[1]).map((t): Roh => {
    const x = liesZeitsatz(t)
    return {
      art: 'h3', frage: 'Suche alle Verben. Male Präsens und Perfekt an.', weg: wegVon(x),
      spiel: { art: 'sSatz', woerter: x.woerter, richtig: x.rolle.map(farbe), farben: [PRAESENS, PERFEKT], fallen: x.woerter.map((w, i) => (x.rolle[i] === 'p' ? `Prüfe «${nurWort(w)}». Steht dieses Wort allein, oder gehört es zu «haben» oder «sein»?` : x.rolle[i] ? `Prüfe «${nurWort(w)}». ${DAZU}` : `«${nurWort(w)}» ist hier kein Verb.`)), fehlt: 'Da fehlt noch etwas. Das Perfekt hat zwei Teile.' },
      hinweise: PERFEKT_HINWEISE, schritte: () => perfektKarten(x),
    }
  })
  if (s === 2) return zeilen(ZWEI_VERBEN[0]).map((t): Roh => {
    const x = liesZeitsatz(t), nur = x.rolle.flatMap((r, i) => (r === 'g' || r === 'h' ? [i] : []))
    return {
      art: `h2${nur.map((i) => x.rolle[i]).join('')}`, frage: FRAGE.replace('das umrandete Wort', 'jedes umrandete Wort'), weg: wegVon(x),
      spiel: { art: 'sSatz', woerter: x.woerter, richtig: x.rolle.map((r) => (r === 'p' ? '' : farbe(r))), farben: [PRAESENS, PERFEKT], nur, fragen: x.woerter.map((w, i) => (nur.includes(i) ? `Prüfe das ${nur[0] === i ? 'erste' : 'zweite'} umrandete Wort «${nurWort(w)}». ${DAZU}` : '')) },
      hinweise: PERFEKT_HINWEISE, schritte: () => perfektKarten(x),
    }
  })
  const z = zufallVon(9971), G = mische(z, zeilen(NUR_PRAESENS)), H = mische(z, zeilen(NUR_PERFEKT)), MUSTER = ['GHG', 'HGH', 'GGH', 'HHG', 'GHH', 'HGG']
  return Array.from({ length: 24 }, (_, i): Roh => {
    const l = MUSTER[i % 6].split('').map((x) => liesZeitsatz((x === 'G' ? G : H).pop()!)), woerter = l.flatMap((x) => x.woerter), rolle = l.flatMap((x) => x.rolle)
    const ab = l.map((_, k) => l.slice(0, k).reduce((n, x) => n + x.woerter.length, 0)), nur = rolle.flatMap((r, k) => (r === 'g' || r === 'h' ? [k] : []))
    return {
      art: `h1${i % 6}`, frage: FRAGE.replace('das umrandete Wort', 'jedes umrandete Wort'), weg: l.map(wegVon).join(' '),
      spiel: { art: 'sSatz', woerter, richtig: rolle.map((r) => (r === 'p' ? '' : farbe(r))), farben: [PRAESENS, PERFEKT], nur, umbruch: ab.slice(1), fragen: woerter.map((w, k) => (nur.includes(k) ? `Prüfe «${nurWort(w)}» im ${['ersten', 'zweiten', 'dritten'][nur.indexOf(k)]} Satz. ${DAZU}` : '')) },
      hinweise: PERFEKT_HINWEISE, schritte: () => perfektKarten(l.find((x) => x.rolle.includes('h'))!),
    }
  })
}

/* ---------- Stammformen ---------- */
const stammformenVon = (v: string) => [v, praeteritum(v), partizip(v)]
/** Vor und nach dem Vokal, der sich ändert. Vorsilben und «ge-» zählen nicht: ver|l|ie|ren, ge|s|u|ngen */
function amVokal(v: string, k: number): [string, string, string] {
  const t = stammformenVon(v)[k], vorne = /^(gewinnen)$/.test(v) || (k === 2 && t.startsWith('ge')) ? 2 : (/^(ver|be(?=[gk])|er(?=s)|ent)/.exec(v)?.[0].length ?? 0), x = vokal(t.slice(vorne)), i = t.indexOf(x, vorne)
  return [t.slice(0, i), x, t.slice(i + x.length)]
}
/** «i, a, u» */
export const musterVon = (v: string) => [0, 1, 2].map((k) => amVokal(v, k)[1]).join(', ')
const hilfeZu = (v: string) => (MIT_SEIN.has(v) ? 'ist' : 'hat')
const partizipKarte = (v: string): ErkKarte => wahlKarte('Das Partizip', `Gestern ${praeteritum(v)} er. Wie heisst das Partizip?`, { art: 'umdrehen', satz: [`Er ${hilfeZu(v)} …`, '.'], vorn: '…', hinten: partizip(v), wortart: PERFEKT, vonArt: 4 }, dreiFormen(v), partizip(v), `Sprich jede Form laut mit «Er ${hilfeZu(v)} …».`, `Die Stammformen heissen: ${stammformenVon(v).join(', ')}.`)

/* ---------- 3. Stammformen ergänzen ---------- */
const WAHL_PRAET = 'trinken singen helfen finden sprechen nehmen gehen kommen sehen fahren essen schreiben', WAHL_PART = 'springen werfen lesen geben laufen rufen bleiben fliegen schlafen ziehen treffen tragen'
const EINTIPPEN = 'beissen schneiden greifen schliessen verlieren frieren beginnen gewinnen halten fangen fallen waschen wachsen brechen stehlen bitten denken bringen steigen messen stechen raten scheinen kennen'
/** Hier steht das Präteritum da … */
const AUS_PRAET = 'bieten binden giessen kriechen heben lassen graben laden schweigen treten erschrecken entscheiden'
/** … und hier das Partizip */
const AUS_PART = 'schieben schiessen pfeifen sinken biegen reissen blasen schlagen streiten fressen verschwinden schleichen'
/** Drei typische Fehler zur Lücke k (1 Präteritum, 2 Partizip) */
function falscheFormen(v: string, k: 1 | 2): { text: string; feedback: string }[] {
  const h = praeteritum(v), t = partizip(v), [a, b, c] = [0, 1, 2].map((i) => amVokal(v, i)[1]), stamm = `${stammVon(v)}${mitE(v)}`
  if (k === 1) return [
    { text: `${stamm}te`, feedback: 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.' }, { text: praesens(v, 2), feedback: `«${praesens(v, 2)}» ist Präsens. Gesucht ist die Form für gestern.` },
    c !== a && c !== b ? { text: t.replace(/^ge|en$/g, ''), feedback: `Der Vokal «${c}» gehört zum Partizip. Sage: Gestern … er.` } : { text: `${h}te`, feedback: 'Bei diesem Verb kommt am Schluss kein «-te» dazu.' }]
  const ohne = t.slice(2)
  return [
    { text: `ge${stamm}t`, feedback: 'Dieses Verb ist unregelmässig. Das Partizip endet auf «-en».' },
    b !== c ? { text: `ge${h}en`, feedback: `Der Vokal «${b}» gehört zum Präteritum. Sage: Er ${hilfeZu(v)} …` } : { text: `${t.slice(0, -2)}t`, feedback: 'Der Anfang stimmt. Prüfe die Endung.' },
    { text: ohne, feedback: ohne === v ? 'Das ist der Infinitiv. Im Partizip steht vorne noch etwas.' : 'Vorne fehlt noch etwas. Sprich das Partizip laut.' }]
}
const probeInf = 'Mache die Probe: Er muss …'
function infinitivTipps(v: string): Record<string, string> {
  const l: Record<string, string> = {}, da = (t: string, tipp: string) => { l[wortSchluessel(t)] ??= tipp }
  for (const p of [0, 1, 2, 4] as Person[]) da(praesens(v, p), `Das ist Präsens. ${probeInf}`)
  for (const p of [0, 3] as Person[]) da(praeteritum(v, p), `Das ist Präteritum. ${probeInf}`)
  da(partizip(v), `Das ist das Partizip. ${probeInf}`)
  delete l[wortSchluessel(v)]
  return l
}
function praetTipps(v: string): Record<string, string> {
  const l = formTipps(v, 2, (f) => `«${f}» ist Präsens. Gesucht ist die Form für gestern.`)
  l[wortSchluessel(v)] = 'Das ist der Infinitiv. Hier gehört die Form für gestern hin.'
  l[wortSchluessel(partizip(v))] = 'Das ist das Partizip. Hier gehört die Form für gestern hin.'
  return l
}
/** Aus dem Präteritum oder dem Partizip zurück zum Infinitiv */
const infinitivKarte = (v: string, da: 1 | 2): ErkKarte => wahlKarte('Der Infinitiv', da === 1 ? `Gestern ${praeteritum(v)} er. Was muss er heute tun?` : `Er ${hilfeZu(v)} ${partizip(v)}. Was muss er heute tun?`, { art: 'umdrehen', satz: ['Er muss …', '.'], vorn: '…', hinten: v, wortart: 10, vonArt: 4 }, [...new Set([v, praeteritum(v, 3), partizip(v)])].sort(), v, 'Sprich jede Form laut mit «Er muss …». Was klingt richtig?', `Er muss … ${v}. Das ist der Infinitiv.`)
export function stammformen(s: Schwierigkeit): Roh[] {
  const hinweise = (v: string): Roh['hinweise'] => ['Sprich die drei Formen laut: Er muss …, gestern … er, er hat … oder er ist …', 'Bei unregelmässigen Verben ändert sich oft der Vokal. Das Partizip endet meistens auf «-en».', `Ein anderes Verb als Muster: ${v === 'singen' ? 'klingen, klang, geklungen' : 'singen, sang, gesungen'}.`]
  const vor = (v: string) => [gesternKarte(v), partizipKarte(v)]
  if (s === 1) return [WAHL_PRAET, WAHL_PART].flatMap((l, j) => l.split(' ').map((v): Roh => {
    const k = (j + 1) as 1 | 2, formen = stammformenVon(v)
    return { art: `f1${k}`, frage: `Die Stammformen heissen: ${formen.map((x, i) => (i === k ? '□' : x)).join(', ')}. Welches Wort fehlt?`, weg: `${formen.join(', ')}.`, wahl: [{ text: formen[k], feedback: '' }, ...falscheFormen(v, k)], hinweise: hinweise(v), schritte: () => vor(v) }
  }))
  const verben: [string, 0 | 1 | 2][] = s === 2 ? EINTIPPEN.split(' ').map((v) => [v, 0]) : AUS_PRAET.split(' ').flatMap((v, i): [string, 0 | 1 | 2][] => [[v, 1], [AUS_PART.split(' ')[i], 2]])
  return verben.map(([v, da]): Roh => {
    const formen = stammformenVon(v), weg = [0, 1, 2].filter((k) => k !== da), h = hilfeZu(v)
    const tipps = [infinitivTipps, praetTipps, (x: string) => partizipTipps(x, h)], eigen = [`${probeInf} Wie heisst das Verb?`, unregelmaessig(v) ? 'Dieses Verb ist unregelmässig. Der Vokal ändert sich.' : '', partizipEigen(v)]
    return {
      art: `f${s}${da}`, frage: 'Ergänze die Stammformen.', weg: `${formen.join(', ')}.`,
      spiel: { art: 'sFall', satz: formen.map((x, k) => (k === da ? x : '□')).join(', '), grund: weg.map(() => v), ohneGrund: true, tabelle: weg, richtig: weg.map((k) => formen[k]), verb: weg.map((k) => tipps[k](v)), eigen: weg.map((k) => eigen[k]),
        zeilen: [{ name: 'Infinitiv', probe: 'er muss …', farbe: INFINITIV }, { name: 'Präteritum', probe: 'gestern … er', farbe: PRAETERITUM }, { name: 'Partizip', probe: `er ${h} …`, farbe: PERFEKT }] },
      hinweise: hinweise(v), schritte: () => (da === 0 ? vor(v) : da === 1 ? [infinitivKarte(v, 1), partizipKarte(v)] : [infinitivKarte(v, 2), gesternKarte(v)]),
    }
  })
}

/* ---------- 4. Gleiches Muster ---------- */
/** Muster | gleich | anders anders anders */
const MUSTER = [`
singen|trinken|helfen lesen laufen
finden|springen|geben fahren rufen
trinken|finden|nehmen schlafen tragen
springen|singen|sehen fallen werfen
sprechen|nehmen|trinken fahren bleiben
helfen|werfen|laufen ziehen singen
werfen|treffen|fliegen tragen steigen
nehmen|sprechen|finden schreiben rufen
fahren|tragen|sehen springen fliegen
tragen|waschen|nehmen bleiben trinken
waschen|fahren|lesen schreiben kommen
fliegen|ziehen|essen singen laufen
ziehen|frieren|geben trinken fahren
verlieren|fliegen|tragen lesen helfen
schreiben|bleiben|fahren essen springen
bleiben|steigen|kommen ziehen werfen
steigen|schreiben|rufen sehen finden
lesen|sehen|trinken fliegen schreiben
geben|lesen|laufen finden steigen
essen|geben|ziehen bleiben singen
sehen|essen|fahren schreiben trinken
fallen|schlafen|lesen ziehen springen
schlafen|fallen|helfen steigen sehen
halten|fallen|geben trinken fliegen`, `
schreiben|steigen|reiten liegen heissen
bleiben|scheinen|beissen zeigen schneiden
steigen|schweigen|greifen weinen reissen
scheinen|bleiben|pfeifen reisen streiten
reiten|schneiden|bleiben heissen steigen
schneiden|greifen|schreiben teilen scheinen
beissen|reissen|schweigen zeigen heissen
streiten|pfeifen|steigen weinen bleiben
greifen|reiten|schreiben liegen heissen
fahren|graben|fallen machen halten
tragen|schlagen|schlafen sagen fangen
waschen|laden|lassen lachen halten
fallen|halten|tragen warten waschen
schlafen|lassen|graben malen fahren
ziehen|bieten|liegen spielen sitzen
fliegen|schieben|liegen lieben mieten
frieren|giessen|liegen spielen zielen
schliessen|kriechen|liegen niesen mieten
singen|sinken|schwimmen bringen sitzen
trinken|verschwinden|gewinnen bringen blinken
schwimmen|gewinnen|singen bitten finden
beginnen|schwimmen|trinken sitzen springen
sprechen|stehlen|lesen reden heben
treffen|brechen|essen lernen geben`]
export const GRUPPEN: Record<string, string> = {
  ziehen: 'fliegen bieten frieren verlieren schieben giessen schliessen kriechen riechen biegen', sprechen: 'helfen werfen treffen nehmen brechen stehlen stechen sterben', steigen: 'bleiben schreiben scheinen schweigen',
  singen: 'trinken finden springen sinken binden', fahren: 'tragen graben waschen schlagen laden wachsen', reiten: 'schneiden greifen pfeifen beissen reissen streiten schleichen',
}
const DREI = ['ziehen sprechen steigen', 'singen reiten ziehen', 'fahren sprechen reiten', 'steigen reiten singen', 'ziehen fahren singen', 'sprechen steigen fahren', 'reiten ziehen sprechen', 'singen sprechen fahren']
/** Tipp zu einem falschen Verb: Welche Form klingt anders als beim Muster? */
function musterTipp(m: string, v: string): string {
  const k = [1, 2, 0].find((i) => amVokal(m, i)[1] !== amVokal(v, i)[1])!, soll = stammformenVon(m)[k]
  return k === 0 ? `Vergleiche «${v}» und «${m}». Beginnt das Muster mit dem gleichen Vokal?` : `Prüfe «${v}». Sage: ${k === 1 ? 'Gestern … er.' : `Er ${hilfeZu(v)} …`} Hörst du den gleichen Vokal wie bei «${soll}»?`
}
const reiheVon = (v: string) => stammformenVon(v).join(', ')
/** Drei Muster zur Auswahl, das richtige und zwei andere */
const dreiMuster = (r: string, andere: string[]) => [r, ...[...new Set(andere)].filter((x) => x !== r).slice(0, 2)].sort()
const vokalKarte = (titel: string, v: string, wahl: string[], lob: string): ErkKarte => wahlKarte(titel, `${reiheVon(v)}: Welche Vokale hörst du?`, { art: 'wortteile', zeilen: [0, 1, 2].map((k) => amVokal(v, k)) }, wahl, musterVon(v), 'Sprich die drei Formen langsam. Achte auf die Mitte.', lob)
const WEITERE = ['i, a, u', 'ei, ie, ie', 'ie, o, o', 'e, a, o']
export function gleichesMuster(s: Schwierigkeit): Roh[] {
  const HINWEISE: Roh['hinweise'] = ['Sprich jedes Verb mit «Gestern … er» laut. Achte nur auf den Vokal.', 'Vergleiche alle drei Formen. Der Vokal muss sich überall gleich ändern.', 'Ein Beispiel mit anderen Verben: «klingen, klang, geklungen» und «zwingen, zwang, gezwungen» haben das gleiche Muster.']
  if (s < 3) return zeilen(MUSTER[s - 1]).map((t): Roh => {
    const [m, v, f] = t.split('|'), r = musterVon(m), falsch = f.split(' ')
    return {
      art: `m${s}`, frage: `${reiheVon(m)}: Welches Verb hat das gleiche Muster?`, weg: `${reiheVon(v)}. Die Vokale heissen bei beiden Verben ${r}.`,
      wahl: [{ text: v, feedback: '' }, ...falsch.map((x) => ({ text: x, feedback: musterTipp(m, x) }))], hinweise: HINWEISE,
      schritte: () => [vokalKarte('Das Muster', m, dreiMuster(r, WEITERE), `Das Muster heisst ${r}.`), gesternKarte(v), vokalKarte('Vergleichen', v, dreiMuster(r, [...falsch.map(musterVon), ...WEITERE]), `${r}: «${v}» hat das gleiche Muster wie «${m}».`)],
    }
  })
  const z = zufallVon(9983), nimm = Object.fromEntries(Object.entries(GRUPPEN).map(([m, l]) => [m, stapel(z, l.split(' '))]))
  return Array.from({ length: 24 }, (_, i): Roh => {
    const g = DREI[i % 8].split(' '), eins = i % 3, karten = mische(z, g.flatMap((m, j) => nimm[m](j === eins ? 1 : 2).map((v) => ({ v, j })))), { v, j } = karten[0]
    return {
      art: `m3${i % 8}`, frage: 'Welches Muster hat das Verb? Lege jede Karte in den richtigen Korb.', weg: `${karten.map((x) => `${reiheVon(x.v)} (wie ${g[x.j]})`).join('. ')}.`,
      spiel: { art: 'sKoerbe', koerbe: g.map((m) => `wie ${m}`), hilfe: g.map((m) => `${praeteritum(m)}, ${partizip(m)}`), karten: karten.map((x) => x.v.toUpperCase()), richtig: karten.map((x) => x.j), tipp: 'Sprich die drei Formen laut.', tipps: karten.map((x) => `Prüfe «${x.v.toUpperCase()}». Sprich Präteritum und Partizip laut. Welche Vokale hörst du?`) },
      hinweise: HINWEISE, schritte: () => [gesternKarte(v), partizipKarte(v), vokalKarte('Das Muster', v, g.map(musterVon).sort(), `${musterVon(v)}: «${v}» hat das gleiche Muster wie «${g[j]}».`)],
    }
  })
}
