/*
  Die Sammlung (Garderobe): alles, was ein Kind ausrüsten kann.
  Neuer Gegenstand = ein neuer Eintrag in KATALOG, sonst nichts. Die Seiten lesen nur, was ausgerüstet ist.
  Später kommt dazu, was gekauft oder in einer Loot-Box gefunden wurde. Bis dahin sind zum Ausprobieren alle Gegenstände frei.
*/

/** Die Bereiche der Sammlung, in der Reihenfolge der Reiter */
import type { NamenStil } from './types'

export type Kategorie = 'figur' | 'fortschritt' | 'hintergrund' | 'rahmen' | 'namen' | 'effekt' | 'sound' | 'rang' | 'abzeichen'

export type Seltenheit = 'gewoehnlich' | 'selten' | 'episch' | 'legendaer'

/** Woher man einen Gegenstand bekommt: basis = gehört allen, shop = kaufen, lootbox = in einer Loot-Box finden */
export type Quelle = 'basis' | 'shop' | 'lootbox'

export interface KategorieInfo {
  id: Kategorie
  /** Name auf dem Reiter */
  name: string
  /** Kann man hier etwas ausrüsten? (Abzeichen werden nur angesehen) */
  ausruestbar: boolean
  /** Satz, wenn es nur die Basis gibt */
  leerText: string
}

export interface Gegenstand {
  id: string
  kategorie: Kategorie
  name: string
  seltenheit: Seltenheit
  quelle: Quelle
  /** Kurze Beschreibung für die Karte */
  text: string
}

/** Was ein Kind in jedem Bereich gerade ausgerüstet hat (die Nummer des Gegenstands) */
export type Ausruestung = Record<Kategorie, string>

export interface GarderobeStand {
  ausruestung: Ausruestung
  /** Nummern aller Gegenstände, die das Kind besitzt */
  besitz: string[]
}

/** Zum Ausprobieren konnte man alles frei haben. Jetzt zählt nur, was gekauft wurde (oder zur Basis gehört). */
export const ALLES_FREI = false

export const KATEGORIEN: KategorieInfo[] = [
  { id: 'figur', name: 'Figuren', ausruestbar: true, leerText: 'Weitere Figuren kommen später.' },
  { id: 'fortschritt', name: 'Fortschritt', ausruestbar: true, leerText: 'Weitere Anzeigen kommen später.' },
  { id: 'hintergrund', name: 'Hintergründe', ausruestbar: true, leerText: 'Weitere Hintergründe kommen später.' },
  { id: 'rahmen', name: 'Rahmen', ausruestbar: true, leerText: 'Weitere Rahmen kommen später.' },
  { id: 'namen', name: 'Namen', ausruestbar: true, leerText: 'Weitere Namensstile kommen später.' },
  { id: 'effekt', name: 'Effekte', ausruestbar: true, leerText: 'Weitere Effekte kommen später.' },
  { id: 'sound', name: 'Sounds', ausruestbar: true, leerText: 'Sounds kommen später.' },
  { id: 'rang', name: 'Ränge', ausruestbar: true, leerText: 'Weitere Rang-Schilder kommen später.' },
  { id: 'abzeichen', name: 'Abzeichen', ausruestbar: false, leerText: 'Hier siehst du deine Abzeichen.' },
]

const basis = (id: string, kategorie: Kategorie, name: string, text: string): Gegenstand => ({ id, kategorie, name, seltenheit: 'gewoehnlich', quelle: 'basis', text })

