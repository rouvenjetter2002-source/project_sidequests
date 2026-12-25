/* 3. Sek, Lektion 2 «Terme mit Brüchen», Schritt 3: Zusammenfassen.
   Ein halbes Band und ein Viertel vom gleichen Band: Die Stücke sind verschieden gross. Zuerst schneidet das Kind alles in gleich grosse Stücke, dann zählt es sie zusammen. Alle Zahlen hängen vom Kind ab. */
import { bruchTermStatus } from './bruchTerm'
import { formelWert } from './formelUmstellen'
import type { KontrollAufgabe } from './lernenL1'
import { NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische, satz, terme, type BandBilder, type BruchAufgabe, type BruchStation, type Mehr } from './lernenSek3L2'
import { hash, zufall } from './plaettchen'
import type { AufgabeTeil } from './types'

export const ZIEL_ZUSAMMEN = 'tv-7-4-zusammen'
export const MERKSATZ_ZUSAMMEN = 'Mach zuerst die Nenner gleich. Dann zählst du nur die Zähler zusammen, der Nenner bleibt.'

/* ---------- Bilder ---------- */
/** Bänder von derselben Länge untereinander, von jedem ist ein Teil gefärbt. k: Alle Bänder sind in k gleich grosse Stücke geschnitten */
export interface PaarBild { art: 'paar'; laenge: string; baender: { c: number; d: number; text: string }[]; k?: number; /** Letztes Band: alle gefärbten Stücke zusammen, darunter dieser Text */ zusammen?: string }
/** Eine Flasche: Von oben her ist weg, was jemand getrunken hat. k: in k gleich grosse Teile geteilt */
export interface FlascheBild { art: 'flasche'; laenge: string; portionen: { c: number; d: number; name: string; text: string }[]; k?: number; rest: string }

/* ---------- Summen aus Brüchen: n/2 + n/3 − n/4 ---------- */
export interface Teil { c: number; d: number; minus?: boolean }
export interface Summe { b: string; teile: Teil[]; /** Vom Ganzen kommen alle Teile weg: n − n/2 − n/4 */ ganz?: boolean }
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const mitZahl = (c: number, b: string) => (c === 1 ? b : `${c}${b}`)
export const nennerVon = (s: Summe) => s.teile.reduce((n, t) => (n * t.d) / ggt(n, t.d), 1)
const vz = (s: Summe, t: Teil) => (s.ganz || t.minus ? -1 : 1)
/** Zähler beim gemeinsamen Nenner */
export const zaehlerVon = (s: Summe, N = nennerVon(s)) => (s.ganz ? N : 0) + s.teile.reduce((x, t) => x + (vz(s, t) * t.c * N) / t.d, 0)
export const teilText = (b: string, c: number, d: number) => `${mitZahl(c, b)}/${d}`
const kette = (s: Summe, teile: string[]) => teile.reduce((x, t, i) => (i || s.ganz ? `${x} ${vz(s, s.teile[i]) < 0 ? '−' : '+'} ${t}` : t), '')
export const summeText = (s: Summe) => `${s.ganz ? s.b : ''}${kette(s, s.teile.map((t) => teilText(s.b, t.c, t.d)))}`
export const ergebnis = (s: Summe) => teilText(s.b, zaehlerVon(s), nennerVon(s))
const erweitert = (s: Summe) => s.teile.map((t) => mitZahl((t.c * nennerVon(s)) / t.d, s.b))
export function summenWeg(s: Summe): string {
  const N = nennerVon(s), neu = erweitert(s), l = s.teile.flatMap((t, i) => (t.d === N ? [] : [`${teilText(s.b, t.c, t.d)} = ${neu[i]}/${N}`]))
  return `${[...(s.ganz ? [`Alles zusammen ist ${s.b} = ${N}${s.b}/${N}`] : []), ...l].join(', ')}. ${s.ganz ? `${N}${s.b}` : ''}${kette(s, neu)} = ${mitZahl(zaehlerVon(s), s.b)}, also ${ergebnis(s)}.`
}

