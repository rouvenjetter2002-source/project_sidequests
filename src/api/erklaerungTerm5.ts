/* Mitmach-Erklärungen für «Terme und Variablen», Level 5 bis 7: Ausklammern, Quadrate, Flächen, Folgen, Beweise, Hochzahlen, Formeln umstellen, Bruchterme. */
import type { Aufgabe } from './types'
import type { ErkKarte } from './erklaerungKarte'
import { langeSumme, malText, stueck, vierTeile, flaechenTerm, type FelderBild } from './felder'
import { tausenderImText } from './zahlAnzeige'
import { ggt, heft, kgv, type HeftBild } from './erklaerungHeft'
import { bruch, type BruchBild } from './lernenSek3L1Teilen'
import { pot } from './lernenSek3L1'
import { gestrichen, nennerRechnung, nWeg, strahlBild, streichBild, teilerVon, vText, type NTerm, type VerbotTerm } from './lernenSek3L2Nenner'
import { BEGRUENDEN7_WEGE } from './erklaerungBegruenden7'
import { RAUM7_WEGE } from './erklaerungRaum7'
import { kgvKarte } from './erklaerungBruch2'
import { B, L, abstand, ohneDoppelte, einsetzWeg, ende, fasseKarte, gruppenKarten, idZahlen, istFertig, klammerKarte, klammern, ohneKlammern, person, rechenTipp, teileDerId, und, w, wertKarte, z, zusammenKarten, type Weg } from './erklaerungTermBasis'
import { bausteine, buchstaben, fasseZusammen, hoch, schreibeTerm, wertVon, type Werte } from './termRechner'

const richtigText = (a: Aufgabe) => a.antworten[a.richtig].text
const rueck = (a: Aufgabe) => a.zahl?.weg ?? a.antworten[a.richtig].feedback ?? ''
const mal = (x: number, y: number) => `${x} ⋅ ${y} = ${x * y}`
const malKarte = (titel: string, auftrag: string, x: number, y: number, h = L([`${x} ⋅ ${y} = ?`, mal(x, y)]), label = 'Ergebnis:') => z(titel, auftrag, label, x * y, rechenTipp('⋅', x, y), mal(x, y), h)
const summeKarte = (titel: string, auftrag: string, l: number[], label = 'Zusammen:', davor: string[] = []) => { const t = l.join(' + '), r = l.reduce((x, y) => x + y, 0); return z(titel, auftrag, label, r, l.length > 2 ? 'Zähle Schritt für Schritt zusammen, immer eine Zahl mehr.' : rechenTipp('+', l[0], l[1]), `${t} = ${r}`, L(...davor, [`${t} = ?`, `${t} = ${r}`])) }
const einsatz = (t: string): Werte => Object.fromEntries([...t.matchAll(/([a-z]) = (\d+)/g)].map((m) => [m[1], Number(m[2])]))

/** «3n», aber «n» statt «1n» */
const mitZahl = (k: number, v: string) => (k === 1 ? v : `${k}${v}`)

/* ═══════ Ausklammern ═══════ */

