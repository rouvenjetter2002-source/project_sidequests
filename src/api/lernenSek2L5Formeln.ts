/* 2. Sek, Lektion 5 «Klammern und binomische Formeln», Schritt 4: Formeln geschickt nutzen (nur mittel und schwer).
   (n+b)(n−b): Ein Streifen vom Rechteck wird umgelegt, es entsteht fast ein Quadrat, eine Ecke fehlt. (n−b)²: Zwei Streifen kommen weg, die Ecke war in beiden.
   Danach rechnet das Kind mit runden Zahlen im Kopf, zum Beispiel 19 ⋅ 21 = 400 − 1. Alle Zahlen hängen vom Kind ab. */
import type { KontrollAufgabe } from './lernenL1'
import { fallen, type Niveau, type Zufall } from './lernenSek2Basis'
import type { Rueckmeldung } from './lernenSek2L5'
import { buchstaben, satz, zeilen, type FelderAufgabe, type FelderPlan, type FelderStation, type FeldKarte } from './lernenSek2L5Klammer'
import type { AufgabeTeil } from './types'
import { tausender } from './zahlAnzeige'

/* ---------- Bilder ---------- */
/** Rechteck L+b lang und L−b breit. ort: Hier liegt der Streifen, der am Ende abgeschnitten wird */
export interface StreifenBild { art: 'streifen'; L: string; b: number; ort: 'ende' | 'unten' | 'links'; /** Steht in der fehlenden Ecke */ ecke?: string; term?: string; wert?: string }
/** Quadrat mit der Seite L, von dem zwei Streifen wegkommen. zurueck: Die Ecke ist wieder da */
export interface EckeBild { art: 'ecke'; L: string; b: number; weg: [boolean, boolean]; zurueck?: boolean; term?: string; wert?: string }
export type FormelBilder = StreifenBild | EckeBild
export const streifen = (L: string, b: number, ort: StreifenBild['ort'], mehr: Partial<StreifenBild> = {}): StreifenBild => ({ art: 'streifen', L, b, ort, ...mehr })
/** So sieht das Quadrat aus, wenn diese Streifen weg sind */
export const eckeBild = (L: string, b: number, weg: [boolean, boolean]): EckeBild => ({ art: 'ecke', L, b, weg, term: `${L}²${weg.filter((x) => x).map(() => `−${b}${L}`).join('')}`, ...(weg[0] && weg[1] ? { wert: 'Die Ecke ist jetzt doppelt weg.' } : {}) })

/* ---------- Terme ---------- */
type Fallen = [string, string][]
export const paarText = (L: string, b: number) => `(${L}+${b})(${L}−${b})`
export const paarTerm = (L: string, b: number) => `${L}²−${b * b}`
export const minusText = (L: string, b: number) => `(${L}−${b})²`
export const minusTerm = (L: string, b: number) => `${L}²−${2 * b}${L}+${b * b}`
const ohneDoppelte = (l: Fallen, richtig: string) => l.filter(([x], i) => x !== richtig && l.findIndex(([y]) => y === x) === i)
const eckeGross = (b: number) => `Die Ecke ist ${b} lang und ${b} breit. Wie gross ist ihre Fläche?`
export const paarFallen = (L: string, b: number): Fallen => ohneDoppelte([
  [`${L}²+${b * b}`, 'Im Quadrat fehlt eine Ecke. Zählst du sie dazu, oder ziehst du sie ab?'], [`${L}²`, 'Das ist das ganze Quadrat. Eine Ecke fehlt noch.'],
  [`${L}²−${2 * b}`, eckeGross(b)], [`${L}²−${b}`, eckeGross(b)], [`${L}²−${2 * b}${L}−${b * b}`, 'Der Streifen wird nur umgelegt. Er geht nicht verloren.'], [`${L}²+${2 * b}${L}−${b * b}`, 'Der Streifen wird nur umgelegt. Es kommt nichts dazu.'],
], paarTerm(L, b))
export const minusFallen = (L: string, b: number): Fallen => ohneDoppelte([
  [`${L}²−${b * b}`, `Rechne beide Terme für ${L} = 10 aus. Sind sie gleich gross?`], [`${L}²−${2 * b}${L}−${b * b}`, 'Die Ecke war doppelt weg. Zählst du sie dazu, oder ziehst du sie ab?'],
  [`${L}²−${b}${L}+${b * b}`, 'Es kommen zwei Streifen weg, nicht nur einer.'], [`${L}²+${2 * b}${L}+${b * b}`, 'Die Streifen kommen nicht dazu. Sie kommen weg.'],
  [`${L}²−${2 * b}${L}`, 'Die Ecke war in beiden Streifen. Was musst du mit ihr noch tun?'], [`${L}²−${2 * b}${L}+${2 * b}`, eckeGross(b)], [`${L}²+${b * b}`, 'Wo sind die beiden Streifen geblieben?'],
], minusTerm(L, b))

