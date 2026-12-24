/* 2. Sek, Lektion 2 «Besondere Folgen», Schritt 3: Welche Regel gilt? Zuerst aufschreiben, was dazukommt, dann die Regel an allen Zahlen prüfen.
   Alle Zahlen hängen vom Kind ab. Jede gezeigte Folge passt zu genau einer der vier Regeln, ausser die Frage handelt davon. */
import type { Folge, FolgeAufgabe, Plan } from './lernenSek2L2'
import type { KontrollAufgabe } from './lernenL1'
import type { AufgabeTeil } from './types'
import { hash, zufall } from './plaettchen'
import { bis, fallen, NAMEN, VON, type Niveau, type Zufall } from './lernenSek2Basis'

export interface BogenReihe { name?: string; zahlen: (number | '?')[]; /** Steht über den Bögen zwischen den Zahlen */ dazu?: string[] }
/** Folgen aus Zahlenkarten, darüber Bögen von Zahl zu Zahl. platz: So viele Karten haben in einer Zeile Platz */
export interface BogenBild { art: 'bogen'; reihen: BogenReihe[]; platz: number; /** Steht unter den Karten */ namen?: string[]; /** Diese Karte leuchtet: Reihe, Platz */ hell?: [number, number] }
/** Zwei Folgen im Wettlauf: A zählt immer «a» dazu, B beginnt mit «b» und verdoppelt. Gezeigt wird die Zahl an der Stelle «stelle» */
export interface WettlaufBild { art: 'wettlauf'; a: number; b: number; stelle: number; bis: number }

export const ZIEL_REGELN = 'tv-6-5-regeln'
export type Regel = 'gleich' | 'treppe' | 'fib' | 'doppelt'
export const REGELN: Regel[] = ['gleich', 'treppe', 'fib', 'doppelt']
export const REGEL_NAME: Record<Regel, string> = { gleich: 'Immer gleich viel dazu', treppe: 'Zuwachs um 1 grösser', fib: 'Summe der zwei Zahlen davor', doppelt: 'Verdoppeln' }
const REGEL_SATZ: Record<Regel, string> = { gleich: 'Es kommt immer gleich viel dazu.', treppe: 'Der Zuwachs wird jedes Mal um 1 grösser.', fib: 'Jede Zahl ist die Summe der zwei Zahlen davor.', doppelt: 'Jede Zahl ist doppelt so gross wie die davor.' }

