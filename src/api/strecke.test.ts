import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { streckeFehlerAufgaben } from './vorlagenStrecke4'
import { bandText, fehlerTerme, fehltLeicht, fehltMittel, fehltSchwer, leseStuecke, linL, paarGleichLang, streckeAB, streckeLeicht, streckeMittel, umfang, waehle, ART_BESCHREIBUNG, RICHTIG_BESCHREIBUNG } from './strecke'
import { termWert } from './termWert'

/* Rechnet alle Aufgaben «Strecken mit Buchstaben» (Lernziel 4.3) aus den Angaben neu nach. */
/* Diese Typen kommen beim Üben nicht mehr vor, sollen aber weiter stimmen */
const FRUEHER = [...streckeFehlerAufgaben('m6', 4)]
const von = (vorlage: string) => [...aufgabenPool, ...FRUEHER].filter((a) => a.vorlage === vorlage)
const W = (t: string, L: string, n: number) => termWert(t.split(L).join('n').replace(/(\d)n/g, '$1n'), n)
const NS = [0, 1, 2, 3, 4, 5, 6, 7]
const WEIT = Array.from({ length: 31 }, (_, n) => n)
const gleich = (x: string, y: string, L: string) => NS.every((n) => W(x, L, n) === W(y, L, n))
const buchstabeIn = (t: string) => t.match(/[a-z]/)?.[0] ?? 'n'
const richtigText = (a: (typeof aufgabenPool)[number]) => (a.zahl?.term ? a.zahl.term.richtig : a.antworten[a.richtig].text)

describe('Strecken mit Buchstaben: Anzahl und Aufbau', () => {
  for (const v of ['strecke-ganze', 'strecke-fehlt', 'strecke-wert', 'strecke-fehler']) {
    it(`${v}: mindestens 12 Aufgaben je Schwierigkeit, eindeutige Kennungen`, () => {
      const l = von(v)
      for (const s of [1, 2, 3]) expect(l.filter((a) => a.schwierigkeit === s).length).toBeGreaterThanOrEqual(12)
      expect(new Set(l.map((a) => a.id)).size).toBe(l.length)
    })
    it(`${v}: Bilder nur bei leicht (und bei «ganze Strecke» mittel)`, () => {
      const falsch = von(v).filter((a) => a.bild && (a.schwierigkeit ?? 1) >= 2 && !(v === 'strecke-ganze' && a.schwierigkeit === 2))
      expect(falsch.map((a) => a.id)).toEqual([])
    })
    it(`${v}: es gibt Eingabe-Aufgaben`, () => {
      expect(von(v).some((a) => !!a.zahl)).toBe(true)
    })
  }
})

describe('Strecken mit Buchstaben: Bausteine stimmen', () => {
  it('streckeAB zählt Buchstaben-Stücke und Zahlen', () => {
    for (let i = 0; i < 40; i++) for (const { st, L } of [streckeLeicht(i), streckeMittel(i)]) {
      const { a, b } = streckeAB(st)
      for (const n of NS) expect(W(linL(a, b, L), L, n)).toBe(st.reduce((x, s) => x + (s.l ? n : s.k), 0))
    }
  })
  it('falsche Terme sind nie gleichwertig zum richtigen', () => {
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 12; b++) for (const L of ['a', 'x', 'n', 'b']) {
      for (const f of fehlerTerme(a, b, L)) {
        const lesbar = /^\d*[a-z]([+−]\d+)?$/.test(f.term)
        if (lesbar) expect(gleich(f.term, linL(a, b, L), L), `${f.term} vs ${linL(a, b, L)}`).toBe(false)
        else expect(f.term).not.toBe(linL(a, b, L))
      }
    }
  })
  it('bandText stimmt mit einer unabhängigen Zählung überein', () => {
    for (let i = 0; i < 80; i++) {
      const t = bandText(i)
      let a = 0
      for (const m of t.text.matchAll(/(einem|\d+)(?: weiteren)? Stück(?:en)? zu je/g)) a += m[1] === 'einem' ? 1 : Number(m[1])
      let b = 0
      for (const m of t.text.matchAll(/Stück von (\d+) cm/g)) b += Number(m[1])
      expect({ a: t.a, b: t.b }).toEqual({ a, b })
    }
  })
  it('Alternativtext des Bildes gibt die Stücke genau wieder', () => {
    for (let i = 0; i < 30; i++) for (const { st, L } of [streckeLeicht(i), streckeMittel(i)]) {
      const alt = `Strecke aus den Stücken ${st.map((s) => (s.l ? L : s.k)).join(', ')}.`
      expect(leseStuecke(alt, L)).toEqual(st)
    }
  })
  it('waehle liefert verschiedene Einträge', () => {
    const l = waehle(Array.from({ length: 60 }, (_, i) => i), 14)
    expect(new Set(l).size).toBe(14)
  })
})

