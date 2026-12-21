/* Mitmach-Erklärung zu einer Aufgabe von «Terme und Variablen».
   Sie erklärt genau die Aufgabe, die das Kind gerade gemacht hat (mit denselben Zahlen).
   Am Ende kommt eine neue Aufgabe derselben Art mit neuen Zahlen.
   Die Karten entstehen aus den Zahlen, die an der Aufgabe hängen («mitmachen», siehe vorlagen.ts). */
import type { Aufgabe } from './types'
import { quadratKarten } from './erklaerungQuadrat'
import { lernzielVon } from './lernziele'
import { termStimmt } from './termEingabe'
import { hoelzchenAnzahl, hoelzchenZuwachs, type HoelzchenForm } from './hoelzchen'

export type ErkBild =
  | { art: 'figuren'; form: HoelzchenForm; figuren: number[]; neu?: number }
  | { art: 'zahlen'; zahlen: (number | null)[]; ersteFigur?: number; pille?: string; namen?: string[] }
  | { art: 'strahl'; von: number; schritt: number; vonFigur: number; anzahl: number }
  | { art: 'quadrat'; seiten: number[] }
  | { art: 'zusatz'; m: number; z: number }
  | { art: 'schachtel'; anzahl: number; stifte: number; lose?: number; weg?: number; verteilen?: boolean; schild: string }

export interface ErkKarte {
  titel: string
  auftrag: string
  bild: ErkBild | null
  /** Zuerst die neuen Hölzchen antippen (nur Karte 1 von «Reihe weiterbauen») */
  tippen?: { form: HoelzchenForm; von: number }
  /** Zuerst den neuen Rand antippen: Seitenlänge des kleineren Quadrats */
  tippenRand?: number
  label: string
  /** Zahl oder Term (Term: Leerzeichen und Minuszeichen werden nicht unterschieden) */
  art: 'zahl' | 'term' | 'wahl'
  /** Die Antworten zum Antippen (art «wahl») */
  wahl?: string[]
  richtig: string
  tipp: string
  loesung: string
  lob: string
  /** Die Karte mit der neuen Aufgabe */
  neu?: boolean
}

export type ErkLernziel = 'tv-6-6' | 'tv-6-7' | 'tv-6-8' | 'tv-6-1' | 'tv-1-1' | 'tv-1-2' | 'tv-3-2' | 'tv-2-4'
export interface ErkAblauf { lernziel: ErkLernziel; karten: ErkKarte[] }

const DAZU = ['figur-dazu', 'figur-legen', 'figur-zahl']
const REGEL = ['figur-rueckwaerts', 'regel-waehlen', 'zwei-angaben', 'zahlenreihe']
const FORMEN: HoelzchenForm[] = ['quadrate', 'dreiecke', 'treppe', 'zickzack', 'rechtecke']

/** Hat diese Aufgabe eine Erklärung zum Mitmachen? */
export function hatMitmachErklaerung(a: Aufgabe): boolean {
  if (quadratKarten(a)) return true
  return !!a.mitmachen && (DAZU.includes(a.vorlage ?? '') || REGEL.includes(a.vorlage ?? '') || a.vorlage === 'term-entwickeln' || a.vorlage === 'einsetzen' || (a.vorlage === 'quadrat-zuwachs' && a.mitmachen.art === 'quadrat'))
}

const H = (form: HoelzchenForm, n: number) => hoelzchenAnzahl(form, n)
export const termText = (a: number, b: number) => `${a === 1 ? '' : a}n${b > 0 ? `+${b}` : b < 0 ? `−${-b}` : ''}`
const schritteText = (k: number) => (k === 1 ? '1 Schritt' : `${k} Schritte`)

