/* 3. Sek, Lektion 2 «Terme mit Brüchen», Schritt 4: Buchstabe im Nenner (nicht auf leicht).
   Kinder teilen sich 12 Franken: Jedes bekommt 12/n Franken. Der Nenner darf nie 0 werden. Gekürzt wird mit Karten: Gleiche Karten in Zähler und Nenner fallen weg. Alle Zahlen hängen vom Kind ab. */
import { bruchTermStatus } from './bruchTerm'
import type { KontrollAufgabe } from './lernenL1'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische, satz, terme, type BruchAufgabe, type BruchStation, type Mehr } from './lernenSek3L2'
import { hash, zufall } from './plaettchen'
import type { AufgabeTeil } from './types'

export const ZIEL_NENNER = 'tv-7-4-nenner'
export const MERKSATZ_NENNER = 'Der Nenner darf nie 0 werden. Steht ein Buchstabe im Nenner, bleibt er beim Kürzen dort stehen, ausser er kommt auch im Zähler als Faktor vor.'

/* ---------- Bilder ---------- */
/** Franken, gleichmässig auf Kinder verteilt. kinder 0: Alle Franken liegen noch da */
export interface FrankenBild { art: 'franken'; geld: number; kinder: number; /** Steht über den Kindern */ text?: string; /** Es kommt wirklich niemand: Das Geld bleibt liegen */ niemand?: boolean }
/** Zahlenstrahl: Eine Zahl wird für den Buchstaben eingesetzt, darunter steht, was der Nenner dann ist */
export interface StrahlBild { art: 'strahl'; titel: string; bis: number; an: number | null; rechnung: string; verboten?: boolean }
/** Zähler und Nenner als Karten. weg: Nummern der gestrichenen Karten */
export interface StreichBild { art: 'streichen'; titel: string; zaehler: string[]; nenner: string[]; wegZ: number[]; wegN: number[]; kurz?: string; notiz?: string }

/* ---------- Terme: 8a/(12a²) ---------- */
/** (z b hoch p) / (d b hoch q) */
export interface NTerm { z: number; d: number; p: number; q: number; b: string }
/** z / (a b − m): verboten ist die Zahl m : a */
export interface VerbotTerm { z: number; a: number; m: number; b: string }
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const HOCH = ['', '', '²', '³']
const stueck = (k: number, b: string, e: number) => (e ? `${k === 1 ? '' : k}${b}${HOCH[e]}` : String(k))
export const zaehlerText = (t: NTerm) => stueck(t.z, t.b, t.p)
const nennerInnen = (t: NTerm) => stueck(t.d, t.b, t.q)
export const nText = (t: NTerm) => (t.d === 1 && !t.q ? zaehlerText(t) : `${zaehlerText(t)}/${t.q && t.d > 1 ? `(${nennerInnen(t)})` : nennerInnen(t)}`)
export const teilerVon = (t: NTerm) => ggt(t.z, t.d)
export const nGekuerzt = (t: NTerm): NTerm => { const g = teilerVon(t), h = Math.min(t.p, t.q); return { ...t, z: t.z / g, d: t.d / g, p: t.p - h, q: t.q - h } }
const nennerV = (t: VerbotTerm) => `${t.a === 1 ? '' : t.a}${t.b}−${t.m}`
export const vText = (t: VerbotTerm) => `${t.z}/(${nennerV(t)})`
export const verboteneZahl = (t: VerbotTerm) => t.m / t.a
export const nennerRechnung = (t: VerbotTerm, x: number) => `${t.a > 1 ? `${t.a} ⋅ ` : ''}${x} − ${t.m} = ${t.a * x - t.m < 0 ? `−${t.m - t.a * x}` : t.a * x - t.m}`

