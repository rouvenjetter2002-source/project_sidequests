/* Der Weg für die Erklärungen zu Grundoperationen, Level 1 (siehe docs/GRUNDOPERATIONEN-ERKLAERUNGEN-1.md).
   Jeder Weg nimmt die Zahlen der gelösten Aufgabe. Danach kommt «Jetzt du»: das gleiche Spiel mit neuen Zahlen. */
import type { Aufgabe, GrundSpiel, GrundSpiel1 } from './types'
import type { ErkBild, ErkKarte } from './erklaerungKarte'
import { spielLoesung as loesungVon } from './grundSpiel'
import { gitterReihenfolge, GRUND1_VORLAGEN, mauerSchritte, mitteVon, rechtecke, spielLoesung } from './grundStufe1'

export type Farbe = '' | 'blau' | 'orange'
/** Ein Punkt: Spalte, Reihe, Farbe */
export type ErkPunkt = [spalte: number, reihe: number, farbe: 'blau' | 'orange']
export type GrundBild =
  /** «ziel» ist der gesuchte Stein, «aktiv» die zwei Steine, die dabei helfen (der obere zuerst) */
  | { art: 'mauer'; steine: (number | null)[]; ziel: number; wert: number | null; aktiv: number[]; weg: 'plus' | 'minus' }
  /** Die mittleren Steine sind in ihre Stücke zerlegt. phase 1: Stücke zählen, 2: blaue wegnehmen, 3: halbieren */
  | { art: 'teile'; oben: number; links: number; rechts: number; mitte: number; phase: 1 | 2 | 3 }
  | { art: 'karten'; karten: number[]; fest: number[]; einer: boolean; tippbar: boolean; loesung: number[]; verdoppelt?: boolean }
  | { art: 'strahl'; ohne: number; zahl: number }
  /** Nach der Antwort gleiten die Punkte von «vor» nach «nach» */
  | { art: 'punkte'; vor: ErkPunkt[]; nach: ErkPunkt[]; spalten: number; reihen: number; zeile?: { t: string; f: Farbe }[] }
  | { art: 'gitter'; felder: (number | null)[]; ziel: number | null; wert: number | null; aktiv: number[]; tippbar: number[]; chips?: number[]; loesung: number[] }

type Mauer = Extract<GrundSpiel1, { art: 'mauer' }>
type Ziel = Extract<GrundSpiel1, { art: 'ziel' }>
type Zeichen = Extract<GrundSpiel1, { art: 'zeichen' }>
type Gitter = Extract<GrundSpiel1, { art: 'gitter' }>

export const nb = (t: string) => t.replace(/ ([·:+−=]) /g, '\u00a0$1\u00a0')
const g = (x: GrundBild): ErkBild => ({ art: 'grund', g: x })
const punkte = (n: number) => (n === 1 ? '1 Punkt' : `${n} Punkte`)
const jePunkte = (n: number) => (n === 1 ? '1 Punkt' : `${n} Punkten`)
const reihen = (n: number) => (n === 1 ? '1 Reihe' : `${n} Reihen`)
const summe = (z: number[]) => z.reduce((a, b) => a + b, 0)
const VON = [2, 3, 4, 5, 6, 7, 8, 9, 10]

export type Kern = Pick<ErkKarte, 'titel' | 'auftrag' | 'bild' | 'tipp'>
const fertig = (k: ErkKarte): ErkKarte => ({ ...k, auftrag: nb(k.auftrag), tipp: nb(k.tipp), loesung: nb(k.loesung), lob: nb(k.lob) })
export const zahl = (k: Kern, label: string, richtig: number, weg: string) => fertig({ ...k, label, art: 'zahl', richtig: String(richtig), loesung: weg, lob: weg })
export const wahl = (k: Kern & Pick<ErkKarte, 'tippZu'>, antworten: string[], richtig: string, weg: string) => fertig({ ...k, label: '', art: 'wahl', wahl: antworten.map(nb), richtig: nb(richtig), loesung: weg, lob: weg })
export const auswahl = (k: Kern & Pick<ErkKarte, 'tippZu'>, richtig: number[], weg: string) => fertig({ ...k, label: '', art: 'mehr', richtig: schluessel(richtig), loesung: weg, lob: weg })
export const spielKarte = (k: Omit<Kern, 'bild'>, spiel: GrundSpiel, weg: string) => fertig({ ...k, bild: null, label: '', art: 'spiel', spiel, richtig: schluesselSpiel(spiel), loesung: weg, lob: weg })
/** Angetippte Teile als Text, in fester Reihenfolge */
export const schluessel = (nr: number[]) => [...nr].sort((a, b) => a - b).join(',')
const schluesselSpiel = (s: GrundSpiel) => loesungVon(s).join('|')
const nummern = (t: string) => t.split(',').filter(Boolean).map(Number)

/* ---------- Zahlenmauer ---------- */
const UNTER: Record<number, [number, number]> = { 0: [1, 2], 1: [3, 4], 2: [4, 5] }
/** Minus in zwei Schritten (nicht, wenn dabei zufällig das Ergebnis im Tipp stünde) */
const minusTipp = (a: number, b: number) => (b > 10 && b % 10 && ![b - (b % 10), b % 10].includes(a - b) ? `Rechne zuerst ${a} − ${b - (b % 10)}, dann noch − ${b % 10}.` : `Rechne ${a} − ${b}.`)

