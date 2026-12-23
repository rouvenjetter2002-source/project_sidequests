import type { GrundZerlegung } from './types'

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
