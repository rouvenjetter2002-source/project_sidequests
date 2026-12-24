import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { genauGleich, wirktGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon, LERNZIELE_NEGATIV } from './lernziele'
import { negativAuswahl, NEGATIV_NAMEN, NEGATIV_VORLAGEN } from './negativAufgaben'
import { NEGATIV_BEHAUPTUNGEN } from './negativStufe7'
import { auswahlZahlen, FELDNAMEN, klammer, moeglich, regelStimmt, liesDez, liesGanz, mz, nurDez, nurGanz, ohneBruch, rund, wechsle, type NegativSpiel } from './negativSpiel'
import { api } from './index'

const alle = aufgabenPool.filter((a) => a.themaId === 'm13')
const mit = <A extends NegativSpiel['art']>(art: A) => alle.filter((a) => a.spiel?.art === art).map((a) => ({ a, s: a.spiel as Extract<NegativSpiel, { art: A }> }))
/** Alle Zahlen eines Textes, auch negative */
const zahlen = (t: string) => (ohneBruch(t).match(/−?\d+(?:\.\d+)?/g) ?? []).map((x) => liesDez(x))
/** Ein Tipp nennt die Lösung nicht */
const ohneLoesung = (id: string, text: string, wert: number) => expect(zahlen(text), `${id} ${text}`).not.toContain(wert)
/** Ohne feste Leerzeichen */
const glatt = (t: string) => t.replace(/\u00a0/g, ' ')
/** Rechnungen in Texten nachrechnen */
function falsch(t: string): string | null {
  const D = '\\d+(?:\\.\\d+)?', Z = `(?:−?${D}|\\(−${D}\\))`
  /* Eine Rechnung in Klammern ist zuerst eine Zahl: −2 ⋅ (5 − 9) */
  const innen = (x: string) => x.replace(new RegExp(`\\((${D}) − (${D})\\)`, 'g'), (_, a, b) => klammer(rund(Number(a) - Number(b))))
  for (const m of innen(ohneBruch(glatt(t))).matchAll(new RegExp(`(?<![+−⋅÷:] |[\\d.−(□])(${Z}(?: [+−⋅÷:] ${Z})+) = (−?${D})(?!\\d|\\.\\d| [+−⋅÷:])`, 'g'))) {
    /* Zuerst mal und geteilt, dann plus und minus */
    const [erste, ...rest] = m[1].replace(/[()]/g, '').split(/ (?=[+−⋅÷:] )/), glieder = [liesDez(erste)]
    for (const x of rest) { const n = liesDez(x.slice(2)), k = glieder.length - 1; if (x[0] === '⋅') glieder[k] *= n; else if (x[0] === '+' || x[0] === '−') glieder.push(x[0] === '+' ? n : -n); else glieder[k] /= n }
    if (rund(glieder.reduce((x, y) => x + y, 0)) !== liesDez(m[2])) return m[0]
  }
  return null
}

