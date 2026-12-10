/* Einen eigenen Kurs als Datei sichern und wieder einlesen (zum Teilen und als Sicherung). Bilder sind mit drin. */
import { entwurfGueltig, hubAufgabenLaden, hubAufgabeSpeichern, hubThemaErstellen, hubThemenLaden, leererEntwurf, type AufgabenEntwurf, type HubAufgabe } from './hubAufgaben'
import { hubBildAdressen, hubBildHochladen, type HubBild } from './hubBilder'
import { hubKursErstellen, hubKurseLaden, type HubKurs } from './hubKurse'

const FORMAT = 'sidequests-kurs'
const GROESSE_MAX = 30_000_000
const THEMEN_MAX = 100
const AUFGABEN_MAX = 500

type BildInDatei = { alt: string; daten: string }
type AufgabeInDatei = Omit<AufgabenEntwurf, 'bild' | 'erklaerungBild'> & { bild: BildInDatei | null; erklaerungBild: BildInDatei | null }

export interface KursDatei {
  format: typeof FORMAT
  version: 1
  name: string
  farbe: HubKurs['farbe']
  themen: { name: string; aufgaben: AufgabeInDatei[] }[]
}

function alsDatenAdresse(blob: Blob): Promise<string> {
  return new Promise((fertig, fehler) => {
    const leser = new FileReader()
    leser.onload = () => fertig(String(leser.result))
    leser.onerror = () => fehler(new Error('Ein Bild konnte nicht gelesen werden.'))
    leser.readAsDataURL(blob)
  })
}

async function bildPacken(b: HubBild | null): Promise<BildInDatei | null> {
  if (!b) return null
  const url = (await hubBildAdressen([b.pfad])).get(b.pfad)
  if (!url) return null
  const antwort = await fetch(url)
  if (!antwort.ok) throw new Error('Ein Bild konnte nicht geladen werden. Bitte versuche es nochmals.')
  return { alt: b.alt, daten: await alsDatenAdresse(await antwort.blob()) }
}

/** Nur Bilder, die in der Datei selbst stehen (nie eine fremde Adresse laden) */
async function bildAuspacken(b: BildInDatei | null): Promise<HubBild | null> {
  const treffer = b && /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(b.daten)
  if (!b || !treffer) return null
  const roh = atob(treffer[2] as string)
  const bytes = Uint8Array.from(roh, (z) => z.charCodeAt(0))
  const pfad = await hubBildHochladen(new File([bytes], 'bild', { type: treffer[1] as string }))
  return { pfad, alt: String(b.alt) }
}

async function aufgabePacken(a: HubAufgabe): Promise<AufgabeInDatei> {
  const { id: _id, themaId: _t, bild, erklaerungBild, ...rest } = a
  return { ...rest, bild: await bildPacken(bild), erklaerungBild: await bildPacken(erklaerungBild) }
}

export async function kursAlsDatei(kurs: HubKurs): Promise<KursDatei> {
  const themen: KursDatei['themen'] = []
  for (const t of await hubThemenLaden(kurs.id)) {
    const aufgaben: AufgabeInDatei[] = []
    for (const a of await hubAufgabenLaden(t.id)) aufgaben.push(await aufgabePacken(a))
    themen.push({ name: t.name, aufgaben })
  }
  return { format: FORMAT, version: 1, name: kurs.name, farbe: kurs.farbe, themen }
}

/** Datei prüfen, bevor irgendetwas gespeichert wird */
export function kursDateiLesen(text: string): KursDatei {
  const falsch = new Error('Diese Datei ist keine Kurs-Datei von Sidequests.')
  if (text.length > GROESSE_MAX) throw new Error('Die Datei ist zu gross.')
  let d: KursDatei
  try {
    d = JSON.parse(text) as KursDatei
  } catch {
    throw falsch
  }
  if (!d || d.format !== FORMAT || d.version !== 1 || typeof d.name !== 'string' || !Array.isArray(d.themen)) throw falsch
  if (d.themen.length > THEMEN_MAX) throw new Error('Die Datei hat zu viele Themen.')
  if (d.themen.some((t) => typeof t?.name !== 'string' || !Array.isArray(t.aufgaben) || t.aufgaben.length > AUFGABEN_MAX)) throw falsch
  return d
}

function entwurfAus(a: AufgabeInDatei): AufgabenEntwurf | null {
  try {
    const e: AufgabenEntwurf = { ...leererEntwurf(a.art), ...a, bild: null, erklaerungBild: null }
    /* Das Bild kommt erst nach der Prüfung dazu; «Bildstelle» braucht dafür ein Platzhalterbild */
    const probe = a.bild ? { ...e, bild: { pfad: 'probe', alt: a.bild.alt } } : e
    return entwurfGueltig(probe) ? e : null
  } catch {
    return null
  }
}

/** Freier Kursname: «Biologie», sonst «Biologie 2», «Biologie 3» … */
export function freierName(name: string, vorhanden: string[], max = 40): string {
  const belegt = new Set(vorhanden.map((n) => n.toLocaleLowerCase('de-CH')))
  const start = name.trim().slice(0, max) || 'Kurs'
  if (!belegt.has(start.toLocaleLowerCase('de-CH'))) return start
  for (let i = 2; ; i++) {
    const neu = `${start.slice(0, max - String(i).length - 1)} ${i}`
    if (!belegt.has(neu.toLocaleLowerCase('de-CH'))) return neu
  }
}

export async function kursImportieren(datei: KursDatei): Promise<{ kurs: HubKurs; aufgaben: number; ausgelassen: number }> {
  const kurs = await hubKursErstellen(freierName(datei.name, (await hubKurseLaden()).map((k) => k.name)), datei.farbe)
  let aufgaben = 0
  let ausgelassen = 0
  const namen: string[] = []
  for (const [i, t] of datei.themen.entries()) {
    const name = freierName(t.name, namen)
    namen.push(name)
    await hubThemaErstellen(kurs.id, name, i)
    const thema = (await hubThemenLaden(kurs.id)).find((x) => x.name === name.replace(/\s+/g, ' '))
    if (!thema) throw new Error('Ein Thema konnte nicht angelegt werden.')
    for (const a of t.aufgaben) {
      const e = entwurfAus(a)
      if (!e) {
        ausgelassen += 1
        continue
      }
      try {
        e.bild = await bildAuspacken(a.bild)
        e.erklaerungBild = await bildAuspacken(a.erklaerungBild)
        await hubAufgabeSpeichern(thema.id, e)
        aufgaben += 1
      } catch {
        ausgelassen += 1
      }
    }
  }
  return { kurs, aufgaben, ausgelassen }
}
