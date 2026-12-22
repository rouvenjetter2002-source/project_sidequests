/* Mitmach-Erklärungen zu «Brüche», Level 1. Das Bild ist die Figur der Aufgabe, die Teile sind antippbar.
   Überall gleich: Der Nenner nennt, in wie viele gleich grosse Teile das Ganze geteilt ist. Der Zähler zählt die gefärbten Teile. */
import { dazuWeg, istDazu } from './erklaerungBruchDazu'
import { heftJetztDu } from './erklaerungHeft'
import type { Aufgabe } from './types'
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'
import type { Form } from './formen'

export interface BruchFigur { form: Form; n: number; k: number }
/** Eine Zahl unter der Figur: «?», bis die Karte gelöst ist */
export interface BruchZettel { name: string; t: string; d?: string }
export interface BruchBild {
  figuren: BruchFigur[]
  /** teile: Teile antippen. figur: ganze Bilder antippen. platz: eine Zahl im Bruch antippen */
  tippen?: 'teile' | 'figur' | 'platz'
  /** Nur die Anzahl zählt, nicht welche Teile (Färben, Pizza) */
  nurAnzahl?: number
  /** Angetippte Teile werden orange. essen: Sie rutschen aus der Figur heraus */
  malen?: boolean
  essen?: boolean
  /** Nur ein Bild darf gewählt sein */
  einzeln?: boolean
  /** Diese Bilder sind ausgeschieden. raus: Sie scheiden aus, sobald die Karte gelöst ist */
  weg?: number[]
  raus?: number[]
  bruch?: [number, number]
  zettel?: BruchZettel[]
}
/** Der Bruch zum Schreiben oder Legen. Steht eine Zahl schon da, ist sie fest. leer: Dieses Feld kommt später */
export interface BruchFeld { z: 'ein' | 'leer' | number; n: 'ein' | 'leer' | number; legen?: number[] }

export const BRUCH1_VORLAGEN = ['bruchteil-gefaerbt', 'bruch-zu-bild', 'bruch-schreiben', 'bruch-faerben', 'zaehler-nenner', 'stimmt-das', 'bruch-sprechen']
export const hatBruch1 = (a: Aufgabe) => BRUCH1_VORLAGEN.includes(a.vorlage ?? '')

/* ---------- Helfer ---------- */
const NENNER = 'Der Nenner steht unter dem Strich. Er nennt alle Teile.'
const ZAEHLER = 'Der Zähler steht über dem Strich. Er zählt die gefärbten Teile.'
const f = (k: number, n: number) => `{${k}|${n}}`
const bild = (b: BruchBild): ErkBild => ({ art: 'bruch', b })
const NAME: Record<Form, [string, string]> = { kreis: ['der Kreis', 'Der Kreis'], streifen: ['der Streifen', 'Der Streifen'], rechteck: ['das Rechteck', 'Das Rechteck'] }
const teile = (x: number) => (x === 1 ? '1 Teil' : `${x} Teile`)
const gefaerbt = (k: number) => (k === 1 ? '1 Teil ist gefärbt.' : `${k} Teile sind gefärbt.`)
const bis = (n: number) => Array.from({ length: n }, (_, i) => i)
const zahl = (t: string) => t.split(',').filter(Boolean).map(Number)
const standard = (n: number): Form => (n <= 8 ? 'streifen' : n === 11 ? 'kreis' : 'rechteck')
/** Antworten mischen, aber bei derselben Aufgabe immer gleich */
export function gemischt<T>(liste: T[], schluessel: string): T[] {
  let h = 7
  for (const c of schluessel) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  const aus = [...liste]
  for (let i = aus.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = (h >>> 9) % (i + 1); [aus[i], aus[j]] = [aus[j], aus[i]] }
  return aus
}
const klein = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
const TEIL = ['', '', 'Hälfte', 'Drittel', 'Viertel', 'Fünftel', 'Sechstel', 'Siebtel', 'Achtel', 'Neuntel', 'Zehntel', 'Elftel', 'Zwölftel']
const WORT = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf']
const wort = (k: number, n: number) => (n === 2 ? 'die Hälfte' : `${WORT[k]} ${TEIL[n]}`)

const ersterBruch = (t: string): [number, number] => { const m = /\{(\d+)\|(\d+)\}/.exec(t); if (!m) throw new Error(t); return [Number(m[1]), Number(m[2])] }
/** «Drei Viertel» wird [3, 4] */
function ausWort(t: string): [number, number] | null {
  const n = TEIL.findIndex((w) => w && t.includes(w))
  if (n < 0) return null
  if (n === 2) return [1, 2]
  const k = WORT.findIndex((w) => w && t.toLowerCase().includes(`${w} ${TEIL[n].toLowerCase()}`))
  return k > 0 ? [k, n] : null
}
/** Die Figur aus der Bildbeschreibung («Ein Kreis, in 8 gleich grosse Teile geteilt. 3 Teile sind orange gefärbt.») */
function ausAlt(alt: string): BruchFigur {
  const m = /Ein (Kreis|Streifen|Rechteck), in (\d+) .*? geteilt[.,] (\d+)/.exec(alt)
  if (!m) throw new Error(alt)
  return { form: m[1].toLowerCase() as Form, n: Number(m[2]), k: Number(m[3]) }
}