export const KATALOG: Gegenstand[] = [
  basis('figur-platzhalter', 'figur', 'Platzhalter', 'Ein graues Bild, wie bei einem neuen Konto.'),
  { id: 'figur-katze', kategorie: 'figur', name: 'Katze', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Läuft auf dem Weg durch die Aufgaben.' },
  { id: 'figur-roboter', kategorie: 'figur', name: 'Roboter', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Geht auf dem Weg durch die Aufgaben.' },
  { id: 'figur-steingolem', kategorie: 'figur', name: 'Steingolem', seltenheit: 'episch', quelle: 'shop', text: 'Schwer und stark: Er stapft Schritt für Schritt durch die Aufgaben.' },
  { id: 'figur-adler', kategorie: 'figur', name: 'Adler', seltenheit: 'legendaer', quelle: 'shop', text: 'Gleitet hoch über den Wolken und den Bergen.' },
  basis('fortschritt-leiste', 'fortschritt', 'Leiste', 'Zehn Felder: grün für richtig, rot für Fehler.'),
  { id: 'fortschritt-weg', kategorie: 'fortschritt', name: 'Weg', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Ein Weg mit Stationen, auf dem die Figur läuft.' },
  basis('hintergrund-schlicht', 'hintergrund', 'Schlicht', 'Ruhiges Grau.'),
  { id: 'hintergrund-himmelstor', kategorie: 'hintergrund', name: 'Himmelstor', seltenheit: 'episch', quelle: 'shop', text: 'Goldenes Licht über einer Burg in den Wolken.' },
  { id: 'hintergrund-tiefsee', kategorie: 'hintergrund', name: 'Tiefsee', seltenheit: 'selten', quelle: 'shop', text: 'Licht fällt durch das Wasser auf einen Felsbogen.' },
  { id: 'hintergrund-uhrwerk', kategorie: 'hintergrund', name: 'Uhrwerk', seltenheit: 'episch', quelle: 'shop', text: 'Riesige Zahnräder um eine leuchtende Kugel.' },
  { id: 'hintergrund-sturm', kategorie: 'hintergrund', name: 'Sturm', seltenheit: 'legendaer', quelle: 'shop', text: 'Violette Blitze über der Wüste.' },
  { id: 'hintergrund-stadt', kategorie: 'hintergrund', name: 'Stadt', seltenheit: 'selten', quelle: 'shop', text: 'Eine Hochbahn fährt nachts durch den Regen.' },
  { id: 'hintergrund-eishoehle', kategorie: 'hintergrund', name: 'Eishöhle', seltenheit: 'selten', quelle: 'shop', text: 'Grünes Licht in einer Höhle aus Eis.' },
  { id: 'hintergrund-duenen', kategorie: 'hintergrund', name: 'Dünen', seltenheit: 'selten', quelle: 'shop', text: 'Goldenes Licht über einer Wüste aus Sand.' },
  { id: 'hintergrund-wald', kategorie: 'hintergrund', name: 'Wald', seltenheit: 'selten', quelle: 'shop', text: 'Sonnenstrahlen fallen durch einen alten Wald.' },
  { id: 'hintergrund-strand', kategorie: 'hintergrund', name: 'Strand', seltenheit: 'selten', quelle: 'shop', text: 'Türkisfarbenes Wasser und Palmen am Strand.' },
  { id: 'hintergrund-wiese', kategorie: 'hintergrund', name: 'Blumenwiese', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Eine bunte Wiese mit Blumen und einem See.' },
  basis('rahmen-keiner', 'rahmen', 'Kein Rahmen', 'Die Karte hat keinen Rahmen.'),
  { id: 'rahmen-glas', kategorie: 'rahmen', name: 'Glasrand', seltenheit: 'selten', quelle: 'shop', text: 'Die ganze Karte wirkt wie unter Glas.' },
  { id: 'rahmen-glow', kategorie: 'rahmen', name: 'Farbglühen', seltenheit: 'episch', quelle: 'shop', text: 'Ein starkes Leuchten, das langsam die Farbe wechselt.' },
  { id: 'rahmen-gold', kategorie: 'rahmen', name: 'Goldkante', seltenheit: 'episch', quelle: 'shop', text: 'Eine weiche Goldlinie mit warmem Schimmer.' },
  { id: 'rahmen-prisma', kategorie: 'rahmen', name: 'Prismakante', seltenheit: 'legendaer', quelle: 'shop', text: 'Die Farben fliessen sanft um die Karte.' },
  { id: 'rahmen-bild', kategorie: 'rahmen', name: 'Passend zum Bild', seltenheit: 'selten', quelle: 'shop', text: 'Leuchtet in den Farben deiner Figur.' },
  basis('namen-schlicht', 'namen', 'Schlicht', 'Dein Name in der normalen Schrift.'),
  { id: 'namen-minze', kategorie: 'namen', name: 'Minze', seltenheit: 'selten', quelle: 'shop', text: 'Glänzend und frisch wie ein Minzbonbon.' },
  { id: 'namen-eis', kategorie: 'namen', name: 'Eis', seltenheit: 'selten', quelle: 'shop', text: 'Kühles Blau mit einem frostigen Leuchten.' },
  { id: 'namen-gold', kategorie: 'namen', name: 'Gold', seltenheit: 'episch', quelle: 'shop', text: 'Echtes Metall mit warmem Schimmer.' },
  { id: 'namen-feuer', kategorie: 'namen', name: 'Feuer', seltenheit: 'episch', quelle: 'shop', text: 'Heller Kern, nach unten glutrot.' },
  { id: 'namen-regenbogen', kategorie: 'namen', name: 'Regenbogen', seltenheit: 'legendaer', quelle: 'shop', text: 'Alle Farben fliessen durch deinen Namen.' },
  basis('effekt-keiner', 'effekt', 'Kein Effekt', 'Am Ende einer Runde passiert nichts Besonderes.'),
  { id: 'effekt-konfetti', kategorie: 'effekt', name: 'Konfetti', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Konfetti am Ende einer Runde mit Stern.' },
  basis('sound-aus', 'sound', 'Aus', 'Keine Töne.'),
  basis('rang-standard', 'rang', 'Standard', 'Das normale Rang-Schild.'),
]

/** Was jedes Kind am Anfang hat: von jedem Bereich der Basis-Gegenstand */
export const BASIS_AUSRUESTUNG: Ausruestung = {
  figur: 'figur-platzhalter',
  fortschritt: 'fortschritt-leiste',
  hintergrund: 'hintergrund-schlicht',
  rahmen: 'rahmen-keiner',
  namen: 'namen-schlicht',
  effekt: 'effekt-keiner',
  sound: 'sound-aus',
  rang: 'rang-standard',
  abzeichen: '',
}

export const gegenstandVon = (id: string): Gegenstand | undefined => KATALOG.find((g) => g.id === id)

/** Was die Seiten aus einer Ausrüstung brauchen: Figur und Hintergrund (null = Basis), Fortschritts-Anzeige, Effekt */
export function darstellung(a: Ausruestung) {
  return {
    /* «figur-katze» → «katze», «figur-roboter» → «roboter»; der Platzhalter ist keine Figur */
    figur: a.figur === 'figur-platzhalter' || !a.figur.startsWith('figur-') ? null : a.figur.slice('figur-'.length),
    hintergrund: a.hintergrund === 'hintergrund-schlicht' ? null : a.hintergrund.replace('hintergrund-', ''),
    fortschritt: a.fortschritt === 'fortschritt-weg' ? ('weg' as const) : ('leiste' as const),
    rahmen: a.rahmen.replace('rahmen-', ''),
    namen: a.namen.replace('namen-', '') as NamenStil,
    effekt: a.effekt === 'effekt-konfetti' ? ('konfetti' as const) : ('keiner' as const),
  }
}

/** Preis im Shop in Coins: richtet sich nach Seltenheit; Figuren sind etwas teurer. Basis-Gegenstände gibt es gratis. */
export function preisVon(g: Gegenstand): number {
  if (g.quelle === 'basis') return 0
  const figur = g.kategorie === 'figur'
  const preise: Record<Seltenheit, number> = figur
    ? { gewoehnlich: 250, selten: 700, episch: 1500, legendaer: 3000 }
    : { gewoehnlich: 150, selten: 400, episch: 800, legendaer: 1600 }
  return preise[g.seltenheit]
}

/** Rang-Schild eines Fachs als Gegenstand: «rang-mathe-3» = Gold in Mathe */
export const rangGegenstandId = (fachId: string, nummer: number) => `rang-${fachId}-${nummer}`
export function rangAusId(id: string): { fachId: string; nummer: number } | null {
  const m = /^rang-(.+)-([1-7])$/.exec(id)
  return m ? { fachId: m[1], nummer: Number(m[2]) } : null
}