describe('Negative Zahlen: Aufbau', () => {
  it('das Nachrechnen der Texte erkennt Fehler', () => {
    for (const t of ['2 ⋅ 5 ⋅ 5 = 50.', '−3 ⋅ (−4) = 12', '3 − 8 = −5', '3 + 2 ⋅ (−4) = −5', '−36 ÷ (−9) = 4', '−2 ⋅ (5 − 9) + 3 = 11.', '0.5 ⋅ (−7) − 1.5 = −5', '−{1|2} ⋅ (4 − 10) = 3', '2.4 + 3.8 = 6.2.']) expect(falsch(t), t).toBeNull()
    for (const t of ['2 ⋅ 5 ⋅ 5 = 40.', '−3 ⋅ (−4) = −12', '3 − 8 = 5', '−36 ÷ (−9) = −4', '−2 ⋅ (5 − 9) + 3 = −5.', '0.5 ⋅ (−7) − 1.5 = −4.25', '−{1|2} ⋅ (4 − 10) = −3', '2.4 + 3.8 = 6.1.']) expect(falsch(t), t).not.toBeNull()
  })
  it.each([1, 2, 3, 4, 5, 6, 7])('Level %i: 2 Lernziele mit je 2 Aufgabentypen, 400 bis 600 Aufgaben', (stufe) => {
    const typen = NEGATIV_VORLAGEN.filter((v) => lernzielVon(v)?.stufe === stufe), da = alle.filter((a) => typen.includes(a.vorlage ?? ''))
    expect(typen).toHaveLength(4); expect(LERNZIELE_NEGATIV.filter((l) => l.stufe === stufe)).toHaveLength(2)
    expect(da.length).toBeGreaterThanOrEqual(400); expect(da.length).toBeLessThanOrEqual(600)
    for (const v of typen) {
      expect(NEGATIV_NAMEN[v], v).toBeTruthy()
      for (const s of [1, 2, 3]) expect(new Set(da.filter((a) => a.vorlage === v && a.schwierigkeit === s).map(wirktGleich)).size, `${v} ${s}`).toBeGreaterThanOrEqual(12)
    }
  })
  it('jede Lösung wird als richtig erkannt, der Start nie', () => {
    for (const a of alle.filter((x) => x.spiel)) {
      const s = a.spiel!, l = spielLoesung(s)
      expect(spielBereit(s, l), a.id).toBe(true); expect(pruefeSpiel(s, l).richtig, a.id).toBe(true)
      expect(spielBereit(s, spielStart(s)), a.id).toBe(false); expect(pruefeSpiel(s, spielStart(s)).richtig, a.id).toBe(false)
      expect(spielText(s, l), a.id).not.toMatch(/undefined|NaN|-/)
    }
  })
  it('jede Runde hat 10 verschiedene Aufgaben, auch pro Aufgabentyp', async () => {
    for (let i = 0; i < 12; i++) { const r = await api.startRunde('1', 'mathe', 'm13', undefined, (i % 7 + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7); expect(new Set(r!.aufgaben.map(genauGleich)).size).toBe(10); expect(new Set(r!.aufgaben.map((a) => lernzielVon(a.vorlage)?.id)).size).toBe(2) }
    for (const v of NEGATIV_VORLAGEN) { const r = await api.startRunde('1', 'mathe', 'm13', v); expect(new Set(r!.aufgaben.map(genauGleich)).size, v).toBe(10) }
  })
  it('Eingabe: jedes Minuszeichen gilt, der Knopf wechselt das Vorzeichen', () => {
    for (const t of ['−4', '-4', '–4', ' -4 ']) expect(liesGanz(t)).toBe(-4)
    expect(liesGanz('+4')).toBe(4); for (const t of ['', '−', '4-', '−−4']) expect(liesGanz(t), t).toBeNaN()
    expect(nurGanz('-1a2')).toBe('−12'); expect(nurGanz('5-')).toBe('5'); expect(wechsle('5')).toBe('−5'); expect(wechsle('−5')).toBe('5'); expect(wechsle('')).toBe('−')
    for (const t of ['−0.5', '-0,5', '–.5', ' -0.50 ']) expect(liesDez(t), t).toBe(-0.5)
    for (const t of ['', '−', '.', '1.2.3', '2-']) expect(liesDez(t), t).toBeNaN()
    expect(nurDez('-1,2a5')).toBe('−1,25'); expect(nurDez('1.2.3')).toBe('1.23'); expect(nurDez('-')).toBe('−'); expect(nurDez('.5')).toBe('.5')
  })
})

describe('Negative Zahlen, Level 1: Lösungen nachrechnen', () => {
  it('Thermometer: aus dem Text neu gerechnet, Tipps passen', () => {
    for (const { a, s } of mit('nThermometer')) {
      const z = zahlen(a.frage), soll = a.schwierigkeit === 3 ? z[0] + (a.frage.includes('kälter') ? -z[1] : z[1]) : z[0]
      expect(s.wert, a.frage).toBe(soll); expect(s.wert > s.von && s.wert < s.bis && s.start !== s.wert && s.start <= s.bis, a.id).toBe(true)
      for (const f of s.fehler) { ohneLoesung(a.id, f.text, s.wert); expect(pruefeSpiel(s, [mz(f.wert)]).rueck).toBe(f.text) }
      expect(pruefeSpiel(s, [mz(-s.wert)]).rueck, a.id).not.toBe(s.tipp)
    }
    const b = mit('nThermometer').filter(({ a }) => a.schwierigkeit === 3)
    expect(b.some(({ a, s }) => zahlen(a.frage)[0] > 0 && s.wert < 0)).toBe(true); expect(b.some(({ a, s }) => zahlen(a.frage)[0] < 0 && s.wert > 0)).toBe(true)
  })
  it('Was ist hier null: Vorzeichen und Betrag aus dem Text neu bestimmt', () => {
    const minus = /Untergeschoss|bezahlt mit der Karte|vor dem Start|verliert|unter dem Meeresspiegel/
    for (const { a, s } of mit('nZahlen').filter((x) => x.a.vorlage === 'negativ1-null')) {
      const z = zahlen(a.frage).filter((x) => x !== 0), w = s.felder.map((f) => f.wert)
      if (a.schwierigkeit === 1) expect(w, a.frage).toEqual([z[0], -z[1]])
      if (a.schwierigkeit === 2) expect(w, a.frage).toEqual([minus.test(a.frage) ? -z[0] : z[0]])
      if (a.schwierigkeit === 3) expect(w, a.frage).toEqual([z[1] - z[0]])
      s.felder.forEach((f, i) => {
        const gibt = (n: number) => pruefeSpiel(s, w.map((x, j) => mz(j === i ? n : x)))
        expect(gibt(-f.wert).rueck, a.id).toBe(f.vorzeichen); ohneLoesung(a.id, f.vorzeichen, f.wert)
        for (const x of f.fehler ?? []) { expect(gibt(x.wert).rueck, a.id).toBe(x.text); ohneLoesung(a.id, x.text, f.wert) }
      })
      expect(!!s.szene, a.id).toBe(a.schwierigkeit === 1)
    }
    for (const s of [2, 3]) for (const v of [-1, 1]) expect(mit('nZahlen').filter((x) => x.a.vorlage === 'negativ1-null' && x.a.schwierigkeit === s && Math.sign(x.s.felder[0].wert) === v).length).toBeGreaterThanOrEqual(8)
  })
  it('Zahlen aufhängen: Jeder Haken gibt es, Tipps passen zum Fehler', () => {
    for (const { a, s } of mit('nHaengen')) {
      expect(zahlen(a.frage), a.id).toEqual(s.karten); expect(new Set([...s.karten, ...s.da]).size, a.id).toBe(s.karten.length + s.da.length)
      for (const k of [...s.karten, ...s.da]) { expect(k % s.schritt === 0 && k >= s.von && k <= s.bis, a.id).toBe(true) }
      const i = s.karten.findIndex((k) => k < 0), j = s.karten.findIndex((k, n) => k < 0 && n > i), l = s.karten.map(mz), tausch = [...l]; [tausch[i], tausch[j]] = [l[j], l[i]]
      expect(pruefeSpiel(s, l.map((x, n) => (n === i ? mz(-s.karten[i]) : x))).rueck, a.id).toMatch(/kleiner als 0/); expect(pruefeSpiel(s, tausch).rueck, a.id).toMatch(/näher bei der Null/)
    }
    const s: NegativSpiel = { art: 'nHaengen', von: -16, bis: 12, schritt: 4, da: [0, 8], karten: [-4, -12] }
    expect(pruefeSpiel(s, ['−8', '−12']).rueck).toMatch(/mehr als 1. Schau dir 0 und 8 an/); expect(pruefeSpiel({ ...s, da: [0, 4] }, ['−8', '−12']).rueck).toMatch(/zähle die Haken/)
  })
  it('Frosch: Er sitzt auf einem Strich oder genau in der Mitte', () => {
    for (const { a, s } of mit('nFrosch')) {
      if (a.schwierigkeit === 3) { const [x, y] = zahlen(a.frage); expect(s.wert - x, a.id).toBe(y - s.wert); expect(s.strich, a.id).toBe(0) }
      else { expect(s.wert % s.strich === 0 && s.wert >= s.von && s.wert <= s.bis && s.von % s.strich === 0, a.id).toBe(true); expect(s.schrift, a.id).not.toContain(s.wert); if (a.schwierigkeit === 1) expect(s.strich).toBe(1); else expect(s.strich).toBeGreaterThan(1) }
      for (const f of s.fehler) { ohneLoesung(a.id, f.text, s.wert); expect(pruefeSpiel(s, [mz(f.wert)]).rueck).toBe(f.text); if (/weiter weg/.test(f.text)) expect(Math.abs(s.wert)).toBeGreaterThan(s.schrift[1]); if (/näher bei/.test(f.text)) expect(Math.abs(s.wert)).toBeLessThan(s.schrift[1]) }
    }
  })
  it('Beispiele aus der freigegebenen Beschreibung', () => {
    const f: NegativSpiel = { art: 'nFrosch', von: -9, bis: 3, strich: 0, schrift: [-9, 3], wert: -3, fehler: [], tipp: 't' }
    expect(pruefeSpiel(f, ['-3']).richtig).toBe(true); expect(pruefeSpiel(f, ['3']).richtig).toBe(false)
  })
})

describe('Negative Zahlen, Level 2: Lösungen nachrechnen', () => {
  const von = (v: string, s: number) => alle.filter((a) => a.vorlage === v && a.schwierigkeit === s)
  it('Kälter oder wärmer, leicht: Ort aus dem Text neu bestimmt', () => {
    for (const a of von('negativ2-kaelter', 1)) {
      const teile = a.frage.split('. Wo ist')[0].split(/, | und /), z = teile.map((t) => zahlen(t)[0]), ziel = a.frage.includes('kältesten') ? Math.min(...z) : Math.max(...z)
      expect(a.antworten, a.id).toHaveLength(4); expect(new Set(z).size, a.id).toBe(4)
      const richtig = a.antworten[a.richtig].text
      expect(zahlen(teile.find((t) => t.toLowerCase().includes(richtig.toLowerCase()))!)[0], a.frage).toBe(ziel)
      a.antworten.forEach((x, k) => { if (k !== a.richtig) { ohneLoesung(a.id, x.feedback, ziel); expect(x.feedback.toLowerCase(), a.id).not.toContain(richtig.toLowerCase()) } })
    }
  })
  it('Ordnen: Jeder Tausch zweier Karten gibt einen passenden Tipp', () => {
    for (const { a, s } of mit('nOrdnen').filter(({ s }) => !s.zahlen)) {
      const l = spielLoesung(s), z = l.map(liesGanz)
      expect(z.every((x, i) => !i || z[i - 1] < x) && new Set(z).size === 5, a.id).toBe(true)
      expect(pruefeSpiel(s, [...l].reverse()).rueck).toMatch(/bei der wärmsten Temperatur begonnen/)
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const t = [...l]; [t[i], t[j]] = [l[j], l[i]]; const p = pruefeSpiel(s, t); expect(p.richtig).toBe(false); expect(p.rueck, a.id).toMatch(j === 4 && i === 3 ? /Über der Null/ : /noch nicht|Über der Null/) }
    }
  })
  it('Passende Zahlen antippen: Grenzen, zu wenig und zu viel', () => {
    for (const { a, s } of mit('nAuswahl')) {
      const [u, o] = zahlen(a.frage), l = auswahlZahlen(s), soll = l.filter((x) => x > u && x < o), ein = (f: (x: number) => boolean) => l.map((x) => (f(x) ? 'x' : ''))
      expect(spielText(s, spielLoesung(s)), a.id).toBe(soll.map(mz).join(', ')); expect(soll.length).toBe(o - u - 1); expect(l[0] < u && l[l.length - 1] > o, a.id).toBe(true)
      expect(pruefeSpiel(s, ein((x) => x >= u && x <= o)).rueck, a.id).toMatch(/Gehören die beiden Grenzen dazu/)
      expect(pruefeSpiel(s, ein((x) => x > u && x < o - 1)).rueck, a.id).toMatch(/noch mehr/)
      expect(pruefeSpiel(s, ein((x) => x > u)).rueck, a.id).toContain(`grösser als ${mz(o)}`); expect(pruefeSpiel(s, ein((x) => x < o)).rueck, a.id).toContain(`kleiner als ${mz(u)}`)
    }
  })
  it('Zahlen bauen: alle Kombinationen durchprobiert', () => {
    for (const { a, s } of mit('nBauen')) {
      const alleZahlen = s.ziffern.flatMap((x) => s.ziffern.filter((y) => y !== x).flatMap((y) => [10 * x + y, -10 * x - y])).sort((x, y) => x - y)
      const nahe = a.frage.match(/bei (−?\d+) liegt/), ziel = nahe && liesGanz(nahe[1])
      const sortiert = ziel === null ? [] : [...alleZahlen].sort((x, y) => Math.abs(x - ziel) - Math.abs(y - ziel))
      if (ziel !== null) expect(Math.abs(sortiert[0] - ziel), a.id).toBeLessThan(Math.abs(sortiert[1] - ziel))
      const soll = ziel !== null ? sortiert[0] : a.frage.includes('grösste negative') ? Math.max(...alleZahlen.filter((x) => x < 0)) : a.frage.includes('grösste') ? alleZahlen[alleZahlen.length - 1] : alleZahlen[0]
      expect(s.wert, a.frage).toBe(soll)
      for (const x of alleZahlen) {
        const p = pruefeSpiel(s, [x < 0 ? '−' : '', ...String(Math.abs(x))])
        expect(p.richtig, `${a.id} ${x}`).toBe(x === soll)
        if (x !== soll) { ohneLoesung(a.id, p.rueck, soll); expect(p.rueck, a.id).not.toBe(s.tipp); if (/näher bei der Null/.test(p.rueck)) expect(Math.abs(x)).toBeGreaterThan(Math.abs(soll)) }
      }
    }
  })
  it('Spiegel: antippen, Gegenzahlen und rückwärts', () => {
    for (const { a, s } of mit('nSpiegel')) {
      expect(s.wert, a.frage).toBe(-zahlen(a.frage)[0])
      for (let x = s.von; x <= s.bis; x++) if (x !== s.wert) { const p = pruefeSpiel(s, [mz(x)]); expect(p.richtig).toBe(false); expect(zahlen(p.rueck)).toEqual([]) }
    }
    for (const a of von('negativ2-spiegel', 2)) { const s = a.spiel as Extract<NegativSpiel, { art: 'nPaar' }>, d = zahlen(a.frage)[0]; expect(s.werte[1] - s.werte[0], a.id).toBe(d); expect(s.werte[0] + s.werte[1], a.id).toBe(0) }
    const mal: Record<string, number> = { zweimal: 2, dreimal: 3, viermal: 4, fünfmal: 5 }
    for (const a of von('negativ2-spiegel', 3)) {
      const s = a.spiel as Extract<NegativSpiel, { art: 'nZahlen' }>, z = zahlen(a.frage), n = mal[a.frage.match(/(\w|ü)+mal(?= nach)/)?.[0] ?? '']
      if (n) { let x = z[0]; for (let i = 0; i < n; i++) x = -x; expect(s.felder[0].wert, a.frage).toBe(x) }
      else { const w = s.felder[0].wert; expect(-w + (a.frage.includes('rechts') ? z[0] : -z[0]), a.frage).toBe(z[1]) }
    }
  })
  it('Abstand: aus dem Text neu gerechnet', () => {
    for (const s of [1, 2]) for (const a of von('negativ2-abstand', s)) {
      const p = a.spiel as Extract<NegativSpiel, { art: 'nZahlen' }>, [x, y] = zahlen(a.frage)
      expect(p.felder[0].wert, a.frage).toBe(Math.abs(x - y)); expect(!!p.strahl, a.id).toBe(s === 1)
      for (const f of p.felder[0].fehler ?? []) ohneLoesung(a.id, f.text, p.felder[0].wert)
    }
    expect(von('negativ2-abstand', 2).filter((a) => zahlen(a.frage).every((x) => x < 0)).length).toBeGreaterThanOrEqual(12)
    for (const a of von('negativ2-abstand', 3)) { const p = a.spiel as Extract<NegativSpiel, { art: 'nPaar' }>, [m, d] = zahlen(a.frage); expect(p.werte, a.frage).toEqual([m - d, m + d]) }
  })
  it('Zwei Zahlen: Reihenfolge egal, Tipps nennen die Lösung nicht', () => {
    for (const { a, s } of mit('nPaar')) {
      if (s.produkt !== undefined) continue
      const [x, y] = s.werte
      expect(pruefeSpiel(s, [mz(y), mz(x)]).richtig, a.id).toBe(true); expect(pruefeSpiel(s, [mz(x), mz(x)]).richtig, a.id).toBe(false); expect(pruefeSpiel(s, [mz(99), mz(y)]).rueck, a.id).toBe(s.einzeln)
      for (const f of s.fehler) { const p = pruefeSpiel(s, f.werte.map(mz)); expect(p.richtig, a.id).toBe(false); expect(p.rueck).toBe(f.text) }
    }
  })
})