/* Reihe weiterbauen und zählen (tv-1-1) */
function dazuKarten(form: HoelzchenForm, von: number, ziel: number): ErkKarte[] {
  /* Grosse Figurnummern werden nicht gezeichnet: Die Figuren hier sind klein genug, um sie zu zählen */
  const A = Math.min(Math.max(von, 1), 4)
  const z = hoelzchenZuwachs(form)
  const t = ziel > A + 1 ? ziel : A + 3
  const k = t - A
  const alt = [1, 2, 3, 4].map((i) => FORMEN[(FORMEN.indexOf(form) + i) % FORMEN.length]).find((f) => hoelzchenZuwachs(f) !== z) ?? 'quadrate'
  const A2 = (A % 3) + 1
  const z2 = hoelzchenZuwachs(alt)
  return [
    {
      titel: 'Was kommt dazu?', auftrag: `Vergleiche Figur ${A} und Figur ${A + 1}. Tippe die Hölzchen an, die neu sind.`,
      bild: { art: 'figuren', form, figuren: [A, A + 1] }, tippen: { form, von: A },
      label: 'Neue Hölzchen:', art: 'zahl', richtig: String(z),
      tipp: `Figur ${A} hat ${H(form, A)} Hölzchen, Figur ${A + 1} hat ${H(form, A + 1)}. Zähle nur die, die neu dazugekommen sind.`,
      loesung: `${H(form, A + 1)} − ${H(form, A)} = ${z}. Es sind ${z} neue Hölzchen.`,
      lob: `Von Figur ${A} zu Figur ${A + 1} kommen ${z} Hölzchen dazu.`,
    },
    {
      titel: 'Bleibt es gleich?', auftrag: `Jetzt Figur ${A + 1} und Figur ${A + 2}. Wie viele Hölzchen sind neu?`,
      bild: { art: 'figuren', form, figuren: [A + 1, A + 2], neu: A + 2 },
      label: 'Neue Hölzchen:', art: 'zahl', richtig: String(z),
      tipp: `Figur ${A + 1} hat ${H(form, A + 1)} Hölzchen, Figur ${A + 2} hat ${H(form, A + 2)}. Was ist mehr?`,
      loesung: `${H(form, A + 2)} − ${H(form, A + 1)} = ${z}. Es sind wieder ${z}.`,
      lob: `Es kommen immer ${z} Hölzchen dazu.`,
    },
    {
      titel: 'Weiterrechnen', auftrag: `Figur ${A} hat ${H(form, A)} Hölzchen. Bei jeder neuen Figur kommen ${z} dazu. Wie viele Hölzchen hat Figur ${t}?`,
      bild: { art: 'strahl', von: H(form, A), schritt: z, vonFigur: A, anzahl: k }, label: `Figur ${t}:`, art: 'zahl', richtig: String(H(form, t)),
      tipp: `Von Figur ${A} bis Figur ${t} sind es ${schritteText(k)}. Bei jedem Schritt kommen ${z} dazu.`,
      loesung: `${H(form, A)} + ${k} ⋅ ${z} = ${H(form, t)}`,
      lob: `${H(form, A)} + ${k} ⋅ ${z} = ${H(form, t)}`,
    },
    {
      titel: 'Jetzt du', auftrag: `Eine neue Reihe. Figur ${A2} hat ${H(alt, A2)} Hölzchen, Figur ${A2 + 1} hat ${H(alt, A2 + 1)} Hölzchen. Wie viele kommen bei jeder neuen Figur dazu?`,
      bild: { art: 'figuren', form: alt, figuren: [A2, A2 + 1] }, label: 'Dazu:', art: 'zahl', richtig: String(z2), neu: true,
      tipp: `Vergleiche ${H(alt, A2)} und ${H(alt, A2 + 1)}. Um wie viel ist die zweite Zahl grösser?`,
      loesung: `${H(alt, A2 + 1)} − ${H(alt, A2)} = ${z2}`,
      lob: `${H(alt, A2 + 1)} − ${H(alt, A2)} = ${z2}`,
    },
  ]
}

