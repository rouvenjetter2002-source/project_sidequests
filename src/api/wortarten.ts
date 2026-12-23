/*
  Thema «Wortarten» (Deutsch). Level 1: Nomen, Verben und Adjektive erkennen (docs/WORTARTEN-STUFE-1.md). Level 2 steht in wortarten2.ts, Level 3 in wortarten3.ts, Level 4 in wortarten4.ts, Level 5 in wortarten5.ts, Level 6 in wortarten6.ts, Level 7 in wortarten7.ts.
  Jedes Wort ist von Hand bestimmt. Wörter, die zwei Wortarten sein können (ESSEN, LAUT, MACHT, SUCHT, REISE), kommen nicht vor.
*/
import { mische, zufallVon } from './grundStufe1'
import type { ErkKarte } from './erklaerungKarte'
import type { SpracheSpiel } from './spracheSpiel'
import { spielLoesungS, spielTextS, WORTARTEN } from './spracheSpiel'
import type { Aufgabe, AufgabeBild, Schwierigkeit } from './types'
import { begleiter, gemeint, pronomenAntippen, pronomenSortieren } from './wortarten3'
import { gleichesWort, grossKlein, verwandeln, wortfamilie } from './wortarten6'
import { dasDass, doppelgaenger, unsinn, werBinIch } from './wortarten7'
import { bauplanWahl, fehlerjagdFuenf, ganzerSatz, satzBauen } from './wortarten5'
import { bleibtGleich, partikelnAntippen, partikelnSortieren, saetzeVerbinden } from './wortarten4'
import { fehlerjagd, grundform, satzAnmalen, spielKarte, verbteile } from './wortarten2'

type Zufall = ReturnType<typeof zufallVon>
/** art: 0 Nomen, 1 Verb, 2 Adjektiv. f: die Formen für die Probe */
interface Wort { w: string; art: 0 | 1 | 2; f: string[] }
const nomen = (t: string): Wort[] => t.split(', ').map((x) => { const [a, pl = ''] = x.split(':'); const [artikel, sg] = a.split(' '); return { w: sg.toUpperCase(), art: 0, f: [artikel, sg, pl] } })
const verben = (t: string): Wort[] => t.split(', ').map((x) => { const f = x.split(':'); return { w: f[0].toUpperCase(), art: 1, f } })
const adjektive = (t: string): Wort[] => t.split(', ').map((x) => { const f = x.split(':'); return { w: f[0].toUpperCase(), art: 2, f } })
/** Die Probe, die zeigt, welche Wortart es ist */
const beleg = ({ art, f }: Wort) => (art === 0 ? (f[2] ? `${f[0]} ${f[1]}, die ${f[2]}` : `${f[0]} ${f[1]}`) : art === 1 ? `heute ${f[0]} es, gestern ${f[1]} es` : `${f[0]}, ${f[1]}, am ${f[2]}`)
const EIN = ['ein Nomen', 'ein Verb', 'ein Adjektiv']
const MEHR = ['Nomen', 'Verben', 'Adjektive']

