/* 3. Sek, Lektion 4 «Flächen und Körper». Schritt 3: Prisma und Zylinder.
   Ein Körper besteht aus gleichen Schichten. Jede Schicht ist so gross wie die Grundfläche: Rauminhalt = Grundfläche ⋅ Höhe. */
import type { KontrollAufgabe } from './lernenL1'
import { alsFehler } from './lernenSek3L3'
import { fallen, NAMEN, type Niveau, type Zufall } from './lernenSek2Basis'
import { mische } from './lernenSek3L2'
import { planZeilen, satzL4, term, termTeil, type PlanBild, type PlanFarbe, type PlanForm, type PlanL4, type PlanText, type RaumAufgabe, type RaumStation } from './lernenSek3L4'
import { hash, zufall } from './plaettchen'

export const ZIEL_RAUM_L4 = 'tv-7-5-raum'
export const MERKSATZ_RAUM_L4 = 'Rauminhalt = Grundfläche ⋅ Höhe. Das gilt für jedes Prisma und für den Zylinder: V = πr²h.'
/** G: Grundfläche vom Prisma, k: So viele Male ist der Zylinder höher als sein Radius */
export interface TurmDaten { G: number; k: number }

/* ---------- Bilder: Körper, die auf ihrer Grundfläche stehen ---------- */
type Koerper = 'dreieck' | 'quader' | 'zylinder'
interface KoerperMehr { /** Höhe im Bild */ hoch?: number; /** So viele Schichten sind eingezeichnet */ schichten?: number; r?: string; h?: string; /** Name auf der Deckfläche */ G?: string; /** Name auf dem Körper */ V?: string; seite?: string; titel?: string; f?: 'a' | 'b'; x?: number; /** Breite vom Zylinder, halb */ R?: number }
/** Formen und Texte eines Körpers mit der Mitte x, der Boden liegt immer auf derselben Höhe */
function koerperTeile(art: Koerper, m: KoerperMehr): { formen: PlanForm[]; texte: PlanText[] } {
  const H = m.hoch ?? 110, n = m.schichten ?? 1, x = m.x ?? 130, f = m.f ?? 'a', B = 196, R = m.R ?? 72, ry = R * 0.3, formen: PlanForm[] = [], texte: PlanText[] = [], hell = `${f}-hell` as PlanFarbe, dunkel = `${f}-dunkel` as PlanFarbe
  if (art === 'zylinder') {
    const y = B - ry - H
    formen.push({ d: `M${x - R} ${y}v${H}a${R} ${ry} 0 0 0 ${2 * R} 0v${-H}Z`, f }, { d: `M${x - R} ${y}a${R} ${ry} 0 1 1 ${2 * R} 0a${R} ${ry} 0 1 1 ${-2 * R} 0Z`, f: hell })
    for (let i = 1; i < n; i++) formen.push({ d: `M${x - R} ${y + (H * i) / n}a${R} ${ry} 0 0 0 ${2 * R} 0`, f: 'linie' })
    if (m.r) { formen.push({ d: `M${x} ${y}h${R}`, f: 'masslinie' }); texte.push({ x: x + R / 2, y: y - ry - 13, t: m.r, mass: true }) }
    if (m.G) texte.push({ x: m.r ? x - R / 3 : x, y, t: m.G })
    if (m.h) texte.push({ x: x + R + 22, y: y + H / 2, t: m.h, mass: true })
    if (m.V) texte.push({ x, y: y + ry + (H - ry) / 2 + ry / 2, t: m.V })
  } else {
    const bv = art === 'quader' ? 96 : 150, dx = art === 'quader' ? 44 : 0, dy = 40, l = x - (bv + dx) / 2, y = B - H
    formen.push({ d: `M${l} ${y}h${bv}v${H}h${-bv}Z`, f }, { d: art === 'quader' ? `M${l} ${y}l${dx} ${-dy}h${bv}l${-dx} ${dy}Z` : `M${l} ${y}l${bv * 0.62} ${-dy - 12}L${l + bv} ${y}Z`, f: hell })
    if (art === 'quader') formen.push({ d: `M${l + bv} ${y}l${dx} ${-dy}v${H}l${-dx} ${dy}Z`, f: dunkel })
    for (let i = 1; i < n; i++) formen.push({ d: `M${l} ${y + (H * i) / n}h${bv}${art === 'quader' ? `l${dx} ${-dy}` : ''}`, f: 'linie' })
    if (m.G) texte.push({ x: l + (bv + dx) / 2 + (art === 'dreieck' ? 14 : 0), y: y - (art === 'dreieck' ? 17 : dy / 2), t: m.G })
    if (m.h) texte.push({ x: l - 20, y: y + H / 2, t: m.h, mass: true })
    if (m.V) texte.push({ x: l + bv / 2, y: y + H / 2, t: m.V })
    if (m.seite) texte.push({ x: l + bv / 2, y: B + 15, t: m.seite, mass: true }, { x: l + bv + dx / 2 + 16, y: B - dy / 2 + 8, t: m.seite, mass: true })
  }
  return { formen, texte }
}
export const koerperBild = (art: Koerper, m: KoerperMehr = {}): PlanBild => ({ art: 'plan', w: 260, h: 220, ...koerperTeile(art, m), ...(m.titel ? { titel: m.titel } : {}) })
const zweiKoerper = (a: KoerperMehr, b: KoerperMehr): PlanBild => { const p = koerperTeile('zylinder', { ...a, x: 100 }), q = koerperTeile('zylinder', { ...b, x: 300, f: 'b' }); return { art: 'plan', w: 400, h: 220, formen: [...p.formen, ...q.formen], texte: [...p.texte, ...q.texte] } }