/* ---------- Rückmeldungen ---------- */
export const VERSCHIEDEN = 'Die Stücke sind verschieden gross. Schneide sie zuerst gleich gross.'
const MEHR_STUECKE = 'Der Nenner stimmt. Schneidest du feiner, werden es aber auch mehr Stücke. Was heisst das für die Zähler?'
/** Vergleicht einen getippten Bruch mit dem Ergebnis. null = richtig. nurKurz: Der Wert stimmt, das zählt nicht als Fehler */
export function summenTipp(s: Summe, eingabe: string): { text: string; nurKurz?: boolean } | null {
  const status = bruchTermStatus(eingabe, ergebnis(s)), i = eingabe.lastIndexOf('/'), z = eingabe.slice(0, i), d = Number(eingabe.slice(i + 1)), N = nennerVon(s)
  if (status === 'richtig') return null
  if (status === 'ungekuerzt') return { text: 'Der Wert stimmt. Kürze jetzt noch so weit wie möglich.', nurKurz: true }
  if (!z.includes(s.b)) return { text: `Der Buchstabe ${s.b} gehört zum Zähler und bleibt stehen.` }
  const w = formelWert(z, { [s.b]: 1 }), wert = w === null ? null : w / d, summe = (l: Teil[]) => l.reduce((x, t) => x + t.c / t.d, 0), nah = (x: number) => wert !== null && Math.abs(wert - x) < 1e-9
  if (s.ganz && nah(summe(s.teile))) return { text: 'So viel ist schon weg. Gefragt ist, was noch übrig ist.' }
  if (s.teile.some((t) => t.minus) && nah(summe(s.teile))) return { text: 'Schau auf die Zeichen: Einmal wird abgezogen.' }
  if (d === s.teile.reduce((x, t) => x + t.d, 0)) return { text: VERSCHIEDEN }
  if (d === N && w !== null && Math.abs(w) === Math.abs(s.teile.reduce((x, t) => x + vz(s, t) * t.c, s.ganz ? 1 : 0))) return { text: MEHR_STUECKE }
  return { text: d === N ? 'Der Nenner stimmt. Prüfe noch einmal jeden Zähler einzeln.' : 'Suche zuerst einen Nenner, der für alle Brüche passt. Ändere dann die Zähler.' }
}
export function schnittTipp(s: Summe, k: number, eingabe: string): { text: string; nurKurz?: boolean } | null {
  if (k === 1) return { text: 'Schneide zuerst alle Bänder in gleich grosse Stücke.', nurKurz: true }
  const krumm = s.teile.find((t) => (t.c * k) % t.d)
  if (krumm) return { text: `Bei ${teilText(s.b, krumm.c, krumm.d)} hört die Farbe mitten in einem Stück auf. Schneide anders.` }
  const t = summenTipp(s, eingabe)
  return t && !t.nurKurz ? { text: 'Zähle nach: Wie viele Stücke hat ein ganzes Band? Wie viele Stücke sind zusammen gefärbt?' } : t
}
export function reihenTipp(s: Summe, m: number, zaehler: string[]): string | null {
  const fehlt = s.teile.find((t) => m % t.d), alle = s.teile.length > 2 ? 'allen Reihen' : 'beiden Reihen'
  if (fehlt) return `Die ${m} steht nicht in der ${fehlt.d}er-Reihe. Suche eine Zahl, die in ${alle} steht.`
  if (m !== nennerVon(s)) return `Das geht, aber es gibt eine kleinere Zahl, die auch in ${alle} steht.`
  const i = s.teile.findIndex((t, k) => normZ(zaehler[k] ?? '', s.b) !== mitZahl((t.c * m) / t.d, s.b))
  if (i < 0) return null
  const t = s.teile[i]
  return !(zaehler[i] ?? '').includes(s.b) ? `Beim ${i + 1}. Bruch fehlt im Zähler der Buchstabe ${s.b}.` : t.d === m ? `Der ${i + 1}. Bruch hat den Nenner ${m} schon. Was passiert dann mit dem Zähler?` : `Beim ${i + 1}. Bruch wird aus dem Nenner ${t.d} eine ${m}. Rechne beim Zähler dasselbe.`
}
/** «1n» ist «n», Leerzeichen zählen nicht */
export const normZ = (t: string, b: string) => { const x = t.replace(/\s+/g, '').toLowerCase(); return x === `1${b}` ? b : x }