/* ---------- Karten, die mehrmals vorkommen ---------- */
type Mehr = Partial<ErkKarte>
function tippKarte(titel: string, auftrag: string, b: BruchBild, richtig: string, tippZu: (e: string) => string, weg: string, x: Mehr = {}): ErkKarte {
  return { titel, auftrag, bild: bild(b), label: '', art: 'mehr', richtig, tipp: '', tippZu, loesung: weg, lob: weg, ...x }
}
function wahlKarte(titel: string, auftrag: string, b: BruchBild | null, wahl: string[], richtig: string, tipp: string, weg: string): ErkKarte {
  return { titel, auftrag, bild: b && bild(b), label: '', art: 'wahl', wahl: gemischt(wahl, auftrag), richtig, tipp, loesung: weg, lob: weg }
}
function bruchKarte(titel: string, auftrag: string, b: BruchBild | null, k: number, n: number, feld: BruchFeld, weg: string, unten = 'Unten steht, wie viele Teile es insgesamt sind.'): ErkKarte {
  return {
    titel, auftrag, bild: b && bild(b), label: '', art: 'bruch', bruchFeld: feld, richtig: `${feld.z === 'leer' ? '' : k}|${n}`, tipp: '',
    tippZu: (e) => {
      const [z, m] = e.split('|')
      if (z === String(n) && m === String(k)) return feld.legen ? NENNER : 'Die beiden Zahlen sind vertauscht.'
      if (m !== String(n)) return feld.z === 'leer' ? 'Zähle auch die weissen Teile mit.' : unten
      return feld.legen ? ZAEHLER : 'Die untere Zahl stimmt. Prüfe die Zahl über dem Strich.'
    },
    loesung: weg, lob: weg,
  }
}
const alleTippen = (fig: BruchFigur, zettel: BruchZettel[]): ErkKarte => tippKarte('Alle Teile', `In wie viele Teile ist ${NAME[fig.form][0]} geteilt? Tippe alle Teile an.`, { figuren: [fig], tippen: 'teile', zettel }, bis(fig.n).join(','),
  (e) => `Du hast erst ${teile(zahl(e).length)}. Auch die ${zahl(e).some((i) => i >= fig.k) ? 'anderen' : 'weissen'} gehören dazu.`, `${NAME[fig.form][1]} hat ${fig.n} gleich grosse Teile.`)
/** Die weissen Teile sind schneller gezählt */
const kurzUeberWeiss = (x: BruchFigur) => x.n >= 9 && x.n - x.k <= 3
const malen = (titel: string, auftrag: string, k: number, n: number, form: Form, zuerst: string, weg: string, x: Partial<BruchBild> = {}): ErkKarte => tippKarte(titel, auftrag, { figuren: [{ form, n, k: 0 }], tippen: 'teile', malen: true, nurAnzahl: k, ...x }, String(k), (e) => `Gefärbt ${e === '1' ? 'ist 1 Teil' : `sind ${e} Teile`}. ${zuerst}`, weg)

