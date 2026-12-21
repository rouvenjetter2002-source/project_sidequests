import type { Aufgabe, GrundZerlegung, Schwierigkeit } from './types'

const vorlagen = { mal: 'grund-mal-zerlegen', geteilt: 'grund-teilen-zerlegen' } as const

export function zerlegungsRechnung(daten: GrundZerlegung) {
  const { zahl, faktor, ersterTeil, art } = daten
  const mal = art === 'mal'
  const zeichen = mal ? '·' : ':'
  const zweiterTeil = zahl - ersterTeil
  const teilrechnung = (teil: number) => `${teil} ${zeichen} ${faktor}`
  const ausrechnen = (teil: number) => mal ? teil * faktor : teil / faktor
  const ersterWert = ausrechnen(ersterTeil)
  const zweiterWert = ausrechnen(zweiterTeil)
  const rechnung = teilrechnung(zahl)
  const zusammen = `${teilrechnung(ersterTeil)} + ${teilrechnung(zweiterTeil)}`
  const ergebnis = ersterWert + zweiterWert
  const gegenzeichen = mal ? ':' : '·'
  const zurueck = `${ersterWert} ${gegenzeichen} ${faktor} + ${zweiterWert} ${gegenzeichen} ${faktor}`
  return { zweiterTeil, ersterWert, zweiterWert, rechnung, teilrechnung, zusammen, ergebnis, zurueck }
}

export function zerlegungsAuswahl(daten: GrundZerlegung) {
  const { zahl, faktor, ersterTeil, art } = daten
  const mal = art === 'mal'
  const paare = [ersterTeil, ...[-1, 1, -2, 2, -3, 3, -4, 4].map(d => ersterTeil + d)
    .filter(teil => teil > 0 && teil < zahl && (mal ? teil % 10 !== 0 : teil % faktor !== 0)).slice(0, 3)]
  return paare.map(teil => ({
    text: `${teil} + ${zahl - teil}`,
    feedback: mal
      ? (teil > ersterTeil ? 'Der erste Teil soll nur aus Zehnern bestehen.' : 'Prüfe, ob der erste Teil alle Zehner enthält.')
      : 'Prüfe, ob du beide Teile ohne Rest teilen kannst.',
  }))
}

export function teilrechnungsAuswahl(daten: GrundZerlegung) {
  const { art, ersterTeil, faktor } = daten
  const { zweiterTeil, teilrechnung, zusammen } = zerlegungsRechnung(daten)
  const ersterTerm = teilrechnung(ersterTeil)
  const zweiterTerm = teilrechnung(zweiterTeil)
  return [
    { text: zusammen, feedback: '' },
    { text: `${ersterTerm} + ${zweiterTeil}`, feedback: 'Beim zweiten Teil fehlt noch eine Rechnung.' },
    { text: `${ersterTerm} − ${zweiterTerm}`, feedback: 'Überlege, was du am Ende mit den beiden Teilergebnissen machst.' },
    { text: `${ersterTerm} + ${zweiterTeil} ${art === 'mal' ? '·' : ':'} ${faktor + 1}`, feedback: 'In beiden Teilrechnungen brauchst du dieselbe Zahl.' },
  ]
}