/* ---------- Rechnung mit Lücken ---------- */
export interface Luecke { richtig: string; tipp: string }
/** Zeichen dazwischen als Text, Brüche als Zähler und Nenner. Eine Zahl ist die Nummer einer Lücke */
export type LueckenGlied = string | { z: string | number; n: string | number }

/* ---------- Zahlen ---------- */
interface Auswahl { /** Ein Nenner passt in den anderen */ passt: boolean; minus?: boolean; bis?: number }
const PLUS: Record<string, Teil[][]> = {}
/** Zwei Brüche, deren Ergebnis kleiner als das Ganze ist und sich nicht mehr kürzen lässt */
function zwei({ passt, minus = false, bis = 12 }: Auswahl): Teil[][] {
  return (PLUS[`${passt}${minus}${bis}`] ??= (() => {
    const l: Teil[][] = []
    for (let d = 2; d <= bis; d++) for (let e = 2; e <= bis; e++) for (let c = 1; c <= 4; c++) for (let f = 1; f <= 4; f++) {
      if (d === e || (d % e === 0 || e % d === 0) !== passt || c >= d || f >= e || ggt(c, d) > 1 || ggt(f, e) > 1 || (!minus && d > e)) continue
      const s: Summe = { b: 'n', teile: [{ c, d }, { c: f, d: e, ...(minus ? { minus } : {}) }] }, N = nennerVon(s), z = zaehlerVon(s)
      /* Der Rest ist nie gleich gross wie ein Teil, und wer nur die Zähler rechnet, trifft das Ergebnis nie zufällig */
      const rest = (N - z) / N, zufall = minus ? Math.abs(c - f) === z : rest === c / d || rest === f / e
      if (N <= bis && z > 0 && z < N && !zufall && ggt(z, N) === 1) l.push(s.teile)
    }
    return l
  })())
}
const DREI: Teil[][] = [[[1, 2], [1, 4], [1, 8]], [[1, 2], [1, 3], [1, 12]], [[1, 4], [1, 3], [1, 12]], [[1, 5], [1, 2], [1, 10]], [[1, 2], [1, 8], [1, 4]], [[1, 6], [1, 4], [1, 2]], [[1, 3], [1, 4], [1, 6]], [[1, 2], [1, 5], [1, 10]], [[1, 4], [1, 8], [1, 2]]].map((l) => l.map(([c, d]) => ({ c, d }))).filter((teile) => { const s = { b: 'n', teile }; return ggt(zaehlerVon(s), nennerVon(s)) === 1 })
const DREI_MINUS: Teil[][] = [[[1, 2], [1, 3], [1, 4]], [[1, 2], [1, 4], [1, 8]], [[1, 3], [1, 4], [1, 6]], [[1, 2], [1, 6], [1, 4]], [[1, 2], [1, 4], [1, 3]], [[2, 3], [1, 4], [1, 2]], [[1, 2], [2, 3], [1, 4]], [[3, 4], [1, 6], [1, 2]], [[2, 3], [1, 6], [1, 4]], [[3, 4], [1, 8], [1, 2]], [[2, 5], [1, 2], [1, 10]], [[1, 3], [1, 2], [1, 12]], [[5, 6], [1, 4], [1, 2]], [[2, 3], [1, 2], [1, 4]]].map((l) => l.map(([c, d], i) => ({ c, d, ...(i === 2 ? { minus: true } : {}) }))).filter((teile) => { const s = { b: 'n', teile }; return ggt(zaehlerVon(s), nennerVon(s)) === 1 })
const buchstaben = (r: Zufall) => r.mischen(['n', 'x', 'a'])