describe('Negative Zahlen, Level 3: Lösungen nachrechnen', () => {
  type Zahlen = Extract<NegativSpiel, { art: 'nZahlen' }>
  const von = (v: string, s: number) => alle.filter((a) => a.vorlage === v && a.schwierigkeit === s)
  /** Jeder Tipp erscheint bei seinem Fehler und nennt die Lösung nicht */
  const tippsPassen = (id: string, s: Zahlen, inDerFrage?: number) => s.felder.forEach((f, i) => {
    const gibt = (n: number) => pruefeSpiel(s, s.felder.map((x, j) => mz(j === i ? n : x.wert))).rueck
    if (!(f.fehler ?? []).some((x) => x.wert === -f.wert)) expect(gibt(-f.wert), id).toBe(f.vorzeichen)
    /* Der Start steht schon in der Frage, ein Tipp darf ihn wiederholen */
    const ohne = (t: string) => { if (f.wert !== inDerFrage) ohneLoesung(id, t, f.wert) }
    ohne(f.vorzeichen)
    for (const x of f.fehler ?? []) { if (x.wert !== -f.wert) expect(gibt(x.wert), id).toBe(x.text); ohne(x.text) }
  })
  it('Lift: jede Fahrt aus dem Text neu gefahren', () => {
    const fahrten = (t: string) => [...t.matchAll(/(\d+) (?:Stockwerke )?nach (oben|unten)/g)].map((m) => (m[2] === 'oben' ? 1 : -1) * Number(m[1]))
    for (const { a, s } of mit('nLift')) {
      const [start] = zahlen(a.frage), [d] = fahrten(a.frage)
      expect(s.start, a.frage).toBe(start); expect(s.wert, a.frage).toBe(start + d); expect(s.wert >= s.von && s.wert <= s.bis, a.id).toBe(true)
      for (const f of s.fehler) { ohneLoesung(a.id, f.text, s.wert); expect(pruefeSpiel(s, [mz(f.wert)]).rueck).toBe(f.text); if (/unter dem Start/.test(f.text)) expect(f.wert).toBeGreaterThanOrEqual(start); if (/über dem Start/.test(f.text)) expect(f.wert).toBeLessThanOrEqual(start) }
    }
    for (const g of [2, 3]) for (const a of von('negativ3-lift', g)) {
      const s = a.spiel as Zahlen, [d1, d2] = fahrten(a.frage), da = liesGanz(a.frage.match(/im Stock (−?\d+)/)![1])
      expect(fahrten(a.frage)).toHaveLength(2); expect(s.felder[0].wert, a.frage).toBe(g === 2 ? da + d1 + d2 : da - d1 - d2); tippsPassen(a.id, s)
    }
  })
  it('Konto: neuer Stand und Buchung aus dem Text neu gerechnet', () => {
    for (const g of [1, 2]) for (const a of von('negativ3-konto', g)) {
      const s = a.spiel as Zahlen, [x, b] = zahlen(a.frage)
      expect(s.felder[0].wert, a.frage).toBe(a.frage.includes('einbezahlt') ? x + b : x - b); tippsPassen(a.id, s)
      expect(!!s.auszug, a.id).toBe(g === 1); if (s.auszug) expect(s.auszug.map((z) => z[1]), a.id).toEqual([x, -b])
    }
    for (const { a, s } of mit('nBuchung')) {
      const [x, y] = zahlen(a.frage), wort = y > x ? 'einbezahlt' : 'ausgegeben', anders = y > x ? 'ausgegeben' : 'einbezahlt', d = Math.abs(y - x)
      expect([s.vorher, s.nachher], a.frage).toEqual([x, y]); expect(spielLoesung(s), a.frage).toEqual([wort, String(d)])
      expect(pruefeSpiel(s, [anders, String(d)]), a.id).toMatchObject({ richtig: false, marken: ['fast', 'richtig'] })
      expect(pruefeSpiel(s, [wort, String(d + 1)]).rueck, a.id).toBe(s.tipp)
      for (const f of s.fehler) { ohneLoesung(a.id, f.text, d); expect(pruefeSpiel(s, [wort, String(f.wert)]).rueck).toBe(f.text) }
      expect(spielBereit(s, [wort, '']) || spielBereit(s, ['', '5'])).toBe(false)
    }
    const b = mit('nBuchung'); for (const w of [1, -1]) expect(b.filter(({ s }) => Math.sign(s.nachher - s.vorher) === w).length).toBeGreaterThanOrEqual(8)
  })
  it('Sprung: Start und Landung, Lücken eingesetzt', () => {
    for (const { a, s } of mit('nSprung')) {
      const m = glatt(a.frage).match(/zu (−?\d+) ([+−]) (\d+)\./)!, start = liesGanz(m[1]), wert = start + (m[2] === '+' ? 1 : -1) * Number(m[3]), ein = (n: number) => [...(s.offen ? [mz(start)] : []), mz(n)]
      expect([s.start, s.wert], a.frage).toEqual([start, wert]); expect(s.offen).toBe(a.schwierigkeit === 2); expect(Math.max(Math.abs(start), Math.abs(wert))).toBeLessThanOrEqual(s.bis)
      for (const f of s.fehler) { ohneLoesung(a.id, f.text, wert); expect(pruefeSpiel(s, ein(f.wert)).rueck, a.id).toBe(f.text) }
      if (s.offen) expect(pruefeSpiel(s, [mz(-start), mz(wert)]).rueck, a.id).toMatch(/erste Zahl der Rechnung/)
    }
    for (const a of von('negativ3-sprung', 3)) {
      const s = a.spiel as Zahlen, m = glatt(a.frage).match(/(−?\d+|□) ([+−]) (\d+|□) = (−?\d+)/)!, l = s.felder[0].wert, z = (t: string) => (t === '□' ? l : liesGanz(t))
      expect(z(m[1]) + (m[2] === '+' ? 1 : -1) * z(m[3]), a.frage).toBe(liesGanz(m[4])); tippsPassen(a.id, s)
      const probe = s.felder[0].vorzeichen.match(/Wie viel gibt (−?\d+)/); if (probe) expect(liesGanz(probe[1]), a.id).toBe(-l)
    }
    for (const t of [/^Welche Zahl fehlt\? □/, /□ =/]) expect(von('negativ3-sprung', 3).filter((a) => t.test(glatt(a.frage))).length).toBeGreaterThanOrEqual(12)
  })
  it('Halt bei null: Beide Sprünge geben zusammen den ganzen Weg', () => {
    for (const g of [1, 2, 3]) for (const a of von('negativ3-halt', g)) {
      const s = a.spiel as Zahlen, m = glatt(a.frage).match(/(−?\d+) ([+−]) (\d+)/)!, x = liesGanz(m[1]), b = Number(m[3]), wert = x + (m[2] === '+' ? b : -b), w = s.felder.map((f) => f.wert)
      expect(x * wert, a.id).toBeLessThan(0)
      expect(w, a.frage).toEqual(g === 1 ? [b - Math.abs(x)] : [Math.abs(x), b - Math.abs(x), ...(g === 3 ? [wert] : [])])
      expect(!!s.strahl, a.id).toBe(g === 1); tippsPassen(a.id, s, Math.abs(x))
    }
  })
})