/* ---------- Die Wege ---------- */
function gefaerbtKarten(fig: BruchFigur): ErkKarte[] {
  const { form, n, k } = fig
  const alle: BruchZettel = { name: 'alle Teile', t: String(n) }
  const farbe: BruchZettel = { name: 'gefärbt', t: String(k) }
  const legen = bruchKarte('Der Bruch', `${NAME[form][1]} hat ${teile(n)}, ${k === 1 ? '1 davon ist' : `${k} davon sind`} gefärbt. Lege beide Zahlen in den Bruch.`, { figuren: [fig], zettel: [alle, farbe] }, k, n, { z: 'ein', n: 'ein', legen: gemischt([k, n], `${k}/${n}`) }, `Gefärbt sind ${k} von ${n} Teilen: ${f(k, n)}.`.replace('sind 1 von', 'ist 1 von'))
  if (!kurzUeberWeiss(fig)) {
    return [
      alleTippen(fig, [{ ...alle, t: '?', d: String(n) }, { ...farbe, t: '' }]),
      tippKarte('Die gefärbten Teile', 'Tippe jetzt nur an, was gefärbt ist.', { figuren: [fig], tippen: 'teile', zettel: [alle, { ...farbe, t: '?', d: String(k) }] }, bis(k).join(','),
        (e) => (zahl(e).some((i) => i >= k) ? 'Ein weisses Teil ist dabei. Tippe es nochmals an, dann ist es weg.' : 'Du hast noch nicht alles Orange angetippt.'), gefaerbt(k)),
      legen,
    ]
  }
  return [alleTippen(fig, [{ ...alle, t: '?', d: String(n) }, { name: 'weiss', t: '' }, { ...farbe, t: '' }]), ...weissKarten(fig, true), legen]
}
function weissKarten({ form, n, k }: BruchFigur, letzte: boolean): ErkKarte[] {
  const w = n - k
  const fig = { form, n, k }
  const z = (weiss: BruchZettel, farbe: BruchZettel): BruchBild => ({ figuren: [fig], zettel: [{ name: 'alle Teile', t: String(n) }, weiss, farbe] })
  const aus = [zahlKarte('Die weissen Teile', 'Die weissen Teile sind schneller gezählt. Wie viele sind es?', 'Weiss:', w, 'Zähle nur die Teile ohne Farbe.', w === 1 ? '1 Teil ist weiss.' : `${w} Teile sind weiss.`, bild(z({ name: 'weiss', t: '?', d: String(w) }, { name: 'gefärbt', t: '' })))]
  if (letzte) aus.push(zahlKarte('Die gefärbten Teile', `${w} von ${n} Teilen ${w === 1 ? 'ist' : 'sind'} weiss. Wie viele sind gefärbt?`, 'Gefärbt:', k, 'Nimm die weissen Teile von allen Teilen weg.', `${n} − ${w} = ${k}`, bild(z({ name: 'weiss', t: String(w) }, { name: 'gefärbt', t: '?', d: String(k) }))))
  return aus
}
function schreibKarten(fig: BruchFigur): ErkKarte[] {
  const { n, k } = fig
  const kurz = kurzUeberWeiss(fig)
  const w = n - k
  const unten = bruchKarte('Unter dem Strich', 'Zähle alle Teile. Schreibe die Zahl unter den Strich.', { figuren: [fig] }, k, n, { z: 'leer', n: 'ein' }, `Es sind ${n} Teile. Das ist der Nenner.`)
  const oben = bruchKarte('Über dem Strich', kurz ? `${w} von ${n} Teilen ${w === 1 ? 'ist' : 'sind'} weiss. Wie viele sind gefärbt? Schreibe die Zahl über den Strich.` : 'Wie viele Teile sind gefärbt? Schreibe die Zahl über den Strich.', { figuren: [fig] }, k, n, { z: 'ein', n }, `${kurz ? `${n} − ${w} = ${k}. ` : gefaerbt(k) + ' '}Der Zähler ist ${k}, der Bruch ist ${f(k, n)}.`)
  oben.tippZu = () => (kurz ? 'Nimm die weissen Teile von allen Teilen weg.' : 'Zähle nur die orangen Teile.')
  const weiss = weissKarten(fig, false).map((c) => ({ ...c, bild: bild({ figuren: [fig] }) }))
  return [unten, ...(kurz ? weiss : []), oben]
}
function zuBildKarten(a: Aufgabe): ErkKarte[] {
  const [k, n] = ersterBruch(a.frage)
  /* Gleiche Reihenfolge wie in der Aufgabe */
  const figuren = a.antworten.map((x) => ausAlt(x.alt ?? ''))
  const passt = figuren.map((x, i) => (x.n === n ? i : -1)).filter((i) => i >= 0)
  const weg = figuren.map((_, i) => i).filter((i) => !passt.includes(i))
  const ziel = figuren.findIndex((x) => x.n === n && x.k === k)
  const gleich = `Es hat ${n} gleich grosse Teile`
  return [
    wahlKarte('Die Zahl unten', `Im Bruch ${f(k, n)} steht unten die ${n}. Was sagt sie über das Bild?`, { figuren: [], bruch: [k, n] }, [gleich, `Es hat ${n} gefärbte Teile`], gleich, 'Unten steht der Nenner. Er zählt nicht die Farbe.', `Der Nenner ${n} nennt alle Teile, auch die weissen.`),
    tippKarte('Welche Bilder passen?', `Welche Bilder haben ${n} Teile? Tippe alle an, die passen.`, { figuren, tippen: 'figur', raus: weg }, passt.join(','),
      (e) => { const falsch = zahl(e).filter((i) => !passt.includes(i)); return falsch.length ? `Ein angetipptes Bild hat ${figuren[falsch[0]].n} Teile. Zähle bei jedem Bild alle Teile.` : 'Es passen noch mehr Bilder. Zähle auch die weissen Teile.' }, `Diese ${passt.length} Bilder haben ${n} Teile.`),
    tippKarte('Die Zahl oben', `Oben steht die ${k}. Bei welchem Bild ${k === 1 ? 'ist 1 Teil' : `sind ${k} Teile`} gefärbt?`, { figuren, tippen: 'figur', einzeln: true, weg }, String(ziel),
      (e) => { const x = figuren[Number(e)]?.k ?? 0; return `Dort ${x === 1 ? 'ist 1 Teil' : `sind ${x} Teile`} gefärbt. Gesucht ${k === 1 ? 'ist 1' : `sind ${k}`}.` }, `${k} von ${n} Teilen ${k === 1 ? 'ist' : 'sind'} gefärbt: ${f(k, n)}.`),
  ]
}
/** Die vier Bilder der Aufgabe, gemischt */
const bilderVon = (a: Aufgabe) => gemischt(a.antworten.map((x) => ausAlt(x.alt ?? '')), a.id)
function platzKarte(titel: string, auftrag: string, b: BruchBild, k: number, n: number, wo: 'z' | 'n', tipp: string, weg: string): ErkKarte {
  return tippKarte(titel, auftrag, { ...b, tippen: 'platz', bruch: [k, n] }, wo, () => tipp, weg)
}
function faerbKarten(k: number, n: number, form: Form): ErkKarte[] {
  const leer = { figuren: [{ form, n, k: 0 }] }
  return [
    platzKarte('Alle Teile', `Welche Zahl in ${f(k, n)} sagt, wie viele Teile das ganze Bild hat? Tippe sie an.`, leer, k, n, 'n', 'Zähle die Teile im Bild und suche diese Zahl im Bruch.', `Unten steht der Nenner. Das Bild hat ${n} Teile.`),
    platzKarte('Diese Teile färben', 'Welche Zahl sagt dir, wie viele Teile du färben musst?', leer, k, n, 'z', ZAEHLER, `Oben steht der Zähler. Du färbst ${teile(k)}.`),
    malen('Färben', `Färbe ${f(k, n)}.`, k, n, form, 'Vergleiche mit dem Zähler.', `${k} von ${n} Teilen ${k === 1 ? 'ist' : 'sind'} gefärbt: ${f(k, n)}.`, { bruch: [k, n] }),
  ]
}
/** Gesagt ist, was weiss bleibt. fest: So viele Teile sind schon gefärbt */
function malenWeiss(titel: string, a: Aufgabe): ErkKarte {
  const { n, k, form, fest = 0 } = a.faerben!
  const w = n - k
  return tippKarte(titel, a.frage, { figuren: [{ form, n, k: fest }], tippen: 'teile', malen: true, nurAnzahl: k - fest }, String(k - fest), (e) => { const x = n - fest - Number(e); return `Jetzt ${x === 0 ? 'ist kein Teil' : x === 1 ? 'ist 1 Teil' : `sind ${x} Teile`} weiss. Es ${w === 1 ? 'soll 1' : `sollen ${w}`} sein.` }, w === 1 ? '1 Teil ist weiss.' : `${w} Teile sind weiss.`)
}
function weissKartenFaerben(a: Aufgabe): ErkKarte[] {
  const { n, k, form, fest = 0 } = a.faerben!
  const w = n - k, jetzt = n - fest
  const b = bild({ figuren: [{ form, n, k: fest }] })
  return [
    fest ? zahlKarte('Jetzt weiss', 'Wie viele Teile sind jetzt noch weiss?', 'Weiss:', jetzt, 'Zähle nur die Teile ohne Farbe.', `${jetzt} Teile sind noch weiss.`, b)
      : zahlKarte('Alle Teile', 'Wie viele Teile hat das Bild?', 'Teile:', n, 'Zähle jedes Teil genau einmal.', `Das Bild hat ${n} Teile.`, b),
    zahlKarte('Diese Teile färben', `Von ${jetzt} weissen Teilen ${w === 1 ? 'soll 1' : `sollen ${w}`} weiss bleiben. Wie viele färbst du${fest ? ' noch' : ''}?`, 'Färben:', k - fest, 'Nimm die Teile weg, die weiss bleiben.', `${jetzt} − ${w} = ${k - fest}`, b),
    malenWeiss('Färben', a),
  ]
}
/** Mittel: Was sagt die Zahl über das Bild? */
function sinnKarten(a: Aufgabe): ErkKarte[] {
  const [k, n] = ersterBruch(a.frage)
  const unten = a.id.includes('nenner')
  const x = unten ? n : k
  const fig = { figuren: [{ form: standard(n), n, k }] }
  const wovon = unten ? 'alle Teile zusammen' : 'die gefärbten Teile'
  return [
    platzKarte('Der Platz im Bruch', `Wo steht die ${x} im Bruch? Tippe sie an.`, { figuren: [] }, k, n, unten ? 'n' : 'z', 'Schau dir beide Zahlen an, die über dem Strich und die unter dem Strich.', `Die ${x} steht ${unten ? 'unter' : 'über'} dem Strich. Sie ist der ${unten ? 'Nenner' : 'Zähler'}.`),
    wahlKarte('Am Bild zählen', `So sieht das Bild aus. Wovon gibt es ${x}?`, fig, ['alle Teile zusammen', 'die gefärbten Teile', 'die weissen Teile'], wovon, 'Zähle zuerst die orangen, dann die weissen Teile.', unten ? `Es sind ${n} Teile.` : gefaerbt(k)),
    wahlKarte('Deine Aufgabe', a.frage, { ...fig, bruch: [k, n] }, a.antworten.map((y) => y.text), a.antworten[a.richtig].text, 'Denke an das, was du am Bild gezählt hast.', a.antworten[a.richtig].feedback ?? ''),
  ]
}
/** Schwer: Eine Zahl ist bekannt, die andere wird ausgerechnet */
function raetselBruch(titel: string, a: Aufgabe): ErkKarte {
  const { zaehler: k, nenner: n } = a.eingabe!
  return { ...bruchKarte(titel, a.frage, null, k, n, { z: 'ein', n: 'ein' }, a.antworten[0].feedback ?? '', 'Unten steht der Nenner. Lies die Angaben noch einmal.'), ...(titel === 'Neue Zahlen' ? { neu: true } : {}) }
}
function raetselKarten(a: Aufgabe): ErkKarte[] {
  const { zaehler: k, nenner: n } = a.eingabe!
  const kleiner = a.id.includes('kleiner')
  const mal = n / k
  return [
    wahlKarte('Die bekannte Zahl', kleiner ? `Der Nenner ist ${n}. Wo steht er im Bruch?` : `Der Zähler ist ${k}. Wo steht er im Bruch?`, null, ['über dem Strich', 'unter dem Strich'], kleiner ? 'unter dem Strich' : 'über dem Strich', kleiner ? 'Der Nenner nennt alle Teile.' : 'Der Zähler zählt die gefärbten Teile.', kleiner ? `Die ${n} steht unten.` : `Die ${k} steht oben.`),
    kleiner ? zahlKarte('Die andere Zahl', `Der Zähler ist um ${n - k} kleiner als ${n}. Wie gross ist er?`, 'Zähler:', k, `Rechne ${n} minus ${n - k}.`, `${n} − ${n - k} = ${k}`)
      : zahlKarte('Die andere Zahl', `Der Nenner ist ${mal === 2 ? 'doppelt' : mal === 3 ? 'dreimal' : 'viermal'} so gross wie ${k}. Wie gross ist er?`, 'Nenner:', n, `Rechne ${k} mal ${mal}.`, `${k} ⋅ ${mal} = ${n}`),
    raetselBruch('Deine Aufgabe', a),
  ]
}
function zaehlerNennerKarten(k: number, n: number, nenner: boolean): ErkKarte[] {
  const form = standard(n)
  const fig = { figuren: [{ form, n, k }] }
  const x = nenner ? n : k
  const wer = nenner ? 'Nenner' : 'Zähler'
  return [
    zahlKarte(nenner ? 'Alle Teile' : 'Die gefärbten Teile', `Das Bild zeigt ${f(k, n)}. ${nenner ? 'Welche Zahl nennt alle Teile?' : 'Welche Zahl zählt die gefärbten Teile?'}`, 'Zahl:', x, nenner ? 'Zähle die gefärbten und die weissen Teile zusammen.' : 'Zähle nur die orangen Teile.', nenner ? `Das Bild hat ${n} Teile.` : gefaerbt(k), bild(fig)),
    platzKarte('Der Platz im Bruch', nenner ? 'Der Nenner nennt alle Teile. Wo steht er im Bruch? Tippe ihn an.' : 'Der Zähler zählt die gefärbten Teile. Wo steht er im Bruch? Tippe ihn an.', fig, k, n, nenner ? 'n' : 'z', nenner ? 'Suche im Bruch die Zahl für alle Teile.' : 'Suche im Bruch die Zahl für die gefärbten Teile.', `Der ${wer} steht ${nenner ? 'unter' : 'über'} dem Strich.`),
    zahlKarte(`Der ${wer}`, `Welche Zahl ist also der ${wer} von ${f(k, n)}?`, `${wer}:`, x, `Der ${wer} steht ${nenner ? 'unter' : 'über'} dem Strich.`, `${x} ist der ${wer}.`, bild({ ...fig, bruch: [k, n] })),
  ]
}