/* ---------- Aufgaben ---------- */
const HILFE = ['Haben alle Brüche denselben Nenner?', 'Suche einen Nenner, der für alle Brüche passt, und schreibe jeden Bruch neu. Der Nenner bleibt dann gleich.']
export const paarBild = (s: Summe, mehr: Partial<PaarBild> = {}): PaarBild => ({ art: 'paar', laenge: `${s.b} cm`, baender: s.teile.map((t) => ({ c: t.c, d: t.d, text: teilText(s.b, t.c, t.d) })), ...mehr })
const paarFertig = (s: Summe) => paarBild(s, { k: nennerVon(s), zusammen: ergebnis(s) })
const rechnungBild = (s: Summe) => terme(summeText(s), kette(s, s.teile.map((t) => teilText(s.b, (t.c * nennerVon(s)) / t.d, nennerVon(s)))), ergebnis(s))
const schnitt = (s: Summe, mehr: Mehr = {}): BruchAufgabe => ({
  art: 'schnitt', s, bild: paarBild(s), geloest: paarFertig(s), text: `Schneide beide Bänder so, dass alle Stücke gleich gross sind. Wie viel ist ${summeText(s)}?`, tipp: '',
  hinweise: ['Die Farbe darf nie mitten in einem Stück aufhören.', 'Der Nenner zählt die Stücke von einem ganzen Band, der Zähler alle gefärbten Stücke.'], danach: summenWeg(s), ...mehr,
})
const summe = (s: Summe, mehr: Mehr = {}, bild: BandBilder = terme(summeText(s))): BruchAufgabe => ({ art: 'summe', s, bild, geloest: bild.art === 'paar' ? paarFertig(s) : rechnungBild(s), text: `Fasse zusammen: ${summeText(s)}`, tipp: '', hinweise: HILFE, danach: summenWeg(s), ...mehr })
const reihen = (s: Summe, mehr: Mehr = {}): BruchAufgabe => ({
  art: 'reihen', s, bild: terme(), geloest: rechnungBild(s), text: `Welche Zahl steht zuerst in ${s.teile.length > 2 ? 'allen' : 'beiden'} Reihen? Tippe sie an. Schreibe dann ${s.teile.length > 2 ? 'alle' : 'beide'} Brüche mit diesem Nenner.`, tipp: '',
  hinweise: [`Lies die ${Math.max(...s.teile.map((t) => t.d))}er-Reihe von vorne. Welche Zahl kommt auch in der anderen Reihe vor?`.replace('der anderen Reihe', s.teile.length > 2 ? 'den anderen Reihen' : 'der anderen Reihe'), 'Was du mit dem Nenner rechnest, rechnest du auch mit dem Zähler.'], danach: s.teile.map((t) => (t.d === nennerVon(s) ? `${teilText(s.b, t.c, t.d)} bleibt.` : `${teilText(s.b, t.c, t.d)} = ${teilText(s.b, (t.c * nennerVon(s)) / t.d, nennerVon(s))}.`)).join(' '), ...mehr,
})
/** Welche Felder leer sind: erster und zweiter neuer Zähler (z), neue Nenner (n), Ergebnis (e: Zähler, m: Nenner), gegebener Zähler (g) */
function luecken(s: Summe, leer: string, mehr: Mehr = {}): BruchAufgabe {
  const N = nennerVon(s), l: Luecke[] = [], neu = erweitert(s), z = zaehlerVon(s)
  const feld = (an: boolean, richtig: string, tipp: string): string | number => { if (!an) return richtig; l.push({ richtig, tipp }); return l.length - 1 }
  const zeile = (f: (t: Teil, i: number) => LueckenGlied, davor: string[] = []): LueckenGlied[] => [...davor, ...s.teile.flatMap((t, i) => [...(i ? [vz(s, t) < 0 ? '−' : '+'] : []), f(t, i)])]
  const zeilen: LueckenGlied[][] = [
    zeile((t, i) => ({ z: feld(leer.includes('g') && i === 0, mitZahl(t.c, s.b), `Vergleiche mit der zweiten Zeile: Aus dem Nenner ${t.d} wurde ${N}. Rechne beim Zähler zurück.`), n: String(t.d) })),
    zeile((t, i) => ({ z: feld(leer.includes('z') && !(leer.includes('g') && i === 0), neu[i], t.d === N ? `Dieser Bruch hat den Nenner ${N} schon.` : `Aus dem Nenner ${t.d} wird ${N}. Rechne beim Zähler dasselbe.`), n: feld(leer.includes('n') && i === 1, String(N), 'In dieser Zeile haben alle Brüche denselben Nenner.') }), ['=']),
    ['=', { z: feld(leer.includes('e'), mitZahl(z, s.b), s.teile.some((t) => t.minus) ? 'Rechne nur mit den Zählern der zweiten Zeile. Achte auf das Zeichen.' : 'Zähle die beiden Zähler der zweiten Zeile zusammen.'), n: feld(leer.includes('m'), String(N), 'Die Grösse der Stücke ändert sich nicht mehr. Was heisst das für den Nenner?') }],
  ]
  return { art: 'luecken', b: s.b, zeilen, luecken: l, bild: terme(), text: 'Fülle die Lücken in der Rechnung aus.', tipp: '', hinweise: ['Vergleiche in jeder Zeile die Nenner mit der Zeile darüber.', 'In der zweiten Zeile sind alle Stücke gleich gross. Danach rechnest du nur noch mit den Zählern.'], danach: summenWeg(s), ...mehr }
}