const N_LEICHT = nomen('der Hund:Hunde, der Tisch:Tische, der Baum:Bäume, das Haus:Häuser, das Auto:Autos, die Katze:Katzen, der Stuhl:Stühle, der Apfel:Äpfel, der Vogel:Vögel, das Fenster:Fenster, der Schuh:Schuhe, das Brot:Brote, der Berg:Berge, der Mond:Monde, die Lampe:Lampen, der Koffer:Koffer, die Jacke:Jacken, die Insel:Inseln, die Wolke:Wolken, der Brief:Briefe, das Hemd:Hemden, das Pferd:Pferde, die Tasche:Taschen, das Schiff:Schiffe, die Zitrone:Zitronen')
const V_LEICHT = verben('holt:holte, singt:sang, rennt:rannte, lernt:lernte, spielt:spielte, trinkt:trank, schläft:schlief, schreibt:schrieb, malt:malte, tanzt:tanzte, hört:hörte, baut:baute, ruft:rief, wirft:warf, läuft:lief, weint:weinte, klettert:kletterte, findet:fand, hüpft:hüpfte, schwimmt:schwamm, wartet:wartete, lacht:lachte')
const A_LEICHT = adjektive('schnell:schneller:schnellsten, klein:kleiner:kleinsten, müde:müder:müdesten, kalt:kälter:kältesten, warm:wärmer:wärmsten, nass:nässer:nässesten, neu:neuer:neusten, süss:süsser:süssesten, dünn:dünner:dünnsten, dick:dicker:dicksten, schwer:schwerer:schwersten, lang:länger:längsten, kurz:kürzer:kürzesten, sauber:sauberer:saubersten, lustig:lustiger:lustigsten, stark:stärker:stärksten, schwach:schwächer:schwächsten, weich:weicher:weichsten, hell:heller:hellsten, bunt:bunter:buntesten')
const N_MITTEL = nomen('die Idee:Ideen, das Glück, der Mut, die Wut, die Angst:Ängste, der Hunger, der Durst, der Traum:Träume, die Freundschaft:Freundschaften, die Geduld, der Spass:Spässe, die Zeit:Zeiten, die Wahrheit:Wahrheiten, die Gefahr:Gefahren, das Geheimnis:Geheimnisse, der Erfolg:Erfolge, die Langeweile, die Hoffnung:Hoffnungen, die Meinung:Meinungen, die Freiheit:Freiheiten, der Schmerz:Schmerzen, das Pech, der Fehler:Fehler, die Gesundheit')
const V_MITTEL = verben('denkt:dachte, hofft:hoffte, glaubt:glaubte, wünscht:wünschte, träumt:träumte, staunt:staunte, plant:plante, beginnt:begann, versteht:verstand, meint:meinte, fühlt:fühlte, spürt:spürte, fragt:fragte, schweigt:schwieg, entscheidet:entschied, verspricht:versprach, erfindet:erfand, vergisst:vergass, bleibt:blieb, kennt:kannte')
const A_MITTEL = adjektive('mutig:mutiger:mutigsten, geduldig:geduldiger:geduldigsten, ehrlich:ehrlicher:ehrlichsten, klug:klüger:klügsten, neugierig:neugieriger:neugierigsten, froh:froher:frohsten, traurig:trauriger:traurigsten, freundlich:freundlicher:freundlichsten, einsam:einsamer:einsamsten, frech:frecher:frechsten, schlau:schlauer:schlausten, höflich:höflicher:höflichsten, zufrieden:zufriedener:zufriedensten, vorsichtig:vorsichtiger:vorsichtigsten, tapfer:tapferer:tapfersten, fleissig:fleissiger:fleissigsten, nervös:nervöser:nervösesten, gerecht:gerechter:gerechtesten, wichtig:wichtiger:wichtigsten, schwierig:schwieriger:schwierigsten')
/** Je drei Wörter aus derselben Familie */
const FAMILIEN: Wort[][] = [
  ['die Freude:Freuden', 'freut:freute', 'freudig:freudiger:freudigsten'], ['die Angst:Ängste', 'ängstigt:ängstigte', 'ängstlich:ängstlicher:ängstlichsten'],
  ['die Kraft:Kräfte', 'kräftigt:kräftigte', 'kräftig:kräftiger:kräftigsten'], ['der Traum:Träume', 'träumt:träumte', 'traumhaft:traumhafter:traumhaftesten'],
  ['das Wunder:Wunder', 'wundert:wunderte', 'wunderbar:wunderbarer:wunderbarsten'], ['die Gefahr:Gefahren', 'gefährdet:gefährdete', 'gefährlich:gefährlicher:gefährlichsten'],
  ['die Farbe:Farben', 'färbt:färbte', 'farbig:farbiger:farbigsten'], ['die Hilfe:Hilfen', 'hilft:half', 'hilfreich:hilfreicher:hilfreichsten'],
  ['der Schmerz:Schmerzen', 'schmerzt:schmerzte', 'schmerzhaft:schmerzhafter:schmerzhaftesten'], ['der Hunger', 'hungert:hungerte', 'hungrig:hungriger:hungrigsten'],
  ['der Schlaf', 'schläft:schlief', 'schläfrig:schläfriger:schläfrigsten'], ['der Rost', 'rostet:rostete', 'rostig:rostiger:rostigsten'],
  ['der Ekel', 'ekelt:ekelte', 'eklig:ekliger:ekligsten'], ['der Schimmel', 'schimmelt:schimmelte', 'schimmlig:schimmliger:schimmligsten'],
  ['die Erfindung:Erfindungen', 'erfindet:erfand', 'erfinderisch:erfinderischer:erfinderischsten'], ['die Stärkung:Stärkungen', 'stärkt:stärkte', 'stark:stärker:stärksten'],
  ['der Neid', 'beneidet:beneidete', 'neidisch:neidischer:neidischsten'], ['der Staub', 'staubt:staubte', 'staubig:staubiger:staubigsten'],
].map(([n, v, a]) => [...nomen(n), ...verben(v), ...adjektive(a)])
/** Wörter zum gleichen Thema: So hilft beim Kuckucksei die Bedeutung nicht */
const FELDER: Wort[][][] = [
  ['die Angst:Ängste, die Wut, der Neid, der Ekel', 'lacht:lachte, weint:weinte, staunt:staunte, hofft:hoffte', 'froh:froher:frohsten, traurig:trauriger:traurigsten, ängstlich:ängstlicher:ängstlichsten, fröhlich:fröhlicher:fröhlichsten'],
  ['der Hunger, der Durst, der Schmerz:Schmerzen, der Schlaf', 'gähnt:gähnte, schläft:schlief, schwitzt:schwitzte, niest:nieste', 'müde:müder:müdesten, hungrig:hungriger:hungrigsten, durstig:durstiger:durstigsten, krank:kränker:kränksten'],
  ['der Sturm:Stürme, der Blitz:Blitze, das Gewitter:Gewitter, der Nebel:Nebel', 'regnet:regnete, schneit:schneite, donnert:donnerte, hagelt:hagelte', 'nass:nässer:nässesten, kalt:kälter:kältesten, windig:windiger:windigsten, neblig:nebliger:nebligsten'],
  ['die Prüfung:Prüfungen, die Hausaufgabe:Hausaufgaben, der Lehrer:Lehrer, das Zeugnis:Zeugnisse', 'lernt:lernte, liest:las, schreibt:schrieb, rechnet:rechnete', 'fleissig:fleissiger:fleissigsten, schwierig:schwieriger:schwierigsten, klug:klüger:klügsten, aufmerksam:aufmerksamer:aufmerksamsten'],
  ['das Training:Trainings, der Sieg:Siege, das Turnier:Turniere, der Verein:Vereine', 'rennt:rannte, wirft:warf, springt:sprang, klettert:kletterte', 'schnell:schneller:schnellsten, stark:stärker:stärksten, sportlich:sportlicher:sportlichsten, flink:flinker:flinksten'],
  ['der Zucker, der Kuchen:Kuchen, die Suppe:Suppen, das Gewürz:Gewürze', 'kaut:kaute, trinkt:trank, schluckt:schluckte, schmeckt:schmeckte', 'süss:süsser:süssesten, salzig:salziger:salzigsten, sauer:saurer:sauersten, lecker:leckerer:leckersten'],
  ['der Streit, das Geheimnis:Geheimnisse, die Freundschaft:Freundschaften, das Geschenk:Geschenke', 'hilft:half, tröstet:tröstete, verzeiht:verzieh, streitet:stritt', 'treu:treuer:treusten, ehrlich:ehrlicher:ehrlichsten, nett:netter:nettesten, hilfsbereit:hilfsbereiter:hilfsbereitesten'],
  ['das Lied:Lieder, das Konzert:Konzerte, die Geige:Geigen, die Melodie:Melodien', 'singt:sang, tanzt:tanzte, klingt:klang, trommelt:trommelte', 'leise:leiser:leisesten, musikalisch:musikalischer:musikalischsten, rhythmisch:rhythmischer:rhythmischsten, melodisch:melodischer:melodischsten'],
].map(([n, v, a]) => [nomen(n), verben(v), adjektive(a)])

/** Auswahl: genau die gleiche Aufgabenart wie bei Mathe (Antworten A bis D), nie ein eigener Nachbau */
export type Wahl = { text: string; feedback: string }[]
export interface Roh { /** Bild über der Auswahl */ bild?: AufgabeBild; /** Bauplan für die Karten der Erklärung */ plan?: number[]; spiel?: SpracheSpiel; /** Die erste Antwort ist richtig */ wahl?: Wahl; frage: string; weg: string; hinweise: [string, string, string]; schritte: () => ErkKarte[]; art: string }