/* ---------- Kopfrechnen mit runden Zahlen ---------- */
/** plus: (rund+b)², minus: (rund−b)², paar: (rund−b)(rund+b) */
export interface Kopf { form: 'plus' | 'minus' | 'paar'; rund: number; b: number }
const zahlVon = (k: Kopf) => (k.form === 'plus' ? k.rund + k.b : k.rund - k.b)
export const kopfText = (k: Kopf) => (k.form === 'paar' ? `${k.rund - k.b} ⋅ ${k.rund + k.b}` : `${zahlVon(k)}²`)
export const kopfWert = (k: Kopf) => (k.form === 'paar' ? k.rund ** 2 - k.b ** 2 : zahlVon(k) ** 2)
const T = tausender
/** Zahlen für die leeren Felder der Reihe nach */
export const kopfLoesung = (k: Kopf): number[] => (k.form === 'paar' ? [k.rund, k.b, k.rund ** 2, k.b ** 2, kopfWert(k)] : [k.rund, k.b, k.rund ** 2, 2 * k.rund * k.b, k.b ** 2, kopfWert(k)])
/** Zeilen aus Text und Feldern: Eine Zahl i ist das Feld i, −1−i zeigt nochmals, was in Feld i steht */
export function kopfReihen(k: Kopf): (string | number)[][] {
  if (k.form === 'paar') return [[`${kopfText(k)} =`], ['(', 0, '−', 1, ')(', -1, '+', -2, ')'], ['=', 2, '−', 3], ['=', 4]]
  return [[`${kopfText(k)} = (`, 0, k.form === 'plus' ? '+' : '−', 1, ')²'], ['=', 2, k.form === 'plus' ? '+' : '−', 3, '+', 4], ['=', 5]]
}
export const kopfZeilen = (k: Kopf): string[] => { const { rund: r, b } = k, z = k.form === 'plus' ? '+' : '−'; return k.form === 'paar' ? [`${kopfText(k)} = (${r}−${b})(${r}+${b})`, `= ${T(r * r)} − ${b * b}`, `= ${T(kopfWert(k))}`] : [`${kopfText(k)} = (${r}${z}${b})²`, `= ${T(r * r)} ${z} ${2 * r * b} + ${b * b}`, `= ${T(kopfWert(k))}`] }
/** Rückmeldung zum ersten falschen Feld. null: alles richtig */
export function kopfTipp(e: number[], k: Kopf): Rueckmeldung | null {
  const { rund, b, form } = k, l = kopfLoesung(k), i = l.findIndex((x, j) => x !== e[j]), paar = form === 'paar', zahl = zahlVon(k)
  if (i < 0) return null
  if (i < 2) {
    if (e[0] > 0 && e[1] > 0 && !paar && (form === 'plus' ? e[0] + e[1] : e[0] - e[1]) === zahl) return { text: 'Das stimmt. Mit der nächsten runden Zahl rechnest du aber leichter.', kurz: true }
    if (i === 0) return { text: paar ? 'Welche runde Zahl liegt genau in der Mitte der beiden Zahlen?' : `Welche runde Zahl liegt am nächsten bei ${zahl}?` }
    return { text: `Die runde Zahl stimmt. Wie weit ist ${zahl} von ihr entfernt?` }
  }
  if (i === 2) return { text: 'Das grosse Quadrat stimmt noch nicht. Multipliziere die runde Zahl mit sich selbst.' }
  if (i === l.length - 1) return { text: 'Alle Teile stimmen. Rechne sie noch einmal zusammen.' }
  if (!paar && i === 3) return { text: e[3] === rund * b ? 'Das ist erst eines der beiden Stücke.' : `Ein Stück ist ${rund} lang und ${b} breit. Wie gross sind zwei davon?` }
  return { text: `Das kleine Quadrat ist ${b} lang und ${b} breit. Wie gross ist seine Fläche?` }
}
const kopfFallen = (k: Kopf): [number, string][] => {
  const { rund: r, b } = k, w = r * r
  if (k.form === 'paar') return [[w, `Das ist ${r} ⋅ ${r}. Welches kleine Quadrat musst du noch abziehen?`], [w + b * b, 'Das kleine Quadrat fehlt in der Ecke. Zählst du es dazu, oder ziehst du es ab?'], [w - b, `Das kleine Quadrat ist ${b} lang und ${b} breit. Wie gross ist es?`], [w - 2 * b, `Das kleine Quadrat ist ${b} lang und ${b} breit. Wie gross ist es?`]]
  const v = k.form === 'plus' ? 1 : -1
  return [[w + v * b * b, 'Hier fehlen die beiden gleichen Stücke.'], [w + b * b, 'Hier fehlen die beiden gleichen Stücke.'], [w + v * r * b + b * b, 'Das Stück kommt zweimal vor.'], [w + v * 2 * r * b, 'Was machst du am Schluss mit dem kleinen Quadrat?'], [w - v * 2 * r * b + b * b, `Ist ${zahlVon(k)} grösser oder kleiner als ${r}? Prüfe das Zeichen in der Mitte.`], ...(v < 0 ? [[w - 2 * r * b - b * b, 'Die Ecke war doppelt weg. Zählst du sie dazu, oder ziehst du sie ab?'] as [number, string]] : [])]
}