/* ---------- Aufgaben ---------- */
const HILFE = ['Welche Form hat die Grundfläche?', 'Rechne zuerst die Grundfläche. Rechne sie dann ⋅ die Höhe.']
const ZYL_TIPP = 'Die Grundfläche ist ein Kreis. Rechne sie ⋅ die Höhe.'
const falschZyl: [string, string][] = [['2πrh', '2πr ist der Umfang vom Kreis. Du brauchst seine Fläche.'], ['πrh', 'Bei der Fläche vom Kreis kommt der Radius zweimal vor.'], ['πr²', 'Das ist erst die Grundfläche. Die Höhe fehlt noch.'], ['r²h', 'Bei der Grundfläche fehlt π.'], ['πr²+h', 'Die Höhe wird nicht dazugezählt. Rechne Grundfläche ⋅ Höhe.'], ['2πr²h', 'Der Zylinder hat zwei gleiche Kreise, aber du brauchst nur einen.'], ['πrh²', 'Welche Länge kommt zweimal vor: der Radius oder die Höhe?']]
const zylZahl = (r: number, h: number, rede?: string) => term('V', `${r * r * h}π`, [[`${2 * r * h}π`, `r² bedeutet ${r} ⋅ ${r}, nicht 2 ⋅ ${r}.`], [`${r * h}π`, 'Der Radius kommt zweimal vor.'], [`${r * r}π`, 'Das ist erst die Grundfläche. Die Höhe fehlt noch.'], [`${r * h * h}π`, 'Welche Länge kommt zweimal vor: der Radius oder die Höhe?'], [`${r * r * h}`, 'π fehlt noch. Es bleibt im Term stehen.'], [`${r * r + h}π`, 'Rechne Grundfläche ⋅ Höhe, nicht +.']], { bild: koerperBild('zylinder', { r: String(r), h: String(h) }), geloest: koerperBild('zylinder', { r: String(r), h: String(h), titel: `V = ${r * r}π ⋅ ${h} = ${r * r * h}π` }), text: `Der Radius ist ${r}, die Höhe ${h}. Wie gross ist der Rauminhalt V? Lass π stehen.`, tipp: ZYL_TIPP, hinweise: ['Wie gross ist die Grundfläche?', `Rechne zuerst ${r} ⋅ ${r}. Rechne das dann ⋅ die Höhe.`], danach: `Grundfläche: ${r * r}π. V = ${r * r}π ⋅ ${h} = ${r * r * h}π.`, ...(rede ? { rede } : {}) })

