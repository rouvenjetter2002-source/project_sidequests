/*
  Fortschritt als Raster für die Lehrperson: Zeilen = Kinder, Spalten = Teile der Lektionen und Solo pro Thema.
  Hier steht nur die Logik (welche Spalten, was in jedem Kästchen steht). Die Anzeige macht HubFortschrittRaster.vue.
*/
import { supabase } from './supabase'
import { hatGrundlage } from './grundlagen'
import { LEKTIONEN } from './lektionen'
import { LERNZIELE } from './lernziele'
import { neuesteZeile, type LernenZeile } from './hubLernen'
import { vorTagenText } from './hubFortschritt'
import { NIVEAUS, type Lektion, type Niveau, type Thema } from './types'

/** Letzte Solo-Runde eines Kindes in einem Thema */
export interface SoloZeile {
  schuelerId: string
  thema: string
  /** Sterne im Thema (Stufe = Sterne + 1, höchstens 7) */
  sterne: number
  richtig: number
  gesamt: number
  /** Gab es in dieser Runde einen Stern (= gerade aufgestiegen)? */
  stern: boolean
  zuletzt: string
}

export async function hubSoloStandLaden(klasseId: string): Promise<SoloZeile[]> {
  const { data, error } = await supabase().rpc('hub_solo_stand', { p_klasse: klasseId })
  if (error) {
    throw new Error(/fetch/i.test(error.message ?? '') ? 'Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.' : 'Der Fortschritt konnte nicht geladen werden. Bitte versuche es nochmals.')
  }
  return (data as { schueler_id: string; thema: string; sterne: number; richtig: number; gesamt: number; stern: boolean; zuletzt: string }[]).map((z) => ({
    schuelerId: z.schueler_id,
    thema: z.thema,
    sterne: Number(z.sterne),
    richtig: Number(z.richtig),
    gesamt: Number(z.gesamt),
    stern: !!z.stern,
    zuletzt: z.zuletzt,
  }))
}

export type RasterSpalte =
  | { art: 'niveau'; lektion: Lektion }
  | { art: 'checkin'; lektion: Lektion }
  | { art: 'grundlage'; lektion: Lektion; lernziel: string; name: string; nr: number }
  | { art: 'kontrolle'; lektion: Lektion }
  | { art: 'solo'; thema: Thema }
  /** Eine ganze Lektion in einem Kästchen (zugeklappt) */
  | { art: 'lektion'; lektion: Lektion }

export interface RasterLektion {
  lektion: Lektion
  spalten: RasterSpalte[]
}

export interface RasterThema {
  thema: Thema
  lektionen: RasterLektion[]
  solo: RasterSpalte
}

const lernzielName = (id: string) => LERNZIELE.find((l) => l.id === id)?.name ?? id

/** Lektionen eines Themas (in der Reihenfolge des Kurses) */
export function lektionenVon(thema: Thema): Lektion[] {
  return LEKTIONEN.filter((l) => !l.inArbeit && l.fachId === thema.fachId && l.themaId === thema.id)
}

/** Die Spalten eines Themas: Solo (gehört zu keiner Lektion, steht darum zuerst), dann pro Lektion Niveau, eine Grundlage pro Lernziel, Lernkontrolle */
export function rasterThema(thema: Thema): RasterThema {
  const lektionen = lektionenVon(thema).map((lektion) => {
    /* Grundlagen: jedes Lernziel, das in irgendeinem Niveau eine Grundlage hat (in der Reihenfolge der Lektion) */
    const mitGrundlage = lektion.lernziele.filter((lz) => NIVEAUS.some((n) => lektion.niveaus[n.id].lernziele.includes(lz) && hatGrundlage(lz, n.id)))
    const spalten: RasterSpalte[] = [
      { art: 'niveau', lektion },
      ...mitGrundlage.map((lz, i) => ({ art: 'grundlage' as const, lektion, lernziel: lz, name: lernzielName(lz), nr: i + 1 })),
      { art: 'kontrolle', lektion },
    ]
    return { lektion, spalten }
  })
  return { thema, lektionen, solo: { art: 'solo', thema } }
}