/* ---------- Karten ---------- */
/** Zerlegt Zähler und Nenner: 12 wird zu 4 und 3, 4n zu 4 und n */
export function karten(t: NTerm, k: number): { zaehler: string[]; nenner: string[] } {
  const reihe = (x: number, e: number) => { const l = [...(x % k || k === 1 ? [x] : [k, x / k]).filter((y) => y > 1).map(String), ...Array.from({ length: e }, () => t.b)]; return l.length ? l : ['1'] }
  return { zaehler: reihe(t.z, t.p), nenner: reihe(t.d, t.q) }
}
/** Gleiche Karten, zu Paaren geordnet */
export function paareVon(z: string[], n: string[]): { wegZ: number[]; wegN: number[] } {
  const wegZ: number[] = [], wegN: number[] = []
  z.forEach((x, i) => { const j = n.findIndex((y, k) => y === x && x !== '1' && !wegN.includes(k)); if (j >= 0) { wegZ.push(i); wegN.push(j) } })
  return { wegZ, wegN }
}
export const streichBild = (t: NTerm, k: number, mehr: Partial<StreichBild> = {}): StreichBild => { const krumm = [t.z, t.d].find((x) => x % k); return { art: 'streichen', titel: nText(t), ...karten(t, krumm ? 1 : k), wegZ: [], wegN: [], ...(krumm ? { notiz: `${krumm} : ${k} geht nicht auf.` } : {}), ...mehr } }
export const gestrichen = (t: NTerm, mehr: Partial<StreichBild> = {}): StreichBild => { const g = teilerVon(t), l = karten(t, g); return streichBild(t, g, { ...paareVon(l.zaehler, l.nenner), kurz: `${nText(t)} = ${nText(nGekuerzt(t))}`, ...mehr }) }
export function nWeg(t: NTerm): string {
  const g = teilerVon(t), k = nGekuerzt(t), h = Math.min(t.p, t.q)
  return `${g > 1 ? `${t.z} : ${g} = ${k.z} und ${t.d} : ${g} = ${k.d}. ` : ''}${h ? `Ein ${t.b} im Zähler und ein ${t.b} im Nenner fallen zusammen weg. ` : ''}Also ist ${nText(t)} = ${nText(k)}.`
}

/* ---------- Rückmeldungen ---------- */
/** Vergleicht einen getippten Bruch mit dem gekürzten Term. null = richtig */
export function nennerTipp(t: NTerm, eingabe: string): string | null {
  const g = nGekuerzt(t), status = bruchTermStatus(eingabe, nText(g)), i = eingabe.lastIndexOf('/'), z = eingabe.slice(0, i), n = eingabe.slice(i + 1).replace(/[()]/g, ''), zahl = (x: string) => Number(/^\d+/.exec(x)?.[0] ?? 1), imNenner = g.q > 0
  if (status === 'richtig') return null
  if (status === 'ungekuerzt') return zahl(z) === t.z && zahl(n) === t.d ? 'Das ist noch der Bruch aus der Aufgabe. Was haben Zähler und Nenner gemeinsam?' : 'Das stimmt schon, aber es geht noch weiter. Suche, was Zähler und Nenner noch gemeinsam haben.'
  if (!`${z}${n}`.includes(t.b)) return `Der Buchstabe ${t.b} fehlt. Er fällt nur weg, wenn er in Zähler und Nenner gleich oft steht.`
  if (t.p && t.q && (z.includes(t.b) && n.includes(t.b) || imNenner !== n.includes(t.b))) return `Wo steht ${t.b} öfter, im Zähler oder im Nenner? Dort bleibt am Schluss eines übrig.`
  if (imNenner && !n.includes(t.b)) return `Das ${t.b} steht im Nenner. Wo steht es nach dem Kürzen?`
  if (zahl(z) === t.z) return 'Du hast nur den Nenner geteilt. Was passiert mit dem Zähler?'
  if (zahl(n) === t.d) return 'Du hast nur den Zähler geteilt. Was passiert mit dem Nenner?'
  return t.z - zahl(z) === t.d - zahl(n) || zahl(z) === t.z - t.d ? 'Beim Kürzen teilst du. Du ziehst nichts ab.' : 'Teile Zähler und Nenner durch dieselbe Zahl.'
}
/** nurKurz: Noch nicht zerlegt, das zählt nicht als Fehler */
export function streichTipp(t: NTerm, k: number, wegZ: number[], wegN: number[], eingabe: string): { text: string; nurKurz?: boolean } | null {
  if (k === 1 && teilerVon(t) > 1) return { text: 'Zerlege zuerst die Zahlen. Durch welche Zahl kannst du beide teilen?', nurKurz: true }
  if (t.z % k || t.d % k) return { text: 'Hier geht nicht alles auf. Die Zahl muss Zähler und Nenner teilen.' }
  const l = karten(t, k)
  if (paareVon(l.zaehler.filter((_, i) => !wegZ.includes(i)), l.nenner.filter((_, i) => !wegN.includes(i))).wegZ.length) return { text: 'Es gibt noch zwei gleiche Karten. Streiche sie.' }
  if (k !== teilerVon(t)) return { text: 'Das geht, aber es gibt eine grössere Zahl, die beide teilt.' }
  const s = nennerTipp(t, eingabe)
  return s === null ? null : { text: nGekuerzt(t).z === 1 && !nGekuerzt(t).p ? 'Schreibe auf, was übrig bleibt. Sind im Zähler alle Karten weg, bleibt dort eine 1.' : 'Schreibe nur auf, was nicht gestrichen ist. Was im Nenner steht, bleibt im Nenner.' }
}
export function verbotTipp(t: VerbotTerm, x: number): string | null {
  if (x === verboteneZahl(t)) return null
  return `Setze ${x} für ${t.b} ein. Wird der Nenner dann 0?`
}
export function frankenTipp(geld: number, zahlen: number[], werte: number[]): string | null {
  const i = zahlen.findIndex((z, k) => werte[k] !== geld / z)
  return i < 0 ? null : `Bei ${zahlen[i]} Kindern stimmt es noch nicht. Teile ${geld} Franken gleichmässig auf.`
}