function mauerWeg(s: Mauer): ErkKarte[] {
  const w = s.werte
  const schritte = mauerSchritte(w, s.gegeben)
  if (schritte[0].art === 'mitte') return mauerSchwer(s)
  const da = w.map((x, i) => (s.gegeben[i] ? x : null))
  const karten: ErkKarte[] = []
  let ersterMinus = true
  for (const { stein, art } of schritte) {
    const oben = art === 'plus' ? stein : Number(Object.keys(UNTER).find((o) => UNTER[Number(o)].includes(stein) && da[Number(o)] !== null && UNTER[Number(o)].every((u) => u === stein || da[u] !== null)))
    const [l, r] = UNTER[oben]
    const nachbar = stein === l ? r : l
    const bild = g({ art: 'mauer', steine: [...da], ziel: stein, wert: w[stein], aktiv: art === 'plus' ? [l, r] : [oben, nachbar], weg: art === 'plus' ? 'plus' : 'minus' })
    if (art === 'plus') {
      karten.push(zahl({
        titel: stein === 0 ? 'Der oberste Stein' : 'Zwei Steine zusammen',
        auftrag: stein === 0 ? 'Wie gross ist der oberste Stein?' : `Der Stein mit dem ? ist so gross wie ${w[l]} und ${w[r]} zusammen. Wie gross ist er?`,
        bild, tipp: stein === 0 ? `Es zählen nur die zwei Steine direkt darunter: ${w[l]} und ${w[r]}.` : `Rechne ${w[l]} + ${w[r]}. Zuerst die Zehner, dann die Einer.`,
      }, 'Stein:', w[stein], `${w[l]} + ${w[r]} = ${w[stein]}`))
    } else {
      const rechnung = `${w[oben]} − ${w[nachbar]}`
      if (ersterMinus) karten.push(wahl({
        titel: 'Plus oder minus?', auftrag: `${w[nachbar]} und der Stein mit dem ? sind zusammen ${w[oben]}. Welche Rechnung passt?`, bild: g({ art: 'mauer', steine: [...da], ziel: stein, wert: null, aktiv: [oben, nachbar], weg: 'minus' }),
        tipp: `Der gesuchte Stein ist nur ein Teil der ${w[oben]}. Ist er grösser oder kleiner als ${w[oben]}?`,
      }, [`${w[oben]} + ${w[nachbar]}`, rechnung], rechnung, `Nimm die ${w[nachbar]} von der ${w[oben]} weg. Der Rest ist der gesuchte Stein.`))
      karten.push(zahl({
        titel: 'Was bleibt übrig?', auftrag: ersterMinus ? 'Wie gross ist also der gesuchte Stein?' : `${w[nachbar]} und der Stein mit dem ? sind zusammen ${w[oben]}. Wie gross ist er?`, bild, tipp: minusTipp(w[oben], w[nachbar]),
      }, 'Stein:', w[stein], `${rechnung} = ${w[stein]}`))
      ersterMinus = false
    }
    da[stein] = w[stein]
  }
  return karten
}

function mauerSchwer(s: Mauer): ErkKarte[] {
  const [oben, ml, mr, links, mitte, rechts] = s.werte
  const teile = (phase: 1 | 2 | 3) => g({ art: 'teile', oben, links, rechts, mitte, phase })
  return [
    zahl({ titel: `Woraus besteht die ${oben}?`, auftrag: `Die mittleren Steine sind aufgeteilt. Wie oft steckt der Stein mit dem ? in der ${oben}?`, bild: teile(1), tipp: 'Zähle in der mittleren Reihe die orangen Stücke.' }, 'Anzahl:', 2, 'Er steckt links und rechts drin, also zweimal.'),
    zahl({ titel: 'Die blauen Stücke wegnehmen', auftrag: `Nimm ${links} und ${rechts} von der ${oben} weg. Wie viel bleibt?`, bild: teile(2), tipp: `Rechne ${oben} − ${links}. Nimm dann noch ${rechts} weg.` }, 'Bleibt:', 2 * mitte, `${oben} − ${links} − ${rechts} = ${2 * mitte}`),
    zahl({ titel: 'Halbieren', auftrag: `Die zwei orangen Steine sind gleich gross und zusammen ${2 * mitte}. Wie gross ist einer?`, bild: teile(3), tipp: `Teile die ${2 * mitte} in zwei gleiche Teile.` }, 'Stein:', mitte, `${2 * mitte} : 2 = ${mitte}`),
    spielKarte({ titel: 'Die Mauer fertig bauen', auftrag: 'Fülle die zwei Steine in der Mitte aus.', tipp: `Links liegen ${links} und ${mitte} darunter, rechts ${mitte} und ${rechts}.` },
      { ...s, gegeben: [true, false, false, true, true, true] }, `${links} + ${mitte} = ${ml} und ${mitte} + ${rechts} = ${mr}`),
  ]
}

/* ---------- Triff das Ziel ---------- */
const einer = (n: number) => n % 10
const plus = (z: number[]) => z.join(' + ')
const einerRechnung = (karten: number[]) => (karten.length > 1 ? `${plus(karten.map(einer))} = ${summe(karten.map(einer))}.` : '')