/* ---------- Brüche sagen ---------- */
const HOERST = (n: number) => (n === 2 ? 'Stell dir vor, du teilst gerecht mit einem anderen Kind.' : `Welche Zahl hörst du in «${TEIL[n]}»?`)
/** Bruch lesen: ohne die letzte Frage */
function lesenAnfang(k: number, n: number): ErkKarte[] {
  const form = standard(n)
  const fig: BruchFigur = { form, n, k }
  if (n === 2) return [alleTippen(fig, [{ name: 'alle Teile', t: '?', d: '2' }])]
  const andere = n === 3 ? [4, 5] : n >= 9 ? [n - 1, n - 2] : [n - 1, n + 1]
  const name = (x: number) => `ein ${TEIL[x]}`
  return [
    wahlKarte('Ein einzelnes Teil', `${NAME[form][1]} hat ${n} gleich grosse Teile. Wie heisst ein Teil?`, { figuren: [fig] }, [n, ...andere].map(name), name(n), n === 3 ? 'Im Wort steckt fast die Zahl der Teile.' : 'Im Wort hörst du die Zahl der Teile.', `${n} gleich grosse Teile: Jedes ist ein ${TEIL[n]}.`),
    zahlKarte('Wie viele?', `Wie viele ${TEIL[n]} sind gefärbt?`, `${TEIL[n]}:`, k, 'Zähle nur die orangen Teile.', `${k} von ${n} Teilen ${k === 1 ? 'ist' : 'sind'} gefärbt.`, bild({ figuren: [fig] })),
  ]
}
function hoerenAnfang(k: number, n: number): ErkKarte[] {
  const form = standard(n)
  return [
    zahlKarte('Der Name der Teile', n === 2 ? 'Du hörst «Hälfte». In wie viele gleich grosse Teile ist das Ganze geteilt?' : `Du hörst «${TEIL[n]}». In wie viele gleich grosse Teile ist das Ganze geteilt?`, 'Teile:', n, HOERST(n), `Bei «${TEIL[n]}» ist das Ganze in ${n} gleich grosse Teile geteilt.`),
    malen('Färben', n === 2 ? `${NAME[form][1]} hat 2 gleich grosse Teile. Färbe die Hälfte.` : `Jedes Teil ist ein ${TEIL[n]}. Färbe ${wort(k, n)}.`, k, n, form, n === 2 ? 'Gesucht ist nur die Hälfte.' : `Gesucht ${k === 1 ? 'ist' : 'sind'} ${wort(k, n)}.`, n === 2 ? '1 von 2 Teilen ist gefärbt.' : `Das ${k === 1 ? 'ist' : 'sind'} ${wort(k, n)}.`),
  ]
}
function sprechKarten(a: Aufgabe): ErkKarte[] {
  const art = sprechArt(a)
  if (art === 'von') {
    const [k, n] = ersterBruch(a.antworten[a.richtig].text)
    const sache = /(Pizza|Schokolade|Kuchen|Wassermelone)/.exec(a.frage)?.[1] ?? 'Pizza'
    const form: Form = sache !== 'Schokolade' ? 'kreis' : standard(n)
    const voll: BruchFigur = { form, n, k: n }
    const die = sache === 'Kuchen' ? 'der Kuchen' : `die ${sache}`
    return [
      zahlKarte('Alle Stücke', `In wie viele Stücke ist ${die} geteilt?`, 'Stücke:', n, 'Zähle alle Stücke.', `${sache === 'Kuchen' ? 'Der' : 'Die'} ${sache} hat ${n} Stücke.`, bild({ figuren: [voll] })),
      tippKarte('Deine Stücke', k === 1 ? 'Du isst 1 Stück. Tippe es an.' : `Du isst ${k} Stücke. Tippe sie an.`, { figuren: [voll], tippen: 'teile', essen: true, nurAnzahl: k }, String(k), (e) => `Angetippt ${e === '1' ? 'ist 1 Stück' : `sind ${e} Stücke`}. Lies noch einmal, wie viele du isst.`, `Du isst ${k} von ${n} Stücken.`),
      bruchKarte('Der Bruch', `Welchen Bruch ${sache === 'Kuchen' ? 'des Kuchens' : `der ${sache}`} isst du? Schreibe ihn.`, { figuren: [voll], essen: true, nurAnzahl: -k }, k, n, { z: 'ein', n: 'ein' }, `${k} von ${n} Stücken: ${f(k, n)}.`, 'Unten stehen alle Stücke, auch die gegessenen.'),
    ]
  }
  if (art === 'lesen') {
    const [k, n] = ersterBruch(a.frage)
    const r = a.antworten[a.richtig].text
    return [...lesenAnfang(k, n), wahlKarte('Der ganze Bruch', a.frage, { figuren: [{ form: standard(n), n, k }], bruch: [k, n] }, a.antworten.map((x) => x.text), r, n === 2 ? 'Dafür gibt es ein besonderes Wort. Denke ans gerechte Teilen zu zweit.' : 'Zuerst sagst du den Zähler, dann den Namen der Teile.', `${f(k, n)} heisst «${klein(r)}».`)]
  }
  const [k, n] = ersterBruch(a.antworten[a.richtig].text)
  return [...hoerenAnfang(k, n), bruchKarte('Der Bruch', n === 2 ? 'Schreibe die Hälfte als Bruch.' : `Schreibe «${wort(k, n)}» als Bruch.`, { figuren: [{ form: standard(n), n, k }] }, k, n, { z: 'ein', n: 'ein' }, `«${wort(k, n).charAt(0).toUpperCase()}${wort(k, n).slice(1)}» schreibt man ${f(k, n)}.`)]
}
const sprechArt = (a: Aufgabe) => (a.id.includes('-von-') ? 'von' : /-lesen-|-d-.*-wort$/.test(a.id) ? 'lesen' : 'schreiben')

