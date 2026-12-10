/*
  Bilder in eigenen Aufgaben (Supabase-Speicher «aufgaben-bilder», privat).
  Ablage: <Lehrperson>/<Zufallsname>.webp (oder .jpg, wenn der Browser kein WebP erzeugen kann).
  Grosse Fotos werden vor dem Hochladen im Browser verkleinert.
*/
import { supabase } from './supabase'

export interface HubBild {
  /** Ort im Speicher, zum Beispiel «<Lehrperson>/<Zufallsname>.webp» */
  pfad: string
  /** Was auf dem Bild ist (für Kinder, die sich vorlesen lassen) */
  alt: string
}

const EIMER = 'aufgaben-bilder'
/** Längste Seite nach dem Verkleinern, in Bildpunkten */
export const BILD_KANTE_MAX = 1200
/** Ziel für die Dateigrösse; der Speicher nimmt höchstens 1 MB */
export const BILD_ZIEL_BYTES = 300_000
const BILD_HART_MAX = 1_000_000
export const BILD_ALT_MAX = 150
/** Welche Dateien die Lehrperson auswählen darf */
export const BILD_ERLAUBT = ['image/jpeg', 'image/png', 'image/webp']
/** Sehr grosse Dateien gar nicht erst öffnen (20 MB) */
const DATEI_MAX = 20_000_000

/** Neue Grösse: längste Seite höchstens «max», Seitenverhältnis bleibt, nie vergrössern */
export function zielGroesse(breite: number, hoehe: number, max = BILD_KANTE_MAX): { breite: number; hoehe: number } {
  const faktor = Math.min(1, max / Math.max(breite, hoehe))
  return { breite: Math.max(1, Math.round(breite * faktor)), hoehe: Math.max(1, Math.round(hoehe * faktor)) }
}

/** Fehlertext zur gewählten Datei, oder null wenn sie passt */
export function bildDateiFehler(datei: { type: string; size: number }): string | null {
  if (!BILD_ERLAUBT.includes(datei.type)) return 'Bitte wähle ein Foto oder Bild (JPG, PNG oder WebP).'
  if (datei.size > DATEI_MAX) return 'Diese Datei ist zu gross (mehr als 20 MB).'
  return null
}

export function bildAltFehler(alt: string): string | undefined {
  const a = alt.trim()
  if (!a) return 'Beschreibe in wenigen Worten, was auf dem Bild ist.'
  if (a.length > BILD_ALT_MAX) return `Höchstens ${BILD_ALT_MAX} Zeichen.`
  return undefined
}

function alsBlob(leinwand: HTMLCanvasElement, typ: string, qualitaet: number): Promise<Blob | null> {
  return new Promise((fertig) => leinwand.toBlob(fertig, typ, qualitaet))
}

/** Bild verkleinern und als WebP (sonst JPG) neu speichern. Entfernt dabei auch Ortsangaben aus Fotos. */
export async function bildVerkleinern(datei: File): Promise<Blob> {
  const bitmap = await createImageBitmap(datei).catch(() => {
    throw new Error('Dieses Bild kann nicht geöffnet werden. Versuche ein anderes.')
  })
  const { breite, hoehe } = zielGroesse(bitmap.width, bitmap.height)
  const leinwand = document.createElement('canvas')
  leinwand.width = breite
  leinwand.height = hoehe
  const stift = leinwand.getContext('2d')
  if (!stift) throw new Error('Das Bild kann nicht verkleinert werden.')

  let typ = 'image/webp'
  const probe = await alsBlob(leinwand, typ, 0.8)
  if (probe?.type !== typ) typ = 'image/jpeg'
  /* JPG kennt keine Durchsichtigkeit: weisser Hintergrund statt schwarz */
  if (typ === 'image/jpeg') {
    stift.fillStyle = '#fff'
    stift.fillRect(0, 0, breite, hoehe)
  }
  stift.drawImage(bitmap, 0, 0, breite, hoehe)
  bitmap.close()

  let ergebnis: Blob | null = null
  for (const qualitaet of [0.82, 0.72, 0.6, 0.5]) {
    ergebnis = await alsBlob(leinwand, typ, qualitaet)
    if (ergebnis && ergebnis.size <= BILD_ZIEL_BYTES) break
  }
  if (!ergebnis || ergebnis.size > BILD_HART_MAX) throw new Error('Das Bild ist auch verkleinert noch zu gross.')
  return ergebnis
}