/* ---------- Bausteine für Aufgaben ---------- */
type Mehr = { rede?: string; text?: string; hinweise?: string[] }
const HOCH = { hochzahl: true as const }
const paar = (L: string, b: number, bild: FelderAufgabe['bild'], mehr: Mehr = {}): FelderAufgabe => ({ art: 'term', ...HOCH, bild, geloest: bild.art === 'nurTerm' ? zeilen(`${paarText(L, b)} = ${paarTerm(L, b)}`) : streifen(L, b, 'unten', { ecke: String(b * b), term: `${paarText(L, b)} = ${paarTerm(L, b)}` }), text: `Schreibe ${paarText(L, b)} ohne Klammern, so kurz wie möglich.`, richtig: paarTerm(L, b), fallen: paarFallen(L, b), tipp: 'Wie gross ist das ganze Quadrat? Und wie gross ist die Ecke, die fehlt?', hinweise: ['Stell dir vor, der Streifen liegt an der langen Seite. Welche Figur ist es dann fast?', 'Nimm das ganze Quadrat und zieh die fehlende Ecke ab.'], danach: `${paarText(L, b)} = ${paarTerm(L, b)}`, ...mehr })
const minus = (L: string, b: number, bild: FelderAufgabe['bild'], mehr: Mehr = {}): FelderAufgabe => ({ art: 'term', ...HOCH, bild, geloest: bild.art === 'nurTerm' ? zeilen(`${minusText(L, b)} = ${minusTerm(L, b)}`) : { art: 'ecke', L, b, weg: [true, true], zurueck: true, term: `${minusText(L, b)} = ${minusTerm(L, b)}` }, text: `Schreibe ${minusText(L, b)} ohne Klammer, so kurz wie möglich.`, richtig: minusTerm(L, b), fallen: minusFallen(L, b), tipp: 'Beginne mit dem ganzen Quadrat. Was kommt weg, und was kommt wieder dazu?', hinweise: ['Wie gross ist das ganze Quadrat, und wie gross ist ein Streifen?', 'Nimm zwei Streifen weg. Die Ecke zählst du einmal wieder dazu.'], danach: `${minusText(L, b)} = ${minusTerm(L, b)}`, ...mehr })
const kopf = (k: Kopf, mehr: Mehr = {}): FelderAufgabe => ({ art: 'kopf', ...k, bild: zeilen(kopfText(k)), geloest: zeilen(...kopfZeilen(k)), text: `Rechne ${kopfText(k)} mit einer runden Zahl. Fülle alle Felder aus.`, tipp: '', hinweise: k.form === 'paar' ? ['Welche runde Zahl liegt genau zwischen den beiden Zahlen?', 'Rechne das grosse Quadrat aus und zieh das kleine Quadrat ab.'] : ['Welche runde Zahl liegt am nächsten?', `Rechne das grosse Quadrat, dann beide Stücke, dann das kleine Quadrat. Die Stücke ${k.form === 'plus' ? 'kommen dazu' : 'kommen weg'}.`], danach: `${kopfText(k)} = ${T(kopfWert(k))}`, ...mehr })
const imKopf = (k: Kopf, mehr: Mehr = {}): FelderAufgabe => ({ art: 'zahl', bild: zeilen(kopfText(k)), geloest: zeilen(...kopfZeilen(k)), text: `Rechne ${kopfText(k)} im Kopf.`, vor: 'Ergebnis: ', nach: '', richtig: kopfWert(k), fallen: fallen(kopfWert(k), kopfFallen(k)), tipp: 'Suche zuerst die runde Zahl. Welche Formel passt dazu?', hinweise: ['Welche runde Zahl hilft dir hier?', k.form === 'paar' ? 'Rechne das grosse Quadrat − das kleine Quadrat.' : 'Vergiss die beiden gleichen Stücke nicht.'], danach: `${kopfText(k)} = ${T(kopfWert(k))}`, ...mehr })

