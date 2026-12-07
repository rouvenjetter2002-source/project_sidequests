/*
  Der Weg eines Kindes durch eine Lektion. Die Seiten stehen nicht von Anfang an fest:
  die Webseite merkt, was das Kind schon kann, und wählt danach die nächsten Seiten.

  1. Check-In «Was kannst du schon?»: pro Lernziel sicher oder noch nicht sicher.
  2. Danach pro Lernziel Grundlagen und Üben. Wer sicher ist, bekommt die Grundlagen kurz und weniger, schwerere Aufgaben.
  3. Nach jedem Üben: Fehler → sofort passende Zusatzaufgaben (leichter), bei einem zweiten Misserfolg erst die Grundlagen noch einmal einfach.
  4. Lernkontrolle ohne Hinweise. Fehler → Wiederholung nur dieser Lernziele und eine neue Lernkontrolle, bis alles stimmt.
  Erledigt ist die Lektion erst, wenn in der Lernkontrolle alle Lernziele richtig sind.

  Alles hier sind reine Funktionen (kein Speichern, keine Oberfläche). Das Ergebnis einer Seite kommt später aus den echten Aufgaben.
*/
import type { Lektion, LektionLauf, LektionSeite, Niveau, ZielStand } from './types'

/** Was eine Seite dem Lauf zurückmeldet */
export type SeitenErgebnis =
  | { art: 'test'; sicher: Record<string, boolean> }
  | { art: 'erklaerung' }
  | { art: 'uebung'; fehler: number }
  /** In der Lernkontrolle zählt ein Lernziel nur ohne Hinweis und ohne Fehler als richtig */
  | { art: 'kontrolle'; richtig: Record<string, boolean> }

export const ANZAHL_UEBUNG = 4
export const ANZAHL_UEBUNG_SICHER = 2
export const ANZAHL_ZUSATZ = 2

/** Ein neuer Lauf: erst der Check-In */
/** «verfuegbar»: Lernziele ohne Aufgaben (noch nicht gebaut) kommen nicht in den Lauf */
export function neuerLauf(schuelerId: string, lektion: Lektion, niveau: Niveau, verfuegbar: (lernzielId: string) => boolean = () => true): LektionLauf {
  const lernziele = lektion.niveaus[niveau].lernziele.filter(verfuegbar)
  const ziele: Record<string, ZielStand> = {}
  for (const id of lernziele) ziele[id] = { sicher: null, falsch: 0, kontrolleFehler: 0, erreicht: false }
  return { schuelerId, lektionId: lektion.id, niveau, ziele, verlauf: [], offen: [{ art: 'test', lernziele }], gemacht: 0, prozent: 0, erledigt: false }
}

export const aktuelleSeite = (lauf: LektionLauf): LektionSeite | null => lauf.offen[0] ?? null

/** Prozent: erledigte Seiten im Verhältnis zu allen, die gebraucht werden. Geht nie zurück, auch wenn Zusatzseiten dazukommen. */
function mitProzent(lauf: LektionLauf): LektionLauf {
  if (lauf.erledigt) return { ...lauf, prozent: 100 }
  const gesamt = lauf.gemacht + lauf.offen.length
  const neu = gesamt ? Math.floor((100 * lauf.gemacht) / gesamt) : 0
  return { ...lauf, prozent: Math.min(99, Math.max(lauf.prozent, neu)) }
}

/** Seiten für ein Lernziel nach dem Check-In: Grundlagen und Üben, je nachdem wie sicher das Kind ist */
function seitenFuerZiel(lernzielId: string, sicher: boolean): LektionSeite[] {
  return [
    { art: 'erklaerung', lernzielId, variante: sicher ? 'kurz' : 'voll' },
    { art: 'uebung', lernzielId, anzahl: sicher ? ANZAHL_UEBUNG_SICHER : ANZAHL_UEBUNG, schwierigkeit: sicher ? 'schwerer' : 'normal', zusatz: false },
  ]
}

/** Die aktuelle Seite ist erledigt: Ergebnis eintragen und die nächsten Seiten planen */
export function erledige(lauf: LektionLauf, ergebnis: SeitenErgebnis): LektionLauf {
  const seite = aktuelleSeite(lauf)
  if (!seite || seite.art !== ergebnis.art) return lauf
  const ziele: Record<string, ZielStand> = Object.fromEntries(Object.entries(lauf.ziele).map(([k, z]) => [k, { ...z }]))
  let offen = lauf.offen.slice(1)
  let erledigt = false

  if (seite.art === 'test' && ergebnis.art === 'test') {
    const neue: LektionSeite[] = []
    for (const id of seite.lernziele) {
      const sicher = ergebnis.sicher[id] === true
      ziele[id].sicher = sicher
      neue.push(...seitenFuerZiel(id, sicher))
    }
    neue.push({ art: 'kontrolle', lernziele: seite.lernziele, runde: 1 })
    offen = neue
  }

  if (seite.art === 'uebung' && ergebnis.art === 'uebung' && ergebnis.fehler > 0) {
    const z = ziele[seite.lernzielId]
    z.falsch += ergebnis.fehler
    const zusatz: LektionSeite[] = []
    /* Schon die Zusatzaufgaben gingen schief: erst die Grundlagen noch einmal ganz einfach */
    if (seite.zusatz) zusatz.push({ art: 'erklaerung', lernzielId: seite.lernzielId, variante: 'einfach' })
    const schwer = seite.zusatz || ergebnis.fehler / seite.anzahl >= 0.5
    zusatz.push({ art: 'uebung', lernzielId: seite.lernzielId, anzahl: ANZAHL_ZUSATZ, schwierigkeit: schwer ? 'leichter' : 'normal', zusatz: true })
    offen = [...zusatz, ...offen]
  }

  if (seite.art === 'kontrolle' && ergebnis.art === 'kontrolle') {
    const falsch = seite.lernziele.filter((id) => ergebnis.richtig[id] !== true)
    for (const id of seite.lernziele) if (ergebnis.richtig[id] === true) ziele[id].erreicht = true
    if (falsch.length === 0) {
      erledigt = Object.values(ziele).every((z) => z.erreicht)
      offen = []
    } else {
      const neue: LektionSeite[] = []
      for (const id of falsch) {
        ziele[id].kontrolleFehler += 1
        const oft = ziele[id].kontrolleFehler >= 2
        neue.push({ art: 'erklaerung', lernzielId: id, variante: oft ? 'einfach' : 'kurz' })
        neue.push({ art: 'uebung', lernzielId: id, anzahl: ANZAHL_ZUSATZ, schwierigkeit: oft ? 'leichter' : 'normal', zusatz: true })
      }
      neue.push({ art: 'kontrolle', lernziele: falsch, runde: seite.runde + 1 })
      offen = neue
    }
  }

  return mitProzent({ ...lauf, ziele, verlauf: [...(lauf.verlauf ?? []), seite], offen, gemacht: lauf.gemacht + 1, erledigt })
}
