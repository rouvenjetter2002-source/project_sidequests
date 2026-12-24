import type { Aufgabe, CheckInFrage, Erklaerung } from './types'
import type { ChatAnsicht } from './chat'
import { mischen } from './arten'
import { BLATT_NAME_MAX, blattNameBereinigen, neueId, tafelBlaetterLaden, tafelBlattAnlegen, tafelBlattLoeschen, tafelBlattSpeichern } from './whiteboard'

export interface TafelOption { text: string; svg?: string; alt?: string }
export interface TafelFrage {
  frage: string
  bild?: { svg?: string; name?: string; alt: string; breit?: boolean }
  antworten: TafelOption[]
  /** Aufgaben zum Ziehen, Legen, Ausfüllen usw.: die ganze Aufgabe, gezeichnet wie bei den Schülern (ohne Hinweise und Rückmeldungen) */
  echt?: Aufgabe
  /** Aus dem Chat: die Aufgabe, wie das Kind sie beim Fragen sah (Aufgabenseite mit seinem Stand, oder das Bild des Lernschritts) */
  chat?: { ansicht: ChatAnsicht } | { datei: string }
}
export interface TafelAufgabe extends TafelFrage {
  art: 'aufgabe'
  id: string
  x: number
  y: number
  breite: number
}

// Interaktive Bausteine ohne eigenständige Darstellung würden unvollständige Fragen ergeben.
export function fuerTafel(a: Aufgabe) {
  return !!a.frage.trim() && !a.eigeneArt && !a.spiel && !a.faerben && !a.strahl && !a.zahl?.schachtel && !a.zahl?.vergleich &&
    !a.teile && !a.legen && (!a.folge || !!a.folge.nurHilfe) && !a.tabelle && !a.tabelleFehler && !a.schachtelBild &&
    !a.bild?.url && (!a.bild || !!(a.bild.svg || a.bild.name))
}

// Nur die Aufgabenstellung speichern. Bei Eingaben enthält die einzige Antwort die Lösung.
export function tafelFrage(a: Aufgabe): TafelFrage {
  const antworten = a.antworten.length > 1 && !a.eingabe && !a.eingabe2 && !a.zahl && !a.freieZahl && !a.ordnen
    ? a.antworten.map(({ text, svg, alt }) => ({ text, svg, alt })) : []
  const r = a.zahl?.rechnung
  const reihe = a.zahl?.reihe
  const eingabe = a.eingabe
  let frage = a.frage
  if (r) frage += '\n' + r.vor + '□' + r.nach
  if (reihe) frage += '\n' + reihe.zahlen.map((z, i) => i === reihe.luecke ? '□' : z).join('  ,  ')
  if (eingabe?.vorgabe === 'zaehler') frage += '\n{' + eingabe.zaehler + '|□}'
  if (eingabe?.vorgabe === 'nenner') frage += '\n{□|' + eingabe.nenner + '}'
  if (a.ordnen) frage += '\n' + a.ordnen.karten.map(k => '{' + k.z + '|' + k.n + '}').join('   ,   ')
  const bild = a.bild
  return {
    frage,
    bild: bild ? { svg: bild.svg, name: bild.name, alt: bild.alt, breit: bild.breit } : undefined,
    antworten: a.mischen ? mischen(antworten) : antworten,
  }
}

/** Die Aufgabe ohne alles, was die Lösung erklärt */
function ohneHilfe(a: Aufgabe): Aufgabe {
  const k = (a as unknown as { kontrolle?: CheckInFrage }).kontrolle
  const kontrolle = k && {
    ...k, weg: '',
    ...(k.zahl === undefined ? {} : { zahl: 0 }),
    ...(k.term ? { term: { ...k.term, a: 0, b: 0 } } : {}),
    ...(k.wahl ? { wahl: { ...k.wahl, richtig: -1 } } : {}),
  }
  return {
    ...a, mischen: false, hinweise: [], hinweisBild: undefined, hinweisStrahl: undefined, mitmachen: undefined,
    erklaerung: { schritte: [], merke: '' } as unknown as Erklaerung,
    antworten: (a.antworten ?? []).map(x => ({ ...x, feedback: '' })),
    ...(kontrolle ? { kontrolle } : {}),
  }
}