/* ---------- Zahlen ---------- */
const reihe = (von: number, bis: number) => Array.from({ length: bis - von + 1 }, (_, i) => von + i)
/** Breite vom Streifen im Bild: höchstens 6, damit er deutlich schmaler ist als das Quadrat */
const imBild = (r: Zufall) => r.mischen(reihe(2, 6))
const RUNDE = reihe(2, 9).map((x) => 10 * x)
const abstand = (niveau: Niveau) => (niveau === 'schwer' ? [1, 2, 3, 4] : [1, 2])

/* ═══════ Station 1: Streifen umlegen (dasselbe Rechteck wie in der Theorie) ═══════ */
function umlegen(r: Zufall, niveau: Niveau): FelderStation {
  const [L, M] = r.mischen(['a', 'x']), [b, b2] = imBild(r), [c, d] = r.mischen(reihe(2, 9).filter((x) => x !== b && x !== b2))
  const aufgaben: FelderAufgabe[] = [
    { art: 'umlegen', L: 'n', b, bild: streifen('n', b, 'ende'), geloest: streifen('n', b, 'unten', { ecke: '?' }), text: 'Schneide den Streifen am Ende ab. Leg ihn so hin, dass fast ein Quadrat entsteht. Zieh ihn oder tippe den Ort an.', tipp: '', hinweise: ['Beim Quadrat sind alle Seiten gleich lang. Welche Seite ist jetzt noch zu kurz?', 'Das Rechteck ist zu lang und zu wenig breit. Mach es mit dem Streifen breiter.'], danach: `Es ist fast ein Quadrat mit der Seite n. Eine Ecke fehlt.` },
    paar('n', b, streifen('n', b, 'unten', { ecke: '?' })),
    paar(L, b2, streifen(L, b2, 'ende'), { rede: `Das ist ein neues Rechteck. Es ist ${L}+${b2} lang und ${L}−${b2} breit. Leg den Streifen diesmal in Gedanken um.` }),
    paar(M, c, zeilen(paarText(M, c)), { rede: 'Jetzt gibt es kein Bild mehr.' }),
  ]
  if (niveau === 'schwer') {
    aufgaben.push({ art: 'klammern', L, p: d, q: -d, rede: 'Jetzt geht es zurück.', bild: zeilen(paarTerm(L, d)), geloest: zeilen(`${paarTerm(L, d)} = ${paarText(L, d)}`), text: `Schreibe ${paarTerm(L, d)} als zwei Klammern.`, tipp: '', hinweise: ['Wie lang ist die Seite vom kleinen Quadrat, das fehlt?', 'In einer Klammer steht ein +, in der anderen ein −.'], danach: `${paarTerm(L, d)} = ${paarText(L, d)}` })
    aufgaben.push(satz(streifen('n', b, 'unten', { ecke: String(b * b), term: `${paarText('n', b)} = ${paarTerm('n', b)}` }), `Warum gibt es in ${paarTerm('n', b)} keinen Teil mit n? Erkläre es in einem Satz.`, 'Der Streifen am Ende kommt weg und an der langen Seite wieder dazu, darum bleibt nur das Quadrat ohne die Ecke.', 'Hier siehst du noch einmal das erste Rechteck.'))
  }
  return { garten: { L: 'n', p: b, q: -b }, rede: `Das ist das Rechteck aus der Theorie. Es ist n+${b} lang und n−${b} breit.`, bildText: 'Ein Rechteck mit einem Streifen am Ende', aufgaben, lob: 'Merke dir: Grosses Quadrat − kleines Quadrat. Einen Teil mit dem Buchstaben gibt es nicht.' }
}

