/* Der Weg zur Antwort für die Aufgaben der Lektion «Quadratische Muster» (tv-6-1, tv-6-6, tv-6-8, tv-6-7).
   Die Zahlen stehen in der Kennung (siehe vorlagenQuadrat6.ts), das Bild ist das der Aufgabe. */
import type { Aufgabe } from './types'
import { zahlKarte, type ErkBild, type ErkKarte } from './erklaerungKarte'
import { folgeText, fq, qt } from './quadrat'
import { quadratZahlen } from './quadratFolge'

export const QUADRAT_VORLAGEN = ['quadrat-wachstum', 'quadrat-zuwachs', 'quadrat-term', 'quadrat-fliesen', 'quadrat-vergleich', 'quadrat-zusatz']

const q = (...seiten: number[]): ErkBild => ({ art: 'quadrat', seiten })
const reihe = (zahlen: (number | null)[], namen?: string[]): ErkBild => ({ art: 'zahlen', zahlen, namen })
const diffs = (w: number[]) => w.slice(1).map((x, i) => x - w[i])
const ab = 'Ziehe die kleinere Zahl von der grösseren ab.'
const zahlenAus = (t: string) => (t.match(/\d+/g) ?? []).map(Number)

/** Ein Quadrat zählen: Reihe und Anzahl Reihen (die Anzahl aller ist die Frage der Aufgabe) */
function zaehlen(m: number, ding: string): ErkKarte[] {
  return [
    zahlKarte('Eine Reihe', `Wie viele ${ding} sind in einer Reihe?`, `${ding}:`, m, `Zähle nur die oberste Reihe.`, `In einer Reihe sind ${m}.`, q(m)),
    zahlKarte('Wie viele Reihen?', `Wie viele Reihen hat das Quadrat?`, 'Reihen:', m, `Zähle von oben nach unten.`, `Es sind ${m} Reihen.`, q(m)),
  ]
}
function rand(n: number, ding: string): ErkKarte[] {
  const i = n - 2
  return [
    zahlKarte('Alle zusammen', `Der Raum hat ${n} Reihen mit je ${n}. Wie viele ${ding} sind es?`, `${ding}:`, n * n, `Reihen mal Anzahl in einer Reihe.`, `${n} ⋅ ${n} = ${n * n}`, q(n)),
    zahlKarte('Das Innere', `Ohne den Rand bleibt ein kleineres Quadrat mit ${i} Reihen. Wie viele ${ding} hat es?`, `${ding}:`, i * i, `Reihen mal Anzahl in einer Reihe.`, `${i} ⋅ ${i} = ${i * i}`, q(i)),
  ]
}