const teiler = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((t) => n % t === 0)
const groessteZahl = (c1: number, c2: number): ErkKarte[] => {
  const k = Math.min(c1, c2), g = Math.max(c1, c2), t = teiler(k)
  const beide = t.filter((x) => g % x === 0)
  const ohne = t.filter((x) => x !== t[Math.floor(t.length / 2)])
  return [
    w('Alle Teiler', `Durch welche Zahlen lässt sich ${k} teilen?`, [t.join(', '), ohne.join(', '), [k, 2 * k, 3 * k].join(', ')], `Probiere der Reihe nach 1, 2, 3 … bis ${k}: Geht es auf? Keine Zahl darf fehlen.`, `Teiler von ${k}: ${t.join(', ')}`),
    w('Teiler von beiden', `Welche davon teilen auch ${g}?`, [beide.join(', '), ...(beide.length < t.length ? [t.join(', ')] : []), ...(beide.length > 1 ? [beide.slice(0, -1).join(', ')] : []), [...beide, g].join(', ')], `Teile ${g} durch jede Zahl der Liste. Es darf kein Rest bleiben.`, `Teiler von ${k} und ${g}: ${beide.join(', ')}`, L(`Teiler von ${k}: ${t.join(', ')}`)),
  ]
}
const faktorTerm = (a: Aufgabe) => { const t = a.bild ? /-(\d+[a-z])-(\d+)$/.exec(a.id)!.slice(1).join('+') : /(\d+[a-z][+−]\d+)/.exec(a.frage)![1]; const [p, q] = bausteine(t); return { t, v: p.v, p: p.k, q: q.k, g: ggt(p.k, Math.abs(q.k)) } }
const faktorGemeinsam: Weg = (a) => { const { p, q, g } = faktorTerm(a); const k = groessteZahl(p, Math.abs(q)); return [...k.map((x, i) => (i === 0 && a.bild ? { ...x, bild: { art: 'heft' as const, h: B(a) } } : x)), ende(a, 'Nimm die grösste Zahl, die in beiden Listen steht.', null, `${p} : ${g} = ${p / g} und ${Math.abs(q)} : ${g} = ${Math.abs(q) / g}`)] }
const teilenKarte = (titel: string, x: number, y: number, h: ReturnType<typeof L> | null = null, auftrag = '') => z(titel, `${auftrag}Rechne ${x} : ${y}.`, 'Ergebnis:', x / y, rechenTipp(':', x, y), `${x} : ${y} = ${x / y}`, h ?? L([`${x} : ${y} = ?`, `${x} : ${y} = ${x / y}`]))
const faktorKlammer: Weg = (a) => {
  const { t, v, p, q, g } = faktorTerm(a)
  const s = q < 0 ? '−' : '+', c = Math.abs(q)
  const gegeben = /Ziehe die \d/.test(a.frage)
  const x = p / g === 1 ? v : `${p / g}${v}`
  return [
    ...(gegeben ? [] : [z('Die Zahl vor der Klammer', `Welches ist die grösste Zahl, die ${p} und ${c} teilt?`, 'Zahl:', g, 'Es muss bei beiden Zahlen ohne Rest aufgehen. Prüfe, ob noch eine grössere geht.', `${p} : ${g} = ${p / g} und ${c} : ${g} = ${c / g}`, B(a, `${t} = ?(…)`))]),
    teilenKarte('Der erste Teil', p, g, L([`${t} = ${g}(?${v} ${s} …)`, `${t} = ${g}(${x} ${s} …)`]), `Vor der Klammer steht ${g}. `),
    teilenKarte('Der zweite Teil', c, g, L([`${t} = ${g}(${x} ${s} ?)`, `${t} = ${g}(${x} ${s} ${c / g})`])),
    ende(a, `Vor die Klammer kommt ${g}, in die Klammer kommen deine beiden Ergebnisse. Das Zeichen dazwischen bleibt.`, null, `${t} = ${g}(${x}${s}${c / g})`),
  ]
}
const faktorLuecke: Weg = (a) => {
  const m = /\? (.+) = (\d+[a-z])([+−])(\d+)/.exec(a.frage)!
  const [, links, g1, , g2] = m
  const wert = a.zahl ? a.zahl.wert : Number(richtigText(a))
  const voll = links.replace('__', String(wert))
  const [, k, i1, i2] = /^(\d+)\((\d*[a-z])[+−](\d+)\)$/.exec(voll)!
  const art = links.startsWith('__') ? 'vor' : /\(__/.test(links) ? 'n' : 'zahl'
  const zeileL: [string, string] = [`${links.replace('__', '?')} = ${m[2]}${m[3]}${g2}`, `${voll} = ${m[2]}${m[3]}${g2}`]
  return [
    w('Für wen gilt die Zahl?', `${art === 'vor' ? 'Die Lücke steht vor der Klammer.' : `Vor der Klammer steht ${k}.`} Was wird damit malgenommen?`, art === 'vor' ? [`${i1} und ${i2}`, `nur ${i1}`, `nur ${i2}`] : ['beide Teile in der Klammer', 'nur der erste Teil', 'nur der zweite Teil'], 'Die Zahl vor der Klammer gilt für die ganze Klammer.', 'Beide Teile werden malgenommen.', L(zeileL[0])),
    w('Welche Zahl hilft?', 'Welcher Teil rechts gehört zur Lücke?', art === 'zahl' ? [g2, g1] : art === 'n' ? [g1, g2] : [`${g1} und ${g2}`, `nur ${g2}`], art === 'zahl' ? 'Die Lücke hat keinen Buchstaben. Suche rechts die Zahl ohne Buchstaben.' : art === 'n' ? 'Die Lücke steht vor dem Buchstaben. Suche rechts das Stück mit dem Buchstaben.' : 'Die Zahl vor der Klammer steckt in beiden Teilen.', art === 'vor' ? 'Die Lücke steckt in beiden Teilen.' : `Aus der Lücke wird ${art === 'zahl' ? g2 : g1}.`, L(zeileL[0])),
    ende(a, art === 'vor' ? `Welche Zahl mal ${i2} ergibt ${g2}?` : art === 'n' ? `${k} mal welche Zahl ergibt ${parseInt(g1)}?` : `${k} mal welche Zahl ergibt ${g2}?`, L(zeileL), `Probe: ${voll} = ${g1}${m[3]}${g2}`),
  ]
}
const faktorPruefen: Weg = (a) => {
  if (a.zahl) return einsetzWeg(a, / ist (\S+)\?$/.exec(a.frage)![1], einsatz(a.frage))
  const [, t, r] = /«(\S+) = (\S+)»/.exec(a.frage)!
  const { p, q, v, g: gross } = faktorTerm({ ...a, bild: null, frage: t })
  const vorne = klammern(r)[0].k
  /* Die Zahl vor der Klammer kann selbst falsch sein */
  const passt = p % vorne === 0 && q % vorne === 0
  const g = passt ? vorne : gross
  const s = q < 0 ? '−' : '+'
  return [klammerKarte(klammern(r)[0], 'Die Probe: zurückrechnen'), ...(passt ? [] : [w('Passt die Zahl?', `Lassen sich ${p} und ${Math.abs(q)} beide ohne Rest durch ${vorne} teilen?`, ['Nein, das geht nicht auf.', 'Ja, beide.'], `Teile zuerst ${p} durch ${vorne}, dann ${Math.abs(q)} durch ${vorne}.`, `Die ${vorne} passt nicht. Vor die Klammer gehört die ${gross}.`, L(t))]), z('Der Teil ohne Buchstaben', `In der Klammer steht auch eine Zahl. Welche Zahl mal ${g} ergibt ${Math.abs(q)}?`, 'Zahl:', Math.abs(q) / g, `Rechne ${Math.abs(q)} : ${g}.`, `${Math.abs(q)} : ${g} = ${Math.abs(q) / g}`, L(t)), ende(a, `Aus der Klammer muss wieder ${t} werden. Vergleiche Zahl und Zeichen.`, L(`${person(a)}: ${t} = ${r}`), `Richtig ist ${t} = ${g}(${p / g === 1 ? '' : p / g}${v}${s}${Math.abs(q) / g}).`)]
}

/* ═══════ Quadrate mit Klammern ═══════ */

const quadratKarten = (v: string, p: number, minus = false): ErkKarte[] => {
  const s = minus ? '−' : '+', t = `(${v}${s}${p})²`
  return [
    w('Was heisst hoch 2?', `Was bedeutet ${t}?`, [`(${v}${s}${p})(${v}${s}${p})`, `${v}² ${s} ${p}²`, `2(${v}${s}${p})`], 'Hoch 2 heisst: die ganze Klammer mal sich selbst.', `${t} = (${v}${s}${p})(${v}${s}${p})`, L([`${t} = ?`, `${t} = (${v}${s}${p})(${v}${s}${p})`])),
    z('Die Mitte', `${p}${v} kommt zweimal vor. Wie viele ${v} sind das zusammen?`, `Anzahl ${v}:`, 2 * p, `Rechne 2 ⋅ ${p}.`, `2 ⋅ ${p} = ${2 * p}, also ${2 * p}${v}`, L([`${t} = ${v}² ${s} ?${v} + …`, `${t} = ${v}² ${s} ${2 * p}${v} + …`])),
    malKarte('Die letzte Zahl', minus ? `Minus mal Minus gibt Plus. Rechne ${p} ⋅ ${p}.` : `Rechne ${p} ⋅ ${p}.`, p, p, L([`${t} = ${v}² ${s} ${2 * p}${v} + ?`, `${t} = ${v}² ${s} ${2 * p}${v} + ${p * p}`])),
  ]
}
const binomFlaeche: Weg = (a) => {
  const id = teileDerId(a)
  const v = /Seite ([a-z])\+/.exec(a.bild?.alt ?? a.frage)![1]
  const p = Number(a.bild ? id[1] : id[id.length - 1])
  const regel = w('Fläche rechnen', 'Wie rechnest du die Fläche von einem Rechteck oder Quadrat?', ['Länge mal Breite', 'Länge plus Breite', '2 mal Länge plus 2 mal Breite'], 'In jeder Reihe liegen gleich viele Kästchen.', 'Länge mal Breite', a.bild ? B(a) : null)
  const seiten = (quadrat: boolean) => w('Die Seiten', quadrat ? 'Wie lang und wie breit ist das kleine Quadrat?' : `Wie lang und wie breit ist ${a.bild ? 'das Rechteck oben rechts' : 'eines der beiden Rechtecke'}?`, quadrat ? [`${p} und ${p}`, `${v} und ${p}`, `${v} und ${v}`] : [`${v} und ${p}`, `${p} und ${p}`, `${v} und ${v}`], `Die Seite ist in ${v} und ${p} geteilt. Welche Stücke gehören zu diesem Teil?`, quadrat ? `${p} und ${p}` : `${v} und ${p}`, a.bild ? B(a) : L(`Seite: ${v} + ${p}`))
  if (a.id.endsWith('quadrat')) return [regel, seiten(true), ende(a, rechenTipp('⋅', p, p))]
  if (a.id.endsWith('rechteck')) return [regel, seiten(false), ende(a, `Rechne ${p} mal ${v}. Das Mal vor dem Buchstaben schreibt man nicht.`, null, `${p} mal ${v}: ${p}${v}`)]
  const eines = w('Ein Rechteck', `Ein Rechteck ist ${v} lang und ${p} breit. Wie gross ist es?`, [`${p}${v}`, `${v}+${p}`, `${v}²`], 'Länge mal Breite. Das Mal vor dem Buchstaben schreibt man nicht.', `${p} mal ${v}: ${p}${v}`, L(`Seite: ${v} + ${p}`))
  if (id[0] === '2') return [eines, malKarte('Das kleine Quadrat', `Das kleine Quadrat hat die Seite ${p}. Wie gross ist es?`, p, p), ende(a, `Es sind vier Teile: das grosse Quadrat mit der Seite ${v}, das kleine mit der Seite ${p} und zwei gleiche Rechtecke.`, null, `${v}², zweimal ${p}${v} und ${p * p}`)]
  return [seiten(false), eines, ende(a, `Es sind zwei gleiche Rechtecke mit je ${p}${v}. Wie viele ${v} sind das?`, null, `2 ⋅ ${p} = ${2 * p}, also ${2 * p}${v}`)]
}
const binomAusmult: Weg = (a) => {
  const m = /\(([a-z])([+−])(\d+)\)(²|\(([a-z])([+−])(\d+)\))/.exec(a.frage)!
  const v = m[1], p = Number(m[3])
  if (m[4] === '²') return [...quadratKarten(v, p, m[2] === '−'), ende(a, `Drei Teile gehören dazu: ${v}², die Mitte und die letzte Zahl.`, null, `(${v}${m[2]}${p})² = ${v}²${m[2]}${2 * p}${v}+${p * p}`)]
  return [
    w('Jeder Teil mit jedem', `${v} mal ${v} ergibt ${v}². Was kommt noch dazu, wenn du ${v} mit −${p} und ${p} mit ${v} malnimmst?`, [`−${p}${v} und +${p}${v}`, `+${p}${v} und +${p}${v}`, `−${p} und +${p}`], `${v} mal −${p} ist ein Minus-Stück, ${p} mal ${v} ein Plus-Stück.`, `−${p}${v} und +${p}${v}`, L(`(${v}+${p})(${v}−${p})`)),
    z('Die Mitte', `Zähle −${p}${v} und +${p}${v} zusammen. Wie viele ${v} bleiben?`, `Anzahl ${v}:`, 0, `Zuerst kommen ${p}${v} weg, dann kommen ${p}${v} dazu.`, 'Die Mitte hebt sich auf.', L([`−${p}${v} + ${p}${v} = ?`, `−${p}${v} + ${p}${v} = 0`])),
    malKarte('Die letzte Zahl', `Rechne ${p} ⋅ ${p}. Weil es ${p} mal −${p} ist, steht davor ein Minus.`, p, p),
    ende(a, `Es bleiben nur ${v}² und die letzte Zahl mit ihrem Minus.`, null, `(${v}+${p})(${v}−${p}) = ${v}²−${p * p}`),
  ]
}
const binomPruefen: Weg = (a) => {
  const m = /\(([a-z])([+−])(\d+)\)²/.exec(a.frage)!
  const v = m[1], p = Number(m[3]), minus = m[2] === '−'
  if (a.zahl) { const e = einsatz(a.frage), t1 = `(${v}+${p})²`, t2 = `${v}²+${p * p}`; return [wertKarte(t1, e, 'Der erste Term'), wertKarte(t2, e, 'Der zweite Term', [`${t1} = ${wertVon(t1, e)}`]), ende(a, 'Ziehe das kleinere Ergebnis vom grösseren ab.', L(`${t1} = ${wertVon(t1, e)}`, `${t2} = ${wertVon(t2, e)}`))] }
  const claim = / = (\S+)»/.exec(a.frage)![1]
  return [...quadratKarten(v, p, minus), ende(a, `Vergleiche deine drei Teile mit ${claim}: ${v}², Mitte, letzte Zahl.`, L(`${person(a)}: ${claim}`), `Richtig ist ${v}²${m[2]}${2 * p}${v}+${p * p}.`)]
}

/* ═══════ Klammer mal Klammer ═══════ */

/** L+p lang und L+q breit, aus der Frage der Aufgabe */
function seitenVon(a: Aufgabe): { v: string; p: number; q: number } {
  const zahlVon = (t: string) => Number(t.replace('−', '-'))
  const m = /\(([a-z])([+−]\d+)\)\([a-z]([+−]\d+)\)/.exec(a.frage) ?? /([a-z])(\+\d+) lang und [a-z](\+\d+) breit/.exec(a.frage)
  if (m) return { v: m[1], p: zahlVon(m[2]), q: zahlVon(m[3]) }
  const [p, q] = idZahlen(a).slice(-2)
  return { v: /([a-z])²/.exec(a.frage)![1], p, q }
}
/** Bild mit den Feldern, die schon bekannt sind. frage: Dieses Feld ist gesucht und füllt sich nach der Antwort */
function felderBild(v: string, p: number, q: number, da: number[], frage?: number, hell?: number[]): HeftBild {
  const voll = vierTeile(v, p, q)
  const felder = voll.map((t, i) => (i === frage ? '?' : da.includes(i) ? t : '')) as FelderBild['felder']
  return { felder: { art: 'felder', L: v, p, q, felder, ...(hell ?? (frage !== undefined ? [frage] : undefined) ? { hell: hell ?? [frage!] } : {}), ...(frage !== undefined ? { dann: voll.map((t, i) => (i === frage || da.includes(i) ? t : '')) } : {}) } }
}
/** Ein Feld, das auf einer Seite den Buchstaben hat. k: die Zahl auf der anderen Seite */
const feldMitN = (v: string, p: number, q: number, feld: 1 | 2, da: number[], titel: string): ErkKarte => {
  const k = feld === 1 ? p : q, n = Math.abs(k), lang = feld === 1 ? stueck(k) : v, breit = feld === 1 ? v : stueck(k), h = felderBild(v, p, q, da, feld)
  return k < 0
    ? w(titel, `Das helle Feld gehört zu ${v} und zu −${n}. Was steht darin?`, [stueck(k, v), stueck(n, v), `${v}−${n}`], 'Das Feld wird abgezogen. Welches Zeichen steht dann davor?', `Das Feld wird abgezogen: ${stueck(k, v)}`, h)
    : w(titel, `Das helle Feld ist ${lang} lang und ${breit} breit. Wie gross ist es?`, [stueck(k, v), `${v}+${n}`, `${stueck(k, v)}²`], 'Die Fläche ist Länge ⋅ Breite. Der Buchstabe kommt nur auf einer Seite vor.', `Das Feld ist ${stueck(k, v)} gross.`, h)
}
const kleinstesFeld = (v: string, p: number, q: number): ErkKarte => {
  const P = Math.abs(p), Q = Math.abs(q), h = felderBild(v, p, q, [0, 1, 2], 3)
  return p * q < 0
    ? w('Das Feld ohne Buchstaben', `Das helle Feld gehört zu ${stueck(p)} und zu ${stueck(q)}. Was steht darin?`, [`−${P * Q}`, `${P * Q}`, stueck(p + q)], `Rechne ${P} ⋅ ${Q}. Weil das Feld abgezogen wird, steht ein − davor.`, `${P} ⋅ ${Q} = ${P * Q}, mit − davor: −${P * Q}`, h)
    : z('Das Feld ohne Buchstaben', `Das helle Feld ist ${P} lang und ${Q} breit. Wie gross ist es?`, 'Fläche:', P * Q, `Zähle nicht zusammen. ${rechenTipp('⋅', P, Q)}`, mal(P, Q), h)
}
const beideFelder = (v: string, p: number, q: number): ErkKarte => {
  const [x, y] = [stueck(p, v), stueck(q, v)], summe = p + q
  return z(`Die Felder mit ${v}`, `Fasse ${x} und ${y} zusammen. Wie viele ${v} sind es?`, `Anzahl ${v}:`, summe, `Rechne nur mit den Zahlen vor dem ${v}. ${q < 0 || p < 0 ? 'Eine davon wird abgezogen.' : 'Zähle sie zusammen.'}`, `${x} und ${y} sind zusammen ${stueck(summe, v)}.`, felderBild(v, p, q, [0, 1, 2, 3], undefined, [1, 2]))
}
/** Die Frage der Aufgabe, daneben das fertig gefüllte Rechteck */
const endeMitFeldern = (a: Aufgabe, tipp: string, weg: string, h: HeftBild): ErkKarte => ({ ...ende(a, tipp, null, weg), bild: heft(h) })
const vierFelder: Weg = (a) => {
  const { v, p, q } = seitenVon(a)
  if (a.schwierigkeit === 1) {
    const feld = 1 + (idZahlen(a)[1] % 3), l = feld === 2 ? v : String(p), b = feld === 1 ? v : String(q)
    return [
      w('Die Seiten', 'Schau an den Rand. Wie lang und wie breit ist das Feld mit dem Fragezeichen?', [`${l} lang und ${b} breit`, `${feld === 2 ? p : v} lang und ${b} breit`, `${v}+${p} lang und ${v}+${q} breit`], 'Gehe vom Feld gerade zum Rand. Was steht dort?', `Das Feld ist ${l} lang und ${b} breit.`, B(a)),
      w('Fläche rechnen', 'Wie rechnest du seine Fläche?', ['Länge ⋅ Breite', 'Länge + Breite', 'Länge − Breite'], 'In jeder Reihe liegen gleich viele Kästchen.', 'Fläche = Länge ⋅ Breite', B(a)),
      endeMitFeldern(a, feld === 3 ? rechenTipp('⋅', p, q) : 'Schreibe zuerst die Zahl, dann den Buchstaben. Das ⋅ lässt du weg.', `Das Feld ist ${vierTeile(v, p, q)[feld]} gross.`, felderBild(v, p, q, [], feld)),
    ]
  }
  const mitN = [feldMitN(v, p, q, 1, [0], 'Das erste Feld'), feldMitN(v, p, q, 2, [0, 1], 'Das zweite Feld')]
  if (a.schwierigkeit === 2) return [...mitN, kleinstesFeld(v, p, q), endeMitFeldern(a, 'Vergleiche alle vier Felder mit den Antworten.', `Die Felder sind ${und(vierTeile(v, p, q))}.`, felderBild(v, p, q, [0, 1, 2, 3]))]
  return [...mitN, endeMitFeldern(a, `Zähle nur die Zahlen vor dem ${v} zusammen: ${p} und ${q}.`, `${p}${v} + ${q}${v} = ${p + q}${v}`, felderBild(v, p, q, [0, 1, 2, 3], undefined, [1, 2]))]
}
const ausmultKarten = (v: string, p: number, q: number) => [feldMitN(v, p, q, p < 0 ? 1 : 2, [0, p < 0 ? 2 : 1], `Ein Feld mit ${v}`), kleinstesFeld(v, p, q), beideFelder(v, p, q)]
const klammernAusmult: Weg = (a) => {
  const { v, p, q } = seitenVon(a), t = malText(v, p, q)
  return [...ausmultKarten(v, p, q), endeMitFeldern(a, `Schreibe zuerst ${v}², dann die ${v} zusammen, dann die Zahl.`, `${t} = ${langeSumme(v, p, q)} = ${flaechenTerm(v, p, q)}`, felderBild(v, p, q, [0, 1, 2, 3]))]
}
const klammernPruefen: Weg = (a) => {
  const { v, p, q } = seitenVon(a)
  if (a.zahl) {
    const [s, m] = [p + q, p * q], f: HeftBild = { felder: { art: 'felder', L: v, p, q, felder: [`${v}²`, '', '', String(m)], ohneZahl: 'q', hell: [3] } }
    return [
      w('Das Feld ohne Buchstaben', `Die ganze Fläche ist ${flaechenTerm(v, p, q)}. Wie gross ist das Feld ohne ${v}?`, [String(m), String(s), String(p)], `Suche den Teil, der kein ${v} hat.`, `Das Feld ohne ${v} ist ${m} gross.`, { felder: { ...f.felder!, felder: [`${v}²`, '', '', '?'], dann: [`${v}²`, '', '', String(m)] } }),
      w('Die fehlende Seite', `Das helle Feld ist ${m} gross. Eine Seite davon ist ${p}. Wie findest du die andere?`, [`${m} : ${p}`, `${m} − ${p}`, `${s} : ${p}`], 'Fläche = Länge ⋅ Breite. Du kennst die Fläche und eine Seite.', `Rechne ${m} : ${p}.`, f),
      endeMitFeldern(a, rechenTipp(':', m, p), `${m} : ${p} = ${q}. Probe: ${p} + ${q} = ${s}`, f),
    ]
  }
  const da = / = (\S+)»/.exec(a.frage)![1]
  return [...ausmultKarten(v, p, q), endeMitFeldern(a, `Vergleiche deine Felder mit ${da}.`, `Richtig ist ${flaechenTerm(v, p, q)}.`, { ...felderBild(v, p, q, [0, 1, 2, 3]), ...L(`${person(a)}: ${da}`) })]
}
const mitTausendern = (k: ErkKarte): ErkKarte => ({
  ...k,
  tipp: k.tipp && tausenderImText(k.tipp), lob: k.lob && tausenderImText(k.lob), loesung: k.loesung && tausenderImText(k.loesung),
  ...(k.bild?.art === 'heft' ? { bild: { ...k.bild, h: { ...k.bild.h, zeilen: k.bild.h.zeilen?.map((x) => ({ ...x, t: tausenderImText(x.t), ...(x.d ? { d: tausenderImText(x.d) } : {}) })) } } } : {}),
})
const binomRechnen: Weg = (a) => binomWeg(a).map(mitTausendern)
const binomWeg = (a: Aufgabe): ErkKarte[] => {
  const m = /\((\d+)([+−])(\d+)\)²/.exec(a.frage)
  if (m) {
    const [x, y] = [Number(m[1]), Number(m[3])], minus = m[2] === '−'
    return [
      malKarte('Das grosse Quadrat', `Rechne ${x} ⋅ ${x}.`, x, x, L([`(${x}${m[2]}${y})² = ? ${m[2]} … + …`, `(${x}${m[2]}${y})² = ${x * x} ${m[2]} … + …`])),
      malKarte('Die Mitte', `${x} ⋅ ${y} kommt zweimal vor. Rechne 2 ⋅ ${x * y}.`, 2, x * y, L([`(${x}${m[2]}${y})² = ${x * x} ${m[2]} ? + …`, `(${x}${m[2]}${y})² = ${x * x} ${m[2]} ${2 * x * y} + …`])),
      ende(a, a.zahl ? `Es fehlt noch ${y} ⋅ ${y}. ${minus ? 'Ziehe die Mitte ab und zähle das letzte Stück dazu.' : 'Zähle alle drei Teile zusammen.'}` : `Es fehlt noch ${y} ⋅ ${y}. Suche die Rechnung mit deinen Teilen.`, null, `${x * x} ${minus ? '−' : '+'} ${2 * x * y} + ${y * y} = ${(minus ? x - y : x + y) ** 2}`),
    ]
  }
  const [x, y] = [...a.frage.matchAll(/\d+/g)].map((t) => Number(t[0])).sort((p, q) => p - q)
  const c = (x + y) / 2, d = y - c
  return [
    z('Die Zahl in der Mitte', `Welche Zahl liegt genau in der Mitte zwischen ${x} und ${y}?`, 'Mitte:', c, `Gehe von ${x} nach oben und von ${y} nach unten, immer gleich viele Schritte.`, `In der Mitte liegt ${c}: ${d} mehr als ${x} und ${d} weniger als ${y}.`),
    malKarte('Das grosse Quadrat', `${x} ⋅ ${y} ist (${c}−${d})(${c}+${d}). Rechne zuerst ${c} ⋅ ${c}.`, c, c),
    malKarte('Das kleine Quadrat', `Rechne ${d} ⋅ ${d}. So viel musst du abziehen.`, d, d),
    ende(a, `Ziehe das kleine Quadrat vom grossen ab: ${c * c} minus ${d * d}.`, null, `${x} ⋅ ${y} = ${c * c} − ${d * d} = ${x * y}`),
  ]
}

/* ═══════ Zusammengesetzte Flächen ═══════ */

const rechteckA = (v: string, p: number, bild: ReturnType<typeof L> | null = null, name = 'Das Rechteck'): ErkKarte => w(name, `Es hat die Seiten ${v} und ${v}+${p}. Wie gross ist es?`, [`${v}²+${p}${v}`, `${v}²+${p}`, `2${v}+${p}`], `${v} wird mit beiden Teilen malgenommen: ${v} mal ${v} und ${v} mal ${p}.`, `${v}(${v}+${p}) = ${v}²+${p}${v}`, { ...(bild ?? {}), ...L([`${v}(${v}+${p}) = ?`, `${v}(${v}+${p}) = ${v}²+${p}${v}`]) })
const bAus = (a: Aufgabe) => (a.bild ? { ...B(a), zeilen: undefined } : null)
const flaeche = (titel: string, x: number, y: number, satz: string) => malKarte(titel, satz, x, y, undefined, 'Fläche:')
const flaecheZusammen: Weg = (a) => {
  const v = teileDerId(a)[2], n = idZahlen(a).slice(2)
  const A = rechteckA(v, n[0], bAus(a), 'Das erste Rechteck')
  if (a.id.includes('zusammen-1')) return [A, flaeche('Das zweite Rechteck', n[1], n[2], `Rechteck B hat die Seiten ${n[1]} und ${n[2]}. Wie gross ist es?`), ende(a, 'Beide Rechtecke gehören zur Figur. Zähle sie zusammen.', null, `${v}²+${n[0]}${v} und ${n[1] * n[2]}: ${v}²+${n[0]}${v}+${n[1] * n[2]}`)]
  if (a.id.includes('zusammen-2')) return [A, flaeche('Das Quadrat', n[1], n[1], `Das Quadrat hat die Seite ${n[1]}. Wie gross ist es?`), ende(a, 'Zähle beide Flächen zusammen.', null, `${v}²+${n[0]}${v} und ${n[1] ** 2}: ${v}²+${n[0]}${v}+${n[1] ** 2}`)]
  const [p, q, c] = n
  return [A, z('Das zweite Rechteck', `Es hat die Seiten ${v} und ${q}, also ${q}${v}. Zähle zusammen: ${p}${v} + ${q}${v}. Wie viele ${v} sind es?`, `Anzahl ${v}:`, p + q, `Rechne ${p} + ${q}.`, `${p}${v} + ${q}${v} = ${p + q}${v}`, L(`erstes Rechteck: ${v}²+${p}${v}`, [`${p}${v} + ${q}${v} = ?${v}`, `${p}${v} + ${q}${v} = ${p + q}${v}`])), flaeche('Das Quadrat', c, c, `Das Quadrat hat die Seite ${c}. Wie gross ist es?`), ende(a, `Schreibe der Reihe nach: ${v}², dann alle ${v}, dann die Zahl.`, null, `Zusammen: ${v}²+${p + q}${v}+${c * c}`)]
}
const flaecheLoch: Weg = (a) => {
  const v = teileDerId(a)[2], n = idZahlen(a).slice(2)
  if (!a.id.includes('loch-3')) return [rechteckA(v, n[0], bAus(a), 'Das ganze Rechteck'), flaeche('Das Loch', n[1], n[1], `Das Loch ist ein Quadrat mit der Seite ${n[1]}. Wie gross ist es?`), ende(a, 'Das Loch zählt nicht mit. Ziehe es ab.', null, `Übrig: ${v}²+${n[0]}${v}−${n[1] ** 2}`)]
  const [p, q, c, d] = n
  const t = `(${v}+${p})(${v}+${q})`
  const rest = p * q - c * c - d * d
  return [
    z(`Wie viele ${v}?`, `Das Rechteck ist ${t}. In der Mitte entstehen ${mitZahl(q, v)} und ${mitZahl(p, v)}. Wie viele ${v} sind das?`, `Anzahl ${v}:`, p + q, `Rechne ${q} + ${p}.`, `${mitZahl(q, v)} + ${mitZahl(p, v)} = ${p + q}${v}`, L([`${t} = ${v}² + ?${v} + …`, `${t} = ${v}² + ${p + q}${v} + …`])),
    malKarte('Die Zahl', `Die Zahlen werden malgenommen: ${p} ⋅ ${q}.`, p, q, L([`${t} = ${v}² + ${p + q}${v} + ?`, `${t} = ${v}² + ${p + q}${v} + ${p * q}`])),
    z('Die Löcher', `Die Quadrate haben die Seiten ${c} und ${d}. Wie gross sind beide Löcher zusammen?`, 'Fläche:', c * c + d * d, `Rechne ${c} ⋅ ${c} und ${d} ⋅ ${d}, dann zusammen.`, `${c * c} + ${d * d} = ${c * c + d * d}`),
    ende(a, `Ziehe ${c * c + d * d} von der Zahl ${p * q} ab. Die Teile mit ${v} bleiben.${rest < 0 ? ' Es wird mehr weggenommen, als da ist: Dann steht ein Minus.' : ''}`, L(`${v}²+${p + q}${v}+${p * q}`), `Übrig: ${schreibeTerm([[1, `${v}²`], [p + q, v], [rest, '']])}`),
  ]
}
const flaecheFormen: Weg = (a) => {
  const id = teileDerId(a), art = id[2] as 'para' | 'dreieck' | 'trapez', v = id[3]
  const text = a.bild?.alt ?? a.frage
  const h = Number(/Höhe (\d+)/.exec(text)![1])
  const bild = a.bild ? B(a) : null
  const formeln = { para: 'Grundseite mal Höhe', dreieck: 'Grundseite mal Höhe, davon die Hälfte', trapez: 'beide parallelen Seiten zusammen, mal Höhe, davon die Hälfte' }
  const name = { para: 'eines Parallelogramms', dreieck: 'eines Dreiecks', trapez: 'eines Trapezes' }[art]
  const regel = w('Die Formel', `Wie rechnest du die Fläche ${name}?`, [formeln[art], ...(art === 'trapez' ? ['beide parallelen Seiten zusammen, mal Höhe', formeln.para] : art === 'dreieck' ? [formeln.para, 'Grundseite plus Höhe'] : [formeln.dreieck, 'Grundseite plus Höhe'])], art === 'para' ? 'Schneide links ein Dreieck ab und schiebe es nach rechts: Es wird ein Rechteck.' : art === 'dreieck' ? 'Zwei gleiche Dreiecke ergeben zusammen ein Parallelogramm.' : 'Zwei gleiche Trapeze ergeben zusammen ein Parallelogramm.', formeln[art][0].toUpperCase() + formeln[art].slice(1), bild)
  if (art === 'trapez') {
    const c = Number(/[a-z]\+(\d+)/.exec(text)![1])
    return [regel, w('Beide Seiten zusammen', `Zähle ${v} und ${v}+${c} zusammen.`, [`2${v}+${c}`, `${v}+${c}`, `2${v}+${2 * c}`], `Wie oft kommt ${v} vor? Und die ${c}?`, `${v}+${v}+${c} = 2${v}+${c}`, L([`${v}+${v}+${c} = ?`, `${v}+${v}+${c} = 2${v}+${c}`])), klammerKarte({ k: h, innen: `2${v}+${c}`, text: `${h}(2${v}+${c})` }, 'Mal die Höhe'), ende(a, `Nimm von ${2 * h}${v}+${h * c} die Hälfte, von beiden Teilen.`, L(`${2 * h}${v}+${h * c}`), `Die Hälfte: ${h}${v}+${(h * c) / 2}`)]
  }
  const g = /Grundseite (\d*[a-z](?:\+\d+)?)/.exec(text)![1]
  const [p, q] = bausteine(g)
  const halb = art === 'dreieck'
  const d = halb ? 2 : 1
  const rt = schreibeTerm([[(p.k * h) / d, v], [q ? (q.k * h) / d : 0, '']]), voll = schreibeTerm([[p.k * h, v], [q ? q.k * h : 0, '']])
  if (q) return [regel, klammerKarte({ k: h, innen: g, text: `${h}(${g})` }, 'Grundseite mal Höhe'), ende(a, halb ? `Nimm von ${voll} die Hälfte, von beiden Teilen.` : 'Beim Parallelogramm bist du damit schon fertig.', L(`${h}(${g}) = ${voll}`), halb ? `Die Hälfte von ${voll}: ${rt}` : `${h}(${g}) = ${voll}`)]
  if (p.k === 1) return [regel, w('Einsetzen', 'Welche Zahlen und Buchstaben setzt du ein?', [`Grundseite ${v}, Höhe ${h}`, `Grundseite ${h}, Höhe ${h}`, `Grundseite ${v}, Höhe ${v}`], 'Die Grundseite liegt unten. Die Höhe steht senkrecht darauf.', `Grundseite ${v}, Höhe ${h}`, bild), ende(a, `Rechne ${h} mal ${v}. Das Mal vor dem Buchstaben schreibt man nicht.`, null, `${h} mal ${v}: ${rt}`)]
  return [regel, z('Grundseite mal Höhe', `Rechne ${p.k} ⋅ ${h}. So viele ${v} sind es.`, `Anzahl ${v}:`, p.k * h, rechenTipp('⋅', p.k, h), `${g} mal ${h}: ${voll}`, bild), ende(a, halb ? `Nimm von ${voll} die Hälfte.` : 'Schreibe das Ergebnis mit dem Buchstaben.', L(`${g} mal ${h}: ${voll}`), halb ? `Die Hälfte von ${voll}: ${rt}` : `${g} mal ${h}: ${voll}`)]
}
const flaechePruefen: Weg = (a) => {
  const [v, n] = [teileDerId(a)[2], idZahlen(a).slice(2)]
  if (a.id.includes('pruefen-3')) { const [x, p, c, d] = n; return [malKarte('Rechteck A', `n = ${x}: Die Seiten sind ${x} und ${x + p}. Wie gross ist Rechteck A?`, x, x + p, undefined, 'Fläche:'), flaeche('Rechteck B', c, d, `Die Seiten sind ${c} und ${d}. Wie gross ist Rechteck B?`), ende(a, `Zähle beide Flächen zusammen: ${x * (x + p)} und ${c * d}.`, L(`A: ${x * (x + p)}`, `B: ${c * d}`))] }
  const claim = /«(\S+)»/.exec(a.frage)![1]
  const eins = a.id.includes('pruefen-1')
  const [p, c, d] = [n[0], n[1], eins ? n[2] : n[1]]
  const r = `${v}²+${p}${v}${eins ? '+' : '−'}${c * d}`
  return [rechteckA(v, p, null, eins ? 'Rechteck A' : 'Das ganze Rechteck'), flaeche(eins ? 'Rechteck B' : 'Das Loch', c, d, eins ? `Die Seiten sind ${c} und ${d}. Wie gross ist es?` : `Das Quadrat hat die Seite ${c}. Wie gross ist es?`), ende(a, `${eins ? 'Beide Flächen gehören zusammen.' : 'Das Loch wird abgezogen.'} Vergleiche mit ${claim}.`, L(`${person(a)}: ${claim}`), `Richtig ist ${r}.`)]
}

/* ═══════ Folgen: Summe der zwei davor, Treppen ═══════ */

const liste = (t: string) => (/\d+(?:, (?:\d+|__))+/.exec(t)?.[0] ?? '').split(', ')
const folgenKarte = (l: number[], n: number) => { const [x, y] = l.slice(-2); return summeKarte(`Die ${n}. Zahl`, `Zähle die letzten zwei Zahlen zusammen: ${x} und ${y}.`, [x, y], `${n}. Zahl:`, [`${l.join(', ')}, …`]) }
const fibonacci: Weg = (a) => {
  const l = liste(a.frage).map(Number)
  if (a.id.endsWith('regel')) return [summeKarte('Zwei Zahlen zusammen', `Zähle die 1. und die 2. Zahl zusammen: ${l[0]} und ${l[1]}.`, [l[0], l[1]], 'Zusammen:', [l.join(', ')]), summeKarte('Und die nächsten zwei', `Zähle die 2. und die 3. Zahl zusammen: ${l[1]} und ${l[2]}.`, [l[1], l[2]], 'Zusammen:', [l.join(', ')]), ende(a, `Du hast ${l[2]} und ${l[3]} erhalten. Wo stehen diese Zahlen in der Folge?`, L(l.join(', ')), `${l[0]} + ${l[1]} = ${l[2]} und ${l[1]} + ${l[2]} = ${l[3]}`)]
  if (a.id.endsWith('zahl')) { const [x, y, u] = [l[l.length - 2], l[l.length - 1], l[l.length - 3]]; return [w('Welche zwei Zahlen?', 'Jede Zahl ist die Summe der zwei Zahlen davor. Welche zwei zählst du für die nächste zusammen?', [`${x} und ${y}`, `${u} und ${x}`, `${l[0]} und ${y}`], 'Die nächste Zahl kommt ganz rechts. Welche zwei stehen direkt davor?', `${x} und ${y}`, B(a, l.join(', ') + ', ?')), ende(a, rechenTipp('+', y, x), L([`${x} + ${y} = ?`, `${x} + ${y} = ${x + y}`]))] }
  if (a.id.endsWith('uebernaechste')) return [folgenKarte(l, 5), ende(a, `Die nächste Zahl kennst du jetzt. Zähle sie zur ${l[l.length - 1]} dazu.`, L(`${[...l, l[l.length - 2] + l[l.length - 1]].join(', ')}, ?`))]
  if (a.id.endsWith('luecke')) {
    const t = liste(a.frage), i = t.indexOf('__')
    const [x, y, r] = i > 1 ? [t[i - 2], t[i - 1], ''] : [t[i + 1], t[i + 2], t[i - 1] ?? '']
    return [w('Welche Rechnung?', 'Jede Zahl ist die Summe der zwei Zahlen davor. Mit welcher Rechnung findest du die Lücke?', i > 1 ? [`${x} + ${y}`, `${y} − ${x}`, `${y} + ${t[i + 1] ?? y}`] : [`${y} − ${x}`, `${x} + ${y}`], i > 1 ? 'Die Lücke ist die Summe der zwei Zahlen links davon.' : 'Die Lücke wird mit der nächsten Zahl zusammengezählt.', i > 1 ? `${x} + ${y}` : `${y} − ${x}`, L(t.join(', ').replace('__', '?'))), ende(a, i > 1 ? rechenTipp('+', Number(y), Number(x)) : rechenTipp('−', Number(y), Number(x)), L([t.join(', ').replace('__', '?'), t.join(', ').replace('__', String(a.zahl!.wert))]), r || i > 1 ? rueck(a) : undefined)]
  }
  if (a.id.endsWith('siebte')) { const [x, y] = (/sind (\d+) und (\d+)/.exec(a.frage)!).slice(1).map(Number); const f = [x, y]; const k: ErkKarte[] = []; for (let i = 3; i < 7; i++) { k.push(folgenKarte(f, i)); f.push(f[f.length - 1] + f[f.length - 2]) } return [...k, ende(a, `Zähle noch einmal die letzten zwei zusammen: ${f[4]} und ${f[5]}.`, L(`${f.join(', ')}, ?`))] }
  const [x, y] = (/…, (\d+), (\d+)/.exec(a.frage)!).slice(1).map(Number)
  return [w('Welche Rechnung?', `Vor der ${x} steht eine unbekannte Zahl. Welche Rechnung stimmt?`, [`? + ${x} = ${y}`, `${x} + ${y} = ?`, `? + ${y} = ${x}`], `Die ${y} ist die Summe der zwei Zahlen davor. Welche sind das?`, `Die unbekannte Zahl plus ${x} ist ${y}.`, L(`?, ${x}, ${y}`)), ende(a, `Rechne rückwärts: ${y} minus ${x}.`, L([`? + ${x} = ${y}`, `${y - x} + ${x} = ${y}`]))]
}
const bisN = (n: number) => Array.from({ length: n }, (_, i) => i + 1)
const zweiTreppen = (n: number): ErkKarte[] => [
  w('Zwei Treppen', `Lege zwei gleiche Treppen mit ${n} Reihen zu einem Rechteck zusammen. Wie gross wird es?`, [`${n} mal ${n + 1}`, `${n} mal ${n}`, `${n} mal ${2 * n}`], `Die kürzeste Reihe (1) kommt zur längsten (${n}). Wie viele Kästchen sind das in einer Reihe?`, `${n} Reihen mit je ${n + 1} Kästchen`, L(`Treppe: 1 + 2 + 3 + … + ${n}`)),
  malKarte('Das Rechteck', `Wie viele Kästchen hat das Rechteck aus zwei Treppen? Rechne ${n} ⋅ ${n + 1}.`, n, n + 1, undefined, 'Kästchen:'),
]
const treppe: Weg = (a) => {
  const n = idZahlen(a)
  if (a.id.includes('treppe-1')) {
    const k = n[1] + 3, quad = a.id.includes('quadrat')
    return [z('Die nächste Figur', quad ? 'Die Quadrate werden immer um 1 grösser. Wie lang ist die Seite der nächsten Figur?' : 'Bei jeder Figur kommt unten eine Reihe dazu. Wie viele Reihen hat die nächste Figur?', quad ? 'Seite:' : 'Reihen:', k, `Zähle bei der letzten Figur im Bild und nimm 1 mehr.`, quad ? `Die Seite ist ${k}.` : `Sie hat ${k} Reihen. Die längste hat ${k} Kästchen.`, B(a)),
      quad ? w('Die Kästchen', `Das Quadrat ist ${k} breit und ${k} hoch. Welche Rechnung passt?`, [`${k} ⋅ ${k}`, `${k} + ${k}`, `${k - 1} ⋅ ${k}`], 'Es sind gleich viele Reihen wie Kästchen in einer Reihe.', `${k} Reihen mit je ${k}`, B(a)) : summeKarte('Die letzte Figur', `Die letzte Figur im Bild hat ${k - 1} Reihen. Wie viele Kästchen sind das?`, bisN(k - 1), 'Kästchen:'),
      ende(a, quad ? rechenTipp('⋅', k, k) : `Zu ${(k * (k - 1)) / 2} kommt noch eine Reihe mit ${k} Kästchen dazu.`)]
  }
  if (a.id.includes('quadrat')) { const k = n[2]; return [w('Die Rechnung', `Es sind ${k} Reihen mit je ${k} Kästchen. Welche Rechnung passt?`, [`${k} ⋅ ${k}`, `${k} + ${k}`, `${k} ⋅ 2`], 'Gleich viele in jeder Reihe: Das ist eine Mal-Rechnung.', `${k} ⋅ ${k}`), ende(a, rechenTipp('⋅', k, k))] }
  if (a.id.endsWith('seiten')) { const k = n[1]; return [z('Die Reihen', `Die Treppe hat ${k} Reihen. Wie viele Reihen hat das Rechteck aus zwei Treppen?`, 'Reihen:', k, 'Die zweite Treppe liegt umgedreht daneben, nicht darunter.', `Das Rechteck hat auch ${k} Reihen.`), summeKarte('Eine Reihe', `In der längsten Reihe liegen ${k} Kästchen. Von der zweiten Treppe kommt dort die kürzeste dazu, mit 1 Kästchen. Wie viele sind es?`, [k, 1], 'Kästchen:'), ende(a, `Du kennst jetzt beide Seiten: die Zahl der Reihen und die Kästchen in einer Reihe.`, null, `${k} Reihen mit je ${k + 1} Kästchen`)] }
  if (a.id.endsWith('zahl')) { const k = n[1]; return [zweiTreppen(k)[1], ende(a, 'Das sind zwei Treppen. Eine Treppe ist die Hälfte.', L([`${k * (k + 1)} : 2 = ?`, `${k * (k + 1)} : 2 = ${(k * (k + 1)) / 2}`]))] }
  const k = n[2]
  return [...zweiTreppen(k), ende(a, 'Das sind zwei Treppen. Eine Treppe ist die Hälfte.', L([`${k * (k + 1)} : 2 = ?`, `${k * (k + 1)} : 2 = ${(k * (k + 1)) / 2}`]), `${k * (k + 1)} : 2 = ${(k * (k + 1)) / 2}`)]
}
const unterscheiden: Weg = (a) => {
  if (a.id.includes('unterscheiden-1')) {
    const i = a.richtig === 0 ? 1 : 0
    const l = a.antworten[i].text.split(', ').map(Number)
    const s = l[0] + l[1]
    return [summeKarte('Eine Folge prüfen', `Prüfe die Folge ${l.join(', ')}. Zähle die ersten zwei Zahlen zusammen.`, [l[0], l[1]], 'Zusammen:', [l.join(', ')]),
      ...(s === l[2] ? [summeKarte('Weiter prüfen', `Die 3. Zahl stimmt. Zähle jetzt ${l[1]} und ${l[2]} zusammen.`, [l[1], l[2]], 'Zusammen:', [l.join(', ')]), w('Passt es?', `${l[1]} + ${l[2]} = ${l[1] + l[2]}. Steht das an der 4. Stelle?`, l[1] + l[2] === l[3] ? ['Ja', 'Nein'] : [`Nein, dort steht ${l[3]}.`, 'Ja.'], 'Vergleiche mit der 4. Zahl.', l[1] + l[2] === l[3] ? 'Ja, bis hierher passt es.' : `Dort steht ${l[3]}. Diese Folge passt nicht.`, L(l.join(', ')))] : [w('Passt es?', `${l[0]} + ${l[1]} = ${s}. Steht das an der 3. Stelle?`, [`Nein, dort steht ${l[2]}.`, 'Ja.'], 'Vergleiche mit der 3. Zahl.', `Dort steht ${l[2]}. Diese Folge passt nicht.`, L(l.join(', ')))]),
      ende(a, 'Prüfe die anderen Folgen genauso. Es muss bei jeder Zahl stimmen.', null, (() => { const r = richtigText(a).split(', ').map(Number); return `${r[0]} + ${r[1]} = ${r[2]} und ${r[1]} + ${r[2]} = ${r[3]}` })())]
  }
  const l = liste(a.frage).map(Number)
  const dif = (i: number, titel: string) => z(titel, `Wie viel kommt von ${l[i]} zu ${l[i + 1]} dazu?`, 'Dazu:', l[i + 1] - l[i], `Rechne ${l[i + 1]} minus ${l[i]}.`, `${l[i + 1]} − ${l[i]} = ${l[i + 1] - l[i]}`, L(l.join(', ')))
  if (a.id.includes('unterscheiden-2')) { const d = [1, 2, 3].map((i) => l[i + 1] - l[i]); return [dif(1, 'Ein Zuwachs'), dif(2, 'Der nächste Zuwachs'), dif(3, 'Und noch einer'), ende(a, `Der Zuwachs ist ${d.join(', dann ')}. Prüfe auch, ob zwei Zahlen zusammen die nächste ergeben.`, L(l.join(', ')), /doppelt/.test(richtigText(a)) ? `${l[1]} = 2 ⋅ ${l[0]} und ${l[2]} = 2 ⋅ ${l[1]}` : /Summe/.test(richtigText(a)) ? `${l[0]} + ${l[1]} = ${l[2]} und ${l[1]} + ${l[2]} = ${l[3]}` : `Der Zuwachs ist ${d.join(', dann ')}.`)] }
  if (/Zuwachs/.test(a.frage)) { const d = l[4] - l[3]; return [dif(3, 'Der letzte Zuwachs'), summeKarte('Die 6. Zahl', `Der nächste Zuwachs ist um 1 grösser, also ${d + 1}. Wie heisst die 6. Zahl?`, [l[4], d + 1], '6. Zahl:', [l.join(', ')]), ende(a, `Der Zuwachs wächst noch einmal um 1: Jetzt kommen ${d + 2} dazu.`, L(`${[...l, l[4] + d + 1].join(', ')}, ?`), `${l[4] + d + 1} + ${d + 2} = ${l[4] + 2 * d + 3}`)] }
  return [folgenKarte(l, 6), ende(a, `Zähle die letzten zwei zusammen: ${l[4]} und ${l[3] + l[4]}.`, L(`${[...l, l[3] + l[4]].join(', ')}, ?`))]
}
const folgenPruefen: Weg = (a) => {
  if (a.id.includes('pruefen-1')) { const l = liste(a.frage).map(Number), [x, y] = l.slice(-2); return [w('Welche zwei Zahlen?', 'Welche zwei Zahlen ergeben zusammen die nächste?', [`${x} und ${y}`, `${l[l.length - 3]} und ${x}`, `${y} und ${y}`], 'Es sind immer die zwei Zahlen direkt davor.', `${x} und ${y}`, L(`${l.join(', ')}, ?`)), folgenKarte(l, l.length + 1), ende(a, `Vergleiche deine Zahl mit der von ${person(a)}. Wie könnte der Unterschied entstanden sein?`, L(`${l.join(', ')}, ${x + y}`), `Richtig ist ${x} + ${y} = ${x + y}.`)] }
  if (a.id.includes('pruefen-2')) { const k = Number(/mit (\d+) Reihen/.exec(a.frage)![1]); return [...zweiTreppen(k), z('Eine Treppe', 'Eine Treppe ist die Hälfte davon. Wie viele Kästchen hat sie?', 'Kästchen:', (k * (k + 1)) / 2, `Teile ${k * (k + 1)} durch 2.`, `${k * (k + 1)} : 2 = ${(k * (k + 1)) / 2}`), ende(a, `Vergleiche mit der Zahl von ${person(a)}.`, L(`Treppe: ${(k * (k + 1)) / 2} Kästchen`), `Die Treppe hat ${(k * (k + 1)) / 2} Kästchen.`)] }
  const [k, m] = (/hat (\d+) Reihen.* auf (\d+) Reihen/.exec(a.frage)!).slice(1).map(Number)
  const neu = bisN(m).slice(k)
  return [w('Die neuen Reihen', `Die Treppe wächst von ${k} auf ${m} Reihen. Wie viele Kästchen haben die neuen Reihen?`, [und(neu.map(String)), und([k, ...neu].map(String)), und([k, ...neu].slice(0, -1).map(String))], `Reihe ${k} ist schon da. Die nächste Reihe hat 1 Kästchen mehr.`, und(neu.map(String))), ...(neu.length > 2 ? [summeKarte('Die ersten zwei', `Zähle zuerst ${neu[0]} und ${neu[1]} zusammen.`, neu.slice(0, 2))] : []), ende(a, neu.length > 2 ? `Jetzt noch die letzte neue Reihe mit ${neu.slice(2).join(' und ')} Kästchen dazu.` : `Zähle ${und(neu.map(String))} zusammen.`, L([`${neu.join(' + ')} = ?`, `${neu.join(' + ')} = ${a.zahl!.wert}`]))]
}

/* ═══════ Zahlenrätsel und Beweise ═══════ */

type P = [number, number]
type Schritt = { text: string; tu: (x: P) => P; falsch: (x: P) => P[]; zahl: (x: number, n: number) => number; op: (n: number) => [string, number] }
function schritteAus(t: string): Schritt[] {
  const l: Schritt[] = []
  for (const m of t.matchAll(/addiere (\d+)|mal (\d+)|ziehe (\d+) ab|teile durch (\d+)|ziehe (\d+) ab|(ziehe dann die gedachte Zahl wieder ab)/gi)) {
    const i = [1, 2, 3, 4, 5].find((k) => m[k]) ?? 6
    const x = Number(m[i])
    if (i === 1) l.push({ text: `plus ${x}`, tu: ([k, c]) => [k, c + x], falsch: ([k, c]) => [[k + x, c], [k, c + x + 1]], zahl: (y) => y + x, op: () => ['+', x] })
    else if (i === 2) l.push({ text: `mal ${x}`, tu: ([k, c]) => [k * x, c * x], falsch: ([k, c]) => (c ? [[k * x, c], [k, c * x], [k + x, c + x]] : [[k, x], [k + x, 0]]), zahl: (y) => y * x, op: () => ['⋅', x] })
    else if (i === 4) l.push({ text: `geteilt durch ${x}`, tu: ([k, c]) => [k / x, c / x], falsch: ([k, c]) => [[k / x, c], [k, c / x]], zahl: (y) => y / x, op: () => [':', x] })
    else if (i === 6) l.push({ text: 'minus die gedachte Zahl', tu: ([k, c]) => [k - 1, c], falsch: ([k, c]) => [[k, c - 1], [k + 1, c]], zahl: (y, n) => y - n, op: (n) => ['−', n] })
    else l.push({ text: `minus ${x}`, tu: ([k, c]) => [k, c - x], falsch: ([k, c]) => [[k, c + x], [k - 1, c]], zahl: (y) => y - x, op: () => ['−', x] })
  }
  return l
}
const T = (v: string) => ([k, c]: P) => schreibeTerm([[k, v], [c, '']])
/** Mit einem Buchstaben rechnen: eine Karte pro Schritt */
function buchstabenKarten(v: string, l: Schritt[], ab: number): { karten: ErkKarte[]; stand: P } {
  let s: P = [1, 0]
  const karten: ErkKarte[] = []
  const t = T(v)
  l.forEach((x, i) => {
    const n = x.tu(s)
    if (i >= ab) {
      const vor = /mal|geteilt/.test(x.text) && s[1] !== 0 ? `(${t(s)}) ${x.text}` : `${t(s)} ${x.text}`
      const tipp = x.text.startsWith('mal') && !s[1] ? `Zwischen Zahl und Buchstabe steht ein Mal, das man nicht schreibt.` : x.text.startsWith('mal') ? 'Beide Teile werden malgenommen, auch die Zahl.' : x.text.startsWith('geteilt') ? 'Beide Teile werden geteilt, der mit dem Buchstaben und die Zahl.' : x.text.includes('gedachte') ? `Die gedachte Zahl ist ${v}. Es kommt also ein ${v} weg.` : `Eine Zahl ohne Buchstaben ändert nur die Zahl. Die ${v} bleiben.`
      karten.push(w(x.text[0].toUpperCase() + x.text.slice(1), `Du hast ${t(s)}. Rechne ${x.text}. Was steht da?`, [t(n), ...x.falsch(s).filter(([k, c]) => Number.isInteger(k) && Number.isInteger(c)).map(t), t([n[0] + 1, n[1]])].filter((y, j, f) => j === 0 || y !== f[0]), tipp, `${vor} ergibt ${t(n)}.`, L(`Start: ${v}`, [`${vor}: ?`, `${vor}: ${t(n)}`])))
    }
    s = n
  })
  return { karten, stand: s }
}
const uebersetzen: Weg = (a) => {
  const v = /eine Zahl ([a-z])\./.exec(a.frage)![1]
  const l = schritteAus(a.frage)
  if (a.id.includes('uebersetzen-1')) { const { karten, stand } = buchstabenKarten(v, l.slice(0, -1), 0); return [...karten, wertProbe(l, 2), ende(a, `Schreibe zuerst ${T(v)(stand)}, dann den zweiten Schritt: ${l[l.length - 1].text}.`, null, `Zuerst ${l[0].text}, dann ${l[1].text}: ${T(v)(l[1].tu(stand))}`)] }
  const { karten, stand } = buchstabenKarten(v, l.slice(0, -1), 1)
  const letzter = l[l.length - 1]
  return [...karten, ende(a, `Du hast ${T(v)(stand)}. Rechne noch ${letzter.text}.`, L(`${T(v)(stand)}, dann ${letzter.text}`), `${T(v)(stand)} ${letzter.text} ergibt ${T(v)(letzter.tu(stand))}.`)]
}
const wertProbe = (l: Schritt[], n: number): ErkKarte => { const [x, y] = l; const m = x.zahl(n, n); return z('Probe mit einer Zahl', `Nimm als Startzahl ${n} und rechne ${x.text}, dann ${y.text}. Was kommt heraus?`, 'Ergebnis:', y.zahl(m, n), `Der erste Schritt ergibt ${m}. Rechne damit weiter: ${y.text}.`, `${n} → ${m} → ${y.zahl(m, n)}`, L(`Start: ${n}`)) }
const beweisErgebnis: Weg = (a) => {
  const l = schritteAus(a.frage)
  const start = Number(/startest mit (\d+)/.exec(a.frage)?.[1])
  if (a.zahl) {
    let x = start
    const karten = l.map((s) => { const [op, b] = s.op(start); const vor = x; x = s.zahl(x, start); const r = x; return { op, b, vor, r } })
    return [...karten.slice(0, -1).map((k, i) => z(`Schritt ${i + 1}`, `Du hast ${k.vor}. Rechne ${l[i].text.replace('die gedachte Zahl', `die gedachte Zahl ${start}`)}.`, 'Ergebnis:', k.r, rechenTipp(k.op, k.vor, k.b), `${k.vor} ${k.op} ${k.b} = ${k.r}`, L([`${k.vor} ${k.op} ${k.b} = ?`, `${k.vor} ${k.op} ${k.b} = ${k.r}`]))), (() => { const k = karten[karten.length - 1]; return ende(a, rechenTipp(k.op, k.vor, k.b), L([`${k.vor} ${k.op} ${k.b} = ?`, `${k.vor} ${k.op} ${k.b} = ${k.r}`])) })()]
  }
  const v = /eine Zahl ([a-z])\./.exec(a.frage)?.[1] ?? 'n'
  const alles = a.id.includes('ergebnis-3')
  const { karten, stand } = buchstabenKarten(v, alles ? l : l.slice(0, -1), 1)
  const t = T(v)(stand)
  if (!alles) { const s = l[l.length - 1]; return [...karten, ende(a, `Du hast ${t}. Rechne noch ${s.text}.`, L(`${t} ${s.text}`), `${t} ${s.text} ergibt ${T(v)(s.tu(stand))}.`)] }
  return [...karten.map((k, i) => (i === 0 ? { ...k, auftrag: `Schreibe für die gedachte Zahl ${v}. Nach dem ersten Schritt h${k.auftrag.slice(4)}`.replace('hast', 'hast du').replace('hat du', 'hast du') } : k)), ende(a, stand[0] === 0 ? `Am Schluss steht ${t}, ohne ${v}. Hängt das Ergebnis noch von der Startzahl ab?` : `Am Schluss steht ${t}, und ${v} ist die Startzahl. Was heisst das in Worten?`, L(`Ergebnis: ${t}`), `Es bleibt ${t}.`)]
}
const ZAHLWORT: Record<string, number> = { zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11 }
const beweisTeilbar: Weg = (a) => {
  const v = teileDerId(a)[2]
  const wort = /(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf) aufeinander/i.exec(a.frage)?.[1].toLowerCase()
  const ab = Number(/(?:beginnen mit|erste heisst) n\+(\d+)/.exec(a.frage)?.[1] ?? 0)
  const zahlen = wort ? bisN(ZAHLWORT[wort]).map((i) => i - 1 + ab) : (/Zahlen (.+?)(?: zusammen)?\. Schreibe/.exec(a.frage)![1].split(', ').map((t) => bausteine(t)[1]?.k ?? 0))
  const n = zahlen.length, s = zahlen.reduce((x, y) => x + y, 0), plus = zahlen.filter((x) => x > 0)
  const text = zahlen.map((x) => (x ? `${v}+${x}` : v))
  const kurz = n > 5 ? `${text.slice(0, 3).join(', ')}, …, ${text[n - 1]}` : text.join(', ')
  const teil3 = a.id.includes('teilbar-3')
  const summe = z('Die Zahlen', `Zähle die Zahlen ohne ${v} zusammen: ${plus.join(' + ')}.`, 'Zusammen:', s, n > 3 ? 'Nimm immer die kleinste und die grösste zusammen, das geht schneller.' : plus.length === 1 ? 'Es ist nur eine Zahl da.' : 'Zähle Schritt für Schritt zusammen.', plus.length === 1 ? `Es ist nur die ${s}.` : `${plus.join(' + ')} = ${s}`, L(kurz))
  if (teil3) return [summe, z('Durch die Anzahl teilen', `Die Summe ist ${n}${v}+${s}. Teile die ${s} durch ${n}.`, 'Ergebnis:', s / n, `Wie oft passt ${n} in ${s}?`, `${s} : ${n} = ${s / n}`, L([`${n}${v}+${s} = ${n}(${v}+?)`, `${n}${v}+${s} = ${n}(${v}+${s / n})`])), w('Beispiel oder Beweis?', 'Reicht ein Beispiel, um «immer» zu zeigen?', ['Nein, es zeigt nur diese eine Zahl.', 'Ja, ein Beispiel genügt.'], '«Immer» meint unendlich viele Zahlen.', 'Ein Beispiel genügt nicht. Es braucht einen Term.'), ende(a, `Welche Antwort zeigt, dass die ganze Summe ${n} mal etwas ist?`, null, `${n}${v}+${s} = ${n}(${v}+${s / n}): Das ist ${n} mal eine ganze Zahl.`)]
  return [z(`Wie viele ${v}?`, wort ? `Die Zahlen heissen ${kurz}. Wie oft kommt ${v} vor?` : `Wie oft kommt ${v} in ${kurz} vor?`, 'So oft:', n, `In jeder der Zahlen steht ein ${v}.`, `${n}-mal ${v}: ${n}${v}`, L(kurz)), summe, ende(a, `Schreibe zuerst die ${v}, dann plus die Zahl.`, L(kurz), `Zusammen: ${n}${v}+${s}`)]
}
const beweisPruefen: Weg = (a) => {
  if (a.id.includes('pruefen-1')) {
    const t = /Dann ist (\S+) immer/.exec(a.frage)![1], v = buchstaben(t)[0], k = bausteine(t)[0].k
    const g = (n: number) => (wertVon(t, { [v]: n }) % 2 ? 'ungerade' : 'gerade')
    return [
      wertKarte(t, { [v]: 1 }, 'Zwei Beispiele'), wertKarte(t, { [v]: 2 }, 'Das zweite Beispiel', [`bei ${v} = 1: ${wertVon(t, { [v]: 1 })}, ${g(1)}`]),
      w('Der Teil mit dem Buchstaben', `${k}${v} heisst ${k} mal ${v}. Ist das immer gerade?`, k % 2 ? [`Nein, es hängt von ${v} ab.`, 'Ja, immer gerade.'] : ['Ja, immer gerade.', `Nein, es hängt von ${v} ab.`], k % 2 ? `Vergleiche ${k} ⋅ 1 und ${k} ⋅ 2.` : `${k} ist gerade. Was gibt eine gerade Zahl mal eine ganze Zahl?`, k % 2 ? `${k} ⋅ 1 = ${k} ist ungerade, ${k} ⋅ 2 = ${2 * k} ist gerade.` : `Gerade mal irgendetwas ist immer gerade.`, L(t)),
      ende(a, `Bei ${v} = 1 ist es ${g(1)}, bei ${v} = 2 ist es ${g(2)}. Vergleiche mit der Behauptung.`, L(`bei ${v} = 1: ${wertVon(t, { [v]: 1 })}`, `bei ${v} = 2: ${wertVon(t, { [v]: 2 })}`), g(1) === g(2) ? `${t} ist immer ${g(1)}.` : `Bei ${v} = 1 ist es ${g(1)}, bei ${v} = 2 ${g(2)}.`),
    ]
  }
  if (a.id.includes('pruefen-2')) {
    const [, v, d] = /von ([a-z]) und [a-z]\+(\d+)/.exec(a.frage)!, c = Number(d)
    return [fasseKarte(`${v}+${v}+${c}`, 'Die Summe als Term'), w(`Was ist 2${v}?`, `2${v} heisst 2 mal ${v}. Was gilt für jede ganze Zahl ${v}?`, ['Es ist immer gerade.', 'Es ist immer ungerade.', `Es hängt von ${v} ab.`], 'Das Doppelte einer ganzen Zahl: 2, 4, 6, 8 …', `2${v} ist immer gerade.`, L(`2${v}+${c}`)), w('Beispiel oder Beweis?', 'Reichen zwei Beispiele, um «immer» zu zeigen?', ['Nein, nur für diese zwei Zahlen.', 'Ja, zwei genügen.'], '«Immer» meint unendlich viele Zahlen.', 'Beispiele genügen nicht.', L(`2${v}+${c}`)), ende(a, `Suche die Begründung mit dem Term 2${v}+${c}. Sie muss für jede Zahl gelten.`, L(`2${v}+${c}`), `2${v} ist gerade, ${c} ist ${c % 2 ? 'ungerade' : 'gerade'}. Zusammen ist es immer ${c % 2 ? 'ungerade' : 'gerade'}.`)]
  }
  const n = ZAHLWORT[/(zwei|drei|vier|fünf|sechs) aufeinander/.exec(a.frage)![1]], s = Number(/Zahl ist (\d+)/.exec(a.frage)![1])
  const l = bisN(n).map((i) => s + i - 1)
  return [
    w('Die Zahlen', `«Aufeinanderfolgend» heisst: Es geht immer um 1 weiter. Welche Zahlen sind es?`, [l.join(', '), bisN(n).map((i) => s + 2 * i - 2).join(', '), l.map((x) => x + 1).join(', ')], `Beginne bei ${s} und zähle immer 1 weiter.`, l.join(', ')),
    summeKarte('Aussen zusammen', `Zähle die erste und die letzte Zahl zusammen: ${l[0]} und ${l[n - 1]}.`, [l[0], l[n - 1]], 'Zusammen:', [l.join(', ')]),
    ende(a, n === 3 ? `Jetzt fehlt noch die mittlere Zahl ${l[1]}.` : n % 2 ? `Auch ${l[1]} und ${l[n - 2]} ergeben zusammen so viel. Dann fehlt noch die mittlere Zahl.` : `Auch ${l[1]} und ${l[n - 2]} ergeben zusammen so viel. Wie viele solche Paare gibt es?`, L([`${l.join(' + ')} = ?`, `${l.join(' + ')} = ${a.zahl!.wert}`])),
  ]
}

/* ═══════ Hochzahlen ═══════ */

const wuerfel: Weg = (a) => {
  const n = idZahlen(a), k = n[2]
  const schicht = malKarte('Eine Schicht', `In einer Schicht liegen ${k} Reihen mit je ${k} Kleinwürfeln. Wie viele sind das?`, k, k, a.bild ? B(a) : undefined, 'Eine Schicht:')
  if (a.id.endsWith('schicht')) return [z('Eine Reihe', 'Wie viele liegen in der untersten Schicht in einer Reihe?', 'In einer Reihe:', k, 'Eine Reihe ist so lang wie eine Kante.', `In einer Reihe liegen ${k}.`, B(a)), z('Die Reihen', 'Wie viele solche Reihen hat die Schicht?', 'Reihen:', k, 'Die Schicht ist ein Quadrat: gleich breit wie lang.', `Es sind ${k} Reihen.`, B(a)), ende(a, `${k} Reihen mit je ${k}: ${rechenTipp('⋅', k, k)}`, null, mal(k, k))]
  if (a.id.includes('ganz')) return [schicht, z('Die Schichten', 'Wie viele Schichten liegen übereinander?', 'Schichten:', k, 'Der Würfel ist gleich hoch wie breit.', `Es sind ${k} Schichten.`, a.bild ? B(a) : null), ende(a, `${k} Schichten mit je ${k * k} Kleinwürfeln. Rechne ${k * k} ⋅ ${k}.`, null, `${k * k} ⋅ ${k} = ${k ** 3}`)]
  if (a.id.includes('dazu')) { const kub = (x: number, t: string) => z(t, `An jeder Kante liegen ${x}. Rechne ${x} ⋅ ${x} ⋅ ${x}.`, 'Kleinwürfel:', x ** 3, `Eine Schicht hat ${x} ⋅ ${x} = ${x * x}. Dann mal ${x} Schichten.`, `${x} ⋅ ${x} ⋅ ${x} = ${x ** 3}`); return [kub(k, 'Der erste Würfel'), kub(k + 1, 'Der zweite Würfel'), ende(a, 'Ziehe den kleineren vom grösseren ab.', L([`${(k + 1) ** 3} − ${k ** 3} = ?`, `${(k + 1) ** 3} − ${k ** 3} = ${(k + 1) ** 3 - k ** 3}`]))] }
  const v = teileDerId(a)[2], art = n[n.length - 1]
  const wf = w('Der Würfel', `Wie viele Kleinwürfel hat ein Würfel mit ${v} an jeder Kante?`, [`${v}³`, `3${v}`, `${v}²`], `Eine Schicht hat ${v} mal ${v}. Es gibt ${v} Schichten.`, `${v} mal ${v} mal ${v}: ${v}³`)
  const eine = ['1', '1', v, `${v}²`, `${v}²`, `${v}³`, v][art]
  const minus = art === 1 || art === 4 || art === 6
  const zweite = art < 2 ? null : art === 5 ? w('Zwei davon', 'Wie rechnest du zwei gleiche Würfel?', ['mal 2', 'hoch 2', 'plus 2'], 'Zwei gleiche Dinge: eines und noch eines.', 'Zwei gleiche Würfel: mal 2.', L(`ein Würfel: ${v}³`))
    : w(art === 3 ? 'Die Platte' : art === 4 ? 'Die oberste Schicht' : 'Die Reihe', art === 3 || art === 4 ? `Eine Schicht ist ${v} lang und ${v} breit. Wie viele Kleinwürfel hat sie?` : `Die Reihe ist so lang wie eine Kante. Wie viele Kleinwürfel hat sie?`, [eine, ...[v, `${v}²`, `3${v}`].filter((x) => x !== eine)], art === 3 || art === 4 ? `${v} Reihen mit je ${v}.` : `An einer Kante liegen ${v} Kleinwürfel.`, eine, L(`Würfel: ${v}³`))
  const dritte = art === 5 ? null : w('Dazu oder weg?', 'Kommt dieses Stück dazu oder kommt es weg?', minus ? ['Es kommt weg: minus', 'Es kommt dazu: plus'] : ['Es kommt dazu: plus', 'Es kommt weg: minus'], 'Lies den Text noch einmal genau.', minus ? 'weg: minus' : 'dazu: plus', L(`Würfel: ${v}³`, `dieses Stück: ${eine}`))
  return [wf, ...(zweite ? [zweite] : []), ...(dritte ? [dritte] : []), ende(a, art === 5 ? `Ein Würfel hat ${v}³ Kleinwürfel. Es sind zwei solche.` : `Schreibe zuerst den Würfel, dann ${minus ? 'minus' : 'plus'} ${eine}.`, null, art === 5 ? `2 mal ${v}³: 2${v}³` : `${v}³ ${minus ? 'minus' : 'plus'} ${eine}: ${v}³${minus ? '−' : '+'}${eine}`)]
}
const hochEinsetzen: Weg = (a) => {
  const e = einsatz(a.frage), v = Object.keys(e)[0]
  const t = /(?:ist|gross ist) (\S+?), wenn/.exec(a.frage)![1]
  if (bausteine(t).length > 1 || /^\d/.test(t)) return einsetzWeg(a, t, e)
  const h = t.includes('³') ? 3 : 2, n = e[v]
  return [w('Die Hochzahl', `Für ${v} setzt du ${n} ein. Was bedeutet ${n}${hoch(h)}?`, [Array(h).fill(n).join(' ⋅ '), `${n} ⋅ ${h}`, Array(h).fill(n).join(' + ')].filter((x, i, l) => l.indexOf(x) === i), `Die Hochzahl ${h} sagt, wie oft die ${n} dasteht. Dazwischen steht Mal.`, `${n}${hoch(h)} = ${Array(h).fill(n).join(' ⋅ ')}`, L(`${t} mit ${v} = ${n}`)), ...(h === 3 ? [malKarte('Zuerst zwei', `Rechne ${n} ⋅ ${n}.`, n, n)] : []), ende(a, h === 3 ? `Jetzt noch einmal mal ${n}.` : rechenTipp('⋅', n, n), null, `${Array(h).fill(n).join(' ⋅ ')} = ${n ** h}`)]
}
const hochTerm: Weg = (a) => {
  const m = /-([a-z])-([\d-]+)_(-?\d+)_(-?\d+)_(-?\d+)$/.exec(a.id)!
  const v = m[1], [c3, c2, c1, c0] = m.slice(2).map(Number)
  const [k, h] = c3 ? [c3, 3] : [c2, 2]
  const g = liste(a.frage.replace(', …', '')).map(Number)
  const vorne = `${k === 1 ? '' : k}${v}${hoch(h)}`
  const voll = schreibeTerm([[c3, `${v}³`], [c2, `${v}²`], [c1, v], [c0, '']])
  const f = [1, 2, 3, 4].map((x) => k * x ** h)
  const rest = [0, 1, 2, 3].map((i) => g[i] - f[i])
  /* Der Rest ist nur dann einfach zu beschreiben, wenn genau ein Stück fehlt */
  const worte = (c: number, was: string) => (was === '' ? `immer ${Math.abs(c)} ${c < 0 ? 'weniger' : 'mehr'}` : `immer ${Math.abs(c) === 1 ? '' : Math.abs(c)}${was} ${c < 0 ? 'weniger' : 'mehr'}`)
  const teile: [number, string][] = [[c3 && c2 ? c2 : 0, `${v}²`], [c1, v], [c0, '']]
  const da = teile.filter(([c]) => c)
  const r = da.length ? da.map(([c, was]) => worte(c, was)).join(' und ') : 'gar nicht'
  const falsch = [worte(1, ''), worte(-1, ''), worte(1, v), worte(-1, v), 'gar nicht', worte(2, '')].filter((x) => x !== r).slice(0, 3)
  return [
    w('Wie wächst es?', `Schau den Zuwachs an: ${g[1] - g[0]}, dann ${g[2] - g[1]}, dann ${g[3] - g[2]}. Was heisst das für den Term?`, ['Es steckt eine Hochzahl darin.', `Es ist einfach eine Zahl mal ${v}.`], `Bei «eine Zahl mal ${v}» kommt immer gleich viel dazu.`, 'Der Zuwachs wird immer grösser. Das macht eine Hochzahl.', L(`${g.join(', ')}, …`)),
    wertKarte(vorne, { [v]: 3 }, `Mit ${vorne} vergleichen`, [`Folge: ${g.join(', ')}, …`]),
    w('Der Unterschied', `Vergleiche die Folge mit ${vorne}. Um wie viel unterscheiden sich die Zahlen der Folge?`, [r, ...falsch], `Zieh bei jeder Stelle die untere Zahl von der oberen ab: ${rest.slice(0, 2).join(', ').replace(/-/g, '−')} …`, da.length ? `Die Folge hat ${r}.` : 'Beide sind genau gleich.', L(`Folge: ${g.join(', ')}`, `${vorne}: ${f.join(', ')}`)),
    ende(a, da.length ? `Beginne mit ${vorne}. Dann schreibst du dazu, um wie viel es ${/mehr/.test(r) && /weniger/.test(r) ? 'mehr und weniger' : /mehr/.test(r) ? 'mehr' : 'weniger'} ist.` : 'Die Zahlen sind schon genau gleich. Es fehlt nichts mehr.', L(`Folge: ${g.join(', ')}`, `${vorne}: ${f.join(', ')}`), `${voll} passt: Bei ${v} = 2 ergibt es ${wertVon(voll, { [v]: 2 })}.`),
  ]
}
const hochVergleich: Weg = (a) => {
  if (a.id.includes('vergleich-1')) {
    const e = einsatz(a.frage)
    const l = [...a.antworten].filter((x) => buchstaben(x.text).length).sort((x, y) => wertVon(y.text, e) - wertVon(x.text, e)).slice(0, 3)
    return [...l.map((x, i) => wertKarte(x.text, e, ['Ausrechnen', 'Den nächsten ausrechnen', 'Noch einen ausrechnen'][i], l.slice(0, i).map((y) => `${y.text} = ${wertVon(y.text, e)}`))), ende(a, 'Vergleiche deine Ergebnisse. Prüfe auch die letzte Antwort.', L(...l.map((x) => `${x.text} = ${wertVon(x.text, e)}`)), `${richtigText(a)}${buchstaben(richtigText(a)).length ? ` = ${wertVon(richtigText(a), e)}` : ''} ist am grössten.`)]
  }
  const drei = a.id.includes('-n3-'), k = idZahlen(a)[3], v = teileDerId(a)[teileDerId(a).length - 1]
  const [t1, t2] = drei ? [`${v}³`, `${k}${v}²`] : [`${v}²`, `${k}${v}`]
  if (a.zahl) return [wertKarte(t1, { [v]: k }, 'Der erste Term'), wertKarte(t2, { [v]: k }, 'Der zweite Term', [`${t1} = ${k ** (drei ? 3 : 2)}`]), ende(a, `Bei ${v} = ${k} sind beide gleich gross. Und eine Zahl weiter?`, L(`bei ${v} = ${k}: beide ${k ** (drei ? 3 : 2)}`))]
  const s = drei ? `${v}²` : v
  return [
    w(`Was ist ${t1}?`, `Wie kann man ${t1} schreiben?`, [`${v} mal ${s}`, `${drei ? 3 : 2} mal ${v}`, `${v} plus ${s}`], `Die Hochzahl sagt, wie oft ${v} mit sich malgenommen wird.`, `${t1} ist ${v} mal ${s}.`),
    w(`Was ist ${t2}?`, `Wie kann man ${t2} schreiben?`, [`${k} mal ${s}`, `${k} plus ${s}`, `${s} hoch ${k}`], 'Zwischen Zahl und Buchstabe steht ein Mal, das man nicht schreibt.', `${t2} ist ${k} mal ${s}.`, L(`${t1}: ${v} mal ${s}`)),
    w('Vergleichen', `Links steht ${v} mal ${s}, rechts ${k} mal ${s}. Wann ist links grösser?`, [`wenn ${v} grösser als ${k} ist`, `wenn ${v} kleiner als ${k} ist`, 'nie'], `Beide Seiten haben «mal ${s}». Vergleiche nur, was davor steht.`, `Sobald ${v} grösser als ${k} ist.`, L(`${t1}: ${v} mal ${s}`, `${t2}: ${k} mal ${s}`)),
    ende(a, 'Suche die Begründung, die beide Seiten als Mal-Rechnung vergleicht. Ein Beispiel genügt nicht.', null, `${v} mal ${s} ist grösser als ${k} mal ${s}, sobald ${v} grösser als ${k} ist.`),
  ]
}
const HZ: Record<string, number> = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 }
const kette = (v: string, n: number) => Array(n).fill(v).join(' ⋅ ')
const zaehle = (titel: string, t: string, v: string, n: number, h = L([`${t}: ?`, `${t}: ${kette(v, n)}`])) => z(titel, `Schreibe ${t} in Gedanken aus. Wie oft steht ${v} da?`, 'So oft:', n, n === 1 ? `${v} ohne Hochzahl steht einfach einmal da.` : 'Die Hochzahl sagt, wie oft.', n === 1 ? `${t} steht einmal da.` : `${t} = ${kette(v, n)}`, h)
const ausschreiben: Weg = (a) => {
  const id = teileDerId(a), n = Number(id[id.length - 1]), art = id[2]
  const v = id[3]
  if (art === 'b') return [z('Zählen', `Zähle in der Aufgabe: Wie oft steht ${v} da?`, 'So oft:', n, 'Zähle nur die Buchstaben, nicht die Malzeichen.', `${v} steht ${n}-mal.`, L(kette(v, n))), w('Plus oder Mal?', `Zwischen den ${v} steht jedes Mal ein ⋅. Was braucht es dafür?`, ['eine Hochzahl', `eine Zahl vor dem ${v}`], `Eine Zahl vor dem ${v} steht für Plus: ${v} + ${v} = 2${v}.`, 'Mal mit sich selbst: Hochzahl.', L(kette(v, n))), ende(a, 'Die Hochzahl ist deine Anzahl. Sie steht klein oben rechts.', L(kette(v, n)))]
  if (art === 'a') return [z('Die Hochzahl', `Welche Hochzahl steht bei ${v}${hoch(n)}?`, 'Hochzahl:', n, 'Sie steht klein oben rechts.', `Die Hochzahl ist ${n}.`, L(`${v}${hoch(n)}`)), w('Was sagt sie?', `Was sagt die Hochzahl ${n}?`, [`${v} steht ${n}-mal da, mit Mal dazwischen.`, `${v} steht ${n}-mal da, mit Plus dazwischen.`, `${v} wird mit ${n} malgenommen.`], `${v}² ist ${v} ⋅ ${v}. Und bei ${n}?`, `${n}-mal ${v}, mit Mal dazwischen.`, L(`${v}${hoch(n)}`)), ende(a, 'Zähle in jeder Antwort die Buchstaben und schau, was dazwischensteht.', null, `${v}${hoch(n)} = ${kette(v, n)}`)]
  if (art === 'w') { const b = Number(id[3]); return [w('Ausschreiben', `Was bedeutet ${b}${hoch(n)}?`, [kette(String(b), n), `${b} ⋅ ${n}`, Array(n).fill(b).join(' + ')], `Die ${b} steht ${n}-mal da, mit Mal dazwischen.`, `${b}${hoch(n)} = ${kette(String(b), n)}`, L(`${b}${hoch(n)}`)), ...(n > 2 ? [malKarte('Die ersten zwei', `Rechne zuerst ${b} ⋅ ${b}.`, b, b, L([`${kette(String(b), n)} = ? ⋅ ${kette(String(b), n - 2)}`, `${kette(String(b), n)} = ${b * b} ⋅ ${kette(String(b), n - 2)}`]))] : []), ende(a, n > 2 ? `Rechne mit ${b * b} weiter, noch ${n === 3 ? 'einmal' : `${n - 2}-mal`} mal ${b}.` : rechenTipp('⋅', b, b))] }
  if (art === 'z') { const [p, q] = idZahlen(a).slice(-2); return [zaehle('Der erste Teil', `${v}${hoch(p)}`, v, p), zaehle('Der zweite Teil', `${v}${hoch(q)}`, v, q), ende(a, 'Alle Buchstaben stehen in einer einzigen Malkette. Zähle beide Teile zusammen.', L(`${kette(v, p)}  und  ${kette(v, q)}`))] }
  const [p, q] = (/ist ([a-z][²³⁴⁵⁶]?) ⋅ ([a-z][²³⁴⁵⁶]?)\?/.exec(a.frage)!).slice(1).map((x) => HZ[x.slice(1)] ?? 1)
  const e = einsatz(a.frage), x = Object.keys(e)[0]
  const pk = (h: number, t: string) => (h === 1 ? [] : [z(t, `Wie viel ist ${x}${hoch(h)} bei ${x} = ${e[x]}?`, 'Ergebnis:', e[x] ** h, `${e[x]}${hoch(h)} heisst ${kette(String(e[x]), h)}, nicht ${e[x]} ⋅ ${h}.`, `${kette(String(e[x]), h)} = ${e[x] ** h}`, L(`${x} = ${e[x]}`))])
  const k = [...pk(p, 'Die erste Zahl'), ...pk(q, 'Die zweite Zahl')]
  const erste = w('Ausschreiben', `Wie viele ${x} stehen insgesamt in ${x}${hoch(p)} ⋅ ${x}${hoch(q)}?`, [`${p + q}`, `${p * q === p + q ? p * q + 1 : p * q}`, `${Math.max(p, q)}`], `Zähle zusammen: ${p} und ${q}.`, `${p} + ${q} = ${p + q}`, L(`${x}${hoch(p)} ⋅ ${x}${hoch(q)}`))
  return [...(k.length < 2 ? [erste] : []), ...k, ende(a, `Nimm beide Zahlen mal: ${e[x] ** p} und ${e[x] ** q}.`, L([`${e[x] ** p} ⋅ ${e[x] ** q} = ?`, `${e[x] ** p} ⋅ ${e[x] ** q} = ${e[x] ** (p + q)}`]))]
}
const potenzMal: Weg = (a) => {
  const m = /(\d*)([a-z])([²³⁴⁵⁶]?) ⋅ (\d*)[a-z]([²³⁴⁵⁶]?)/.exec(a.frage)!
  const v = m[2], [p, q] = [HZ[m[3]] ?? 1, HZ[m[5]] ?? 1], [k, l] = [Number(m[1] || 1), Number(m[4] || 1)]
  if (m[1] || m[4]) return [malKarte('Die Zahlen', `Nimm zuerst die Zahlen vor den Buchstaben mal: ${k} ⋅ ${l}.`, k, l, L([`${m[0]} = ?${v}…`, `${m[0]} = ${k * l}${v}…`])), summeKarte('Die Buchstaben', `Wie oft steht ${v} da? Im ersten Teil ${p}-mal, im zweiten ${q}-mal.`, [p, q], 'So oft:'), ende(a, `Schreibe zuerst die Zahl, dann ${v} mit der Hochzahl.`, null, `${m[0]} = ${k * l}${v}${hoch(p + q)}`)]
  return [zaehle('Der erste Teil', `${v}${hoch(p)}`, v, p), zaehle('Der zweite Teil', `${v}${hoch(q)}`, v, q), ende(a, 'Alle Buchstaben stehen in einer Malkette. Zähle beide Teile zusammen.', L(kette(v, p + q)), `${p} + ${q} = ${p + q}, also ${v}${hoch(p + q)}`)]
}
const paeckchen = (v: string, p: number, n: number): ErkKarte[] => {
  const t = Array(n).fill(`${v}${hoch(p)}`).join(' ⋅ ')
  return [
    z('Die Päckchen', `Wie viele Päckchen ${v}${hoch(p)} sind es?`, 'Päckchen:', n, `Hoch ${n} heisst: Die ganze Klammer steht ${n}-mal da.`, t, L([`(${v}${hoch(p)})${hoch(n)}: ? Päckchen`, `(${v}${hoch(p)})${hoch(n)} = ${t}`])),
    z('Alle Buchstaben', `In jedem Päckchen steht ${v} ${p}-mal. Wie oft steht ${v} in allen ${n} Päckchen zusammen?`, 'So oft:', p * n, `Es sind ${n} Päckchen mit je ${p}. Rechne ${n} ⋅ ${p}.`, `${n} ⋅ ${p} = ${p * n}`, L(t)),
  ]
}
const potenzPotenz: Weg = (a) => {
  const v = /([a-z])[²³⁴]/.exec(a.frage)![1]
  const [p, n, r, s] = idZahlen(a).slice(2)
  const k = paeckchen(v, p, n)
  if (a.id.includes('potenz-1') && a.id.includes('-b-')) { k[0] = z('Die Päckchen', `Wie viele Päckchen ${v}${hoch(p)} sind es?`, 'Päckchen:', n, `Zähle, wie oft ${v}${hoch(p)} dasteht.`, `Es sind ${n}.`, L(Array(n).fill(`${v}${hoch(p)}`).join(' ⋅ '))) }
  if (a.id.includes('potenz-3')) return [...k, w('Ein Beispiel?', 'Genügt eine einzelne Zahl als Beweis für alle Zahlen?', ['Nein', 'Ja'], 'Es soll für jede Zahl gelten.', 'Nein, es braucht eine Begründung für alle Zahlen.'), ende(a, 'Suche die Begründung mit den Päckchen und zähle die Buchstaben nach.', null, `${n} Päckchen mit je ${p}: ${p * n} Buchstaben`)]
  const extra = a.id.includes('potenz-2') && s ? (/\)[²³⁴] ⋅|⋅ \(/.test(a.frage) ? (HZ[/(?:⋅ ([a-z][²³⁴]?)$|: ([a-z][²³⁴]?) ⋅)/.exec(a.frage)?.slice(1).find(Boolean)?.slice(1) ?? ''] ?? 1) : 0) : 0
  void r
  return [...k, ende(a, extra ? `Dazu kommt noch ${v}${hoch(extra)}: Dort steht ${v} ${extra}-mal. Zähle es zu ${p * n} dazu.` : 'Diese Anzahl ist die neue Hochzahl.', null, extra ? `${p * n} + ${extra} = ${p * n + extra}, also ${v}${hoch(p * n + extra)}` : `${n} ⋅ ${p} = ${p * n}, also ${v}${hoch(p * n)}`)]
}
const potenzPruefen: Weg = (a) => {
  const m = /([a-z])([²³⁴⁵⁶]?) ⋅ [a-z]([²³⁴⁵⁶]?)/.exec(a.frage)!
  const v = m[1], p = HZ[m[2]] ?? 1, q = HZ[m[3]] ?? 1
  if (a.zahl) { const x = einsatz(a.frage)[v]; const pk = (h: number, t: string) => z(t, `Wie viel ist ${x}${hoch(h)}?`, 'Ergebnis:', x ** h, h === 1 ? `Ohne Hochzahl ist es einfach die Zahl selbst.` : `${x}${hoch(h)} heisst ${kette(String(x), h)}, nicht ${x} ⋅ ${h}.`, h === 1 ? `Es ist ${x}.` : `${kette(String(x), h)} = ${x ** h}`, L(`${v}${hoch(h)} mit ${v} = ${x}`)); return [pk(p, 'Der erste Teil'), pk(q, 'Der zweite Teil'), ende(a, `Nimm beide Ergebnisse mal: ${x ** p} und ${x ** q}.`, L([`${x ** p} ⋅ ${x ** q} = ?`, `${x ** p} ⋅ ${x ** q} = ${x ** (p + q)}`]))] }
  const k = [zaehle('Der erste Teil', `${v}${hoch(p)}`, v, p), summeKarte('Alle zusammen', `${v}${hoch(q)} bringt noch ${q}-mal ${v} dazu. Wie oft steht ${v} insgesamt da?`, [p, q], 'So oft:')]
  if (a.id.includes('pruefen-3')) return [...k, w('Hängt es von der Zahl ab?', `Links stehen ${p + q} Buchstaben, rechts auch. Ändert sich das, wenn du eine andere Zahl für ${v} nimmst?`, ['Nein, es bleibt immer gleich.', 'Ja, je nach Zahl.'], `Zähle nur die Buchstaben. Die Zahl für ${v} kommt erst danach.`, 'Die Anzahl der Buchstaben bleibt immer gleich.', L(`${p} + ${q} = ${p + q}`)), ende(a, 'Beide Seiten sind dieselbe Malkette. Für welche Zahlen stimmt das?', null, `Beide Seiten: ${v} steht ${p + q}-mal.`)]
  return [...k, ende(a, `Deine Anzahl ist die Hochzahl. Vergleiche mit ${person(a)}.`, null, `Richtig ist ${v}${hoch(p + q)}, denn ${p} + ${q} = ${p + q}.`)]
}