/** So sieht ein Kästchen aus */
export type ZellArt =
  /** Noch nicht gemacht (gestrichelt) */
  | 'leer'
  /** Gehört beim Niveau dieses Kindes nicht dazu («–») */
  | 'nichtDabei'
  /** Ohne Bewertung (Niveau, Grundlagen) */
  | 'neutral'
  /** Alles richtig (grün) */
  | 'gut'
  /** 50 % oder mehr, aber nicht alles richtig (orange) */
  | 'mittel'
  /** Unter 50 % richtig: braucht Hilfe (rot) */
  | 'hilfe'

export interface Zelle {
  art: ZellArt
  /** Grosser Text in der Mitte («6/8», «✓», «M») */
  haupt: string
  /** Kleiner Text darüber («Schritt») */
  oben?: string
  /** Ganzer Satz für die Info beim Darüberfahren und für Vorleseprogramme */
  satz: string
}

export interface RasterDaten {
  lernen: LernenZeile[]
  solo: SoloZeile[]
}

const NIVEAU_KURZ: Record<Niveau, string> = { leicht: 'L', mittel: 'M', schwer: 'S' }
const niveauName = (n: Niveau) => NIVEAUS.find((x) => x.id === n)?.name ?? n

function summe(e: Record<string, { richtig: number; gesamt: number }>): { richtig: number; gesamt: number } {
  return Object.values(e).reduce((s, x) => ({ richtig: s.richtig + x.richtig, gesamt: s.gesamt + x.gesamt }), { richtig: 0, gesamt: 0 })
}
const bewertet = (richtig: number, gesamt: number): ZellArt =>
  gesamt > 0 && richtig >= gesamt ? 'gut' : richtig * 2 >= gesamt ? 'mittel' : 'hilfe'
const wann = (iso: string | null | undefined) => (iso ? ` · ${vorTagenText(iso)}` : '')