function zielWeg(s: Ziel): ErkKarte[] {
  const k = s.karten
  const loesung = spielLoesung(s).flatMap((x, i) => (x ? [i] : []))
  const paare = k.flatMap((_, i) => k.slice(i + 1).map((__, j) => [i, i + 1 + j]))
  const nachrechnen = (nr: number[], tipp: string) => zahl({ titel: 'Stimmt die Summe?', auftrag: `Rechne nach: ${plus(nr.map((i) => k[i]))} = ?`, bild: g({ art: 'karten', karten: k, fest: nr, einer: false, tippbar: false, loesung: nr }), tipp }, 'Zusammen:', s.ziel, `${plus(nr.map((i) => k[i]))} = ${s.ziel}`)

  if (s.anzahl === 2) {
    const passend = paare.filter((p) => summe(p.map((i) => einer(k[i]))) % 10 === s.ziel % 10)
    const e = s.ziel % 10
    /* 0 geht nicht (keine Karte endet auf 0), 1 auch nicht, 19 ist zu gross */
    const moeglich = e < 2 ? `${10 + e}` : e === 9 ? '9' : `${e} oder ${10 + e}`
    const mehrere = passend.length > 1
    const richtig = [...new Set(passend.flat())]
    const [a, b] = loesung.map((i) => k[i])
    const karten = [auswahl({
      titel: 'Zuerst nur die Einer',
      auftrag: mehrere
        ? `Zusammen sollen es ${s.ziel} sein. Die Einer von zwei Karten müssen also ${moeglich} geben. Tippe alle Karten an, die infrage kommen.`
        : `Zusammen sollen es ${s.ziel} sein. Tippe zwei Karten an, deren Einer zusammen ${moeglich} geben.`,
      bild: g({ art: 'karten', karten: k, fest: [], einer: true, tippbar: true, loesung: richtig }),
      tipp: `Gesucht ist ${moeglich}.`,
      tippZu: (t) => nb(mehrere ? `Es gibt mehr als ein Paar. Prüfe jede Karte mit jeder anderen: Geben die Einer ${moeglich}?` : nummern(t).length === 2 ? `${einerRechnung(nummern(t).map((i) => k[i]))} Gesucht ist ${moeglich}.` : 'Es müssen genau zwei Karten sein.'),
    }, richtig, [...new Set(passend.map((p) => einerRechnung(p.map((i) => k[i]))))].join(' '))]
    if (mehrere) {
      const text = (p: number[]) => plus(p.map((i) => k[i]))
      karten.push(wahl({
        titel: 'Jetzt auch die Zehner', auftrag: `Bei diesen Paaren passen die Einer. Welches Paar gibt ${s.ziel}?`,
        bild: g({ art: 'karten', karten: k, fest: richtig, einer: false, tippbar: false, loesung }), tipp: 'Zähle bei jedem Paar jetzt auch die Zehner zusammen.',
      }, passend.map(text), text(loesung), `Bei ${text(loesung)} passen auch die Zehner.`))
    }
    karten.push(nachrechnen(loesung, `Rechne ${a - einer(a)} + ${b - einer(b)} und ${einer(a)} + ${einer(b)}.`))
    return karten
  }

  const gross = loesung.reduce((a, b) => (k[b] > k[a] ? b : a))
  const rest = s.ziel - k[gross]
  const zwei = loesung.filter((i) => i !== gross)
  return [
    zahl({ titel: 'Mit einer Karte beginnen', auftrag: `Die ${k[gross]} gehört dazu. Wie viel fehlt noch bis ${s.ziel}?`, bild: g({ art: 'karten', karten: k, fest: [gross], einer: false, tippbar: false, loesung: [gross] }), tipp: minusTipp(s.ziel, k[gross]) }, 'Es fehlen:', rest, `${s.ziel} − ${k[gross]} = ${rest}`),
    auswahl({
      titel: 'Zwei Karten fehlen noch', auftrag: `Welche zwei Karten geben zusammen ${rest}? Tippe sie an. Schau zuerst auf die Einer.`,
      bild: g({ art: 'karten', karten: k, fest: [gross], einer: true, tippbar: true, loesung: zwei }), tipp: `Gesucht ist ${rest}.`,
      tippZu: (t) => nb(nummern(t).length === 2 ? `${plus(nummern(t).map((i) => k[i]))} = ${summe(nummern(t).map((i) => k[i]))}. Gesucht ist ${rest}.` : 'Es müssen genau zwei Karten sein.'),
    }, zwei, `${plus(zwei.map((i) => k[i]))} = ${rest}`),
    nachrechnen([gross, ...zwei], `${plus(zwei.map((i) => k[i]))} = ${rest}. Zähle ${k[gross]} dazu.`),
  ]
}

