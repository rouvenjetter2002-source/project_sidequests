import { describe, expect, it } from 'vitest'

/** Hellmodus: Jeder Wert im hellen Satz überschreibt ein Token, das es im dunklen Satz gibt (schützt vor Tippfehlern). */
/* Datei lesen (der Name wird zusammengesetzt, damit die Typprüfung der Oberfläche nichts von Node verlangt) */
const fs = await import('node:' + 'fs')
const css: string = fs.readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const block = (kopf: string) => {
  const i = css.indexOf(kopf)
  expect(i, `${kopf} fehlt`).toBeGreaterThan(-1)
  return css.slice(i, css.indexOf('\n}\n', i))
}
const namen = (text: string) => [...text.matchAll(/^\s+(--[a-z0-9-]+):/gm)].map((m) => m[1])

describe('Hellmodus der Kinderseiten', () => {
  const dunkel = new Set([...namen(block(':root {')), ...namen(block("[data-thema='schueler'] {"))])
  it('überschreibt nur bekannte Tokens', () => {
    const hell = namen(block("[data-thema='schueler'][data-modus='hell'] {"))
    expect(hell.length).toBeGreaterThan(100)
    expect(hell.filter((n) => !dunkel.has(n))).toEqual([])
  })
  it('die dunklen Karten haben ihre Textfarben wieder', () => {
    expect(namen(block("[data-thema='schueler'][data-modus='hell'] .dunkle-karte {")).filter((n) => !dunkel.has(n))).toEqual([])
  })
  it('Text auf Farbe ist in beiden Modi weiss', () => {
    expect(block("[data-thema='schueler'] {")).toContain('--farbe-text-weiss: #ffffff')
    expect(block("[data-thema='schueler'][data-modus='hell'] {")).not.toContain('--farbe-text-weiss')
  })
})