/* ═══════ Station 2: Ecke doppelt weg ═══════ */
function eckeDoppelt(r: Zufall, niveau: Niveau): FelderStation {
  const [L, M, N] = buchstaben(r), [b, b2] = imBild(r), [c, d] = r.mischen(reihe(3, 9).filter((x) => x !== b && x !== b2)), q = b * b
  const liste = r.mischen([minusTerm(M, c), `${M}²−${c * c}`, `${M}²−${2 * c}${M}−${c * c}`, `${M}²−${c}${M}+${c * c}`]), richtig = liste.indexOf(minusTerm(M, c)), wahl = { art: 'wahl' as const, zeilen: liste }
  const aufgaben: FelderAufgabe[] = [
    { art: 'weg', L, b, bild: eckeBild(L, b, [false, false]), geloest: { art: 'ecke', L, b, weg: [true, true], zurueck: true, term: `${L}²−${b}${L}−${b}${L}+${q}` }, text: 'Tippe beide Streifen an, dann sind sie weg. Die Ecke gehört zu beiden. Wie viel musst du wieder dazuzählen?', richtig: q, fallen: fallen(q, [[2 * b, eckeGross(b)], [b, eckeGross(b)], [4 * b, eckeGross(b)], [2 * q, 'Die Ecke ist nur einmal zu viel weg.']]), tipp: eckeGross(b), hinweise: ['Schau auf die Ecke. Wie oft hast du sie weggenommen?', 'Eine Ecke darfst du nur einmal wegnehmen. Wie lang und wie breit ist sie?'], danach: `Die Ecke ist ${b} ⋅ ${b} = ${q} gross. Sie kommt einmal zurück.` },
    minus(L, b, { art: 'ecke', L, b, weg: [true, true], zurueck: true, term: `${L}²−${b}${L}−${b}${L}+${q}` }, { text: `Übrig bleibt das Quadrat ${minusText(L, b)}. Schreibe es ohne Klammer, so kurz wie möglich.`, hinweise: ['Schau, was vom ganzen Quadrat weggekommen und was wieder dazugekommen ist.', `Fasse die beiden Teile mit ${L} zusammen.`] }),
    { art: 'wahl', rede: 'Hier siehst du vier Terme.', richtig, bild: wahl, geloest: { ...wahl, richtig }, tipps: liste.map((t) => (t === `${M}²−${c * c}` ? `Setze ${M} = 10 ein. Kommt bei beiden dasselbe heraus?` : t.endsWith(`−${c * c}`) ? 'Die Ecke war doppelt weg. Muss sie dazu oder noch einmal weg?' : 'Wie viele Streifen hast du weggenommen?')), text: `Welcher Term ist gleich gross wie ${minusText(M, c)}? Tippe ihn an.`, tipp: '', hinweise: ['Es kommen zwei gleiche Streifen weg. Bei welchen Termen stimmt die Mitte?', 'Die Ecke kommt einmal zurück. Welches Zeichen steht also vor der letzten Zahl?'], danach: `${minusText(M, c)} = ${minusTerm(M, c)}` },
    minus(N, niveau === 'schwer' ? d : b2, niveau === 'schwer' ? zeilen(minusText(N, d)) : { art: 'ecke', L: N, b: b2, weg: [false, false] }, { rede: niveau === 'schwer' ? 'Jetzt machst du alles ohne Bild.' : 'Das ist ein neues Quadrat. Nimm die Streifen diesmal in Gedanken weg.' }),
  ]
  if (niveau === 'schwer') aufgaben.push(satz({ art: 'ecke', L, b, weg: [true, true], zurueck: true, term: `${minusText(L, b)} = ${minusTerm(L, b)}` }, `Warum wird bei ${minusText(L, b)} am Schluss ${q} dazugezählt? Erkläre es in einem Satz.`, 'Die Ecke gehört zu beiden Streifen, darum ist sie doppelt weg und muss einmal zurückkommen.', 'Hier siehst du noch einmal das erste Quadrat.'))
  return { rede: `Dieses Quadrat hat die Seite ${L}. Es wird auf zwei Seiten um ${b} kleiner.`, bildText: 'Ein Quadrat mit zwei Streifen am Rand', aufgaben, lob: 'Merke dir: Zwei Streifen kommen weg, die Ecke kommt einmal zurück.' }
}