/* ---------- Zahlen ---------- */
type Paar = [number, number]
const N = ([z, d]: Paar, b = 'n', p = 0, q = 1): NTerm => ({ z, d, p, q, b })
const kuerzbar = (von: number, bis: number, passt: (z: number, d: number) => boolean): Paar[] => { const l: Paar[] = []; for (let z = von; z <= bis; z++) for (let d = 2; d <= bis; d++) if (z !== d && ggt(z, d) > 1 && passt(z, d)) l.push([z, d]); return l }
/** 12/(4n): Der Nenner geht im Zähler auf. Abziehen gibt nie dasselbe wie teilen */
const GLATT = kuerzbar(6, 30, (z, d) => z % d === 0 && d <= 10 && z / d > 1 && z / d <= 9 && z - d !== z / d)
/** 10/(4n): Es bleibt auch im Nenner eine Zahl */
const RAUH = kuerzbar(4, 24, (z, d) => z % d > 0 && d % z > 0 && z / ggt(z, d) <= 9 && d / ggt(z, d) <= 9)
/** Einfache zum Streichen mit Karten */
const KARTEN = [...GLATT.filter(([z]) => z <= 24), ...RAUH.filter(([z, d]) => z <= 16 && d <= 16)]
const buchstaben = (r: Zufall) => r.mischen(['n', 'x', 'a'])
export const teiler = (g: number, bis = 12) => Array.from({ length: bis }, (_, i) => i + 1).filter((x) => g % x === 0)

/* ---------- Aufgaben ---------- */
const HILFE = ['Durch welche Zahl kannst du Zähler und Nenner beide teilen?', 'Teile beide durch diese Zahl. Der Buchstabe bleibt im Nenner.'], HILFE_QUADRAT = (b: string) => ['Was steht in Zähler und Nenner gleich? Schau auf die Zahlen und auf den Buchstaben.', `Teile zuerst die Zahlen. Streiche dann ein ${b} im Zähler und ein ${b} im Nenner.`]
const hilfe = (t: NTerm) => (t.p ? HILFE_QUADRAT(t.b) : HILFE)
const nenner = (t: NTerm, mehr: Mehr = {}): BruchAufgabe => ({ art: 'nenner', t, bild: terme(nText(t)), geloest: gestrichen(t), text: `Kürze ${nText(t)} so weit wie möglich.`, tipp: '', hinweise: hilfe(t), danach: nWeg(t), ...mehr })
const streichen = (t: NTerm, zerlegt: boolean, mehr: Mehr = {}): BruchAufgabe => ({
  art: 'streichen', t, ...(zerlegt ? { k: teilerVon(t) } : {}), bild: streichBild(t, zerlegt ? teilerVon(t) : 1), geloest: gestrichen(t), tipp: '',
  text: zerlegt ? 'Streiche gleiche Karten: Tippe eine im Zähler und eine im Nenner an. Schreibe dann, was bleibt.' : 'Zerlege beide Zahlen und streiche gleiche Karten. Schreibe dann, was bleibt.',
  hinweise: ['Eine Karte im Zähler und eine gleiche Karte im Nenner fallen zusammen weg.', zerlegt ? 'Schreibe die übrigen Karten dort hin, wo sie stehen: im Zähler oder im Nenner.' : 'Suche die grösste Zahl, die Zähler und Nenner teilt. Damit zerlegst du beide.'], danach: nWeg(t), ...mehr,
})
export const strahlBild = (t: VerbotTerm, an: number | null): StrahlBild => ({ art: 'strahl', titel: vText(t), bis: 10, an, rechnung: an === null ? '' : `Nenner: ${nennerRechnung(t, an)}`, ...(an === verboteneZahl(t) ? { verboten: true } : {}) })
const verbotWeg = (t: VerbotTerm) => `Für ${t.b} = ${verboteneZahl(t)} ist der Nenner 0: ${nennerRechnung(t, verboteneZahl(t))}. Durch 0 kann man nicht teilen.`
const HILFE_VERBOT = ['Durch welche Zahl kann man nie teilen?', 'Setze Zahlen ein und rechne nur den Nenner aus. Wann wird er 0?']
const verboten = (t: VerbotTerm, mehr: Mehr = {}): BruchAufgabe => ({ art: 'verboten', t, bild: strahlBild(t, null), geloest: strahlBild(t, verboteneZahl(t)), text: `Welche Zahl darfst du für ${t.b} nicht einsetzen? Tippe sie auf dem Zahlenstrahl an.`, tipp: '', hinweise: HILFE_VERBOT, danach: verbotWeg(t), ...mehr })
const verbotFallen = (t: VerbotTerm): [number, string][] => [[t.m, `Setze ${t.m} für ${t.b} ein. Wird der Nenner dann 0?`], [t.z, 'Das ist der Zähler. Nur der Nenner darf nicht 0 werden.'], [2 * t.m, `Setze ${2 * t.m} für ${t.b} ein. Wird der Nenner dann 0?`]]
const verbotZahl = (t: VerbotTerm, mehr: Mehr = {}): BruchAufgabe => ({ art: 'zahl', vor: `Verboten: ${t.b} = `, nach: '', richtig: verboteneZahl(t), fallen: fallen(verboteneZahl(t), verbotFallen(t)), bild: terme(vText(t)), geloest: strahlBild(t, verboteneZahl(t)), text: `Welche Zahl darf man in ${vText(t)} nicht einsetzen?`, tipp: 'Setze deine Zahl in den Nenner ein. Wird er dann 0?', hinweise: HILFE_VERBOT, danach: verbotWeg(t), ...mehr })