/** Potenzen teilen: Zähler und Nenner ausschreiben, Paare wegnehmen, schauen, was bleibt */
const potenzTeilen: Weg = (a) => {
  const id = teileDerId(a), s = a.schwierigkeit, L1 = id[2], n = id.slice(3).map(Number), [p, q] = n.slice(-2), v = a.vorlage
  const reihe = v === 'potenz-ergaenzen' && s === 3, fehlt = v === 'potenz-ergaenzen' && s === 2, mitZahl = v === 'potenz-teilen' && s === 3
  const [P, Q] = reihe ? [n[0] + n[1], n[2]] : [p, q], [k, l] = mitZahl ? n : [1, 1], r = P - Q
  const bild = (mehr: Partial<BruchBild>, dann: Partial<BruchBild> = {}): HeftBild => ({ bruch: { ...bruch(L1, { k, e: P }, { k: l, e: Q }, mehr), dann } })
  /* Das Bild der Aufgabe wird durch den Bruch ersetzt, der mitwächst */
  const schluss = (tipp: string, h: HeftBild, weg?: string) => ende(a, tipp, { svg: undefined, alt: undefined, ...h }, weg)
  const zaehler = reihe
    ? z('Der Zähler', `Schreibe ${pot(L1, n[0])} ⋅ ${pot(L1, n[1])} in Gedanken aus. Wie oft steht ${L1} im Zähler?`, 'So oft:', P, `Zähle beide Teile zusammen: ${n[0]} und ${n[1]}.`, `${n[0]} + ${n[1]} = ${P}`, bild({ ohne: ['z', 'n'] }, { ohne: ['n'] }))
    : z('Der Zähler', `Schreibe ${pot(L1, P)} in Gedanken aus. Wie oft steht ${L1} im Zähler?`, 'So oft:', P, 'Die Hochzahl sagt es dir.', `Im Zähler steht ${L1} ${P}-mal.`, bild({ ohne: ['z', 'n'] }, { ohne: ['n'] }))
  if (fehlt) return [zaehler, z('Das Ergebnis', `Am Schluss steht ${pot(L1, r)} da. Wie viele ${L1} bleiben also im Zähler?`, 'So viele:', r, `Schau auf die Hochzahl von ${pot(L1, r)}.`, `${r} ${L1} bleiben.`, bild({ ohne: ['n'] }, { ohne: ['n'], wegZ: Array.from({ length: Q }, (_, i) => i) })), schluss(`Von ${P} ${L1} sind noch ${r} da. So viele, wie verschwunden sind, stehen im Nenner.`, bild({ ohne: ['n'], wegZ: Array.from({ length: Q }, (_, i) => i) }, { ohne: [], weg: Q }), `${P} − ${Q} = ${r}, also fehlt die Hochzahl ${Q}.`)]
  const nenner = z('Der Nenner', `Jetzt der Nenner ${mitZahl ? `${l}` : ''}${pot(L1, Q)}. Wie oft steht ${L1} dort?`, 'So oft:', Q, 'Die Hochzahl sagt es dir.', `Im Nenner steht ${L1} ${Q}-mal.`, bild({ ohne: ['n'] }, { ohne: [] }))
  const paare = z('Paare wegnehmen', `${L1} : ${L1} ist 1. Darum fallen immer ein ${L1} im Zähler und ein ${L1} im Nenner zusammen weg. Wie viele Paare sind es?`, 'Paare:', Q, `Jedes ${L1} im Nenner findet einen Partner. Zähle den Nenner.`, `${Q} Paare fallen weg.`, bild({}, { weg: Q }))
  const bleibt = z('Was bleibt?', `Wie viele ${L1} bleiben im Zähler?`, 'So viele:', r, `Es waren ${P}, und ${Q} sind weg.`, `${P} − ${Q} = ${r}`, bild({ weg: Q }, { kurz: mitZahl ? '' : pot(L1, r) }))
  const da = bild({ weg: Q })
  if (v === 'potenz-kuerzen' && s === 3) { const x = n[0]; return [zaehler, paare, bleibt, schluss(`Übrig ist ${pot(L1, r)}. Setze jetzt ${x} ein und rechne ${kette(String(x), r)}.`, bild({ weg: Q, kurz: pot(L1, r) }), `${pot(x, r)} = ${x ** r}`)] }
  if (mitZahl) return [z('Die Zahlen', `Teile zuerst die Zahlen vor den Buchstaben: ${k} : ${l}.`, 'Ergebnis:', k / l, rechenTipp(':', k, l), `${k} : ${l} = ${k / l}`, bild({})), paare, bleibt, schluss(`Schreibe zuerst die ${k / l}, dann ${L1} mit der Hochzahl.`, da, `${k / l} und ${pot(L1, r)}, zusammen ${k / l}${pot(L1, r)}`)]
  if (v === 'potenz-ergaenzen' && s === 1) return [zaehler, nenner, paare, schluss(`Zähle, was im Zähler bleibt, und vergleiche mit ${person(a)}.`, da, `Es bleiben ${r} ${L1}, also ${pot(L1, r)}.`)]
  if (v === 'potenz-kuerzen') return [zaehler, nenner, paare, schluss(`Es waren ${P}, und ${Q} sind weg.`, da, `${P} − ${Q} = ${r}`)]
  return [zaehler, nenner, paare, schluss(`Es waren ${P} ${L1}, und ${Q} sind weg. Was bleibt, schreibst du mit einer Hochzahl.`, da, `${P} − ${Q} = ${r}, also ${pot(L1, r)}`)]
}

