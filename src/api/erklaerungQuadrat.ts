/* Mitmach-Erklärungen für die Lektion «Quadratische Muster» (tv-6-1, tv-6-6, tv-6-8, tv-6-7).
   Die Zahlen der gelösten Aufgabe stehen in ihrer Kennung (siehe vorlagenQuadrat6.ts). Am Ende kommt eine neue Aufgabe mit neuen Zahlen. */
import type { Aufgabe } from './types'
import type { ErkBild, ErkKarte } from './erklaerungAufgabe'
import { fq, qt } from './quadrat'

type Extra = Partial<Pick<ErkKarte, 'tippenRand' | 'wahl' | 'neu'>>
function zahl(titel: string, auftrag: string, label: string, r: number, tipp: string, weg: string, bild: ErkBild | null = null, x: Extra = {}): ErkKarte {
  return { titel, auftrag, bild, label, art: 'zahl', richtig: String(r), tipp, loesung: weg, lob: weg, ...x }
}
function term(titel: string, auftrag: string, r: string, tipp: string, bild: ErkBild | null = null, x: Extra = {}): ErkKarte {
  return { titel, auftrag, bild, label: 'Term:', art: 'term', richtig: r, tipp, loesung: `Der Term ist ${r}.`, lob: `${r} passt.`, ...x }
}
function wahl(titel: string, auftrag: string, r: string, andere: string[], tipp: string, weg: string, bild: ErkBild | null = null, x: Extra = {}): ErkKarte {
  /* Die richtige Antwort steht nicht immer an derselben Stelle */
  const l = [r, ...andere]
  const dreh = (auftrag.length + r.length) % l.length
  return { titel, auftrag, bild, label: '', art: 'wahl', wahl: l.map((_, i) => l[(i + dreh) % l.length]), richtig: r, tipp, loesung: weg, lob: weg, ...x }
}
const q = (...seiten: number[]): ErkBild => ({ art: 'quadrat', seiten })
const zb = (m: number, z: number): ErkBild => ({ art: 'zusatz', m, z })
const reihe = (zahlen: (number | null)[], namen?: string[]): ErkBild => ({ art: 'zahlen', zahlen, namen })
const JETZT = 'Jetzt du'
/** «1 Punkt», «2 Punkte»; Plättchen bleibt in beiden Fällen gleich */
const pk = (n: number) => (n === 1 ? '1 Punkt' : `${n} Punkte`)
const zr = (z: number) => (z === 1 ? '1 Zusatzreihe' : `${z} Zusatzreihen`)
const NEU = { neu: true }
const plus = (c: number) => (c < 0 ? `− ${-c}` : `+ ${c}`)
const diffs = (w: number[]) => w.slice(1).map((x, i) => x - w[i])

