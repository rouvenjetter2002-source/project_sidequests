import { describe, expect, it } from 'vitest'
import { umstellenProduktAufgaben, umstellenPlusMinusAufgaben, umstellenEinsetzenAufgaben, umstellenPruefenAufgaben } from './vorlagenUmstellen7'
import { umstellenAlltagAufgaben, umstellenRueckwaertsAufgaben } from './vorlagenUmstellenAlltag7'
import { formelStimmt, formelWert, formelBuchstaben } from './formelUmstellen'
import type { Aufgabe } from './types'

const pools = [['produkt', umstellenProduktAufgaben], ['plusminus', umstellenPlusMinusAufgaben], ['einsetzen', umstellenEinsetzenAufgaben], ['pruefen', umstellenPruefenAufgaben], ['alltag', umstellenAlltagAufgaben], ['rueckwaerts', umstellenRueckwaertsAufgaben]] as const
const richtigText = (a: Aufgabe) => a.antworten[a.richtig].text
const PROBEN: Record<string, number>[] = [0, 1, 2, 3].map((_, k) => Object.fromEntries('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c, j) => [c, 2 + ((j * 3 + k * 5) % 7) + k * 0.5])))

/** Prüft: Gilt die Formel «R = rechts», dann ergibt die Umstellung «ziel = lösung» wieder den Wert von ziel */
function umstellungStimmt(formel: string, ziel: string, loesung: string): boolean {
  const [R, rechts] = formel.split(' = ')
  return PROBEN.every((w) => {
    const werte = { ...w }
    const r = formelWert(rechts, werte)
    if (r === null) return false
    werte[R] = r
    const l = formelWert(loesung, werte)
    return l !== null && Math.abs(l - w[ziel]) < 1e-9
  })
}

describe('Lernziel 7.6: Aufbau', () => {
  for (const [name, f] of pools) {
    it(`${name}: je Schwierigkeit mindestens 12 Aufgaben, Auswahl mit 4 Antworten, keine Bilder`, () => {
      const l = f('m6', 7)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length, `${name} s${s}`).toBeGreaterThanOrEqual(12)
      for (const a of l) {
        if (!a.zahl) expect(a.antworten.length).toBe(4)
        expect(a.bild ?? null).toBeNull()
      }
    })
  }
})

describe('Lernziel 7.6: Umstellungen nachrechnen', () => {
  it('Produkt und Plus/Minus: richtige Lösung stimmt, falsche nicht', () => {
    for (const f of [umstellenProduktAufgaben, umstellenPlusMinusAufgaben]) {
      for (const a of f('m6', 7)) {
        const m = /Es gilt (.+?)\.(?: \(?.*?\)?\.)? (?:Wie berechnet man (\w)\?|Stelle die Formel um\. Schreibe auf, wie man (\w+) berechnet\.)/.exec(a.frage) ?? /Es gilt (.+?)\. (?:Wie berechnet man (\w)\?|Stelle die Formel um\. Schreibe auf, wie man (\w+) berechnet\.)/.exec(a.frage)
        expect(m, a.frage).not.toBeNull()
        const formel = m![1].replace(/ \(das ist ein Dreieck\)/, '')
        const ziel = m![2] ?? m![3]
        const loesung = a.zahl ? a.zahl.term!.richtig : richtigText(a)
        const F = /^(\w) = (.+)$/.exec(formel)!
        const zielTeil = /^(\d)(\w)$/.exec(ziel)
        if (zielTeil) {
          // Gesucht ist der Teil «2x»: Lösung muss diesen Teil ergeben
          const [R, rechts] = [F[1], F[2]]
          const ok = PROBEN.every((w) => { const wr = { ...w }; wr[R] = formelWert(rechts, wr)!; return Math.abs(formelWert(loesung, wr)! - Number(zielTeil[1]) * w[zielTeil[2]]) < 1e-9 })
          expect(ok, a.id).toBe(true)
        } else {
          expect(umstellungStimmt(formel.replace(/\s*\(.*\)/, ''), ziel, loesung), a.id + ' ' + loesung).toBe(true)
          const falsch = a.zahl ? a.zahl.term!.fehler.map((x) => x.term) : a.antworten.filter((_, i) => i !== a.richtig).map((x) => x.text)
          for (const t of falsch) expect(umstellungStimmt(formel, ziel, t), a.id + ' falsch ' + t).toBe(false)
        }
        if (a.zahl) expect(formelStimmt(loesung, loesung), a.id).toBe(true)
      }
    }
  })
  it('Einsetzen: bekannte Werte ergeben die gesuchte Zahl', () => {
    for (const a of umstellenEinsetzenAufgaben('m6', 7)) {
      const frage = a.frage
      const gesucht = /Wie gross ist (\w)\?/.exec(frage)![1]
      const vals: Record<string, number> = {}
      for (const m of frage.matchAll(/(\w) = (\d+)/g)) vals[m[1]] = Number(m[2])
      const formel = /Es gilt (\w) = (.+?)\./.exec(frage)!
      const w = { ...vals }
      // Ergebnis ausprobieren: Setzt man den Wert für die gesuchte Grösse ein, muss die Formel das bekannte R ergeben
      w[gesucht] = a.zahl!.wert
      expect(formelWert(formel[2], w), a.id).toBe(vals[formel[1]])
    }
  })
  it('Stimmt das?', () => {
    for (const a of umstellenPruefenAufgaben('m6', 7)) {
      if (a.schwierigkeit === 1) {
        const m = /hat (.+?) nach (\w) umgestellt und bekommt \w = (.+?)\. Stimmt das\?/.exec(a.frage)!
        const F = /^(\w) = (.+)$/.exec(m[1])!
        const stimmt = umstellungStimmt(m[1], m[2], m[3])
        expect(richtigText(a) === 'Ja, das stimmt.', a.id).toBe(stimmt)
        if (!stimmt) {
          const plus = /\+/.test(F[2])
          expect(richtigText(a), a.id).toBe(plus ? 'Nein, es muss abgezogen werden.' : 'Nein, es muss geteilt werden.')
        }
      } else if (a.schwierigkeit === 2) {
        const m = /Es gilt (.+?)\. Welche Umstellung nach (\w) ist richtig\?/.exec(a.frage)!
        expect(umstellungStimmt(m[1], m[2], richtigText(a)), a.id).toBe(true)
        a.antworten.forEach((x, i) => { if (i !== a.richtig) expect(umstellungStimmt(m[1], m[2], x.text), a.id + x.text).toBe(false) })
      } else {
        const richtig = /vt/.test(a.frage) ? (() => { const m = /s = (\d+) und t = (\d+)/.exec(a.frage)!; return Number(m[1]) / Number(m[2]) })() : (() => { const m = /y = (\d+) ergibt/.exec(a.frage)!; const t = /x\+(\d+)/.exec(a.frage)![1]; return Number(m[1]) - Number(t) })()
        expect(a.zahl!.wert, a.id).toBe(richtig)
        expect(Number.isInteger(richtig)).toBe(true)
      }
    }
  })
})

describe('Eingabe von Formeln', () => {
  it('gleichwertige Schreibweisen', () => {
    expect(formelStimmt('A:a', 'A:a')).toBe(true)
    expect(formelStimmt('A : a', 'A:a')).toBe(true)
    expect(formelStimmt('A/a', 'A:a')).toBe(true)
    expect(formelStimmt('(u−2b):2', '(u−2b):2')).toBe(true)
    expect(formelStimmt('(u-2b)/2', '(u−2b):2')).toBe(true)
    expect(formelStimmt('u:2−b', '(u−2b):2')).toBe(true)
    expect(formelStimmt('2A:g', '2A:g')).toBe(true)
    expect(formelStimmt('A:g mal 2', '2A:g')).toBe(false)
    expect(formelStimmt('A:ab', 'A:ab')).toBe(true)
    expect(formelStimmt('A:ba', 'A:ab')).toBe(true)
  })
  it('Falsches', () => {
    expect(formelStimmt('a:A', 'A:a')).toBe(false)
    expect(formelStimmt('A−a', 'A:a')).toBe(false)
    expect(formelStimmt('u−2b:2', '(u−2b):2')).toBe(false)
    expect(formelStimmt('A:b', 'A:a')).toBe(false)
    expect(formelStimmt('A:a:', 'A:a')).toBe(false)
    expect(formelStimmt('b = A:a', 'A:a')).toBe(false)
    expect(formelStimmt('A:z', 'A:a')).toBe(false)
    expect(formelBuchstaben('(u−2b):2').sort()).toEqual(['b', 'u'])
  })
})

describe('Lernziel 7.6: Alltag und Rückwärts rechnen', () => {
  const kopf = (a: Aufgabe) => a.frage.match(/[A-Za-z] = [\da-z+−:]*[\da-z]/)![0]
  it('Alltag: Jede Lösung löst die Formel aus dem Text, jede falsche nicht', () => {
    for (const a of umstellenAlltagAufgaben('m6', 7)) {
      expect(umstellungStimmt(kopf(a), 'x', a.zahl?.term?.richtig ?? richtigText(a)), a.frage).toBe(true)
      for (const f of a.zahl?.term?.fehler.map((x) => x.term) ?? a.antworten.filter((_, i) => i !== a.richtig).map((x) => x.text)) expect(umstellungStimmt(kopf(a), 'x', f), `${a.frage} ${f}`).toBe(false)
    }
  })
  it('Rückwärts: Formel, Zahl und erster Schritt stimmen', () => {
    for (const a of umstellenRueckwaertsAufgaben('m6', 7)) {
      const f = kopf(a), v = f.match(/[a-z](?=[^a-z]*$)/)![0]
      if (a.zahl?.term) expect(umstellungStimmt(f, v, a.zahl.term.richtig), a.frage).toBe(true)
      else if (a.zahl) expect(formelWert(f.split(' = ')[1], { [v]: a.zahl.wert }), a.frage).toBe(Number(a.frage.match(/(?:kostet|zahlt) (\d+) Franken/)![1]))
      else { const [, z, c] = f.match(/([+−])(\d+)$/)!; expect(richtigText(a)).toBe(`${z === '+' ? '−' : '+'} ${c}`) }
    }
  })
})