/* ═══════ Zwei Buchstaben ═══════ */

const zweiZusammen: Weg = (a) => { const t = /(?:heisst |Vereinfache: )([\dab+−]+)/.exec(a.frage)![1]; return [...zusammenKarten(t), ende(a, 'Schreibe zuerst die a, dann die b, dann die Zahl. Verschiedene Buchstaben bleiben getrennt.', L(abstand(t)), `${t} = ${fasseZusammen(t)}`)] }
const zweiKlammer: Weg = (a) => {
  const t = /(?:heisst |auf: |Vereinfache: )([\dab+−()]+)/.exec(a.frage)![1]
  const o = ohneKlammern(t), l = klammern(t)
  if (l.length > 1) return [klammerKarte(l[0], 'Die erste Klammer'), klammerKarte(l[1], 'Die zweite Klammer'), ...(istFertig(o) ? [] : gruppenKarten(o)), ende(a, 'Setze deine Ergebnisse zusammen: zuerst die a, dann die b.', L(t, `ohne Klammer: ${o}`), `${t} = ${fasseZusammen(o)}`)]
  const { k, innen } = l[0]
  return [...bausteine(innen).map((b, i) => malKarte(i ? 'Der zweite Teil' : 'Der erste Teil', `Die ${k} vor der Klammer gilt für ${b.text.replace('−', '')}. ${Math.abs(b.k) === 1 ? `${b.v} allein bedeutet 1${b.v}. ` : ''}Rechne ${k} ⋅ ${Math.abs(b.k)}.`, k, Math.abs(b.k), L([`${k} mal ${b.text.replace('−', '')}: ?${b.v}`, `${k} mal ${b.text.replace('−', '')}: ${k * Math.abs(b.k)}${b.v}`]))), ende(a, 'Setze beide Teile zusammen. Das Zeichen in der Klammer bleibt.', L(t), `${t} = ${o}`)]
}
const zweiEinsetzen: Weg = (a) => einsetzWeg(a, /viel ist (\S+)\?/.exec(a.frage)![1], einsatz(a.frage))
const situation: Weg = (a) => {
  const m = /(?:kaufst |kosten )(\d+) ([A-ZÄÖÜa-zäöü]+) und (\d+) ([A-ZÄÖÜa-zäöü]+)/.exec(a.frage)!
  const [p, A, q, C] = [Number(m[1]), m[2], Number(m[3]), m[4]]
  if (a.zahl && !a.zahl.term) { const [x, y] = [...a.frage.matchAll(/kostet (\d+) Franken/g)].map((t) => Number(t[1])); return [malKarte(A, `${p} ${A} zu je ${x} Franken. Wie viel kosten sie?`, p, x, undefined, 'Franken:'), malKarte(C, `${q} ${C} zu je ${y} Franken. Wie viel kosten sie?`, q, y, undefined, 'Franken:'), ende(a, `Zähle beide Preise zusammen: ${p * x} und ${q * y}.`, L([`${p * x} + ${q * y} = ?`, `${p * x} + ${q * y} = ${p * x + q * y}`]))] }
  const s = (k: number, v: string) => schreibeTerm([[k, v]])
  const preis = `${s(p, 'a')}+${s(q, 'b')}`
  const stueck = (k: number, n: string, v: string) => w(n, `${k === 1 ? `1 ${n} kostet` : `${k} ${n} kosten zusammen`} wie viel, wenn ${k === 1 ? 'der Preis' : 'jedes Stück'} ${v} Franken ${k === 1 ? 'ist' : 'kostet'}?`, [s(k, v), k === 1 ? `1+${v}` : `${v}+${k}`, k === 1 ? '1' : `${k}`], k === 1 ? 'Ein Stück kostet genau diesen Preis.' : `${k}-mal der gleiche Preis. Das Mal schreibt man vor dem Buchstaben nicht.`, `${s(k, v)}`, L(`1 Stück: ${v} Franken`))
  const k = [stueck(p, A, 'a'), stueck(q, C, 'b')]
  if (/Rückgeld/.test(a.frage)) { const g = Number(/mit (\d+) Franken/.exec(a.frage)![1]); return [...k, w('Das Rückgeld', `Du gibst ${g} Franken. Wie rechnest du das Rückgeld?`, [`${g} minus den Preis`, `den Preis minus ${g}`, `${g} plus den Preis`], 'Vom Geld, das du gibst, wird der Preis abgezogen.', `${g} minus den Preis`, L(`Preis: ${preis}`)), ende(a, `Beide Teile des Preises werden von ${g} abgezogen, darum steht zweimal ein Minus.`, L(`Preis: ${preis}`), `${g}−(${preis}) = ${g}−${s(p, 'a')}−${s(q, 'b')}`)] }
  if (/Rabatt/.test(a.frage)) { const g = Number(/bekommst (\d+) Franken Rabatt/.exec(a.frage)![1]); return [...k, w('Der Rabatt', `Du bekommst ${g} Franken Rabatt. Was passiert mit dem Preis?`, ['Er wird kleiner: minus', 'Er wird grösser: plus'], 'Rabatt heisst: Du zahlst weniger.', `minus ${g}`, L(`Preis: ${preis}`)), ende(a, `Schreibe den Preis und ziehe am Schluss ${g} ab.`, L(`Preis: ${preis}`), `Mit Rabatt: ${preis}−${g}`)] }
  return [...k, ende(a, 'Zähle beide Teile zusammen. a und b bleiben getrennt.', null, `Zusammen: ${preis}`)]
}

