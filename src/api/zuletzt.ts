/* «Zuletzt geöffnet»: Sidequests (Üben, Duell) und Lernen (Lektionen) sind zwei getrennte Bereiche. */
import type { KursFarbe, ZuletztEintrag } from './types'

/** So viele Einträge werden pro Bereich gemerkt */
export const ZULETZT_MAX = 6

/** Gehört der Eintrag zu «Lernen»? Alles andere gehört zu Sidequests. */
export const istLernen = (z: { id: string }) => z.id.startsWith('lektion:')

/** Neuer Eintrag zuvorderst. Jeder Bereich hat seine eigenen Plätze, damit viele Lektionen keine Übung verdrängen (und umgekehrt). */
export function zuletztErgaenzen(bisher: ZuletztEintrag[], neu: ZuletztEintrag): ZuletztEintrag[] {
  const alle = [neu, ...bisher.filter((z) => z.id !== neu.id)]
  const bleibt = new Set([...alle.filter(istLernen).slice(0, ZULETZT_MAX), ...alle.filter((z) => !istLernen(z)).slice(0, ZULETZT_MAX)])
  return alle.filter((z) => bleibt.has(z))
}

/** Die aktuelle Fachfarbe des Kindes statt der gemerkten. Bei Übungen und Duellen steht die Kennung des Fachs im Eintrag, sonst zählt der Fachname (vor dem « · »). */
export function mitFachfarbe(z: ZuletztEintrag, kurse: { fachId?: string; name: string; farbe: KursFarbe }[]): ZuletztEintrag {
  const fachId = istLernen(z) ? undefined : z.id.split(':')[1]
  const k = kurse.find((x) => !!fachId && x.fachId === fachId) ?? kurse.find((x) => x.name === z.unter.split(' · ')[0])
  return k ? { ...z, farbe: k.farbe } : z
}