/* ═══════ Station 1: Gleich grosse Stücke (gleiches Bild wie die Theorie) ═══════ */
function gleichGross(r: Zufall, niveau: Niveau): BruchStation {
  const [L] = r.mischen(['x', 'a']), p = r.mischen(zwei({ passt: true, bis: 10 })), f = r.mischen(zwei({ passt: false })), S = (teile: Teil[], b = 'n'): Summe => ({ b, teile })
  const ohne = 'Jetzt schneidest du nur in Gedanken.', schwieriger = 'Hier passt kein Nenner in den anderen.'
  const aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [schnitt(S(p[0])), schnitt(S(p[1])), summe(S(p[2]), { rede: ohne }, paarBild(S(p[2])))]
    : niveau === 'mittel' ? [schnitt(S(p[0])), schnitt(S(f[0]), { rede: schwieriger }), schnitt(S(f[1])), summe(S(p[1], L), { rede: ohne })]
      : [schnitt(S(f[0])), schnitt(S(f[1])), summe(S(f[2], L), { rede: ohne }), satz(paarFertig(S(f[0])), `Warum darf man bei ${summeText(S(f[0]))} nicht einfach die Nenner zusammenzählen? Erkläre es in einem Satz.`, 'Der Nenner sagt, wie gross die Stücke sind, und man kann nur gleich grosse Stücke zusammenzählen.', 'Schau noch einmal deine Bänder an.')]
  const [d, e] = r.wahl([[2, 4], [2, 8], [4, 8], [3, 9]])
  return { zusammen: { d, e, ...(niveau === 'leicht' ? {} : { fremd: r.wahl<[number, number]>([[2, 3], [3, 4], [2, 5]]) }) }, rede: 'Alle Bänder sind gleich lang, aber verschieden geschnitten. Du schneidest sie neu.', bildText: 'Bänder von gleicher Länge, von jedem ist ein Teil gefärbt', aufgaben, lob: 'Merke dir: Zusammenzählen kannst du nur gleich grosse Stücke.' }
}

