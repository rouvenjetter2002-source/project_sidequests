import { expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'

it('gibt jeder Aufgabe drei verschiedene Hinweise', () => {
  expect(aufgabenPool.filter((a) => a.hinweise.length !== 3 || new Set(a.hinweise).size !== 3).map((a) => a.id)).toEqual([])
})
it('verrät bei den ergänzten Brüche-Aufgaben die Lösung nicht', () => {
  const typen = ['bruch-sprechen', 'bruch-vergleichen', 'bruch-vergleichen-zaehler', 'bruch-haelfte', 'zahlenstrahl-ablesen', 'zahlenstrahl-setzen', 'bruch-ordnen', 'kuerzen-eingabe']
  const verraet = aufgabenPool.filter((a) => typen.includes(a.vorlage ?? '') && a.antworten[a.richtig] && a.antworten[a.richtig].text.length > 2 && a.hinweise[2].includes(a.antworten[a.richtig].text))
  expect(verraet.map((a) => `${a.id}: ${a.hinweise[2]}`)).toEqual([])
})