/* ---------- Karten der Erklärung ---------- */
type Probe = { satz: [string, string]; passt: boolean }
/** Zieht das Wort in den Testsatz: Klingt es richtig? */
function jaNein(titel: string, w: Wort, p: Probe, wort: string, grund: string): ErkKarte {
  const satz = `«${p.satz[0]}${wort}${p.satz[1]}»`.replace('.»', '»')
  return { titel, auftrag: `Lies laut: ${satz}. Klingt das richtig?`, bild: { art: 'wortprobe', wort: w.w, satz: p.satz, form: wort, wortart: p.passt ? w.art : null }, label: '', art: 'wahl', wahl: ['Ja', 'Nein'], richtig: p.passt ? 'Ja' : 'Nein', tipp: 'Sprich es wie im Alltag. Würdest du das so sagen?', loesung: grund, lob: grund }
}
/** Die Probe zu Ende führen: Artikel, Vergangenheit oder höchste Stufe eintippen */
function formKarte(w: Wort): ErkKarte {
  const { art, f } = w
  const spiel: SpracheSpiel = art === 0
    ? { art: 'sForm', reihe: [`□ ${f[1]}`], richtig: [f[0]], fehler: [], tipp: 'Gesucht ist «der», «die» oder «das».' }
    : art === 1 ? { art: 'sForm', reihe: [`heute ${f[0]} es`, 'gestern □ es'], richtig: [f[1]], fehler: [], tipp: 'Erzähle es so, als wäre es gestern passiert.' }
      : { art: 'sForm', reihe: [f[0], f[1], 'am □'], richtig: [f[2]], fehler: [], tipp: 'Gesucht ist die höchste Stufe. Sie endet auf -sten.' }
  return spielKarte(`Die Probe mit ${w.w}`, art === 0 ? 'Welcher Artikel passt?' : art === 1 ? 'Setze das Wort in die Vergangenheit.' : 'Steigere das Wort. Was fehlt?', spiel, `${beleg(w)}: ${w.w} ist ${EIN[art]}.`)
}
const GEHT = ['mit «der», «die» oder «das»', 'mit «es» davor', 'mit «sehr» davor']
const GRUND = ['Nomen haben einen Artikel.', 'Verben sagen, was jemand oder etwas tut.', 'Adjektive beschreiben, wie etwas ist.']
/** Alle Wörter durch denselben Testsatz ziehen */
const durchzug = (titel: string, woerter: Wort[], art: 0 | 1 | 2): ErkKarte => spielKarte(titel, `Lege jedes Wort in einen Korb: Geht es ${GEHT[art]}?`,
  { art: 'sKoerbe', koerbe: ['geht', 'geht nicht'], karten: woerter.map((w) => w.w), richtig: woerter.map((w) => (w.art === art ? 0 : 1)), tipp: 'Sprich beides zusammen laut aus.' }, `${GRUND[art].replace('.', ':')} ${woerter.filter((w) => w.art === art).map((w) => (art === 0 ? `${w.f[0]} ${w.f[1]}` : art === 1 ? `es ${w.f[0]}` : `sehr ${w.f[0]}`)).join(', ')}.`)

/* ---------- Die vier Aufgabentypen ---------- */
const ANZAHL = 24
/** Zieht reihum aus einer gemischten Liste: Alle Wörter kommen etwa gleich oft vor */
function stapel<T>(z: Zufall, l: T[]) { let s: T[] = []; return (n: number, nicht: T[] = []): T[] => { const r: T[] = []; while (r.length < n) { if (!s.length) s = mische(z, l); const x = s.pop()!; if (!r.includes(x) && !nicht.includes(x)) r.push(x) } return r } }

function sortieren(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9100 + s)
  const N = stapel(z, s === 1 ? N_LEICHT : N_MITTEL), V = stapel(z, s === 1 ? V_LEICHT : V_MITTEL), A = stapel(z, s === 1 ? A_LEICHT : A_MITTEL)
  const paare = mische(z, FAMILIEN.flatMap((a, i) => FAMILIEN.slice(i + 1).map((b) => [a, b])))
  /* Jede Familie höchstens dreimal */
  const oft = new Map<Wort[], number>()
  const gewaehlt = paare.filter(([a, b]) => { if ((oft.get(a) ?? 0) > 2 || (oft.get(b) ?? 0) > 2) return false; oft.set(a, (oft.get(a) ?? 0) + 1); oft.set(b, (oft.get(b) ?? 0) + 1); return true })
  return Array.from({ length: ANZAHL }, (_, i): Roh => {
    const m = [[2, 1, 2], [2, 2, 1], [1, 2, 2]][i % 3], m6 = [[2, 2, 2], [3, 2, 1], [2, 1, 3], [1, 3, 2]][i % 4], k = s === 1 ? m : m6
    const w = mische(z, s === 3 ? gewaehlt[i].flat() : [...N(k[0]), ...V(k[1]), ...A(k[2])])
    const weg = ([0, 1, 2] as const).map((a) => `${MEHR[a]}: ${w.filter((x) => x.art === a).map((x) => (a === 0 ? `${x.f[0]} ${x.f[1]}` : a === 1 ? `es ${x.f[0]}` : `sehr ${x.f[0]}`)).join(', ')}`).join('. ') + '.'
    return {
      art: `s${s}`, frage: 'Welches Wort gehört in welchen Korb? Sortiere die Karten.', weg,
      spiel: { art: 'sKoerbe', farbig: true, koerbe: [...MEHR], karten: w.map((x) => x.w), richtig: w.map((x) => x.art), tipp: 'Mache die Probe: «der, die, das», «es …» oder «sehr …».' },
      hinweise: ['Nennt das Wort etwas? Sagt es, was jemand tut oder was geschieht? Oder beschreibt es, wie etwas ist?', 'Nomen haben einen Artikel. Verben kannst du in die Vergangenheit setzen. Adjektive kannst du steigern.', 'Beginne mit den Wörtern, vor die «der», «die» oder «das» passt.'],
      schritte: () => { const rest = w.filter((x) => x.art !== 0); return [durchzug('Probe mit dem Artikel', w, 0), durchzug('Probe mit «sehr»', rest, 2), formKarte(rest.find((x) => x.art === 1)!)] },
    }
  })
}

function kuckuck(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9200 + s)
  const quelle = [N_LEICHT, V_LEICHT, A_LEICHT].map((l) => stapel(z, l as Wort[]))
  const PAARE = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]]
  /* Mittel und schwer: 8 Themen mal 6 Paare, abwechselnd verteilt */
  const auswahl = FELDER.flatMap((f, i) => PAARE.map((p, j) => ({ f, p, i, j }))).filter((x) => (x.i + x.j) % 2 === s % 2)
  return Array.from({ length: ANZAHL }, (_, n): Roh => {
    const { f, p, i, j } = auswahl[n], [a, b] = s === 1 ? PAARE[n % 6] : p
    const gleich = s === 1 ? quelle[a](3) : mische(z, f[a]).slice(0, 3), ei = s === 1 ? quelle[b](1)[0] : f[b][(i + j + s) % 4]
    const w = mische(z, [...gleich, ei])
    return {
      art: `k${s}${a}${b}`, frage: s === 3 ? `${w.map((x) => x.w).join(', ')}: Welches Wort gehört nicht dazu, und welche Wortart hat es?` : 'Drei Wörter haben die gleiche Wortart. Welches Wort gehört nicht dazu?',
      weg: `${ei.w} ist ${EIN[b]}: ${beleg(ei)}. Die anderen drei Wörter sind ${MEHR[a]}.`,
      wahl: s === 3
        ? [{ text: `${ei.w}, ${WORTARTEN[b]}`, feedback: '' }, { text: `${ei.w}, ${WORTARTEN[3 - a - b]}`, feedback: `Das Wort stimmt. Prüfe die Wortart von ${ei.w} mit einer Probe.` },
          { text: `${gleich[0].w}, ${WORTARTEN[a]}`, feedback: `${gleich[0].w} hat die gleiche Wortart wie zwei andere Wörter.` }, { text: `${gleich[0].w}, ${WORTARTEN[b]}`, feedback: `${gleich[0].w} hat die gleiche Wortart wie zwei andere Wörter.` }]
        : [{ text: ei.w, feedback: '' }, ...gleich.map((x) => ({ text: x.w, feedback: `${x.w} hat die gleiche Wortart wie zwei andere Wörter.` }))],
      hinweise: ['Achte nicht auf die Bedeutung, sondern auf die Wortart.', 'Mache bei allen vier Wörtern dieselbe Probe.', a === 0 ? 'Setze «der», «die» oder «das» vor jedes Wort. Wo geht es nicht?' : a === 1 ? 'Setze «es» vor jedes Wort. Wo geht es nicht?' : 'Setze «sehr» vor jedes Wort. Wo geht es nicht?'],
      schritte: () => [
        jaNein('Eine Probe finden', gleich[0], { satz: [['', ''], ['es ', ''], ['sehr ', '']][a] as [string, string], passt: true }, a === 0 ? `${gleich[0].f[0]} ${gleich[0].f[1]}` : gleich[0].f[0], `${GRUND[a]} ${gleich[0].w} ist ${EIN[a]}.`),
        durchzug('Dieselbe Probe für alle', w, a as 0 | 1 | 2), formKarte(ei)],
    }
  })
}