/** p: erste Zahl. q: Zuwachs, erster Zuwachs oder zweite Zahl (beim Verdoppeln nicht gebraucht) */
export function regelFolge(regel: Regel, p: number, q: number, lang: number): number[] {
  const w = [p]
  while (w.length < lang) {
    const n = w.length, letzte = w[n - 1]
    w.push(regel === 'gleich' ? letzte + q : regel === 'treppe' ? letzte + q + n - 1 : regel === 'doppelt' ? 2 * letzte : n === 1 ? q : letzte + w[n - 2])
  }
  return w
}
export const zuwaechse = (w: number[]) => w.slice(1).map((x, i) => x - w[i])
export function passtRegel(regel: Regel, w: number[]): boolean {
  const z = zuwaechse(w)
  if (regel === 'gleich') return z.every((x) => x === z[0])
  if (regel === 'treppe') return z.every((x, i) => x === z[0] + i)
  if (regel === 'doppelt') return w.every((x, i) => i === 0 || x === 2 * w[i - 1])
  return w.every((x, i) => i < 2 || x === w[i - 1] + w[i - 2])
}
/** Die Folge wächst und passt zu genau einer Regel */
const nurEine = (w: number[]) => zuwaechse(w).every((z) => z > 0) && REGELN.filter((x) => passtRegel(x, w)).length === 1
const plus = (w: number[]) => zuwaechse(w).map((x) => `+${x}`)
/** Warum diese Regel nicht zur Folge passt */
export function regelTipp(regel: Regel, w: number[]): string {
  if (regel === 'gleich') return `Es kommen ${zuwaechse(w).join(', ')} dazu. Das ist nicht immer gleich viel.`
  if (regel === 'treppe') return `Es kommen ${zuwaechse(w).join(', ')} dazu. Der Zuwachs wird nicht jedes Mal um 1 grösser.`
  if (regel === 'doppelt') return w[1] === 2 * w[0] ? 'Für die ersten zwei Zahlen stimmt das. Prüfe auch die nächsten.' : `Das Doppelte von ${w[0]} ist ${2 * w[0]}. In der Folge steht aber ${w[1]}.`
  const i = w.findIndex((x, k) => k > 1 && x !== w[k - 1] + w[k - 2])
  return i > 2 ? 'Für die ersten drei Zahlen stimmt das. Prüfe auch die nächsten.' : `${w[0]} + ${w[1]} = ${w[0] + w[1]}. In der Folge steht aber ${w[2]}.`
}
/** So kommt man zur letzten Zahl von w */
function rechnung(regel: Regel, w: number[]): string {
  const [x, y, z] = w.slice(-3)
  return regel === 'doppelt' ? `${y} ⋅ 2 = ${z}.` : regel === 'fib' ? `${x} + ${y} = ${z}.` : `${y} + ${z - y} = ${z}.`
}
/** Eine Folge mit dieser Regel, die sicher zu keiner anderen passt */
function neueFolge(r: Zufall, regel: Regel, niveau: Niveau, lang = 4): number[] {
  const v = VON[niveau]
  for (;;) {
    const p = regel === 'doppelt' ? r.int(...([[1, 5], [2, 7], [3, 12]][v] as [number, number])) : r.int(1, [6, 12, 25][v])
    const q = regel === 'fib' ? r.int(1, [6, 10, 15][v]) : regel === 'treppe' ? r.int(...([[1, 4], [2, 7], [3, 12]][v] as [number, number])) : r.int(2, [6, 9, 15][v])
    const w = regelFolge(regel, p, q, lang)
    if (nurEine(w) && nurEine(w.slice(0, 4))) return w
  }
}
const B = (zahlen: (number | '?')[], dazu?: string[], platz = zahlen.length): BogenBild => ({ art: 'bogen', reihen: [{ zahlen, dazu }], platz })
const leer = (n: number) => Array.from({ length: n }, () => '')
const text = (w: number[]) => `${w.slice(0, -1).join(', ')} und ${w.at(-1)}`
/** Auswahl aus den vier Regeln */
function regelWahl(r: Zufall, regel: Regel, w: number[], frage: string, bild: BogenBild, rede?: string): FolgeAufgabe {
  const l = r.mischen(REGELN)
  return { art: 'wahl', rede, bild, text: frage, antworten: l.map((x) => REGEL_SATZ[x]), richtig: l.indexOf(regel), tipps: l.map((x) => (x === regel ? '' : regelTipp(x, w))), tipp: '', hinweise: ['Vergleiche zuerst, was von Zahl zu Zahl dazukommt.', 'Zeigt der Zuwachs keine Regel? Dann vergleiche die Zahlen selbst.'], danach: REGEL_SATZ[regel] }
}