/* ═══════ Station 2: Gemeinsamer Nenner ═══════ */
function gemeinsam(r: Zufall, niveau: Niveau): BruchStation {
  const [L, M, N] = buchstaben(r), p = r.mischen(zwei({ passt: true })), f = r.mischen(zwei({ passt: false })), S = (teile: Teil[], b: string): Summe => ({ b, teile }), d = r.wahl(DREI)
  const fertig = 'Beide Brüche haben jetzt denselben Nenner. Nun kannst du sie zusammenfassen.', selbst = 'Jetzt ohne die Reihen.'
  const aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [reihen(S(p[0], L)), summe(S(p[0], L), { rede: fertig }), reihen(S(p[1], M)), summe(S(p[2], N), { rede: selbst })]
    : niveau === 'mittel' ? [reihen(S(f[0], L)), summe(S(f[0], L), { rede: fertig }), reihen(S(f[1], M)), summe(S(f[2], N), { rede: selbst })]
      : [reihen(S(f[0], L)), summe(S(f[0], L), { rede: fertig }), reihen(S(d, M), { rede: 'Jetzt sind es drei Brüche.' }), summe(S(d, M)), satz(terme(summeText(S(f[1], N))), `Wie findest du bei ${summeText(S(f[1], N))} den kleinsten gemeinsamen Nenner? Erkläre es in einem Satz.`, `Ich suche die kleinste Zahl, die in der ${f[1][0].d}er-Reihe und in der ${f[1][1].d}er-Reihe steht, das ist ${nennerVon(S(f[1], N))}.`, 'Wähle hier selbst einen Nenner.')]
  return { rede: 'Statt zu schneiden kannst du auch rechnen. Die Reihen der Nenner helfen dir.', bildText: 'Zu jedem Nenner die Zahlen seiner Reihe', aufgaben, lob: 'Merke dir: Die erste gemeinsame Zahl ist der kleinste gemeinsame Nenner.' }
}

/* ═══════ Station 3: Rechnung ergänzen ═══════ */
function rechnungErgaenzen(r: Zufall, niveau: Niveau): BruchStation {
  const [L, M, N] = buchstaben(r), p = r.mischen(zwei({ passt: true })), pm = r.mischen(zwei({ passt: true, minus: true })), f = r.mischen(zwei({ passt: false })), fm = r.mischen(zwei({ passt: false, minus: true })), S = (teile: Teil[], b: string): Summe => ({ b, teile })
  const minus = 'Achte auf das Zeichen. Hier wird abgezogen.', selbst = 'Jetzt schreibst du die ganze Rechnung selbst. Tippe nur das Ergebnis ein.'
  const aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [luecken(S(p[0], L), 'ze'), luecken(S(pm[0], M), 'zem', { rede: minus }), summe(S(p[1], N), { rede: selbst })]
    : niveau === 'mittel' ? [luecken(S(f[0], L), 'zem'), luecken(S(fm[0], M), 'znem', { rede: minus }), summe(S(fm[1], N), { rede: selbst })]
      : [luecken(S(fm[0], L), 'znem', { rede: minus }), luecken(S(f[0], M), 'gzem', { rede: 'Hier fehlt schon in der ersten Zeile etwas.' }), summe(S(r.wahl(DREI_MINUS), N), { rede: 'Jetzt sind es drei Brüche. Rechne der Reihe nach.' }), satz(rechnungBild(S(fm[0], L)), 'Warum bleibt der Nenner in der letzten Zeile gleich? Erkläre es in einem Satz.', 'Alle Stücke sind gleich gross, und beim Zusammenfassen ändert sich nur ihre Anzahl.', 'Diese Rechnung hast du vorhin ergänzt.')]
  return { rede: 'Diese Rechnungen sind fast fertig. In der zweiten Zeile sind die Nenner schon gleich.', bildText: 'Eine Rechnung in drei Zeilen mit Lücken', aufgaben, lob: 'Merke dir: Sind die Nenner gleich, rechnest du nur noch mit den Zählern.' }
}

