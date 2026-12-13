/* Aufgaben für die Lektionen (Modus «Lernen»), die nur dort vorkommen (ohneLevel).
   «Erarbeiten»: eine Aufgabe mit mehreren Teilen nach dem Vorbild des Hefts. Zuerst zählen, dann die Regel, dann weit hinten oder rückwärts.
   Leicht: 2 Teile, mittel: 4 Teile, schwer: 5 Teile. Zahlen und Formen werden pro Kind gewürfelt (die Reihenfolge der Aufgaben wählt die Runde). */
import type { Aufgabe, AufgabeTeil, Schwierigkeit, Stufe } from './types'
import { hoelzchenErklaerung } from './vorlagen'
import { hoelzchenAnzahl, hoelzchenStart, hoelzchenZuwachs, LEICHTE_FORMEN, type HoelzchenForm } from './hoelzchen'

const FORM_NAME: Record<string, string> = { quadrate: 'Die Reihe aus Quadraten', dreiecke: 'Die Reihe aus Dreiecken', treppe: 'Die Treppe', zickzack: 'Die Zickzack-Reihe', rechtecke: 'Die Reihe aus Rechtecken' }
const MINI: Record<string, HoelzchenForm> = { quadrate: 'treppe', dreiecke: 'rechtecke', treppe: 'dreiecke', zickzack: 'quadrate', rechtecke: 'zickzack' }
const rot = <T,>(l: T[], k: number) => l.map((_, i) => l[(i + k) % l.length])

/** Vier Antworten zur Regel «Figur 1 hat s Hölzchen, bei jeder neuen Figur kommen z dazu»; die richtige steht zuerst */
function regeln(s: number, z: number): string[] {
  const r = `Es sind ${s} Hölzchen am Anfang, bei jeder neuen Figur kommen ${z} dazu.`
  const kandidaten = [
    `Es sind ${z} Hölzchen am Anfang, bei jeder neuen Figur kommen ${s} dazu.`,
    `Es sind ${s + 1} Hölzchen am Anfang, bei jeder neuen Figur kommen ${z} dazu.`,
    `Bei jeder neuen Figur kommen ${s + z} Hölzchen dazu.`,
    `Die Zahl der Hölzchen verdoppelt sich bei jeder neuen Figur.`,
  ]
  const falsch = kandidaten.filter((x, i) => x !== r && kandidaten.indexOf(x) === i).slice(0, 3)
  return [r, ...falsch]
}

interface Plan { form: HoelzchenForm; a: number; n: number; m: number }
/** Pro Schwierigkeit mehrere Varianten (a = gezählte Figur, n = weit hinten, m = Figur für «rückwärts») */
const VARIANTEN: Record<1 | 2 | 3, { a: number; n: number; m: number }[]> = {
  1: [{ a: 4, n: 6, m: 5 }, { a: 5, n: 6, m: 4 }, { a: 3, n: 5, m: 6 }],
  2: [{ a: 5, n: 10, m: 7 }, { a: 6, n: 12, m: 8 }, { a: 4, n: 9, m: 10 }],
  3: [{ a: 6, n: 20, m: 12 }, { a: 7, n: 25, m: 15 }, { a: 5, n: 18, m: 11 }],
}

