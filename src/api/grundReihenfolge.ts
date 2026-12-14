import type { Aufgabe, AufgabeTeil, Schwierigkeit } from './types'
import { ersetzeSchritt, klammerPasst, moeglicheSchritte, rechenkette, rechenText, rechenzeichen, type Rechenstein } from './grundRechenweg'

const vorlagen = ['grund-rechne-zuerst', 'grund-rechenluecke', 'grund-setze-klammern', 'grund-fehler-im-rechenweg'] as const
type Vorlage = typeof vorlagen[number]
type Antwort = Aufgabe['antworten'][number]
const regel = 'Rechne zuerst die Klammern, dann Mal und Geteilt. Plus und Minus kommen danach. Gleichrangige Rechenzeichen in einer Kette rechnest du von links nach rechts.'
const tipp = 'Schau auf die Klammern und Rechenzeichen. Was hat Vorrang?'
const hinweise = [tipp, 'Beginne in der innersten Klammer. Ohne Klammern kommen Mal und Geteilt vor Plus und Minus.', 'Bei gleichrangigen Rechenzeichen in einer Kette beginnst du links.']

function zahlenreihe(s: Schwierigkeit, i: number, versatz = 0): Rechenstein[] {
  const n = Math.floor(i / 4) + versatz
  const a = 8 + n
  const b = 3 + n % 4
  const c = 4 + n % 5
  const d = 2 + n % 5
  const e = 5 + n % 4
  const beispiele: Record<Schwierigkeit, Rechenstein[][]> = {
    1: [
      [a, '+', b, '·', c],
      ['(', a, '+', b, ')', '·', d],
      [18 + n, '−', b * c, ':', b],
      ['(', a, '−', b, ')', '·', c],
    ],
    2: [
      [a + b * c, '−', b, '·', c, '+', d],
      ['(', a, '+', b, ')', '·', c, '−', d],
      [b * c, ':', b, '·', d, '−', d],
      [a + c, '−', b * c, ':', b, '+', d],
    ],
    3: [
      [30 + 2 * n, '−', b * c, ':', b, '+', d, '·', e],
      [a, '+', '(', b, '+', c, '·', d, ')', '·', e],
      [b, '·', '(', a + e, '+', c, ')', '−', d, '·', e],
      [(b + c) * d + a, '−', '(', '(', b, '+', c, ')', '·', d, '−', e, ')', '+', c],
    ],
  }
  return beispiele[s][i % 4]
}

function klammerZiel(s: Schwierigkeit, i: number): Rechenstein[] {
  const n = Math.floor(i / 4)
  const a = n + 6
  const b = 2 + n % 5
  const c = 4 + n % 5
  const d = 2 + n % 3
  const e = 2 + n % 4
  const beispiele: Record<Schwierigkeit, Rechenstein[][]> = {
    1: [
      ['(', a, '+', b, ')', '·', c],
      ['(', a + b + 7, '−', b, ')', '·', d],
      [d, '·', '(', a, '+', c, ')'],
      [c, '·', '(', a + b, '−', b, ')'],
    ],
    2: [
      ['(', a + b * c, '−', b, ')', '·', c, '+', d],
      [a, '+', b, '·', '(', c + d, '−', d, ')'],
      ['(', (a + b) * d, '+', b * d, ')', ':', d, '−', b],
      [a + b * e, '−', '(', b + d, '−', d, ')', '·', e],
    ],
    3: [
      ['(', 26 + 2 * n, '−', 8, ')', ':', 2],
      [a, '+', b, '·', '(', c + d, '−', d * e, ':', e, ')'],
      [a + (b + c) * d, '−', '(', b, '+', c, ')', '·', d, '−', e],
      [a, '+', b, '·', '(', c, '+', d, ')', '·', e],
    ],
  }
  return beispiele[s][i % 4]
}