function aufgabe(daten: GrundZerlegung, schwierigkeit: Schwierigkeit, variante: number): Aufgabe {
  const { zahl, faktor, ersterTeil, art } = daten
  const { zweiterTeil, ersterWert, zweiterWert, teilrechnung, rechnung, zusammen, ergebnis, zurueck } = zerlegungsRechnung(daten)
  const mal = art === 'mal'
  const vorlage = vorlagen[art]
  const zerlegung = `${ersterTeil} + ${zweiterTeil}`
  const weg = daten.rueckwaerts ? `${zurueck} = ${zerlegung} = ${zahl}.` : `${rechnung} = ${zusammen} = ${ersterWert} + ${zweiterWert} = ${ergebnis}.`
  const regel = mal ? 'Multipliziere beide Teile mit derselben Zahl. Zähle die Ergebnisse zusammen.'
    : 'Teile beide Teile durch dieselbe Zahl. Zähle die Ergebnisse zusammen.'
  const tippZerlegung = mal ? 'Welche Zehner und Einer hat die grössere Zahl?'
    : 'Welche zwei Teile lassen sich beide ohne Rest teilen?'
  const tippRechnen = mal ? 'Prüfe, ob du beide Teile mit der gleichen Zahl multiplizierst.'
    : 'Prüfe, ob du beide Teile durch die gleiche Zahl teilst.'
  const tipps = [tippZerlegung, regel, `Beginne mit ${teilrechnung(ersterTeil)}.`]
  const loesung = (text: string) => ({ text, feedback: weg })
  let hinweise = tipps
  let frage: string
  let antworten: Aufgabe['antworten']
  let strahl: Aufgabe['strahl']
  let eingabe: Aufgabe['zahl']

  function feld(wert: number, vor: string, nach: string, tipp: string): NonNullable<Aufgabe['zahl']> {
    return {
      wert, etikett: 'Fehlende Zahl', weg, stellen: String(wert).length,
      rechnung: { vor, nach }, gesamt: -1, nenner: -1, restZahl: -1,
      rueck: { gesamt: tipp, nenner: tipp, rest: tipp, sonst: tipp },
    }
  }

  if (schwierigkeit === 1 && variante % 2 === 0) {
    frage = mal
      ? `Welche Zerlegung hilft bei ${rechnung}? Zerlege ${zahl} in Zehner und Einer.`
      : `Welche Zerlegung hilft bei ${rechnung}? Beide Teile müssen sich ohne Rest durch ${faktor} teilen lassen.`
    antworten = zerlegungsAuswahl(daten)
    antworten[0] = loesung(zerlegung)
    hinweise = [tippZerlegung, mal ? 'Die Teile müssen zusammen die ganze Zahl ergeben.' : 'Prüfe bei beiden Teilen, ob ein Rest übrig bleibt.', tippRechnen]
  } else if (schwierigkeit === 1 || (schwierigkeit === 2 && variante % 4 === 1)) {
    const nurErsterTeil = schwierigkeit === 1
    const wert = nurErsterTeil ? ersterWert : ergebnis
    const schritt = nurErsterTeil && mal ? 10 : 1
    const start = Math.max(0, wert - (1 + variante % 3) * schritt)
    const tipp = nurErsterTeil ? `Rechne nur ${teilrechnung(ersterTeil)}.` : `Rechne ${teilrechnung(ersterTeil)} und ${teilrechnung(zweiterTeil)} getrennt.`
    frage = nurErsterTeil
      ? `Beginne bei ${rechnung} mit ${teilrechnung(ersterTeil)}. Setze den Punkt auf dieses Zwischenergebnis.`
      : `Rechne ${rechnung}. Zerlege dazu ${zahl} in ${zerlegung}. Setze den Punkt auf das ganze Ergebnis.`
    strahl = { n: 4, z: (wert - start) / schritt, skala: { start, schritt }, rueck: Array(5).fill(tipp) }
    antworten = [loesung(String(wert))]
    if (nurErsterTeil) {
      hinweise = ['Rechne vorerst nur mit dem ersten Teil.', tipp, mal ? 'Nutze die Malreihe und beachte die Zehner.' : 'Überlege, wie oft der Teiler in den ersten Teil passt.']
    }
  } else if (schwierigkeit === 2 && variante % 2 === 0) {
    frage = `Du beginnst ${rechnung} mit ${teilrechnung(ersterTeil)}. Was ergibt der zweite Teil?`
    eingabe = feld(zweiterWert, `${rechnung} = ${ersterWert} +`, '', `Was bleibt von ${zahl} nach dem ersten Teil? Berechne nur diesen Rest.`)
    antworten = [loesung(String(zweiterWert))]
  } else if (schwierigkeit === 2) {
    frage = `Du zerlegst bei ${rechnung} die Zahl ${zahl} in ${zerlegung}. Welche beiden Rechnungen brauchst du?`
    antworten = teilrechnungsAuswahl(daten)
    antworten[0] = loesung(zusammen)
    hinweise = [tippRechnen, regel, `Die erste Teilrechnung ist ${teilrechnung(ersterTeil)}.`]
  } else if (daten.rueckwaerts) {
    frage = mal
      ? `Welche Zahl wurde in zwei Teile zerlegt? Die beiden Malrechnungen ergeben ${ersterWert} und ${zweiterWert}.`
      : `Wie viel wurde verteilt? Jede der ${faktor} Gruppen erhält zuerst ${ersterWert} und dann noch ${zweiterWert}.`
    const vor = ''
    const nach = mal ? `· ${faktor} = ${ersterWert} + ${zweiterWert}` : `: ${faktor} = ${ersterWert} + ${zweiterWert}`
    const tipp = mal ? 'Teile jedes der beiden Produkte durch den gemeinsamen Faktor.'
      : 'Rechne aus, wie viel jede Gruppe zusammen erhält. Rechne dann für alle Gruppen.'
    eingabe = feld(zahl, vor, nach, tipp)
    antworten = [loesung(String(zahl))]
    hinweise = ['Überlege, wie du von den beiden Ergebnissen zurückrechnest.', tipp, mal
      ? `Beginne mit ${ersterWert} : ${faktor}.`
      : `Für die erste Menge rechnest du ${ersterWert} · ${faktor}.`]
  } else {
    frage = mal
      ? `Rechne ${rechnung}. Zerlege ${zahl} in Zehner und Einer. Schreibe beide Malrechnungen mit einem Plus dazwischen. Lass das Ergebnis weg.`
      : `Rechne ${rechnung}. Zerlege ${zahl} in zwei Zahlen grösser als 0. Beide müssen sich ohne Rest durch ${faktor} teilen lassen. Schreibe beide Teilrechnungen mit einem Plus dazwischen. Lass das Ergebnis weg.`
    antworten = [loesung(zusammen)]
    eingabe = {
      ...feld(0, '', '', tippRechnen), etikett: 'Teilrechnungen', rechnung: undefined,
      term: { richtig: zusammen, maxLaenge: 32, teilrechnungen: daten, tipp: tippRechnen, fehler: [] },
    }
    hinweise = [tippZerlegung, regel, mal
      ? `Multipliziere die Zehner mit ${faktor} und danach die Einer mit ${faktor}.`
      : `Suche zuerst eine Zahl aus der Malreihe von ${faktor}. Der Rest muss ebenfalls in diese Reihe passen.`]
  }

  return {
    id: `${vorlage}-${zahl}-${faktor}`, themaId: 'm1', stufe: 3, vorlage, schwierigkeit,
    rechenart: art, frage, bild: null, antworten, richtig: 0, mischen: antworten.length > 1,
    hinweise, zahl: eingabe, strahl,
    erklaerung: {
      schritte: [
        daten.rueckwaerts
          ? { titel: 'Finde die fehlende Zahl', text: weg, bild: null }
          : { titel: 'Zerlege die Zahl', text: `${zahl} = ${zerlegung}.`, bild: null },
        { titel: 'Rechne mit beiden Teilen', text: weg, bild: null },
      ],
      merke: regel, merkeBild: null, kontrolle: weg, zerlegungMitmach: daten,
    },
  }
}

