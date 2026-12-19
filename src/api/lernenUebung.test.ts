import { describe, expect, it } from 'vitest'
import { einsetzenSchritt, regelSchritt, termSchritt } from './lernenL1'

const NIVEAUS: ('leicht' | 'mittel' | 'schwer')[] = ['leicht', 'mittel', 'schwer']

describe('Übungsvorschlag: ähnliche Aufgabe mit neuen Zahlen', () => {
  for (const niveau of NIVEAUS) {
    const schritte = [regelSchritt('k1', niveau, {}), termSchritt('k1', niveau, {})]
    if (niveau !== 'leicht') schritte.push(einsetzenSchritt('k1', niveau, {}))
    for (const schritt of schritte) {
      for (const st of schritt.stationen) {
        it(`${schritt.id} ${st.id} (${niveau}): jede Aufgabe hat eine Übung mit anderen Zahlen`, () => {
          const reg = st.regel!
          expect(reg.ersatz).toBeTypeOf('function')
          reg.aufgaben.forEach((orig, i) => {
            if (orig.frei) return
            for (let k = 0; k < 2; k++) {
              const u = reg.ersatz!(i, k)
              expect(u, `Aufgabe ${i + 1}, Übung ${k + 1}`).not.toBeNull()
              expect(u!.aufgaben).toHaveLength(1)
              const a = u!.aufgaben[0]
              expect(a.luecken.length).toBeGreaterThan(0)
              expect(a.luecken.every((l) => l.richtig !== '')).toBe(true)
              expect(a.hinweise.length).toBeGreaterThan(0)
              expect(u!.einstieg).toBeUndefined()
              expect(u!.vorfuehrung).toBeUndefined()
              expect(u!.ersatz).toBeUndefined()
              const gleich = a.teile.join('|') === orig.teile.join('|') && a.luecken.map((l) => l.richtig).join('|') === orig.luecken.map((l) => l.richtig).join('|')
              expect(gleich).toBe(false)
              /* Die Übung ist jedes Mal gleich (kein Zufall bei erneutem Öffnen) */
              expect(JSON.stringify(reg.ersatz!(i, k))).toBe(JSON.stringify(u))
            }
          })
        })
      }
    }
  }
})
