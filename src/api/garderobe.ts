/*
  Die Sammlung (Garderobe): alles, was ein Kind ausrüsten kann.
  Neuer Gegenstand = ein neuer Eintrag in KATALOG, sonst nichts. Die Seiten lesen nur, was ausgerüstet ist.
  Später kommt dazu, was gekauft oder in einer Loot-Box gefunden wurde. Bis dahin sind zum Ausprobieren alle Gegenstände frei.
*/
import type { NamenStil, RundenEffekt } from './types'

/** Die Bereiche der Sammlung, in der Reihenfolge der Reiter */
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

/** Zum Ausprobieren: alles ist freigeschaltet. Später auf false stellen, dann zählt nur, was gekauft oder gefunden wurde. */
export const ALLES_FREI = true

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

const mk = (kategorie: Kategorie, kurz: string, name: string, seltenheit: Seltenheit, text: string, quelle: Quelle = 'shop'): Gegenstand => ({ id: `${kategorie}-${kurz}`, kategorie, name, seltenheit, quelle, text })
const H = (kurz: string, name: string, seltenheit: Seltenheit, text: string, quelle: Quelle = 'shop') => mk('hintergrund', kurz, name, seltenheit, text, quelle)
const R = (kurz: string, name: string, seltenheit: Seltenheit, text: string, quelle: Quelle = 'shop') => mk('rahmen', kurz, name, seltenheit, text, quelle)
const N = (kurz: string, name: string, seltenheit: Seltenheit, text: string, quelle: Quelle = 'shop') => mk('namen', kurz, name, seltenheit, text, quelle)
const E = (kurz: string, name: string, seltenheit: Seltenheit, text: string, quelle: Quelle = 'shop') => mk('effekt', kurz, name, seltenheit, text, quelle)