/* ═══════ Station 1: Franken verteilen (gleiche Geschichte wie die Theorie) ═══════ */
function frankenVerteilen(r: Zufall, niveau: Niveau): BruchStation {
  const [b, L] = buchstaben(r), G = r.mischen([12, 18, 20, 24]), geld = G[0], alle = teiler(geld).filter((x) => x > 1), zahlen = r.mischen(alle).slice(0, 4).sort((x, y) => x - y)
  const g2 = r.wahl([30, 36, 40, 42, 48]), k = r.wahl(teiler(g2, 10).filter((x) => x > 2 && x !== g2 / x)), [n1] = r.mischen(NAMEN)
  const tabelle: BruchAufgabe & { art: 'franken' } = { art: 'franken', geld, zahlen, b, bild: { art: 'franken', geld, kinder: 1 }, geloest: { art: 'franken', geld, kinder: zahlen.at(-1)!, text: `${geld}/${b}` }, text: `${b} Kinder teilen sich ${geld} Franken. Stelle die Zahl der Kinder ein und fülle die Tabelle aus.`, tipp: '', hinweise: ['Stelle zuerst die erste Zahl der Tabelle ein. Wie viele Franken liegen bei einem Kind?', `Der Term ${geld}/${b} bedeutet: ${geld} Franken geteilt durch die Zahl der Kinder.`], danach: `${zahlen.map((x) => `${geld} : ${x} = ${geld / x}`).join(', ')}.` }
  const immer: BruchAufgabe = { art: 'wahl', bild: { art: 'franken', geld, kinder: zahlen.at(-1)!, text: `${geld}/${b}` }, text: `Welcher Satz stimmt für ${geld}/${b} immer?`, tipp: '', hinweise: ['Vergleiche die erste und die letzte Zahl in deiner Tabelle.', 'Was passiert, wenn noch ein Kind dazukommt?'], danach: 'Je mehr Kinder teilen, desto weniger bekommt jedes.',
    ...mische(r, [{ text: `Je grösser ${b} ist, desto kleiner ist das Ergebnis.`, tipp: '' }, { text: `Je grösser ${b} ist, desto grösser ist das Ergebnis.`, tipp: 'Bekommt jedes Kind mehr, wenn mehr Kinder teilen?' }, { text: 'Das Ergebnis bleibt immer gleich.', tipp: 'Vergleiche zwei Zahlen aus deiner Tabelle.' }, { text: `Ist ${b} um 1 grösser, ist das Ergebnis um 1 kleiner.`, tipp: `Prüfe es: Rechne ${geld} : 1 und ${geld} : 2.` }]) }
  const null0: BruchAufgabe = { art: 'wahl', rede: 'Jetzt ein besonderer Fall: Es ist kein Kind da.', bild: { art: 'franken', geld, kinder: 0, niemand: true, text: `${geld} : 0` }, text: `Wie viel ist ${geld}/${b} für ${b} = 0?`, tipp: '', hinweise: ['Wie viel bekommt jedes Kind, wenn kein Kind da ist?', `Prüfe mit der Umkehrung: Welche Zahl gibt ⋅ 0 wieder ${geld}?`], danach: 'Durch 0 kann man nicht teilen.',
    ...mische(r, [{ text: 'Das geht nicht.', tipp: '' }, { text: 'Es ist 0.', tipp: `Prüfe es: 0 ⋅ 0 müsste dann ${geld} geben.` }, { text: `Es ist ${geld}.`, tipp: `So viel bekommt ein Kind, wenn es allein ist. Hier ist kein Kind da.` }, { text: 'Es ist 1.', tipp: `Prüfe es: 1 ⋅ 0 müsste dann ${geld} geben.` }]) }
  const suche: BruchAufgabe = { art: 'zahl', rede: 'Und jetzt umgekehrt: Du kennst das Ergebnis schon.', vor: `${L} = `, nach: '', bild: terme(`${g2}/${L} = ${g2 / k}`), geloest: terme(`${g2} : ${k} = ${g2 / k}`), text: `${L} Kinder teilen sich ${g2} Franken. Jedes bekommt ${g2 / k} Franken. Wie viele Kinder sind es?`, richtig: k, fallen: fallen(k, [[g2 / k, 'So viele Franken bekommt jedes Kind. Gesucht ist die Zahl der Kinder.'], [g2 - g2 / k, 'Die Franken werden verteilt, nicht abgezogen.']]), tipp: 'Teile das Geld durch deine Zahl. Bekommt jedes Kind so viel wie in der Aufgabe?', hinweise: ['Probiere eine Zahl aus. Bekommt jedes Kind zu viel oder zu wenig?', 'Überlege, wie oft der Betrag von einem Kind im ganzen Geld Platz hat.'], danach: `${g2} : ${k} = ${g2 / k}. Es sind ${k} Kinder.` }
  const aufgaben: BruchAufgabe[] = [tabelle, immer, null0, suche]
  if (niveau === 'schwer') aufgaben.push(satz(terme(`${geld}/${b}`, `${b}/${geld}`), `${n1} sagt: «${geld}/${b} und ${b}/${geld} sind dasselbe.» Was sagst du dazu? Schreibe einen Satz.`, `Das stimmt nicht, denn ${geld}/${b} wird kleiner, wenn ${b} grösser wird, und ${b}/${geld} wird grösser.`, `Hier hilfst du ${n1}.`))
  const w = r.wahl([[12, 4, 6], [12, 3, 6], [18, 3, 6], [20, 4, 5], [24, 4, 8], [24, 3, 6], [18, 2, 6], [20, 2, 5]]), k0 = r.wahl(GLATT.filter(([z, d]) => z === w[0] && d !== z / d && d <= 6))
  return { franken: { geld: w[0], wenig: w[1], viel: w[2], weg: r.wahl([2, 3, 4, 5].filter((x) => x !== w[1])), k: k0[1] }, rede: 'Hier bestimmst du, wie viele Kinder teilen.', bildText: 'Franken, die auf Kinder verteilt werden', aufgaben, lob: 'Merke dir: Je grösser der Nenner, desto kleiner das Ergebnis.' }
}