/* Rahmen für die Lücke. Die Wörter sind so gewählt, dass immer genau eines passt */
const PLURAL = ['Katzen', 'Bäume', 'Briefe', 'Schuhe', 'Inseln', 'Ideen', 'Äpfel', 'Lampen']
const R_VERB: [string, string, string][] = [['Das Kind ', ' gerade.', 'lacht'], ['Meine Schwester ', ' jeden Tag.', 'singt'], ['Der Hund ', ' im Garten.', 'rennt'], ['Unser Nachbar ', ' vor dem Haus.', 'wartet'], ['Das Baby ', ' im Bett.', 'schläft'], ['Mein Bruder ', ' laut.', 'ruft'], ['Das Mädchen ', ' über den See.', 'schwimmt'], ['Die Klasse ', ' heute.', 'tanzt']]
const R_ADJ: [string, string, string][] = [['Der Tee ist sehr ', '.', 'warm'], ['Das Paket ist sehr ', '.', 'schwer'], ['Der Weg ist sehr ', '.', 'lang'], ['Ich bin sehr ', '.', 'müde'], ['Der Film war sehr ', '.', 'lustig'], ['Das Kissen ist sehr ', '.', 'weich'], ['Die Suppe ist sehr ', '.', 'dünn'], ['Das Zimmer ist sehr ', '.', 'hell']]
/** Wort, dann seine richtige Probe und drei unmögliche. Alle von Hand geschrieben */
const P_MITTEL: [string, 0 | 1 | 2, string, string, string, string][] = [
  ['Mutig', 2, 'mutig, mutiger, am mutigsten', 'ein Mutig, zwei Mutigs', 'heute mutige ich, gestern mutigte ich', 'es mutigt, es hat gemutigt'],
  ['Klein', 2, 'klein, kleiner, am kleinsten', 'ein Klein, zwei Kleins', 'heute kleine ich, gestern kleinte ich', 'es kleint, es hat gekleint'],
  ['Freundlich', 2, 'freundlich, freundlicher, am freundlichsten', 'ein Freundlich, zwei Freundlichs', 'heute freundliche ich, gestern freundlichte ich', 'es freundlicht, es hat gefreundlicht'],
  ['Fleissig', 2, 'fleissig, fleissiger, am fleissigsten', 'ein Fleissig, zwei Fleissigs', 'heute fleissige ich, gestern fleissigte ich', 'es fleissigt, es hat gefleissigt'],
  ['Traurig', 2, 'traurig, trauriger, am traurigsten', 'ein Traurig, zwei Traurigs', 'heute traurige ich, gestern traurigte ich', 'es traurigt, es hat getraurigt'],
  ['Klug', 2, 'klug, klüger, am klügsten', 'ein Klug, zwei Klugs', 'heute kluge ich, gestern klugte ich', 'es klugt, es hat geklugt'],
  ['Lustig', 2, 'lustig, lustiger, am lustigsten', 'ein Lustig, zwei Lustigs', 'heute lustige ich, gestern lustigte ich', 'es lustigt, es hat gelustigt'],
  ['Müde', 2, 'müde, müder, am müdesten', 'ein Müde, zwei Müdes', 'heute müde ich, gestern müdete ich', 'es müdet, es hat gemüdet'],
  ['Hund', 0, 'der Hund, die Hunde', 'hund, hunder, am hundsten', 'heute hunde ich, gestern hundete ich', 'es hundet, es hat gehundet'],
  ['Wolke', 0, 'die Wolke, die Wolken', 'wolke, wolker, am wolksten', 'heute wolke ich, gestern wolkte ich', 'sehr wolke, noch wolker'],
  ['Stuhl', 0, 'der Stuhl, die Stühle', 'stuhl, stuhler, am stuhlsten', 'heute stuhle ich, gestern stuhlte ich', 'sehr stuhl, noch stuhler'],
  ['Insel', 0, 'die Insel, die Inseln', 'insel, inseler, am inselsten', 'heute insle ich, gestern inselte ich', 'sehr insel, noch inseler'],
  ['Katze', 0, 'die Katze, die Katzen', 'katze, katzer, am katzesten', 'heute katze ich, gestern katzte ich', 'sehr katze, noch katzer'],
  ['Tisch', 0, 'der Tisch, die Tische', 'tisch, tischer, am tischsten', 'sehr tisch, noch tischer', 'es tischt, es hat getischt'],
  ['Lampe', 0, 'die Lampe, die Lampen', 'lampe, lamper, am lampsten', 'heute lampe ich, gestern lampte ich', 'sehr lampe, noch lamper'],
  ['Jacke', 0, 'die Jacke, die Jacken', 'jacke, jacker, am jacksten', 'heute jacke ich, gestern jackte ich', 'sehr jacke, noch jacker'],
  ['Holt', 1, 'heute holt sie, gestern holte sie', 'holt, holter, am holtesten', 'der Holt, die Holte', 'sehr holt, noch holter'],
  ['Lernt', 1, 'heute lernt sie, gestern lernte sie', 'lernt, lernter, am lerntesten', 'der Lernt, die Lernte', 'sehr lernt, noch lernter'],
  ['Singt', 1, 'heute singt sie, gestern sang sie', 'singt, singter, am singtesten', 'der Singt, die Singte', 'sehr singt, noch singter'],
  ['Läuft', 1, 'heute läuft sie, gestern lief sie', 'läuft, läufter, am läuftesten', 'der Läuft, die Läufte', 'sehr läuft, noch läufter'],
  ['Malt', 1, 'heute malt sie, gestern malte sie', 'malt, malter, am maltesten', 'der Malt, die Malte', 'sehr malt, noch malter'],
  ['Trinkt', 1, 'heute trinkt sie, gestern trank sie', 'trinkt, trinkter, am trinktesten', 'der Trinkt, die Trinkte', 'sehr trinkt, noch trinkter'],
  ['Schreibt', 1, 'heute schreibt sie, gestern schrieb sie', 'schreibt, schreibter, am schreibtesten', 'der Schreibt, die Schreibte', 'sehr schreibt, noch schreibter'],
  ['Lacht', 1, 'heute lacht sie, gestern lachte sie', 'lacht, lachter, am lachtesten', 'der Lacht, die Lachte', 'sehr lacht, noch lachter'],
]
const P_SCHWER: typeof P_MITTEL = [
  ['Glaubte', 1, 'heute glaubt sie, gestern glaubte sie', 'glaubte, glaubter, am glaubtesten', 'die Glaubte, die Glaubten', 'sehr glaubte, noch glaubter'],
  ['Dachte', 1, 'heute denkt sie, gestern dachte sie', 'dachte, dachter, am dachtesten', 'die Dachte, die Dachten', 'sehr dachte, noch dachter'],
  ['Hoffte', 1, 'heute hofft sie, gestern hoffte sie', 'hoffte, hoffter, am hofftesten', 'die Hoffte, die Hofften', 'sehr hoffte, noch hoffter'],
  ['Schwieg', 1, 'heute schweigt sie, gestern schwieg sie', 'schwieg, schwieger, am schwiegsten', 'der Schwieg, die Schwiege', 'sehr schwieg, noch schwieger'],
  ['Vergass', 1, 'heute vergisst sie, gestern vergass sie', 'vergass, vergasser, am vergassesten', 'der Vergass, die Vergasse', 'sehr vergass, noch vergasser'],
  ['Begann', 1, 'heute beginnt sie, gestern begann sie', 'begann, beganner, am begannsten', 'der Begann, die Beganne', 'sehr begann, noch beganner'],
  ['Blieb', 1, 'heute bleibt sie, gestern blieb sie', 'blieb, blieber, am bliebsten', 'der Blieb, die Bliebe', 'sehr blieb, noch blieber'],
  ['Verlor', 1, 'heute verliert sie, gestern verlor sie', 'verlor, verlorer, am verlorsten', 'der Verlor, die Verlore', 'sehr verlor, noch verlorer'],
  ['Meinung', 0, 'die Meinung, die Meinungen', 'meinung, meinunger, am meinungsten', 'heute meinunge ich, gestern meinungte ich', 'sehr meinung, noch meinunger'],
  ['Wahrheit', 0, 'die Wahrheit, die Wahrheiten', 'wahrheit, wahrheiter, am wahrheitesten', 'heute wahrheite ich, gestern wahrheitete ich', 'sehr wahrheit, noch wahrheiter'],
  ['Freundschaft', 0, 'die Freundschaft, die Freundschaften', 'freundschaft, freundschafter, am freundschaftesten', 'heute freundschafte ich, gestern freundschaftete ich', 'sehr freundschaft, noch freundschafter'],
  ['Geheimnis', 0, 'das Geheimnis, die Geheimnisse', 'geheimnis, geheimnisser, am geheimnissten', 'heute geheimnisse ich, gestern geheimniste ich', 'sehr geheimnis, noch geheimnisser'],
  ['Hoffnung', 0, 'die Hoffnung, die Hoffnungen', 'hoffnung, hoffnunger, am hoffnungsten', 'heute hoffnunge ich, gestern hoffnungte ich', 'sehr hoffnung, noch hoffnunger'],
  ['Gefahr', 0, 'die Gefahr, die Gefahren', 'gefahr, gefahrer, am gefahrsten', 'heute gefahre ich, gestern gefahrte ich', 'sehr gefahr, noch gefahrer'],
  ['Idee', 0, 'die Idee, die Ideen', 'idee, ideer, am ideesten', 'heute idee ich, gestern ideete ich', 'sehr idee, noch ideer'],
  ['Erfolg', 0, 'der Erfolg, die Erfolge', 'erfolg, erfolger, am erfolgsten', 'heute erfolge ich, gestern erfolgte ich', 'sehr erfolg, noch erfolger'],
  ['Geduldig', 2, 'geduldig, geduldiger, am geduldigsten', 'der Geduldig, die Geduldige', 'heute geduldigt sie, gestern geduldigte sie', 'ein Geduldig, zwei Geduldigs'],
  ['Neugierig', 2, 'neugierig, neugieriger, am neugierigsten', 'der Neugierig, die Neugierige', 'heute neugierigt sie, gestern neugierigte sie', 'ein Neugierig, zwei Neugierigs'],
  ['Ehrlich', 2, 'ehrlich, ehrlicher, am ehrlichsten', 'der Ehrlich, die Ehrliche', 'heute ehrlicht sie, gestern ehrlichte sie', 'ein Ehrlich, zwei Ehrlichs'],
  ['Vorsichtig', 2, 'vorsichtig, vorsichtiger, am vorsichtigsten', 'der Vorsichtig, die Vorsichtige', 'heute vorsichtigt sie, gestern vorsichtigte sie', 'ein Vorsichtig, zwei Vorsichtigs'],
  ['Einsam', 2, 'einsam, einsamer, am einsamsten', 'der Einsam, die Einsame', 'heute einsamt sie, gestern einsamte sie', 'ein Einsam, zwei Einsams'],
  ['Gerecht', 2, 'gerecht, gerechter, am gerechtesten', 'der Gerecht, die Gerechte', 'heute gerechtet sie, gestern gerechtete sie', 'ein Gerecht, zwei Gerechts'],
  ['Wichtig', 2, 'wichtig, wichtiger, am wichtigsten', 'der Wichtig, die Wichtige', 'heute wichtigt sie, gestern wichtigte sie', 'ein Wichtig, zwei Wichtigs'],
  ['Gefährlich', 2, 'gefährlich, gefährlicher, am gefährlichsten', 'der Gefährlich, die Gefährliche', 'heute gefährlicht sie, gestern gefährlichte sie', 'ein Gefährlich, zwei Gefährlichs'],
]
/** Für welche Wortart ist diese Probe? */
const probeVon = (p: string) => (/^(heute|es) /.test(p) ? 1 : /^(der|die|das|ein) /.test(p) ? 0 : 2)
const PROBE_SAGT = ['Nomen haben einen Artikel und meistens eine Mehrzahl.', 'Verben kann man in die Vergangenheit setzen.', 'Adjektive kann man steigern.']

