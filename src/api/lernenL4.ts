/* Lektion 4 «Terme umformen» (1. Sek). In der Werkstatt haben lange Bretter eine unbekannte Länge n, kurze Stücke eine Zahl.
   n steht immer für eine Zahl (die Länge), nie für das Brett selbst. Alle Zahlen hängen vom Kind ab.
   Bis jetzt steht nur die Musterstation «Bretter legen» (Schritt 1). */
import { hash, zufall } from './plaettchen'
import { klassenKind, PLATZ_MAX, type Schritt, type Seeds } from './lernenL1'
import type { StandSchritt } from './lernenL1'

type Niveau = 'leicht' | 'mittel' | 'schwer'
type Zufall = ReturnType<typeof zufall>
const NAMEN = ['Ben', 'Mia', 'Lena', 'Noah', 'Jana', 'Luca', 'Sara', 'Timo']

/** Ein Stück der Latte: 0 = langes Brett (n cm), sonst die Länge des kurzen Stücks in cm */
export type Brett = number
export interface LatteAufgabe extends StandSchritt {
  /** bauen: Latte zum Term legen · term: Term zur Latte schreiben · verbessern: falsche Latte richtig legen · eigene: selbst legen und Term schreiben */
  art: 'bauen' | 'term' | 'verbessern' | 'eigene'
  /** Was am Anfang schon daliegt */
  start: Brett[]
  /** Gesuchte Anzahl langer Bretter und Zentimeter der kurzen Stücke (bei «eigene» leer) */
  lang?: number
  kurz?: number
}
export interface Latte { stuecke: number[]; rede: string; bildText: string; aufgaben: LatteAufgabe[]; mindestens: { lang: number; kurz: number }; lob: string }

/** «n+5», «2n+5» */
export const latteTerm = (lang: number, kurz: number) => [lang ? `${lang === 1 ? '' : lang}n` : '', kurz ? String(kurz) : ''].filter(Boolean).join('+')
export const langeVon = (l: Brett[]) => l.filter((x) => x === 0).length
export const kurzeVon = (l: Brett[]) => l.reduce((a, x) => a + x, 0)
/** Massstab der Zeichnung in Prozent der Werkbank. Das lange Brett ist absichtlich kein Vielfaches eines Zentimeters. */
export const BREITE_N = 20.7
export const BREITE_CM = 2.5
export const latteBreite = (l: Brett[]) => langeVon(l) * BREITE_N + kurzeVon(l) * BREITE_CM
const lange = (k: number) => (k === 1 ? '1 langes Brett' : `${k} lange Bretter`)

