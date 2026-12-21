/*
  Grundoperationen, Stufe 1, als Fragen mit vier Antworten: fürs Live-Quiz und für die Wandtafel.
  Dort kann man keine Mauer ausfüllen und kein Rechteck ziehen. Jede Frage kommt aus einer Aufgabe in grundStufe1.ts,
  mit denselben Zahlen und demselben Lösungsweg. Im Solo-Modus und im Duell kommen diese Fragen nicht vor.
*/
import { GRUND1_VORLAGEN, grundStufe1, mehrPunkte, mauerSchritte, rechtecke, spielLoesung, zeichenErgebnis } from './grundStufe1'
import type { Aufgabe, GrundSpiel } from './types'

type Kasten = { x: number; y: number; text: string; rand?: boolean }
const B = 72
const H = 44
/** Kästchen mit Zahlen. Das gesuchte ist gelb mit «?», andere unbekannte bleiben leer. */
function zeichnung(kaesten: Kasten[], breite: number, hoehe: number): string {
  const teile = kaesten.map((k) => {
    const gesucht = k.text === '?'
    return `<rect x="${k.x}" y="${k.y}" width="${B}" height="${H}" rx="6" fill="${gesucht ? '#ffca55' : k.rand ? '#cfe3f7' : '#ffffff'}" stroke="#172d43" stroke-width="2"/>`
      + (k.text ? `<text x="${k.x + B / 2}" y="${k.y + H / 2 + 7}" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="bold" fill="#172d43">${k.text}</text>` : '')
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${breite} ${hoehe}" width="${breite}" height="${hoehe}">${teile.join('')}</svg>`
}

/** Drei falsche Zahlen: die ersten passenden Vorschläge, dann Nachbarn der richtigen Zahl */
function falscheZahlen(richtig: number, vorschlaege: number[], kleinste = 1, groesste = 999): string[] {
  const nachbarn = [1, -1, 10, -10, 2, -2, 3, -3, 4, -4].map((d) => richtig + d)
  return [...new Set([...vorschlaege, ...nachbarn])].filter((n) => n !== richtig && n >= kleinste && n <= groesste).slice(0, 3).map(String)
}

interface Wahl { frage: string; richtig: string; falsch: string[]; bild?: Aufgabe['bild'] }

function wahl(s: GrundSpiel, nr: number): Wahl {
  /* Reihum andere Vorschläge zuerst, damit die richtige Zahl nicht immer die grösste oder kleinste ist */
  const drehe = <T,>(l: T[]) => l.map((_, i) => l[(i + nr) % l.length])
  if (s.art === 'mauer') {
    const w = s.werte
    const schritte = mauerSchritte(w, s.gegeben)
    const schwer = schritte[0].art === 'mitte'
    const ziel = schwer ? 4 : schritte[schritte.length - 1].stein
    const text = (i: number) => (i === ziel ? '?' : s.gegeben[i] ? String(w[i]) : '')
    const platz = [[1, 0], [0.5, 1], [1.5, 1], [0, 2], [1, 2], [2, 2]]
    const vorschlaege = schwer ? [w[0] - w[3] - w[5], w[4] + 5, w[4] - 5, w[4] + 2]
      : ziel === 0 ? [w[3] + w[4] + w[5], w[0] + 10, w[0] - 10, w[0] + 2] : [w[ziel] + 10, w[ziel] - 10, w[ziel] + 1, w[ziel] - 1]
    return {
      frage: 'Jeder Stein ist so gross wie die zwei Steine darunter zusammen. Welche Zahl gehört zum Fragezeichen?',
      richtig: String(w[ziel]), falsch: falscheZahlen(w[ziel], drehe(vorschlaege)),
      bild: {
        svg: zeichnung(platz.map(([x, y], i) => ({ x: 4 + x * (B + 4), y: 4 + y * (H + 4), text: text(i) })), 3 * B + 16, 3 * H + 16),
        alt: `Zahlenmauer, von oben nach unten: ${w.map((_, i) => text(i) || 'leer').join(', ')}`,
      },
    }
  }
  if (s.art === 'gitter') {
    const w = s.werte
    const schwer = !s.gegeben.slice(0, 4).some(Boolean)
    /* Bei leicht ein Feld in der Mitte, sonst eine Zahl am Rand */
    const offen = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !s.gegeben[i] && (s.gegeben.slice(0, 4).every(Boolean) || i < 4))
    const ziel = offen[nr % offen.length]
    const text = (i: number) => (i === ziel ? '?' : s.gegeben[i] ? String(w[i]) : '')
    const platz = [[1, 0], [2, 0], [0, 1], [0, 2], [1, 1], [2, 1], [1, 2], [2, 2]]
    const [a, b] = [w[ziel % 2], w[ziel < 6 ? 2 : 3]]
    return {
      frage: `In jedem Feld steht: Zahl links mal Zahl oben. Welche Zahl gehört zum Fragezeichen?${schwer ? ' Am Rand stehen nur Zahlen von 2 bis 10.' : ''}`,
      richtig: String(w[ziel]),
      falsch: ziel >= 4 ? falscheZahlen(w[ziel], drehe([a + b, a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b])) : falscheZahlen(w[ziel], drehe([w[ziel] + 1, w[ziel] - 1, w[ziel] + 2, w[ziel] - 2]), 2, 10),
      bild: {
        svg: zeichnung(platz.map(([x, y], i) => ({ x: 4 + x * (B + 4), y: 4 + y * (H + 4), text: text(i), rand: i < 4 })), 3 * B + 16, 3 * H + 16),
        alt: `Mal-Gitter. Oben: ${text(0) || 'leer'}, ${text(1) || 'leer'}. Erste Zeile: links ${text(2) || 'leer'}, dann ${text(4) || 'leer'}, ${text(5) || 'leer'}. Zweite Zeile: links ${text(3) || 'leer'}, dann ${text(6) || 'leer'}, ${text(7) || 'leer'}.`,
      },
    }
  }
  if (s.art === 'ziel' || s.art === 'zeichen') {
    const n = s.art === 'ziel' ? s.karten.length : s.zahlen.length - 1
    const rechnungen = Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => ((k >> i) & 1) === 1))
      .filter((x) => s.art === 'zeichen' || x.filter(Boolean).length === s.anzahl)
      .map((x) => {
        if (s.art === 'ziel') {
          const k = s.karten.filter((_, i) => x[i])
          return { text: k.join(' + '), wert: k.reduce((a, b) => a + b, 0) }
        }
        const z = x.map((minus) => (minus ? '−' : '+'))
        return { text: s.zahlen.map((zahl, i) => (i ? `${z[i - 1]} ${zahl}` : String(zahl))).join(' '), wert: zeichenErgebnis(s.zahlen, z) }
      })
      .sort((a, b) => Math.abs(a.wert - s.ziel) - Math.abs(b.wert - s.ziel))
    return { frage: `Welche Rechnung gibt ${s.ziel}?`, richtig: rechnungen[0].text, falsch: rechnungen.slice(1, 4).map((r) => r.text) }
  }
  if (s.form === 'reihen') {
    const { reihen: r, punkte: p } = s
    return { frage: `Ein Rechteck hat ${r} Reihen mit je ${p} Punkten. Wie viele Punkte sind es zusammen?`, richtig: String(r * p), falsch: falscheZahlen(r * p, drehe([r + p, r * p + p, r * p - p, r * p + r, r * p - r])) }
  }
  if (s.form === 'anzahl') {
    const p = s.gesamt / s.reihen
    return { frage: `Ein Rechteck hat ${s.gesamt} Punkte in ${s.reihen} Reihen. Wie viele Punkte sind in einer Reihe?`, richtig: String(p), falsch: falscheZahlen(p, drehe([p + 1, p - 1, p + 2, p - 2]), 2) }
  }
  const text = ([r, p]: number[]) => `${r} Reihen mit je ${p} Punkten`
  const [r, p] = spielLoesung(s).map(Number)
  const nahe = drehe([[r, p + 1], [r + 1, p], [r, p - 1], [r - 1, p]]).filter(([a, b]) => a >= 2 && b >= 2 && a * b !== s.gesamt)
  if (s.form === 'zwei') return { frage: `Welches Rechteck hat genau ${s.gesamt} Punkte?`, richtig: text([r, p]), falsch: nahe.slice(0, 3).map(text) }
  /* Zuerst Rechtecke, bei denen nur eines der zwei Dinge stimmt */
  const halb = [...rechtecke(s.gesamt).filter(([a, b]) => b - a !== s.mehr), [r + 1, p + 1], [r - 1, p - 1], ...nahe].filter(([a, b]) => a >= 2 && !(a === r && b === p))
  return {
    frage: `Ein Rechteck hat ${s.gesamt} Punkte. In jeder Reihe ${mehrPunkte(s.mehr)} mehr, als es Reihen gibt. Welches ist es?`,
    richtig: text([r, p]), falsch: [...new Set(halb.map(text))].slice(0, 3),
  }
}

export function grundStufe1Auswahl(): Aufgabe[] {
  return GRUND1_VORLAGEN.flatMap((v) => grundStufe1(v)).map((a, i): Aufgabe => {
    const { spiel, ...rest } = a
    const w = wahl(spiel!, i)
    const weg = a.antworten[0].feedback.replace(/\u00a0/g, ' ')
    return {
      ...rest, id: `${a.id}-wahl`, frage: w.frage, bild: w.bild ?? null, richtig: 0, mischen: true,
      antworten: [{ text: w.richtig, feedback: weg }, ...w.falsch.map((text) => ({ text, feedback: 'Das passt nicht. Rechne noch einmal.' }))],
      erklaerung: { ...a.erklaerung, schritte: [{ titel: 'So geht es', text: weg, bild: null }], kontrolle: weg },
    }
  })
}
let bereit: Aufgabe[] | null = null
/** Einmal berechnet und dann behalten */
export const grund1Auswahl = (): Aufgabe[] => (bereit ??= grundStufe1Auswahl())