/** Eine gelöste Aufgabe fürs Whiteboard: mit genau den Zahlen und der Reihenfolge, die der Schüler hatte */
export function tafelFrageGesehen(a: Aufgabe): TafelFrage {
  const k = (a as unknown as { kontrolle?: CheckInFrage }).kontrolle
  if (k && !k.folge && !k.reihe) return { frage: k.text, antworten: (k.wahl?.antworten ?? []).map(text => ({ text })) }
  if (!k && fuerTafel(a)) return tafelFrage({ ...a, mischen: false })
  return { frage: a.frage.trim() || 'Aufgabe', antworten: [], echt: ohneHilfe(a) }
}

export function tafelAufgabeAus(o: Record<string, unknown>, id: string): TafelAufgabe | null {
  if (typeof o.frage !== 'string' || !o.frage.trim() || o.frage.length > 4000 ||
      typeof o.x !== 'number' || typeof o.y !== 'number' || typeof o.breite !== 'number' ||
      ![o.x, o.y, o.breite].every(Number.isFinite) || o.breite <= 0 || o.breite > 100000 ||
      !Array.isArray(o.antworten) || o.antworten.length > 6 || o.antworten.length === 1) return null
  const antworten: TafelOption[] = []
  for (const a of o.antworten) {
    if (!a || typeof a.text !== 'string' || (a.svg !== undefined && typeof a.svg !== 'string')) return null
    antworten.push({ text: a.text, svg: a.svg, alt: typeof a.alt === 'string' ? a.alt : undefined })
  }
  const b = o.bild as Record<string, unknown> | undefined
  let bild: TafelFrage['bild']
  if (b) {
    if (typeof b.alt !== 'string') return null
    if (typeof b.svg === 'string') bild = { svg: b.svg, alt: b.alt }
    else if (typeof b.name === 'string') bild = { name: b.name, alt: b.alt }
    else return null
    if (b.breit === true) bild.breit = true
  }
  const e = o.echt as Aufgabe | undefined
  const echt = e && typeof e === 'object' && typeof e.frage === 'string' && Array.isArray(e.antworten) ? { echt: e } : {}
  const c = o.chat as { ansicht?: ChatAnsicht; datei?: unknown } | undefined
  let chat: Pick<TafelFrage, 'chat'> = {}
  if (typeof c?.ansicht?.aufgabe?.frage === 'string' && c.ansicht.stand && typeof c.ansicht.stand === 'object') chat = { chat: { ansicht: c.ansicht } }
  else if (typeof c?.datei === 'string') chat = { chat: { datei: c.datei } }
  return { art: 'aufgabe', id, x: o.x, y: o.y, breite: o.breite, frage: o.frage, bild, antworten, ...echt, ...chat }
}

/** Neues Blatt mit einer gelösten Aufgabe. Gibt die Kennung des Blattes zurück. */
export async function aufgabeAufsWhiteboard(klasseId: string, titel: string, a: Aufgabe): Promise<string> {
  const vorhanden = (await tafelBlaetterLaden(klasseId)).map(b => b.name)
  const ganz = titel.replace(/\s+/g, ' ').trim().replace(/[.:]$/, '')
  const platz = BLATT_NAME_MAX - 5
  const kurz = blattNameBereinigen(ganz.length <= platz ? ganz : ganz.slice(0, platz - 2).replace(/\s\S*$/, '') + ' …')
  let name = kurz
  for (let n = 2; vorhanden.includes(name); n++) name = `${kurz} ${n}`
  const frage = tafelFrageGesehen(a)
  const blatt = await tafelBlattAnlegen(klasseId, name)
  try {
    await tafelBlattSpeichern(blatt.id, { teile: [{ ...frage, art: 'aufgabe', id: neueId(), x: 80, y: 100, breite: frage.echt ? 1000 : 648 }] })
  } catch (e) {
    await tafelBlattLoeschen(blatt.id).catch(() => {})
    throw e
  }
  return blatt.id
}
