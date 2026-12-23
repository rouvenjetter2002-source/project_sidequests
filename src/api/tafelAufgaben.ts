import type { Aufgabe } from './types'
import { mischen } from './arten'

export interface TafelOption { text: string; svg?: string; alt?: string }
export interface TafelFrage {
  frage: string
  bild?: { svg?: string; name?: string; alt: string; breit?: boolean }
  antworten: TafelOption[]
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
  return { art: 'aufgabe', id, x: o.x, y: o.y, breite: o.breite, frage: o.frage, bild, antworten }
}