/* ═══════ Station 1: Schichten stapeln ═══════ */
function stapeln(r: Zufall, niveau: Niveau): RaumStation {
  const G = r.wahl([8, 9, 12, 15, 20, 25, 30]), h = r.wahl([10, 11, 20, 30]), T = r.wahl([8, 9, 12, 15, 20, 25, 30].filter((x) => x !== G)), x = r.wahl([4, 6, 7, 8, 9]), L = r.wahl(['a', 'x', 'n'])
  const regler: RaumAufgabe = { art: 'regler', name: 'Höhe', von: 1, bild: koerperBild('dreieck', { hoch: 22, G: String(G) }), bilder: [1, 2, 3, 4, 5, 6].map((n) => koerperBild('dreieck', { hoch: 22 * n, schichten: n, G: String(G), titel: `Höhe ${n} cm` })), tabelle: { kopf: 'Höhe', zeile: 'Rauminhalt', bei: [1, 2, 5], werte: [G, 2 * G, 5 * G], tipp: `Jede Schicht hat ${G} Kubikzentimeter. Wie viele Schichten sind es?` },
    text: `Die Grundfläche ist ${G} cm² gross. Jede Schicht ist 1 cm hoch. Wie gross ist der Rauminhalt in cm³?`, tipp: '', hinweise: ['Stelle die Höhe ein und zähle die Schichten.', 'Mit jeder Schicht kommt gleich viel dazu.'], danach: `Jede Schicht bringt ${G} cm³ dazu.` }
  const formel = term('V', `${G}h`, [[`${G}+h`, 'Bei jeder Schicht kommt die ganze Grundfläche dazu. Rechne ⋅.'], [`${G}`, 'So gross ist nur eine Schicht.'], ['h', 'Das ist nur die Anzahl Schichten.']], { bild: koerperBild('dreieck', { G: String(G), h: 'h', schichten: 5 }), geloest: koerperBild('dreieck', { G: String(G), h: 'h', schichten: 5, titel: `V = ${G}h` }), text: `Das Prisma ist h hoch. Schreibe den Rauminhalt V als Term.`, tipp: 'Wie viele Schichten sind es bei der Höhe h?', hinweise: ['Wie gross ist eine Schicht?', 'Rechne Grundfläche ⋅ Höhe.'], danach: `h Schichten mit je ${G}: V = ${G}h.` })
  const zahl: RaumAufgabe = { art: 'zahl', bild: koerperBild('dreieck', { G: String(G), h: String(h), titel: `V = ${G}h` }), geloest: koerperBild('dreieck', { G: String(G), h: String(h), titel: `V = ${G} ⋅ ${h} = ${G * h}` }), text: `Wie gross ist der Rauminhalt bei der Höhe ${h} cm?`, vor: 'V = ', nach: ' cm³', richtig: G * h, fallen: fallen(G * h, [[G + h, 'Rechne ⋅, nicht +.'], [G, 'Das ist nur eine Schicht.']]), tipp: 'Rechne Grundfläche ⋅ Höhe.', hinweise: ['Wofür steht das h im Term?', 'Setze die Höhe für h ein.'], danach: `${G} ⋅ ${h} = ${G * h}` }
  const quadrat = term('V', `${L}²h`, [[`2${L}h`, `Die Grundfläche ist ${L} ⋅ ${L}, nicht 2${L}.`], [`${L}h`, `Das ist nur eine Seitenfläche. Die Grundfläche ist ${L} ⋅ ${L}.`], [`${L}²`, 'Das ist erst die Grundfläche.'], [`${L}²+h`, 'Rechne Grundfläche ⋅ Höhe, nicht +.'], [`${L}h²`, `Welche Länge kommt zweimal vor?`], [`${L}³`, `Die Höhe heisst h, nicht ${L}.`]], { rede: 'Jetzt ist die Grundfläche ein Quadrat.', bild: koerperBild('quader', { seite: L, h: 'h' }), geloest: koerperBild('quader', { seite: L, h: 'h', G: `${L}²`, titel: `V = ${L}²h` }), text: `Die Grundfläche ist ein Quadrat mit der Seite ${L}. Schreibe den Rauminhalt V als Term.`, tipp: 'Rechne zuerst die Grundfläche. Rechne sie dann ⋅ die Höhe.', hinweise: HILFE, danach: `Grundfläche: ${L}². V = ${L}² ⋅ h = ${L}²h.` })
  const rueck: RaumAufgabe = { art: 'zahl', rede: 'Jetzt fehlt die Höhe.', bild: koerperBild('dreieck', { G: String(T), h: '?', V: String(T * x) }), geloest: koerperBild('dreieck', { G: String(T), h: String(x), V: String(T * x) }), text: `Ein Prisma hat die Grundfläche ${T} cm² und den Rauminhalt ${T * x} cm³. Wie hoch ist es?`, vor: 'h = ', nach: ' cm', richtig: x, fallen: fallen(x, [[T * x - T, 'Nicht abziehen. Wie viele Schichten sind es?']]), tipp: `Wie viele Schichten mit ${T} cm³ ergeben ${T * x} cm³?`, hinweise: ['Wie gross ist eine Schicht?', 'Teile den Rauminhalt durch die Grundfläche.'], danach: `${T * x} : ${T} = ${x}` }
  return { turm: { G, k: r.wahl([2, 3]) }, rede: 'Ein Prisma entsteht aus gleichen Schichten.', bildText: 'Ein Prisma mit einem Dreieck als Grundfläche', lob: 'Merke dir: Rauminhalt = Grundfläche ⋅ Höhe.',
    aufgaben: niveau === 'leicht' ? [regler, formel, zahl] : niveau === 'mittel' ? [regler, formel, quadrat, rueck] : [regler, quadrat, rueck, satzL4(koerperBild('dreieck', { G: 'G', h: 'h', schichten: 5 }), 'Warum rechnet man beim Prisma Grundfläche ⋅ Höhe? Erkläre es in einem Satz mit den Schichten.', 'Jede Schicht ist gleich gross wie die Grundfläche, und die Höhe sagt, wie viele Schichten es sind.')] }
}