/* ═══════ Station 4: Wer bekommt wie viel? ═══════ */
const GETRAENKE = ['Saft', 'Wasser', 'Tee', 'Sirup']
const flasche = (s: Summe, namen: string[], mehr: Partial<FlascheBild> = {}): FlascheBild => ({ art: 'flasche', laenge: `${s.b} Liter`, portionen: s.teile.map((t, i) => ({ c: t.c, d: t.d, name: namen[i], text: teilText(s.b, t.c, t.d) })), rest: 'Rest: ?', ...mehr })
function verteilen(r: Zufall, niveau: Niveau): BruchStation {
  const B = buchstaben(r), N = r.mischen(NAMEN), G = r.mischen(GETRAENKE), p = r.mischen(zwei({ passt: true, bis: 10 })), f = r.mischen(zwei({ passt: false })), d = r.wahl(DREI)
  const geschichte = (teile: Teil[], i: number, teil: 'term' | 'weg' | 'rest'): BruchAufgabe => {
    const s: Summe = { b: B[i], teile }, g: Summe = { ...s, ganz: true }, n = N.slice(i * 2, i * 2 + teile.length), T = (t: Teil) => teilText(s.b, t.c, t.d), Nn = nennerVon(s), bild = flasche(s, n)
    const rede = `In einer Flasche sind ${s.b} Liter ${G[i]}. ${n.map((x, k) => (k === 0 ? `${x} trinkt ${T(teile[k])} Liter` : k === n.length - 1 ? `und ${x} ${T(teile[k])} Liter` : `, ${x} ${T(teile[k])} Liter`)).join(' ').replace(/ ,/g, ',')}.`
    if (teil === 'term') { const [x, y] = teile, falsch = `${mitZahl(x.c + y.c, s.b)}/${x.d + y.d}`
      return { art: 'wahl', rede, bild, text: 'Welcher Term sagt, wie viele Liter zusammen weg sind?', tipp: '', hinweise: ['Beide haben getrunken. Was heisst zusammen?', 'Die Teile sind verschieden gross. Darum bleiben es zuerst zwei Brüche.'], danach: `Zusammen weg sind ${summeText(s)} Liter.`,
        ...mische(r, [{ text: summeText(s), tipp: '' }, { text: summeText({ ...s, teile: [x, { ...y, minus: true }] }), tipp: 'Was beide getrunken haben, kommt zusammen.' }, { text: falsch, tipp: VERSCHIEDEN }, { text: `${s.b} − ${T(x)}`, tipp: `So viel bleibt übrig, wenn nur ${n[0]} trinkt.` }]) } }
    if (teil === 'weg') return summe(s, { rede, text: 'Wie viele Liter sind zusammen weg?', geloest: flasche(s, n, { k: Nn, rest: 'Rest: ?' }) }, bild)
    return summe(g, { rede: 'Es ist noch nicht alles weg.', text: `Wie viele Liter ${G[i]} bleiben in der Flasche?`, geloest: flasche(s, n, { k: Nn, rest: `Rest: ${ergebnis(g)}` }), hinweise: [`Am Anfang sind ${s.b} Liter in der Flasche. In wie viele gleich grosse Teile teilst du sie?`, 'Zieh vom Ganzen ab, was schon weg ist.'] }, flasche(s, n, { k: Nn }))
  }
  const aufgaben: BruchAufgabe[] = niveau === 'leicht' ? [geschichte(p[0], 0, 'term'), { ...geschichte(p[0], 0, 'weg'), rede: undefined }, geschichte(p[0], 0, 'rest'), geschichte(p[1], 1, 'weg')]
    : niveau === 'mittel' ? [geschichte(p[0], 0, 'weg'), geschichte(p[0], 0, 'rest'), geschichte(f[0], 1, 'weg'), geschichte(f[0], 1, 'rest')]
      : [geschichte(f[0], 0, 'weg'), geschichte(f[0], 0, 'rest'), geschichte(d, 1, 'weg'), geschichte(d, 1, 'rest')]
  if (niveau === 'schwer') { const s: Summe = { b: B[0], teile: f[0], ganz: true }, n = N.slice(0, 2); aufgaben.push(satz(flasche({ ...s, ganz: false }, n, { k: nennerVon(s), rest: `Rest: ${ergebnis(s)}` }), `Wie prüfst du, ob ${ergebnis(s)} Liter als Rest stimmen? Erkläre es in einem Satz.`, `Ich zähle den Rest und alles, was weg ist, zusammen, und es muss wieder ${s.b} geben.`, 'Das ist noch einmal die erste Flasche.')) }
  return { rede: 'Jetzt geht es ums Teilen im Alltag.', bildText: 'Eine Flasche, aus der getrunken wurde', aufgaben, lob: 'Merke dir: Das Ganze ist auch ein Bruch. Zähler und Nenner sind dann gleich gross.' }
}