function rechenvarianten(steine: Rechenstein[]): string[] {
  return steine.flatMap((z, i) => {
    if (!rechenzeichen(z) || typeof steine[i - 1] !== 'number' || typeof steine[i + 1] !== 'number') return []
    return [rechenText(steine.slice(i - 1, i + 2))]
  })
}

function zahlfeld(wert: number, weg: string, rechnung?: { vor: string; nach: string }): NonNullable<Aufgabe['zahl']> {
  return {
    wert, weg, rechnung, etikett: 'Ergebnis', stellen: String(wert).length,
    gesamt: -1, nenner: -1, restZahl: -1, rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
  }
}

function aufgabe(vorlage: Vorlage, schwierigkeit: Schwierigkeit, i: number): Aufgabe {
  const istKlammer = vorlage === 'grund-setze-klammern'
  const steine = istKlammer ? klammerZiel(schwierigkeit, i) : zahlenreihe(schwierigkeit, i,
    vorlage === 'grund-rechne-zuerst' ? 0 : vorlage === 'grund-rechenluecke' ? 10 : 20)
  const kette = rechenkette(steine)!
  const ergebnis = Number(kette.at(-1)![0])
  const text = rechenText(steine)
  const weg = kette.map(rechenText).join(' = ') + '.'
  const pruefweg = i % 2 ? 'Prüfe zuerst die Klammern.' : tipp
  const richtig = (s: string): Antwort => ({ text: s, feedback: weg })
  const falsch = (s: string): Antwort => ({ text: s, feedback: pruefweg })
  let frage: string
  let antworten: Antwort[]
  let richtigeAntwort = 0
  let zahl: Aufgabe['zahl']
  let strahl: Aufgabe['strahl']
  let teile: Aufgabe['teile']

  if (vorlage === 'grund-rechne-zuerst') {
    const zeile = schwierigkeit === 2 ? kette[1] : steine
    const schritte = moeglicheSchritte(zeile)!
    const gesuchte = [...new Set(schritte.map(s => s.text))]
    const andere = [...new Set(rechenvarianten(zeile))].filter(s => !gesuchte.includes(s))
    if (schwierigkeit === 3) {
      frage = `Welche Teilrechnungen darfst du bei ${text} jetzt schon ausrechnen?`
      const korrekt = gesuchte.join(' und ')
      const weitere = [...andere, ...kette.slice(1).flatMap(rechenvarianten)].filter(s => !gesuchte.includes(s))
      const kandidaten = gesuchte.length > 1 ? [...gesuchte, ...weitere] : weitere.flatMap(s => [s, `${korrekt} und ${s}`])
      antworten = [richtig(korrekt), ...[...new Set(kandidaten)].filter(s => s !== korrekt).slice(0, 3).map(falsch)]
      if (i % 2 === 1) {
        const optionen = antworten.map(a => a.text)
        const versatz = i % optionen.length
        const gedreht = [...optionen.slice(versatz), ...optionen.slice(0, versatz)]
        const index = (optionen.length - versatz) % optionen.length
        const s = schritte[0]
        teile = { naechsteFragenVerbergen: true, teile: [
          { art: 'wahl', frage: 'Wähle die passenden Teilrechnungen.', antworten: gedreht, richtig: String(index), tipp },
          { art: 'zahl', frage: `Was ergibt ${s.text}?`, richtig: String(s.wert), etikett: 'Zwischenergebnis', tipp: 'Rechne nur mit den Zahlen dieses Schritts.' },
        ] }
        antworten = [richtig(korrekt)]
      }
    } else {
      frage = schwierigkeit === 2 ? `Aus ${text} wurde ${rechenText(zeile)}. Was rechnest du jetzt?` : `Was rechnest du bei ${text} zuerst?`
      const extras = [...andere, ...rechenvarianten(steine), 'Das Endergebnis', 'Alle Zahlen addieren']
      antworten = [richtig(gesuchte[0]), ...[...new Set(extras)].filter(s => !gesuchte.includes(s)).slice(0, 3).map(falsch)]
    }
  } else if (vorlage === 'grund-rechenluecke') {
    const zeile = schwierigkeit === 1 ? steine : kette[1]
    const schritt = moeglicheSchritte(zeile)![0]
    if (schwierigkeit === 3) {
      frage = `Berechne ${text}. Rechne die Klammern und Teilrechnungen in der richtigen Reihenfolge.`
      zahl = zahlfeld(ergebnis, weg, { vor: `${text} =`, nach: '' })
      antworten = [richtig(String(ergebnis))]
    } else if (schwierigkeit === 2 && i % 4 === 0) {
      frage = `Berechne ${text}. Setze den Punkt auf das Ergebnis.`
      const start = Math.max(0, ergebnis - (1 + (i / 4) % 3))
      strahl = { n: 4, z: ergebnis - start, skala: { start, schritt: 1 }, rueck: Array(5).fill(tipp) }
      antworten = [richtig(String(ergebnis))]
    } else {
      frage = schwierigkeit === 2 ? `Rechne bei ${text} weiter. Welche Zahl fehlt im nächsten Schritt?` : `Was kommt bei ${text} in die Lücke?`
      const vor = `${rechenText(zeile)} = ${rechenText(zeile.slice(0, schritt.von))}`.trim()
      const nach = rechenText(zeile.slice(schritt.bis + 1))
      zahl = zahlfeld(schritt.wert, weg, { vor, nach })
      antworten = [richtig(String(schritt.wert))]
    }
  } else if (istKlammer) {
    const basis = steine.filter(z => z !== '(' && z !== ')')
    const ohne = rechenText(basis)
    frage = `Wo setzt du bei ${ohne} ein Klammerpaar, damit das Ergebnis ${ergebnis} ist?`
    if (schwierigkeit === 3) {
      frage += ' Schreib die ganze Rechnung mit den Klammern auf. Lass das Ergebnis weg.'
      zahl = {
        ...zahlfeld(0, weg), etikett: 'Rechnung',
        term: { richtig: text, maxLaenge: 40, klammern: { basis: ohne, ziel: ergebnis }, fehler: [], tipp: 'Prüfe, was in der Klammer zuerst ausgerechnet wird.' },
      }
      antworten = [richtig(text)]
    } else {
      const andere = [ohne]
      for (let a = 0; a < basis.length; a += 2) {
        for (let b = a + 2; b < basis.length; b += 2) {
          const v: Rechenstein[] = [...basis.slice(0, a), '(', ...basis.slice(a, b + 1), ')', ...basis.slice(b + 1)]
          const damit = rechenText(v)
          if (!klammerPasst(damit.replaceAll(' ', ''), ohne.replaceAll(' ', ''), ergebnis)) andere.push(damit)
        }
      }
      antworten = [richtig(text), ...andere.reverse().slice(0, 3).map(falsch)]
    }
  } else {
    const ersterFehler = schwierigkeit < 3 ? Math.floor(i / 4) % 2 : 1 + i % (kette.length - 2)
    const vorher = kette[ersterFehler]
    const korrekt = rechenText(kette[ersterFehler + 1])
    const schritt = moeglicheSchritte(vorher)![0]
    const hier = moeglicheSchritte(vorher)!
    // Häufiger Fehler: Plus oder Minus überspringt eine Mal- oder Geteilt-Rechnung.
    const ablenkung = vorher.findIndex((z, index) => (z === '+' || z === '−')
      && typeof vorher[index - 1] === 'number' && typeof vorher[index + 1] === 'number'
      && !hier.some(s => s.operator === index))
    const falschesPaar = ablenkung < 0 ? null : vorher.slice(ablenkung - 1, ablenkung + 2)
    const gewollterFehler = falschesPaar && [
      ...vorher.slice(0, ablenkung - 1),
      Number(falschesPaar[0]) + (falschesPaar[1] === '−' ? -1 : 1) * Number(falschesPaar[2]),
      ...vorher.slice(ablenkung + 2),
    ]
    const falscheReihe = gewollterFehler && rechenkette(gewollterFehler)
    const falschNachReihenfolge = falscheReihe && falscheReihe.at(-1)![0] !== ergebnis
      && falscheReihe.flat().every(z => typeof z !== 'number' || Number.isInteger(z))
    const falscheZeile = falschNachReihenfolge ? gewollterFehler! : ersetzeSchritt(vorher, schritt, schritt.wert + (i % 3) + 1)
    const danach = rechenkette(falscheZeile) ?? [falscheZeile]
    const zeilen = [...kette.slice(1, ersterFehler + 1), ...danach.filter(z => z.every(x => typeof x !== 'number' || Number.isInteger(x)))]
    const beschriftet = zeilen.map((z, nr) => `Schritt ${nr + 1} · ${rechenText(z)}`)
    frage = `Wo ist bei ${text} der erste Fehler?`
    if (schwierigkeit === 1) {
      richtigeAntwort = ersterFehler
      antworten = beschriftet.map((z, nr) => nr === ersterFehler ? richtig(z) : falsch(z))
    } else {
      const markieren: AufgabeTeil = { art: 'wahl', frage: 'Markiere den ersten falschen Schritt.', antworten: beschriftet, richtig: String(ersterFehler), tipp: 'Vergleiche jede Zeile mit der Zeile davor.' }
      const wahlliste = [
        korrekt, rechenText(falscheZeile),
        rechenText(ersetzeSchritt(vorher, schritt, schritt.wert + 4)),
      ]
      const versatz = i % wahlliste.length
      const gedreht = [...wahlliste.slice(versatz), ...wahlliste.slice(0, versatz)]
      const korrigieren: AufgabeTeil = schwierigkeit === 2 ? {
        art: 'wahl', frage: `Wie muss der Schritt nach ${rechenText(vorher)} lauten?`,
        antworten: gedreht,
        richtig: String((wahlliste.length - versatz) % wahlliste.length), tipp: 'Rechne genau den nächsten Schritt noch einmal aus.',
      } : {
        art: 'rechnung', frage: `Schreibe die Zeile nach ${rechenText(vorher)} richtig auf. Rechne genau einen Schritt.`,
        etikett: 'Korrigierte Zeile', richtig: korrekt, auch: hier.slice(1).map(s => rechenText(ersetzeSchritt(vorher, s))), tipp: 'Rechne genau den nächsten Schritt noch einmal aus.',
      }
      teile = { naechsteFragenVerbergen: true, teile: [markieren, korrigieren] }
      antworten = [richtig(korrekt)]
    }
  }

  return {
    id: `${vorlage}-${schwierigkeit}-${i}`, vorlage, themaId: 'm1', stufe: 4, schwierigkeit,
    frage, bild: null, antworten, richtig: richtigeAntwort, mischen: antworten.length > 1 && vorlage !== 'grund-fehler-im-rechenweg', hinweise,
    zahl, strahl, teile,
    erklaerung: {
      schritte: kette.slice(1).map((z, nr) => ({ titel: `Schritt ${nr + 1}`, text: rechenText(z), bild: null })),
      merke: regel, merkeBild: null, kontrolle: weg, grundReihenfolgeMitmach: { steine },
    },
  }
}

function pool(vorlage: Vorlage) {
  return ([1, 2, 3] as const).flatMap(s => Array.from({ length: 40 }, (_, i) => aufgabe(vorlage, s, i)))
}

export const grundRechneZuerst = () => pool('grund-rechne-zuerst')
export const grundRechenluecke = () => pool('grund-rechenluecke')
export const grundSetzeKlammern = () => pool('grund-setze-klammern')
export const grundFehlerImRechenweg = () => pool('grund-fehler-im-rechenweg')