function zeichenWeg(s: Zeichen): ErkKarte[] {
  const z = s.zahlen
  const alles = summe(z)
  const letzte = z[z.length - 1]
  const minus = spielLoesung(s).flatMap((x, i) => (x === '−' ? [i + 1] : []))
  const zuViel = alles - s.ziel
  const eine = minus.length === 1
  const bild = (tippbar: boolean, verdoppelt = false) => g({ art: 'karten', karten: z, fest: [], einer: false, tippbar, loesung: tippbar ? minus : z.map((_, i) => i), verdoppelt })
  const worte = minus.map((i) => `die ${z[i]}`).join(' und ')
  return [
    zahl({ titel: 'Zuerst überall plus', auftrag: `Setze überall + ein: ${plus(z)}. Wie viel gibt das?`, bild: bild(false), tipp: `${z[0]} + ${z[1]} = ${z[0] + z[1]}. Zähle ${z[2]} und ${z[3]} dazu.` }, 'Zusammen:', alles, `${plus(z)} = ${alles}`),
    zahl({ titel: 'Was macht ein Minus?', auftrag: `Aus + ${letzte} wird − ${letzte}. Um wie viel wird das Ergebnis kleiner?`, bild: g({ art: 'strahl', ohne: alles - letzte, zahl: letzte }), tipp: `Miss von ${alles} zurück bis ${alles - 2 * letzte}. Das sind zwei Sprünge.` }, 'Kleiner um:', 2 * letzte, `Zweimal ${letzte} ist ${2 * letzte}. Ein Minus macht das Doppelte aus.`),
    auswahl({
      titel: eine ? 'Welche Zahl braucht ein Minus?' : 'Welche Zahlen brauchen ein Minus?',
      auftrag: `${alles} ist ${zuViel} zu viel. Jedes Minus macht das Doppelte der Zahl aus. ${eine ? 'Tippe die Zahl an, die ein Minus braucht.' : 'Tippe die zwei Zahlen an, die ein Minus brauchen.'}`,
      bild: bild(true, true), tipp: `Gesucht ist ${zuViel}.`,
      tippZu: (t) => {
        const n = nummern(t).map((i) => z[i])
        return nb(n.length !== minus.length ? (eine ? 'Es ist nur eine Zahl.' : 'Es sind genau zwei Zahlen.') : `Das Doppelte von ${plus(n)} ist ${2 * summe(n)}. Gesucht ist ${zuViel}.`)
      },
    }, minus, `Das Doppelte von ${plus(minus.map((i) => z[i]))} ist ${zuViel}.`),
    spielKarte({ titel: 'Die Zeichen einsetzen', auftrag: `Setze + oder − ein, damit ${s.ziel} herauskommt.`, tipp: eine ? `Nur ${worte} bekommt ein Minus.` : `${worte.replace(/^d/, 'D')} bekommen ein Minus.` }, s,
      `${z.map((x, i) => (i ? `${minus.includes(i) ? '−' : '+'} ${x}` : x)).join(' ')} = ${s.ziel}`),
  ]
}

/* ---------- Punktefeld ---------- */
const feld = (r: number, p: number, farbe: (r: number, p: number) => 'blau' | 'orange' = () => 'blau'): ErkPunkt[] =>
  Array.from({ length: r * p }, (_, i): ErkPunkt => [i % p, Math.floor(i / p), farbe(Math.floor(i / p), i % p)])
/** Punkte, die noch nicht verteilt sind: in Reihen zu 10, ab der Zeile «ab» */
const lose = (n: number, ab = 0): ErkPunkt[] => Array.from({ length: n }, (_, i): ErkPunkt => [i % 10, ab + Math.floor(i / 10), 'orange'])

/** r Reihen mit je p Punkten in zwei einfache Stücke: zuerst die 5er */
function zerlege(r: number, p: number): { spalten: boolean; a: number; b: number } {
  if (p > 5) return { spalten: true, a: 5, b: p - 5 }
  return r > 5 ? { spalten: false, a: 5, b: r - 5 } : { spalten: false, a: 2, b: r - 2 }
}
function zerlegtBild(r: number, p: number, z: ReturnType<typeof zerlege>): ErkBild {
  const f = feld(r, p, (y, x) => ((z.spalten ? x : y) < z.a ? 'blau' : 'orange'))
  const zeile: { t: string; f: Farbe }[] = [{ t: nb(`${r} · ${p}`), f: '' }, { t: '=', f: '' }, { t: nb(z.spalten ? `${r} · ${z.a}` : `${z.a} · ${p}`), f: 'blau' }, { t: '+', f: '' }, { t: nb(z.spalten ? `${r} · ${z.b}` : `${z.b} · ${p}`), f: 'orange' }]
  return g({ art: 'punkte', vor: f, nach: f, spalten: p, reihen: r, zeile })
}