export const STATIONEN_ZUSAMMEN = [
  { id: 'bz1', titel: 'Gleich grosse Stücke', bau: gleichGross },
  { id: 'bz2', titel: 'Gemeinsamer Nenner', bau: gemeinsam },
  { id: 'bz3', titel: 'Rechnung ergänzen', bau: rechnungErgaenzen },
  { id: 'bz4', titel: 'Wer bekommt wie viel?', bau: verteilen },
]

/* ═══════ Lernkontrolle ═══════ */
function falscheSummen(s: Summe): { antwort: string; text: string }[] {
  const N = nennerVon(s), c = Math.abs(s.teile.reduce((x, t) => x + vz(s, t) * t.c, s.ganz ? 1 : 0)), ds = s.teile.reduce((x, t) => x + t.d, 0), plus = zaehlerVon({ ...s, ganz: false, teile: s.teile.map((t) => ({ c: t.c, d: t.d })) }), alleC = s.teile.reduce((x, t) => x + t.c, 0)
  return [...(c ? [teilText(s.b, c, ds), teilText(s.b, c, N)] : []), teilText(s.b, alleC, ds), teilText(s.b, plus, N), teilText(s.b, alleC, N), `${zaehlerVon(s)}/${N}`].filter((x, i, a) => a.indexOf(x) === i).flatMap((antwort) => { const t = summenTipp(s, antwort); return t && !t.nurKurz ? [{ antwort, text: t.text }] : [] })
}
export function kontrolleZusammen(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L2Z|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L2Z#${samen}`) + platz, [L, M] = [['x', 'a'], ['a', 'n'], ['n', 'x']][nr % 3]
  const nimm = <X>(l: X[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const ersterSchritt = (s: Summe) => { const t = s.teile.find((x) => x.d !== nennerVon(s))!; return `Schreibe zuerst ${teilText(s.b, t.c, t.d)} mit dem Nenner ${nennerVon(s)}.` }
  const teil = (s: Summe): AufgabeTeil => ({ frage: `Fasse zusammen: ${summeText(s)}`, art: 'term', bruch: true, etikett: 'Bruch:', richtig: ergebnis(s), tipp: 'Mach zuerst die Nenner gleich.', hinweise: [...HILFE, ersterSchritt(s)], fehler: falscheSummen(s) })
  const rest = (teile: Teil[], b: string): AufgabeTeil => { const n = NAMEN[nr % NAMEN.length], m = NAMEN[(nr + 3) % NAMEN.length], s: Summe = { b, teile, ganz: true }; return { frage: `In einer Flasche sind ${b} Liter. ${n} trinkt ${teilText(b, teile[0].c, teile[0].d)} Liter, ${m} ${teilText(b, teile[1].c, teile[1].d)} Liter. Wie viele Liter bleiben?`, art: 'term', bruch: true, etikett: 'Bruch:', richtig: ergebnis(s), tipp: 'Mach zuerst die Nenner gleich.', hinweise: ['Wie viel ist zusammen schon weg?', 'Teile die ganze Flasche in gleich grosse Teile. Zieh ab, was weg ist.', ersterSchritt(s)], fehler: falscheSummen(s) } }
  const p = zwei({ passt: true, bis: 10 }), f = zwei({ passt: false }), a = nimm(niveau === 'leicht' ? p : f), b = nimm(p.filter((x) => JSON.stringify(x) !== JSON.stringify(a)))
  const erste: KontrollAufgabe = { id: 'k5', station: 'bz1', lernziel: ZIEL_ZUSAMMEN, titel: 'Brüche zusammenfassen', teile: niveau === 'leicht' ? [teil({ b: L, teile: a }), rest(b, M)] : [teil({ b: L, teile: a }), teil({ b: M, teile: nimm(zwei({ passt: false, minus: true })) })] }
  if (niveau === 'leicht') return [erste]
  return [erste, { id: 'k6', station: 'bz4', lernziel: ZIEL_ZUSAMMEN, titel: 'Was bleibt übrig?', teile: [rest(niveau === 'mittel' ? b : nimm(f.filter((x) => x !== a)), M), ...(niveau === 'schwer' ? [teil({ b: L, teile: nimm(DREI_MINUS) })] : [])] }]
}