/* ═══════ Formeln umstellen ═══════ */

interface Umst { x: string; rechts: string; v: string; tut: string[]; gegen: string[]; form: string }
const GEGEN: Record<string, string> = { mal: 'geteilt durch', geteilt: 'mal', plus: 'minus', minus: 'plus' }
/** Was wird der Reihe nach mit dem gesuchten Buchstaben gemacht? */
function umstellung(formel: string, v: string): Umst {
  const [x, rechts] = formel.split(' = ')
  const ab = (l: string[], form: string): Umst => ({ x, rechts, v, tut: l, form, gegen: [...l].reverse().map((t) => { const [o, ...r] = t.split(' '); return `${GEGEN[o]} ${(o === 'geteilt' ? r.slice(1) : r).join(' ')}` }) })
  /* x:3+5: zuerst teilen, dann + oder − */
  const q = /^([a-z]):(\d+)([+−])(\d+)$/.exec(rechts)
  if (q) return ab([`geteilt durch ${q[2]}`, `${q[3] === '+' ? 'plus' : 'minus'} ${q[4]}`], `${q[2]}(${x}${q[3] === '+' ? '−' : '+'}${q[4]})`)
  const halb = rechts.endsWith(':2')
  const kern = halb ? rechts.slice(0, -2) : rechts
  if (/^[a-z]{2,3}$/.test(kern)) { const o = kern.replace(v, ''); return ab([`mal ${o}`, ...(halb ? ['geteilt durch 2'] : [])], `${halb ? `2${x}` : x}:${o}`) }
  const b = bausteine(rechts), mit = b.find((c) => c.text === v) ?? b.find((c) => c.v.includes(v))!, rest = b.filter((c) => c !== mit)
  const vor = mit.text === v ? '' : mit.v.length > 1 ? mit.v.replace(v, '') : mit.k === 1 ? '' : String(mit.k)
  const strich = rest.map((c) => (c.k < 0 ? `minus ${c.text.slice(1)}` : `plus ${c.text}`))
  const t = `${x}${rest.map((c) => (c.k < 0 ? `+${c.text.slice(1)}` : `−${c.text}`)).join('')}`
  return ab([...(vor ? [`mal ${vor}`] : []), ...strich], vor ? `(${t}):${vor}` : t)
}
function umKarten(u: Umst): ErkKarte[] {
  const f = `${u.x} = ${u.rechts}`
  const strichPaar = u.tut.length === 2 && u.tut.every((t) => /^(plus|minus)/.test(t))
  const malWort = 'Zwischen zwei Buchstaben ohne Zeichen oder zwischen Zahl und Buchstabe steht ein Mal.'
  if (u.tut.length === 1 || strichPaar) {
    const t = u.tut.join(' und '), g = u.gegen.join(' und ')
    const o = u.tut[0].startsWith('mal') ? `plus ${u.tut[0].slice(4)}` : u.tut[0].startsWith('plus') ? t.replace(/plus|minus/g, 'mal') : /plus/.test(t) ? t.replace(/plus|minus/g, 'mal') : t.replace('minus', 'plus')
    return [
      w('Was passiert mit dem Buchstaben?', `Was wird in ${f} mit ${u.v} gemacht?`, [t, o, g], /mal/.test(t) ? malWort : `Schau, was neben ${u.v} noch steht, und welches Zeichen davor steht.`, strichPaar ? t : `${u.v} ${t}`, L(f)),
      w('Das Gegenteil', `Wie machst du «${t}» rückgängig?`, [g, t, ...(/mal/.test(t) ? [`minus ${u.tut[0].slice(4)}`] : [])], /mal|geteilt/.test(t) ? 'Das Gegenteil von Mal ist Teilen.' : 'Das Gegenteil von Plus ist Minus, das von Minus ist Plus.', `${g[0].toUpperCase()}${g.slice(1)}`, L(f)),
    ]
  }
  const [t1, t2] = u.tut
  return [
    w('In welcher Reihenfolge?', `Was wird in ${f} mit ${u.v} gemacht?`, [`zuerst ${t1}, dann ${t2}`, `zuerst ${t2}, dann ${t1}`, `nur ${t1}`], t2.startsWith('geteilt') ? 'Rechne von links nach rechts.' : t1.startsWith('geteilt') ? 'Geteilt kommt vor Plus und Minus.' : `Mal kommt vor Plus und Minus. ${malWort}`, `zuerst ${t1}, dann ${t2}`, L(f)),
    w('Rückwärts, der erste Schritt', 'Rückwärts beginnst du mit dem letzten Schritt. Was machst du zuerst?', [u.gegen[0], u.gegen[1], t2], `Zuletzt kam «${t2}». Was ist das Gegenteil?`, `zuerst ${u.gegen[0]}`, L(f, `${u.v} → ${t1} → ${t2} → ${u.x}`)),
    w('Rückwärts, der zweite Schritt', `Was machst du danach?`, [u.gegen[1], u.gegen[0], t1], `Übrig ist noch «${t1}». Was ist das Gegenteil?`, `dann ${u.gegen[1]}`, L(f, `${u.x} → ${u.gegen[0]} → …`)),
  ]
}
const kopf = (a: Aufgabe) => /([A-Za-z]) = ([\da-z+−:]+)/.exec(a.frage)![0]
const zielVon = (a: Aufgabe) => /(?:man|nach|gross ist) (\d?[a-z])\b(?! und)(?=\?| berechnet| ist richtig| umgestellt| um[ .])/.exec(a.frage)![1]
const umstellen: Weg = (a) => { const u = umstellung(kopf(a), zielVon(a)); return [...umKarten(u), ende(a, u.tut.length === 1 || !/^mal/.test(u.tut[0]) ? `Nimm ${u.x} und rechne ${u.gegen.join(' und ')}.` : `Nimm ${u.x}. Rechne zuerst ${u.gegen[0]}, dann ${u.gegen[1]}.${u.gegen[0].startsWith('mal') ? ' Mal 2 schreibst du vorne hin.' : ' Was zuerst kommt, steht in einer Klammer.'}`, L(kopf(a)), `${u.v} = ${u.form}`)] }
const umstellenEinsetzen: Weg = (a) => {
  const e = Object.fromEntries([...a.frage.matchAll(/([A-Za-z]) = (\d+)/g)].map((m) => [m[1], Number(m[2])]))
  const u = umstellung(kopf(a), zielVon(a))
  const X = e[u.x], f = `${u.x} = ${u.rechts}`
  const zeilen = L(f, `${Object.entries(e).map(([k, x]) => `${k} = ${x}`).join(', ')}`)
  if (u.rechts === '2a+2b') { const [w1, n] = Object.entries(e).find(([k]) => k !== u.x)!; return [malKarte('Was du schon weisst', `${w1} = ${n}: Wie viel ist 2${w1}?`, 2, n, L(f)), z('Zuerst abziehen', `Zusammen sind es ${X}. Wie viel bleibt für 2${u.v}?`, `2${u.v}:`, X - 2 * n, `Rechne ${X} minus ${2 * n}.`, `${X} − ${2 * n} = ${X - 2 * n}`, L([`2${u.v} = ?`, `2${u.v} = ${X - 2 * n}`])), ende(a, `2${u.v} sind ${X - 2 * n}. Teile durch 2.`, L([`${X - 2 * n} : 2 = ?`, `${X - 2 * n} : 2 = ${(X - 2 * n) / 2}`]))] }
  if (u.tut.length === 1 && u.tut[0].length === 5) return [...umKarten(u), ende(a, rechenTipp(':', X, e[u.tut[0].slice(4)]), zeilen)]
  const [k] = [umKarten(u)[0]]
  if (u.rechts.endsWith(':2')) { const o = u.tut[0].slice(4); return [k, malKarte('Zuerst mal 2', `Mach «geteilt durch 2» rückgängig: Rechne 2 ⋅ ${X}.`, 2, X, zeilen), ende(a, `Jetzt noch geteilt durch ${o}, das ist ${e[o]}: ${rechenTipp(':', 2 * X, e[o])}`, L(`${u.v} mal ${e[o]} = ${2 * X}`))] }
  if (/^[a-z]{3}$/.test(u.rechts)) { const [p, q] = [...u.tut[0].slice(4)]; return [k, malKarte('Die bekannten zwei', `Rechne zuerst ${p} mal ${q}: ${e[p]} ⋅ ${e[q]}.`, e[p], e[q], zeilen), ende(a, `${u.v} mal ${e[p] * e[q]} ergibt ${X}. ${rechenTipp(':', X, e[p] * e[q])}`, L(`${u.v} mal ${e[p] * e[q]} = ${X}`))] }
  const c = u.tut[1].split(' ')[1], m = u.tut[0].slice(4)
  return [k, z('Zuerst abziehen', `Mach «${u.tut[1]}» rückgängig: Rechne ${X} minus ${e[c]}.`, 'Ergebnis:', X - e[c], rechenTipp('−', X, e[c]), `${X} − ${e[c]} = ${X - e[c]}`, zeilen), ende(a, `Jetzt noch geteilt durch ${m}, das ist ${e[m]}: ${rechenTipp(':', X - e[c], e[m])}`, L(`${u.v} mal ${e[m]} = ${X - e[c]}`))]
}
const umstellenPruefen: Weg = (a) => {
  const u = umstellung(kopf(a), zielVon(a))
  const karten = umKarten(u)
  if (a.zahl) { const e = Object.fromEntries([...a.frage.matchAll(/([A-Za-z]) = (\d+)/g)].map((m) => [m[1], Number(m[2])])); const f = Object.entries(e).reduce((t, [k, x]) => t.replace(k, ` ${x} `), u.form).replace(/([+−:])/g, ' $1 ').replace(/\s+/g, ' ').trim(); return [...karten, ende(a, `Richtig ist also ${u.v} = ${u.form}. Setze die Zahlen ein.`, L([`${f} = ?`, `${f} = ${a.zahl.wert}`]))] }
  return [...karten, ende(a, /bekommt/.test(a.frage) ? `Schreibe deine Umstellung auf: ${u.x} ${u.gegen.join(' und ')}. Vergleiche.` : `Nimm ${u.x}. Rechne zuerst ${u.gegen[0]}, dann ${u.gegen[1] ?? ''}. Suche die Antwort, die das genau so macht.`, L(kopf(a)), `Richtig ist ${u.v} = ${u.form}.`)]
}