/* ---------- Stimmt das? ---------- */
const stimmtArt = (a: Aufgabe) => { const x = a.id.replace('stimmt-das-', ''); return x[0] === 'a' ? 'regel' : x[0] === 'b' ? x.slice(0, 2) : /von/.test(a.frage) ? 'von' : /liest/.test(a.frage) ? 'lesen' : 'schreiben' }
function stimmtKarten(a: Aufgabe): ErkKarte[] {
  const art = stimmtArt(a)
  const schluss = (tipp: string, b: BruchBild): ErkKarte => ({ ...wahlKarte('Stimmt das?', `Stimmt diese Aussage? «${a.frage.replace(/«/g, '‹').replace(/»/g, '›').replace(/\.$/, '')}»`, b, a.antworten.map((x) => x.text), a.antworten[a.richtig].text, tipp, a.antworten[a.richtig].feedback ?? ''), wahl: ['Stimmt', 'Stimmt nicht'] })
  if (art === 'regel') {
    const nenner = a.frage.includes('Nenner')
    const fig: BruchBild = { figuren: [{ form: 'streifen', n: 4, k: 3 }] }
    const wer = nenner ? 'Nenner' : 'Zähler'
    const wo = /steht (unter|über)/.test(a.frage)
    return [
      platzKarte('Ein Beispiel', nenner ? 'Hier sind 3 von 4 Teilen gefärbt. Tippe im Bruch die Zahl an, die alle Teile nennt.' : 'Hier sind 3 von 4 Teilen gefärbt. Tippe im Bruch die Zahl an, die die gefärbten Teile zählt.', fig, 3, 4, nenner ? 'n' : 'z', nenner ? 'Zähle alle Teile und suche diese Zahl im Bruch.' : 'Zähle die orangen Teile und suche diese Zahl im Bruch.', nenner ? 'Die 4 nennt alle Teile.' : 'Die 3 zählt die gefärbten Teile.'),
      wahlKarte('Der Name', nenner ? 'Die 4 nennt, in wie viele gleich grosse Teile das Ganze geteilt ist. Wie heisst diese Zahl?' : 'Die 3 zählt die gefärbten Teile. Wie heisst diese Zahl?', { ...fig, bruch: [3, 4] }, ['Zähler', 'Nenner'], wer, 'Der Name kommt von dem, was die Zahl tut.', nenner ? 'Der Nenner nennt alle Teile.' : 'Der Zähler zählt die gefärbten Teile.'),
      schluss(wo ? `Schau, wo die ${nenner ? 4 : 3} steht.` : `Schau, was die ${nenner ? 4 : 3} im Bild zählt.`, { ...fig, bruch: [3, 4] }),
    ]
  }
  if (art === 'von') {
    return [
      malen('Färben', 'Färbe 3 von 4 Teilen.', 3, 4, 'streifen', 'Gesucht sind 3 von 4.', '3 von 4 Teilen sind gefärbt.'),
      bruchKarte('Der Bruch', 'Schreibe dazu den Bruch.', { figuren: [{ form: 'streifen', n: 4, k: 3 }] }, 3, 4, { z: 'ein', n: 'ein' }, '3 gefärbte Teile oben, 4 Teile unten: {3|4}.'),
      schluss('Vergleiche mit deinem Bruch.', { figuren: [{ form: 'streifen', n: 4, k: 3 }], bruch: [3, 4] }),
    ]
  }
  if (art === 'lesen') { const [k, n] = ersterBruch(a.frage); return [...lesenAnfang(k, n), schluss('Vergleiche das Wort mit dem Namen der Teile.', { figuren: [{ form: standard(n), n, k }] })] }
  if (art === 'schreiben') { const [k, n] = ausWort(a.frage)!; return [...hoerenAnfang(k, n), schluss('Oben müssen die gefärbten Teile stehen, unten alle Teile.', { figuren: [{ form: standard(n), n, k }] })] }
  const [k, n] = ersterBruch(a.frage)
  const fig: BruchBild = { figuren: [{ form: standard(n), n, k }] }
  const nenner = art === 'b2' || (art === 'b1' && a.frage.includes('Nenner'))
  const frage = nenner ? 'Wie viele Teile hat es insgesamt?' : 'Wie viele Teile sind gefärbt?'
  return [
    zahlKarte('Das Bild prüfen', `Das Bild zeigt ${f(k, n)}. ${frage}`, 'Teile:', nenner ? n : k, nenner ? 'Zähle auch die weissen Teile mit.' : 'Zähle nur die orangen Teile.', nenner ? `Das Bild hat ${n} Teile.` : gefaerbt(k), bild(fig)),
    ...(art === 'b1' ? [wahlKarte('Der Name', nenner ? 'Diese Zahl nennt alle Teile. Wie heisst sie im Bruch?' : 'Diese Zahl zählt die gefärbten Teile. Wie heisst sie im Bruch?', { ...fig, bruch: [k, n] }, ['Zähler', 'Nenner'], nenner ? 'Nenner' : 'Zähler', 'Der Name kommt von dem, was die Zahl tut.', nenner ? `Die ${n} ist der Nenner.` : `Die ${k} ist der Zähler.`)] : []),
    schluss('Vergleiche mit deiner Zahl vom Bild.', { ...fig, bruch: [k, n] }),
  ]
}