/** Was in einem Kästchen steht (für ein Kind und eine Spalte) */
export function zelleVon(spalte: RasterSpalte, kindId: string, name: string, d: RasterDaten): Zelle {
  if (spalte.art === 'solo') {
    const s = d.solo.find((z) => z.schuelerId === kindId && z.thema === spalte.thema.id)
    const ort = `Üben «${spalte.thema.name}»`
    if (!s) return { art: 'leer', haupt: '', satz: `${name}: ${ort} noch nicht gespielt.` }
    const stufe = Math.min(7, s.sterne + 1)
    const sterne = `${s.sterne} ${s.sterne === 1 ? 'Stern' : 'Sterne'}`
    const satz = s.sterne >= 7
      ? `${name}: ${ort}: alle 7 Sterne geholt`
      : s.stern
        ? `${name}: ${ort}: gerade aufgestiegen auf Level ${stufe} (${sterne})`
        : `${name}: ${ort}, Level ${stufe} (${sterne}). Letzte Runde ${s.richtig} von ${s.gesamt} richtig`
    return { art: s.stern ? 'gut' : bewertet(s.richtig, s.gesamt), haupt: `★ ${s.sterne}`, satz: `${satz}${wann(s.zuletzt)}.` }
  }

  const l = spalte.lektion
  const z = neuesteZeile(d.lernen, kindId, l.id)
  const ort = `Lektion «${l.name}»`
  if (spalte.art === 'lektion') {
    /* Ist die Lernkontrolle gemacht, zählt ihr Ergebnis, sonst wie weit das Kind ist */
    if (!z) return { art: 'leer', haupt: '', satz: `${name}: ${ort} noch nicht begonnen.` }
    const kontrolle = zelleVon({ art: 'kontrolle', lektion: l }, kindId, name, d)
    if (kontrolle.art !== 'leer') return { ...kontrolle, oben: undefined }
    return { art: 'neutral', haupt: `${z.prozent}%`, satz: `${name}: ${ort}, Niveau ${niveauName(z.niveau)}, ${z.prozent} Prozent gemacht${wann(z.aktualisiert)}.` }
  }
  if (spalte.art === 'niveau') {
    if (!z) return { art: 'leer', haupt: '', satz: `${name}: ${ort} noch nicht begonnen.` }
    return { art: 'neutral', haupt: NIVEAU_KURZ[z.niveau], satz: `${name} arbeitet in der ${ort} auf dem Niveau ${niveauName(z.niveau)}${wann(z.aktualisiert)}.` }
  }
  if (spalte.art === 'checkin') {
    if (!z || z.checkin === 'offen') return { art: 'leer', haupt: '', satz: `${name}: Check-In der ${ort} noch nicht gemacht.` }
    if (z.checkin === 'uebersprungen') return { art: 'neutral', haupt: '–', oben: 'übersprungen', satz: `${name} hat den Check-In der ${ort} übersprungen.` }
    const s = summe(z.checkinErgebnis)
    return { art: 'neutral', haupt: `${s.richtig}/${s.gesamt}`, satz: `${name}: Check-In der ${ort}: ${s.richtig} von ${s.gesamt} richtig.` }
  }
  if (spalte.art === 'grundlage') {
    const ort2 = `Grundlage «${spalte.name}»`
    if (z && !(z.niveau && l.niveaus[z.niveau].lernziele.includes(spalte.lernziel) && hatGrundlage(spalte.lernziel, z.niveau))) {
      return { art: 'nichtDabei', haupt: '–', satz: `${name}: Die ${ort2} gehört nicht zum Niveau ${niveauName(z.niveau)}.` }
    }
    const g = z?.grundlagen[spalte.lernziel]
    if (!g) return { art: 'leer', haupt: '', satz: `${name}: ${ort2} noch nicht begonnen.` }
    if (g.fertig) return { art: 'neutral', haupt: '✓', satz: `${name}: ${ort2} fertig.` }
    return { art: 'neutral', haupt: `${g.schritt} von ${g.gesamt}`, oben: 'Schritt', satz: `${name}: ${ort2}, bei Schritt ${g.schritt} von ${g.gesamt}.` }
  }
  /* Lernkontrolle: Zahlen (neu). Ältere Durchgänge kennen nur «sitzt / fast / noch nicht» pro Lernziel. */
  const zahlen = z ? summe(z.kontrolleZahlen) : { richtig: 0, gesamt: 0 }
  if (z && zahlen.gesamt > 0) {
    return { art: bewertet(zahlen.richtig, zahlen.gesamt), haupt: `${zahlen.richtig}/${zahlen.gesamt}`, satz: `${name}: Lernkontrolle der ${ort}: ${zahlen.richtig} von ${zahlen.gesamt} richtig.` }
  }
  const stufen = z ? Object.values(z.kontrolleErgebnis) : []
  if (stufen.length > 0) {
    const gut = stufen.filter((s) => s === 'gut').length
    return { art: bewertet(gut, stufen.length), haupt: `${gut}/${stufen.length}`, oben: 'Ziele', satz: `${name}: Lernkontrolle der ${ort}: ${gut} von ${stufen.length} Lernzielen erreicht.` }
  }
  return { art: 'leer', haupt: '', satz: `${name}: Lernkontrolle der ${ort} noch nicht gemacht.` }
}

/** Was die Lehrperson im Fortschritt zuletzt gewählt hat (pro Klasse gespeichert) */
export interface FortschrittWahl {
  fach: string | null
  themen: string[]
}

export async function hubFortschrittWahlLaden(klasseId: string): Promise<FortschrittWahl> {
  const { data, error } = await supabase().from('klassen').select('fortschritt_wahl').eq('id', klasseId).maybeSingle()
  if (error || !data) return { fach: null, themen: [] }
  const w = (data as { fortschritt_wahl: { fach?: unknown; themen?: unknown } | null }).fortschritt_wahl ?? {}
  return {
    fach: typeof w.fach === 'string' ? w.fach : null,
    themen: Array.isArray(w.themen) ? w.themen.filter((t): t is string => typeof t === 'string').slice(0, 100) : [],
  }
}

/** Wahl speichern. Klappt es nicht (zum Beispiel ohne Internet), bleibt die Anzeige trotzdem, wie gewählt. */
export async function hubFortschrittWahlSpeichern(klasseId: string, wahl: FortschrittWahl): Promise<void> {
  await supabase().from('klassen').update({ fortschritt_wahl: { fach: wahl.fach, themen: wahl.themen.slice(0, 100) } }).eq('id', klasseId)
}