function proben(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9300 + s)
  if (s === 1) {
    const V = stapel(z, V_LEICHT), A = stapel(z, A_LEICHT), N = stapel(z, N_LEICHT.filter((w) => w.f[2] !== w.f[1]))
    const mehrzahl = (w: Wort): Wort => ({ ...w, w: w.f[2].toUpperCase() })
    return Array.from({ length: ANZAHL }, (_, i): Roh => {
      const art = (i % 3) as 0 | 1 | 2, k = Math.floor(i / 3), r = art === 1 ? R_VERB[k] : R_ADJ[k]
      const form = art === 0 ? PLURAL[k] : r[2], satz: [string, string] = art === 0 ? [['viele ', ''], ['drei ', '']][k % 2] as [string, string] : [r[0], r[1]]
      const ziel: Wort = { w: form.toUpperCase(), art, f: [form] }
      /* «Das Kind HUNDE gerade» und «sehr HUNDE» gehen nicht. Verb und Adjektiv in den anderen Lücken auch nicht */
      const falsch = art === 0 ? [...V(2), ...A(1)] : art === 1 ? [...N(1).map(mehrzahl), ...A(2)] : [...N(1).map(mehrzahl), ...V(2)]
      const klein = (x: Wort) => (x === ziel ? form : x.art === 0 ? x.f[2] : x.f[0])
      const f = falsch[0]
      return {
        art: `p1${art}`, frage: `Welches Wort passt? «${satz[0]}___${satz[1]}»`, weg: `«${satz[0]}${form}${satz[1]}» klingt richtig. In diese Lücke passt ${EIN[art]}.`.replace('.»', '»'),
        wahl: [ziel, ...falsch].map((x) => ({ text: x.w, feedback: x === ziel ? '' : `«${satz[0]}${klein(x)}${satz[1]}» sagt man nicht. ${x.w} ist ${EIN[x.art]}.`.replace('.»', '»') })),
        hinweise: ['Lies die Lücke mit jedem Wort laut. Was klingt richtig?', art === 0 ? 'Nach «viele» oder «drei» steht etwas, das man zählen kann.' : art === 1 ? 'Es fehlt das Wort, das sagt, was jemand tut.' : 'Nach «sehr» steht ein Wort, das beschreibt, wie etwas ist.', 'Streiche zuerst ein Wort, das falsch klingt. Mache dann mit den anderen weiter.'],
        schritte: () => [
          jaNein('Ein Wort einsetzen', f, { satz, passt: false }, klein(f), `So sagt man das nicht. ${f.w} ist ${EIN[f.art]}.`),
          { titel: 'Was fehlt in der Lücke?', auftrag: 'Schau die Lücke an. Was für ein Wort fehlt hier?', bild: { art: 'wortprobe', wort: '?', satz, form: '?', wortart: null, still: true }, label: '', art: 'wahl', wahl: [...WORTARTEN], richtig: WORTARTEN[art], tipp: art === 0 ? `Nach «${satz[0].trim()}» steht etwas, das man zählen kann.` : art === 1 ? 'Es fehlt, was jemand tut.' : 'Es fehlt, wie etwas ist.', loesung: `Hier fehlt ${EIN[art]}. ${GRUND[art]}`, lob: `Hier fehlt ${EIN[art]}. ${GRUND[art]}` }],
      }
    })
  }
  return (s === 2 ? P_MITTEL : P_SCHWER).map(([wort, art, richtig, ...falsch]): Roh => {
    const W = wort.toUpperCase(), w: Wort = { w: W, art, f: [] }
    const unmoeglich = falsch[0]
    /* Letztes Stück der Probe selbst eintippen */
    const letztes = richtig.split(' ').at(art === 1 ? -2 : -1)!
    const vorne = art === 1 ? richtig.replace(new RegExp(`${letztes} sie$`), '□ sie') : richtig.replace(new RegExp(`${letztes}$`), '□')
    return {
      art: `p${s}${art}`, frage: s === 2 ? `Welche Probe zeigt, dass ${W} ${EIN[art]} ist?` : `Welche Wortart hat ${W}, und welche Probe zeigt das?`,
      weg: `«${richtig}» klingt richtig. ${PROBE_SAGT[art]} ${W} ist ${EIN[art]}.`,
      wahl: [richtig, ...falsch].map((x) => ({ text: s === 3 ? `${WORTARTEN[probeVon(x)]}: ${x}` : x, feedback: x === richtig ? '' : `«${x}» sagt man nicht.` })),
      hinweise: ['Lies jede Möglichkeit laut. Was klingt richtig?', 'Vor Nomen steht ein Artikel. Verben kannst du in eine andere Zeit setzen. Adjektive kannst du steigern.', 'Prüfe zuerst eine Möglichkeit. Streiche sie, wenn sie falsch klingt.'],
      schritte: () => [
        jaNein('Eine Probe prüfen', w, { satz: ['', ''], passt: false }, unmoeglich, `So sagt man das nicht. ${W} ist also ${['kein Nomen', 'kein Verb', 'kein Adjektiv'][probeVon(unmoeglich)]}.`),
        spielKarte('Die passende Probe', 'Führe diese Probe zu Ende. Was fehlt?', { art: 'sForm', reihe: vorne.split(', '), richtig: [letztes], fehler: [], tipp: art === 0 ? 'Gesucht ist die Mehrzahl.' : art === 1 ? 'Erzähle es so, als wäre es gestern passiert.' : 'Gesucht ist die höchste Stufe. Sie endet auf -sten.' }, `«${richtig}» klingt richtig. ${PROBE_SAGT[art]}`)],
    }
  })
}