/* Die Regel erkennen, auch rückwärts (tv-1-2) */
function regelKarten(s: number, z: number, ziel: number | null, form: HoelzchenForm | null): ErkKarte[] {
  const w = (n: number) => s + (n - 1) * z
  const t = ziel !== null && ziel > 4 ? ziel : 6
  const bild: ErkBild = form ? { art: 'figuren', form, figuren: [1, 2, 3] } : { art: 'zahlen', zahlen: [w(1), w(2), w(3), w(4)], pille: `+${z}` }
  const s2 = 3 + (z % 4)
  const z2 = z === 5 ? 3 : z === 2 ? 4 : z + 1 > 7 ? 2 : z + 1
  const w2 = (n: number) => s2 + (n - 1) * z2
  return [
    {
      titel: 'Die Regel erkennen', auftrag: form ? 'Das sind die Figuren 1 bis 3. Wie viele Hölzchen kommen bei jeder neuen Figur dazu?' : `Die Zahlen sind die Hölzchen von Figur 1 bis 4. Wie viel kommt bei jeder neuen Figur dazu?`,
      bild, label: 'Dazu:', art: 'zahl', richtig: String(z),
      tipp: `Vergleiche Figur 1 (${w(1)}) und Figur 2 (${w(2)}). Wie viel mehr ist die zweite Zahl?`,
      loesung: `${w(2)} − ${w(1)} = ${z}`,
      lob: `Die Regel: Bei jeder neuen Figur kommen ${z} dazu.`,
    },
    {
      titel: 'Rückwärts rechnen', auftrag: `Figur 3 hat ${w(3)} Hölzchen. Bei jeder Figur kommen ${z} dazu. Wie viele Hölzchen hat Figur 2?`,
      bild: { art: 'zahlen', zahlen: [null, w(3)], ersteFigur: 2, pille: `−${z}` }, label: 'Figur 2:', art: 'zahl', richtig: String(w(2)),
      tipp: `Rückwärts nimmst du weg, was dazugekommen ist. Rechne ${w(3)} − ${z}.`,
      loesung: `${w(3)} − ${z} = ${w(2)}`,
      lob: `${w(3)} − ${z} = ${w(2)}`,
    },
    {
      titel: 'Mit der Regel weiterrechnen', auftrag: `Figur 4 hat ${w(4)} Hölzchen. Wie viele Hölzchen hat Figur ${t}?`,
      bild: { art: 'strahl', von: w(4), schritt: z, vonFigur: 4, anzahl: t - 4 }, label: `Figur ${t}:`, art: 'zahl', richtig: String(w(t)),
      tipp: `Von Figur 4 bis Figur ${t} sind es ${schritteText(t - 4)}. Bei jedem Schritt kommen ${z} dazu.`,
      loesung: `${w(4)} + ${t - 4} ⋅ ${z} = ${w(t)}`,
      lob: `${w(4)} + ${t - 4} ⋅ ${z} = ${w(t)}`,
    },
    {
      titel: 'Jetzt du', auftrag: 'Eine neue Reihe. Wie viele kommen bei jeder neuen Figur dazu?',
      bild: { art: 'zahlen', zahlen: [w2(1), w2(2), w2(3), w2(4)] }, label: 'Dazu:', art: 'zahl', richtig: String(z2), neu: true,
      tipp: `Vergleiche ${w2(1)} und ${w2(2)}. Wie viel mehr ist die zweite Zahl?`,
      loesung: `${w2(2)} − ${w2(1)} = ${z2}`,
      lob: `${w2(2)} − ${w2(1)} = ${z2}`,
    },
  ]
}

