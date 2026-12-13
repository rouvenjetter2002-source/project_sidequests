import type { Aufgabe, GrundAusgleich, Schwierigkeit } from './types'

const vorlagen = ['grund-hilfsrechnung', 'grund-denkfehler'] as const
const rechenarten = ['plus', 'minus'] as const

export function mitVorzeichen(wert: number): string {
  return wert < 0 ? `− ${-wert}` : `+ ${wert}`
}

export function ausgleichsSchritte(daten: GrundAusgleich) {
  const { a, b, rund, einheit, art } = daten
  const faktor = art === 'plus' ? 1 : -1
  const zwischenwert = a + faktor * rund
  const korrektur = faktor * (b - rund)
  const korrekturZeichen = mitVorzeichen(korrektur)
  const original = `${a} ${mitVorzeichen(faktor * b)}`
  const ersterSchritt = `${a} ${mitVorzeichen(faktor * rund)}`
  const hilfsrechnung = `${ersterSchritt} ${korrekturZeichen}`
  const untereRundzahl = Math.floor(b / einheit) * einheit
  return {
    original, ersterSchritt, hilfsrechnung, zwischenwert, korrektur, korrekturZeichen,
    ergebnis: zwischenwert + korrektur, rundzahlen: [untereRundzahl, untereRundzahl + einheit],
  }
}

function aufgabe(daten: GrundAusgleich, schwierigkeit: Schwierigkeit, vorlage: typeof vorlagen[number], nr: number): Aufgabe {
  const { b, rund, art } = daten
  const { original, ersterSchritt, hilfsrechnung, zwischenwert, korrektur, korrekturZeichen, ergebnis } = ausgleichsSchritte(daten)
  const betrag = Math.abs(korrektur)
  const falscherBetrag = betrag + 1 + nr % 2
  const zahlMitRichtung = mitVorzeichen(Math.sign(korrektur) * falscherBetrag)
  const falscheRichtung = mitVorzeichen(-korrektur)
  const fehler = [
    { zusatz: falscheRichtung, grund: 'Beim Ausgleich zeigt der Sprung in die falsche Richtung.', tipp: 'Ist die ursprüngliche Zahl grösser oder kleiner als die runde Zahl?' },
    { zusatz: zahlMitRichtung, grund: 'Der Ausgleich ist zu gross.', tipp: 'Bestimme den Abstand zwischen der ursprünglichen und der runden Zahl.' },
    { zusatz: '', grund: 'Der Ausgleich fehlt.', tipp: 'Nach dem Runden fehlt noch ein kleiner Schritt.' },
  ]
  const weg = `${original} = ${hilfsrechnung} = ${ergebnis}.`
  const tipp = 'Überlege, was sich durch das Runden geändert hat.'
  const hinweise = [
    tipp,
    'Vergleiche die ursprüngliche Zahl mit der runden Zahl. Ihr Abstand gibt die Grösse des Ausgleichs an.',
    `Rechne zuerst ${ersterSchritt}. Überlege dann, in welche Richtung du den Unterschied ausgleichst.`,
  ]
  const fallIstFehler = vorlage === 'grund-denkfehler'
  const ohneAusgleich = (zusatz: string) => zusatz ? `${ersterSchritt} ${zusatz}` : ersterSchritt
  const falsch = fehler[nr % fehler.length]
  const versuch = ohneAusgleich(falsch.zusatz)
  let frage: string
  let antworten: Aufgabe['antworten']
  if (schwierigkeit === 3) {
    frage = fallIstFehler
      ? `Verbessere die rechte Seite: ${original} = ${versuch}. Behalte die ${rund} bei und schreibe die ganze Hilfsrechnung ohne Ergebnis.`
      : `Schreibe eine Hilfsrechnung zu ${original}. Rechne zuerst mit ${rund} und gleiche danach aus. Schreibe nur die Hilfsrechnung ohne Ergebnis.`
    antworten = [{ text: hilfsrechnung, feedback: weg }]
  } else if (fallIstFehler && schwierigkeit === 1) {
    frage = `Was ist der Denkfehler? ${original} = ${versuch}.`
    const beschreibungen = [...fehler, { grund: 'Die erste Zahl wurde verändert.', tipp: 'Vergleiche die erste Zahl links und rechts vom Gleichheitszeichen.' }]
    antworten = [{ text: falsch.grund, feedback: weg }, ...beschreibungen.filter(f => f !== falsch).map(f => ({ text: f.grund, feedback: f.tipp }))]
  } else if (schwierigkeit === 2) {
    frage = fallIstFehler
      ? `Verbessere den Ausgleich: ${original} = ${versuch}. Was gehört nach ${ersterSchritt}?`
      : `Du rechnest ${original}. Was gehört nach ${ersterSchritt}, damit die Rechnung gleich viel ergibt?`
    antworten = [{ text: korrekturZeichen, feedback: weg }, ...fehler.map(f => ({ text: f.zusatz || 'Kein Ausgleich', feedback: f.tipp }))]
  } else {
    frage = `Welche Hilfsrechnung passt zu ${original}? Rechne zuerst mit ${rund}.`
    antworten = [{ text: hilfsrechnung, feedback: weg }, ...fehler.map(f => ({ text: ohneAusgleich(f.zusatz), feedback: f.tipp }))]
  }

  return {
    id: `${vorlage}-${art}-${daten.a}-${b}`, vorlage, rechenart: art, themaId: 'm1', stufe: 2, schwierigkeit,
    frage, antworten, bild: null, richtig: 0, mischen: schwierigkeit !== 3, hinweise,
    zahl: schwierigkeit === 3 ? {
      wert: 0, etikett: 'Hilfsrechnung', weg, gesamt: -1, nenner: -1, restZahl: -1,
      rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
      term: { richtig: hilfsrechnung, maxLaenge: 20, tipp, fehler: fehler.map(f => ({ term: ohneAusgleich(f.zusatz), text: f.tipp })) },
    } : undefined,
    erklaerung: {
      schritte: [
        { titel: 'Rechne zuerst mit der runden Zahl', text: `${ersterSchritt} = ${zwischenwert}.`, bild: null },
        { titel: 'Gleiche den Unterschied aus', text: weg, bild: null },
      ],
      merke: 'Rechne zuerst mit einer runden Zahl. Gleiche danach den Unterschied aus.',
      merkeBild: null, kontrolle: weg, ausgleichMitmach: daten,
    },
  }
}