/* ═══════ Station 2: Zylinder ═══════ */
function zylinder(r: Zufall, niveau: Niveau): RaumStation {
  const [a, b, c] = r.mischen([2, 3, 4, 5, 6]), [h1, h2, h3] = r.mischen([5, 7, 8, 9, 10, 12])
  const legen: RaumAufgabe = { art: 'legen', bild: koerperBild('zylinder', { hoch: 116, r: 'r', h: 'h' }), geloest: koerperBild('zylinder', { hoch: 116, r: 'r', h: 'h', V: 'πr²h', titel: 'Grundfläche πr²' }), orte: [[130, 58], [130, 138]], richtig: ['πr²', 'πr²h'], karten: r.mischen(['πr²', 'πr²h', '2πr', 'r²h']), tipps: ['Der Deckel ist ein Kreis und gleich gross wie die Grundfläche.', 'Hier gehört der Rauminhalt hin: Grundfläche ⋅ Höhe.'], text: 'Lege auf den Deckel seine Fläche und auf den Mantel den ganzen Rauminhalt. Zwei Karten bleiben übrig.', tipp: '', hinweise: ['Welche Form hat der Deckel?', 'Der Rauminhalt ist Grundfläche ⋅ Höhe.'], danach: 'Grundfläche πr², Rauminhalt πr² ⋅ h = πr²h.' }
  const formel = term('V', 'πr²h', falschZyl, { bild: koerperBild('zylinder', { r: 'r', h: 'h' }), geloest: koerperBild('zylinder', { r: 'r', h: 'h', titel: 'V = πr²h' }), text: 'Der Zylinder hat den Radius r und die Höhe h. Schreibe den Rauminhalt V als Term.', tipp: ZYL_TIPP, hinweise: HILFE, danach: 'Grundfläche: πr². V = πr² ⋅ h = πr²h.' })
  const rueck: RaumAufgabe = { art: 'zahl', rede: 'Jetzt fehlt die Höhe.', bild: koerperBild('zylinder', { r: String(c), h: '?', V: `${c * c * h3}π` }), geloest: koerperBild('zylinder', { r: String(c), h: String(h3), V: `${c * c * h3}π` }), text: `Ein Zylinder hat den Radius ${c} und den Rauminhalt ${c * c * h3}π. Wie hoch ist er?`, vor: 'h = ', nach: '', richtig: h3, fallen: fallen(h3, [[c * h3, `Die Grundfläche ist ${c} ⋅ ${c} ⋅ π.`], [c * c * h3, 'Teile noch durch die Grundfläche.']]), tipp: 'Rechne zuerst die Grundfläche. Teile dann den Rauminhalt durch sie.', hinweise: ['Wie gross ist die Grundfläche?', 'Teile den Rauminhalt durch die Grundfläche. π fällt dabei weg.'], danach: `Grundfläche: ${c * c}π. ${c * c * h3}π : ${c * c}π = ${h3}` }
  return { rede: 'Auch der Zylinder entsteht aus gleichen Schichten.', bildText: 'Ein Zylinder mit Radius und Höhe', lob: 'Merke dir: Beim Zylinder ist die Grundfläche ein Kreis.',
    aufgaben: niveau === 'leicht' ? [legen, zylZahl(a, h1, 'Jetzt mit Zahlen.'), zylZahl(b, h2)] : niveau === 'mittel' ? [legen, formel, zylZahl(a, h1, 'Jetzt mit Zahlen.'), rueck] : [formel, zylZahl(a, h1, 'Jetzt mit Zahlen.'), rueck, satzL4(koerperBild('zylinder', { r: 'r', h: 'h', titel: 'V = πr²h' }), 'Warum steht im Term r², aber nur h und nicht h²? Erkläre es in einem Satz.', 'Der Radius kommt bei der Fläche vom Kreis zweimal vor, die Höhe wird nur einmal gebraucht.')] }
}