// Zehn Zahlen pro Stufe treffen auf acht verschiedene Faktoren oder Teiler.
const malZahlen = [[14, 15, 16, 17, 18, 19, 22, 23, 24, 25], [27, 28, 34, 36, 43, 48, 56, 58, 67, 74], [38, 49, 57, 68, 69, 76, 87, 91, 94, 98]] as const
const malFaktoren = [[3, 4, 5, 6, 7, 8, 9, 2], [6, 7, 8, 9, 3, 4, 5, 12], [7, 8, 9, 12, 13, 14, 15, 16]] as const
const quotienten = [[14, 13, 12, 15, 16, 17, 18, 19, 20, 11], [21, 22, 23, 24, 25, 26, 27, 28, 29, 30], [13, 31, 35, 37, 39, 41, 46, 49, 53, 56]] as const
const teiler = [[6, 4, 5, 3, 7, 8, 9, 2], [6, 7, 8, 9, 11, 12, 13, 14], [12, 13, 14, 15, 16, 17, 18, 19]] as const

function pool(art: GrundZerlegung['art']): Aufgabe[] {
  return ([1, 2, 3] as const).flatMap(schwierigkeit => {
    const grad = schwierigkeit - 1
    const werte = art === 'mal' ? malZahlen[grad] : quotienten[grad]
    const faktoren = art === 'mal' ? malFaktoren[grad] : teiler[grad]
    return werte.flatMap((wert, nr) => faktoren.map((faktor, i) => {
      const zahl = art === 'mal' ? wert : wert * faktor
      const ersteZehner = Math.floor((wert - 1) / 10) * 10
      const ersterTeil = art === 'mal' ? ersteZehner : ersteZehner * faktor
      const variante = nr + i
      const rueckwaerts = schwierigkeit === 3 && variante % 4 === 2
      return aufgabe({ zahl, ersterTeil, faktor, art, rueckwaerts }, schwierigkeit, variante)
    }))
  })
}

export const grundMalZerlegen = () => pool('mal')
export const grundTeilenZerlegen = () => pool('geteilt')