/* ═══════ Station 3: Welche Formel passt? ═══════ */
function welcheFormel(r: Zufall, niveau: Niveau): FelderStation {
  const [L] = buchstaben(r).filter((x) => x !== 'n'), [R, R2, ...andere] = r.mischen(RUNDE), b = r.wahl(abstand(niveau)), b2 = r.wahl(reihe(3, 9)), e = r.wahl(abstand(niveau))
  const zuordnen = (B: string, z: number, karten: [string, string, string], uebrig: string, tipps: [string, string, string], mehr: Mehr): FelderAufgabe => ({ art: 'zuordnen', karten: r.mischen([...karten.map((text, i): FeldKarte => ({ text, ziel: i, tipp: tipps[i] })), { text: uebrig, ziel: -1, tipp: '' }]), bild: { art: 'rechtecke', L: B, liste: [[z, z], [-z, -z], [z, -z]], titel: [`(${B}+${z})²`, minusText(B, z), paarText(B, z)] }, text: 'Zieh jede Karte zu ihrer Formel oder tippe Karte und Formel an. Eine Karte bleibt übrig.', tipp: '', hinweise: [], danach: `Übrig bleibt ${uebrig}.`, ...mehr })
  const c = r.wahl(reihe(2, 4)), schief: Kopf & { d: number } = { form: 'paar', rund: andere[0], b: c, d: r.wahl(reihe(1, 5).filter((x) => x !== c)) }
  const gut = andere.slice(1, 4).map((x, i): Kopf => ({ form: 'paar', rund: x, b: ((c + i) % 4) + 1 })), falsch = `${schief.rund - c} ⋅ ${schief.rund + schief.d}`
  const liste = r.mischen([falsch, ...gut.map(kopfText)]), richtig = liste.indexOf(falsch), wahl = { art: 'wahl' as const, zeilen: liste }, k: Kopf = { form: 'paar', rund: R2, b: e }
  const aufgaben: FelderAufgabe[] = [
    zuordnen('n', b, [`${R + b}²`, `${R - b}²`, `${R - b} ⋅ ${R + b}`], `${R} ⋅ ${R + b}`, [`Hier wird eine Zahl mit sich selbst multipliziert. Sie ist grösser als ${R}.`, `Hier wird eine Zahl mit sich selbst multipliziert. Sie ist kleiner als ${R}.`, `Hier sind es zwei verschiedene Zahlen, gleich weit von ${R} entfernt.`], { hinweise: [`Setze ${R} für n ein. Was steht dann in jeder Klammer?`, 'Bei einer Hochzahl kommt dieselbe Zahl zweimal vor. Bei zwei Klammern sind die Zahlen verschieden.'] }),
    zuordnen(L, b2, [`${L}²+${2 * b2}${L}+${b2 * b2}`, minusTerm(L, b2), paarTerm(L, b2)], `${L}²+${b2 * b2}`, ['Hier kommen zwei gleiche Stücke und ein kleines Quadrat dazu.', 'Hier kommen zwei Streifen weg. Die Ecke kommt einmal zurück.', 'Hier wird ein Streifen umgelegt. Am Schluss fehlt nur eine Ecke.'], { rede: 'Jetzt stehen auf den Karten Terme ohne Klammern.', hinweise: ['Schau zuerst auf die Mitte. Kommt etwas dazu, kommt etwas weg, oder fehlt die Mitte?', 'Denk an die Bilder mit den Streifen und der Ecke.'] }),
    { art: 'wahl', rede: 'Eine runde Zahl genau in der Mitte macht das Rechnen leicht. Das geht aber nicht immer.', richtig, bild: wahl, geloest: { ...wahl, richtig }, tipps: liste.map(() => 'Hier liegt eine runde Zahl genau in der Mitte. Suche weiter.'), text: 'Bei welcher Rechnung liegt keine runde Zahl genau in der Mitte? Tippe sie an.', tipp: '', hinweise: ['Suche bei jeder Rechnung die runde Zahl dazwischen.', 'Sind beide Zahlen gleich weit von der runden Zahl entfernt?'], danach: `Bei ${falsch} ist ${schief.rund - c} um ${c} kleiner als ${schief.rund}, aber ${schief.rund + schief.d} um ${schief.d} grösser.` },
    { art: 'zahl', bild: zeilen(paarText('n', e), kopfText(k)), geloest: zeilen(`${kopfText(k)} = (${R2}−${e})(${R2}+${e})`), text: `Du rechnest ${kopfText(k)} mit der Formel ${paarText('n', e)}. Welche Zahl ist n?`, vor: 'n = ', nach: '', richtig: R2, fallen: fallen(R2, [[R2 - e, 'Das ist eine der beiden Zahlen. Gesucht ist die Zahl in der Mitte.'], [R2 + e, 'Das ist eine der beiden Zahlen. Gesucht ist die Zahl in der Mitte.'], [2 * R2, 'Das sind beide Zahlen zusammen. Gesucht ist die Mitte.'], [e, 'So weit sind die beiden Zahlen von n entfernt.']]), tipp: 'Welche runde Zahl liegt genau in der Mitte?', hinweise: ['In einer Klammer wird etwas dazugezählt, in der anderen gleich viel abgezogen.', 'Suche die runde Zahl genau in der Mitte.'], danach: `n = ${R2}, denn ${R2} − ${e} = ${R2 - e} und ${R2} + ${e} = ${R2 + e}.` },
  ]
  if (niveau === 'schwer') aufgaben.push(satz(zeilen(kopfText(k)), `Woran erkennst du, dass die Formel ${paarText('n', e)} zu ${kopfText(k)} passt? Erkläre es in einem Satz.`, `Beide Zahlen sind gleich weit von ${R2} entfernt, eine ist kleiner und eine ist grösser.`))
  return { rede: `Diese drei Formeln helfen dir beim Rechnen. Für n nimmst du hier ${R}.`, bildText: 'Drei Formeln mit Platz für je eine Karte', aufgaben, lob: 'Merke dir: Suche zuerst die runde Zahl. Dann siehst du, welche Formel passt.' }
}