/* ═══════ Station 3: Nur ein Buchstabe ═══════ */
function einBuchstabe(r: Zufall, niveau: Niveau): RaumStation {
  const k = r.wahl([2, 3, 4, 5]), k2 = r.wahl([2, 3, 4, 5].filter((x) => x !== k)), L = r.wahl(['a', 'x', 'n']), n = r.wahl([2, 3, 4]), kr = r.wahl([2, 3]), W = k * n ** 3
  const zyl = term('V', `${k}πr³`, [[`${k}πr²`, `Die Höhe ist ${k}r. Dort kommt noch einmal ein r dazu.`], [`${k * k}πr³`, `Nur die Höhe hat die Zahl ${k}, nicht der Radius.`], ['πr³', `Wo ist die ${k} von der Höhe?`], [`${k}πr`, 'Zähle, wie oft r vorkommt.'], [`${k}r³`, 'Bei der Grundfläche fehlt π.'], [`${k + 2}πr`, 'Die Hochzahl und die Zahl von der Höhe zählt man nicht zusammen.']], { bild: koerperBild('zylinder', { r: 'r', h: `${k}r`, R: 60 }), geloest: koerperBild('zylinder', { r: 'r', h: `${k}r`, R: 60, titel: `V = ${k}πr³` }), text: `Die Höhe ist ${k}r. Schreibe den Rauminhalt V so kurz wie möglich.`, tipp: `Rechne πr² ⋅ ${k}r. Wie oft kommt r vor?`, hinweise: ['Welcher Term steht für die Grundfläche, welcher für die Höhe?', `Rechne πr² ⋅ ${k}r. Zähle, wie oft r vorkommt.`], danach: `πr² ⋅ ${k}r = ${k}πr³` })
  const prisma = term('V', `${k2}${L}³`, [[`${k2}${L}²`, `In der Höhe steckt noch ein ${L}.`], [`${k2 * k2}${L}³`, `Nur die Höhe hat die Zahl ${k2}.`], [`${L}³`, `Wo ist die ${k2} von der Höhe?`], [`${k2 + 2}${L}`, 'Rechne ⋅, nicht +.'], [`${k2}${L}`, `Zähle, wie oft ${L} vorkommt.`]], { rede: 'Jetzt ist die Grundfläche ein Quadrat.', bild: koerperBild('quader', { seite: L, h: `${k2}${L}` }), geloest: koerperBild('quader', { seite: L, h: `${k2}${L}`, G: `${L}²`, titel: `V = ${k2}${L}³` }), text: `Die Grundfläche ist ein Quadrat mit der Seite ${L}. Die Höhe ist ${k2}${L}. Schreibe den Rauminhalt V so kurz wie möglich.`, tipp: `Rechne ${L}² ⋅ ${k2}${L}. Wie oft kommt ${L} vor?`, hinweise: ['Wie gross ist die Grundfläche?', `Rechne ${L}² ⋅ ${k2}${L}. Zähle, wie oft ${L} vorkommt.`], danach: `${L}² ⋅ ${k2}${L} = ${k2}${L}³` })
  const zahl = term('V', `${W}π`, [[`${k * n * n}π`, `r³ bedeutet ${n} ⋅ ${n} ⋅ ${n}.`], [`${k * n * 3}π`, `r³ bedeutet ${n} ⋅ ${n} ⋅ ${n}, nicht 3 ⋅ ${n}.`], [`${(k * n) ** 3}π`, `Die Hochzahl gehört nur zu r, nicht zur ${k}.`], [`${n ** 3}π`, `Rechne noch ⋅ ${k}.`], [`${W}`, 'π fehlt noch.']], { bild: koerperBild('zylinder', { r: String(n), h: String(k * n), R: 60, titel: `V = ${k}πr³` }), geloest: koerperBild('zylinder', { r: String(n), h: String(k * n), R: 60, titel: `V = ${W}π` }), rede: 'Jetzt mit einer Zahl.', text: `Setze r = ${n} ein. Wie gross ist V? Lass π stehen.`, tipp: `Rechne zuerst ${n} ⋅ ${n} ⋅ ${n}.`, hinweise: ['Was bedeutet r³?', `Rechne zuerst ${n} ⋅ ${n} ⋅ ${n}. Danach kommt die Zahl vor dem π.`], danach: `${k} ⋅ ${n ** 3} = ${W}, also V = ${W}π.` })
  const passt: RaumAufgabe = { art: 'wahl', bild: koerperBild('zylinder', { r: 'r', h: `${k}r`, R: 60 }), geloest: zyl.geloest, text: `Radius r, Höhe ${k}r: Welcher Term beschreibt den Rauminhalt?`, tipp: '', hinweise: zyl.hinweise, danach: zyl.danach, ...mische(r, [{ text: `${k}πr³`, tipp: '' }, { text: `${k}πr²`, tipp: 'In der Höhe steckt noch ein r.' }, { text: `${k * k}πr³`, tipp: `Nur die Höhe hat die Zahl ${k}, nicht der Radius.` }, { text: `πr²+${k}r`, tipp: 'Rechne Grundfläche ⋅ Höhe, nicht +.' }]) }
  const dick = term('V', `${kr * kr}πr²h`, [[`${kr}πr²h`, `Der Radius ist ${kr}r. Rechne ${kr}r ⋅ ${kr}r.`], ['πr²h', `Der Radius ist ${kr}r, nicht r.`], [`${kr * kr}πrh`, 'Der Buchstabe r kommt zweimal vor.'], [`${kr * kr}πr²`, 'Die Höhe fehlt noch.'], [`${2 * kr}πr²h`, `${kr} ⋅ ${kr} ist nicht 2 ⋅ ${kr}.`]], { rede: 'Jetzt steht die Zahl beim Radius.', bild: koerperBild('zylinder', { r: `${kr}r`, h: 'h', R: 84, hoch: 90 }), geloest: koerperBild('zylinder', { r: `${kr}r`, h: 'h', R: 84, hoch: 90, titel: `V = ${kr * kr}πr²h` }), text: `Der Radius ist ${kr}r, die Höhe h. Schreibe den Rauminhalt V so kurz wie möglich.`, tipp: `Rechne zuerst ${kr}r ⋅ ${kr}r.`, hinweise: ['Wie gross ist die Grundfläche mit diesem Radius?', `Rechne zuerst ${kr}r ⋅ ${kr}r. Rechne dann π und die Höhe dazu.`], danach: `${kr}r ⋅ ${kr}r = ${kr * kr}r², also V = ${kr * kr}πr²h.` })
  return { rede: 'Bei diesen Körpern hängt die Höhe vom Radius oder von der Seite ab.', bildText: 'Ein Körper, dessen Höhe vom Radius oder von der Seite abhängt', lob: 'Merke dir: r² ⋅ r ist r³.',
    aufgaben: niveau === 'leicht' ? [passt, prisma, zahl] : niveau === 'mittel' ? [zyl, zahl, prisma, dick] : [zyl, prisma, dick, satzL4(koerperBild('zylinder', { r: 'r', h: `${k}r`, R: 60, titel: `V = ${k}πr³` }), 'Warum steht hier r³ und nicht r²? Erkläre es in einem Satz.', `r kommt dreimal vor, zweimal in der Grundfläche und einmal in der Höhe ${k}r.`)] }
}