/* ═══════ Station 1: Was kommt dazu? (die erste Folge ist die der Theorie) ═══════ */
function dazu(r: Zufall, niveau: Niveau): Folge {
  const v = VON[niveau], d = regelFolge('doppelt', r.int(...([[2, 4], [3, 6], [3, 8]][v] as [number, number])), 0, 4)
  const dritte: Regel = niveau === 'leicht' ? 'gleich' : 'fib', t = neueFolge(r, 'treppe', niveau, 5), w3 = neueFolge(r, dritte, niveau, 5)
  const bogen = (w: number[], rede?: string): FolgeAufgabe => ({ art: 'eintragen', rede, bild: B(w, leer(3), 5), geloest: B(w, plus(w), 5), felder: zuwaechse(w).map((richtig, i) => ({ ort: 'dazu', r: 0, i, richtig, tipp: `Der ${i + 1}. Bogen stimmt nicht. Rechne die Zahl nach dem Bogen − die Zahl davor.` })), text: 'Wie viel kommt von Zahl zu Zahl dazu? Schreibe es über die Bögen.', tipp: '', hinweise: ['Wie gross ist der Unterschied zwischen den zwei Zahlen am Bogen?', 'Rechne bei jedem Bogen die Zahl danach − die Zahl davor.'], danach: `Es kommen ${text(zuwaechse(w))} dazu.` })
  const weiter = (regel: Regel, w: number[]): FolgeAufgabe => {
    const [y, z, x] = w.slice(-3), schritt = z - y
    return { art: 'zahl', bild: B([...w.slice(0, 4), '?'], [...plus(w.slice(0, 4)), '?']), geloest: B(w, plus(w)), vor: 'Die nächste Zahl ist ', nach: '.', richtig: x, fallen: fallen(x, [...(regel === 'gleich' ? [] : [[z + schritt, 'Du hast den letzten Zuwachs wiederholt. Bei dieser Folge ändert er sich.'] as [number, string]]), [2 * z, 'Hier wird nicht verdoppelt. Schau auf die Regel.'], [z + 1, 'Es kommt mehr als 1 dazu. Schau auf die Zuwächse.']]), text: 'Wie heisst die nächste Zahl?', tipp: 'Benutze die Regel, die du gefunden hast.', hinweise: ['Welche Regel hast du gerade gewählt?', regel === 'fib' ? 'Zähle die letzten zwei Zahlen zusammen.' : regel === 'gleich' ? 'Es kommt wieder gleich viel dazu wie vorher.' : 'Der nächste Zuwachs ist um 1 grösser als der letzte.'], danach: rechnung(regel, w) }
  }
  const drei = (regel: Regel, w: number[], rede: string): FolgeAufgabe[] => { const k = w.slice(0, 4); return [bogen(k, rede), regelWahl(r, regel, k, 'Welche Regel gilt?', B(k, plus(k), 5)), weiter(regel, w)] }
  const aufgaben: FolgeAufgabe[] = [
    bogen(d), ...drei('treppe', t, 'Das ist eine neue Folge. Ihre Regel kennst du noch nicht.'), ...drei(dritte, w3, 'Und noch eine Folge. Beginne wieder mit den Bögen.'),
    ...(niveau === 'schwer' ? [{ art: 'satz' as const, bild: B(d, plus(d), 5), rede: 'Das ist noch einmal deine erste Folge.', text: 'Woran erkennst du, dass hier verdoppelt wird? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Es kommt immer so viel dazu, wie die Zahl davor gross ist, also wird jede Zahl verdoppelt.' }] : []),
  ]
  return { rede: 'Das ist die Folge aus der Theorie.', bildText: 'Eine Folge aus Zahlenkarten mit Bögen von Zahl zu Zahl', aufgaben, lob: 'Merke dir: Schreibe zuerst auf, was von Zahl zu Zahl dazukommt.' }
}