/** Der Weg zur Antwort der gelösten Aufgabe */
export function bruchWeg1(a: Aufgabe): ErkKarte[] {
  const neu = dazuWeg(a)
  if (neu) return neu
  switch (a.vorlage) {
    case 'bruchteil-gefaerbt': return gefaerbtKarten(ausAlt(a.bild!.alt))
    case 'bruch-schreiben': return schreibKarten(ausAlt(a.bild!.alt))
    case 'bruch-zu-bild': return zuBildKarten(a)
    case 'bruch-faerben': return a.id.includes('-wei') ? weissKartenFaerben(a) : faerbKarten(a.faerben!.k, a.faerben!.n, a.faerben!.form)
    case 'zaehler-nenner': return a.eingabe ? raetselKarten(a) : a.schwierigkeit === 2 ? sinnKarten(a) : zaehlerNennerKarten(...ersterBruch(a.frage), a.frage.includes('Nenner'))
    case 'stimmt-das': return stimmtKarten(a)
    default: return sprechKarten(a)
  }
}
/** Dieselbe Art für «Jetzt du» */
export function bruchBauart1(a: Aufgabe): string {
  if (a.vorlage === 'stimmt-das') return `stimmt|${stimmtArt(a)}`
  if (a.vorlage === 'bruch-sprechen' && istDazu(a)) return `sprechen|neu|${a.schwierigkeit}`
  if (a.vorlage === 'bruch-sprechen') return `sprechen|${sprechArt(a)}|${a.schwierigkeit}`
  if (a.vorlage === 'zaehler-nenner') return `zn|${a.id.replace(/-\d+/g, '')}`
  return `${a.vorlage}|${a.schwierigkeit}`
}
/** Die neue Aufgabe am Schluss, so wie sie auf der Aufgabenseite steht */
export function bruchJetztDu(a: Aufgabe): ErkKarte {
  if (istDazu(a)) return heftJetztDu(a, dazuWeg(a) ?? [])
  const weg = a.antworten[a.richtig].feedback ?? ''
  const tipp = a.hinweise?.[0] ?? ''
  const basis = { neu: true, tipp, tippZu: () => tipp }
  if (a.vorlage === 'bruch-zu-bild') {
    const [k, n] = ersterBruch(a.frage)
    const figuren = bilderVon(a)
    return { ...tippKarte('Neue Zahlen', a.frage, { figuren, tippen: 'figur', einzeln: true }, String(figuren.findIndex((x) => x.n === n && x.k === k)), basis.tippZu, weg), ...basis }
  }
  if (a.faerben && a.id.includes('-wei')) return { ...malenWeiss('Neue Zahlen', a), neu: true }
  if (a.faerben) return { ...malen('Neue Zahlen', a.frage, a.faerben.k, a.faerben.n, a.faerben.form, 'Vergleiche mit dem Zähler.', weg), neu: true }
  if (a.vorlage === 'zaehler-nenner' && a.eingabe) return raetselBruch('Neue Zahlen', a)
  if (a.eingabe) return { ...bruchKarte('Neue Zahlen', a.frage, { figuren: [ausAlt(a.bild!.alt)] }, a.eingabe.zaehler, a.eingabe.nenner, { z: 'ein', n: 'ein' }, weg), neu: true }
  return { ...wahlKarte('Neue Zahlen', a.frage, a.vorlage === 'bruchteil-gefaerbt' ? { figuren: [ausAlt(a.bild!.alt)] } : null, a.antworten.map((x) => x.text), a.antworten[a.richtig].text, tipp, weg), ...(a.vorlage === 'stimmt-das' ? { titel: 'Neue Aussage', auftrag: `Stimmt diese Aussage? «${a.frage.replace(/«/g, '‹').replace(/»/g, '›').replace(/\.$/, '')}»`, wahl: ['Stimmt', 'Stimmt nicht'] } : {}), neu: true }
}
