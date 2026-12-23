import type { GrundAusgleich } from './types'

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
