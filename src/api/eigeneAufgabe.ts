/*
 * Eine Aufgabe der Lehrperson (so wie sie in der Datenbank steht) wird zur Aufgabe, die das Kind sieht.
 * Diese eine Umwandlung brauchen beide: die echte Kinderseite und die Vorschau im Editor.
 * So sieht die Vorschau immer genau gleich aus wie beim Kind.
 */
import { zahlMitEinheit } from './zahlEingabe'
import { istNeueArt, neuAusDb, neuKurz, type NeueArtId } from './arten'
import type { Aufgabe, Stufe } from './types'

/** Eine Aufgabe der Lehrperson, wie sie aus der Datenbank kommt */
export interface EigeneAufgabeZeile {
  id: string
  art: 'auswahl' | 'stimmt' | 'zahl' | NeueArtId
  stufe: number
  frage: string
  inhalt: {
    antworten?: string[]
    richtig?: number
    mischen?: boolean
    stimmt?: boolean
    wert?: number
    einheit?: string
    toleranz?: number
    fehler?: { wert: number; text: string }[]
    /* Die 8 weiteren Arten haben eigene Felder, siehe arten.ts */
    [feld: string]: unknown
  }
  hinweise: string[]
  erklaerung: string
  bild?: { pfad: string; alt: string } | null
  erklaerungBild?: { pfad: string; alt: string } | null
}

/** «adressen»: Anzeige-Adresse pro Bild (Bilder ohne Adresse werden weggelassen). null: Aufgabe kann (noch) nicht gezeigt werden */
export function eigeneAufgabeZuAufgabe(a: EigeneAufgabeZeile, themaId: string, adressen: Map<string, string>): Aufgabe | null {
  const bildUrl = a.bild ? adressen.get(a.bild.pfad) : undefined
  const fotoUrl = a.erklaerungBild ? adressen.get(a.erklaerungBild.pfad) : undefined
  /* Eine Karte mit dem Text der Lehrperson */
  const erklaerung = {
    schritte: [],
    merke: a.erklaerung,
    merkeTitel: 'Erklärung',
    merkeBild: null,
    ...(a.erklaerungBild && fotoUrl ? { merkeFoto: { url: fotoUrl, alt: a.erklaerungBild.alt } } : {}),
    kontrolle: null,
  }
  const stufe = Math.min(7, Math.max(1, a.stufe)) as Stufe
  /* Die 8 weiteren Arten: die Seite zeigt den Baustein ArtAufgabe, «antworten» hat nur die Lösung als Text */
  if (istNeueArt(a.art)) {
    if (a.art === 'bildstelle' && !bildUrl) return null
    return {
      id: a.id,
      themaId,
      stufe,
      frage: a.frage,
      bild: null,
      antworten: [{ text: neuKurz(neuAusDb(a.art, a.inhalt)), feedback: '' }],
      richtig: 0,
      mischen: false,
      eigeneArt: { art: a.art, inhalt: a.inhalt, bild: a.art === 'bildstelle' && a.bild && bildUrl ? { url: bildUrl, alt: a.bild.alt } : null },
      erklaerung,
      hinweise: a.hinweise,
    }
  }
  return {
    id: a.id,
    themaId,
    stufe,
    frage: a.frage,
    bild: a.bild && bildUrl ? { url: bildUrl, alt: a.bild.alt } : null,
    /* «Stimmt / Stimmt nicht»: zwei feste Antworten, nie gemischt */
    /* «Zahl eingeben»: «antworten» hat nur die richtige Lösung als Text, die Prüfung macht die Seite */
    antworten: (a.art === 'stimmt' ? ['Stimmt', 'Stimmt nicht'] : a.art === 'zahl' ? [zahlMitEinheit(a.inhalt.wert ?? 0, a.inhalt.einheit ?? '')] : (a.inhalt.antworten ?? [])).map((text) => ({ text, feedback: '' })),
    richtig: a.art === 'stimmt' ? (a.inhalt.stimmt === false ? 1 : 0) : a.art === 'zahl' ? 0 : (a.inhalt.richtig ?? 0),
    mischen: a.art === 'auswahl' ? (a.inhalt.mischen ?? true) : false,
    ...(a.art === 'zahl' ? { freieZahl: { wert: a.inhalt.wert ?? 0, einheit: a.inhalt.einheit ?? '', toleranz: a.inhalt.toleranz ?? 0, fehler: a.inhalt.fehler ?? [] } } : {}),
    erklaerung,
    hinweise: a.hinweise,
  }
}
