import { describe, expect, it } from 'vitest'
import { LEKTIONEN } from './lektionen'
import { lektionSchritte } from './lektionSchritte'

/* Aufträge und «Zuletzt» verlinken auf /schueler/lektion/… und landen auf der Lernen-Seite. Darum braucht jede wählbare Lektion echte Schritte. */
describe('Jede wählbare Lektion läuft auf der Lernen-Seite', () => {
  for (const l of LEKTIONEN.filter((x) => !x.ersetzt)) it(l.name, () => {
    for (const n of ['leicht', 'mittel', 'schwer'] as const) expect(lektionSchritte(l.id, n, 'kind', 1, undefined, undefined, {}).length, n).toBeGreaterThan(0)
  })
})