function reihenWeg(r: number, p: number): ErkKarte[] {
  if (p === 10) {
    const f = feld(r, 10, (_, x) => (x < 5 ? 'blau' : 'orange'))
    const bild = g({ art: 'punkte', vor: f, nach: f, spalten: 10, reihen: r })
    return [
      zahl({ titel: 'Zehner zählen', auftrag: `${reihen(r)} mit je 10 Punkten. Jede Reihe ist ein Zehner. Wie viele Zehner sind es?`, bild, tipp: 'Zähle die Reihen von oben nach unten.' }, 'Zehner:', r, `${reihen(r)}, also ${r} Zehner.`),
      zahl({ titel: 'Wie viele Punkte sind es?', auftrag: `${r} Zehner: Wie viele Punkte sind das?`, bild, tipp: `Zähle in Zehnerschritten, für jede der ${r} Reihen einen Schritt.` }, 'Punkte:', 10 * r, `${r} · 10 = ${10 * r}`),
    ]
  }
  const z = zerlege(r, p)
  const bild = zerlegtBild(r, p, z)
  const [n1, n2] = z.spalten ? [r * z.a, r * z.b] : [z.a * p, z.b * p]
  const [t1, t2] = z.spalten ? [`${r} · ${z.a}`, `${r} · ${z.b}`] : [`${z.a} · ${p}`, `${z.b} · ${p}`]
  const tipp = (n: number, farbe: string, t: string) => (z.spalten ? `In jeder der ${r} Reihen ${n === 1 ? 'ist 1 Punkt' : `sind ${n} Punkte`} ${farbe}. Rechne ${t}.` : `${n === 1 ? `1 Reihe ist ${farbe}, sie hat` : `${n} Reihen sind ${farbe}, jede hat`} ${punkte(p)}. Rechne ${t}.`)
  return [
    zahl({ titel: z.a === 5 ? 'Zuerst die 5er' : 'Zuerst zwei Reihen', auftrag: `${reihen(r)} mit je ${p} Punkten. Wie viele Punkte sind blau?`, bild, tipp: tipp(z.a, 'blau', t1) }, 'Blau:', n1, `${t1} = ${n1}`),
    zahl({ titel: 'Dann der Rest', auftrag: 'Wie viele Punkte sind orange?', bild, tipp: tipp(z.b, 'orange', t2) }, 'Orange:', n2, `${t2} = ${n2}`),
    zahl({ titel: 'Alle zusammen', auftrag: 'Wie viele Punkte sind es zusammen?', bild, tipp: `Zähle die blauen und die orangen zusammen: ${n1} + ${n2}.` }, 'Punkte:', r * p, `${n1} + ${n2} = ${r * p}, also ${r} · ${p} = ${r * p}`),
  ]
}

function anzahlWeg(r: number, gesamt: number): ErkKarte[] {
  const p = gesamt / r
  const a = p > 5 ? 5 : 2
  const rest = gesamt - r * a
  const dazu = p - a
  const hoch = r + Math.ceil(rest / 10) + 1
  const basis = feld(r, a)
  /* Der Rest liegt darunter und gleitet Reihe für Reihe an seinen Platz */
  const unten = lose(rest, r + 1)
  const verteilt = unten.map((_, i): ErkPunkt => [a + Math.floor(i / r), i % r, 'orange'])
  const bild = (vor: ErkPunkt[], nach: ErkPunkt[]) => g({ art: 'punkte', vor, nach, spalten: Math.max(p, Math.min(rest, 10)), reihen: hoch })
  return [
    zahl({ titel: `Zuerst ${a} in jede Reihe`, auftrag: `Lege in jede der ${r} Reihen ${a} Punkte. Wie viele Punkte liegen dann?`, bild: bild(feld(r, 1), basis), tipp: `Rechne ${r} · ${a}.` }, 'Punkte:', r * a, `${r} · ${a} = ${r * a}`),
    zahl({ titel: 'Was ist noch übrig?', auftrag: `Es sollen ${gesamt} Punkte sein. Wie viele sind noch übrig?`, bild: bild(basis, [...basis, ...unten]), tipp: `Rechne ${gesamt} − ${r * a}.` }, 'Übrig:', rest, `${gesamt} − ${r * a} = ${rest}`),
    zahl({ titel: 'Den Rest verteilen', auftrag: `Verteile die ${rest} Punkte auf die ${r} Reihen. Wie viele bekommt jede Reihe dazu?`, bild: bild([...basis, ...unten], [...basis, ...verteilt]), tipp: dazu === 1 ? `Vergleiche: ${rest} Punkte sind übrig, und es gibt ${r} Reihen.` : 'Gib jeder Reihe zuerst einen Punkt. Wie viele bleiben dann übrig?' }, 'Pro Reihe:', dazu, `${rest} : ${r} = ${dazu}`),
    zahl({ titel: 'Eine ganze Reihe', auftrag: 'Wie viele Punkte hat jetzt jede Reihe?', bild: bild([...basis, ...verteilt], [...basis, ...verteilt]), tipp: `Zuerst waren es ${a}, dann ${dazu === 1 ? 'kam 1 dazu' : `kamen ${dazu} dazu`}.` }, 'Pro Reihe:', p, `${gesamt} : ${r} = ${p}`),
  ]
}