/* Ein Quadrat zählen */
function zaehlen(m: number, ding: string): ErkKarte[] {
  const n = m + 2
  return [
    zahl('Eine Reihe', `Wie viele ${ding} sind in einer Reihe?`, `${ding}:`, m, `Zähle nur die oberste Reihe.`, `In einer Reihe sind ${m}.`, q(m)),
    zahl('Wie viele Reihen?', `Wie viele Reihen hat das Quadrat?`, 'Reihen:', m, `Zähle von oben nach unten.`, `Es sind ${m} Reihen.`, q(m)),
    zahl('Alle zusammen', `Es sind ${m} Reihen mit je ${m}. Wie viele ${ding} sind es?`, `${ding}:`, m * m, `Rechne ${m} mal ${m}.`, `${m} ⋅ ${m} = ${m * m}`, q(m)),
    zahl(JETZT, `Ein neues Quadrat hat ${n} Reihen mit je ${n} ${ding}. Wie viele sind es?`, `${ding}:`, n * n, `Reihen mal ${ding} pro Reihe.`, `${n} ⋅ ${n} = ${n * n}`, null, NEU),
  ]
}
/* Der Rand: alles minus das Innere */
function rand(n: number, ding: string): ErkKarte[] {
  const i = n - 2
  const n2 = n + 2
  return [
    zahl('Alle zusammen', `Der Raum hat ${n} Reihen mit je ${n} ${ding}. Wie viele sind es?`, `${ding}:`, n * n, `Rechne ${n} mal ${n}.`, `${n} ⋅ ${n} = ${n * n}`, q(n)),
    zahl('Das Innere', `Ohne den Rand bleibt ein kleineres Quadrat mit ${i} Reihen. Wie viele ${ding} hat es?`, `${ding}:`, i * i, `Es sind ${i} Reihen mit je ${i}.`, `${i} ⋅ ${i} = ${i * i}`, q(i)),
    zahl('Der Rand', `Wie viele ${ding} liegen am Rand?`, `Rand:`, n * n - i * i, `Nimm vom ganzen Quadrat (${n * n}) das Innere (${i * i}) weg.`, `${n * n} − ${i * i} = ${n * n - i * i}`, q(n)),
    zahl(JETZT, `Ein Raum hat ${n2} Reihen mit je ${n2} ${ding}. Wie viele liegen am Rand?`, 'Rand:', n2 * n2 - n * n, `Zuerst alle, dann das Innere abziehen.`, `${n2 * n2} − ${n * n} = ${n2 * n2 - n * n}`, null, NEU),
  ]
}
/* Zuwachs zwischen zwei Figuren aus dem Term */
function zuwachsTerm(k: number, c: number, n: number): ErkKarte[] {
  const a = fq(k, c, n), b = fq(k, c, n + 1), a2 = fq(k, c, n + 2), b2 = fq(k, c, n + 3)
  const t = qt(k, c)
  return [
    zahl('Die kleinere Figur', `Figur n hat ${t} Punkte. Wie viele Punkte hat Figur ${n}?`, 'Punkte:', a, `Setze ${n} für n ein. Zuerst ${n} mal ${n}.`, `Figur ${n}: ${a} Punkte.`),
    zahl('Die grössere Figur', `Und wie viele Punkte hat Figur ${n + 1}?`, 'Punkte:', b, `Setze ${n + 1} für n ein.`, `Figur ${n + 1}: ${b} Punkte.`),
    zahl('Was kommt dazu?', `Figur ${n}: ${a} Punkte. Figur ${n + 1}: ${b} Punkte. Wie viele kommen dazu?`, 'Zuwachs:', b - a, `Ziehe die kleinere Zahl von der grösseren ab.`, `${b} − ${a} = ${b - a}`),
    zahl(JETZT, `Figur n hat ${t} Punkte. Wie viele kommen von Figur ${n + 2} zu Figur ${n + 3} dazu?`, 'Zuwachs:', b2 - a2, `Rechne beide Figuren aus und ziehe ab.`, `${b2} − ${a2} = ${b2 - a2}`, null, NEU),
  ]
}
/* Die Zuwächse selbst wachsen gleichmässig */
function zuwachsFolge(z1: number, d: number, j: number): ErkKarte[] {
  const z = z1 + (j - 1) * d
  const w = [z1, z1 + d, z1 + 2 * d]
  const namen = w.map((_, i) => `Zuwachs ${i + 1}`)
  const e1 = z1 + 1, e2 = d + 1, z2 = e1 + (j - 1) * e2
  return [
    zahl('Wie stark wächst der Zuwachs?', `Die Zuwächse sind ${w.join(', ')}. Um wie viel wird der Zuwachs jedes Mal grösser?`, 'Grösser um:', d, `Ziehe den ersten Zuwachs vom zweiten ab.`, `${w[1]} − ${w[0]} = ${d}`, reihe(w, namen)),
    zahl('Wie viele Schritte?', `Du bist beim 1. Zuwachs. Wie viele Schritte sind es bis zum ${j}. Zuwachs?`, 'Schritte:', j - 1, `Vom 1. zum 2. ist es 1 Schritt.`, `${j} − 1 = ${j - 1} Schritte.`, reihe([...w, null], [...namen, `Zuwachs ${j}`])),
    zahl('Ausrechnen', `${j - 1} Schritte mit je ${d} dazu. Wie gross ist der ${j}. Zuwachs?`, 'Zuwachs:', z, `Starte bei ${z1} und rechne ${j - 1} mal ${d} dazu.`, `${z1} + ${j - 1} ⋅ ${d} = ${z}`),
    zahl(JETZT, `Die Zuwächse sind ${[e1, e1 + e2, e1 + 2 * e2].join(', ')}. Wie gross ist der ${j}. Zuwachs?`, 'Zuwachs:', z2, `Wie viel wächst er jedes Mal? Und wie viele Schritte sind es?`, `${e1} + ${j - 1} ⋅ ${e2} = ${z2}`, null, NEU),
  ]
}
/* Zahl in den Term kn²+c einsetzen */
function einsetzen(k: number, c: number, m: number, ding: string): ErkKarte[] {
  const t = qt(k, c)
  const n2 = m + 2
  const l: ErkKarte[] = [zahl('Reihen', `Für Figur ${m} ist n = ${m}. Wie viele Reihen hat das Quadrat n²?`, 'Reihen:', m, `In n² ist n die Zahl der Reihen.`, `n = ${m}: ${m} Reihen.`), zahl('Zuerst das Quadrat', `Figur n hat ${t} ${ding}. Du suchst Figur ${m}. Wie viel ist ${m} mal ${m}?`, 'Ergebnis:', m * m, `${m} Reihen mit je ${m}.`, `${m} ⋅ ${m} = ${m * m}`, m <= 8 ? q(m) : null)]
  if (k !== 1) l.push(zahl('Die Zahl vor n²', `${t} heisst: ${k} Quadrate. Wie viel ist ${k} mal ${m * m}?`, 'Ergebnis:', k * m * m, `Zähle ${m * m} genau ${k}-mal zusammen.`, `${k} ⋅ ${m * m} = ${k * m * m}`))
  if (c !== 0) l.push(zahl(c > 0 ? 'Dazu' : 'Weg', `${c > 0 ? `Dazu kommen ${c}` : `Davon gehen ${-c} weg`}. Wie viele ${ding} hat Figur ${m}?`, `${ding}:`, fq(k, c, m), `Rechne ${k * m * m} ${plus(c)}.`, `${k * m * m} ${plus(c)} = ${fq(k, c, m)}`))
  if (k === 1 && c === 0) l.push(zahl('Fertig', `Wie viele ${ding} hat also Figur ${m}?`, `${ding}:`, m * m, `Figur n hat n² ${ding}.`, `Figur ${m}: ${m * m} ${ding}.`))
  l.push(zahl(JETZT, `Figur n hat ${t} ${ding}. Wie viele hat Figur ${n2}?`, `${ding}:`, fq(k, c, n2), `Zuerst ${n2} mal ${n2}.`, `Figur ${n2}: ${fq(k, c, n2)}`, null, NEU))
  return l
}
/* Term wählen und schreiben (Beschreibung in Worten) */
function termWort(k: number, c: number): ErkKarte[] {
  const k2 = (k % 3) + 1, c2 = (c + 2) % 4
  const beschr = (a: number, b: number) => `${a === 1 ? 'ein Quadrat' : `${a} Quadrate`} mit je n Punkten pro Seite${b ? ` und ${b === 1 ? '1 einzelner Punkt' : `${b} einzelne Punkte`}` : ''}`
  const l: ErkKarte[] = [
    zahl('Ein Beispiel', `Ein Quadrat hat n Punkte pro Seite. Wie viele Punkte hat es, wenn n = 3 ist?`, 'Punkte:', 9, `Es sind 3 Reihen mit je 3.`, `3 ⋅ 3 = 9`, q(3)),
    wahl('Mit n', `Welcher Term passt zu einem Quadrat mit n Punkten pro Seite?`, 'n²', ['2n', 'n+2', '4n'], `Zwei Seiten: Reihen und Punkte pro Reihe sind beide n. Prüfe mit n = 3.`, `n Reihen mit je n Punkten: n².`, q(3)),
  ]
  if (k === 1 && c === 0) l.push(zahl('Probe', `Wie viele Punkte hat das Quadrat, wenn n = 5 ist?`, 'Punkte:', 25, `Es sind 5 Reihen mit je 5.`, `5 ⋅ 5 = 25`, q(5)))
  else l.push(term('Der ganze Term', `Es gibt ${beschr(k, c)}. Schreibe den Term.`, qt(k, c), `Jedes Quadrat hat n². Zähle die Quadrate und die einzelnen Punkte.`))
  l.push(term(JETZT, `Jetzt sind es ${beschr(k2, c2)}. Schreibe den Term.`, qt(k2, c2), `Wie viele Quadrate? Wie viele einzelne Punkte?`, null, NEU))
  return l
}
/* Term aus den Zahlen der Figuren */
function termFolge(k: number, c: number, start: number): ErkKarte[] {
  const figuren = [start, start + 1, start + 2]
  const w = figuren.map((n) => fq(k, c, n))
  const namen = figuren.map((n) => `Figur ${n}`)
  const zu = diffs(w)
  const k2 = (k % 3) + 1, c2 = c > 0 ? c - 1 : c + 2
  const w2 = [1, 2, 3].map((n) => fq(k2, c2, n))
  return [
    zahl('Wie wächst es?', `Die Zuwächse sind ${zu.join(' und ')}. Um wie viel wird der Zuwachs grösser?`, 'Grösser um:', 2 * k, `Ziehe den ersten Zuwachs vom zweiten ab.`, `${zu[1]} − ${zu[0]} = ${2 * k}`, reihe(w, namen)),
    zahl('Die Zahl vor n²', `Bei n² wird der Zuwachs um 2 grösser. Hier um ${2 * k}. Welche Zahl steht vor n²?`, 'Zahl:', k, `Wie oft passt 2 in ${2 * k}?`, `${2 * k} : 2 = ${k}`),
    ...(c === 0 ? [] : [zahl('Was fehlt noch?', `Figur ${start}: ${k === 1 ? `${start} ⋅ ${start}` : `${k} ⋅ ${start} ⋅ ${start}`} = ${k * start * start}. Die Figur hat aber ${pk(w[0])}. Wie gross ist der Unterschied?`, 'Unterschied:', Math.abs(c), `Ziehe die kleinere Zahl von der grösseren ab.`, c < 0 ? `Es sind ${-c} weniger.` : c === 0 ? `Kein Unterschied.` : `Es sind ${c} mehr.`)]),
    term('Der Term', `Setze alles zusammen: Schreibe den Term.`, qt(k, c), c === 0 ? `Welche Zahl steht vor n²? Es kommt nichts dazu.` : `Die Zahl vor n² ist ${k}. Dann kommt der Unterschied dazu oder weg.`),
    term(JETZT, `Die Figuren 1, 2 und 3 haben ${w2.join(', ')}. Schreibe den Term.`, qt(k2, c2), `Wie stark wächst der Zuwachs? Was bleibt bei Figur 1 übrig?`, reihe(w2, ['Figur 1', 'Figur 2', 'Figur 3']), NEU),
  ]
}
/* Drei Quadrate: Der Zuwachs wird grösser */
function waechst(s: number): ErkKarte[] {
  const a = 2 * s + 1, b = 2 * s + 3, t = s + 3
  return [
    zahl('Der erste Zuwachs', `Tippe im zweiten Quadrat alle neuen Punkte an.`, 'Neue Punkte:', a, `Das kleine hat ${pk(s * s)}, das grosse ${pk((s + 1) ** 2)}.`, `${(s + 1) ** 2} − ${s * s} = ${a}`, q(s, s + 1), { tippenRand: s }),
    zahl('Der zweite Zuwachs', `Und wie viele kommen beim dritten Quadrat dazu?`, 'Neue Punkte:', b, `Ein Quadrat hat ${(s + 1) ** 2} Punkte, das nächste ${(s + 2) ** 2}.`, `${(s + 2) ** 2} − ${(s + 1) ** 2} = ${b}`, q(s + 1, s + 2)),
    wahl('Wie wächst die Folge?', `Zuerst ${a}, dann ${b} neue Punkte.`, 'Der Zuwachs wird grösser.', ['Der Zuwachs bleibt gleich.', 'Der Zuwachs wird kleiner.', 'Der Zuwachs wechselt hin und her.'], `Vergleiche die beiden Zahlen.`, `${b} ist grösser als ${a}: Der Zuwachs wird grösser.`),
    zahl(JETZT, `Ein Quadrat hat ${t} Punkte pro Seite. Wie viele kommen bis zum nächsten dazu?`, 'Neue Punkte:', 2 * t + 1, `Zwei Quadrate ausrechnen und abziehen.`, `${(t + 1) ** 2} − ${t * t} = ${2 * t + 1}`, null, NEU),
  ]
}
/* Eine gleichmässig wachsende Reihe gegen die Quadratzahlen */
function gleichmaessig(start: number, d: number): ErkKarte[] {
  const w = [0, 1, 2, 3].map((i) => start + i * d)
  const namen = ['1. Zahl', '2. Zahl', '3. Zahl', '4. Zahl']
  const e = d + 1 === 5 ? d + 2 : d + 1
  const w2 = [0, 1, 2, 3].map((i) => start + 1 + i * e)
  return [
    zahl('Erster Zuwachs', `Rechne: 2. Zahl minus 1. Zahl.`, 'Zuwachs:', d, `${w[1]} minus ${w[0]}.`, `${w[1]} − ${w[0]} = ${d}`, reihe(w, namen)),
    zahl('Zweiter Zuwachs', `Und 3. Zahl minus 2. Zahl?`, 'Zuwachs:', d, `${w[2]} minus ${w[1]}.`, `${w[2]} − ${w[1]} = ${d}`, reihe(w, namen)),
    zahl('Vergleich', `Bei 1, 4, 9, 16 ist der zweite Zuwachs 9 − 4. Wie gross ist er?`, 'Zuwachs:', 5, `Rechne 9 minus 4.`, `9 − 4 = 5 (der erste war 3).`, reihe([1, 4, 9, 16], namen)),
    wahl('Welche wächst gleichmässig?', `Vergleiche die beiden Reihen.`, `${w.join(', ')}: immer gleich viel`, ['1, 4, 9, 16: immer gleich viel', 'Beide: immer gleich viel', 'Keine: nie gleich viel'], `Gleichmässig heisst: Jedes Mal kommt dasselbe dazu.`, `${w.join(', ')} wächst immer um ${d}.`),
    zahl(JETZT, `Die Reihe ${w2.join(', ')} wächst gleichmässig. Wie viel kommt jedes Mal dazu?`, 'Zuwachs:', e, `Rechne Zahl minus Nachbarzahl.`, `${w2[1]} − ${w2[0]} = ${e}`, null, NEU),
  ]
}
/* Nächster Zuwachs einer quadratischen Folge */
function naechsterZuwachs(k: number, c: number): ErkKarte[] {
  const w = [2, 3, 4, 5].map((n) => fq(k, c, n))
  const zu = diffs(w)
  const z = fq(k, c, 6) - fq(k, c, 5)
  const k2 = (k % 3) + 1
  const w2 = [2, 3, 4, 5].map((n) => fq(k2, c, n))
  const namen = ['1. Zahl', '2. Zahl', '3. Zahl', '4. Zahl']
  return [
    zahl('Der erste Zuwachs', `Die Folge ist ${w.join(', ')}. Wie viel kommt von der 1. zur 2. Zahl dazu?`, 'Zuwachs:', zu[0], `Ziehe die 1. Zahl von der 2. Zahl ab.`, `${w[1]} − ${w[0]} = ${zu[0]}`, reihe(w, namen)),
    zahl('Er wächst', `Die Zuwächse sind ${zu.join(', ')}. Um wie viel werden sie jedes Mal grösser?`, 'Grösser um:', 2 * k, `Ziehe den ersten Zuwachs vom zweiten ab.`, `${zu[1]} − ${zu[0]} = ${2 * k}`, reihe(w, namen)),
    zahl('Der nächste Zuwachs', `Der letzte Zuwachs war ${zu[2]}. Wie gross ist der nächste?`, 'Zuwachs:', z, `Der Zuwachs wird jedes Mal gleich viel grösser.`, `${zu[2]} + ${2 * k} = ${z}`),
    zahl(JETZT, `Eine Folge: ${w2.join(', ')}. Wie gross ist der nächste Zuwachs?`, 'Zuwachs:', fq(k2, c, 6) - fq(k2, c, 5), `Zuerst die Zuwächse ausrechnen.`, `Der nächste Zuwachs ist ${fq(k2, c, 6) - fq(k2, c, 5)}.`, null, NEU),
  ]
}
/* Zwei Folgen vergleichen (leicht) */
function vergleichLeicht(d: number): ErkKarte[] {
  const a = [1, 2, 3, 4].map((n) => d * n)
  return [
    zahl('Folge A', `Wie viele Plättchen kommen bei Folge A von Figur zu Figur dazu?`, 'Zuwachs:', d, `${a[1]} minus ${a[0]}.`, `Immer ${d}.`, reihe(a)),
    zahl('Folge B', `Wie viele kommen bei den Quadraten von Figur 3 zu Figur 4 dazu?`, 'Zuwachs:', 7, `Figur 3 hat 9, Figur 4 hat 16.`, `16 − 9 = 7`, q(3, 4)),
    wahl('Wer wächst immer schneller?', `Vergleiche: A immer ${d}. B zuerst 3, dann 5, dann 7.`, 'Folge B: Es kommt jedes Mal mehr dazu.', ['Folge A: Sie hat die grösseren Zahlen.', 'Beide gleich schnell.', 'Keine: Beide wachsen gleichmässig.'], `Welcher Zuwachs wird von Figur zu Figur grösser?`, `Bei B wird der Zuwachs immer grösser.`),
    zahl(JETZT, `Eine Folge hat bei Figur n genau ${d + 1}n Plättchen. Wie viele kommen jedes Mal dazu?`, 'Zuwachs:', d + 1, `Rechne Figur 2 minus Figur 1.`, `Immer ${d + 1}.`, null, NEU),
  ]
}
/* Zwei Folgen: Um wie viel hat B bei Figur m mehr? */
function unterschied(d: number, m: number): ErkKarte[] {
  const d2 = d + 1, m2 = m + 1
  return [
    zahl('Folge B', `Folge B hat n² Plättchen. Wie viele sind es bei Figur ${m}?`, 'Plättchen:', m * m, `${m} mal ${m}.`, `${m} ⋅ ${m} = ${m * m}`),
    zahl('Folge A', `Folge A hat ${d}n Plättchen. Wie viele sind es bei Figur ${m}?`, 'Plättchen:', d * m, `${d} mal ${m}.`, `${d} ⋅ ${m} = ${d * m}`),
    zahl('Unterschied', `Wie viele hat B mehr als A?`, 'Mehr:', m * m - d * m, `Ziehe die Zahl von A von der Zahl von B ab.`, `${m * m} − ${d * m} = ${m * m - d * m}`),
    zahl(JETZT, `Folge A: ${d2}n. Folge B: n². Wie viele hat B bei Figur ${m2} mehr?`, 'Mehr:', m2 * m2 - d2 * m2, `Beide ausrechnen, dann abziehen.`, `${m2 * m2} − ${d2 * m2} = ${m2 * m2 - d2 * m2}`, null, NEU),
  ]
}
/* Ab welcher Figur ist B vorne? */
function erstmals(d: number, c: number): ErkKarte[] {
  let n = 1
  while (n * n <= d * n + c) n++
  const v = n - 1
  const a = (x: number) => d * x + c
  const tA = `${d}n${c ? `+${c}` : ''}`
  let n2 = 1
  while (n2 * n2 <= (d + 1) * n2 + c) n2++
  return [
    zahl('Ein Versuch', `Folge A: ${tA}. Folge B: n². Wie viele hat Folge A bei Figur ${v}?`, 'Plättchen:', a(v), `Setze ${v} in ${tA} ein.`, `Figur ${v}: ${a(v)}`),
    zahl('Dieselbe Figur bei B', `Wie viele hat Folge B bei Figur ${v}?`, 'Plättchen:', v * v, `${v} mal ${v}.`, `${v} ⋅ ${v} = ${v * v}. Noch nicht mehr als A.`),
    zahl('Die nächste Figur', `Und bei Figur ${n}: Wie viele hat B?`, 'Plättchen:', n * n, `${n} mal ${n}.`, `${n} ⋅ ${n} = ${n * n}. A hat ${a(n)}.`),
    zahl('Ab wann vorne?', `Ab welcher Figur hat B zum ersten Mal mehr als A?`, 'Figur:', n, `Bei Figur ${v} noch nicht. Schau auf die nächste.`, `Ab Figur ${n}.`),
    zahl(JETZT, `Folge A: ${d + 1}n${c ? `+${c}` : ''}. Folge B: n². Ab welcher Figur hat B mehr?`, 'Figur:', n2, `Probiere Figuren nacheinander aus.`, `Ab Figur ${n2}.`, null, NEU),
  ]
}
function gleichViel(d: number): ErkKarte[] {
  const v = d - 1, d2 = d + 1
  return [
    zahl('Ein Versuch', `Folge A: ${d}n. Folge B: n². Wie viele hat A bei Figur ${v}?`, 'Plättchen:', d * v, `${d} mal ${v}.`, `${d} ⋅ ${v} = ${d * v}`),
    zahl('Dieselbe Figur bei B', `Wie viele hat B bei Figur ${v}?`, 'Plättchen:', v * v, `${v} mal ${v}.`, `${v} ⋅ ${v} = ${v * v}. A hat noch mehr.`),
    zahl('Gleich viele', `Bei welcher Figur haben beide gleich viele?`, 'Figur:', d, `Vergleiche ${d}n mit n mal n. Wann sind beide Faktoren gleich?`, `Figur ${d}: beide ${d * d}.`),
    zahl(JETZT, `Folge A: ${d2}n. Folge B: n². Bei welcher Figur haben beide gleich viele?`, 'Figur:', d2, `Vergleiche n mal n mit dem Term von Folge A.`, `Figur ${d2}: beide ${d2 * d2}.`, null, NEU),
  ]
}
/* Quadrat mit Zusatzreihen */
function zusatzZahl(m: number, z: number): ErkKarte[] {
  const m2 = m + 1, z2 = (z % 3) + 1
  const bild = zb(m, z)
  return [
    zahl('Das Quadrat', `Das blaue Quadrat hat ${m} Plättchen pro Seite. Wie viele sind es?`, 'Plättchen:', m * m, `Es sind gleich viele Reihen wie Plättchen in einer Reihe.`, `${m} ⋅ ${m} = ${m * m}`, bild),
    zahl('Die Zusatzreihen', `Wie viele orange Plättchen sind es?`, 'Plättchen:', z * m, `Jede Zusatzreihe hat ${m} Plättchen.`, `${z} ⋅ ${m} = ${z * m}`, bild),
    zahl('Zusammen', `Wie viele hat die ganze Figur?`, 'Plättchen:', m * (m + z), `Rechne ${m * m} plus ${z * m}.`, `${m * m} + ${z * m} = ${m * (m + z)}`, bild),
    zahl(JETZT, `Ein Quadrat mit ${m2} Plättchen pro Seite und ${zr(z2)}. Wie viele sind es?`, 'Plättchen:', m2 * (m2 + z2), `Quadrat und Zusatzreihen einzeln rechnen.`, `${m2 * m2} + ${z2 * m2} = ${m2 * (m2 + z2)}`, null, NEU),
  ]
}
const zt = (z: number) => `n²+${z === 1 ? '' : z}n`
function zusatzTerm(z: number, m: number): ErkKarte[] {
  const z2 = (z % 6) + 1
  const bild = zb(m, z)
  return [
    zahl('Ein Beispiel', `Hier ist n = ${m}. Wie viele Plättchen hat das blaue Quadrat?`, 'Plättchen:', m * m, `${m} Reihen mit je ${m}.`, `${m} ⋅ ${m} = ${m * m}`, bild),
    zahl('Die Zusatzreihen', `Wie viele orange Plättchen sind es?`, 'Plättchen:', z * m, `Zähle: Jede Zusatzreihe hat ${m} Plättchen.`, `${z} ⋅ ${m} = ${z * m}`, bild),
    wahl('Wie lang ist eine Zusatzreihe?', `Jede Figur n hat Zusatzreihen. Wie viele Plättchen hat eine davon?`, 'n', ['1', 'n²', '2n'], `Sie ist so lang wie eine Seite des Quadrats.`, `Eine Zusatzreihe hat n Plättchen.`, bild),
    term('Der Term', `${zr(z)}: Schreibe den Term für Figur n.`, zt(z), `Quadrat n² plus die Zusatzreihen mit je n.`, bild),
    term(JETZT, `Ein Quadrat und ${zr(z2)} mit je n Plättchen. Schreibe den Term.`, zt(z2), `Quadrat plus Zusatzreihen.`, null, NEU),
  ]
}
function zusatzVor(z: number, m: number): ErkKarte[] {
  const m2 = m - 2
  return [
    zahl('Das Quadrat', `Figur n hat ${zt(z)} Plättchen. Du suchst Figur ${m}. Wie viel ist ${m} mal ${m}?`, 'Ergebnis:', m * m, `${m} Reihen mit je ${m}.`, `${m} ⋅ ${m} = ${m * m}`),
    zahl('Die Zusatzreihen', `${zr(z)} mit je ${m} Plättchen. Wie viele sind das?`, 'Ergebnis:', z * m, `${z} mal ${m}.`, `${z} ⋅ ${m} = ${z * m}`),
    zahl('Zusammen', `Wie viele Plättchen hat Figur ${m}?`, 'Plättchen:', m * m + z * m, `Rechne ${m * m} plus ${z * m}.`, `${m * m} + ${z * m} = ${m * m + z * m}`),
    zahl(JETZT, `Figur n hat ${zt(z)} Plättchen. Wie viele hat Figur ${m2}?`, 'Plättchen:', m2 * m2 + z * m2, `Zuerst das Quadrat, dann die Zusatzreihen.`, `${m2 * m2} + ${z * m2} = ${m2 * m2 + z * m2}`, null, NEU),
  ]
}
function zusatzRueck(z: number, n: number): ErkKarte[] {
  const w = (x: number) => x * x + z * x
  const n2 = n + 1
  return [
    zahl('Ein Versuch', `Figur n hat ${zt(z)} Plättchen. Wie viele hat Figur ${n - 1}?`, 'Plättchen:', w(n - 1), `Quadrat plus Zusatzreihen mit n = ${n - 1}.`, `Figur ${n - 1}: ${w(n - 1)}`),
    zahl('Noch ein Versuch', `Gesucht sind ${w(n)} Plättchen. Wie viele hat Figur ${n}?`, 'Plättchen:', w(n), `Setze ${n} für n ein.`, `Figur ${n}: ${w(n)}`),
    zahl('Welche Figur?', `Welche Figur hat ${w(n)} Plättchen?`, 'Figur:', n, `Schau auf deine letzten Ergebnisse.`, `Figur ${n}.`),
    zahl(JETZT, `Figur n hat ${zt(z)} Plättchen. Welche Figur hat ${w(n2)} Plättchen?`, 'Figur:', n2, `Probiere Figuren aus.`, `Figur ${n2}.`, null, NEU),
  ]
}