/* ═══════ Station 2: Folgen sortieren ═══════ */
function sortieren(r: Zufall, niveau: Niveau): Folge {
  const mehr = r.mischen(REGELN), typen = r.mischen([...REGELN, ...(niveau === 'leicht' ? mehr.slice(0, 2) : REGELN)])
  const folgen: { zahlen: number[]; regel: Regel }[] = []
  for (const regel of typen) { let w = neueFolge(r, regel, niveau); while (folgen.some((x) => x.zahlen.join() === w.join())) w = neueFolge(r, regel, niveau); folgen.push({ zahlen: w, regel }) }
  const luecke = (regel: Regel, stelle: number, rede: string): FolgeAufgabe => {
    const w = neueFolge(r, regel, niveau, 5), x = w[stelle], vor = w[stelle - 1], nach = w[stelle + 1], mitte = Math.floor((vor + nach) / 2)
    return { art: 'zahl', rede, bild: B(w.map((z, i) => (i === stelle ? '?' : z)), leer(4)), geloest: B(w, regel === 'doppelt' ? w.slice(1).map(() => '⋅ 2') : plus(w)), vor: 'Es fehlt die ', nach: '.', richtig: x, fallen: fallen(x, [[mitte, 'Du hast die Mitte der zwei Nachbarn genommen. Hier kommt aber nicht immer gleich viel dazu.'], [mitte + 1, 'Schau genau auf die Zuwächse. Welche fehlen noch?'], [vor + 1, 'Prüfe deine Zahl mit der Zahl danach. Passt die Regel dort auch?'], [nach - 1, 'Prüfe deine Zahl mit der Zahl davor. Passt die Regel dort auch?']]), text: 'Finde zuerst die Regel. Welche Zahl fehlt?', tipp: 'Schau dir die Zahlen an, die nebeneinander stehen. Welche Regel passt zu ihnen?', hinweise: ['Rechne aus, was bei den bekannten Zahlen dazukommt.', regel === 'doppelt' ? 'Vergleiche die ersten zwei Zahlen. Wie oft passt die eine in die andere?' : 'Der Zuwachs wird jedes Mal um 1 grösser. Beginne beim ersten Bogen.'], danach: `${REGEL_SATZ[regel]} Es fehlt die ${x}.` }
  }
  const aufgaben: FolgeAufgabe[] = [
    { art: 'sortieren', folgen, bild: { art: 'bogen', reihen: [], platz: 4 }, text: 'Lege jede Folge in das Feld mit ihrer Regel.', tipp: '', hinweise: ['Beginne mit den Folgen, bei denen immer gleich viel dazukommt.', 'Prüfe eine Regel nicht nur an den ersten zwei Zahlen, sondern an allen.'], danach: 'Jede Folge liegt bei ihrer Regel.' },
    luecke('doppelt', 2, 'Bei dieser Folge fehlt eine Zahl.'), luecke('treppe', niveau === 'leicht' ? 3 : 2, 'Auch bei dieser Folge fehlt eine Zahl.'),
  ]
  if (niveau === 'schwer') {
    const w = neueFolge(r, 'treppe', niveau, 6), i = r.int(2, 4), falsch = w[i] + r.wahl([-2, 2, 3]), f = w.map((x, k) => (k === i ? falsch : x)), name = r.wahl(NAMEN)
    aufgaben.push(
      { art: 'finde', falsch: i, rede: `${name} hat eine Folge aufgeschrieben. Der Zuwachs sollte jedes Mal um 1 grösser werden, aber eine Zahl ist falsch.`, bild: B(f, leer(5)), geloest: { ...B(f, plus(f)), hell: [0, i] }, text: 'Welche Zahl ist falsch? Tippe sie im Bild an.', tipp: 'Diese Zahl ist richtig. Rechne bei jedem Bogen aus, was dazukommt.', hinweise: ['Schreibe für jeden Bogen auf, was dazukommt.', 'Eine falsche Zahl verändert zwei Zuwächse, den davor und den danach.'], danach: `Die ${falsch} ist falsch.` },
      { art: 'zahl', bild: { ...B(f, plus(f)), hell: [0, i] }, geloest: B(w, plus(w)), vor: 'Richtig ist die ', nach: '.', richtig: w[i], fallen: fallen(w[i], [[falsch, 'Das ist die falsche Zahl.'], [2 * w[i - 1] - w[i - 2], 'Du hast den Zuwachs davor wiederholt. Er muss aber um 1 grösser werden.']]), text: `Welche Zahl gehört an die Stelle der ${falsch}?`, tipp: 'Schau auf die ersten Zuwächse. Der nächste ist immer um 1 grösser.', hinweise: ['Welche Zuwächse vor der falschen Zahl stimmen?', 'Der nächste Zuwachs ist um 1 grösser. Zähle ihn zur Zahl davor dazu.'], danach: `Die Zuwächse sind jetzt ${text(zuwaechse(w))}.` },
    )
  }
  return { rede: 'Jede Folge hat eine von vier Regeln. Prüfe immer alle Zahlen.', bildText: 'Vier Felder, eines pro Regel', aufgaben, lob: 'Merke dir: Eine Regel muss für alle Zahlen stimmen.' }
}