function zweiWeg(gesamt: number): ErkKarte[] {
  const [[r1, p1], [r2, p2]] = rechtecke(gesamt)
  const hoch = Math.max(r2 + 1, Math.ceil(gesamt / 10))
  const vor = lose(gesamt)
  const bild = (r: number) => {
    const p = Math.floor(gesamt / r)
    return g({ art: 'punkte', vor, spalten: 10, reihen: hoch, nach: vor.map((_, i): ErkPunkt => (i < r * p ? [i % p, Math.floor(i / p), 'blau'] : [i - r * p, r, 'orange'])) })
  }
  const verteile = (r: number, p: number, titel: string) => zahl({ titel, auftrag: `Verteile ${gesamt} Punkte auf ${r} Reihen. Wie viele hat jede Reihe?`, bild: bild(r), tipp: `${r} · ${p - 1} = ${r * (p - 1)}. Das ist noch zu wenig.` }, 'Pro Reihe:', p, `${r} · ${p} = ${gesamt}`)
  const karten = [verteile(r1, p1, 'Das erste Rechteck')]
  for (let r = r1 + 1; r < r2; r++) {
    const p = Math.floor(gesamt / r)
    const uebrig = gesamt - r * p
    karten.push(wahl({ titel: `Geht es mit ${r} Reihen?`, auftrag: `Kannst du ${gesamt} Punkte gleichmässig auf ${r} Reihen verteilen?`, bild: bild(r), tipp: `${r} · ${p} = ${r * p} und ${r} · ${p + 1} = ${r * (p + 1)}. Ist ${gesamt} dabei?` },
      ['Ja, das geht auf', 'Nein, es bleibt etwas übrig'], 'Nein, es bleibt etwas übrig', `${r} · ${p} = ${r * p}. Es ${uebrig === 1 ? 'bleibt' : 'bleiben'} ${punkte(uebrig)} übrig.`))
  }
  karten.push(verteile(r2, p2, 'Das zweite Rechteck'))
  return karten
}

function mehrWeg(gesamt: number, mehr: number): ErkKarte[] {
  const [r, p] = rechtecke(gesamt).find(([a, b]) => b - a === mehr) ?? [2, 2 + mehr]
  const probe = r > 2 ? r - 1 : 3
  const n = probe * (probe + mehr)
  const hoch = Math.max(r, probe)
  const bild = (reihe: number, voll: boolean) => {
    const f = feld(reihe, reihe + mehr, (_, x) => (x < reihe ? 'blau' : 'orange'))
    return g({ art: 'punkte', vor: voll ? f : f.filter(([x]) => x < reihe), nach: f, spalten: Math.max(r, probe) + mehr, reihen: hoch })
  }
  const regel = `In jeder Reihe ${mehr === 1 ? 'ist 1 Punkt' : `sind ${mehr} Punkte`} mehr, als es Reihen gibt.`
  const tipp = (x: number) => `Es ${mehr === 1 ? 'ist 1' : `sind ${mehr}`} mehr als ${x}.`
  const richtig = n < gesamt ? 'zu wenige' : 'zu viele'
  return [
    zahl({ titel: 'Ausprobieren', auftrag: `${regel} Probiere mit ${probe} Reihen. Wie viele Punkte hat jede Reihe?`, bild: bild(probe, false), tipp: tipp(probe) }, 'Pro Reihe:', probe + mehr, `${probe} + ${mehr} = ${probe + mehr}`),
    wahl({ titel: 'Passt das schon?', auftrag: `${probe} · ${probe + mehr} = ${n}. Sind das zu viele oder zu wenige Punkte?`, bild: bild(probe, true), tipp: `Gesucht sind ${gesamt} Punkte.` }, ['zu viele', 'zu wenige'], richtig, `Gesucht sind ${gesamt} Punkte, ${n} sind ${richtig}.`),
    zahl({ titel: `Eine Reihe ${r > probe ? 'mehr' : 'weniger'}`, auftrag: `Probiere mit ${r} Reihen. Wie viele Punkte hat jede Reihe?`, bild: bild(r, false), tipp: tipp(r) }, 'Pro Reihe:', p, `${r} + ${mehr} = ${p}`),
    zahl({ titel: 'Stimmt es jetzt?', auftrag: 'Wie viele Punkte hat dieses Rechteck?', bild: bild(r, true), tipp: `Rechne ${r} · ${p}.` }, 'Punkte:', gesamt, `${r} · ${p} = ${gesamt}. Das ist das gesuchte Rechteck.`),
  ]
}

/* ---------- Mal-Gitter ---------- */
const ORT = ['oben links', 'oben rechts', 'links in der oberen Zeile', 'links in der unteren Zeile']

/** Eine Zahl am Rand ausrechnen: Sie gehört zu «feldNr» */
function randKarte(da: (number | null)[], k: number, w: number[]): { karte: ErkKarte; teiler: number; feldNr: number } {
  const feldNr = [4, 5, 6, 7].find((f) => { const m = mitteVon(f); return da[f] !== null && ((m.oben === k && da[m.links] !== null) || (m.links === k && da[m.oben] !== null)) })!
  const m = mitteVon(feldNr)
  const oben = m.oben === k
  const teiler = w[oben ? m.links : m.oben]
  const mal = (x: number | string) => (oben ? `${teiler} · ${x}` : `${x} · ${teiler}`)
  const karte = zahl({
    titel: 'Die fehlende Zahl am Rand', auftrag: `Welche Zahl steht ${ORT[k]}? ${mal('?')} = ${w[feldNr]}`,
    bild: g({ art: 'gitter', felder: [...da], ziel: k, wert: w[k], aktiv: [oben ? m.links : m.oben, feldNr], tippbar: [], loesung: [] }),
    tipp: `${mal(w[k] - 1)} = ${teiler * (w[k] - 1)}. Das ist noch zu wenig.`,
  }, 'Zahl:', w[k], `${mal(w[k])} = ${w[feldNr]}`)
  return { karte, teiler, feldNr }
}