/* Formen: Grundform, zweite Form, dritte Form (mehrere richtige mit /) und ein typischer Fehler */
const STEIGERN = 'klein:kleiner:kleinsten, schnell:schneller:schnellsten, schön:schöner:schönsten, tief:tiefer:tiefsten, neu:neuer:neusten/neuesten, billig:billiger:billigsten, lustig:lustiger:lustigsten, dick:dicker:dicksten, wild:wilder:wildesten, ruhig:ruhiger:ruhigsten, mutig:mutiger:mutigsten, bunt:bunter:buntesten'
const MEHRZAHL = 'Hund:Hunde, Tisch:Tische, Katze:Katzen, Auto:Autos, Blume:Blumen, Kind:Kinder, Tag:Tage, Brief:Briefe, Schuh:Schuhe, Lampe:Lampen, Bild:Bilder, Insel:Inseln'
const STEIGERN2 = 'gut:besser:besten, hoch:höher:höchsten, nah:näher:nächsten, alt:älter:ältesten, jung:jünger:jüngsten, gross:grösser:grössten, lang:länger:längsten, kurz:kürzer:kürzesten, stark:stärker:stärksten, warm:wärmer:wärmsten, kalt:kälter:kältesten, klug:klüger:klügsten'
const MEHRZAHL2 = 'Baum:Bäume, Haus:Häuser, Buch:Bücher, Apfel:Äpfel, Maus:Mäuse, Zahn:Zähne, Vogel:Vögel, Wald:Wälder, Schloss:Schlösser, Glas:Gläser, Stadt:Städte, Nacht:Nächte'
/** ich-Form heute, gestern, Partizip */
const VERGANGEN = 'helfe:half:geholfen, laufe:lief:gelaufen, gehe:ging:gegangen, schreibe:schrieb:geschrieben, lese:las:gelesen, sehe:sah:gesehen, nehme:nahm:genommen, gebe:gab:gegeben, finde:fand:gefunden, singe:sang:gesungen, trinke:trank:getrunken, schwimme:schwamm:geschwommen, spreche:sprach:gesprochen, komme:kam:gekommen, bleibe:blieb:geblieben, schlafe:schlief:geschlafen, fahre:fuhr:gefahren, trage:trug:getragen, fliege:flog:geflogen, denke:dachte:gedacht, bringe:brachte:gebracht, sitze:sass:gesessen, rufe:rief:gerufen, vergesse:vergass:vergessen'
const EINE = new Set(['Katze', 'Blume', 'Lampe', 'Insel', 'Maus', 'Stadt', 'Nacht'])
/** Diese Wörter gibt es, sie bedeuten aber etwas anderes: kein Tipp «sagt man nicht» */
const ECHT = new Set(['Glaser', 'Schlosser', 'Mauser'])
const teile = (t: string) => t.split(', ').map((x) => x.split(':').map((y) => y.split('/')))