/* ═══════ Station 3: Zwei Zahlen reichen nicht ═══════ */
const WEITER: Record<Regel, string> = { gleich: 'Es kommt wieder gleich viel dazu wie beim ersten Bogen.', treppe: 'Der Zuwachs ist um 1 grösser als beim ersten Bogen.', doppelt: 'Verdopple die letzte Zahl.', fib: 'Zähle die zwei Zahlen direkt davor zusammen.' }
function zweiZahlen(r: Zufall, niveau: Niveau): Folge {
  const v = VON[niveau], [a, b] = r.mischen(bis([7, 10, 14][v]).slice([1, 2, 3][v]))
  const [c, d] = r.wahl(bis([7, 12, 20][v]).flatMap((x) => bis([12, 20, 35][v]).filter((y) => y > x + 1 && y !== 2 * x && y !== 2 * x - 1).map((y) => [x, y])))
  /* Für jede Regel die nächste Zahl nach diesem Anfang */
  const fort = (anfang: number[], regeln: Regel[], rede: string | undefined, frage: string, danach: string): FolgeAufgabe => {
    const [x, y] = anfang, lang = anfang.length + 1, l = regeln.map((g) => regelFolge(g, x, g === 'fib' ? y : y - x, lang))
    return { art: 'eintragen', rede, bild: { art: 'bogen', platz: lang, reihen: regeln.map((g) => ({ name: REGEL_NAME[g], zahlen: [...anfang, '?'], dazu: leer(lang - 1) })) }, geloest: { art: 'bogen', platz: lang, reihen: regeln.map((g, i) => ({ name: REGEL_NAME[g], zahlen: l[i], dazu: plus(l[i]) })) }, felder: regeln.map((g, i) => ({ ort: 'zahl', r: i, i: lang - 1, richtig: l[i][lang - 1], tipp: `Schau noch einmal auf «${REGEL_NAME[g]}». ${WEITER[g]}` })), text: frage, tipp: '', hinweise: ['Wie viel kommt von der ersten zur zweiten Zahl dazu?', 'Rechne jede Zeile nur mit ihrer eigenen Regel.'], danach }
  }
  const typ = r.wahl<Regel>(['treppe', 'doppelt']), dritte = [a, 2 * a, typ === 'treppe' ? 3 * a + 1 : 4 * a]
  const aufgaben: FolgeAufgabe[] = [
    fort([a, 2 * a], ['gleich', 'treppe', 'doppelt'], undefined, 'Schreibe bei jeder Regel die dritte Zahl auf.', 'Der gleiche Anfang, aber drei verschiedene Folgen.'),
    regelWahl(r, typ, dritte, 'Welche Regel passt?', B(dritte, plus(dritte), 4), `Die dritte Zahl ist ${dritte[2]}. Jetzt weisst du mehr.`),
    fort([c, d], ['gleich', 'treppe', 'fib'], `Eine andere Folge beginnt mit ${c} und ${d}. Auch hier gibt es mehrere Möglichkeiten.`, 'Wie heisst bei jeder Regel die dritte Zahl?', 'Wieder passen drei Regeln zum gleichen Anfang.'),
  ]
  if (niveau !== 'leicht') {
    const w = [b, 2 * b, 3 * b], paare = r.mischen<[Regel, Regel]>([['gleich', 'fib'], ['gleich', 'treppe'], ['fib', 'doppelt'], ['treppe', 'doppelt']]), gut = (p: Regel[]) => p.every((g) => passtRegel(g, w))
    aufgaben.push(
      { art: 'wahl', rede: `Diese Folge beginnt mit ${text(w)}. Manchmal reichen auch drei Zahlen nicht.`, bild: B(w, plus(w), 4), text: 'Welche zwei Regeln passen beide?', antworten: paare.map((p) => `«${REGEL_NAME[p[0]]}» und «${REGEL_NAME[p[1]]}»`), richtig: paare.findIndex(gut), tipps: paare.map((p) => (gut(p) ? '' : `«${REGEL_NAME[p.includes('doppelt') ? 'doppelt' : 'treppe']}» passt nicht. ${regelTipp(p.includes('doppelt') ? 'doppelt' : 'treppe', w)}`)), tipp: '', hinweise: ['Prüfe jede Regel an allen drei Zahlen.', 'Zähle auch einmal die ersten zwei Zahlen zusammen.'], danach: `Es kommen immer ${b} dazu, und ${b} + ${2 * b} = ${3 * b}. Beides stimmt.` },
      fort(w, ['gleich', 'fib'], 'Zwei Regeln passen noch. Die vierte Zahl entscheidet.', 'Schreibe bei beiden Regeln die vierte Zahl auf.', 'Erst die vierte Zahl zeigt, welche Regel gilt.'),
    )
  }
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: B([a, 2 * a], leer(1), 4), rede: `Jemand sieht nur ${a} und ${2 * a} und sagt: «Hier wird verdoppelt.»`, text: 'Warum ist das noch nicht sicher? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Zwei Zahlen passen zu mehreren Regeln, und erst die nächsten Zahlen zeigen, welche gilt.' })
  return { rede: `Eine Folge beginnt mit ${a} und ${2 * a}. Drei Regeln passen zu diesem Anfang.`, bildText: 'Mehrere Folgen mit dem gleichen Anfang', aufgaben, lob: 'Merke dir: Zwei Zahlen reichen nicht. Prüfe die Regel an möglichst vielen Zahlen.' }
}