describe('Negative Zahlen, Level 4: Lösungen nachrechnen', () => {
  type Zahlen = Extract<NegativSpiel, { art: 'nZahlen' }>
  const von = (v: string, s: number) => alle.filter((a) => a.vorlage === v && a.schwierigkeit === s)
  /** «−4 − (−9)» neu gerechnet, Plättchen für Plättchen */
  const rechne = (t: string) => { const m = glatt(t).match(/(−?\d+) ([+−]) \(?(−?\d+)\)?/)!, b = liesGanz(m[3]); return liesGanz(m[1]) + (m[2] === '+' ? b : -b) }
  const tippsPassen = (id: string, s: Zahlen) => s.felder.forEach((f, i) => {
    const gibt = (n: number) => pruefeSpiel(s, s.felder.map((x, j) => mz(j === i ? n : x.wert))).rueck
    expect(gibt(-f.wert), id).toBe(f.vorzeichen); ohneLoesung(id, f.vorzeichen, f.wert)
    for (const x of f.fehler ?? []) { if (x.wert !== -f.wert) expect(gibt(x.wert), id).toBe(x.text); ohneLoesung(id, x.text, f.wert) }
    for (const t of [f.vorzeichen, ...(f.fehler ?? []).map((x) => x.text)]) { const m = glatt(t).match(/Rechne nach: (.+) gibt (−?\d+)\./); if (m) expect(rechne(m[1]), `${id} ${t}`).toBe(liesGanz(m[2])) }
  })
  it('Plus trifft Minus: Ergebnis und Plättchen', () => {
    for (const a of von('negativ4-paare', 1)) { const s = a.spiel as Zahlen, [p, m] = zahlen(a.frage); expect(s.felder[0].wert, a.frage).toBe(p - m); expect(s.plaettchen, a.id).toMatchObject({ plus: p, minus: m, tut: 'paare' }); expect(Math.max(p, m)).toBeLessThanOrEqual(10); tippsPassen(a.id, s) }
    for (const a of von('negativ4-paare', 2)) { const s = a.spiel as Zahlen; expect(s.felder[0].wert, a.frage).toBe(rechne(a.frage)); expect(s.plaettchen).toBeUndefined(); tippsPassen(a.id, s) }
    for (const t of [/Rechne −/, /Rechne \d/]) expect(von('negativ4-paare', 2).filter((a) => t.test(a.frage)).length).toBeGreaterThanOrEqual(12)
    for (const { a, s } of mit('nLegen')) {
      const [n, w] = zahlen(a.frage), [p, m] = spielLoesung(s).map(Number)
      expect([p + m, p - m], a.frage).toEqual([n, w]); expect(Math.min(p, m), a.id).toBeGreaterThan(0); expect(Math.max(p, m)).toBeLessThanOrEqual(10)
      expect(pruefeSpiel(s, [String(p), String(m)]).richtig).toBe(true)
      expect(pruefeSpiel(s, [String(Math.max(w, 0)), String(Math.max(-w, 0))]).rueck, a.id).toMatch(/^Die Zahl stimmt.*dazulegen/)
      expect(pruefeSpiel(s, [String(m), String(p)]).rueck, a.id).toMatch(/^Die Anzahl stimmt/)
      expect(spielBereit(s, ['0', '0'])).toBe(false)
    }
  })
  it('Zahlenmauer: jeder Stein ist die Summe der zwei darunter, und es gibt nur eine Lösung', () => {
    for (const g of [1, 2, 3]) for (const a of von('negativ4-mauer', g)) {
      const s = a.spiel as Zahlen, w = s.felder.map((f) => f.wert); let i = 0
      const [p, q, r, l, m, o] = s.mauer!.map((x) => x ?? w[i++])
      expect([p + q, q + r, l + m], a.id).toEqual([l, m, o]); expect(i, a.id).toBe(3)
      expect(s.mauer!.map((x) => x === null), a.id).toEqual([[false, false, false, true, true, true], [false, true, false, false, true, true], [false, true, false, true, true, false]][g - 1])
      tippsPassen(a.id, s)
    }
  })
  it('Minus wegnehmen: Ergebnis, Plättchen auf dem Brett und Paare', () => {
    for (const g of [1, 2, 3]) for (const a of von('negativ4-wegnehmen', g)) {
      const s = a.spiel as Zahlen, wert = rechne(a.frage), b = s.plaettchen
      expect(glatt(a.frage)).toMatch(/ − \(−\d+\)/); expect(s.felder[0].wert, a.frage).toBe(wert); tippsPassen(a.id, s); expect(!!b, a.id).toBe(g < 3)
      if (b) { expect(b.plus + b.dazu! - (b.minus + b.dazu! - b.nimm!), a.id).toBe(wert); expect(b.minus + b.dazu!, a.id).toBeGreaterThanOrEqual(b.nimm!); expect(Math.max(b.plus, b.minus) + b.dazu!).toBeLessThanOrEqual(10); expect(b.dazu! > 0).toBe(g === 2) }
    }
  })
  it('Gleiches Ergebnis: genau eine Antwort passt, drei echte Paare, Lücken eingesetzt', () => {
    for (const a of von('negativ4-gleich', 1)) { const w = rechne(a.frage); expect(a.antworten.filter((x) => rechne(x.text) === w).map((x) => x.text), a.frage).toEqual([a.antworten[a.richtig].text]); a.antworten.forEach((x, i) => { if (i !== a.richtig) ohneLoesung(a.id, x.feedback, w) }) }
    for (const { a, s } of mit('nVerbinden')) {
      expect(s.karten).toHaveLength(6); for (const k of s.karten) { expect(rechne(k.text), k.text).toBe(k.wert); expect(s.karten.filter((x) => x.wert === k.wert)).toHaveLength(2); expect(!!k.tipp, k.text).toBe(k.text.includes('(')) }
      const l = spielLoesung(s), i = l.indexOf('1'), j = l.indexOf('2'), vertauscht = l.map((x, n) => (n === i ? '2' : n === j ? '1' : x))
      expect(pruefeSpiel(s, l).richtig).toBe(true); expect(pruefeSpiel(s, l.map((x) => String(4 - Number(x)))).richtig, a.id).toBe(true)
      expect(pruefeSpiel(s, vertauscht).richtig, a.id).toBe(false); expect(pruefeSpiel(s, vertauscht).rueck, a.id).toMatch(/grösser oder kleiner\?$/); expect(spielBereit(s, l.map((x, n) => (n ? x : '')))).toBe(false)
    }
    for (const a of von('negativ4-gleich', 3)) { const s = a.spiel as Zahlen, w = s.felder[0].wert, m = glatt(a.frage).match(/(−?\d+|□) − \(?(−?\d+|□)\)? = (−?\d+)/)!, z = (t: string) => (t === '□' ? w : liesGanz(t)); expect(z(m[1]) - z(m[2]), a.frage).toBe(liesGanz(m[3])); tippsPassen(a.id, s) }
    for (const t of [/\? □/, /□ =/]) expect(von('negativ4-gleich', 3).filter((a) => t.test(glatt(a.frage))).length).toBeGreaterThanOrEqual(12)
  })
})

