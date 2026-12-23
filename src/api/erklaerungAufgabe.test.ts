import { describe, expect, it } from 'vitest'
import { aufgabenPool } from './dummyAufgaben'
import { antwortDer, aufgabenBild, eingabeStimmt, erklaerungFuer, hatMitmachErklaerung, HEFT_WEGE } from './erklaerungAufgabe'
import { lernzielVon } from './lernziele'

const alleMit = aufgabenPool.filter((a) => a.themaId === 'm6' && hatMitmachErklaerung(a))
/* Erklärungen im gemeinsamen Heft-Rahmen prüft erklaerungHeft.test.ts */
const mit = alleMit.filter((a) => !((a.vorlage ?? '') in HEFT_WEGE))

describe('Mitmach-Erklärung (Terme und Variablen)', () => {
  it('jede Aufgabe der vier Lernziele hat Zahlen für die Erklärung', () => {
    const alle = aufgabenPool.filter((a) => a.themaId === 'm6' && ['figur-dazu', 'figur-legen', 'figur-zahl', 'figur-rueckwaerts', 'regel-waehlen', 'zwei-angaben', 'zahlenreihe', 'einsetzen', 'term-entwickeln'].includes(a.vorlage ?? ''))
    expect(alle.length).toBeGreaterThan(500)
    expect(alle.filter((a) => !hatMitmachErklaerung(a)).map((a) => a.id)).toEqual([])
  })
  it('die Erklärung gehört zum Lernziel der Aufgabe', () => {
    for (const a of alleMit) expect(erklaerungFuer(a)?.lernziel, a.id).toBe(lernzielVon(a.vorlage ?? '')?.id)
  })
  /* Die feste Regel für jede Lektion: Die Erklärung passt zur Aufgabe */
  it('am Ende des Wegs steht die Frage der Aufgabe: gleiche Art, gleiche Antwort, gleiche Auswahl', () => {
    for (const a of mit) {
      const k = erklaerungFuer(a)!.karten
      const ende = k[k.length - 2]
      const { art, richtig } = antwortDer(a)
      expect(ende.neu, a.id).toBeFalsy()
      expect(ende.art, a.id).toBe(art)
      expect(ende.richtig, a.id).toBe(richtig)
      if (ende.wahl) expect(ende.wahl, a.id).toEqual(a.antworten.map((x) => x.text))
    }
  })
  it('«Jetzt du» ist genau eine Karte am Schluss: dieselbe Art Frage aus einer anderen Aufgabe derselben Vorlage und Schwierigkeit', () => {
    const schluessel = (a: (typeof mit)[number], frage: string, antwort: string) => `${a.vorlage}|${a.schwierigkeit}|${frage}|${antwort}`
    const pool = new Map<string, string[]>()
    for (const a of mit) {
      const key = schluessel(a, a.legen ? `Wie viele Hölzchen braucht Figur ${a.legen.n}?` : a.frage, antwortDer(a).richtig)
      pool.set(key, [...(pool.get(key) ?? []), a.id])
    }
    for (const a of mit) {
      const k = erklaerungFuer(a)!.karten
      const neu = k[k.length - 1]
      expect(neu.neu, a.id).toBe(true)
      expect(k.filter((x) => x.neu).length, a.id).toBe(1)
      expect((pool.get(schluessel(a, neu.auftrag, neu.richtig)) ?? []).some((id) => id !== a.id), `${a.id}: ${neu.auftrag}`).toBe(true)
      expect(neu.art, a.id).toBe(antwortDer(a).art)
    }
  })
  it('die Karte mit der Frage zeigt dasselbe Bild wie die Aufgabe', () => {
    for (const a of mit) {
      const k = erklaerungFuer(a)!.karten
      const ende = k[k.length - 2]
      const bild = aufgabenBild(a)
      /* Steht die Antwort schon am Ende des Wegs (zum Beispiel beim Antippen), darf dort das Weg-Bild stehen */
      if (ende.bild?.art === 'turm') expect(ende.bild.gesucht, a.id).toBeUndefined()
      else if (ende.titel === 'Deine Aufgabe') expect(ende.bild, a.id).toEqual(bild)
      else expect(ende.bild || !bild, a.id).toBeTruthy()
    }
  })
  it('alle Zahlen sind sinnvoll, keine Lücken im Text, Auswahl hat mindestens 4 Antworten', () => {
    for (const a of mit) for (const k of erklaerungFuer(a)!.karten) {
      expect(`${k.auftrag}${k.tipp}${k.loesung}${k.lob}${k.richtig}`, a.id + k.titel).not.toMatch(/NaN|undefined|Infinity/)
      expect(k.tipp, a.id + k.titel).not.toBe('')
      if (k.art === 'zahl') expect(Number(k.richtig), a.id + k.titel).toBeGreaterThanOrEqual(/^(umform|zusammen|klammer)-/.test(a.vorlage ?? '') ? -50 : 0)
      if (k.art === 'wahl') { expect(k.wahl!.length, a.id).toBeGreaterThanOrEqual(['tv-3-9', 'tv-4-1', 'tv-7-1'].includes(lernzielVon(a.vorlage ?? '')?.id ?? '') ? 3 : 4); expect(k.wahl, a.id).toContain(k.richtig) }
      expect(eingabeStimmt(k, k.richtig), `${a.id} ${k.titel}`).toBe(true)
    }
  })
  it('kein Schritt vergleicht eine Figur mit sich selbst oder zählt 0 Schritte', () => {
    for (const a of mit) for (const k of erklaerungFuer(a)!.karten) {
      expect(k.auftrag, `${a.id} ${k.titel}`).not.toMatch(/\b0 Schritte?\b/)
      const t = /(?:Von |Vergleiche )?Figur (\d+)[^.?]*? (?:bis|zu|und|,) ?Figur (\d+)/.exec(k.auftrag)
      if (t) expect(t[1], `${a.id} ${k.titel}: ${k.auftrag}`).not.toBe(t[2])
      if (['Zusammen', 'Pro Schritt', 'Wie viele Schritte?', 'Wie viel fehlt?'].includes(k.titel)) expect(Number(k.richtig), `${a.id} ${k.titel}`).toBeGreaterThan(0)
    }
  })
  it('der Tipp im Weg verrät die Lösung nicht', () => {
    for (const a of mit) for (const k of erklaerungFuer(a)!.karten) {
      /* Die Frage-Karten nehmen den ersten Hinweis der Aufgabe, den prüft hinweise.test.ts */
      if (k.titel === 'Deine Aufgabe' || k.neu || k.art !== 'zahl' || k.richtig.length < 2) continue
      const zahlen: string[] = k.tipp.replace(/\d+n/g, '').match(/\d+/g) ?? []
      const schonGenannt: string[] = k.auftrag.match(/\d+/g) ?? []
      expect(zahlen.filter((z) => !schonGenannt.includes(z)), `${a.id} ${k.titel}: ${k.tipp}`).not.toContain(k.richtig)
    }
  })
  it('bei «Zahlen einsetzen» und «Term entwickeln» führt der Weg über die Zahlen der Aufgabe', () => {
    for (const a of mit) {
      const erste = erklaerungFuer(a)!.karten[0]
      if (a.mitmachen?.art === 'einsetzen') expect(erste.richtig, a.id).toBe(String(a.mitmachen.k * a.mitmachen.n))
      if (a.mitmachen?.art === 'term' && !a.frage.startsWith('Welche Zahlen')) expect(erste.richtig, a.id).toBe(String(a.mitmachen.a))
      if (a.vorlage === 'zahlenreihe') expect(erste.richtig, a.id).toBe(String(a.zahl!.reihe!.sprung))
    }
  })
  it('Eingaben werden richtig erkannt', () => {
    const k = erklaerungFuer(mit.find((a) => a.vorlage === 'term-entwickeln' && a.zahl?.term)!)!.karten.at(-2)!
    expect(eingabeStimmt(k, k.richtig)).toBe(true)
    expect(eingabeStimmt(k, k.richtig.replace('+', ' + '))).toBe(true)
    expect(eingabeStimmt(k, '7')).toBe(false)
    const z = erklaerungFuer(mit.find((a) => a.vorlage === 'figur-dazu')!)!.karten[0]
    expect(eingabeStimmt(z, ` ${z.richtig} `)).toBe(true)
  })
})