/** «mal 3», «geteilt durch 3», «plus 5» und «minus 5» stehen in den Karten als Zeichen */
const alsZeichen = <T>(x: T): T => (typeof x === 'string' ? x.replace(/\bgeteilt durch (?=\d|[a-z]\b)/gi, ': ').replace(/\b(mal|plus|minus) (?=\d|[a-z]{1,2}\b)/gi, (_, o: string) => `${{ mal: '⋅', plus: '+', minus: '−' }[o.toLowerCase()]} `) : Array.isArray(x) ? x.map(alsZeichen) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, alsZeichen(y)])) : x) as T
const mitZeichen = (weg: Weg): Weg => (a) => alsZeichen(weg(a))
const umstellenRueckwaerts: Weg = (a) => {
  const f = kopf(a)
  if (a.zahl && !a.zahl.term) { const [, s, j, v] = /= (\d+)\+(\d+)([a-z])/.exec(f)!, P = Number(/(?:kostet|zahlt) (\d+) Franken/.exec(a.frage)![1]), rest = P - Number(s); return [w('Was kommt zuerst weg?', `In P = ${s}+${j}${v} steht ein fester Preis und ein Preis für jedes ${v}. Welche Zahl nimmst du zuerst weg?`, [s, j, String(Number(s) + Number(j))], `Die Zahl direkt vor ${v} zahlt man immer wieder. Welche zahlt man nur einmal?`, `Fest sind ${s} Franken`, L(f)), z('Ohne den festen Preis', `Rechne ${P} minus ${s}.`, 'Ergebnis:', rest, rechenTipp('−', P, Number(s)), `${P} − ${s} = ${rest}`, L(f, `${P} − ${s} = ?`)), ende(a, `${j}${v} sind ${rest} Franken. ${rechenTipp(':', rest, Number(j))}`, L(`${j}${v} = ${rest}`))] }
  if (/zuerst auf beiden/.test(a.frage)) { const u = umstellung(f, zielVon(a)); return [umKarten(u)[0], ende(a, `Zuletzt wird «${u.tut[1]}» gerechnet. Was ist das Gegenteil?`, L(f))] }
  return umstellen(a)
}