/* ═══════ Station 4: Stimmt das? ═══════ */
function stimmtRaum(r: Zufall, niveau: Niveau): RaumStation {
  const [wer, w2] = r.mischen(NAMEN), a = r.wahl([3, 4, 5]), h = r.wahl([6, 7, 8, 9]), art = r.wahl(['zwei', 'hoehe', 'durch'] as const), [k, h3] = r.wahl([[2, 5], [3, 4], [2, 7], [3, 5], [4, 3], [2, 9], [4, 5]] as const)
  const F = { zwei: 2 * a * h, hoehe: a * a, durch: 4 * a * a * h }[art], grund = { zwei: `Statt ${a} ⋅ ${a} wurde 2 ⋅ ${a} gerechnet.`, hoehe: 'Die Höhe wurde vergessen.', durch: 'Es wurde mit dem Durchmesser gerechnet, nicht mit dem Radius.' }, tipps = { zwei: `Prüfe: Steckt im Ergebnis 2 ⋅ ${a}?`, hoehe: 'Rechne nur die Grundfläche aus und vergleiche.', durch: `Der Durchmesser ist ${2 * a}. Rechne damit und vergleiche.` }
  const b = koerperBild('zylinder', { r: String(a), h: String(h), titel: `${wer}: V = ${F}π` })
  const warum: RaumAufgabe = { art: 'wahl', bild: b, text: `Das Ergebnis von ${wer} stimmt nicht. Was ist falsch?`, tipp: '', hinweise: ['Rechne den Rauminhalt zuerst selbst aus.', `Beginne mit der Grundfläche: ${a} ⋅ ${a}.`], danach: grund[art], ...mische(r, [{ text: grund[art], tipp: '' }, ...(['zwei', 'hoehe', 'durch'] as const).filter((x) => x !== art).map((x) => ({ text: grund[x], tipp: tipps[x] })), { text: 'Die Höhe wurde dazugezählt.', tipp: `Rechne ${a * a} + ${h} und vergleiche.` }]) }
  const besser: RaumAufgabe = { ...zylZahl(a, h), bild: b, text: `Verbessere: Wie gross ist der Rauminhalt V? Lass π stehen.` }
  const zwei = zweiKoerper({ r: String(2 * k), h: String(h3), R: 80, hoch: 60, G: 'A' }, { r: String(k), h: String(2 * h3), R: 40, hoch: 120, V: 'B' }), VA = 4 * k * k * h3, VB = 2 * k * k * h3
  const werte: RaumAufgabe = { art: 'werte', rede: `${w2} vergleicht zwei Gefässe.`, bild: zwei, geloest: zwei, text: 'A ist doppelt so breit, B ist doppelt so hoch. Wie viel hat in jedem Gefäss Platz? Schreibe nur die Zahl vor π.', tipp: '', hinweise: ['Rechne beide Grundflächen einzeln aus.', 'Rechne dann jede Grundfläche ⋅ ihre Höhe.'], danach: `A: ${VA}π. B: ${VB}π. In A hat mehr Platz.`,
    karten: [{ text: 'Gefäss A', richtig: VA, fallen: fallen(VA, [[2 * k * h3, `Der Radius kommt zweimal vor: ${2 * k} ⋅ ${2 * k}.`], [4 * k * k, 'Die Höhe fehlt noch.'], [4 * k * h3, `Rechne ${2 * k} ⋅ ${2 * k}, nicht 2 ⋅ ${2 * k}.`]]) }, { text: 'Gefäss B', richtig: VB, fallen: fallen(VB, [[2 * k * h3, `Der Radius kommt zweimal vor: ${k} ⋅ ${k}.`], [k * k, 'Die Höhe fehlt noch.']]) }] }
  const satz = satzL4(zwei, 'Warum hat im breiten Gefäss A mehr Platz als im hohen Gefäss B? Erkläre es in einem Satz.', 'Der Radius kommt zweimal vor, darum zählt die doppelte Breite viermal, die doppelte Höhe aber nur zweimal.')
  return { rede: `${wer} hat den Rauminhalt von einem Zylinder berechnet.`, bildText: 'Ein Zylinder und ein Ergebnis dazu', lob: 'Merke dir: Der Radius kommt zweimal vor, die Höhe nur einmal.',
    aufgaben: niveau === 'leicht' ? [warum, besser, werte] : niveau === 'mittel' ? [warum, besser, werte] : [warum, besser, werte, satz] }
}
export const STATIONEN_RAUM_L4: PlanL4[] = [
  { id: 'gp1', titel: 'Schichten stapeln', bau: stapeln },
  { id: 'gp2', titel: 'Zylinder', bau: zylinder },
  { id: 'gp3', titel: 'Nur ein Buchstabe', bau: einBuchstabe },
  { id: 'gp4', titel: 'Stimmt das?', bau: stimmtRaum },
]

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleRaumL4(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const r = zufall(hash(`${wurzel}|mischenS3L4P|${samen}`)), nr = hash(`${wurzel}#kontrolleS3L4P#${samen}`) + platz, nimm = <T>(l: T[]) => { const m = r.mischen(l); return m[nr % m.length] }
  const G = nimm([6, 8, 9, 12, 15, 20, 25]), h = nimm([4, 5, 6, 7, 8, 9, 10, 11]), a = nimm([2, 3, 4, 5, 6]), h2 = nimm([5, 7, 8, 9, 10, 12, 20]), k = nimm([2, 3, 4, 5, 6, 7]), L = nimm(['a', 'x', 'n', 'b']), k2 = nimm([3, 4, 5, 6, 7, 8]), leer = planZeilen('')
  const V = zylZahl(a, h2)
  const zyl = term('V', `${k}πr³`, [[`${k}πr²`, 'In der Höhe steckt noch ein r.'], [`${k * k}πr³`, `Nur die Höhe hat die Zahl ${k}, nicht der Radius.`], ['πr³', `Wo ist die ${k} von der Höhe?`], [`${k}r³`, 'Bei der Grundfläche fehlt π.']], { bild: leer, text: '', tipp: `Rechne πr² ⋅ ${k}r. Wie oft kommt r vor?`, hinweise: HILFE, danach: '' })
  const pri = term('V', `${k2}${L}³`, [[`${k2}${L}²`, `In der Höhe steckt noch ein ${L}.`], [`${k2 * k2}${L}³`, `Nur die Höhe hat die Zahl ${k2}.`], [`${L}³`, `Wo ist die ${k2} von der Höhe?`]], { bild: leer, text: '', tipp: `Rechne ${L}² ⋅ ${k2}${L}. Wie oft kommt ${L} vor?`, hinweise: HILFE, danach: '' })
  const erste: KontrollAufgabe = { id: 'k5', station: 'gp1', lernziel: ZIEL_RAUM_L4, titel: 'Prisma und Zylinder', teile: [
    { frage: `Ein Prisma hat die Grundfläche ${G} cm² und ist ${h} cm hoch. Wie viele cm³ ist sein Rauminhalt gross?`, art: 'zahl', etikett: 'V:', richtig: String(G * h), hinweise: ['Wie gross ist eine Schicht, die 1 cm hoch ist?', 'Rechne Grundfläche ⋅ Höhe.', `Es sind ${h} Schichten.`], fehler: alsFehler(fallen(G * h, [[G + h, 'Rechne ⋅, nicht +.'], [G, 'Das ist nur eine Schicht.'], [(G * h) / 2, 'Die Grundfläche ist schon fertig berechnet. Du musst nichts halbieren.']])) },
    termTeil(`Ein Zylinder hat den Radius ${a} und die Höhe ${h2}. Wie gross ist sein Rauminhalt V? Lass π stehen.`, V, `Beginne mit ${a} ⋅ ${a}.`),
  ] }
  if (niveau === 'leicht') return [erste]
  return [erste, { id: 'k6', station: 'gp3', lernziel: ZIEL_RAUM_L4, titel: 'Höhe mit Buchstabe', teile: [
    termTeil(`Ein Zylinder hat den Radius r und die Höhe ${k}r. Schreibe den Rauminhalt V so kurz wie möglich.`, zyl, 'Zähle, wie oft der Radius vorkommt.'),
    termTeil(`Ein Prisma hat als Grundfläche ein Quadrat mit der Seite ${L}. Die Höhe ist ${k2}${L}. Schreibe den Rauminhalt V so kurz wie möglich.`, pri, 'Die Grundfläche ist Seite ⋅ Seite.'),
  ] }]
}