describe('Negative Zahlen, Level 5: Lösungen nachrechnen', () => {
  type Zahlen = Extract<NegativSpiel, { art: 'nZahlen' }>
  const von = (v: string, s: number) => alle.filter((a) => a.vorlage === v && a.schwierigkeit === s)
  /** Rechnet «−2 ⋅ (−3) ⋅ 4», «−36 ÷ (−9)» oder «3 + (−5)» von links nach rechts */
  const rechne = (t: string) => {
    const teile = glatt(t).replace(/[()]/g, '').split(/ ([⋅÷+]) /)
    return teile.slice(1).reduce((w, x, i) => (i % 2 ? (teile[i] === '⋅' ? w * liesGanz(x) : teile[i] === '÷' ? w / liesGanz(x) : w + liesGanz(x)) : w), liesGanz(teile[0]))
  }
  const RECHNUNG = /(−?\d+(?: [⋅÷+] (?:\d+|\(−\d+\)))+)/
  const tippsPassen = (id: string, s: Zahlen) => s.felder.forEach((f, i) => {
    const gibt = (n: number) => pruefeSpiel(s, s.felder.map((x, j) => mz(j === i ? n : x.wert))).rueck
    expect(gibt(-f.wert), id).toBe(f.vorzeichen)
    for (const t of [f.vorzeichen, ...(f.fehler ?? []).map((x) => x.text)]) {
      ohneLoesung(id, t, f.wert)
      const m = glatt(t).match(new RegExp(`${RECHNUNG.source} gibt (−?\\d+)`)); if (m) expect(rechne(m[1]), `${id} ${t}`).toBe(liesGanz(m[2]))
    }
    for (const x of f.fehler ?? []) if (x.wert !== -f.wert) expect(gibt(x.wert), id).toBe(x.text)
  })
  /** Setzt die Lösung in die Lücke ein */
  const eingesetzt = (a: { frage: string }, w: number) => { const [l, r] = glatt(a.frage).replace(/^.*\? /, '').replace(/□/, w < 0 ? `(${mz(w)})` : String(w)).split(' = '); return [rechne(l), liesGanz(r)] }
  it('Reihe: Sprünge, Muster und Produkte', () => {
    for (const g of [1, 3]) for (const a of von('negativ5-reihe', g)) { const s = a.spiel as Zahlen; expect(s.felder[0].wert, a.frage).toBe(rechne(glatt(a.frage).match(/Rechne (.+)\.$/)![1])); expect(!!s.strahl, a.id).toBe(g === 1); tippsPassen(a.id, s) }
    for (const a of von('negativ5-reihe', 2)) {
      const s = a.spiel as Zahlen; let i = 0
      const w = s.reihe!.map(([t, x]) => { const wert = x ?? s.felder[i++].wert; expect(rechne(t), t).toBe(wert); return wert })
      expect(i).toBe(2); expect(new Set(w.slice(1).map((x, j) => x - w[j])).size, a.id).toBe(1); expect(w).toContain(0); tippsPassen(a.id, s)
    }
    const schwer = von('negativ5-reihe', 3).map((a) => (a.spiel as Zahlen).felder[0].wert); for (const v of [1, -1]) expect(schwer.filter((w) => Math.sign(w) === v).length).toBeGreaterThanOrEqual(8)
  })
  it('Schalter: Vorzeichen, Lücken und Anzahlen neu bestimmt', () => {
    for (const g of [1, 2]) for (const a of von('negativ5-schalter', g)) { const s = a.spiel as Zahlen, t = glatt(a.frage).match(/Rechne (.+?)\.( |$)/)![1]; expect(s.felder[0].wert, a.frage).toBe(rechne(t)); if (g === 1) expect(s.schalter, a.id).toBe(t.split('−').length - 1); tippsPassen(a.id, s) }
    const luecken = von('negativ5-schalter', 3).filter((a) => a.spiel!.art === 'nZahlen'); expect(luecken.length).toBeGreaterThanOrEqual(12)
    for (const a of luecken) { const s = a.spiel as Zahlen, [l, r] = eingesetzt(a, s.felder[0].wert); expect(l, a.frage).toBe(r); tippsPassen(a.id, s) }
    expect(mit('nAnzahl').length).toBeGreaterThanOrEqual(10)
    for (const { a, s } of mit('nAnzahl')) {
      const n = Number(a.frage.match(/multiplizierst (\d+)/)![1]), positiv = a.frage.includes('Ergebnis positiv')
      /* Mit echten Zahlen ausprobiert */
      const soll = Array.from({ length: n + 1 }, (_, m) => (Array.from({ length: n }, (_, i) => (i < m ? -2 : 3)).reduce((x, y) => x * y, 1) > 0) === positiv)
      const l = spielLoesung(s); expect(l.map((x) => x === 'x'), a.frage).toEqual(soll); expect(pruefeSpiel(s, l).richtig).toBe(true)
      expect(pruefeSpiel(s, l.map(() => 'x')).rueck, a.id).toMatch(/^Eine Anzahl passt nicht/); expect(pruefeSpiel(s, l.map((x, i) => (i === l.indexOf('x') ? '' : x))).rueck, a.id).toMatch(/^Es fehlt noch etwas/)
    }
  })
  it('Maschine und Teilen: jede Lösung geht auf', () => {
    for (const a of von('negativ5-maschine', 1)) { const s = a.spiel as Zahlen, [b, c] = zahlen(a.frage); expect(s.felder[0].wert * b, a.frage).toBe(c); expect(s.maschine!.aus).toBe(c); tippsPassen(a.id, s) }
    for (const a of von('negativ5-maschine', 2)) { const s = a.spiel as Zahlen; expect(s.felder[0].wert, a.frage).toBe(rechne(glatt(a.frage).match(/Rechne (.+)\.$/)![1])); tippsPassen(a.id, s) }
    for (const a of von('negativ5-maschine', 3)) { const s = a.spiel as Zahlen, [l, r] = eingesetzt(a, s.felder[0].wert); expect(l, a.frage).toBe(r); tippsPassen(a.id, s) }
    for (const t of [/\? □/, /÷ □/]) expect(von('negativ5-maschine', 3).filter((a) => t.test(glatt(a.frage))).length).toBeGreaterThanOrEqual(12)
  })
  it('Zwei Zahlen: genau ein Paar passt, der Tipp rechnet nach', () => {
    const paare = (l: number[]) => l.flatMap((x, i) => l.slice(i + 1).map((y): [number, number] => [x, y]))
    for (const { a, s } of mit('nKarten')) {
      const p = zahlen(a.frage)[0], gut = paare(s.karten).filter(([x, y]) => x * y === p)
      expect(s.produkt).toBe(p); expect(gut, a.id).toHaveLength(1); expect(new Set(s.karten).size).toBe(4); expect(spielText(s, spielLoesung(s))).toBe(gut[0].map(mz).join(' und '))
      for (const [x, y] of paare(s.karten)) { const r = pruefeSpiel(s, s.karten.map((k) => (k === x || k === y ? 'x' : ''))); expect(r.richtig, a.id).toBe(x * y === p); if (!r.richtig) expect(r.rueck).toContain(`gibt ${mz(x * y)}.`) }
      expect(spielBereit(s, ['x', '', '', ''])).toBe(false)
    }
    for (const g of [2, 3]) for (const a of von('negativ5-paar', g)) {
      const s = a.spiel as Extract<NegativSpiel, { art: 'nPaar' }>, [p, q] = zahlen(a.frage), [x, y] = s.werte, passt = paare(Array.from({ length: 201 }, (_, i) => i - 100)).filter(([m, n]) => m * n === p && m + n === q)
      expect(passt, a.frage).toEqual([[x, y]]); expect(pruefeSpiel(s, [mz(y), mz(x)]).richtig).toBe(true)
      expect(pruefeSpiel(s, [mz(-x), mz(-y)]).rueck, a.id).toMatch(/^Das Produkt stimmt/); expect(pruefeSpiel(s, [mz(-x), mz(y)]).rueck, a.id).toMatch(/^Das Produkt ist .* gleiche Vorzeichen\?$/); expect(pruefeSpiel(s, [mz(x - 1), mz(y + 1)]).rueck, a.id).toMatch(/^Die Summe stimmt/)
    }
  })
})