/* ═══════ Station 4: Im Kopf ═══════ */
function imKopfStation(r: Zufall, niveau: Niveau): FelderStation {
  const R = r.mischen(RUNDE), d = (i: number) => { const l = abstand(niveau); return l[(start + i) % l.length] }, start = r.wahl([0, 1, 2, 3])
  const k = (form: Kopf['form'], i: number): Kopf => ({ form, rund: R[i], b: d(i) }), [f1, f2] = r.mischen<'plus' | 'minus'>(['plus', 'minus'])
  const aufgaben: FelderAufgabe[] = [
    kopf(k(f1, 0)), kopf(k(f2, 1), { rede: f2 === 'plus' ? 'Diese Zahl ist etwas grösser als die runde Zahl.' : 'Diese Zahl ist etwas kleiner als die runde Zahl.' }), kopf(k('paar', 2), { rede: 'Jetzt sind es zwei verschiedene Zahlen.' }),
    imKopf(k('paar', 3), { rede: 'Jetzt machst du alles in einem Schritt.' }),
  ]
  if (niveau === 'schwer') aufgaben.push(imKopf(k(f1, 4)), satz(zeilen(...kopfZeilen(k('paar', 3))), `Warum ist ${kopfText(k('paar', 3))} etwas kleiner als ${R[3]} ⋅ ${R[3]}? Erkläre es in einem Satz.`, `Beim Umlegen entsteht das Quadrat von ${R[3]}, aber eine kleine Ecke fehlt.`, 'Schau noch einmal auf diese Rechnung.'))
  return { rede: 'Mit den Formeln rechnest du grosse Aufgaben im Kopf. Zuerst zerlegst du die Zahl, dann rechnest du.', bildText: 'Eine Rechnung zum Zerlegen', aufgaben, lob: 'Merke dir: Zuerst zerlegen, dann rechnen. Mit runden Zahlen geht es im Kopf.' }
}