/* ═══════ Terme mit Brüchen ═══════ */

type Fr = { k: number; v: string; n: number; t: string }
const bruchTerme = (t: string): Fr[] => [...t.matchAll(/(\d*)([a-z])\/(\d+)/g)].map((m) => ({ k: Number(m[1] || 1), v: m[2], n: Number(m[3]), t: m[0] }))
const bt = (k: number, v: string, n: number) => `${k === 1 ? '' : k}${v}/${n}`
const nenner = (f: Fr[]): ErkKarte[] => (f[0].n === f[1].n ? [] : [kgvKarte(f.map((x) => x.n))])
const gleichKarte = (f: Fr, N: number, titel: string): ErkKarte => { const m = N / f.n; return z(titel, `Schreibe ${f.t} mit dem Nenner ${N}. Wie viele ${f.v} stehen oben?`, `Anzahl ${f.v}:`, f.k * m, `Unten: ${f.n} mal ${m} gibt ${N}. Rechne oben dasselbe.${f.k === 1 ? ` ${f.v} allein bedeutet 1${f.v}.` : ''}`, `${f.t} = ${bt(f.k * m, f.v, N)}`, L([`${f.t} = ?${f.v}/${N}`, `${f.t} = ${bt(f.k * m, f.v, N)}`])) }
/** Nur die Brüche, die noch einen anderen Nenner haben */
const erweitern = (f: Fr[], N: number, was: string) => f.map((b, i) => (b.n === N ? null : gleichKarte(b, N, `Der ${i ? 'zweite' : 'erste'} ${was}`))).filter((k): k is ErkKarte => k !== null)
/** Zwei Bruchterme zusammen: gemeinsamer Nenner, beide erweitern, Zähler rechnen, kürzen */
function bruchWeg(a: Aufgabe, f: Fr[], minus: boolean): ErkKarte[] {
  const N = kgv(f[0].n, f[1].n), v = f[0].v
  const [x, y] = f.map((b) => (b.k * N) / b.n)
  const s = minus ? x - y : x + y, g = ggt(s, N), o = minus ? '−' : '+'
  const l = `${bt(x, v, N)} ${o} ${bt(y, v, N)}`
  const kurz = g === 1 ? bt(s, v, N) : N / g === 1 ? `${s / g === 1 ? '' : s / g}${v}` : bt(s / g, v, N / g)
  return [...nenner(f), ...erweitern(f, N, 'Bruch'),
    ...(g > 1 ? [z('Die Zähler', `Rechne ${mitZahl(x, v)} ${o} ${mitZahl(y, v)}. Der Nenner bleibt ${N}.`, `Anzahl ${v}:`, s, rechenTipp(o, x, y), `${l} = ${bt(s, v, N)}`, L([`${l} = ?${v}/${N}`, `${l} = ${bt(s, v, N)}`]))] : []),
    ende(a, g > 1 ? `Kürze ${bt(s, v, N)}: Oben und unten durch dieselbe Zahl teilen, so weit es geht.` : `Rechne nur oben: ${mitZahl(x, v)} ${o} ${mitZahl(y, v)}. Der Nenner bleibt ${N}.`, L(l), g > 1 ? `${bt(s, v, N)}, gekürzt mit ${g}: ${kurz}` : `${l} = ${kurz}`)]
}
const gleichnamig: Weg = (a) => {
  if (/sagt/.test(a.frage)) return bruchSagt(a)
  const f = bruchTerme(a.frage)
  if (/Welchen Nenner/.test(a.frage)) { const [p, q] = f.map((x) => x.n), N = kgv(p, q); return [w('Warum gleicher Nenner?', 'Wann darf man Brüche zusammenzählen?', ['wenn die Nenner gleich sind', 'wenn die Zähler gleich sind', 'immer'], 'Der Nenner sagt, wie gross die Teile sind. Nur gleich grosse Teile kann man zusammenzählen.', 'Nur gleich grosse Teile kann man zusammenzählen.', L(`${f[0].t} + ${f[1].t}`)), ...nenner(f), ende(a, `Die Zahl muss in der ${p}er-Reihe und in der ${q}er-Reihe stehen, und sie soll möglichst klein sein.`, null, `${p} und ${q} gehen beide in ${N} auf.`)] }
  return bruchWeg(a, f, a.frage.includes('−'))
}
const kuerzen: Weg = (a) => {
  const m = /\((\d*)([a-z])([+−])(\d+)\)\/(\d+)/.exec(a.frage)
  if (m) {
    const [k, v, c, n] = [Number(m[1] || 1), m[2], Number(m[4]), Number(m[5])], g = ggt(ggt(k, c), n)
    return [z('Womit kürzen?', `Welches ist die grösste Zahl, die ${und([k, c, n].filter((x, i, l) => l.indexOf(x) === i).map(String))} teilt?`, 'Zahl:', g, 'Alle Zahlen in Zähler und Nenner müssen ohne Rest aufgehen.', `Alle lassen sich durch ${g} teilen.`, L(m[0])), teilenKarte('Zähler, der erste Teil', k, g), teilenKarte('Zähler, der zweite Teil', c, g), teilenKarte('Der Nenner', n, g), ende(a, `Oben kommen beide Teile in die Klammer, unten der neue Nenner. ${v} bleibt stehen.`, L(m[0]), `${m[0]} = ${richtigText(a)}`)]
  }
  const [f] = bruchTerme(a.frage), g = ggt(f.k, f.n)
  return [z('Womit kürzen?', `Welches ist die grösste Zahl, die ${f.k} und ${f.n} teilt?`, 'Zahl:', g, 'Die Zahl muss bei Zähler und Nenner ohne Rest aufgehen.', `${f.k} : ${g} = ${f.k / g} und ${f.n} : ${g} = ${f.n / g}`, L(f.t)), teilenKarte('Der Zähler', f.k, g), teilenKarte('Der Nenner', f.n, g), ende(a, `Oben und unten sind geteilt. Der Buchstabe ${f.v} bleibt oben stehen.${f.k / g === 1 ? ` Statt 1${f.v} schreibt man ${f.v}.` : ''}`, L(f.t), `${f.t} = ${f.n / g === 1 ? `${f.k / g === 1 ? '' : f.k / g}${f.v}` : bt(f.k / g, f.v, f.n / g)}`)]
}
/** «Mia sagt: n/2 + n/3 = 2n/5. Stimmt das?» */
const bruchSagt: Weg = (a) => {
  const f = bruchTerme(a.frage)
  const N = kgv(f[0].n, f[1].n), [x, y] = f.slice(0, 2).map((b) => (b.k * N) / b.n)
  const zwei = f.slice(0, 2), v = f[0].v
  const claim = / = (\S+?)\. Stimmt/.exec(a.frage)![1]
  return [...nenner(zwei), ...(f[0].n === f[1].n ? [w('Der Nenner', `Beide Brüche haben den Nenner ${N}. Musst du erweitern?`, ['Nein, die Nenner sind schon gleich.', 'Ja, auf einen grösseren Nenner.'], 'Gleiche Nenner heissen gleich grosse Teile.', 'Die Nenner sind schon gleich.', L(`${f[0].t} + ${f[1].t}`))] : erweitern(zwei, N, 'Bruch')), z('Die Zähler', `Rechne ${mitZahl(x, v)} + ${mitZahl(y, v)}. Der Nenner bleibt ${N}.`, `Anzahl ${v}:`, x + y, rechenTipp('+', x, y), `${bt(x, v, N)} + ${bt(y, v, N)} = ${bt(x + y, v, N)}`, L([`${bt(x, v, N)} + ${bt(y, v, N)} = ?${v}/${N}`, `${bt(x, v, N)} + ${bt(y, v, N)} = ${bt(x + y, v, N)}`])), ende(a, `Vergleiche dein Ergebnis mit ${claim}.${(x + y) % N === 0 ? ' Kannst du noch kürzen?' : ''}`, L(`${person(a)}: ${claim}`), `Richtig ist ${bt(x + y, v, N)}${ggt(x + y, N) > 1 ? `, gekürzt ${N / ggt(x + y, N) === 1 ? `${(x + y) / N === 1 ? '' : (x + y) / N}${v}` : bt((x + y) / ggt(x + y, N), v, N / ggt(x + y, N))}` : ''}.`)]
}
const bruchEinsetzen: Weg = (a) => {
  const f = bruchTerme(a.frage)
  const g = /\((\d+)([a-z])([+−])(\d+)\)\/(\d+)/.exec(a.frage)
  if (g) {
    const [k, b, d] = [Number(g[1]), Number(g[4]), Number(g[5])], v = g[2], n = einsatz(a.frage)[v], m = k * n, minus = g[3] === '−', summe = minus ? m - b : m + b, q = `${m} ${g[3]} ${b}`
    return [w('Den Term lesen', `Was teilst du durch ${d}?`, ['den ganzen Zähler', `nur ${k}${v}`, `nur die ${b}`], 'Schau, wie weit der Bruchstrich geht.', `Der ganze Zähler ${k}${v}${g[3]}${b} wird durch ${d} geteilt.`, L(`${g[0]} mit ${v} = ${n}`)),
      malKarte('Den Zähler rechnen', `Setze ${v} = ${n} ein. Rechne zuerst ${k} ⋅ ${n}.`, k, n),
      z('Den Zähler fertig rechnen', `Rechne ${q}. Dann ist der ganze Zähler ausgerechnet.`, 'Zähler:', summe, rechenTipp(minus ? '−' : '+', m, b), `${q} = ${summe}`, L([`${q} = ?`, `${q} = ${summe}`])),
      ende(a, `Teile den Zähler durch ${d}. ${rechenTipp(':', summe, d)}`, L([`${summe} : ${d} = ?`, `${summe} : ${d} = ${summe / d}`]))]
  }
  const e = einsatz(a.frage), v = Object.keys(e)[0], n = e[v]
  if (f.length > 1) return [teilenKarte('Der erste Bruch', n, f[0].n, null, `${f[0].t} heisst ${v} geteilt durch ${f[0].n}. `), teilenKarte('Der zweite Bruch', n, f[1].n, null, `${f[1].t} heisst ${v} geteilt durch ${f[1].n}. `), ende(a, `Zähle beide Ergebnisse zusammen: ${n / f[0].n} und ${n / f[1].n}.`, L([`${n / f[0].n} + ${n / f[1].n} = ?`, `${n / f[0].n} + ${n / f[1].n} = ${n / f[0].n + n / f[1].n}`]))]
  return [w('Den Term lesen', `Was bedeutet ${f[0].t}?`, [`${f[0].k} mal ${v}, dann geteilt durch ${f[0].n}`, `${f[0].k} plus ${v}, dann geteilt durch ${f[0].n}`, `${v} mal ${f[0].n}, dann geteilt durch ${f[0].k}`], `Zwischen ${f[0].k} und ${v} steht ein Mal. Der Bruchstrich heisst geteilt.`, `${f[0].k} mal ${v}, dann geteilt durch ${f[0].n}`, L(`${f[0].t} mit ${v} = ${n}`)), malKarte('Oben rechnen', `Setze ${v} = ${n} ein und rechne ${f[0].k} ⋅ ${n}.`, f[0].k, n), ende(a, `Jetzt noch geteilt durch ${f[0].n}: ${rechenTipp(':', f[0].k * n, f[0].n)}`, L([`${f[0].k * n} : ${f[0].n} = ?`, `${f[0].k * n} : ${f[0].n} = ${(f[0].k * n) / f[0].n}`]))]
}
const bruchAlltag: Weg = (a) => {
  const f = bruchTerme(a.frage), v = f[0].v
  if (/Welcher Term/.test(a.frage)) return [w('Was bedeutet der Bruch?', `Das Ganze ist ${v}. Was bedeutet ${f[0].t}?`, [`das Ganze in ${f[0].n} gleiche Teile geteilt, davon 1 Teil`, `das Ganze minus ${f[0].n}`, `${f[0].n}-mal das Ganze`], 'Der Bruchstrich heisst geteilt.', `${v} geteilt durch ${f[0].n}`), w('Zusammen', 'Gefragt ist, wie viel es zusammen ist. Welches Zeichen brauchst du?', ['plus', 'minus', 'mal'], 'Zusammen heisst: beide Teile zählen.', 'Zusammen: plus', L(`${f[0].t}  und  ${f[1].t}`)), ende(a, 'Schreibe beide Teile auf, mit deinem Zeichen dazwischen. Nenner darf man nicht einfach zusammenzählen.', null, `Zusammen: ${f[0].t} + ${f[1].t}`)]
  if (!/übrig/.test(a.frage)) return bruchWeg(a, f.slice(0, 2), false)
  const N = kgv(f[0].n, f[1].n), [x, y] = f.map((b) => N / b.n), r = N - x - y, g = ggt(r, N)
  return [...nenner(f.slice(0, 2)), ...erweitern(f.slice(0, 2), N, 'Teil'),
    z('Was bleibt?', `Das Ganze ist ${bt(N, v, N)}. Weg kommen ${bt(x, v, N)} und ${bt(y, v, N)}. Wie viele ${v} bleiben oben?`, `Anzahl ${v}:`, r, `Rechne ${N} minus ${x} minus ${y}.`, `${N} − ${x} − ${y} = ${r}`, L([`${bt(N, v, N)} − ${bt(x, v, N)} − ${bt(y, v, N)} = ?${v}/${N}`, `${bt(N, v, N)} − ${bt(x, v, N)} − ${bt(y, v, N)} = ${bt(r, v, N)}`])),
    ende(a, g > 1 ? `Kürze ${bt(r, v, N)}, so weit es geht.` : `Schreibe dein Ergebnis als Bruch mit dem Nenner ${N}.${r === 1 ? ` Statt 1${v} schreibt man ${v}.` : ''}`, null, g > 1 ? `${bt(r, v, N)}, gekürzt mit ${g}: ${bt(r / g, v, N / g)}` : `Übrig: ${bt(r, v, N)}`)]
}