export const KATALOG: Gegenstand[] = [
  basis('figur-platzhalter', 'figur', 'Platzhalter', 'Ein graues Bild, wie bei einem neuen Konto.'),
  { id: 'figur-katze', kategorie: 'figur', name: 'Katze', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Läuft auf dem Weg durch die Aufgaben.' },
  { id: 'figur-roboter', kategorie: 'figur', name: 'Roboter', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Geht auf dem Weg durch die Aufgaben.' },
  basis('fortschritt-leiste', 'fortschritt', 'Leiste', 'Zehn Felder: grün für richtig, rot für Fehler.'),
  { id: 'fortschritt-weg', kategorie: 'fortschritt', name: 'Weg', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Ein Weg mit Stationen, auf dem die Figur läuft.' },
  basis('hintergrund-schlicht', 'hintergrund', 'Schlicht', 'Ruhiges Grau.'),
  H('schiefer', 'Schiefer', 'gewoehnlich', 'Dunkler Stein, ganz ruhig.'),
  H('nebel', 'Nebel', 'gewoehnlich', 'Violetter Nebel zieht langsam vorbei.'),
  H('wellen', 'Wellen', 'gewoehnlich', 'Weiche Wellen in Blau und Violett.'),
  H('punkte', 'Grüne Punkte', 'gewoehnlich', 'Ein ruhiges Raster aus leuchtenden Punkten.'),
  H('wald', 'Nachtwald', 'gewoehnlich', 'Tannen im Nebel.'),
  H('lichtbalken', 'Lichtbalken', 'gewoehnlich', 'Schräge Lichtstrahlen auf dunklem Grund.'),
  H('facetten', 'Kristallfacetten', 'selten', 'Blaue Flächen wie geschliffenes Glas.'),
  H('waben', 'Waben', 'selten', 'Grüne Waben, die leuchten.'),
  H('lava', 'Lavaberge', 'selten', 'Rote Berge unter glühendem Himmel.'),
  H('adern', 'Glutadern', 'selten', 'Glühende Adern im dunklen Fels.'),
  H('tiefsee', 'Tiefsee', 'selten', 'Licht wandert durch das Wasser.'),
  H('aurora', 'Polarlicht', 'episch', 'Grüne und violette Lichtschleier.'),
  H('prisma', 'Prisma', 'episch', 'Licht bricht sich in Regenbogenfarben.'),
  H('blitznetz', 'Blitznetz', 'episch', 'Violette und goldene Blitze.'),
  H('galaxie', 'Galaxie', 'episch', 'Eine Spiralgalaxie in Violett.'),
  H('himmelstor', 'Himmelstor', 'episch', 'Goldenes Licht über den Wolken.'),
  H('glutbruch', 'Glutbruch', 'episch', 'Glühende Lava fliesst durch den Fels.'),
  H('nova', 'Nova', 'legendaer', 'Goldene Ringe um eine leuchtende Sonne.', 'lootbox'),
  basis('rahmen-schlicht', 'rahmen', 'Schlicht', 'Ein einfacher Rahmen.'),
  R('silber', 'Silber', 'gewoehnlich', 'Glänzendes Metall.'),
  R('holz', 'Holz', 'gewoehnlich', 'Dunkles Holz mit kleinen Beschlägen.'),
  R('heft', 'Heft', 'gewoehnlich', 'Wie der Rand von einem Schulheft.'),
  R('himmel', 'Himmelblau', 'gewoehnlich', 'Weicher Rahmen in Hellblau.'),
  R('pixel', 'Pixel', 'gewoehnlich', 'Blauer Rahmen im Stil alter Spiele.'),
  R('sonne', 'Sonne', 'selten', 'Warmes Orange.'),
  R('wald', 'Waldranke', 'selten', 'Ranken und Blüten.'),
  R('ozean', 'Ozean', 'selten', 'Wellen in Türkis.'),
  R('nacht', 'Nacht', 'selten', 'Dunkelviolett mit kleinen Sternen.'),
  R('gold', 'Gold', 'episch', 'Echtes Gold mit einem roten Edelstein.'),
  R('kristall', 'Kristall', 'episch', 'Blaues Glas mit hellen Kanten.'),
  R('prisma', 'Regenbogen', 'episch', 'Farben wie in einem Prisma.'),
  R('obsidian', 'Obsidian', 'episch', 'Schwarzes Vulkanglas mit Gold.'),
  R('feuer', 'Flammen', 'legendaer', 'Glühende Lava und Flammen.', 'lootbox'),
  R('drachenschuppen', 'Drachenschuppen', 'legendaer', 'Grüne Schuppen mit goldenen Ecken.', 'lootbox'),
  R('challenger', 'Challenger', 'legendaer', 'Eisblauer Kristall mit Flügeln. Der seltenste Rahmen.', 'lootbox'),
  basis('namen-schlicht', 'namen', 'Schlicht', 'Dein Name in der normalen Schrift.'),
  N('fett', 'Fett', 'gewoehnlich', 'Dicke, kräftige Buchstaben.'),
  N('kursiv', 'Schräg', 'gewoehnlich', 'Schräge Buchstaben.'),
  N('minze', 'Minze', 'selten', 'Weiss mit frischem Minzgrün.'),
  N('verlauf', 'Sonnenuntergang', 'selten', 'Farbverlauf von Rosa zu Orange.'),
  N('neon', 'Neon', 'selten', 'Leuchtet hellblau wie eine Leuchtschrift.'),
  N('gold', 'Gold', 'episch', 'Goldene Buchstaben mit warmem Schein.'),
  N('glitzer', 'Glitzer', 'episch', 'Ein Lichtstreifen wandert über den Namen.'),
  N('feuer', 'Feuer', 'legendaer', 'Flackernde Flammenfarben.', 'lootbox'),
  basis('effekt-keiner', 'effekt', 'Kein Effekt', 'Am Ende einer Runde passiert nichts Besonderes.'),
  E('konfetti', 'Konfetti', 'gewoehnlich', 'Buntes Konfetti am Ende einer Runde mit Stern.'),
  E('sterne', 'Sterne', 'gewoehnlich', 'Goldene Sterne fallen vom Himmel.'),
  E('blasen', 'Blasen', 'selten', 'Seifenblasen steigen auf.'),
  E('feuerwerk', 'Feuerwerk', 'selten', 'Bunte Explosionen am Himmel.'),
  E('muenzen', 'Münzenregen', 'episch', 'Es regnet goldene Münzen.'),
  basis('sound-aus', 'sound', 'Aus', 'Keine Töne.'),
  basis('rang-standard', 'rang', 'Standard', 'Das normale Rang-Schild.'),
]

/** Was jedes Kind am Anfang hat: von jedem Bereich der Basis-Gegenstand */
export const BASIS_AUSRUESTUNG: Ausruestung = {
  figur: 'figur-platzhalter',
  fortschritt: 'fortschritt-leiste',
  hintergrund: 'hintergrund-schlicht',
  rahmen: 'rahmen-schlicht',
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
    effekt: (a.effekt === 'effekt-keiner' ? 'keiner' : a.effekt.replace('effekt-', '')) as RundenEffekt,
    /* «rahmen-gold» → «gold»; der schlichte Rahmen ist das Standard-Bild */
    rahmen: a.rahmen.replace('rahmen-', ''),
    namenStil: a.namen.replace('namen-', '') as NamenStil,
  }
}
