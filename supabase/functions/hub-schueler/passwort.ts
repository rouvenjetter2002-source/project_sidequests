/*
  Startpasswörter für Kinder: 5 Kleinbuchstaben und 3 Zahlen, z. B. «syxyf738».
  Ohne leicht verwechselbare Zeichen (i, l, o, 0, 1).
  Wird vom Server-Programm hub-schueler benutzt und in Vitest geprüft.
*/
export const BUCHSTABEN = 'abcdefghjkmnpqrstuvwxyz'
export const ZIFFERN = '23456789'

/** Zufällige Stelle 0 … anzahl-1, gleichmässig verteilt (ohne «Modulo-Verzerrung») */
function zufall(anzahl: number): number {
  const grenze = Math.floor(256 / anzahl) * anzahl
  const byte = new Uint8Array(1)
  for (;;) {
    crypto.getRandomValues(byte)
    if (byte[0] < grenze) return byte[0] % anzahl
  }
}

export function neuesStartpasswort(): string {
  let pw = ''
  for (let i = 0; i < 5; i++) pw += BUCHSTABEN[zufall(BUCHSTABEN.length)]
  for (let i = 0; i < 3; i++) pw += ZIFFERN[zufall(ZIFFERN.length)]
  return pw
}