/* ═══════ Buchstabe im Nenner ═══════ */
/** Einsetzen: Franken verteilen. Kürzen: gleiche Karten streichen. Verbotene Zahl: Wann wird der Nenner 0? */
const nennerEinsetzen: Weg = (a) => {
  const n = idZahlen(a), s = a.schwierigkeit, v = teileDerId(a)[2], T = /(\d+\/(?:[a-z]|\([^)]*\)))/.exec(a.frage)![1]
  const geld = (Z: number, vorher: number, nachher: number, text = T): HeftBild => ({ nenner: { art: 'franken', geld: Z, kinder: vorher, text }, nennerDann: { art: 'franken', geld: Z, kinder: nachher, text } })
  if (s === 3) {
    const [Z, x, c] = n.slice(-3), N = x + c, r = Z / N, p = [2, 3, 5, 4, 6].find((q) => Z % q === 0 && q !== N && q !== r) ?? 1
    return [
      z('Was ist gesucht?', `${Z} Franken werden verteilt, und jedes Kind bekommt ${r} Franken. Probiere es zuerst mit ${p} ${p === 1 ? 'Kind' : 'Kindern'}. Wie viele Franken bekommt jedes?`, 'Franken:', Z / p, rechenTipp(':', Z, p), `${Z} : ${p} = ${Z / p}`, geld(Z, 0, p, `${Z} Franken`)),
      w('Zu viel oder zu wenig?', `Bei ${p} ${p === 1 ? 'Kind' : 'Kindern'} bekommt jedes ${Z / p} Franken. Es sollen ${r} sein. Braucht es mehr oder weniger Kinder?`, Z / p > r ? ['mehr Kinder', 'weniger Kinder'] : ['weniger Kinder', 'mehr Kinder'], 'Je mehr Kinder teilen, desto weniger bekommt jedes.', Z / p > r ? 'Es braucht mehr Kinder.' : 'Es braucht weniger Kinder.', L(`${Z} : ${p} = ${Z / p}`)),
      ...(c ? [z('Der ganze Nenner', `Wie viele Kinder müssen es sein, damit jedes ${r} Franken bekommt?`, 'Kinder:', N, `Zähle in Schritten von ${r}, bis du bei ${Z} bist.`, `${Z} : ${N} = ${r}`, geld(Z, 0, N, `${Z} Franken`)), ende(a, `Der ganze Nenner ist ${N}. Er heisst ${v}+${c}. Wie gross ist also ${v} allein?`, L(`${v} + ${c} = ${N}`), `${N} − ${c} = ${x}, also ${v} = ${x}`)]
        : [ende(a, `Zähle in Schritten von ${r}, bis du bei ${Z} bist. Wie viele Schritte sind es?`, geld(Z, p, x), `${Z} : ${x} = ${r}, also ${v} = ${x}`)]),
    ]
  }
  const [Z, x, c] = s === 1 ? [...n.slice(-2), 0] : n.slice(-3), minus = v !== undefined && teileDerId(a)[3] === 'm', N = minus ? x - c : x + c, op = minus ? '−' : '+'
  return [
    w('Den Term lesen', `Was bedeutet ${T}?`, s === 1 ? [`${Z} geteilt durch ${v}`, `${v} geteilt durch ${Z}`, `${Z} minus ${v}`] : [`${Z} geteilt durch den ganzen Nenner`, `${Z} geteilt durch ${v}, dann ${op} ${c}`, `der Nenner geteilt durch ${Z}`], 'Der Bruchstrich heisst geteilt. Schau, was alles darunter steht.', s === 1 ? `${Z} geteilt durch ${v}` : `Der ganze Nenner ${v}${op}${c} gehört zusammen.`, L(`${T} mit ${v} = ${x}`)),
    ...(s === 1 ? [] : [z('Der Nenner', `Rechne zuerst den Nenner aus: ${x} ${op} ${c}.`, 'Nenner:', N, rechenTipp(op, x, c), `${x} ${op} ${c} = ${N}`, L([`${x} ${op} ${c} = ?`, `${x} ${op} ${c} = ${N}`]))]),
    z('Franken verteilen', `Stell dir vor, du verteilst ${Z} Franken. ${s === 1 ? `Der Nenner ${v} ist ${x}.` : `Der Nenner ist ${N}.`} Auf wie viele Kinder verteilst du?`, 'Kinder:', N, 'Der Nenner sagt, wie viele Kinder teilen.', `Es sind ${N} Kinder.`, geld(Z, 0, N)),
    ende(a, 'Zähle, wie viele Franken bei einem Kind liegen.', geld(Z, N, N), `${Z} : ${N} = ${Z / N}`),
  ]
}
const nennerKuerzen: Weg = (a) => {
  const [k, d] = idZahlen(a).slice(-2), b = teileDerId(a)[2], schwer = a.schwierigkeit === 3, t: NTerm = { z: k, d, p: schwer ? 1 : 0, q: schwer ? 2 : 1, b }, g = teilerVon(t), fertig = { ...gestrichen(t), kurz: undefined }, offen = streichBild(t, g), nur = { ...offen, wegZ: fertig.wegZ.slice(0, 1), wegN: fertig.wegN.slice(0, 1) }
  return [
    z('Womit zerlegen?', `Welches ist die grösste Zahl, die ${k} und ${d} teilt?`, 'Zahl:', g, 'Sie muss bei beiden Zahlen ohne Rest aufgehen. Prüfe, ob noch eine grössere geht.', `${k} = ${g} ⋅ ${k / g} und ${d} = ${g} ⋅ ${d / g}`, { nenner: streichBild(t, 1), nennerDann: offen }),
    w('Gleiche Karten', `Zähler und Nenner liegen jetzt als Karten da. Welche Zahl darfst du in beiden streichen?`, [...new Set([g, k / g, d / g, ...(d / g === 1 ? [k + d] : [])].map(String))].filter((x) => x !== '1'), 'Nur eine Karte, die im Zähler und im Nenner liegt, fällt weg.', `Die ${g} steht in beiden und fällt weg.`, { nenner: offen, nennerDann: nur }),
    schwer ? w('Der Buchstabe', `Im Zähler liegt ein ${b}, im Nenner liegen zwei. Was passiert?`, ['Ein Paar fällt weg, eines bleibt im Nenner.', 'Alle fallen weg.', 'Ein Paar fällt weg, eines bleibt im Zähler.'], `Jedes ${b} im Zähler nimmt genau ein ${b} im Nenner weg.`, `Ein ${b} bleibt im Nenner.`, { nenner: nur, nennerDann: fertig })
      : w('Der Buchstabe', `Das ${b} liegt nur im Nenner. Was passiert damit?`, ['Es bleibt im Nenner.', 'Es wandert in den Zähler.', 'Es fällt weg.'], `Im Zähler liegt kein ${b}. Gibt es also ein Paar?`, `Das ${b} bleibt im Nenner.`, { nenner: fertig, nennerDann: fertig }),
    ende(a, 'Schreibe auf, was nicht gestrichen ist. Jede Karte bleibt auf ihrer Seite des Bruchstrichs.', { nenner: fertig, nennerDann: { ...gestrichen(t) } }, nWeg(t)),
  ]
}
const nennerVerboten: Weg = (a) => {
  const [k, c, m] = idZahlen(a).slice(-3), b = teileDerId(a)[2], t: VerbotTerm = { z: k, a: c, m, b }, T = vText(t), x = m / c, schritt = [2, 3].find((s) => c * s !== x + s && c * s !== m) ?? 1, probe = x + schritt, strahl = x <= 10 && probe <= 12, bis = Math.max(10, probe)
  const bild = (an: number | null, dann: number): HeftBild => (strahl ? { nenner: { ...strahlBild(t, an), bis }, nennerDann: { ...strahlBild(t, dann), bis } } : L(T))
  return [
    w('Durch welche Zahl nie?', `${T} heisst ${k} geteilt durch den Nenner. Wann geht das nicht?`, ['wenn der Nenner 0 ist', 'wenn der Zähler 0 ist', 'wenn beide gleich gross sind'], 'Franken kann man nicht verteilen, wenn kein Kind da ist.', 'Durch 0 kann man nicht teilen.', L(T)),
    z('Eine Zahl probieren', `Setze ${probe} für ${b} ein. Wie gross ist der Nenner?`, 'Nenner:', c * probe - m, c > 1 ? `Rechne zuerst ${c} ⋅ ${probe}. Zieh dann ${m} ab.` : `Ziehe ${m} von ${probe} ab.`, `${nennerRechnung(t, probe)}. ${probe} darf man also einsetzen.`, bild(null, probe)),
    ...(c > 1 ? [z(`Wie gross muss ${c}${b} sein?`, `Der Nenner ist ${c}${b}−${m}. Er soll 0 werden. Wie gross muss dann ${c}${b} sein?`, `${c}${b} =`, m, 'Der Nenner ist 0, wenn beide Teile gleich gross sind.', `${m} − ${m} = 0`, L([`${c}${b}: ?`, `${c}${b} = ${m}`]))] : []),
    ende(a, c > 1 ? `${c}${b} muss ${m} sein. Wie gross ist dann ein einziges ${b}?` : 'Der Nenner soll 0 werden. Was musst du dafür einsetzen?', bild(null, x), `${nennerRechnung(t, x)}, also ist ${x} verboten`),
  ]
}

export const TERM5_WEGE: Record<string, Weg> = ohneDoppelte({
  'faktor-gemeinsam': faktorGemeinsam, 'faktor-klammer': faktorKlammer, 'faktor-luecke': faktorLuecke, 'faktor-pruefen': faktorPruefen,
  'binom-flaeche': binomFlaeche, 'binom-ausmult': binomAusmult, 'binom-pruefen': binomPruefen, 'binom-rechnen': binomRechnen,
  'klammern-felder': vierFelder, 'klammern-ausmult': klammernAusmult, 'klammern-pruefen': klammernPruefen,
  'flaeche-zusammen': flaecheZusammen, 'flaeche-loch': flaecheLoch, 'flaeche-formen': flaecheFormen, 'flaeche-pruefen': flaechePruefen,
  'folgen-fibonacci': fibonacci, 'folgen-treppe': treppe, 'folgen-unterscheiden': unterscheiden, 'folgen-pruefen': folgenPruefen,
  'beweis-uebersetzen': uebersetzen, 'beweis-ergebnis': beweisErgebnis, 'beweis-teilbar': beweisTeilbar, 'beweis-pruefen': beweisPruefen,
  'wuerfel-folge': wuerfel, 'hochzahl-einsetzen': hochEinsetzen, 'hochzahl-term': hochTerm, 'hochzahl-vergleich': hochVergleich,
  'potenz-ausschreiben': ausschreiben, 'potenz-mal': potenzMal, 'potenz-potenz': potenzPotenz, 'potenz-pruefen': potenzPruefen,
  'potenz-kuerzen': potenzTeilen, 'potenz-teilen': potenzTeilen, 'potenz-ergaenzen': potenzTeilen,
  'mehr-buchstaben-zusammen': zweiZusammen, 'mehr-buchstaben-klammer': zweiKlammer, 'mehr-buchstaben-einsetzen': zweiEinsetzen, 'mehr-buchstaben-situation': situation,
  'umstellen-produkt': mitZeichen(umstellen), 'umstellen-plusminus': mitZeichen(umstellen), 'umstellen-einsetzen': mitZeichen(umstellenEinsetzen), 'umstellen-pruefen': mitZeichen(umstellenPruefen), 'umstellen-alltag': mitZeichen(umstellen), 'umstellen-rueckwaerts': mitZeichen(umstellenRueckwaerts),
  ...RAUM7_WEGE, ...BEGRUENDEN7_WEGE,
  'bruch-term-gleichnamig': gleichnamig, 'bruch-term-kuerzen': kuerzen, 'bruch-term-einsetzen': bruchEinsetzen, 'bruch-term-alltag': bruchAlltag,
  'bruch-nenner-einsetzen': nennerEinsetzen, 'bruch-nenner-kuerzen': nennerKuerzen, 'bruch-nenner-verboten': nennerVerboten,
})