export function quadratWeg(a: Aufgabe): ErkKarte[] {
  const { stufe, rest, zahlen: [x0, x1, x2, x3] } = quadratZahlen(a)
  const bild: ErkBild | null = a.plaettchenFolge ? { art: 'pfolge', folge: a.plaettchenFolge } : null
  const ding = /(Fliesen|Kacheln|Platten|Felder)/.exec(a.frage)?.[1] ?? 'Plättchen'

  switch (a.vorlage) {
    case 'quadrat-fliesen':
      return stufe === '3' ? rand(x0, ding) : zaehlen(x0, ding)

    case 'quadrat-zuwachs': {
      if (stufe === '1') {
        const m = x0
        return [
          zahlKarte('Das kleine Quadrat', `Wie viele Plättchen hat das Quadrat mit ${m} pro Seite?`, 'Plättchen:', m * m, `Reihen mal Plättchen in einer Reihe.`, `${m} ⋅ ${m} = ${m * m}`, q(m)),
          zahlKarte('Was kommt dazu?', `Tippe im grösseren Quadrat alle Plättchen an, die neu sind.`, 'Neue Plättchen:', 2 * m + 1, `Die neuen liegen oben und rechts.`, `${(m + 1) ** 2} − ${m * m} = ${2 * m + 1}`, q(m, m + 1), { tippenRand: m }),
        ]
      }
      if (stufe === '2') {
        const k = x1, c = x2, n = x3, t = qt(k, c)
        return [n, n + 1].map((i) => zahlKarte(`Figur ${i}`, `Figur n hat ${t} Plättchen. Wie viele hat Figur ${i}?`, 'Plättchen:', fq(k, c, i), `Setze ${i} für n ein. Zuerst ${i} mal ${i}.`, `Figur ${i}: ${fq(k, c, i)} Plättchen.`, bild))
      }
      const z1 = x1, d = x2, j = x3
      return [
        zahlKarte('Wie stark wächst der Zuwachs?', `Um wie viel wird der Zuwachs jedes Mal grösser?`, 'Grösser um:', d, `Ziehe den ersten Zuwachs vom zweiten ab.`, `${z1 + d} − ${z1} = ${d}`, bild),
        zahlKarte('Wie viele Schritte?', `Wie viele Schritte sind es vom 1. bis zum ${j}. Zuwachs?`, 'Schritte:', j - 1, `Vom 1. zum 2. ist es 1 Schritt.`, `${j} − 1 = ${j - 1}`, bild),
      ]
    }

    case 'quadrat-term': {
      if (stufe === '1') {
        const k = x0, c = x1
        const l = [zahlKarte('Ein Quadrat', `Nimm n = 3. Wie viele Plättchen hat ein Quadrat?`, 'Plättchen:', 9, `Es hat 3 Reihen mit je 3.`, `3 ⋅ 3 = 9`, bild)]
        if (k > 1) l.push(zahlKarte('Alle Quadrate', `Es sind ${k} Quadrate. Wie viele Plättchen haben sie zusammen?`, 'Plättchen:', 9 * k, `Zähle 9 genau ${k}-mal zusammen.`, `${k} ⋅ 9 = ${9 * k}`, bild))
        if (c > 0) l.push(zahlKarte('Die einzelnen', `Dazu ${c === 1 ? 'kommt 1 einzelnes Plättchen' : `kommen ${c} einzelne Plättchen`}. Wie viele sind es zusammen?`, 'Plättchen:', 9 * k + c, `Zähle sie zu den Quadraten dazu.`, `${9 * k} + ${c} = ${9 * k + c}`, bild))
        return l
      }
      if (stufe === '1z' || stufe === '3z') {
        const k = x1, c = x2, m = x3, t = qt(k, c)
        const l = [
          zahlKarte('Welche Zahl?', `Figur n hat ${t} Plättchen. Du suchst Figur ${m}. Welche Zahl setzt du für n ein?`, 'n:', m, `n ist die Nummer der Figur.`, `n = ${m}`, bild),
          zahlKarte('Das Quadrat', `Wie viel ist ${m} mal ${m}?`, 'Ergebnis:', m * m, `n² heisst n mal n.`, `${m} ⋅ ${m} = ${m * m}`, m <= 8 ? q(m) : null),
        ]
        if (k !== 1) l.push(zahlKarte('Die Zahl vor n²', `${t} heisst: ${k} Quadrate. Wie viel ist ${k} mal ${m * m}?`, 'Ergebnis:', k * m * m, `Zähle das Quadrat ${k}-mal.`, `${k} ⋅ ${m * m} = ${k * m * m}`))
        return l
      }
      const k = x1, c = x2, start = stufe === '2' ? 1 : 3
      const w = zahlenAus(a.frage.replace(/^.*?haben /, '').replace(/ Plättchen.*$/, ''))
      const namen = w.map((_, i) => `Figur ${start + i}`)
      const zu = diffs(w)
      const l = [
        zahlKarte('Wie wächst es?', `Die Zuwächse sind ${folgeText(zu)}. Um wie viel wird der Zuwachs jedes Mal grösser?`, 'Grösser um:', 2 * k, `Ziehe den ersten Zuwachs vom zweiten ab.`, `${zu[1]} − ${zu[0]} = ${2 * k}`, reihe(w, namen)),
        zahlKarte('Die Zahl vor n²', `Bei n² wird der Zuwachs um 2 grösser, hier um ${2 * k}. Welche Zahl steht vor n²?`, 'Zahl:', k, `Wie oft passt 2 in ${2 * k}?`, `${2 * k} : 2 = ${k}`, bild),
      ]
      if (c !== 0) l.push(zahlKarte('Was fehlt noch?', `Figur ${start}: ${k === 1 ? '' : `${k} ⋅ `}${start} ⋅ ${start} = ${k * start * start}. In der Folge hat Figur ${start} aber ${w[0]} Plättchen. Wie gross ist der Unterschied?`, 'Unterschied:', Math.abs(c), ab, c < 0 ? `Es sind ${-c} weniger.` : `Es sind ${c} mehr.`, bild))
      return l
    }

    case 'quadrat-wachstum': {
      if (stufe === '1') {
        const s = x0
        if (rest.endsWith('zahl')) return [s, s + 1].map((n, i) => zahlKarte(i === 0 ? 'Die erste Figur' : 'Die zweite Figur', `Wie viele Plättchen hat die ${i === 0 ? 'erste' : 'zweite'} Figur?`, 'Plättchen:', n * n, `Reihen mal Plättchen in einer Reihe.`, `${n} ⋅ ${n} = ${n * n}`, bild))
        return [
          zahlKarte('Der erste Zuwachs', `Tippe im zweiten Quadrat alle neuen Plättchen an.`, 'Neue Plättchen:', 2 * s + 1, `Die neuen liegen oben und rechts.`, `${(s + 1) ** 2} − ${s * s} = ${2 * s + 1}`, q(s, s + 1), { tippenRand: s }),
          zahlKarte('Der zweite Zuwachs', `Und wie viele kommen beim dritten Quadrat dazu?`, 'Neue Plättchen:', 2 * s + 3, `Vergleiche das zweite und das dritte Quadrat.`, `${(s + 2) ** 2} − ${(s + 1) ** 2} = ${2 * s + 3}`, q(s + 1, s + 2)),
        ]
      }
      if (stufe === '2') {
        const r = zahlenAus(a.antworten[a.richtig].text)
        const falsch = zahlenAus(a.antworten[(a.richtig + 1) % a.antworten.length].text)
        const namen = ['1. Zahl', '2. Zahl', '3. Zahl', '4. Zahl']
        const paar = (titel: string, w: number[], i: number) => zahlKarte(titel, `Reihe ${w.join(', ')}: Wie viel ist die ${i + 2}. Zahl minus die ${i + 1}. Zahl?`, 'Zuwachs:', w[i + 1] - w[i], ab, `${w[i + 1]} − ${w[i]} = ${w[i + 1] - w[i]}`, reihe(w, namen))
        return [paar('Eine Reihe prüfen', falsch, 0), paar('Noch ein Zuwachs', falsch, 1), paar('Eine andere Reihe', r, 0)]
      }
      const k = x1, c = x2
      const w = [2, 3, 4, 5].map((n) => fq(k, c, n))
      const zu = diffs(w)
      return [
        zahlKarte('Ein Zuwachs', `Wie viel kommt von ${w[0]} zu ${w[1]} dazu?`, 'Zuwachs:', zu[0], ab, `${w[1]} − ${w[0]} = ${zu[0]}`, bild),
        zahlKarte('Er wächst', `Die Zuwächse sind ${folgeText(zu)}. Um wie viel werden sie jedes Mal grösser?`, 'Grösser um:', 2 * k, `Zweiter Zuwachs minus erster.`, `${zu[1]} − ${zu[0]} = ${2 * k}`, bild),
      ]
    }

    case 'quadrat-vergleich': {
      if (stufe === '1') {
        const d = x0
        const A = [1, 2, 3, 4].map((n) => d * n)
        const karte = (titel: string, i: number) => zahlKarte(titel, `Wie viele Plättchen kommen bei Folge A von Figur ${i + 1} zu Figur ${i + 2} dazu?`, 'Zuwachs:', d, `${A[i + 1]} minus ${A[i]}.`, `${A[i + 1]} − ${A[i]} = ${d}`, bild)
        if (rest.endsWith('zuwachs')) return [karte('Erster Zuwachs', 0), karte('Zweiter Zuwachs', 1)]
        return [karte('Folge A', 0), zahlKarte('Folge B', `Wie viele kommen bei Folge B von Figur 2 zu Figur 3 dazu?`, 'Zuwachs:', 5, `Figur 2 hat 4, Figur 3 hat 9 Plättchen.`, `9 − 4 = 5 (vorher waren es 3)`, bild)]
      }
      if (stufe === '2') {
        if (rest.startsWith('2-b-')) {
          const m = x0
          return [zahlKarte('Welche Zahl?', `Folge B hat n² Plättchen. Du suchst Figur ${m}. Welche Zahl setzt du für n ein?`, 'n:', m, `n ist die Nummer der Figur.`, `n = ${m}`, bild)]
        }
        const d = x1, m = x2
        return [
          zahlKarte('Folge B', `Folge B hat n² Plättchen. Wie viele sind es bei Figur ${m}?`, 'Plättchen:', m * m, `n mal n.`, `${m} ⋅ ${m} = ${m * m}`, bild),
          zahlKarte('Folge A', `Folge A hat ${d}n Plättchen. Wie viele sind es bei Figur ${m}?`, 'Plättchen:', d * m, `${d} mal n.`, `${d} ⋅ ${m} = ${d * m}`, bild),
        ]
      }
      if (rest.startsWith('3-gleich-')) {
        const d = x0, v = d - 1
        return [
          zahlKarte('Ein Versuch', `Wie viele Plättchen hat Folge A bei Figur ${v}?`, 'Plättchen:', d * v, `${d} mal ${v}.`, `${d} ⋅ ${v} = ${d * v}`, bild),
          zahlKarte('Dieselbe Figur bei B', `Und Folge B bei Figur ${v}?`, 'Plättchen:', v * v, `${v} mal ${v}.`, `${v} ⋅ ${v} = ${v * v}. A hat noch mehr.`, bild),
        ]
      }
      const d = x1, c = x2
      let n = 1
      while (n * n <= d * n + c) n++
      const v = n - 1
      return [
        zahlKarte('Ein Versuch', `Wie viele Plättchen hat Folge A bei Figur ${v}?`, 'Plättchen:', d * v + c, `Setze ${v} für n ein.`, `Figur ${v}: ${d * v + c}`, bild),
        zahlKarte('Dieselbe Figur bei B', `Und Folge B bei Figur ${v}?`, 'Plättchen:', v * v, `${v} mal ${v}.`, `${v} ⋅ ${v} = ${v * v}. B hat noch nicht mehr.`, bild),
        zahlKarte('Die nächste Figur', `Wie viele hat Folge B bei Figur ${n}?`, 'Plättchen:', n * n, `${n} mal ${n}.`, `${n} ⋅ ${n} = ${n * n}. A hat ${d * n + c}.`, bild),
      ]
    }

    case 'quadrat-zusatz': {
      if (stufe === '1') {
        const m = x0, z = x1
        if (rest.endsWith('wahl')) return [
          zahlKarte('Eine Zusatzreihe', `Wie viele Plättchen hat eine orange Zusatzreihe?`, 'Plättchen:', m, `Zähle die Plättchen in einer orangen Spalte.`, `Eine Zusatzreihe hat ${m} Plättchen.`, bild),
          zahlKarte('Wie viele Zusatzreihen?', `Wie viele Zusatzreihen sind es?`, 'Reihen:', z, `Zähle nur die orangen.`, `Es sind ${z}.`, bild),
        ]
        return [
          zahlKarte('Das Quadrat', `Das blaue Quadrat hat ${m} Plättchen pro Seite. Wie viele sind es?`, 'Plättchen:', m * m, `Reihen mal Plättchen in einer Reihe.`, `${m} ⋅ ${m} = ${m * m}`, bild),
          zahlKarte('Die Zusatzreihen', `Wie viele orange Plättchen sind es?`, 'Plättchen:', z * m, `Jede Zusatzreihe ist so lang wie eine Seite.`, `${z} ⋅ ${m} = ${z * m}`, bild),
        ]
      }
      if (stufe === '2') {
        const z = x0
        if (rest.endsWith('text')) return [
          zahlKarte('Das Quadrat', `Nimm n = 3. Wie viele Plättchen hat das blaue Quadrat?`, 'Plättchen:', 9, `Es hat 3 Reihen mit je 3.`, `3 ⋅ 3 = 9`, bild),
          zahlKarte('Die Zusatzreihen', `Bei n = 3: Wie viele orange Plättchen sind es?`, 'Plättchen:', 3 * z, `Jede Zusatzreihe hat 3 Plättchen.`, `${z} ⋅ 3 = ${3 * z}`, bild),
        ]
        const figuren = rest.endsWith('fern') ? [5, 6, 7] : [1, 2, 3, 4]
        const uebrig = (s: number) => zahlKarte(`Figur ${s}`, `Figur ${s} hat ${fq(1, 0, s) + z * s} Plättchen, das Quadrat hat ${s * s}. Wie viele bleiben für die Zusatzreihen?`, 'Übrig:', z * s, ab, `${s * s + z * s} − ${s * s} = ${z * s}`, bild)
        return [uebrig(figuren[0]), uebrig(figuren[1]), zahlKarte('Wie oft n?', `Bei Figur ${figuren[0]} ${z * figuren[0] === 1 ? 'bleibt' : 'bleiben'} ${z * figuren[0]}, bei Figur ${figuren[1]} bleiben ${z * figuren[1]}. Wie viele Zusatzreihen sind es?`, 'Reihen:', z, `Jede Zusatzreihe hat so viele Plättchen wie die Figurnummer.`, `${z * figuren[0]} : ${figuren[0]} = ${z}`, bild)]
      }
      const z = x1
      const t = `n²+${z === 1 ? '' : z}n`
      if (rest.endsWith('-vor')) {
        const m = x2
        return [
          zahlKarte('Das Quadrat', `Figur n hat ${t} Plättchen. Du suchst Figur ${m}. Wie viel ist ${m} mal ${m}?`, 'Ergebnis:', m * m, `n² heisst n mal n.`, `${m} ⋅ ${m} = ${m * m}`, bild),
          zahlKarte('Die Zusatzreihen', `Wie viele Plättchen haben die Zusatzreihen bei Figur ${m}?`, 'Ergebnis:', z * m, `Jede Zusatzreihe hat ${m} Plättchen.`, `${z} ⋅ ${m} = ${z * m}`, bild),
        ]
      }
      const n = x2
      return [n - 1, n].map((i) => zahlKarte(`Figur ${i} probieren`, `Figur n hat ${t} Plättchen. Wie viele hat Figur ${i}?`, 'Plättchen:', i * i + z * i, `Quadrat plus Zusatzreihen.`, `Figur ${i}: ${i * i + z * i} Plättchen.`, bild))
    }
    default:
      return []
  }
}