function formen(s: Schwierigkeit): Roh[] {
  const z = zufallVon(9400 + s)
  const spielForm = (reihe: string[], richtig: string[], fehler: { wert: string; text: string }[], tipp: string, schwach?: string): SpracheSpiel => ({ art: 'sForm', reihe, richtig, fehler: fehler.filter((f) => !richtig.includes(f.wert)), tipp, ...(schwach ? { schwach } : {}) })
  const waehlen = (richtig: string, falsch: string[], reihe: string[]): ErkKarte => ({ titel: 'Welche Form klingt richtig?', auftrag: `Setze ein: «${reihe.join(', ')}». Was klingt richtig?`, bild: null, label: '', art: 'wahl', wahl: mische(z, [...new Set([richtig, ...falsch.filter((x) => x !== richtig)])]), richtig, tipp: 'Sprich die ganze Reihe laut.', loesung: `«${reihe.join(', ').replace('□', richtig)}»`, lob: `«${reihe.join(', ').replace('□', richtig)}»` })
  const muster = (spiel: SpracheSpiel, regel: string) => spielKarte('Zuerst ein ähnliches Wort', 'Welche Form fehlt?', spiel, regel)
  if (s === 3) {
    const l = teile(VERGANGEN).map(([[a], [b], [c]]) => ({ a, b, c }))
    const bau = ({ a, b, c }: (typeof l)[number]) => spielForm([`heute ${a} ich`, 'gestern □ ich'], [b], [{ wert: a, text: 'Das ist die Form für heute. Gesucht ist die Form für gestern.' }, { wert: c, text: `«${c}» steht mit «haben» oder «sein». Gesucht ist die Form ohne Hilfsverb.` }], 'Erzähle es so, als wäre es gestern passiert.', 'Dieses Verb bildet die Vergangenheit anders. Der Stamm verändert sich.')
    return l.map((v, i): Roh => {
      const m = l[(i + 7) % l.length], stamm = v.a.replace(/e$/, '')
      return {
        art: 'f3', frage: 'Welche Form fehlt? Schreibe sie in die Lücke.', weg: `heute ${v.a} ich, gestern ${v.b} ich.`, spiel: bau(v),
        hinweise: ['Sprich die Reihe laut. Was kommt in die Lücke?', 'Bei diesem Verb verändert sich in der Vergangenheit der Stamm.', `Eine ähnliche Reihe als Muster: heute ${m.a} ich, gestern ${m.b} ich.`],
        schritte: () => [muster(bau(m), `heute ${m.a} ich, gestern ${m.b} ich. Der Stamm verändert sich.`), waehlen(v.b, [`${stamm}${/[td]$/.test(stamm) ? 'e' : ''}te`, v.c], [`heute ${v.a} ich`, 'gestern □ ich'])],
      }
    })
  }
  const adj = teile(s === 1 ? STEIGERN : STEIGERN2), mz = teile(s === 1 ? MEHRZAHL : MEHRZAHL2)
  const umlaut = s === 2
  const bauA = ([[a], [b], c]: string[][], mitte: boolean): SpracheSpiel => mitte
    ? spielForm([a, '□', `am ${c[0]}`], [b], [{ wert: `${a}er`, text: `«${a}, ${a}er» passt hier nicht. Bei diesem Wort verändert sich mehr als die Endung.` }, { wert: a, text: 'Das ist die Grundform. Gesucht ist die Stufe dazwischen.' }], 'Vergleiche zwei Dinge: Das eine ist … als das andere.')
    : spielForm([a, b, 'am □'], c, [{ wert: `${a}sten`, text: `«am ${a}sten» sagt man nicht. Sprich die Reihe noch einmal laut.` }, { wert: b, text: 'Das ist die zweite Stufe. Gesucht ist die höchste.' }], 'Gesucht ist die höchste Stufe. Sie endet auf -sten.')
  const bauN = ([[a], [b]]: string[][]): SpracheSpiel => spielForm([`${EINE.has(a) ? 'eine' : 'ein'} ${a}`, 'viele □'], [b], [{ wert: a, text: 'Das ist die Einzahl. Gesucht ist die Form für mehrere.' }, ...['e', 'er', 's', 'en'].filter((x) => !ECHT.has(a + x)).map((x) => ({ wert: `${a}${x}`, text: `«viele ${a}${x}» sagt man nicht. ${umlaut ? 'Achte auch auf den Vokal in der Mitte.' : 'Versuche eine andere Endung.'}` }))], 'Stell dir mehrere davon vor. Wie sagst du dann?')
  return Array.from({ length: ANZAHL }, (_, i): Roh => {
    const k = Math.floor(i / 2), hint1 = 'Sprich die Reihe laut. Was kommt in die Lücke?'
    if (i % 2 === 0) {
      const x = adj[k], mitte = k % 2 === 1, m = adj[(k + 4) % adj.length], ziel = mitte ? x[1][0] : x[2][0], reihe = mitte ? [x[0][0], '□', `am ${x[2][0]}`] : [x[0][0], x[1][0], 'am □'], ganz = `${x[0][0]}, ${x[1][0]}, am ${x[2][0]}`, ganzM = `${m[0][0]}, ${m[1][0]}, am ${m[2][0]}`
      return {
        art: `f${s}a${mitte}`, frage: 'Welche Form fehlt? Schreibe sie in die Lücke.', weg: `${ganz}.`, spiel: bauA(x, mitte),
        hinweise: [hint1, mitte ? `Die zweite Stufe endet auf -er.${umlaut ? ' Oft verändert sich auch der Vokal.' : ''}` : 'Die höchste Stufe endet auf -sten.', `Eine ähnliche Reihe als Muster: ${ganzM}.`],
        schritte: () => [muster(bauA(m, mitte), `${ganzM}.`), waehlen(ziel, mitte ? [`${x[0][0]}er`, `${x[0][0]}sten`, `${x[0][0]}en`] : [`${x[0][0]}en`, x[1][0], ...(umlaut ? [`${x[0][0]}sten`] : [`${x[1][0]}en`])], reihe)],
      }
    }
    const x = mz[k], m = mz[(k + 5) % mz.length], a = x[0][0]
    return {
      art: `f${s}n`, frage: 'Welche Form fehlt? Schreibe sie in die Lücke.', weg: `Einzahl: ${EINE.has(a) ? 'eine' : 'ein'} ${a}, Mehrzahl: viele ${x[1][0]}.`, spiel: bauN(x),
      hinweise: [hint1, umlaut ? 'Gesucht ist die Mehrzahl. Der Vokal verändert sich dabei.' : 'Gesucht ist die Mehrzahl. Das Wort bekommt eine Endung.', `Ein ähnliches Beispiel: ${m[0][0]}, viele ${m[1][0]}.`],
      schritte: () => [muster(bauN(m), `Einzahl: ${EINE.has(m[0][0]) ? 'eine' : 'ein'} ${m[0][0]}, Mehrzahl: viele ${m[1][0]}.`), waehlen(x[1][0], [`${a}s`, `${a}en`, `${a}e`].filter((y) => y !== x[1][0] && !y.endsWith('ee') && !y.endsWith('eer') && !y.endsWith('een')).slice(0, 2).concat(a), ['viele □'])],
    }
  })
}