/** Datei verkleinern und hochladen. Gibt den Ort im Speicher zurück. */
export async function hubBildHochladen(datei: File): Promise<string> {
  const fehler = bildDateiFehler(datei)
  if (fehler) throw new Error(fehler)
  const blob = await bildVerkleinern(datei)
  const { data } = await supabase().auth.getSession()
  const ich = data.session?.user.id
  if (!ich) throw new Error('Du bist nicht mehr angemeldet. Bitte melde dich neu an.')
  const endung = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const pfad = `${ich}/${crypto.randomUUID()}.${endung}`
  const { error } = await supabase().storage.from(EIMER).upload(pfad, blob, { contentType: blob.type, upsert: false })
  if (error) {
    if (/fetch/i.test(error.message)) throw new Error('Keine Verbindung. Bitte prüfe das Internet und versuche es nochmals.')
    throw new Error('Das Bild konnte nicht hochgeladen werden. Bitte versuche es nochmals.')
  }
  return pfad
}

/* Zeitlich begrenzte Adressen zum Anzeigen (der Speicher ist privat) */
const adressen = new Map<string, { url: string; bis: number }>()

/** Adressen für mehrere Bilder (gültig für «sekunden»). Unbekannte Bilder fehlen in der Antwort. */
export async function hubBildAdressen(pfade: string[], sekunden = 3600): Promise<Map<string, string>> {
  const jetzt = Date.now()
  const ergebnis = new Map<string, string>()
  const fehlen: string[] = []
  for (const p of new Set(pfade)) {
    const a = adressen.get(p)
    /* Noch mindestens 5 Minuten gültig: wiederverwenden */
    if (a && a.bis - jetzt > 300_000) ergebnis.set(p, a.url)
    else fehlen.push(p)
  }
  if (fehlen.length) {
    const { data, error } = await supabase().storage.from(EIMER).createSignedUrls(fehlen, sekunden)
    if (error) throw new Error('Die Bilder konnten nicht geladen werden.')
    for (const z of data ?? []) {
      if (z.path && z.signedUrl && !z.error) {
        adressen.set(z.path, { url: z.signedUrl, bis: jetzt + sekunden * 1000 })
        ergebnis.set(z.path, z.signedUrl)
      }
    }
  }
  return ergebnis
}

/**
 * Bilder löschen, die keine Aufgabe der Lehrperson mehr braucht
 * (zum Beispiel nach «Abbrechen», «Bild entfernen» oder dem Löschen einer Aufgabe).
 * Kopierte Aufgaben teilen ihr Bild: es bleibt, solange eine Aufgabe es braucht.
 */
export async function hubBilderAufraeumen(pfade: string[]): Promise<void> {
  const weg: string[] = []
  /* Bilder von Aufgaben im Papierkorb bleiben, damit man sie zurückholen kann */
  const korb = await supabase().from('papierkorb').select('daten')
  if (korb.error) return
  const imKorb = JSON.stringify(korb.data ?? [])
  for (const p of new Set(pfade)) {
    if (imKorb.includes(p)) continue
    const { count, error } = await supabase()
      .from('aufgaben')
      .select('id', { count: 'exact', head: true })
      .or(`bild->>pfad.eq."${p}",erklaerung_bild->>pfad.eq."${p}"`)
    if (!error && count === 0) weg.push(p)
  }
  if (weg.length) {
    await supabase().storage.from(EIMER).remove(weg)
    for (const p of weg) adressen.delete(p)
  }
}
