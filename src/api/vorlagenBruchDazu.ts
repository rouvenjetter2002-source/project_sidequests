/* Zusätzliche Denk- und Eingabe-Aufgaben zu «Brüche». Sie gehören zu bestehenden Vorlagen und füllen dort die Schwierigkeiten «mittel» und «schwer».
   Alle Kennungen enthalten «-neu-». Die Mitmach-Erklärungen dazu stehen in erklaerungBruchDazu.ts. */
import type { Aufgabe, AufgabeAntwort, Schwierigkeit, Stufe } from './types'
import { textErklaerung } from './vorlagen'

type B = [number, number]
const F = (z: number | string, n: number | string) => `{${z}|${n}}`
const f = (b: B) => F(b[0], b[1])
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a)
const kgv = (a: number, b: number) => (a / ggt(a, b)) * b
const kurz = ([z, n]: B): B => [z / ggt(z, n), n / ggt(z, n)]
/** Gleichmässig verteilte Auswahl aus einer langen Liste */
const streuen = <T,>(l: T[], anzahl: number): T[] => { const m = Math.min(anzahl, l.length); return Array.from({ length: m }, (_, i) => l[Math.floor(((i + 0.5) * l.length) / m)]) }
/** Gemischt, aber bei jedem Start gleich */
const verteilt = (l: B[]) => [...l].sort((x, y) => ((x[0] * 7 + x[1] * 5) % 13) - ((y[0] * 7 + y[1] * 5) % 13))
/** Alle gekürzten Brüche kleiner als 1 */
const echte = (von: number, bis: number): B[] => { const l: B[] = []; for (let n = von; n <= bis; n++) for (let z = 1; z < n; z++) if (ggt(z, n) === 1) l.push([z, n]); return l }

interface Kern { id: string; vorlage: string; stufe: Stufe; schwierigkeit: Schwierigkeit; frage: string; hinweise: string[]; merke: string }
const basis = (k: Kern) => ({
  id: `${k.vorlage}-neu-${k.id}`, vorlage: k.vorlage, schwierigkeit: k.schwierigkeit, themaId: 'm2', stufe: k.stufe, frage: k.frage, bild: null, richtig: 0, hinweise: k.hinweise,
  erklaerung: textErklaerung('Merke dir', [{ titel: 'So geht es', text: k.hinweise[1] }], k.merke),
})
const zahlA = (k: Kern, wert: number, etikett: string, weg: string, sonst: string, fehler: { wert: number; text: string }[] = []): Aufgabe => ({
  ...basis(k), mischen: false, antworten: [{ text: String(wert), feedback: weg }],
  zahl: { wert, etikett, gesamt: -1, nenner: -1, restZahl: -1, rueck: { gesamt: '', nenner: '', rest: '', sonst }, fehler: fehler.filter((x, i, l) => x.wert !== wert && x.wert > 0 && l.findIndex((y) => y.wert === x.wert) === i), weg },
})
const bruchA = (k: Kern, [z, n]: B, weg: string, rueck: { zaehler: string; nenner: string; beide: string; gleichwertig: string }): Aufgabe => ({
  ...basis(k), mischen: false, antworten: [{ text: F(z, n), feedback: weg }],
  eingabe: { zaehler: z, nenner: n, rueck: { vertauscht: 'Zähler und Nenner sind vertauscht.', ...rueck }, loesung: weg },
})
const LUECKE = 'Welche Zahl gehört an die Stelle des Fragezeichens?'