function gitterWeg(s: Gitter): ErkKarte[] {
  const w = s.werte
  const randDa = s.gegeben.slice(0, 4).filter(Boolean).length
  if (randDa === 4) return gitterLeicht(s)
  const da = w.map((x, i) => (s.gegeben[i] ? x : null))
  const karten: ErkKarte[] = []
  let folge = gitterReihenfolge(s.gegeben)
  if (randDa === 0) {
    const start = gitterSchwerStart(w, da)
    karten.push(...start)
    folge = folge.filter((k) => da[k] === null)
  }
  for (const k of folge) {
    if (k < 4) {
      const { karte, teiler, feldNr } = randKarte(da, k, w)
      if (!karten.length) {
        const oben = k < 2
        karten.push(wahl({
          titel: 'Mal oder geteilt?', auftrag: `${oben ? `${teiler} · ?` : `? · ${teiler}`} = ${w[feldNr]}. Welche Rechnung hilft?`,
          bild: g({ art: 'gitter', felder: [...da], ziel: k, wert: null, aktiv: oben ? [mitteVon(feldNr).links, feldNr] : [mitteVon(feldNr).oben, feldNr], tippbar: [], loesung: [] }),
          tipp: `Die ${w[feldNr]} ist schon das Ergebnis. Gesucht ist die andere Zahl der Malrechnung.`,
        }, [`${w[feldNr]} · ${teiler}`, `${w[feldNr]} − ${teiler}`, `${w[feldNr]} : ${teiler}`], `${w[feldNr]} : ${teiler}`, 'Teilen macht das Malrechnen rückgängig.'))
      }
      karten.push(karte)
    } else {
      const { oben, links } = mitteVon(k)
      karten.push(zahl({
        titel: 'Das letzte Feld', auftrag: 'Welche Zahl gehört in das letzte Feld?', tipp: `Schau nach links und nach oben: ${w[links]} und ${w[oben]}.`,
        bild: g({ art: 'gitter', felder: [...da], ziel: k, wert: w[k], aktiv: [links, oben], tippbar: [], loesung: [] }),
      }, 'Feld:', w[k], `${w[links]} · ${w[oben]} = ${w[k]}`))
    }
    da[k] = w[k]
  }
  return karten
}

function gitterLeicht(s: Gitter): ErkKarte[] {
  const w = s.werte
  /* Erklärt wird das schwierigste Feld */
  const k = [4, 5, 6, 7].reduce((a, b) => (w[b] > w[a] ? b : a))
  const { oben, links } = mitteVon(k)
  const [r, p] = [w[links], w[oben]]
  const da = w.map((x, i) => (i < 4 ? x : null))
  const [erste, zweite] = reihenWeg(r, p)
  const z = zerlege(r, p)
  const [n1, n2, t2] = z.spalten ? [r * z.a, r * z.b, `${reihen(r)} mit je ${jePunkte(z.b)}`] : [z.a * p, z.b * p, `${reihen(z.b)} mit je ${jePunkte(p)}`]
  return [
    auswahl({ titel: 'Welche Zahlen gehören dazu?', auftrag: 'Tippe die zwei Zahlen am Rand an, die zum Feld mit dem ? gehören.', bild: g({ art: 'gitter', felder: da, ziel: k, wert: null, aktiv: [], tippbar: [0, 1, 2, 3], loesung: [links, oben] }), tipp: 'Gehe vom Feld gerade nach links und dann gerade nach oben.' }, [links, oben], `Das Feld gehört zu ${r} · ${p}.`),
    { ...erste, auftrag: nb(`${r} · ${p} sind ${reihen(r)} mit je ${p} Punkten. Wie viele Punkte sind blau?`) },
    zahl({ titel: 'Den Rest dazuzählen', auftrag: `Orange ${z.spalten || z.b > 1 ? 'sind' : 'ist'} ${t2}. Wie viele Punkte sind es zusammen?`, bild: zweite.bild, tipp: `${zweite.lob}. Zähle ${n1} dazu.` }, 'Punkte:', r * p, `${n1} + ${n2} = ${r * p}, also ${r} · ${p} = ${r * p}`),
    spielKarte({ titel: 'Die anderen drei Felder', auftrag: 'Fülle die anderen drei Felder gleich aus: links mal oben.', tipp: '' }, { ...s, gegeben: w.map((_, i) => i < 4 || i === k) }, [4, 5, 6, 7].filter((i) => i !== k).map((i) => `${w[mitteVon(i).links]} · ${w[mitteVon(i).oben]} = ${w[i]}`).join(', ')),
  ]
}