/* ═══════ Station 2: Verbotene Zahl ═══════ */
function verboteneStation(r: Zufall, niveau: Niveau): BruchStation {
  const [L, M, K] = buchstaben(r), x = r.mischen([1, 2, 3, 4, 5, 6, 7, 8, 9]), Z = () => r.wahl([10, 12, 14, 15, 16, 18, 20, 24]), E = (i: number, b: string): VerbotTerm => ({ z: Z(), a: 1, m: x[i], b })
  const D = (i: number, b: string): VerbotTerm => { const a = r.wahl([2, 3, 4, 5]), v = x.filter((y) => y > 1 && y !== a)[i]; return { z: Z(), a, m: a * v, b } }
  const a = E(0, L), c = D(1, K), v = x[3], z = Z()
  const welcher: BruchAufgabe = { art: 'wahl', rede: 'Schau genau, wo der Buchstabe steht.', bild: terme(`${M} = ${v}`), text: `Bei welchem Term darf man für ${M} die Zahl ${v} nicht einsetzen?`, tipp: '', hinweise: ['Es geht nur um den Nenner.', `Setze ${v} in jeden Nenner ein. Wo kommt 0 heraus?`], danach: `Bei ${z}/(${M}−${v}) wird der Nenner 0: ${v} − ${v} = 0.`,
    ...mische(r, [{ text: `${z}/(${M}−${v})`, tipp: '' }, { text: `(${M}−${v})/${z}`, tipp: 'Hier wird der Zähler 0, nicht der Nenner. Das ist erlaubt.' }, { text: `${z}/(${M}+${v})`, tipp: `Rechne den Nenner aus: ${v} + ${v} ist nicht 0.` }, { text: `${v}/${M}`, tipp: `Hier ist der Nenner dann ${v}. Durch ${v} kann man teilen.` }]) }
  const doppelt = 'Jetzt steht vor dem Buchstaben noch eine Zahl.'
  const aufgaben: BruchAufgabe[] = niveau === 'mittel' ? [verboten(a), verboten(E(1, M)), welcher, verbotZahl(E(2, K), { rede: 'Jetzt ohne Zahlenstrahl.' })]
    : [verboten(a), verboten(D(0, M), { rede: doppelt }), welcher, verbotZahl(c, { rede: 'Jetzt ohne Zahlenstrahl.' }), satz(terme(vText(c)), `Wie findest du bei ${vText(c)} die verbotene Zahl, ohne zu probieren? Erkläre es in einem Satz.`, `Der Nenner ist 0, wenn ${c.a}${c.b} gleich gross ist wie ${c.m}, also rechne ich ${c.m} : ${c.a} = ${verboteneZahl(c)}.`)]
  return { rede: 'Bei jedem dieser Terme gibt es eine Zahl, die man nicht einsetzen darf.', bildText: 'Ein Zahlenstrahl von 0 bis 10', aufgaben, lob: 'Merke dir: Setze den Nenner gleich 0. So findest du die verbotene Zahl.' }
}