function bauen(p: Plan, schw: 1 | 2 | 3, v: number, themaId: string, stufe: Stufe): Aufgabe {
  const { form, a, n, m } = p
  const H = (k: number) => hoelzchenAnzahl(form, k)
  const z = hoelzchenZuwachs(form)
  const s = H(1)
  const start = hoelzchenStart(form)
  const teile: AufgabeTeil[] = [
    {
      frage: `Wie viele Hölzchen hat Figur ${a}?`, art: 'zahl', richtig: String(H(a)), etikett: 'Hölzchen:',
      fehler: [
        { antwort: String(H(a) - z), text: `Das sind die Hölzchen von Figur ${a - 1}. Figur ${a} hat noch ${z} mehr.` },
        { antwort: String(z * a), text: start > 0 ? `Du hast ${z} ⋅ ${a} gerechnet. Figur 1 hat aber schon ${s} Hölzchen, nicht ${z}.` : `Zähle ${z} Hölzchen für jede der ${a} Figuren.` },
      ],
      tipp: `Zähle von Figur 3 aus weiter. Bei jeder neuen Figur kommen gleich viele dazu.`,
    },
    {
      frage: 'Wie viele Hölzchen kommen bei jeder neuen Figur dazu?', art: 'zahl', richtig: String(z), etikett: 'Dazu:',
      fehler: [{ antwort: String(H(a)), text: 'Das ist die Zahl der Hölzchen in einer ganzen Figur. Gesucht ist nur, was von einer Figur zur nächsten dazukommt.' }],
      tipp: 'Vergleiche zwei Figuren nebeneinander. Welche Hölzchen sind neu?',
    },
  ]
  if (schw >= 2) {
    const r = regeln(s, z)
    const k = v % 4
    const g = rot(r, k)
    teile.push({
      frage: 'Welche Regel passt zur Figurenreihe?', art: 'wahl', antworten: g, richtig: String(g.indexOf(r[0])),
      fehler: [
        { antwort: String(g.indexOf(r[1])), text: 'Prüfe die beiden Zahlen an Figur 1 und Figur 2: Was liegt am Anfang, was kommt jedes Mal dazu?' },
        { antwort: String(g.indexOf(r[2])), text: `Die Zahl, die dazukommt, ist kleiner. Prüfe sie an zwei Figuren.` },
      ],
      tipp: 'Prüfe die Regel an Figur 1 und Figur 2.',
    })
  }
  if (schw >= 2) {
    teile.push({
      frage: `Wie viele Hölzchen hat Figur ${n}?`, art: 'zahl', richtig: String(H(n)), etikett: 'Hölzchen:',
      fehler: [
        { antwort: String(z * n), text: start > 0 ? `Du hast ${z} ⋅ ${n} gerechnet. Figur 1 hat aber schon ${s} Hölzchen.` : `Rechne die Hölzchen aller ${n} Figuren, nicht nur die neuen.` },
        { antwort: String(H(n) + z), text: `Das ist eine Figur zu weit. Zähle die Schritte von Figur 1 bis Figur ${n} noch einmal.` },
      ],
      tipp: 'Zähle die Schritte von Figur 1 bis dorthin und rechne mit der Regel.',
    })
  }
  if (schw >= 3) {
    teile.push({
      frage: `Eine Figur hat ${H(m)} Hölzchen. Die wievielte Figur ist das?`, art: 'zahl', richtig: String(m), etikett: 'Figur:',
      fehler: [{ antwort: String(H(m)), text: 'Das ist die Zahl der Hölzchen. Gesucht ist die Nummer der Figur.' }, { antwort: String(m + 1), text: 'Das ist eine Figur zu weit. Rechne rückwärts und prüfe mit der Regel.' }],
      tipp: 'Rechne rückwärts: Wie oft sind die dazukommenden Hölzchen in der Figur enthalten?',
    })
  }
  for (const x of teile) x.fehler = x.fehler?.filter((f, i, l) => f.antwort !== x.richtig && l.findIndex((g) => g.antwort === f.antwort) === i)
  const weg = `Figur ${a} hat ${H(a)} Hölzchen. Bei jeder neuen Figur kommen ${z} dazu${schw >= 2 ? `, Figur ${n} hat ${H(n)}` : ''}${schw >= 3 ? ` und ${H(m)} Hölzchen hat Figur ${m}` : ''}.`
  return {
    id: `lek1-erarbeiten-${schw}-${form}-${v}`,
    vorlage: 'lek1-erarbeiten',
    schwierigkeit: schw as Schwierigkeit,
    themaId, stufe,
    frage: `${FORM_NAME[form] ?? 'Die Reihe'} wächst weiter. Beantworte die Teile der Reihe nach.`,
    bild: null,
    antworten: [{ text: 'Alle Teile', feedback: weg }],
    richtig: 0,
    mischen: false,
    folge: { form, n: a, zeige: [1, 2, 3], ohneGesucht: true, zahlen: true },
    teile: { teile },
    erklaerung: { ...hoelzchenErklaerung(form), hoelzchenWeiterMitmach: { form, frage: { form: MINI[form] ?? 'treppe' } } },
    hinweise: ['Schau dir die drei Figuren an. Was ist bei jeder neuen Figur gleich?', 'Was kommt bei jeder neuen Figur dazu?', 'Zähle von Figur 3 aus mit der Regel weiter.'],
    ohneLevel: true,
  }
}

export function lek1ErarbeitenAufgaben(themaId: string, stufe: Stufe): Aufgabe[] {
  const forms: HoelzchenForm[] = LEICHTE_FORMEN
  const e: Aufgabe[] = []
  for (const schw of [1, 2, 3] as const) {
    let v = 0
    for (const form of forms) for (const var_ of VARIANTEN[schw]) {
      if (schw === 1 && hoelzchenAnzahl(form, var_.a) > 20) continue
      if (schw === 1 && hoelzchenAnzahl(form, var_.n) > 20) continue
      e.push(bauen({ form, ...var_ }, schw, v++, themaId, stufe))
    }
  }
  return e
}