describe('Strecken mit Buchstaben: «Wie lang ist die ganze Strecke?»', () => {
  it('jede Lösung stimmt', () => {
    const falsch: string[] = []
    for (const a of von('strecke-ganze')) {
      let soll: string
      if (a.bild) {
        const L = a.id.split('-')[4]
        const st = leseStuecke(a.bild.alt, L)
        const { a: x, b: y } = streckeAB(st)
        soll = linL(x, y, L)
        if (st.length < 2) falsch.push(`${a.id}: Bild nicht lesbar`)
      } else {
        const L = a.id.split('-')[4]
        let x = 0
        for (const m of a.frage.matchAll(/(einem|\d+)(?: weiteren)? Stück(?:en)? zu je/g)) x += m[1] === 'einem' ? 1 : Number(m[1])
        let y = 0
        for (const m of a.frage.matchAll(/Stück von (\d+) cm/g)) y += Number(m[1])
        soll = linL(x, y, L)
      }
      if (!gleich(richtigText(a), soll, buchstabeIn(soll)) || richtigText(a) !== soll) falsch.push(`${a.id}: ${richtigText(a)} statt ${soll}`)
    }
    expect(falsch).toEqual([])
  })
})

describe('Strecken mit Buchstaben: «Wie lang ist das fehlende Stück?»', () => {
  it('ganze Strecke minus bekannte Stücke ergibt die Lösung', () => {
    const falsch: string[] = []
    for (const a of von('strecke-fehlt')) {
      const m = /Strecke ist (\S+) lang\. .*?(?:Ein Stück ist|Zwei Stücke sind) (.+?) lang\./.exec(a.frage)
      if (!m) { falsch.push(`${a.id}: Text nicht lesbar`); continue }
      const total = m[1]
      const L = a.id.split('-')[4]
      const bekannt = m[2].split(' und ')
      const soll = richtigText(a)
      for (const n of NS) {
        const rest = W(total, L, n) - bekannt.reduce((x, t) => x + W(t, L, n), 0)
        if (W(soll, L, n) !== rest) { falsch.push(`${a.id}: ${soll} bei ${n}`); break }
      }
    }
    expect(falsch).toEqual([])
  })
  it('Erzeuger liefern passende Reste', () => {
    for (let i = 0; i < 40; i++) {
      const m = fehltMittel(i)
      for (const n of NS) expect(W(m.total, m.L, n) - W(m.bekannt, m.L, n)).toBe(W(m.rest, m.L, n))
      const s = fehltSchwer(i)
      expect(s.ra).toBeGreaterThanOrEqual(1)
      expect(s.rb).toBeGreaterThanOrEqual(1)
      const l = fehltLeicht(i)
      expect(l.c).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('Strecken mit Buchstaben: «Wie lang in Zentimetern?»', () => {
  it('jede Zahl-Lösung stimmt', () => {
    const falsch: string[] = []
    for (const a of von('strecke-wert')) {
      const wert = a.zahl!.wert
      let soll: number | null = null
      if (a.schwierigkeit === 1) {
        const m = /Stück (\w) ist (\d+) cm/.exec(a.frage)!
        const st = leseStuecke(a.bild!.alt, m[1])
        soll = st.reduce((x, s) => x + (s.l ? Number(m[2]) : s.k), 0)
      } else if (a.schwierigkeit === 2) {
        const m = /ist (\S+) (?:cm|m) lang\. Wie lang ist das bei (\w) = (\d+)\?/.exec(a.frage)!
        soll = W(m[1], m[2], Number(m[3]))
      } else if (a.frage.includes('gleich lang')) {
        const m = /Strecke A ist (\S+) cm lang, Strecke B ist (\S+) cm lang\. Bei welchem (\w)/.exec(a.frage)!
        const gl = WEIT.filter((n) => n >= 1 && W(m[1], m[3], n) === W(m[2], m[3], n))
        soll = gl.length === 1 ? gl[0] : null
      } else {
        const m = /Strecke A ist (\S+) cm lang, Strecke B ist (\S+) cm lang\. Bei (\w) = (\d+): Um wie viele cm ist Strecke (\w) länger als Strecke (\w)/.exec(a.frage)!
        const A = W(m[1], m[3], Number(m[4]))
        const B = W(m[2], m[3], Number(m[4]))
        soll = (m[5] === 'A' ? A - B : B - A)
        if (soll <= 0) soll = null
      }
      if (soll !== wert) falsch.push(`${a.id}: ${wert} statt ${soll}`)
    }
    expect(falsch).toEqual([])
  })
  it('die Strecken «gleich lang» sind nur bei einem Wert gleich', () => {
    for (let i = 0; i < 80; i++) {
      const p = paarGleichLang(i)
      if (!p) continue
      const gl = Array.from({ length: 30 }, (_, n) => n).filter((n) => W(p.l, p.L, n) === W(p.r, p.L, n))
      expect(gl).toEqual([p.t])
    }
  })
})

describe('Strecken mit Buchstaben: «Was stimmt hier?»', () => {
  it('die Beschreibung passt zum Ergebnis', () => {
    const falsch: string[] = []
    for (const a of von('strecke-fehler').filter((x) => !x.zahl)) {
      const m = /(?:ist|Umfang ist) (\S+?)(?: cm)?\.?» /.exec(a.frage + ' ') ?? /ist (\S+?)(?: cm)? lang\.»/.exec(a.frage)
      if (!m) { falsch.push(`${a.id}: Ergebnis nicht lesbar`); continue }
      const gesagt = m[1]
      let soll: string
      if (a.bild) {
        const sl = /Stück/.test(a.bild.alt) ? leseStuecke(a.bild.alt, a.id.split('-')[4]) : []
        const l2 = a.id.split('-')[4]
        const { a: x, b: y } = streckeAB(sl)
        soll = linL(x, y, l2)
        if (!isRichtigBeschreibung(a, gleichTermin(gesagt, soll, l2))) falsch.push(`${a.id}: ${gesagt} / ${soll}`)
      } else if (a.id.includes('umfang')) {
        const mm = /Seiten (\w) und (\d+)/.exec(a.frage)!
        soll = linL(2, 2 * Number(mm[2]), mm[1])
        if (!isRichtigBeschreibung(a, gleichTermin(gesagt, soll, mm[1]))) falsch.push(`${a.id}: ${gesagt} / ${soll}`)
      } else {
        let x = 0
        for (const mm of a.frage.matchAll(/(einem|\d+)(?: weiteren)? Stück(?:en)? zu je (\w) cm/g)) x += mm[1] === 'einem' ? 1 : Number(mm[1])
        let y = 0
        for (const mm of a.frage.matchAll(/Stück von (\d+) cm/g)) y += Number(mm[1])
        let Lx = /zu je (\w) cm/.exec(a.frage)?.[1]
        if (!Lx) {
          const teile = /Stücken: (.+?)\. /.exec(a.frage)![1].split(/, | und /)
          Lx = teile.map((t) => t.replace(' cm', '')).find((t) => /^[a-z]$/.test(t))!
          x = teile.filter((t) => /^[a-z] cm$/.test(t)).length
          y = teile.filter((t) => /^\d+ cm$/.test(t)).reduce((s, t) => s + Number(t.replace(' cm', '')), 0)
        }
        soll = linL(x, y, Lx)
        if (!isRichtigBeschreibung(a, gleichTermin(gesagt, soll, Lx))) falsch.push(`${a.id}: ${gesagt} / ${soll}`)
      }
    }
    expect(falsch).toEqual([])
  })
  it('Umfang: Lösung stimmt', () => {
    for (let i = 0; i < 40; i++) {
      const u = umfang(i)
      const seiten = u.form === 'Rechteck' ? [u.L, String(u.c), u.L, String(u.c)] : [u.L, u.L, String(u.c)]
      for (const n of NS) expect(W(u.richtig, u.L, n)).toBe(seiten.reduce((x, t) => x + W(t, u.L, n), 0))
    }
    for (const a of von('strecke-fehler').filter((x) => x.zahl?.term)) {
      const m = /Seiten (\w) und (\d+)/.exec(a.frage)
      if (m) for (const n of NS) expect(W(a.zahl!.term!.richtig, m[1], n)).toBe(2 * n + 2 * Number(m[2]))
    }
  })
})

function gleichTermin(x: string, y: string, L: string): boolean {
  const lesbar = /^\d*[a-z]([+−]\d+)?$/.test(x)
  return lesbar ? NS.every((n) => W(x, L, n) === W(y, L, n)) : x === y
}
function isRichtigBeschreibung(a: (typeof aufgabenPool)[number], stimmt: boolean): boolean {
  const text = a.antworten[a.richtig].text
  if (stimmt) return text === RICHTIG_BESCHREIBUNG
  return text !== RICHTIG_BESCHREIBUNG && (Object.values(ART_BESCHREIBUNG).includes(text) || /Seite/.test(text) || /Seiten/.test(text))
}