/* ═══════ Station 3: Kürzen mit Buchstaben ═══════ */
function kuerzenMitBuchstaben(r: Zufall, niveau: Niveau): BruchStation {
  const [L, M, K] = buchstaben(r), g = r.mischen(GLATT.filter(([z]) => z <= 24)), k = r.mischen(KARTEN.filter((x) => x !== g[0])), s = r.mischen(RAUH)
  const selbst = 'Jetzt zerlegst du die Zahlen selbst.', ohne = 'Jetzt ohne Karten.', quadrat = `a² bedeutet a ⋅ a. Darum liegen dort zwei Karten mit a.`
  const t = N(r.wahl(RAUH.filter(([z, d]) => z <= 16 && d <= 16)), 'a', 1, 2)
  const aufgaben: BruchAufgabe[] = niveau === 'mittel' ? [streichen(N(g[0], L), true), streichen(N(k[0], M), false, { rede: selbst }), nenner(N(s[0], K), { rede: ohne }), nenner(N(s[1], L))]
    : [streichen(N(k[0], L === 'a' ? 'n' : L), false), streichen(t, true, { rede: quadrat }), nenner(N(s[0], 'x', 1, 2), { rede: ohne }), nenner(N(s[1], 'a', 2, 1)), satz(gestrichen(t), `Warum steht bei ${nText(t)} am Schluss noch ein a im Nenner? Erkläre es in einem Satz.`, 'Im Nenner stehen zwei a und im Zähler nur eines, darum bleibt nach dem Streichen im Nenner eines übrig.', 'Diesen Bruch hast du vorhin gekürzt.')]
  return { rede: 'Zähler und Nenner liegen hier als Karten da. Zwischen den Karten steht immer ⋅.', bildText: 'Ein Bruch aus Karten', aufgaben, lob: 'Merke dir: Nur gleiche Karten in Zähler und Nenner fallen zusammen weg.' }
}

