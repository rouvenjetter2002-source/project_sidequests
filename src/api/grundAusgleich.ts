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
  const betrag = Math.abs(korrektur)
  const gerechnet = art === 'plus' ? 'dazugezählt' : 'abgezogen'
  const aenderung = rund > b ? 'zu viel' : 'zu wenig'
  const menge = rund > b ? `${betrag} wieder` : `noch ${betrag}`
  const letzterSchritt = korrektur > 0 ? `Zähle ${menge} dazu.` : `Ziehe ${menge} ab.`
  const erklaerung = `Du hast ${betrag} ${aenderung} ${gerechnet}. ${letzterSchritt}`
  const untereRundzahl = Math.floor(b / einheit) * einheit
  return {
    original, ersterSchritt, hilfsrechnung, zwischenwert, korrektur, korrekturZeichen, gerechnet, erklaerung,
    ergebnis: zwischenwert + korrektur, rundzahlen: [untereRundzahl, untereRundzahl + einheit],
  }
}

function aufgabe(daten: GrundAusgleich, schwierigkeit: Schwierigkeit, vorlage: typeof vorlagen[number], nr: number): Aufgabe {
  const { b, rund, art } = daten
  const { original, ersterSchritt, hilfsrechnung, zwischenwert, korrektur, korrekturZeichen, ergebnis, gerechnet, erklaerung } = ausgleichsSchritte(daten)
  const betrag = Math.abs(korrektur)
  const falscherBetrag = betrag + 1 + nr % 2
  const zahlMitRichtung = mitVorzeichen(Math.sign(korrektur) * falscherBetrag)
  const falscheRichtung = mitVorzeichen(-korrektur)
  const fehler = [
    { zusatz: falscheRichtung, grund: 'Im zweiten Schritt ist das Rechenzeichen falsch.', tipp: `Hast du mit ${rund} zu viel oder zu wenig ${gerechnet}?` },
    { zusatz: zahlMitRichtung, grund: 'Im zweiten Schritt ist die Zahl zu gross.', tipp: `Wie weit liegen ${b} und ${rund} auseinander?` },
    { zusatz: '', grund: 'Der zweite Schritt fehlt.', tipp: `Rechne mit ${rund}. Danach kommt noch ein kleiner Schritt.` },
  ]
  const rechnungMitErgebnis = `${original} = ${hilfsrechnung} = ${ergebnis}.`
  const weg = `${erklaerung} ${rechnungMitErgebnis}`
  const tipp = `Hast du mit der runden Zahl zu viel oder zu wenig ${gerechnet}?`
  const hinweise = [
    tipp,
    `Wie weit liegen ${b} und ${rund} auseinander? So gross ist der letzte Schritt.`,
    `Rechne zuerst ${ersterSchritt}. Kommt danach noch etwas dazu oder geht etwas weg?`,
  ]
  const fallIstFehler = vorlage === 'grund-denkfehler'
  const mitLetztemSchritt = (zusatz: string) => zusatz ? `${ersterSchritt} ${zusatz}` : ersterSchritt
  const falsch = fehler[nr % fehler.length]
  const versuch = mitLetztemSchritt(falsch.zusatz)
  let frage: string
  let antworten: Aufgabe['antworten']
  if (schwierigkeit === 3) {
    frage = fallIstFehler
      ? `Wo ist der Fehler? ${original} = ${versuch}. Schreibe die rechte Seite richtig auf. Beginne mit ${ersterSchritt}. Lass das Ergebnis weg.`
      : `Rechne ${original}. Beginne mit ${ersterSchritt}. Ergänze den letzten Schritt. Schreibe die ganze Rechnung ohne Ergebnis.`
    antworten = [{ text: hilfsrechnung, feedback: weg }]
  } else if (fallIstFehler && schwierigkeit === 1) {
    frage = `Wo ist der Rechenfehler? ${original} = ${versuch}.`
    const beschreibungen = [...fehler, { grund: 'Die erste Zahl ist falsch.', tipp: 'Vergleiche die erste Zahl links und rechts vom Gleichheitszeichen.' }]
    antworten = [{ text: falsch.grund, feedback: weg }, ...beschreibungen.filter(f => f !== falsch).map(f => ({ text: f.grund, feedback: f.tipp }))]
  } else if (schwierigkeit === 2) {
    frage = fallIstFehler
      ? `Hier steckt ein Fehler. ${original} = ${versuch}. Was muss nach ${ersterSchritt} stehen?`
      : `Du möchtest ${original} rechnen. Du beginnst mit ${ersterSchritt}. Was rechnest du danach?`
    antworten = [{ text: korrekturZeichen, feedback: weg }, ...fehler.map(f => ({ text: f.zusatz || 'Nichts mehr', feedback: f.tipp }))]
  } else {
    frage = `Welche Rechnung ergibt gleich viel wie ${original}? Beginne mit ${ersterSchritt}.`
    antworten = [{ text: hilfsrechnung, feedback: weg }, ...fehler.map(f => ({ text: mitLetztemSchritt(f.zusatz), feedback: f.tipp }))]
  }

  return {
    id: `${vorlage}-${art}-${daten.a}-${b}`, vorlage, rechenart: art, themaId: 'm1', stufe: 2, schwierigkeit,
    frage, antworten, bild: null, richtig: 0, mischen: schwierigkeit !== 3, hinweise,
    zahl: schwierigkeit === 3 ? {
      wert: 0, etikett: 'Rechnung', weg, gesamt: -1, nenner: -1, restZahl: -1,
      rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
      term: { richtig: hilfsrechnung, maxLaenge: 20, tipp, fehler: fehler.map(f => ({ term: mitLetztemSchritt(f.zusatz), text: f.tipp })) },
    } : undefined,
    erklaerung: {
      schritte: [
        { titel: 'Rechne zuerst mit der runden Zahl', text: `${ersterSchritt} = ${zwischenwert}.`, bild: null },
        { titel: 'Was rechnest du danach?', text: weg, bild: null },
      ],
      merke: 'Rechne zuerst mit einer runden Zahl. Prüfe dann, ob du noch etwas dazuzählen oder abziehen musst.',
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