/* ═══════ Station 4: Wer gewinnt? ═══════ */
/** Erste Stelle, an der B grösser ist als A */
export function ueberholt(a: number, b: number): number { let n = 1; while (b * 2 ** (n - 1) <= a * n) n++; return n }
function wettlauf(r: Zufall, niveau: Niveau): Folge {
  const v = VON[niveau], [von, bisA] = [[4, 10], [7, 16], [12, 30]][v]
  const alle = bis(bisA).slice(von - 1).flatMap((a) => bis(v ? 3 : 2).map((b) => ({ a, b, n: ueberholt(a, b) }))).filter((x) => x.n >= 5 && x.n <= 9)
  const x = r.wahl(alle), y = r.wahl(alle.filter((q) => q.a !== x.a && q.n !== x.n)), A = (w: typeof x, n: number) => w.a * n, F = (w: typeof x, n: number) => w.b * 2 ** (n - 1)
  const reihen = (w: typeof x, lang: number): BogenBild => ({ art: 'bogen', platz: 4, reihen: [{ name: 'Folge A', zahlen: bis(lang).map((n) => A(w, n)), dazu: bis(lang - 1).map(() => `+${w.a}`) }, { name: 'Folge B', zahlen: bis(lang).map((n) => F(w, n)), dazu: bis(lang - 1).map(() => '⋅ 2') }] })
  const n1 = x.n + 1
  const aufgaben: FolgeAufgabe[] = [
    { art: 'wahl', schaetzen: true, bild: reihen(x, 4), text: 'Schätze zuerst: Wann ist Folge B grösser als Folge A?', antworten: ['Schon ab der vierten Zahl', 'Zwischen der fünften und der zehnten Zahl', 'Erst nach der zehnten Zahl', 'Nie'], richtig: 1, tipps: ['', '', '', ''], tipp: '', hinweise: [], danach: 'Deine Schätzung steht. Jetzt prüfst du sie.' },
    { art: 'rennen', ziel: x.n, bild: { art: 'wettlauf', a: x.a, b: x.b, stelle: 1, bis: 10 }, text: 'Geh Zahl für Zahl weiter. Halte an, wenn B zum ersten Mal grösser ist als A.', tipp: '', hinweise: ['Vergleiche nach jedem Schritt die zwei Zahlen.', 'Bei der gesuchten Stelle ist B grösser, bei der Stelle davor noch nicht.'], danach: `Bei der ${x.n}. Zahl ist B zum ersten Mal grösser: ${F(x, x.n)} statt ${A(x, x.n)}.` },
    { art: 'zahlen', bild: { art: 'wettlauf', a: x.a, b: x.b, stelle: x.n, bis: 10 }, geloest: { art: 'wettlauf', a: x.a, b: x.b, stelle: n1, bis: 10 }, teile: ['Folge A: ', ', Folge B: ', ''], richtig: [A(x, n1), F(x, n1)], fallen: [{ [A(x, x.n)]: 'Das ist noch die Zahl von vorher. Geh bei A einen Schritt weiter.' }, { [F(x, x.n)]: 'Das ist noch die Zahl von vorher. Verdopple sie.', [F(x, x.n) + x.a]: 'So wächst Folge A. Folge B wird verdoppelt.' }], text: `Wie heissen die ${n1}. Zahlen der beiden Folgen?`, tipp: 'Bei A kommt immer gleich viel dazu. B wird verdoppelt.', hinweise: ['Du kennst die Zahlen einen Schritt vorher.', `Bei A kommen ${x.a} dazu, B verdoppelst du.`], danach: `${A(x, x.n)} + ${x.a} = ${A(x, n1)}, und ${F(x, x.n)} ⋅ 2 = ${F(x, n1)}.` },
    { art: 'zahl', rede: `Das ist ein neuer Wettlauf. Bei A kommen immer ${y.a} dazu, B beginnt mit ${y.b} und wird verdoppelt.`, bild: reihen(y, 4), vor: 'Ab der ', nach: '. Zahl ist B grösser.', richtig: y.n, fallen: fallen(y.n, [[y.n - 1, 'Dort ist B noch nicht grösser. Rechne noch einen Schritt weiter.'], [y.n + 1, 'B ist schon vorher grösser. Geh einen Schritt zurück.'], [F(y, y.n), 'So gross ist B dann. Gefragt ist, die wievielte Zahl das ist.']]), text: 'Schreibe beide Folgen weiter. Ab der wievielten Zahl ist B grösser als A?', tipp: 'Schreibe beide Folgen untereinander und vergleiche Zahl für Zahl.', hinweise: ['Schreibe beide Folgen untereinander auf ein Blatt.', 'Zähle mit, bei der wievielten Zahl du bist.'], danach: `Die ${y.n}. Zahl ist bei A ${A(y, y.n)} und bei B ${F(y, y.n)}.` },
  ]
  if (niveau === 'schwer') aufgaben.push({ art: 'satz', bild: reihen(y, 4), text: 'Warum überholt Folge B am Schluss immer? Erkläre es in einem Satz.', tipp: '', hinweise: [], danach: '', muster: 'Bei A kommt immer gleich viel dazu, aber bei B wird der Zuwachs selbst jedes Mal doppelt so gross.' })
  return { rede: `Zwei Folgen laufen um die Wette. Bei Folge A kommen immer ${x.a} dazu. Folge B beginnt klein, wird aber immer verdoppelt.`, bildText: 'Zwei Folgen im Vergleich', aufgaben, lob: 'Merke dir: Verdoppeln beginnt langsam und wächst am Schluss am schnellsten.' }
}

