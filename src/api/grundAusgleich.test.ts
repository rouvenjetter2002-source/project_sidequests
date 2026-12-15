import { describe, expect, it } from 'vitest'
import { ausgleichsSchritte, grundDenkfehler, grundHilfsrechnung } from './grundAusgleich'
import { api } from './index'
import { grundStrategien, grundStrategieVorlagen } from './grundStrategien'
import { ausgeblendetSetzen, dummyApi, ECHTES_KIND_ID, echtenThemaStandSetzen } from './dummy'
import { lernzielVon } from './lernziele'
import { rechnungStimmt } from './termEingabe'

function wert(rechnung: string): number {
  const [ersteZahl, ...teile] = rechnung.split(' ')
  let summe = Number(ersteZahl)
  for (let i = 0; i < teile.length; i += 2) {
    summe += (teile[i] === '−' ? -1 : 1) * Number(teile[i + 1])
  }
  return summe
}

describe('Grundoperationen Level 2', () => {
  const vorlagen = ['grund-hilfsrechnung', 'grund-denkfehler']
  const pool = [...grundHilfsrechnung(), ...grundDenkfehler()]

  it('hat auf der Prüfseite 480 verschiedene Aufgaben mit vier gleich grossen Gruppen je Schwierigkeit', async () => {
    const pruefPool = (await Promise.all(vorlagen.map(v => api.getAufgabenZurPruefung(v)))).flat()
    expect(pruefPool).toHaveLength(480)
    expect(new Set(pruefPool.map(a => a.id)).size).toBe(480)
    expect(new Set(pruefPool.map(a => JSON.stringify([a.frage, a.zahl?.rechnung]))).size).toBe(480)
    for (const vorlage of vorlagen) {
      expect(lernzielVon(vorlage)).toMatchObject({ themaId: 'm1', stufe: 2, id: 'grund-l2-ausgleich' })
      for (const schwierigkeit of [1, 2, 3]) {
        const liste = pruefPool.filter(a => a.vorlage === vorlage && a.schwierigkeit === schwierigkeit)
        for (const art of ['plus', 'minus']) {
          for (const aufrunden of [true, false]) {
            expect(liste.filter(a => {
              const d = a.erklaerung.ausgleichMitmach!
              return d.art === art && (d.rund > d.b) === aufrunden
            })).toHaveLength(20)
          }
        }
      }
    }
  })

  it('gleicht in allen Aufgaben die richtige Menge aus und hat eindeutige Antworten', () => {
    for (const a of pool) {
      const d = a.erklaerung.ausgleichMitmach!
      const original = d.art === 'plus' ? d.a + d.b : d.a - d.b
      const schritte = ausgleichsSchritte(d)
      expect(schritte.ergebnis, a.id).toBe(original)
      expect(d.rund).toBe(Math.round(d.b / d.einheit) * d.einheit)
      expect(d.rund).not.toBe(d.b)
      expect(schritte.zwischenwert).toBeGreaterThan(0)
      expect(wert(schritte.hilfsrechnung), a.id).toBe(original)
      if (a.strahl?.skala) {
        const { n, z, skala } = a.strahl
        const korrekt = skala.start + skala.schritt * z
        expect(z).toBeGreaterThanOrEqual(0)
        expect(z).toBeLessThanOrEqual(n)
        expect(korrekt).toBe(a.schwierigkeit === 1 ? d.rund : original)
        expect(a.antworten[a.richtig].text).toBe(String(korrekt))
        continue
      }
      expect(a.antworten[0].feedback).toContain(`= ${original}.`)
      if (a.zahl?.rechnung) {
        const { vor, nach } = a.zahl.rechnung
        const [links, rechts] = `${vor} ${a.zahl.wert} ${nach}`.split('=').map(s => s.trim())
        expect(wert(links), a.id).toBe(wert(rechts))
        expect(a.antworten[a.richtig].text).toBe(String(a.zahl.wert))
        continue
      }
      if (a.schwierigkeit === 3) {
        const term = a.zahl!.term!
        expect(term.richtig.length).toBeLessThanOrEqual(term.maxLaenge!)
        expect(rechnungStimmt(term.richtig.replaceAll('−', '-'), term.richtig)).toBe(true)
        expect(rechnungStimmt(String(original), term.richtig)).toBe(false)
        for (const f of term.fehler) expect(wert(f.term)).not.toBe(original)
      } else {
        expect(new Set(a.antworten.map(o => o.text)).size).toBe(4)
        if (a.schwierigkeit === 2) {
          const korrekt = a.antworten.filter(o => wert(`${schritte.ersterSchritt} ${o.text === 'Nichts mehr' ? '+ 0' : o.text}`) === original)
          expect(korrekt).toEqual([a.antworten[a.richtig]])
        } else if (a.vorlage === 'grund-hilfsrechnung') {
          expect(a.antworten.filter(o => wert(o.text) === original)).toEqual([a.antworten[a.richtig]])
        }
      }
    }
  })

  it('startet eine Level-2-Runde mit beiden Rechenarten und Aufgaben zum Eintippen', async () => {
    const r = await api.startRunde('1', 'mathe', 'm1', undefined, 2)
    expect(r?.stufe).toBe(2)
    expect(r?.aufgaben).toHaveLength(10)
    expect(new Set(r?.aufgaben.map(a => a.rechenart))).toEqual(new Set(['plus', 'minus']))
    expect(r?.aufgaben.every(a => vorlagen.includes(a.vorlage ?? ''))).toBe(true)
    expect(r?.aufgaben.some(a => a.schwierigkeit === 3 && a.zahl?.term)).toBe(true)
    expect(r?.aufgaben.some(a => a.strahl?.skala)).toBe(true)
    expect(r?.aufgaben.some(a => a.zahl?.rechnung)).toBe(true)
    expect(r?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
  })
})

describe('Sternrunden in Grundoperationen', () => {
  it('plant auch für unsichere Kinder in beiden Levels mindestens vier schwere Aufgaben ein', async () => {
    const id = '1'
    const aufgabe = grundHilfsrechnung()[0].id
    for (let i = 0; i < 6; i++) await dummyApi.aufgabeBeantwortet(id, aufgabe, 0, false)
    for (const stufe of [1, 2] as const) {
      const r = await dummyApi.startRunde(id, 'mathe', 'm1', undefined, stufe)
      expect(r?.sicherheit).toBe('unsicher')
      expect(r?.aufgaben).toHaveLength(10)
      expect(r?.aufgaben.every(a => a.stufe === stufe)).toBe(true)
      expect(r?.aufgaben.filter(a => a.schwierigkeit === 3).length).toBeGreaterThanOrEqual(4)
      expect(r?.nurUebung).toBe(false)
    }
  })

  it('nimmt bei zu wenigen schweren Aufgaben keine leichteren Aufgaben für einen Stern', async () => {
    const id = ECHTES_KIND_ID
    echtenThemaStandSetzen('m1', 1, 0)
    ausgeblendetSetzen(new Set(), new Set([...grundHilfsrechnung(), ...grundDenkfehler()].filter(a => a.schwierigkeit === 3).map(a => a.id)))
    try {
      const r = await dummyApi.startRunde(id, 'mathe', 'm1')
      expect(r?.aufgaben).toHaveLength(10)
      expect(r?.nurUebung).toBe(true)
    } finally {
      ausgeblendetSetzen(new Set(), new Set())
      echtenThemaStandSetzen('m1', 0, 0)
    }
  })

  it('holt bei einem ganz ausgeblendeten Level keine Aufgaben aus einem tieferen Level', async () => {
    echtenThemaStandSetzen('m1', 6, 0)
    const ausgeblendet = new Set(grundStrategieVorlagen.flatMap(grundStrategien).map(a => a.id))
    ausgeblendetSetzen(new Set(), ausgeblendet)
    try {
      const r = await dummyApi.startRunde(ECHTES_KIND_ID, 'mathe', 'm1')
      expect(r?.stufe).toBe(7)
      expect(r?.aufgaben).toHaveLength(0)
    } finally {
      ausgeblendetSetzen(new Set(), new Set())
      echtenThemaStandSetzen('m1', 0, 0)
    }
  })
})