function latte(r: Zufall, niveau: Niveau): Latte {
  /* Auf leicht gibt es nur eine Sorte kurzer Stücke */
  const a = r.int(3, niveau === 'leicht' ? 6 : 4)
  const b = a + r.int(1, 3)
  const stuecke = niveau === 'leicht' ? [a] : [a, b]
  /* Aus welchen kurzen Stücken eine Latte bestehen kann, höchstens 14 cm */
  const wahlen = (niveau === 'leicht' ? [[a], [a, a]] : niveau === 'mittel' ? [[a, b], [a, a], [b, b]] : [[a, b], [a, a, b], [b, b], [a, a, a]]).filter((l) => kurzeVon(l) <= 14)
  const [k1, k2, k3] = r.mischen([...wahlen, ...wahlen, ...wahlen])
  const [l1, l2] = r.mischen(niveau === 'leicht' ? [2, 3] : [2, 3, niveau === 'schwer' ? 3 : 1])
  const l3 = r.int(1, 2)
  /* Die Latte zum Ablesen liegt durcheinander da, damit das Kind sortieren muss */
  const gelegt = r.mischen([...Array.from({ length: l2 }, () => 0), ...k2])
  const name = r.wahl(NAMEN)
  /* Häufiger Fehler: ein langes Brett zu viel, dafür ein kurzes Stück zu wenig */
  const falsch = [...Array.from({ length: l3 + 1 }, () => 0), ...k3.slice(1)]
  const c1 = kurzeVon(k1), c2 = kurzeVon(k2), c3 = kurzeVon(k3)
  const aufgaben: LatteAufgabe[] = [
    { art: 'bauen', start: [], lang: l1, kurz: c1, text: `Lege eine Latte, die ${latteTerm(l1, c1)} Zentimeter lang ist.`, tipp: '', hinweise: ['Der Term hat zwei Teile. Welcher Teil gehört zu den langen Brettern?', 'Die Zahl vor dem n sagt, wie viele lange Bretter du brauchst. Die Zahl ohne n sind Zentimeter.'], danach: `${lange(l1)} und ${c1} cm dazu: ${latteTerm(l1, c1)}.` },
    { art: 'term', start: gelegt, lang: l2, kurz: c2, text: 'Wie lang ist diese Latte? Schreibe als Term.', tipp: 'Zähle zuerst nur die langen Bretter, dann nur die kurzen Stücke.', hinweise: ['Schiebe gleiche Stücke zueinander. Welche haben die Länge n, welche haben eine Zahl?', 'Schreibe zuerst, wie viele n es sind. Zähle dann die Zentimeter der kurzen Stücke dazu.'], danach: `${gelegt.map((x) => (x ? String(x) : 'n')).join('+')} ist kurz geschrieben ${latteTerm(l2, c2)}.` },
    { art: 'verbessern', start: falsch, lang: l3, kurz: c3, text: `${name} sollte eine Latte mit der Länge ${latteTerm(l3, c3)} legen. Diese Latte ist falsch. Verbessere sie.`, tipp: '', hinweise: ['Vergleiche die Latte mit dem Term. Was ist zu viel, was fehlt?', 'Ein Brett, das zu viel ist, ziehst du von der Werkbank weg.'], danach: `Es braucht ${lange(l3)} und ${c3} cm: ${latteTerm(l3, c3)}.` },
  ]
  const mindestens = { lang: niveau === 'schwer' ? 2 : 1, kurz: 2 }
  if (niveau !== 'leicht') aufgaben.push({ art: 'eigene', start: [], text: `Lege eine eigene Latte mit mindestens ${mindestens.lang === 1 ? '1 langen Brett' : '2 langen Brettern'} und 2 kurzen Stücken. Schreibe ihre Länge als Term.`, tipp: 'Dein Term passt noch nicht zu deiner Latte. Zähle nochmals.', hinweise: ['Wie viele Stücke mit der Länge n liegen da?', 'Zähle die Zentimeter der kurzen Stücke zusammen.'], danach: '' })
  return {
    stuecke, mindestens, aufgaben, bildText: 'Eine Werkbank mit einem Vorrat an langen Brettern und kurzen Stücken',
    rede: `In der Werkstatt legst du Bretter zu einer langen Latte zusammen. Alle langen Bretter sind gleich lang, aber du weisst nicht, wie lang. Darum heisst ihre Länge n. ${niveau === 'leicht' ? `Die kurzen Stücke sind ${a} cm lang.` : `Die kurzen Stücke sind ${a} cm oder ${b} cm lang.`}`,
    lob: 'Merke dir: 2n+5 heisst 2 lange Bretter und noch 5 cm. n steht für eine Zahl, die du noch nicht kennst.',
  }
}

/** Schritte der Lektion 4, soweit sie schon stehen */
export function lektion4Niveau(niveau: Niveau, kind: string, seeds: Seeds = {}): Schritt[] {
  return [{
    id: 'schritt-1', lernziel: 'tv-4-3', titel: 'Längen als Term',
    zusammenfassung: ['Eine unbekannte Länge bekommt einen Buchstaben, zum Beispiel n.', 'Gleiche Längen zählst du: n+n+5 ist kurz 2n+5.'],
    stationen: [{ id: 'l1', titel: 'Bretter legen', lernziel: 'tv-4-3', latte: latte(zufall(hash(`${kind}|l4-l1-${niveau}|${seeds.l1 ?? 1}`)), niveau) }],
  }]
}

/* Jeder Platz in der Klasse bekommt pro Station eine eigene Aufgabe (wie in Lektion 3) */
const CACHE = new Map<string, Record<string, number[]>>()
export function seedsFuerPlatzL4(niveau: Niveau, klasse: string, platz: number): Seeds {
  const ck = `${niveau}|${klasse}`
  let liste = CACHE.get(ck)
  if (!liste) {
    liste = {}
    const start = hash(`platz4|${klasse}|${niveau}`) % 100000
    const kind = klassenKind(klasse)
    const gesehen: Record<string, Set<string>> = {}
    const ids = lektion4Niveau(niveau, kind).flatMap((s) => s.stationen.map((st) => st.id))
    for (let i = 0; i < 600 && ids.some((id) => (liste![id]?.length ?? 0) < PLATZ_MAX); i++) {
      const samen = start + i + 1
      for (const s of lektion4Niveau(niveau, kind, Object.fromEntries(ids.map((id) => [id, samen])))) for (const st of s.stationen) {
        const g = (gesehen[st.id] ??= new Set()), l = (liste[st.id] ??= []), schluessel = JSON.stringify(st)
        if (l.length >= PLATZ_MAX || g.has(schluessel)) continue
        g.add(schluessel); l.push(samen)
      }
    }
    CACHE.set(ck, liste)
  }
  return Object.fromEntries(Object.entries(liste).map(([id, l]) => [id, l[platz % l.length]]))
}