/** Die Zahlen aus der Kennung (auch negative) */
const teile = (id: string, kopf: string) => (id.slice(kopf.length).match(/-?\d+/g) ?? []).map(Number)
export const QUADRAT_VORLAGEN = ['quadrat-wachstum', 'quadrat-zuwachs', 'quadrat-term', 'quadrat-fliesen', 'quadrat-vergleich', 'quadrat-zusatz']

/** Die Karten für eine Aufgabe, oder nichts */
export function quadratKarten(a: Aufgabe): ErkKarte[] | null {
  const v = a.vorlage ?? ''
  if (!QUADRAT_VORLAGEN.includes(v)) return null
  /* Kennung: «quadrat-term-1z-3-2-1-4» → Stufe «1z», Zahlen nach der Stufe */
  const rest = a.id.slice(v.length + 1)
  const stufe = rest.split('-')[0]
  const z = teile(a.id, `${v}-${stufe}`).map(Math.abs)
  /* Vorzeichen: «--2» steht für −2 */
  const roh = a.id.slice(`${v}-${stufe}`.length).split('-').slice(1)
  const zahlen: number[] = []
  for (let i = 0; i < roh.length; i++) {
    if (roh[i] === '') zahlen.push(-Number(roh[++i]))
    else if (/^\d+$/.test(roh[i])) zahlen.push(Number(roh[i]))
  }
  const [x0, x1, x2, x3] = zahlen
  if (!z.length && stufe !== 'b') return null
  const ding = /(Fliesen|Kacheln|Platten|Felder)/.exec(a.frage)?.[1] ?? 'Punkte'
  switch (v) {
    case 'quadrat-fliesen': return stufe === '3' ? rand(x0, ding) : zaehlen(x0, ding)
    case 'quadrat-zuwachs':
      if (stufe === '1') return null /* eigene Karten in erklaerungAufgabe.ts */
      return stufe === '2' ? zuwachsTerm(x1, x2, x3) : zuwachsFolge(x1, x2, x3)
    case 'quadrat-term':
      if (stufe === '1') return termWort(x0, x1)
      if (stufe === '1z' || stufe === '3z') return einsetzen(x1, x2, x3, 'Punkte')
      return termFolge(x1, x2, stufe === '2' ? 1 : 3)
    case 'quadrat-wachstum':
      if (stufe === '1') return waechst(x0)
      return stufe === '2' ? gleichmaessig(x1, x2) : naechsterZuwachs(x1, x2)
    case 'quadrat-vergleich':
      if (stufe === '1') return vergleichLeicht(x0)
      if (stufe === '2') return rest.startsWith('2-b-') ? einsetzen(1, 0, zahlen[0], 'Plättchen') : unterschied(x1, x2)
      return rest.startsWith('3-gleich-') ? gleichViel(zahlen[0]) : erstmals(x1, x2)
    case 'quadrat-zusatz':
      if (stufe === '1') return zusatzZahl(x0, x1)
      if (stufe === '2') return zusatzTerm(x0, rest.endsWith('-fern') ? 5 : 4)
      return rest.endsWith('-vor') ? zusatzVor(x1, x2) : zusatzRueck(x1, x2)
  }
  return null
}