/* Einen Term entwickeln (tv-3-2) */
function termKarten(a: number, b: number, form: HoelzchenForm | undefined): ErkKarte[] {
  const wert = (x: number, y: number, n: number) => x * n + y
  const a2 = a === 3 ? 4 : a === 2 ? 3 : a === 4 ? 2 : 3
  const b2 = b === 1 ? 2 : b === 2 ? 3 : b < 0 ? 2 : 1
  const bild: ErkBild = form ? { art: 'figuren', form, figuren: [1, 2, 3] } : { art: 'zahlen', zahlen: [wert(a, b, 1), wert(a, b, 2), wert(a, b, 3)] }
  return [
    {
      titel: 'Der Zuwachs', auftrag: 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?',
      bild, label: 'Dazu:', art: 'zahl', richtig: String(a),
      tipp: `Figur 1 hat ${wert(a, b, 1)} Hölzchen, Figur 2 hat ${wert(a, b, 2)}. Wie viel mehr ist das?`,
      loesung: `${wert(a, b, 2)} − ${wert(a, b, 1)} = ${a}`,
      lob: `Es kommen ${a} dazu. Das ist die Zahl vor dem n.`,
    },
    {
      titel: 'Das Startstück',
      auftrag: b < 0 ? `Figur 1 hat ${wert(a, b, 1)} Hölzchen. Ein Block hätte aber ${a} Hölzchen. Wie viele Hölzchen fehlen zu einem Block?` : `Figur 1 hat ${wert(a, b, 1)} Hölzchen. Gehe einen Schritt zurück: Wie viele Hölzchen hätte Figur 0?`,
      bild: null, label: b < 0 ? 'Fehlen:' : 'Figur 0:', art: 'zahl', richtig: String(Math.abs(b)),
      tipp: b < 0 ? `Ein Block hat ${a} Hölzchen, Figur 1 hat ${wert(a, b, 1)}. Wie viel ist der Unterschied?` : `Einen Schritt zurück nimmst du weg, was bei jeder Figur dazukommt: ${wert(a, b, 1)} − ${a}.`,
      loesung: b < 0 ? `${a} − ${wert(a, b, 1)} = ${-b}` : `${wert(a, b, 1)} − ${a} = ${b}`,
      lob: b === 0 ? 'Es gibt kein Startstück. Im Term kommt nichts dazu.' : b < 0 ? `Es fehlen ${-b}. Im Term werden ${-b} abgezogen.` : `Figur 0 hätte ${b}. Diese Zahl kommt im Term dazu.`,
    },
    {
      titel: 'Der Term', auftrag: `n ist die Nummer der Figur. Schreibe den Term, der zu jeder Figur passt. Zuwachs: ${a}.${b === 0 ? '' : b < 0 ? ` Es fehlen ${-b}.` : ` Figur 0: ${b}.`}`,
      bild: null, label: 'Term:', art: 'term', richtig: termText(a, b),
      tipp: b === 0 ? `Der Zuwachs ${a} steht vor dem n. Es kommt nichts dazu.` : `Zuerst der Zuwachs ${a} mit dem n, danach ${b < 0 ? `ziehst du ${-b} ab` : `kommt ${b} dazu`}.`,
      loesung: `${termText(a, b)}: Für Figur 1 gibt das ${a} ⋅ 1${b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`} = ${wert(a, b, 1)}.`,
      lob: `${termText(a, b)} passt zu jeder Figur. Für Figur 2 gibt das ${wert(a, b, 2)}.`,
    },
    {
      titel: 'Jetzt du', auftrag: `Eine neue Reihe. Figur 1 hat ${wert(a2, b2, 1)} Hölzchen, bei jeder neuen Figur kommen ${a2} dazu. Schreibe den Term.`,
      bild: null, label: 'Term:', art: 'term', richtig: termText(a2, b2), neu: true,
      tipp: `Der Zuwachs ${a2} steht vor dem n. Figur 0 hätte ${wert(a2, b2, 1)} − ${a2} Hölzchen. Das kommt dazu.`,
      loesung: `${termText(a2, b2)}: Für Figur 1 gibt das ${a2} ⋅ 1 + ${b2} = ${wert(a2, b2, 1)}.`,
      lob: `${termText(a2, b2)} passt: Für Figur 1 gibt das ${wert(a2, b2, 1)}.`,
    },
  ]
}

/* Zahlen einsetzen (tv-2-4): Schachteln mit Stiften */
function einsetzenKarten(k: number, n: number, r: number, minus: boolean, mitN: boolean): ErkKarte[] {
  const term = r === 0 ? `${k}n` : `${k}n${mitN ? '+n' : minus ? `−${r}` : `+${r}`}`
  const wert = (kk: number, nn: number, rr: number) => kk * nn + (r === 0 ? 0 : minus ? -rr : rr)
  const total = wert(k, n, r)
  const n2 = n + 1 > 12 ? n - 1 : n + 1
  const k2 = k === 3 ? 4 : k === 4 ? 5 : k === 5 ? 3 : 4
  const r2 = r === 0 ? 0 : r === 2 ? 3 : 2
  const n3 = [6, 7, 8, 9, 10, 11].find((x) => x !== n && x !== n2) ?? 5
  const total2 = mitN ? k * n2 + n2 : wert(k, n2, r)
  const wert3 = wert(k2, n3, r2)
  const term3 = r === 0 ? `${k2}n` : mitN ? `${k2}n+n` : `${k2}n${minus ? `−${r2}` : `+${r2}`}`
  const w3 = mitN ? k2 * n3 + n3 : wert3
  /* Mehr als 6 Schachteln passen nicht ins Bild: dann gibt es nur den Text */
  const zeichne = k <= 6
  const karten: ErkKarte[] = [
    {
      titel: 'Die Schachteln', auftrag: `In ${term} steht ${k}n für ${k} Schachteln. In jeder Schachtel liegen n = ${n} Stifte. Wie viele Stifte liegen in den Schachteln?`,
      bild: zeichne ? { art: 'schachtel', anzahl: k, stifte: n, verteilen: true, schild: `n = ${n}` } : null, label: 'Stifte:', art: 'zahl', richtig: String(k * n),
      tipp: `${k} Schachteln mit je ${n} Stiften. Rechne ${k} ⋅ ${n}.`,
      loesung: `${k} ⋅ ${n} = ${k * n}`, lob: `${k}n heisst ${k} ⋅ ${n} = ${k * n}.`,
    },
  ]
  if (r !== 0) {
    karten.push({
      titel: minus ? 'Stifte wegnehmen' : 'Stifte dazulegen',
      auftrag: mitN ? `Dazu kommen noch n = ${n} lose Stifte. Wie viele Stifte sind es zusammen?` : minus ? `Davon werden ${r} Stifte weggenommen. Wie viele Stifte bleiben?` : `Dazu kommen ${r} lose Stifte. Wie viele Stifte sind es zusammen?`,
      bild: !zeichne ? null : minus ? { art: 'schachtel', anzahl: k, stifte: n, weg: r, schild: `n = ${n}` } : { art: 'schachtel', anzahl: k, stifte: n, lose: r, schild: `n = ${n}` },
      label: minus ? 'Bleiben:' : 'Zusammen:', art: 'zahl', richtig: String(total),
      tipp: `Du hast ${k * n} Stifte. ${minus ? `Nimm ${r} weg` : `Lege ${r} dazu`}.`,
      loesung: `${k * n} ${minus ? '−' : '+'} ${r} = ${total}`, lob: `${k} ⋅ ${n} ${minus ? '−' : '+'} ${r} = ${total}`,
    })
  }
  karten.push({
    titel: 'Noch einmal', auftrag: `Wie viel ist ${term}, wenn n = ${n2} ist? Rechne ohne Bild.`,
    bild: null, label: 'Ergebnis:', art: 'zahl', richtig: String(total2),
    tipp: `Setze ${n2} für n ein: ${k} ⋅ ${n2}${r === 0 ? '' : mitN ? ` + ${n2}` : ` ${minus ? '−' : '+'} ${r}`}. Rechne zuerst das Mal.`,
    loesung: `${k} ⋅ ${n2}${r === 0 ? '' : mitN ? ` + ${n2}` : ` ${minus ? '−' : '+'} ${r}`} = ${total2}`, lob: `${term} ergibt ${total2}, wenn n = ${n2} ist.`,
  })
  karten.push({
    titel: 'Jetzt du', auftrag: `Eine neue Aufgabe. Wie viel ist ${term3}, wenn n = ${n3} ist?`,
    bild: null, label: 'Ergebnis:', art: 'zahl', richtig: String(w3), neu: true,
    tipp: `Setze ${n3} für n ein: ${k2} ⋅ ${n3}${r === 0 ? '' : mitN ? ` + ${n3}` : ` ${minus ? '−' : '+'} ${r2}`}. Rechne zuerst das Mal.`,
    loesung: `${k2} ⋅ ${n3}${r === 0 ? '' : mitN ? ` + ${n3}` : ` ${minus ? '−' : '+'} ${r2}`} = ${w3}`, lob: `${term3} ergibt ${w3}, wenn n = ${n3} ist.`,
  })
  return karten
}

/* Quadrate weiterbauen (tv-6-1): vom Quadrat mit m Plättchen pro Seite zum nächsten */
function zuwachsBildKarten(m: number): ErkKarte[] {
  const g = m + 1
  const n3 = m + 3
  return [
    {
      titel: 'Wie viele Plättchen?', auftrag: `Das Quadrat hat ${m} Plättchen pro Seite. Wie viele Plättchen hat es?`,
      bild: { art: 'quadrat', seiten: [m] }, label: 'Plättchen:', art: 'zahl', richtig: String(m * m),
      tipp: m === 1 ? 'Es ist nur ein Plättchen.' : `Es sind ${m} Reihen mit je ${m} Plättchen.`,
      loesung: `${m} ⋅ ${m} = ${m * m}`, lob: `${m} ⋅ ${m} = ${m * m}`,
    },
    {
      titel: 'Was kommt dazu?', auftrag: `Tippe im grösseren Quadrat alle Plättchen an, die neu sind.`,
      bild: { art: 'quadrat', seiten: [m, g] }, tippenRand: m, label: 'Neue Plättchen:', art: 'zahl', richtig: String(2 * m + 1),
      tipp: `Das kleine Quadrat hat ${m * m} Plättchen, das grosse ${g * g}. Wie viel mehr ist das?`,
      loesung: `${g * g} − ${m * m} = ${2 * m + 1}`, lob: `Es kommen ${2 * m + 1} Plättchen dazu: eine neue Reihe oben und eine rechts.`,
    },
    {
      titel: 'Wird es mehr?', auftrag: `Wie viele Plättchen kommen beim nächsten Quadrat dazu?`,
      bild: { art: 'quadrat', seiten: [g, g + 1] }, label: 'Neue Plättchen:', art: 'zahl', richtig: String(2 * g + 1),
      tipp: `Vorher waren es ${2 * m + 1}. Die neue Reihe oben und die neue Reihe rechts sind jetzt je 1 Plättchen länger.`,
      loesung: `${(g + 1) * (g + 1)} − ${g * g} = ${2 * g + 1}`, lob: `Jetzt sind es ${2 * g + 1}: immer 2 mehr als beim Mal davor.`,
    },
    {
      titel: 'Jetzt du', auftrag: `Eine neue Aufgabe. Ein Quadrat hat ${n3} Plättchen pro Seite. Wie viele Plättchen kommen bis zum nächsten Quadrat dazu?`,
      bild: null, label: 'Neue Plättchen:', art: 'zahl', richtig: String(2 * n3 + 1), neu: true,
      tipp: `Rechne: Plättchen im Quadrat mit ${n3 + 1} pro Seite minus Plättchen im Quadrat mit ${n3} pro Seite.`,
      loesung: `${(n3 + 1) * (n3 + 1)} − ${n3 * n3} = ${2 * n3 + 1}`, lob: `${(n3 + 1) * (n3 + 1)} − ${n3 * n3} = ${2 * n3 + 1}`,
    },
  ]
}

/** Der Ablauf der Erklärung für diese Aufgabe, oder nichts */
export function erklaerungFuer(a: Aufgabe): ErkAblauf | null {
  const quadrat = quadratKarten(a)
  if (quadrat) return { lernziel: (lernzielVon(a.vorlage)?.id ?? 'tv-6-1') as ErkLernziel, karten: quadrat }
  const m = a.mitmachen
  if (!m || !hatMitmachErklaerung(a)) return null
  const v = a.vorlage ?? ''
  if (m.art === 'folge' && DAZU.includes(v)) return { lernziel: 'tv-1-1', karten: dazuKarten(m.form, m.von, m.ziel) }
  if (m.art === 'folge' && REGEL.includes(v)) return { lernziel: 'tv-1-2', karten: regelKarten(H(m.form, 1), hoelzchenZuwachs(m.form), m.ziel, m.form) }
  if (m.art === 'reihe' && REGEL.includes(v)) return { lernziel: 'tv-1-2', karten: regelKarten(m.s, m.z, null, null) }
  if (m.art === 'quadrat') return { lernziel: 'tv-6-1', karten: zuwachsBildKarten(m.m) }
  if (m.art === 'term') return { lernziel: 'tv-3-2', karten: termKarten(m.a, m.b, m.form) }
  if (m.art === 'einsetzen') return { lernziel: 'tv-2-4', karten: einsetzenKarten(m.k, m.n, m.r, !!m.minus, !!m.mitN) }
  return null
}

/** Stimmt die Eingabe? Zahlen: Plättchen und Komma gelten beide. Terme: Leerzeichen, «*» und das Minuszeichen werden gleich behandelt. */
export function eingabeStimmt(karte: ErkKarte, eingabe: string): boolean {
  if (karte.art === 'wahl') return eingabe === karte.richtig
  if (karte.art === 'term' && karte.richtig.includes('²')) return termStimmt(eingabe, karte.richtig)
  const t = eingabe.trim().replace(/\s+/g, '').replace(/[−–-]/g, '−').replace(/,/g, '.')
  if (karte.art === 'zahl') return t.replace('−', '-') === karte.richtig.replace('−', '-')
  return t.toLowerCase() === karte.richtig.replace(/\s+/g, '').toLowerCase()
}