export const STATIONEN_3: Plan[] = [
  { id: 're1', titel: 'Was kommt dazu?', bau: dazu },
  { id: 're2', titel: 'Folgen sortieren', bau: sortieren },
  { id: 're3', titel: 'Zwei Zahlen reichen nicht', bau: zweiZahlen },
  { id: 're4', titel: 'Wer gewinnt?', bau: wettlauf },
]
export const MERKE_3 = ['Schreibe zuerst auf, was von Zahl zu Zahl dazukommt.', 'Prüfe die Regel an allen Zahlen, nicht nur an den ersten zwei.']

/* ═══════ Lernkontrolle ═══════ */
export function kontrolleRegeln(niveau: Niveau, wurzel: string, samen: number, platz: number): KontrollAufgabe[] {
  const v = VON[niveau], schwer = niveau === 'schwer', r = zufall(hash(`${wurzel}|kontrolleRegeln|${samen}|${platz}`)), nr = hash(`${wurzel}#kontrolleRegeln#${samen}`) + platz
  /* Jeder Platz in der Klasse hat eine eigene Folge */
  const liste = (regeln: Regel[], lang: number) => zufall(hash(`${wurzel}|mischenRegeln|${samen}`)).mischen(regeln.flatMap((g) => bis([6, 12, 20][v]).flatMap((p) => bis([5, 9, 14][v]).slice(1).map((q) => ({ g, w: regelFolge(g, p, q, lang) })))).filter((x, i, l) => nurEine(x.w.slice(0, 4)) && l.findIndex((y) => y.w.join() === x.w.join()) === i))
  const zahl = (frage: string, richtig: number, hinweise: string[], fehler: [number, string][]): AufgabeTeil => ({ frage, art: 'zahl', richtig: String(richtig), etikett: 'Zahl:', hinweise, fehler: Object.entries(fallen(richtig, fehler)).map(([antwort, t]) => ({ antwort, text: t })) })
  let k5: KontrollAufgabe
  if (schwer) {
    const l = liste(['treppe'], 6), w = l[nr % l.length].w, i = r.int(2, 4), f = w.map((x, k) => (k === i ? x + r.wahl([-2, 2, 3]) : x)), anfang = `Bei der Folge ${f.join(', ')} sollte der Zuwachs jedes Mal um 1 grösser werden.`
    k5 = { id: 'k5', station: 're2', lernziel: ZIEL_REGELN, titel: 'Fehler finden', teile: [
      zahl(`${anfang} Eine Zahl ist falsch. Welche?`, f[i], ['Schreibe auf, was von Zahl zu Zahl dazukommt.', 'Eine falsche Zahl verändert zwei Zuwächse, den davor und den danach.', `Am Anfang kommen ${w[1] - w[0]} dazu. Prüfe von dort aus weiter.`], w.filter((_, k) => k !== i).map((x): [number, string] => [x, 'Diese Zahl stimmt. Rechne jeden Zuwachs aus.'])),
      zahl(`${anfang} Eine Zahl ist falsch. Welche Zahl sollte dort stehen?`, w[i], ['Welche Zuwächse vor der falschen Zahl stimmen?', 'Der nächste Zuwachs ist um 1 grösser. Zähle ihn zur Zahl davor dazu.', `Der erste Zuwachs ist ${w[1] - w[0]}.`], [[f[i], 'Das ist die falsche Zahl. Gefragt ist die richtige.']]),
    ] }
  } else {
    const l = liste(niveau === 'leicht' ? ['treppe', 'gleich', 'doppelt'] : ['treppe', 'fib'], 5), { g, w } = l[nr % l.length], vier = w.slice(0, 4), regeln = r.mischen(REGELN)
    k5 = { id: 'k5', station: 're1', lernziel: ZIEL_REGELN, titel: 'Regel finden', teile: [
      { frage: `Eine Folge beginnt mit ${vier.join(', ')}. Welche Regel gilt?`, art: 'wahl', antworten: regeln.map((x) => REGEL_SATZ[x]), richtig: String(regeln.indexOf(g)), hinweise: ['Schreibe auf, was von Zahl zu Zahl dazukommt.', 'Zeigt der Zuwachs keine Regel? Dann vergleiche die Zahlen selbst.', 'Prüfe jede Regel an allen vier Zahlen.'], fehler: regeln.flatMap((x, i) => (x === g ? [] : [{ antwort: String(i), text: regelTipp(x, vier) }])) },
      zahl(`Die Folge ${vier.join(', ')}, … geht nach ihrer Regel weiter. Wie heisst die nächste Zahl?`, w[4], ['Suche zuerst die Regel der Folge.', 'Schreibe auf, was von Zahl zu Zahl dazukommt.', `Zuletzt kommen ${w[3] - w[2]} dazu. Was kommt als Nächstes dazu?`], g === 'gleich' ? [[2 * w[3], 'Hier wird nicht verdoppelt.']] : [[2 * w[3] - w[2], 'Der letzte Zuwachs wiederholt sich hier nicht.'], [2 * w[3], 'Hier wird nicht verdoppelt.']]),
    ] }
  }
  if (niveau === 'leicht') return [k5]
  /* Gleicher Anfang, zwei Regeln */
  const n = schwer ? 6 : 5, wort = schwer ? 'sechste' : 'fünfte'
  const anfaenge = zufall(hash(`${wurzel}|anfangRegeln|${samen}`)).mischen(schwer ? bis(15).flatMap((x) => bis(30).filter((y) => y > x + 1 && y !== 2 * x && y !== 2 * x - 1).map((y) => [x, y])) : bis(36).slice(1).map((x) => [x, 2 * x]))
  const [p, q] = anfaenge[nr % anfaenge.length], [g1, g2]: Regel[] = schwer ? ['treppe', 'fib'] : ['gleich', 'doppelt']
  const teil = (g: Regel, andere: Regel): AufgabeTeil => {
    const w = regelFolge(g, p, g === 'fib' ? q : q - p, n + 1), o = regelFolge(andere, p, andere === 'fib' ? q : q - p, n)
    return zahl(`Eine Folge beginnt mit ${p} und ${q}. ${REGEL_SATZ[g]} Wie heisst die ${wort} Zahl?`, w[n - 1], ['Schreibe die Folge Zahl für Zahl weiter.', WEITER[g].replace(' wie beim ersten Bogen', '').replace(' als beim ersten Bogen', ' als der davor'), g === 'fib' || g === 'doppelt' ? `Die dritte Zahl ist ${w[2]}.` : `Von ${p} auf ${q} kommen ${q - p} dazu.`], [[w[n - 2], 'Rechne noch einen Schritt weiter.'], [w[n], 'Das ist ein Schritt zu viel.'], [o[n - 1], 'Das passt zu einer anderen Regel. Lies die Regel noch einmal.']])
  }
  return [k5, { id: 'k6', station: 're3', lernziel: ZIEL_REGELN, titel: 'Zwei Regeln, ein Anfang', teile: [teil(g1, g2), teil(g2, g1)] }]
}