/* ═══════ Station 4: Stimmt das? ═══════ */
const WAHR = 'Ja. Zähler und Nenner sind durch dieselbe Zahl geteilt.', INS_ZAEHLER = 'Nein. Der Buchstabe muss im Nenner bleiben.', ABGEZOGEN = 'Nein. Hier wurde abgezogen statt geteilt.', WEG = 'Nein. Der Buchstabe wurde vergessen.'
interface Behauptung { t: NTerm; text: string; art: 0 | 1 | 2 | 3; n: number }
/** Zahlen, bei denen beide Seiten für n eine ganze Zahl geben */
function behauptung(r: Zufall, art: Behauptung['art'], b: string, quadrat: boolean): Behauptung {
  const l = GLATT.flatMap(([z, d]) => [2, 3, 4, 5].filter((n) => z % (d * n) === 0 && (art !== 2 || ((z - d) % n === 0 && (z - d) / n !== z / d / n))).map((n) => ({ z, d, n })))
  const { z, d, n } = r.wahl(l), t = N([z, d], b, quadrat ? 1 : 0, quadrat ? 2 : 1), w = z / d
  return { t, n, art, text: [`${w}/${b}`, `${w}${b}`, `${z - d}/${b}`, String(w)][art] }
}
function stimmtDas(r: Zufall, niveau: Niveau): BruchStation {
  const B = buchstaben(r), namen = r.mischen(NAMEN), wert = (t: NTerm, n: number) => (t.z * n ** t.p) / (t.d * n ** t.q)
  const arten = r.mischen<Behauptung['art']>([0, 1, r.wahl<Behauptung['art']>([2, 3])]).slice(0, 3)
  const l = (niveau === 'mittel' ? r.mischen<Behauptung['art']>([r.wahl<Behauptung['art']>([1, 2, 3]), 0]) : arten).map((art, i) => behauptung(r, art, B[i], niveau === 'schwer' && i === 1))
  const seite = (x: Behauptung, i: number): BruchAufgabe[] => {
    const { t, n } = x, T = nText(t), richtig = wert(t, n), falsch = [t.z / t.d / n, (t.z / t.d) * n, (t.z - t.d) / n, t.z / t.d][x.art], name = namen[i], nennerW = t.d * n ** t.q
    const probe: BruchAufgabe = { art: 'werte', rede: `${name} behauptet: ${T} = ${x.text}`, bild: terme(), geloest: terme(`${T} = ${x.text}`), text: `Prüfe die Behauptung: Rechne beide Terme für ${t.b} = ${n} aus.`, tipp: '', hinweise: ['Setze die Zahl überall für den Buchstaben ein.', 'Rechne zuerst den ganzen Nenner aus. Teile dann.'], danach: richtig === falsch ? `Beide Male kommt ${richtig} heraus.` : `Es kommen ${richtig} und ${falsch} heraus.`,
      karten: [{ text: T, richtig, fallen: fallen(richtig, [[nennerW, 'Das ist erst der Nenner. Teile den Zähler noch durch diese Zahl.'], [(t.z / t.d) * n, `Rechne zuerst den ganzen Nenner aus, ${t.b} gehört dazu.`]]) }, { text: x.text, richtig: falsch, fallen: {} }] }
    const urteil: BruchAufgabe = { art: 'wahl', bild: terme(`${T} = ${x.text}`), text: `Stimmt die Behauptung von ${name}?`, tipp: '', hinweise: ['Schau, was bei deiner Probe herausgekommen ist.', 'Vergleiche Zähler und Nenner auf beiden Seiten. Steht der Buchstabe noch am gleichen Ort?'], danach: x.art ? `${T} ist nicht gleich ${x.text}.` : nWeg(t),
      ...mische(r, [WAHR, INS_ZAEHLER, ABGEZOGEN, WEG].map((text, k) => ({ text, tipp: k === x.art ? '' : k === 0 ? 'Bei deiner Probe kam nicht gleich viel heraus.' : x.art === 0 ? 'Bei deiner Probe kam gleich viel heraus. Teile Zähler und Nenner selbst.' : 'Ein Fehler ist da, aber ein anderer. Vergleiche die Terme genau.' }))) }
    return [probe, urteil, ...(x.art ? [nenner(t, { text: `Verbessere: Kürze ${T} richtig.` })] : [])]
  }
  const aufgaben = l.flatMap(seite), f = l.find((x) => x.art)!
  if (niveau === 'schwer') aufgaben.push(satz(terme(nText(f.t), f.text), `Wie zeigst du jemandem, dass ${nText(f.t)} und ${f.text} nicht gleich sind? Schreibe einen Satz.`, `Ich setze für ${f.t.b} eine Zahl ein, und es kommt nicht auf beiden Seiten gleich viel heraus.`, 'Eine dieser Behauptungen war falsch.'))
  return { rede: 'Andere Kinder haben auch gekürzt. Prüfe mit einer Zahl, ob es stimmt.', bildText: 'Eine Behauptung mit zwei Termen', aufgaben, lob: 'Merke dir: Mit einer einzigen Zahl kannst du zeigen, dass etwas falsch ist.' }
}

export const STATIONEN_NENNER = [
  { id: 'bn1', titel: 'Franken verteilen', bau: frankenVerteilen },
  { id: 'bn2', titel: 'Verbotene Zahl', bau: verboteneStation },
  { id: 'bn3', titel: 'Kürzen mit Buchstaben', bau: kuerzenMitBuchstaben },
  { id: 'bn4', titel: 'Stimmt das?', bau: stimmtDas },
]