describe('Negative Zahlen, Level 6: Lösungen nachrechnen', () => {
  type Zahlen = Extract<NegativSpiel, { art: 'nZahlen' }>
  const von = (v: string, s: number) => alle.filter((a) => a.vorlage === v && a.schwierigkeit === s)
  /** Rechnet einen Term mit Klammern, Punkt vor Strich */
  const rechne = (t: string): number => {
    const x = ohneBruch(glatt(t)).replace(/−/g, '-').replace(/⋅/g, '*').replace(/÷/g, '/')
    expect(x).toMatch(/^[-\d.*/+() ]+$/)
    return rund(Number(new Function(`return ${x}`)()))
  }
  const tippsPassen = (id: string, s: Zahlen) => s.felder.forEach((f) => {
    for (const t of [s.tipp, f.vorzeichen, ...(f.fehler ?? []).map((x) => x.text)]) ohneLoesung(id, t, f.wert)
    for (const x of f.fehler ?? []) if (x.wert !== -f.wert) expect(pruefeSpiel(s, [mz(x.wert)]).rueck, id).toBe(x.text)
    expect(pruefeSpiel(s, [mz(f.wert).replace('.', ',')]).richtig, id).toBe(true)
  })
  it('Lupe: Ziele aus dem Text neu bestimmt, sie liegen auf einem Strich', () => {
    for (const { a, s } of mit('nSetzen')) {
      const z = zahlen(a.frage), l = spielLoesung(s); expect(s.ziele.map((x) => x.wert), a.frage).toEqual(z); expect(s.ziele.map((x) => ohneBruch(x.name))).toEqual(z.map(mz)); expect(!!s.lupe).toBe(a.schwierigkeit === 2)
      for (const w of z) { expect(w > s.von && w < s.bis, a.id).toBe(true); expect(Number.isInteger(rund((w - s.von) / s.strich)), a.id).toBe(true) }
      if (s.lupe) {
        expect(Number(liesGanz(l[0])) < z[0] && z[0] < liesGanz(l[0]) + 1).toBe(true)
        for (let k = s.von; k < s.bis; k++) if (k !== liesGanz(l[0])) { const r = pruefeSpiel(s, [mz(k), mz(k)]); expect(r.richtig).toBe(false); expect(r.rueck, a.id).toBe(`Hier liegen die Zahlen zwischen ${mz(k)} und ${mz(k + 1)}. Ist ${mz(z[0])} kleiner oder grösser als ${mz(k < z[0] ? k + 1 : k)}?`) }
      } else for (let w = s.von; w <= s.bis; w = rund(w + s.strich)) s.ziele.forEach((_, i) => { if (w !== z[i]) { const r = pruefeSpiel(s, l.map((x, j) => (j === i ? mz(w) : x))); expect(r.richtig, a.id).toBe(false); expect(zahlen(r.rueck)[0], `${a.id} ${r.rueck}`).toBe(w) } })
    }
  })
  it('Dazwischen: Reihenfolge und Grenzen', () => {
    for (const { a, s } of mit('nOrdnen').filter(({ s }) => s.zahlen)) {
      const l = spielLoesung(s).map((x) => liesDez(x)); expect(l.every((x, i) => !i || l[i - 1] < x), a.id).toBe(true); expect(s.karten).not.toEqual(l)
      expect(pruefeSpiel(s, [...l].reverse().map(mz)).rueck).toMatch(/grössten Zahl begonnen/); expect(pruefeSpiel(s, [l[1], l[0], l[2], l[3]].map(mz)).rueck, a.id).toMatch(a.schwierigkeit === 1 ? /^Denk an das Thermometer/ : /^(Denk an das Thermometer|Schreibe beide Zahlen)/)
      expect(spielText(s, spielLoesung(s))).not.toContain('°C')
    }
    expect(mit('nDazwischen').length).toBeGreaterThanOrEqual(24)
    for (const { a, s } of mit('nDazwischen')) {
      const [u, o] = zahlen(a.frage), geht = (w: number) => pruefeSpiel(s, [mz(rund(w))]); expect([s.unter, s.ueber], a.frage).toEqual([u, o]); expect(u < o && s.wert > u && s.wert < o, a.id).toBe(true)
      for (const w of [u + 0.01, o - 0.01, s.wert]) expect(geht(w).richtig, a.id).toBe(true)
      for (const [w, t] of [[u - 0.1, /ist kleiner als/], [o + 0.01, /ist grösser als|positiv/], [-s.wert, /positiv/], [u, /Grenze|gleich gross/], [o, /Grenze|gleich gross/]] as const) { expect(geht(w).richtig, a.id).toBe(false); expect(geht(w).rueck, a.id).toMatch(t) }
    }
  })
  it('Wetterstation: aus dem Text neu gerechnet', () => {
    for (const g of [1, 2, 3]) for (const a of von('negativ6-wetter', g)) {
      const s = a.spiel as Zahlen, z = zahlen(a.frage), soll = g === 1 ? z[0] + (a.frage.includes('kälter') ? -z[1] : z[1]) : g === 2 ? Math.abs(z[0] - z[1]) : z.reduce((x, y) => x + y, 0) / z.length
      expect(s.felder[0].wert, a.frage).toBe(rund(soll)); tippsPassen(a.id, s)
      if (g === 1) { expect(s.thermo!.wert).toBe(z[0]); expect(Math.abs(soll) <= 8 && Math.sign(soll) !== Math.sign(z[0])).toBe(true) }
      if (g === 2) expect(a.frage.includes('kälter') ? z[0] > z[1] : z[0] < z[1], a.frage).toBe(true)
      if (g === 3) { expect(z).toHaveLength(a.frage.includes('vier') ? 4 : 3); expect(z.filter((x) => x > 0)).toHaveLength(1) }
    }
  })
  it('Was kommt zuerst: Punkt vor Strich, Klammer zuerst', () => {
    for (const { a, s } of mit('nZuerst')) {
      const t = glatt(a.frage).split('aus: ')[1]; expect(s.wert, a.frage).toBe(rechne(t)); expect(s.teile[s.richtig]).toMatch(/[⋅÷]/); expect(s.teile[1 - s.richtig]).not.toMatch(/[⋅÷]/)
      for (const x of [s.tipp, s.teilTipp, s.vorzeichen, ...s.fehler.map((f) => f.text)]) ohneLoesung(a.id, x, s.wert)
      for (const f of s.fehler) expect(pruefeSpiel(s, [String(s.richtig), mz(f.wert)]).rueck).toBe(f.text)
      expect(pruefeSpiel(s, [String(1 - s.richtig), mz(s.wert)])).toMatchObject({ richtig: false, rueck: s.teilTipp }); expect(spielBereit(s, ['', '4'])).toBe(false)
    }
    for (const g of [2, 3]) for (const a of von('negativ6-zuerst', g)) { const s = a.spiel as Zahlen; expect(s.felder[0].wert, a.frage).toBe(rechne(a.frage.match(/Rechne (.+)\.$/)![1])); tippsPassen(a.id, s) }
    expect(von('negativ6-zuerst', 3).filter((a) => a.frage.includes('{')).length).toBeGreaterThanOrEqual(12)
  })
})