export const STATIONEN_FORMELN: FelderPlan[] = [
  { id: 'kb1', titel: 'Streifen umlegen', bau: umlegen },
  { id: 'kb2', titel: 'Ecke doppelt weg', bau: eckeDoppelt },
  { id: 'kb3', titel: 'Welche Formel passt?', bau: welcheFormel },
  { id: 'kb4', titel: 'Im Kopf', bau: imKopfStation },
]
export const ZIEL_FORMELN = 'tv-6-2-formeln'
export const MERKSATZ_FORMELN = 'Sind zwei Zahlen gleich weit von einer runden Zahl entfernt, rechnest du die runde Zahl im Quadrat und ziehst das kleine Quadrat ab.'

/* ═══════ Lernkontrolle (nur mittel und schwer) ═══════ */
export function kontrolleFormelnNutzen(niveau: Niveau, nr: number): KontrollAufgabe[] {
  if (niveau === 'leicht') return []
  /* Jeder Platz in der Klasse bekommt andere Zahlen */
  const paare = <A, B>(x: A[], y: B[]) => x.flatMap((p) => y.map((q): [A, B] => [p, q])), b1 = reihe(2, 9), i = nr % 8, weiter = 1 + (Math.floor(nr / 24) % 7), b = b1[i], b2 = b1[(i + weiter) % 8], j = Math.floor(nr / 8) % 3, L = ['x', 'a', 'n'][j], M = ['a', 'n', 'x'][j]
  const alle = paare(RUNDE, abstand(niveau)), m = alle.length, z = alle[nr % m], y = alle[(nr + 3 + 2 * (Math.floor(nr / m) % 5)) % m]
  const alsFehler = (l: [string | number, string][]) => l.map(([antwort, text]) => ({ antwort: String(antwort), text }))
  const eins = (frage: string, richtig: string, fehler: Fallen, hinweise: string[]): AufgabeTeil => ({ frage: `Multipliziere aus: ${frage}. Eine Hochzahl tippst du mit ^, zum Beispiel x^2 für x².`, art: 'term', kurz: true, etikett: 'Term:', richtig, hinweise, fehler: alsFehler(fehler) })
  const rechne = (k: Kopf): AufgabeTeil => ({ frage: `Rechne geschickt: ${kopfText(k).replaceAll(' ', '\u00a0')}`, art: 'zahl', etikett: 'Ergebnis:', richtig: String(kopfWert(k)), hinweise: k.form === 'paar' ? ['Welche runde Zahl liegt genau in der Mitte?', 'Rechne das grosse Quadrat − das kleine Quadrat.', `Beginne mit ${k.rund} ⋅ ${k.rund}. Das kleine Quadrat hat die Seite ${k.b}.`] : ['Welche runde Zahl liegt am nächsten?', 'Es gibt ein grosses Quadrat, zwei gleiche Stücke und ein kleines Quadrat.', `Beginne mit ${k.rund} ⋅ ${k.rund}. Ein Stück ist ${k.rund} lang und ${k.b} breit.`], fehler: alsFehler(Object.entries(fallen(kopfWert(k), kopfFallen(k)))) })
  return [
    { id: 'k7', station: 'kb1', lernziel: ZIEL_FORMELN, titel: 'Formeln mit Minus', teile: [
      eins(paarText(L, b), paarTerm(L, b), paarFallen(L, b), ['Stell dir ein Rechteck mit diesen Seiten vor. Leg den Streifen am Ende um.', 'Es entsteht fast ein Quadrat. Eine Ecke fehlt.', `Die Ecke ist ${b} lang und ${b} breit.`]),
      eins(minusText(M, b2), minusTerm(M, b2), minusFallen(M, b2), ['Wie viele Streifen kommen vom ganzen Quadrat weg?', 'Zwei Streifen kommen weg. Die Ecke kommt einmal zurück.', `Ein Streifen ist ${M} lang und ${b2} breit.`]),
    ] },
    { id: 'k8', station: 'kb4', lernziel: ZIEL_FORMELN, titel: 'Geschickt rechnen', teile: [rechne({ form: 'paar', rund: z[0], b: z[1] }), rechne({ form: nr % 2 ? 'plus' : 'minus', rund: y[0], b: y[1] })] },
  ]
}