/* ═══════ Lernkontrolle (nur mittel und schwer) ═══════ */
/** Typische falsche Brüche mit dem Tipp aus den Stationen */
export function falscheNenner(t: NTerm): { antwort: string; text: string }[] {
  const g = nGekuerzt(t), k = { ...g, p: g.q, q: g.p }
  return [k, { ...g, d: t.d }, { ...g, z: t.z }, { ...g, z: t.z - t.d, d: 1 }, { ...g, p: 0, q: 0 }].filter((x) => x.z > 0).map((x) => `${zaehlerText(x)}/${x.q && x.d > 1 ? `(${nennerInnen(x)})` : nennerInnen(x)}`).filter((x, i, a) => a.indexOf(x) === i).flatMap((antwort) => { const text = nennerTipp(t, antwort); return text && bruchTermStatus(antwort, nText(g)) === 'falsch' ? [{ antwort, text }] : [] })
}
export function kontrolleNenner(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L2N|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L2N#${samen}`) + platz, [L, M] = [['x', 'a'], ['a', 'n'], ['n', 'x']][nr % 3], schwer = niveau === 'schwer'
  const nimm = <X>(l: X[]) => { const m = r.mischen(l); return m[nr % m.length] }, alsFehler = (l: Record<number, string>) => Object.entries(l).map(([antwort, text]) => ({ antwort, text }))
  const teil = (t: NTerm): AufgabeTeil => ({ frage: `Kürze so weit wie möglich: ${nText(t)}`, art: 'term', bruch: true, etikett: 'Bruch:', richtig: nText(nGekuerzt(t)), tipp: 'Teile Zähler und Nenner durch dieselbe Zahl.', hinweise: [...hilfe(t), `Teile ${t.z} und ${t.d} durch ${teilerVon(t)}.`], fehler: falscheNenner(t) })
  const g = nimm(GLATT), s = nimm(RAUH), v = nimm([2, 3, 4, 5, 6, 7, 8, 9]), a = schwer ? nimm([2, 3, 4, 5].filter((x) => x !== v)) : 1, vt: VerbotTerm = { z: nimm([10, 14, 15, 16, 20, 25].filter((x) => x !== v)), a, m: a * v, b: M }
  const verbot: AufgabeTeil = { frage: `Welche Zahl darf man in ${vText(vt)} nicht einsetzen?`, art: 'zahl', etikett: `${M}:`, richtig: String(v), hinweise: [...HILFE_VERBOT, a > 1 ? `Wann ist ${a}${M} gleich gross wie ${vt.m}?` : 'Beginne mit einer kleinen Zahl und rechne den Nenner aus.'], fehler: [{ antwort: '0', text: 'Setze 0 für den Buchstaben ein. Wird der Nenner dann 0?' }, ...alsFehler(fallen(v, verbotFallen(vt)))] }
  const plus = nimm([1, 2, 3]), n0 = nimm([2, 3, 4, 5]), w = nimm([2, 3, 4, 5].filter((x) => x !== n0 && x !== n0 + plus)), z = w * (n0 + plus)
  const wert: AufgabeTeil = { frage: `Wie viel ist ${z}/(${L}+${plus}) für ${L} = ${n0}?`, art: 'zahl', etikett: 'Ergebnis:', richtig: String(w), hinweise: ['Wo steht der Buchstabe: im Zähler oder im Nenner?', 'Rechne zuerst den ganzen Nenner aus. Teile dann den Zähler durch diese Zahl.', `Beginne mit ${n0} + ${plus}.`], fehler: alsFehler(fallen(w, [[n0 + plus, 'Das ist erst der Nenner. Teile den Zähler noch durch diese Zahl.'], [z - n0 - plus, 'Der Bruchstrich bedeutet geteilt.'], [n0, 'Diese Zahl setzt du ein. Rechne dann den Nenner und den ganzen Term aus.'], [z / n0 + plus, 'Rechne zuerst den ganzen Nenner aus.'], [z / n0, `Im Nenner steht ${L}+${plus}, nicht nur ${L}.`]].filter(([x]) => Number.isInteger(x)) as [number, string][])) }
  return [
    { id: 'k7', station: 'bn3', lernziel: ZIEL_NENNER, titel: 'Buchstabe im Nenner', teile: [teil(N(g, L)), teil(schwer ? N(s, 'a', 1, 2) : N(s, M))] },
    { id: 'k8', station: 'bn2', lernziel: ZIEL_NENNER, titel: 'Verbotene Zahl', teile: [wert, verbot] },
  ]
}