const ERZEUGER: Record<string, (s: Schwierigkeit) => Roh[]> = { 'wortarten1-sortieren': sortieren, 'wortarten1-kuckuck': kuckuck, 'wortarten1-probe': proben, 'wortarten1-form': formen, 'wortarten2-anmalen': satzAnmalen, 'wortarten2-fehler': fehlerjagd, 'wortarten2-verbteile': verbteile, 'wortarten2-grundform': grundform,
  'wortarten3-gemeint': gemeint, 'wortarten3-begleiter': begleiter, 'wortarten3-antippen': pronomenAntippen, 'wortarten3-sortieren': pronomenSortieren,
  'wortarten4-gleich': bleibtGleich, 'wortarten4-antippen': partikelnAntippen, 'wortarten4-verbinden': saetzeVerbinden, 'wortarten4-sortieren': partikelnSortieren,
  'wortarten5-anmalen': ganzerSatz, 'wortarten5-fehler': fehlerjagdFuenf, 'wortarten5-bauen': satzBauen, 'wortarten5-bauplan': bauplanWahl,
  'wortarten6-gross': grossKlein, 'wortarten6-gleich': gleichesWort, 'wortarten6-verwandeln': verwandeln, 'wortarten6-familie': wortfamilie,
  'wortarten7-doppel': doppelgaenger, 'wortarten7-dass': dasDass, 'wortarten7-unsinn': unsinn, 'wortarten7-raetsel': werBinIch }
export const WORTARTEN_VORLAGEN = Object.keys(ERZEUGER)
export const WORTARTEN_NAMEN: Record<string, string> = { 'wortarten1-sortieren': 'Wörter sortieren', 'wortarten1-kuckuck': 'Das Kuckucksei', 'wortarten1-probe': 'Die Probe machen', 'wortarten1-form': 'Form eintippen', 'wortarten2-anmalen': 'Satz anmalen', 'wortarten2-fehler': 'Fehlerjagd im Satz', 'wortarten2-verbteile': 'Alle Verbteile antippen', 'wortarten2-grundform': 'Grundform eintippen',
  'wortarten3-gemeint': 'Wer ist gemeint?', 'wortarten3-begleiter': 'Begleiter oder Stellvertreter?', 'wortarten3-antippen': 'Alle Pronomen antippen', 'wortarten3-sortieren': 'Pronomen sortieren',
  'wortarten4-gleich': 'Bleibt es immer gleich?', 'wortarten4-antippen': 'Alle Partikeln antippen', 'wortarten4-verbinden': 'Sätze verbinden', 'wortarten4-sortieren': 'Partikeln sortieren',
  'wortarten5-anmalen': 'Den ganzen Satz anmalen', 'wortarten5-fehler': 'Fehlerjagd mit fünf Farben', 'wortarten5-bauen': 'Satz bauen', 'wortarten5-bauplan': 'Welcher Satz passt zum Bauplan?',
  'wortarten6-gross': 'Gross oder klein?', 'wortarten6-gleich': 'Gleiches Wort, andere Wortart', 'wortarten6-verwandeln': 'Wort verwandeln', 'wortarten6-familie': 'Wortfamilie ergänzen',
  'wortarten7-doppel': 'Doppelgänger', 'wortarten7-dass': 'das oder dass?', 'wortarten7-unsinn': 'Unsinnssätze', 'wortarten7-raetsel': 'Wer bin ich?' }

const rohe = new Map<string, Roh>()
const fertig = new Map<string, Aufgabe[]>()
/** Alle Aufgaben einer Vorlage */
export const wortartenAufgaben = (vorlage: string): Aufgabe[] => sprachAufgaben(vorlage, 'd1', Number(vorlage[9]) as Aufgabe['stufe'], ERZEUGER[vorlage])
/** Macht aus den rohen Aufgaben fertige, samt Mitmach-Erklärung. Auch für die anderen Deutsch-Themen */
export function sprachAufgaben(vorlage: string, themaId: string, stufe: Aufgabe['stufe'], bau: (s: Schwierigkeit) => Roh[]): Aufgabe[] {
  const da = fertig.get(vorlage)
  if (da) return da
  const l = ([1, 2, 3] as Schwierigkeit[]).flatMap((schwierigkeit) => bau(schwierigkeit).map((r, i): Aufgabe => {
    const id = `${vorlage}-${schwierigkeit}-${i}`
    let k: ErkKarte[] | null = null
    rohe.set(id, { ...r, schritte: () => (k ??= r.schritte()) })
    return {
      id, vorlage, themaId, stufe, schwierigkeit, frage: r.frage, bild: r.bild ?? null, richtig: 0, hinweise: [...r.hinweise],
      ...(r.wahl ? { mischen: true, antworten: r.wahl.map((x, k) => (k ? x : { ...x, feedback: r.weg })) } : { mischen: false, spiel: r.spiel, antworten: [{ text: spielTextS(r.spiel!, spielLoesungS(r.spiel!)), feedback: r.weg }] }),
      erklaerung: { schritte: [{ titel: 'So geht es', text: r.weg, bild: null }], merke: r.hinweise[1], merkeBild: null, kontrolle: r.weg },
    }
  }))
  fertig.set(vorlage, l)
  return l
}
export const hatWortartenErklaerung = (a: Aufgabe) => rohe.has(a.id)
export const wortartenBauart = (a: Aufgabe) => `${a.vorlage}|${rohe.get(a.id)!.art}`
export function wortartenKarte(a: Aufgabe, titel: string, neu = false): ErkKarte {
  const r = a.antworten[a.richtig], x = neu ? { neu } : {}
  /* Gehört ein Bild zur Aufgabe, steht es auch hier: Ohne Bild ist die Frage nicht lösbar */
  const bild: ErkKarte['bild'] = a.bild?.svg ? { art: 'wortprobe', wort: '', satz: ['', ''], form: '', wortart: null, still: true, svg: a.bild.svg, alt: a.bild.alt } : null
  if (a.spiel) return { ...spielKarte(titel, a.frage, a.spiel as SpracheSpiel, r.feedback), ...(bild ? { bild } : {}), ...x }
  const wahl = a.antworten.map((y) => y.text)
  /* Die Karte «Neue Aufgabe» kommt ungemischt aus dem Vorrat */
  const plan = rohe.get(a.id)?.plan
  return { titel, auftrag: a.frage, bild: plan ? { art: 'bauplan', plan } : bild, label: '', art: 'wahl', wahl: a.richtig === 0 ? [...wahl].sort((p, q) => p.split('').reverse().join('').localeCompare(q.split('').reverse().join(''))) : wahl, richtig: r.text, tipp: a.hinweise[0], tippZu: (e) => a.antworten.find((y) => y.text === e && y !== r)?.feedback ?? a.hinweise[0], loesung: r.feedback, lob: r.feedback, ...x }
}
/** Mitmach-Erklärung: die Schritte zu dieser Aufgabe, am Schluss die Aufgabe selbst */
export const wortartenWeg = (a: Aufgabe): ErkKarte[] => [...rohe.get(a.id)!.schritte(), wortartenKarte(a, 'Deine Aufgabe')]