function varianten(vorlage: typeof vorlagen[number]): Aufgabe[] {
  // Je 20 Aufgaben zum Auf- und Abrunden für jede der beiden Rechenarten.
  const liste: Aufgabe[] = []
  const abstandVorlage = vorlage === 'grund-denkfehler' ? 1 : 0
  const rundeZahlen = {
    1: [10, 20, 30, 40, 50],
    2: [20, 40, 60, 80, 100],
    3: [100, 200, 300, 400, 500],
  } as const
  const rundungsAbstaende = {
    1: [1, 2],
    2: [3, 4],
    3: [2, 3, 8, 9, 12, 18, 23],
  } as const
  for (const schwierigkeit of [1, 2, 3] as const) {
    const abstaende = rundungsAbstaende[schwierigkeit]
    for (const art of rechenarten) {
      for (const richtung of [-1, 1]) {
        for (let i = 0; i < 20; i++) {
          const rund = rundeZahlen[schwierigkeit][i % 5]
          const betrag = abstaende[(i + (richtung > 0 ? 1 : 0)) % abstaende.length]
          const b = rund + richtung * betrag
          const rest = 7 + 2 * (i % 10) + abstandVorlage
          const a = schwierigkeit === 3 ? rund + 124 + 20 * Math.floor(i / 5) + rest
            : rund + (schwierigkeit === 1 ? 4 : 12) + 6 * Math.floor(i / 5) + rest
          const einheit = schwierigkeit === 3 ? 100 : 10
          liste.push(aufgabe({ a, b, rund, art, einheit }, schwierigkeit, vorlage, i))
        }
      }
    }
  }
  return liste
}

export const grundHilfsrechnung = () => varianten('grund-hilfsrechnung')
export const grundDenkfehler = () => varianten('grund-denkfehler')