/* ---------- Level 1: Brüche sagen ---------- */
const ZAHLEN = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf']
const NAMEN: Record<number, string> = { 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel', 10: 'Zehntel', 11: 'Elftel', 12: 'Zwölftel', 13: 'Dreizehntel', 14: 'Vierzehntel', 15: 'Fünfzehntel', 16: 'Sechzehntel' }
export const wortVon = ([z, n]: B) => `${ZAHLEN[z]} ${NAMEN[n]}`
function sprechen(): Aufgabe[] {
  const baue = ([z, n]: B, s: Schwierigkeit) => bruchA({
    id: `${z}-${n}`, vorlage: 'bruch-sprechen', stufe: 1, schwierigkeit: s, frage: `Schreibe «${wortVon([z, n])}» als Bruch.`, merke: 'Zuerst hörst du den Zähler, dann den Nenner.',
    hinweise: ['Lies die zwei Wörter einzeln. Was sagt das erste, was das zweite?', 'Das erste Wort ist der Zähler. Das zweite Wort nennt den Nenner.', `«${NAMEN[n]}» heisst: Das Ganze hat ${n} gleich grosse Teile.`],
  }, [z, n], `«${ZAHLEN[z]}» steht oben, «${NAMEN[n]}» heisst unten ${n}: ${F(z, n)}.`, {
    zaehler: 'Der Nenner stimmt. Das erste Wort sagt dir den Zähler.', nenner: 'Der Zähler stimmt. Das zweite Wort sagt dir den Nenner.', beide: 'Das erste Wort gehört nach oben, das zweite nach unten.', gleichwertig: 'Der Bruch ist gleich gross. Schreibe aber genau die Zahlen, die du hörst.',
  })
  const l = (von: number, bis: number) => { const r: B[] = []; for (let n = von; n <= bis; n++) for (let z = 1; z < n && z <= 12; z++) r.push([z, n]); return r }
  return [...streuen(l(7, 10), 18).map((b) => baue(b, 2)), ...streuen(l(11, 16), 24).map((b) => baue(b, 3))]
}

/* ---------- Level 2: Welche Zahl liegt dazwischen? ---------- */
function dazwischen(): Aufgabe[] {
  const aus: Aufgabe[] = []
  const nenner: [number, number][] = []
  for (let n = 7; n <= 12; n++) for (let x = 2; x < n - 1; x++) nenner.push([x, n])
  streuen(nenner, 24).forEach(([x, n], i) => {
    const auf = i % 2 === 0, [l, r] = auf ? [x - 1, x + 1] : [x + 1, x - 1], z = auf ? '<' : '>'
    aus.push(zahlA({
      id: `${auf ? 'auf' : 'ab'}-${x}-${n}`, vorlage: 'bruch-vergleichen', stufe: 2, schwierigkeit: 3, frage: `Welche Zahl passt? ${F(l, n)} ${z} ${F('?', n)} ${z} ${F(r, n)}`, merke: 'Gleicher Nenner: Der grössere Zähler gehört zum grösseren Bruch.',
      hinweise: ['Der gesuchte Bruch liegt zwischen den beiden anderen. Was ist bei allen gleich?', 'Die Nenner sind gleich. Vergleiche nur die Zähler.', `Der Zähler liegt zwischen ${Math.min(l, r)} und ${Math.max(l, r)}.`],
    }, x, 'Zähler:', `${x} liegt zwischen ${Math.min(l, r)} und ${Math.max(l, r)}.`, 'Der Bruch muss zwischen den beiden anderen liegen. Vergleiche die Zähler.',
    [{ wert: l, text: `Dann wäre der Bruch gleich gross wie ${F(l, n)}.` }, { wert: r, text: `Dann wäre der Bruch gleich gross wie ${F(r, n)}.` }]))
  })
  const zaehler: [number, number][] = []
  for (let n = 4; n <= 12; n++) for (const z of [1, 2, 3, 5]) if (z < n - 1) zaehler.push([z, n])
  streuen(zaehler, 24).forEach(([z, n], i) => {
    const auf = i % 2 === 0, [l, r] = auf ? [n + 1, n - 1] : [n - 1, n + 1], v = auf ? '<' : '>'
    aus.push(zahlA({
      id: `${auf ? 'auf' : 'ab'}-${z}-${n}`, vorlage: 'bruch-vergleichen-zaehler', stufe: 2, schwierigkeit: 3, frage: `Welche Zahl passt? ${F(z, l)} ${v} ${F(z, '?')} ${v} ${F(z, r)}`, merke: 'Gleicher Zähler: Der grössere Nenner gehört zum kleineren Bruch.',
      hinweise: ['Der gesuchte Bruch liegt zwischen den beiden anderen. Was ist bei allen gleich?', 'Die Zähler sind gleich. Vergleiche, wie gross die Teile sind.', `Der Nenner liegt zwischen ${n - 1} und ${n + 1}.`],
    }, n, 'Nenner:', `${n} liegt zwischen ${n - 1} und ${n + 1}.`, 'Der Bruch muss zwischen den beiden anderen liegen. Vergleiche die Nenner.',
    [{ wert: l, text: `Dann wäre der Bruch gleich gross wie ${F(z, l)}.` }, { wert: r, text: `Dann wäre der Bruch gleich gross wie ${F(z, r)}.` }]))
  })
  return aus
}

/* ---------- Level 3: gleichwertig über den gekürzten Bruch ---------- */
function gleichwertig(): Aufgabe[] {
  const l: { b: B; g: number; h: number }[] = []
  for (const b of echte(2, 7)) for (let g = 2; g <= 6; g++) for (let h = 2; h <= 6; h++) if (g % h && h % g && b[1] * Math.max(g, h) <= 36) l.push({ b, g, h })
  return streuen(l, 36).map(({ b, g, h }) => {
    const [p, N]: [B, number] = [[b[0] * g, b[1] * g], b[1] * h], r = b[0] * h
    return zahlA({
      id: `${p[0]}-${p[1]}-${N}`, vorlage: 'gleichwertig', stufe: 3, schwierigkeit: 3, frage: `Diese Brüche sind gleichwertig: ${f(p)} = ${F('?', N)}. ${LUECKE}`, merke: 'Kürze zuerst. Dann erweitere auf den neuen Nenner.',
      hinweise: ['Von einem Nenner zum anderen geht es hier nicht direkt. Kannst du den ersten Bruch einfacher schreiben?', 'Kürze zuerst so weit wie möglich. Erweitere dann auf den neuen Nenner.', `Teile ${p[0]} und ${p[1]} durch ${g}.`],
    }, r, 'Zähler:', `${f(p)} = ${f(b)} = ${F(r, N)}`, `Kürze zuerst ${f(p)}. Erweitere dann auf den Nenner ${N}.`,
    [{ wert: p[0] + N - p[1], text: 'Du hast oben und unten gleich viel dazugezählt oder weggenommen. So ändert sich der Bruch.' }, { wert: p[0], text: 'Der Nenner ist anders. Dann muss auch der Zähler anders sein.' }, { wert: b[0], text: `Das ist der Zähler des gekürzten Bruchs. Erweitere ihn noch auf den Nenner ${N}.` }])
  })
}

/* ---------- Level 4: die grösste oder kleinste Zahl, die passt ---------- */
function grenze(): Aufgabe[] {
  const l: { b: B; m: number }[] = []
  for (const b of echte(3, 8)) for (let m = 2; m <= 5; m++) if (b[1] * m <= 30) l.push({ b, m })
  return streuen(l, 36).flatMap(({ b, m }, i) => {
    const N = b[1] * m, g = b[0] * m, kleiner = i % 2 === 0, r = kleiner ? g - 1 : g + 1
    if (r < 1) return []
    return [zahlA({
      id: `${kleiner ? 'kleiner' : 'groesser'}-${b[0]}-${b[1]}-${N}`, vorlage: 'bruch-vergleichen-verschieden', stufe: 4, schwierigkeit: 3,
      frage: `${F('?', N)} ist ${kleiner ? 'kleiner' : 'grösser'} als ${f(b)}. Welches ist die ${kleiner ? 'grösste' : 'kleinste'} ganze Zahl, die an die Stelle des Fragezeichens passt?`, merke: 'Mache zuerst die Nenner gleich. Dann vergleiche die Zähler.',
      hinweise: ['Kannst du beide Brüche mit demselben Nenner schreiben?', 'Mache die Nenner gleich. Vergleiche dann nur die Zähler.', `Erweitere ${f(b)} auf den Nenner ${N}: Rechne oben und unten mal ${m}.`],
    }, r, 'Zähler:', `${f(b)} = ${F(g, N)}. ${F(r, N)} ist der nächste ${kleiner ? 'kleinere' : 'grössere'} Bruch.`, `Schreibe ${f(b)} mit dem Nenner ${N}. Suche dann den Zähler gleich ${kleiner ? 'darunter' : 'darüber'}.`,
    [{ wert: g, text: 'Dann sind beide Brüche gleich gross.' }, { wert: b[0], text: 'Die Nenner sind verschieden. Du kannst die Zähler noch nicht vergleichen.' }])]
  })
}

/* ---------- Level 5: rechnen und ganz kürzen ---------- */
function rechnenKuerzen(): Aufgabe[] {
  const l: { p: B; q: B; N: number; s: number }[] = []
  for (const p of echte(3, 12)) for (const q of echte(3, 12)) {
    const N = kgv(p[1], q[1]), s = (p[0] * N) / p[1] + (q[0] * N) / q[1]
    if (N <= 30 && s < N && ggt(s, N) > 1) l.push({ p, q, N, s })
  }
  const baue = (s: Schwierigkeit) => ({ p, q, N, s: summe }: (typeof l)[number]) => {
    const g = ggt(summe, N), e = kurz([summe, N]), gleich = p[1] === q[1]
    return bruchA({
      id: `${p.join('-')}-${q.join('-')}`, vorlage: 'ergebnis-kuerzen', stufe: 5, schwierigkeit: s, frage: `Rechne ${f(p)} + ${f(q)}. Schreibe das Ergebnis als Bruch und kürze so weit wie möglich.`, merke: 'Zuerst rechnen, dann prüfen: Kann ich noch kürzen?',
      hinweise: ['Schau zuerst auf die Nenner. Sind sie gleich?', gleich ? 'Die Nenner sind gleich. Zähle die Zähler zusammen. Kürze am Schluss.' : 'Mache zuerst die Nenner gleich. Zähle dann die Zähler zusammen. Kürze am Schluss.', gleich ? `Rechne oben ${p[0]} + ${q[0]}.` : `Der gemeinsame Nenner ist ${N}.`],
    }, e, `${gleich ? '' : `${F((p[0] * N) / p[1], N)} + ${F((q[0] * N) / q[1], N)} = `}${F(summe, N)}. Gekürzt mit ${g}: ${f(e)}.`, {
      zaehler: 'Der Nenner stimmt. Prüfe den Zähler.', nenner: 'Der Zähler stimmt. Prüfe den Nenner.', beide: gleich ? 'Der Nenner bleibt beim Zusammenzählen gleich. Kürze erst am Schluss.' : 'Mache zuerst die Nenner gleich. Kürze erst am Schluss.', gleichwertig: 'Der Wert stimmt. Du kannst aber noch kürzen.',
    })
  }
  const eindeutig = l.filter(({ p, q }) => p[1] < q[1] || (p[1] === q[1] && p[0] <= q[0]))
  return [...streuen(eindeutig.filter((x) => x.p[1] === x.q[1]), 14).map(baue(1)), ...streuen(eindeutig.filter((x) => x.p[1] !== x.q[1] && x.N <= 12), 14).map(baue(2)), ...streuen(eindeutig.filter((x) => x.N > 12), 18).map(baue(3))]
}

/* ---------- Level 6: den Kehrbruch rückwärts denken ---------- */
function kehrRueckwaerts(): Aufgabe[] {
  const l = echte(3, 9).filter((b) => b[0] > 1)
  const vorne = echte(2, 8)
  return streuen(verteilt(l), 24).flatMap((q, i) => {
    const p = vorne[(i * 7 + 3) % vorne.length]
    if (f(p) === f(q)) return []
    return [bruchA({
      id: `${p.join('-')}-${q.join('-')}`, vorlage: 'teilen-kehrbruch-wahl', stufe: 6, schwierigkeit: 3, frage: `Eine Geteilt-Rechnung wurde mit dem Kehrbruch umgeschrieben. Jetzt steht da: ${f(p)} · ${F(q[1], q[0])}. Durch welchen Bruch wurde geteilt?`, merke: 'Geteilt durch einen Bruch heisst mal den Kehrbruch.',
      hinweise: ['Welcher der beiden Brüche wurde beim Umschreiben verändert?', 'Der zweite Bruch wurde umgedreht. Drehe ihn zurück.', `Bei ${F(q[1], q[0])} kommt die ${q[1]} wieder nach unten.`],
    }, q, `${f(p)} : ${f(q)} = ${f(p)} ⋅ ${F(q[1], q[0])}`, { zaehler: 'Der Nenner stimmt. Prüfe den Zähler.', nenner: 'Der Zähler stimmt. Prüfe den Nenner.', beide: 'Nur der zweite Bruch wurde umgedreht. Drehe ihn zurück.', gleichwertig: 'Der Bruch ist gleich gross. Drehe aber genau den zweiten Bruch um.' })]
  }).map((a) => ({ ...a, eingabe: { ...a.eingabe!, rueck: { ...a.eingabe!.rueck, vertauscht: 'Das ist schon der Kehrbruch. Wie sah der Bruch vorher aus?' } } }))
}

/* ---------- Level 7: Geschichten ohne Signalwort ---------- */
type Zeichen = '+' | '−' | '·' | ':'
const GESCHICHTEN: Record<Zeichen, { zahlen: [B, B][]; texte: ((a: string, b: string) => string)[] }> = {
  ':': { zahlen: [[[3, 4], [1, 8]], [[4, 5], [1, 10]], [[2, 3], [1, 6]], [[5, 6], [1, 12]], [[7, 8], [1, 8]], [[9, 10], [1, 10]]], texte: [(a, b) => `Mia hat ${a} Liter Saft. In ein Glas passt ${b} Liter. Wie viele Gläser kann Mia füllen?`, (a, b) => `Ein Brett ist ${a} Meter lang. Ben sägt es in Stücke von ${b} Meter Länge. Wie viele Stücke bekommt Ben?`] },
  '·': { zahlen: [[[3, 4], [1, 3]], [[5, 6], [1, 2]], [[2, 3], [3, 4]], [[4, 5], [1, 4]], [[5, 8], [2, 5]], [[7, 8], [1, 3]]], texte: [(a, b) => `Von einer Pizza sind noch ${a} da. Lea nimmt sich ${b} davon. Welchen Teil der ganzen Pizza nimmt Lea?`, (a, b) => `In einem Garten sind ${a} der Fläche Wiese. Auf ${b} dieser Wiese stehen Bäume. Auf welchem Teil des Gartens stehen Bäume?`] },
  '−': { zahlen: [[[3, 4], [1, 3]], [[5, 6], [1, 4]], [[7, 8], [1, 2]], [[4, 5], [1, 3]], [[2, 3], [1, 4]], [[9, 10], [2, 5]]], texte: [(a, b) => `Ein Band ist ${a} Meter lang. Elin schneidet ${b} Meter ab. Wie lang ist das Band jetzt?`, (a, b) => `In einer Flasche sind ${a} Liter Wasser. Noah trinkt ${b} Liter. Wie viel Wasser bleibt in der Flasche?`] },
  '+': { zahlen: [[[3, 4], [1, 2]], [[2, 5], [3, 10]], [[5, 8], [1, 4]], [[2, 3], [1, 6]], [[4, 5], [1, 2]], [[3, 8], [1, 4]]], texte: [(a, b) => `Jonas geht ${a} Kilometer zur Schule und danach ${b} Kilometer zum Training. Wie weit geht Jonas im Ganzen?`, (a, b) => `Lea giesst ${a} Liter Wasser und ${b} Liter Sirup in einen Krug. Wie viel Getränk ist im Krug?`] },
}
export const PASSIERT: Record<Zeichen, string> = { ':': 'Man schaut, wie oft etwas hineinpasst.', '·': 'Man nimmt einen Teil von einem Teil.', '−': 'Es wird etwas weggenommen.', '+': 'Es kommt etwas dazu.' }
const NICHT: Record<Zeichen, string> = { ':': 'Geteilt passt, wenn man schaut, wie oft etwas hineinpasst.', '·': 'Mal passt, wenn man einen Teil von einem Teil nimmt.', '−': 'Minus passt, wenn etwas weggenommen wird.', '+': 'Plus passt, wenn etwas dazukommt.' }
const ART: Record<Zeichen, string> = { ':': 'geteilt', '·': 'mal', '−': 'minus', '+': 'plus' }
function geschichten(): Aufgabe[] {
  return (['·', ':', '−', '+'] as Zeichen[]).flatMap((z) => GESCHICHTEN[z].zahlen.flatMap(([a, b], i): Aufgabe[] => {
    const re = (v: Zeichen, x = a, y = b) => (v === '·' ? `${f(y)} · ${f(x)}` : `${f(x)} ${v} ${f(y)}`)
    const falsch: AufgabeAntwort[] = z === ':'
      ? [{ text: re('·'), feedback: NICHT['·'] }, { text: re('−'), feedback: NICHT['−'] }, { text: re(':', b, a), feedback: 'Vorne steht das, was aufgeteilt wird.' }]
      : (['·', ':', '−', '+'] as Zeichen[]).filter((v) => v !== z).map((v) => ({ text: re(v), feedback: v === '−' && z === '·' ? 'Der zweite Bruch ist nur ein Teil vom Rest, nicht vom Ganzen. Darum passt minus nicht.' : NICHT[v] }))
    return [{
      ...basis({
        id: `${ART[z]}-${i}`, vorlage: 'rechenart-erkennen', stufe: 7, schwierigkeit: 3, frage: `${GESCHICHTEN[z].texte[i % 2](f(a), f(b))} Welche Rechnung passt?`, merke: 'Stell dir die Geschichte vor. Was passiert mit der Menge?',
        hinweise: ['Stell dir die Geschichte vor. Was passiert?', 'Kommt etwas dazu, geht etwas weg, nimmt man einen Teil davon oder schaut man, wie oft etwas hineinpasst?', 'Denk dir einfache Zahlen aus: Erzähle die Geschichte mit 6 und 2. Wie rechnest du dann?'],
      }), mischen: true, antworten: [{ text: re(z), feedback: `${PASSIERT[z]} Das ist ${ART[z]}.` }, ...falsch],
    }]
  }))
}

/* ---------- Level 7: den Fehler verbessern ---------- */
export const DENKFEHLER: Record<string, string> = { plus: 'Die Nenner wurden zusammengezählt.', mal: 'Unten wurde nicht mal gerechnet.', geteilt: 'Der zweite Bruch wurde nicht umgedreht.' }
function verbessern(): Aufgabe[] {
  const WER = ['Mia', 'Ben', 'Lea', 'Noah']
  const paare = verteilt(echte(2, 8)).flatMap((p, i, l) => l.filter((_, k) => (k * 5 + i * 3) % 4 === 0).map((q): [B, B] => [p, q])).filter(([p, q]) => p[1] !== q[1])
  const plus = streuen(paare.filter(([p, q]) => kgv(p[1], q[1]) <= 24 && p[0] / p[1] + q[0] / q[1] < 1), 10)
  const mal = streuen(paare.filter(([p, q]) => p[0] * q[0] > 1 && p[0] * q[0] !== p[1] && p[1] * q[1] <= 40), 10)
  const teilen = streuen(paare.filter(([p, q]) => q[0] > 1 && p[1] * q[0] <= 24 && p[0] * q[1] <= 30 && (p[0] * q[1]) % (p[1] * q[0]) !== 0), 10)
  const baue = (art: 'plus' | 'mal' | 'geteilt', z: string, tipp: string, hinweis: (p: B, q: B) => string, rechne: (p: B, q: B) => { falsch: B; roh: B; weg: string }) => ([p, q]: [B, B], i: number): Aufgabe => {
    const wer = WER[i % 4], { falsch, roh, weg } = rechne(p, q), e = kurz(roh)
    return bruchA({
      id: `${art}-${p.join('-')}-${q.join('-')}`, vorlage: 'fehler-finden', stufe: 7, schwierigkeit: 3, frage: `${wer} rechnet: ${f(p)} ${z} ${f(q)} = ${f(falsch)}. Das ist falsch. Schreibe das richtige Ergebnis. Kürze, wenn es geht.`, merke: 'Plus braucht gleiche Nenner. Mal rechnet oben und unten. Geteilt braucht den Kehrbruch.',
      hinweise: ['Schau auf das Rechenzeichen. Was musst du bei dieser Rechenart beachten?', tipp, hinweis(p, q)],
    }, e, `${weg}${f(e) === f(roh) ? '' : ` = ${f(e)}`}`, { zaehler: 'Der Nenner stimmt. Prüfe den Zähler.', nenner: 'Der Zähler stimmt. Prüfe den Nenner.', beide: tipp, gleichwertig: 'Der Wert stimmt. Du kannst aber noch kürzen.' })
  }
  return [
    ...plus.map(baue('plus', '+', 'Mache zuerst die Nenner gleich. Zähle dann nur die Zähler zusammen.', (p, q) => `Der gemeinsame Nenner ist ${kgv(p[1], q[1])}.`, (p, q) => { const N = kgv(p[1], q[1]), a = (p[0] * N) / p[1], b = (q[0] * N) / q[1]; return { falsch: [p[0] + q[0], p[1] + q[1]], roh: [a + b, N], weg: `${F(a, N)} + ${F(b, N)} = ${F(a + b, N)}` } })),
    ...mal.map(baue('mal', '·', 'Rechne oben mal oben und unten mal unten.', (p, q) => `Unten rechnest du ${p[1]} · ${q[1]}.`, (p, q) => ({ falsch: [p[0] * q[0], p[1]], roh: [p[0] * q[0], p[1] * q[1]], weg: `${f(p)} ⋅ ${f(q)} = ${F(p[0] * q[0], p[1] * q[1])}` }))),
    ...teilen.map(baue('geteilt', ':', 'Drehe den zweiten Bruch um. Rechne dann mal.', (_, q) => `Aus ${f(q)} wird ${F(q[1], q[0])}.`, (p, q) => ({ falsch: [p[0] * q[0], p[1] * q[1]], roh: [p[0] * q[1], p[1] * q[0]], weg: `${f(p)} ⋅ ${F(q[1], q[0])} = ${F(p[0] * q[1], p[1] * q[0])}` }))),
  ]
}

/* ---------- Level 7: Prozent ---------- */
function prozent(): Aufgabe[] {
  const l: { b: B; g: number }[] = []
  for (const b of [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]] as B[]) for (const g of [3, 6, 7, 9]) if (b[1] * g <= 60) l.push({ b, g })
  const zuProzent = streuen(l, 24).map(({ b, g }) => {
    const p: B = [b[0] * g, b[1] * g], m = 100 / b[1], r = b[0] * m
    return zahlA({
      id: `kuerzen-${p.join('-')}`, vorlage: 'bruch-dezimal-prozent', stufe: 7, schwierigkeit: 3, frage: `Wie viel Prozent sind ${f(p)}?`, merke: 'Prozent heisst Hundertstel. Kürze zuerst, wenn der Nenner nicht zu 100 passt.',
      hinweise: ['Passt der Nenner zu Hundertsteln? Schreibe den Bruch sonst zuerst einfacher.', 'Kürze zuerst. Erweitere dann auf Hundertstel.', `Teile ${p[0]} und ${p[1]} durch ${g}.`],
    }, r, 'Prozent:', `${f(p)} = ${f(b)} = ${F(r, 100)} = ${r} %`, `Kürze zuerst ${f(p)}. Erweitere dann auf Hundertstel.`,
    [{ wert: p[0], text: 'Der Zähler allein sagt noch nicht, wie viel Prozent es sind. Der Nenner muss 100 sein.' }, { wert: 100 - r, text: 'So viel fehlt noch bis zum Ganzen.' }])
  })
  const zuBruch = streuen(verteilt([20, 25, 50].flatMap((n) => echte(n, n))), 18).map((b) => {
    const m = 100 / b[1], h = b[0] * m
    return bruchA({
      id: `bruch-${h}`, vorlage: 'bruch-dezimal-prozent', stufe: 7, schwierigkeit: 3, frage: `Schreibe ${h} % als Bruch. Kürze so weit wie möglich.`, merke: 'Prozent heisst Hundertstel.',
      hinweise: ['Was bedeutet Prozent?', 'Prozent heisst Hundertstel. Schreibe zuerst einen Bruch mit dem Nenner 100. Kürze dann.', `Beginne mit ${F(h, 100)}.`],
    }, b, `${h} % = ${F(h, 100)} = ${f(b)}`, { zaehler: 'Der Nenner stimmt. Prüfe den Zähler.', nenner: 'Der Zähler stimmt. Prüfe den Nenner.', beide: 'Beginne mit Hundertsteln. Teile dann oben und unten durch dieselbe Zahl.', gleichwertig: 'Der Wert stimmt. Du kannst aber noch kürzen.' })
  })
  return [...zuProzent, ...zuBruch]
}

export const bruchDazuAufgaben = (): Aufgabe[] => [...sprechen(), ...dazwischen(), ...gleichwertig(), ...grenze(), ...rechnenKuerzen(), ...kehrRueckwaerts(), ...geschichten(), ...verbessern(), ...prozent()]