/** Kein Rand gegeben: zuerst die Zahl links, dann die Zahl oben links. Trägt beide in «da» ein. */
function gitterSchwerStart(w: number[], da: (number | null)[]): ErkKarte[] {
  const teiler = (a: number, b: number) => VON.filter((d) => a % d === 0 && b % d === 0)
  const L = teiler(w[4], w[5])
  const O = teiler(w[4], w[6])
  const karten = [auswahl({
    titel: 'Was passt zur Zeile?', auftrag: `Links steht eine Zahl von 2 bis 10. Durch welche kann man ${w[4]} und auch ${w[5]} teilen? Tippe alle an.`,
    bild: g({ art: 'gitter', felder: [...da], ziel: 2, wert: null, aktiv: [4, 5], tippbar: [], chips: VON, loesung: L }), tipp: `Prüfe jede Zahl mit ${w[4]} und mit ${w[5]}.`,
    tippZu: (t) => {
      const n = nummern(t)
      const falsch = n.find((x) => !L.includes(x))
      if (falsch === undefined) return nb(`Alle angetippten Zahlen passen. Es fehlt aber noch ${L.length - n.length === 1 ? 'eine' : 'mehr als eine'}.`)
      return nb(`${w[4] % falsch ? w[4] : w[5]} kann man nicht ohne Rest durch ${falsch} teilen.`)
    },
  }, L, L.length === 1 ? `Nur ${L[0]} passt zu beiden.` : `${L.slice(0, -1).join(', ')} und ${L[L.length - 1]} passen zu beiden.`)]
  if (L.length === 1) { da[2] = w[2]; return karten }
  const paare = L.flatMap((l) => O.map((o) => [l, o]))
  const treffer = paare.filter(([l, o]) => l * o === w[4])
  const text = ([l, o]: number[]) => `${l} · ${o}`
  const richtig = [w[2], w[0]]
  const mehrere = treffer.length > 1
  const andere = paare.filter(([l, o]) => l * o !== w[4]).sort((a, b) => Math.abs(a[0] * a[1] - w[4]) - Math.abs(b[0] * b[1] - w[4]))
  const angebot = (mehrere ? treffer : [...treffer, ...andere.slice(0, 3)]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const liste = (z: number[]) => (z.length === 1 ? `nur ${z[0]}` : `${z.slice(0, -1).join(', ')} und ${z[z.length - 1]}`)
  karten.push(wahl({
    titel: 'Welche Rechnung passt?',
    auftrag: mehrere
      ? `Diese Rechnungen geben alle ${w[4]}. Am Rand steht aber höchstens 10. Welche passt auch zu ${w[5]} und ${w[6]}?`
      : `Links passen ${liste(L)}. Oben ${O.length === 1 ? 'passt' : 'passen'} ${liste(O)}: Damit kann man ${w[4]} und ${w[6]} teilen. Welche Rechnung gibt ${w[4]}?`,
    bild: g({ art: 'gitter', felder: [...da], ziel: 2, wert: w[2], aktiv: mehrere ? [4, 5, 6] : [4, 6], tippbar: [], loesung: [] }),
    tipp: `Rechne jede Malrechnung aus. Gesucht ist ${w[4]}.`,
    tippZu: (t) => {
      const [l, o] = t.replace(/\u00a0/g, ' ').split(' · ').map(Number)
      if (l * o !== w[4]) return nb(`${l} · ${o} = ${l * o}. Gesucht ist ${w[4]}.`)
      const [r2, u2] = [w[5] / l, w[6] / o]
      return nb(r2 > 10 || r2 < 2 ? `Dann stünde oben rechts ${r2}, denn ${l} · ${r2} = ${w[5]}. Erlaubt ist 2 bis 10.` : `Dann stünde links unten ${u2}, denn ${u2} · ${o} = ${w[6]}. Erlaubt ist 2 bis 10.`)
    },
  }, angebot.map(text), text(richtig), `${text(richtig)} = ${w[4]}. Links steht ${w[2]}, oben steht ${w[0]}.`))
  da[2] = w[2]
  da[0] = w[0]
  return karten
}

/* ---------- Der Einstieg ---------- */

export const hatGrund1 = (a: Aufgabe) => !!a.spiel && (GRUND1_VORLAGEN as readonly string[]).includes(a.vorlage ?? '')

export function grundWeg(a: Aufgabe): ErkKarte[] {
  const s = a.spiel as GrundSpiel1
  if (s.art === 'mauer') return mauerWeg(s)
  if (s.art === 'ziel') return zielWeg(s)
  if (s.art === 'zeichen') return zeichenWeg(s)
  if (s.art === 'gitter') return gitterWeg(s)
  if (s.form === 'reihen') return reihenWeg(s.reihen, s.punkte)
  if (s.form === 'anzahl') return anzahlWeg(s.reihen, s.gesamt)
  return s.form === 'zwei' ? zweiWeg(s.gesamt) : mehrWeg(s.gesamt, s.mehr)
}

/** Der Aufbau: «Jetzt du» hat immer den gleichen (zum Beispiel wieder zwei Rechtecke) */
export const grundBauart = (a: Aufgabe) => {
  const s = a.spiel as GrundSpiel1
  return `${a.vorlage}|${a.schwierigkeit}|${s.art === 'rechteck' ? s.form : ''}`
}

/** Dasselbe Spiel mit neuen Zahlen */
export function grundJetztDu(a: Aufgabe): ErkKarte {
  const spiel = a.spiel as GrundSpiel
  const weg = a.antworten[0].feedback ?? ''
  return { titel: 'Neue Zahlen', auftrag: nb(a.frage), bild: null, label: '', art: 'spiel', spiel, richtig: schluesselSpiel(spiel), tipp: '', loesung: weg, lob: weg, neu: true }
}
