import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { eingabeStimmt, erklaerungFuer } from './erklaerungAufgabe'
import { genauGleich, wirktGleich } from './gleicheAufgabe'
import { pruefeSpiel, spielBereit, spielLoesung, spielStart, spielText } from './grundSpiel'
import { lernzielVon, LERNZIELE_NEGATIV } from './lernziele'
import { negativAuswahl, NEGATIV_NAMEN, NEGATIV_VORLAGEN } from './negativAufgaben'
import { auswahlZahlen, liesGanz, mz, nurGanz, wechsle, type NegativSpiel } from './negativSpiel'
import { api } from './index'

const alle = aufgabenPool.filter((a) => a.themaId === 'm13')
const mit = <A extends NegativSpiel['art']>(art: A) => alle.filter((a) => a.spiel?.art === art).map((a) => ({ a, s: a.spiel as Extract<NegativSpiel, { art: A }> }))
/** Alle Zahlen eines Textes, auch negative */
const zahlen = (t: string) => (t.match(/−?\d+/g) ?? []).map(liesGanz)
/** Ein Tipp nennt die Lösung nicht */
const ohneLoesung = (id: string, text: string, wert: number) => expect(zahlen(text), `${id} ${text}`).not.toContain(wert)
/** Rechnungen in Texten nachrechnen */
function falsch(t: string): string | null {
  for (const m of t.matchAll(/(\d+) ([+−⋅:]) (\d+) = (\d+)/g)) { const [a, b, c] = [m[1], m[3], m[4]].map(Number); if ((m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '⋅' ? a * b : a / b) !== c) return m[0] }
  return null
}

describe('Negative Zahlen: Aufbau', () => {
  it.each([1, 2])('Level %i: 2 Lernziele mit je 2 Aufgabentypen, 400 bis 600 Aufgaben', (stufe) => {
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
    for (let i = 0; i < 12; i++) { const r = await api.startRunde('1', 'mathe', 'm13', undefined, i % 2 ? 2 : 1); expect(new Set(r!.aufgaben.map(genauGleich)).size).toBe(10); expect(new Set(r!.aufgaben.map((a) => lernzielVon(a.vorlage)?.id)).size).toBe(2) }
    for (const v of NEGATIV_VORLAGEN) { const r = await api.startRunde('1', 'mathe', 'm13', v); expect(new Set(r!.aufgaben.map(genauGleich)).size, v).toBe(10) }
  })
  it('Eingabe: jedes Minuszeichen gilt, der Knopf wechselt das Vorzeichen', () => {
    for (const t of ['−4', '-4', '–4', ' -4 ']) expect(liesGanz(t)).toBe(-4)
    expect(liesGanz('+4')).toBe(4); for (const t of ['', '−', '4-', '−−4']) expect(liesGanz(t), t).toBeNaN()
    expect(nurGanz('-1a2')).toBe('−12'); expect(nurGanz('5-')).toBe('5'); expect(wechsle('5')).toBe('−5'); expect(wechsle('−5')).toBe('5'); expect(wechsle('')).toBe('−')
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
    for (const { a, s } of mit('nOrdnen')) {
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
      const [x, y] = s.werte
      expect(pruefeSpiel(s, [mz(y), mz(x)]).richtig, a.id).toBe(true); expect(pruefeSpiel(s, [mz(x), mz(x)]).richtig, a.id).toBe(false); expect(pruefeSpiel(s, [mz(99), mz(y)]).rueck, a.id).toBe(s.einzeln)
      for (const f of s.fehler) { const p = pruefeSpiel(s, f.werte.map(mz)); expect(p.richtig, a.id).toBe(false); expect(p.rueck).toBe(f.text) }
    }
  })
})

describe('Negative Zahlen: Erklärungen und Quiz', () => {
  it('jeder Weg endet mit der Aufgabe selbst, dann kommt eine andere', () => {
    for (const a of alle) {
      const k = erklaerungFuer(a)!.karten
      expect(k.length, a.id).toBeGreaterThanOrEqual(4); expect(k.length, a.id).toBeLessThanOrEqual(6)
      expect(k[k.length - 2].auftrag, a.id).toBe(a.frage); expect(k[k.length - 1].neu, a.id).toBe(true); expect(k[k.length - 1].auftrag + k[k.length - 1].richtig, a.id).not.toBe(a.frage + a.antworten[a.richtig].text)
      for (const x of k) {
        expect(eingabeStimmt(x, x.richtig), `${a.id} ${x.titel}`).toBe(true)
        if (x.wahl) { expect(x.wahl).toContain(x.richtig); expect(new Set(x.wahl).size).toBe(x.wahl.length) }
        if (x.spiel) { expect(spielText(x.spiel, spielLoesung(x.spiel)).replace(/\u00a0/g, ' '), `${a.id} ${x.titel}`).toBe(x.richtig.replace(/\u00a0/g, ' ')); expect(pruefeSpiel(x.spiel, spielLoesung(x.spiel)).richtig).toBe(true) }
        for (const t of [x.auftrag, x.tipp, x.lob]) { expect(t, a.id).not.toMatch(/ß|undefined|NaN| {2}|\d-|-\d/); expect(falsch(t), `${a.id} ${t}`).toBeNull() }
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