describe('Negative Zahlen, Level 7: Lösungen nachrechnen', () => {
  const REIHEN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
  it('Magisches Quadrat: alle Summen gleich, nur mit den sichtbaren Zahlen lösbar, Tipps stimmen', () => {
    for (const { a, s } of mit('nQuadrat')) {
      const q = s.zahlen, l = spielLoesung(s); expect(new Set(q).size, a.id).toBe(9)
      for (const r of REIHEN) expect(r.reduce((x, i) => x + q[i], 0), a.id).toBe(s.summe)
      expect(s.summe).toBe(3 * q[4]); expect(!!s.fragtSumme).toBe(a.schwierigkeit === 3)
      if (s.fragtSumme) expect(a.frage).toContain(`Fülle dann das Feld ${FELDNAMEN[s.offen[0]]}.`)
      else expect(zahlen(a.frage)).toEqual([s.summe])
      /* Feld für Feld lösen, bis nichts mehr fehlt */
      const da = new Map(q.flatMap((n, i) => (s.offen.includes(i) || s.leer?.includes(i) ? [] : [[i, n]])))
      for (let k = 0; k < 6; k++) for (const r of REIHEN) { const f = r.filter((i) => !da.has(i)); if (f.length === 1) da.set(f[0], s.summe - r.reduce((x, i) => x + (da.get(i) ?? 0), 0)) }
      for (const i of s.offen) expect(da.get(i), a.id).toBe(q[i])
      s.offen.forEach((f, i) => { const j = i + (s.fragtSumme ? 1 : 0), e = pruefeSpiel(s, l.map((x, k) => (k === j ? mz(q[f] + 2) : x))); expect(e.richtig).toBe(false); expect(e.rueck, a.id).toMatch(/^Die .+ hat jetzt die Summe/); expect(zahlen(e.rueck)).toEqual([s.summe + 2, s.summe]); expect(e.marken.filter((m) => m === 'fast')).toHaveLength(1) })
      if (s.fragtSumme) { expect(pruefeSpiel(s, [mz(q[4]), l[1]]).rueck).toMatch(/nur die Zahl in der Mitte/); for (const w of [q[4], -s.summe, s.summe + 1]) ohneLoesung(a.id, pruefeSpiel(s, [mz(w), l[1]]).rueck, s.summe) }
      for (const h of a.hinweise) for (const i of s.offen) ohneLoesung(a.id, h, q[i])
    }
  })
  it('Das beste Ergebnis: alle Möglichkeiten durchprobiert', () => {
    const legen = (k: number[], n: number): number[][] => (n ? k.flatMap((x) => legen(k.filter((y) => y !== x), n - 1).map((r) => [x, ...r])) : [[]])
    for (const { a, s } of mit('nBeste')) {
      const rechne = (l: number[]) => l.slice(1).reduce((x, y) => (s.op === '⋅' ? x * y : x - y), l[0]), alles = legen(s.karten, s.beste.length), werte = alles.map(rechne), soll = a.frage.includes('so gross') ? Math.max(...werte) : Math.min(...werte)
      expect(rechne(s.beste), a.id).toBe(soll); expect(a.frage).toContain(s.op); expect(a.frage.split('□')).toHaveLength(s.beste.length + 1)
      for (const l of alles) {
        const e = pruefeSpiel(s, [...l.map(mz), ...(s.rechnen ? [mz(rechne(l))] : [])]); expect(e.richtig, `${a.id} ${l}`).toBe(rechne(l) === soll)
        if (!e.richtig) { ohneLoesung(a.id, e.rueck, soll); expect(falsch(e.rueck), e.rueck).toBeNull(); expect(e.rueck).toMatch(/Es geht noch|Wann ist ein Produkt|Gesucht ist/) }
      }
      if (s.rechnen) for (const w of [-soll, soll + 1]) { const e = pruefeSpiel(s, [...s.beste.map(mz), mz(w)]); expect(e.richtig).toBe(false); expect(e.rueck).toMatch(/^Die Karten stimmen\./); ohneLoesung(a.id, e.rueck, soll) }
      for (const h of a.hinweise) ohneLoesung(a.id, h, soll)
    }
  })
  it('Immer, manchmal, nie: jede Behauptung mit vielen Zahlen geprüft', () => {
    const N = [-7, -5, -3, -2, -1], P = [1, 2, 3, 5, 7], A = [...N, 0, ...P], zwei = (l: number[], m: number[], f: (a: number, b: number) => boolean) => l.flatMap((x) => m.map((y) => f(x, y)))
    const PROBE: Record<string, boolean[]> = {
      'Die Summe von zwei negativen Zahlen ist negativ.': zwei(N, N, (a, b) => a + b < 0), 'Eine negative Zahl ist kleiner als null.': N.map((a) => a < 0), 'Die Gegenzahl einer negativen Zahl ist positiv.': N.map((a) => -a > 0),
      'Eine negative Zahl mal eine positive Zahl ist negativ.': zwei(N, P, (a, b) => a * b < 0), 'Eine Zahl und ihre Gegenzahl haben zusammen die Summe null.': A.map((a) => a + -a === 0),
      'Die Summe von einer negativen und einer positiven Zahl ist negativ.': zwei(N, P, (a, b) => a + b < 0), 'Die Summe von einer negativen und einer positiven Zahl ist null.': zwei(N, P, (a, b) => a + b === 0), 'Eine Zahl ist grösser als ihre Gegenzahl.': A.map((a) => a > -a),
      'Die Summe von zwei positiven Zahlen ist negativ.': zwei(P, P, (a, b) => a + b < 0), 'Eine negative Zahl ist grösser als eine positive Zahl.': zwei(N, P, (a, b) => a > b), 'Eine negative Zahl mal eine negative Zahl ist negativ.': zwei(N, N, (a, b) => a * b < 0), 'Die Summe von zwei negativen Zahlen ist null.': zwei(N, N, (a, b) => a + b === 0),
      'Wenn ich eine negative Zahl subtrahiere, ist das Ergebnis grösser als die erste Zahl.': zwei(A, N, (a, b) => a - b > a), 'Eine negative Zahl minus eine positive Zahl ist negativ.': zwei(N, P, (a, b) => a - b < 0), 'Eine negative Zahl geteilt durch eine negative Zahl ist positiv.': zwei(N, N, (a, b) => a / b > 0),
      'Eine positive Zahl minus eine grössere positive Zahl ist negativ.': P.flatMap((a) => P.filter((b) => b > a).map((b) => a - b < 0)), 'Die Differenz von zwei negativen Zahlen ist negativ.': zwei(N, N, (a, b) => a - b < 0),
      'Das Produkt von zwei Zahlen ist grösser als jede der beiden Zahlen.': zwei(A, A, (a, b) => a * b > a && a * b > b), 'Die Summe von zwei Zahlen ist kleiner als jede der beiden Zahlen.': zwei(A, A, (a, b) => a + b < a && a + b < b),
      'Die Summe von zwei negativen Zahlen und einer positiven Zahl ist negativ.': N.flatMap((c) => zwei(N, P, (a, b) => a + b + c < 0)), 'Wenn ich eine negative Zahl addiere, ist das Ergebnis grösser als die erste Zahl.': zwei(A, N, (a, b) => a + b > a),
      'Das Produkt von drei negativen Zahlen ist positiv.': N.flatMap((c) => zwei(N, N, (a, b) => a * b * c > 0)), 'Eine positive Zahl minus eine negative Zahl ist negativ.': zwei(P, N, (a, b) => a - b < 0), 'Eine Zahl mal ihre Gegenzahl ist positiv.': A.map((a) => a * -a > 0), 'Eine Zahl mal sich selbst ist negativ.': A.map((a) => a * a < 0),
    }
    const l = [...NEGATIV_BEHAUPTUNGEN[1], ...NEGATIV_BEHAUPTUNGEN[2]]
    expect(l.map((x) => x.text).sort()).toEqual(Object.keys(PROBE).sort())
    for (const x of l) { const p = PROBE[x.text]; expect(p.every(Boolean) ? 'immer' : p.some(Boolean) ? 'manchmal' : 'nie', x.text).toBe(x.korb); expect(x.b.map((b) => b.ok)).toEqual(x.korb === 'immer' ? [true, true] : x.korb === 'nie' ? [false, false] : [true, false]); for (const b of x.b) expect(falsch(b.t)).toBeNull() }
  })
  it('Beispiel und Gegenbeispiel: die Behauptung aus dem Text neu gelesen', () => {
    for (const { a, s } of mit('nBeispiel')) {
      const n = zahlen(a.frage)[0] ?? 2, rechne = (x: number) => (/Gegenzahl/.test(a.frage) ? -x : /sich selbst/.test(a.frage) ? x * x : /addiere/.test(a.frage) ? x + n : /subtrahiere/.test(a.frage) ? x - n : /teile/.test(a.frage) ? x / n : x * n)
      const wahr = (x: number) => (/grösser/.test(a.frage) ? rechne(x) > x : /kleiner/.test(a.frage) ? rechne(x) < x : /positiv/.test(a.frage) ? rechne(x) > 0 : rechne(x) < 0)
      expect(wahr(s.ja) && !wahr(s.nein), a.frage).toBe(true)
      for (const x of [-12, -9, -4, -1, -0.5, 0, 0.5, 1, 4, 9, 12]) {
        expect(regelStimmt(s.regel, x), `${a.frage} ${x}`).toBe(wahr(x))
        const e = pruefeSpiel(s, wahr(x) ? [mz(x), mz(x)] : [mz(x), mz(s.nein)]); expect(e.richtig).toBe(false); expect(falsch(e.rueck), e.rueck).toBeNull()
        expect(e.rueck, a.frage).toMatch(wahr(x) ? /Hier stimmt die Behauptung\. Gesucht/ : /\?$/)
      }
      expect(pruefeSpiel(s, [mz(s.ja).replace('.', ','), mz(s.nein)]).richtig).toBe(true)
    }
  })
  it('Vorzeichen-Krimi: Spuren aus dem Text neu gelesen, alle Eingaben geprüft', () => {
    const W = [-4, -3, -2, -1, 1, 2, 3, 4], arten = new Set<string>()
    for (const { a, s } of mit('nKrimi')) {
      const n = s.farben.length, werte = Array.from({ length: n }).reduce<number[][]>((l) => l.flatMap((x) => W.map((w) => [...x, w])), [[]])
      const passt = werte.filter((w) => s.spuren.every((x) => { const v = x.k.map((k) => w[k]), e = x.art === 'mal' ? v.reduce((p, q) => p * q, 1) : v.reduce((p, q) => p + q, 0); return x.art === 'groesser' ? v[0] > v[1] : x.ist === 0 ? e === 0 : e * x.ist! > 0 }))
      const soll = s.farben.map((_, k) => (passt.every((w) => w[k] > 0) ? '+' : passt.every((w) => w[k] < 0) ? '−' : '?'))
      expect(passt.length, a.id).toBeGreaterThan(0); expect(spielLoesung(s), a.id).toEqual(soll); arten.add(`${a.schwierigkeit}${soll.join('')}`)
      if (a.schwierigkeit! < 3) { expect(soll).not.toContain('?'); expect(moeglich(s.spuren, n)).toHaveLength(1) } else expect(s.unsicher).toBe(true)
      const eingaben = Array.from({ length: n }).reduce<string[][]>((l) => l.flatMap((x) => (s.unsicher ? ['+', '−', '?'] : ['+', '−']).map((w) => [...x, w])), [[]])
      for (const e of eingaben) { const p = pruefeSpiel(s, e); expect(p.richtig, `${a.id} ${e}`).toBe(e.join() === soll.join()); if (!p.richtig) expect(p.rueck, a.id).toMatch(/^(Dann ist|Setze für|Überlege|Hier ist mehr|Prüfe jede)/) }
    }
    /* Man kann die Lösung nicht am Aufbau erraten */
    for (const [g, m] of [[1, 4], [2, 6], [3, 6]]) expect([...arten].filter((x) => x.startsWith(String(g))).length).toBeGreaterThanOrEqual(m)
  })
})

describe('Negative Zahlen: Erklärungen und Quiz', () => {
  it('jeder Weg endet mit der Aufgabe selbst, dann kommt eine andere', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4); expect(k.length, a.id).toBeLessThanOrEqual(6)
      expect(k[k.length - 2].auftrag, a.id).toBe(a.frage); expect(k[k.length - 1].neu, a.id).toBe(true); const letzte = k[k.length - 1]; expect(letzte.auftrag + letzte.richtig + JSON.stringify(letzte.spiel), a.id).not.toBe(a.frage + a.antworten[a.richtig].text + JSON.stringify(a.spiel))
      for (const x of k) {
        expect(eingabeStimmt(x, x.richtig), `${a.id} ${x.titel}`).toBe(true)
        if (x.wahl) { expect(x.wahl).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl.length) }
        if (x.spiel) { expect(spielText(x.spiel, spielLoesung(x.spiel)).replace(/\u00a0/g, ' '), `${a.id} ${x.titel}`).toBe(x.richtig.replace(/\u00a0/g, ' ')); expect(pruefeSpiel(x.spiel, spielLoesung(x.spiel)).richtig).toBe(true) }
        for (const t of [x.auftrag, x.tipp, x.lob]) { expect(t, a.id).not.toMatch(/ß|undefined|NaN| {2}|\d-(?!mal)|-\d/); expect(falsch(t), `${a.id} ${t}`).toBeNull() }
        /* Der Tipp nennt die Lösung nicht (Ausnahme: Die Zahl steht schon in der Frage oder ist der Anfang der Zählreihe) */
        if (x.art === 'zahl' && !zahlen(x.auftrag).includes(Number(x.richtig)) && Math.abs(Number(x.richtig)) > 2) ohneLoesung(`${a.id} ${x.titel}`, x.tipp, Number(x.richtig))
      }
    }
  })
  it('Quizfragen: vier verschiedene Antworten', () => {
    const l = negativAuswahl()
    expect(l.length).toBeGreaterThanOrEqual(100)
    for (const a of l) expect(new Set(a.antworten.map((x) => x.text)).size, a.id).toBe(4)
  })
})
