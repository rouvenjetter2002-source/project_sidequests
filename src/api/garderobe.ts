/*
  Die Sammlung (Garderobe): alles, was ein Kind ausrüsten kann.
  Neuer Gegenstand = ein neuer Eintrag in KATALOG und sein Preis in der Datenbank (neue Datei in supabase/migrations). Die Seiten lesen nur, was ausgerüstet ist.
  Später kommt dazu, was gekauft oder in einer Loot-Box gefunden wurde. Bis dahin sind zum Ausprobieren alle Gegenstände frei.
*/
import { shallowRef } from 'vue'
import type { NamenStil, SternEffekt } from './types'

/** Die Bereiche der Sammlung, in der Reihenfolge der Reiter */
export type Kategorie = 'figur' | 'fortschritt' | 'hintergrund' | 'rahmen' | 'namen' | 'effekt' | 'emote' | 'sound' | 'rang' | 'abzeichen'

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
  /** Lässt sich für jüngere Klassen gesamthaft ausblenden (in der Datenbank: shop_preise.gruselig) */
  gruselig?: true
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
  { id: 'emote', name: 'Emotes', ausruestbar: false, leerText: 'Weitere Emotes kommen später.' },
  { id: 'sound', name: 'Sounds', ausruestbar: true, leerText: 'Weitere Sounds kommen später.' },
  { id: 'rang', name: 'Ränge', ausruestbar: true, leerText: 'Weitere Rang-Schilder kommen später.' },
  { id: 'abzeichen', name: 'Abzeichen', ausruestbar: false, leerText: 'Hier siehst du deine Abzeichen.' },
]

const basis = (id: string, kategorie: Kategorie, name: string, text: string): Gegenstand => ({ id, kategorie, name, seltenheit: 'gewoehnlich', quelle: 'basis', text })

export const KATALOG: Gegenstand[] = [
  basis('figur-platzhalter', 'figur', 'Platzhalter', 'Ein graues Bild, wie bei einem neuen Konto.'),
  { id: 'figur-katze', kategorie: 'figur', name: 'Katze', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Läuft auf dem Weg durch die Aufgaben.' },
  { id: 'figur-roboter', kategorie: 'figur', name: 'Roboter', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Geht auf dem Weg durch die Aufgaben.' },
  { id: 'figur-pinguin', kategorie: 'figur', name: 'Pinguin', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Watschelt fröhlich durch die Aufgaben.' },
  { id: 'figur-zombie', kategorie: 'figur', name: 'Zombie', seltenheit: 'selten', quelle: 'shop', text: 'Schlurft mit ausgestreckten Armen durch die Nacht.', gruselig: true },
  { id: 'figur-steingolem', kategorie: 'figur', name: 'Steingolem', seltenheit: 'episch', quelle: 'shop', text: 'Schwer und stark: Er stapft Schritt für Schritt durch die Aufgaben.' },
  { id: 'figur-adler', kategorie: 'figur', name: 'Adler', seltenheit: 'legendaer', quelle: 'shop', text: 'Gleitet hoch über den Wolken und den Bergen.' },
  { id: 'figur-drache', kategorie: 'figur', name: 'Drache', seltenheit: 'legendaer', quelle: 'shop', text: 'Hebt mit leuchtenden Flügeln ab und landet sanft am Ziel.' },
  { id: 'figur-polarwolf', kategorie: 'figur', name: 'Polarwolf', seltenheit: 'episch', quelle: 'shop', text: 'Läuft durch Schnee und Eis und lässt sich von nichts aufhalten.' },
  { id: 'figur-hai', kategorie: 'figur', name: 'Hai', seltenheit: 'episch', quelle: 'shop', text: 'Gleitet durch die Tiefe und beherrscht das Meer.' },
  { id: 'figur-panther', kategorie: 'figur', name: 'Panther', seltenheit: 'episch', quelle: 'shop', text: 'Schleicht lautlos durch den Dschungel.' },
  basis('fortschritt-leiste', 'fortschritt', 'Leiste', 'Zehn Felder: grün für richtig, rot für Fehler.'),
  { id: 'fortschritt-weg', kategorie: 'fortschritt', name: 'Weg', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Ein Weg mit Stationen, auf dem die Figur läuft.' },
  basis('hintergrund-schlicht', 'hintergrund', 'Schlicht', 'Ruhiges Grau.'),
  { id: 'hintergrund-himmelstor', kategorie: 'hintergrund', name: 'Himmelstor', seltenheit: 'episch', quelle: 'shop', text: 'Goldenes Licht über einer Burg in den Wolken.' },
  { id: 'hintergrund-tiefsee', kategorie: 'hintergrund', name: 'Tiefsee', seltenheit: 'episch', quelle: 'shop', text: 'Licht fällt durch das Wasser auf einen Felsbogen.' },
  { id: 'hintergrund-uhrwerk', kategorie: 'hintergrund', name: 'Uhrwerk', seltenheit: 'legendaer', quelle: 'shop', text: 'Riesige Zahnräder um eine leuchtende Kugel.' },
  { id: 'hintergrund-sturm', kategorie: 'hintergrund', name: 'Sturm', seltenheit: 'legendaer', quelle: 'shop', text: 'Violette Blitze über der Wüste.' },
  { id: 'hintergrund-stadt', kategorie: 'hintergrund', name: 'Stadt', seltenheit: 'selten', quelle: 'shop', text: 'Eine Hochbahn fährt nachts durch den Regen.' },
  { id: 'hintergrund-eishoehle', kategorie: 'hintergrund', name: 'Eishöhle', seltenheit: 'selten', quelle: 'shop', text: 'Grünes Licht in einer Höhle aus Eis.' },
  { id: 'hintergrund-duenen', kategorie: 'hintergrund', name: 'Dünen', seltenheit: 'episch', quelle: 'shop', text: 'Goldenes Licht über einer Wüste aus Sand.' },
  { id: 'hintergrund-wald', kategorie: 'hintergrund', name: 'Wald', seltenheit: 'selten', quelle: 'shop', text: 'Sonnenstrahlen fallen durch einen alten Wald.' },
  { id: 'hintergrund-strand', kategorie: 'hintergrund', name: 'Strand', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Türkisfarbenes Wasser und Palmen am Strand.' },
  { id: 'hintergrund-wiese', kategorie: 'hintergrund', name: 'Blumenwiese', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Eine bunte Wiese mit Blumen und einem See.' },
  { id: 'hintergrund-weltraum', kategorie: 'hintergrund', name: 'Weltraum', seltenheit: 'episch', quelle: 'shop', text: 'Die Erde und der Mond bei Nacht.' },
  { id: 'hintergrund-galaxie', kategorie: 'hintergrund', name: 'Galaxie', seltenheit: 'legendaer', quelle: 'shop', text: 'Eine leuchtende Spirale aus Sternen und Farben.' },
  { id: 'hintergrund-alpen', kategorie: 'hintergrund', name: 'Berge', seltenheit: 'selten', quelle: 'shop', text: 'Die Sonne geht über einem stillen Bergsee auf.' },
  { id: 'hintergrund-sonnenuntergang', kategorie: 'hintergrund', name: 'Sonnenuntergang', seltenheit: 'selten', quelle: 'shop', text: 'Die Sonne versinkt im ruhigen Meer.' },
  { id: 'hintergrund-weizenfeld', kategorie: 'hintergrund', name: 'Weizenfeld', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Goldener Weizen und roter Mohn im Sommer.' },
  { id: 'hintergrund-herbstsee', kategorie: 'hintergrund', name: 'Herbstsee', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Bunte Bäume leuchten an einem stillen See.' },
  { id: 'hintergrund-wintertal', kategorie: 'hintergrund', name: 'Wintertal', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Die Sonne scheint auf ein verschneites Tal.' },
  { id: 'hintergrund-lavendelfeld', kategorie: 'hintergrund', name: 'Lavendelfeld', seltenheit: 'selten', quelle: 'shop', text: 'Die Sonne geht über violetten Feldern unter.' },
  basis('rahmen-keiner', 'rahmen', 'Kein Rahmen', 'Die Karte hat keinen Rahmen.'),
  { id: 'rahmen-glas', kategorie: 'rahmen', name: 'Glasrand', seltenheit: 'selten', quelle: 'shop', text: 'Die ganze Karte wirkt wie unter Glas.' },
  { id: 'rahmen-glow', kategorie: 'rahmen', name: 'Farbglühen', seltenheit: 'selten', quelle: 'shop', text: 'Ein starkes Leuchten, das langsam die Farbe wechselt.' },
  { id: 'rahmen-gold', kategorie: 'rahmen', name: 'Goldkante', seltenheit: 'selten', quelle: 'shop', text: 'Eine weiche Goldlinie mit warmem Schimmer.' },
  { id: 'rahmen-prisma', kategorie: 'rahmen', name: 'Prismakante', seltenheit: 'legendaer', quelle: 'shop', text: 'Die Farben fliessen sanft um die Karte.' },
  { id: 'rahmen-smaragd', kategorie: 'rahmen', name: 'Smaragd', seltenheit: 'episch', quelle: 'shop', text: 'Ein tiefgrüner Edelstein mit leuchtenden Facetten.' },
  { id: 'rahmen-diamant', kategorie: 'rahmen', name: 'Diamant', seltenheit: 'legendaer', quelle: 'shop', text: 'Eisweisser Glanz, Regenbogen-Reflexe und funkelnde Sterne.' },
  { id: 'rahmen-bild', kategorie: 'rahmen', name: 'Passend zum Bild', seltenheit: 'episch', quelle: 'shop', text: 'Leuchtet in den Farben deiner Figur.' },
  basis('namen-schlicht', 'namen', 'Schlicht', 'Dein Name in der normalen Schrift.'),
  { id: 'namen-neon', kategorie: 'namen', name: 'Neon', seltenheit: 'gewoehnlich', quelle: 'shop', text: '' },
  { id: 'namen-eis', kategorie: 'namen', name: 'Eis', seltenheit: 'selten', quelle: 'shop', text: '' },
  { id: 'namen-gold', kategorie: 'namen', name: 'Gold', seltenheit: 'selten', quelle: 'shop', text: '' },
  { id: 'namen-lava', kategorie: 'namen', name: 'Lava', seltenheit: 'episch', quelle: 'shop', text: '' },
  { id: 'namen-galaxie', kategorie: 'namen', name: 'Galaxie', seltenheit: 'legendaer', quelle: 'shop', text: '' },
  basis('effekt-keiner', 'effekt', 'Kein Effekt', 'Am Ende einer Runde passiert nichts Besonderes.'),
  { id: 'effekt-konfetti', kategorie: 'effekt', name: 'Konfetti', seltenheit: 'gewoehnlich', quelle: 'shop', text: 'Konfetti am Ende einer Runde mit Stern.' },
  { id: 'effekt-feuerwerk', kategorie: 'effekt', name: 'Feuerwerk', seltenheit: 'selten', quelle: 'shop', text: '' },
  { id: 'effekt-muenzregen', kategorie: 'effekt', name: 'Münzregen', seltenheit: 'selten', quelle: 'shop', text: '' },
  { id: 'effekt-blitzschlag', kategorie: 'effekt', name: 'Blitzschlag', seltenheit: 'episch', quelle: 'shop', text: '' },
  { id: 'effekt-schwarzes-loch', kategorie: 'effekt', name: 'Schwarzes Loch', seltenheit: 'legendaer', quelle: 'shop', text: '' },
  /* Emotes schickt man im Live-Quiz auf die Tafel. Man rüstet sie nicht aus: Alle, die man hat, kann man brauchen. */
  basis('emote-daumen', 'emote', 'Daumen hoch', ''),
  basis('emote-weinen', 'emote', 'Weinen', ''),
  { id: 'emote-lachen', kategorie: 'emote', name: 'Tränen lachen', seltenheit: 'gewoehnlich', quelle: 'shop', text: '' },
  { id: 'emote-herz', kategorie: 'emote', name: 'Herz-Hände', seltenheit: 'gewoehnlich', quelle: 'shop', text: '' },
  { id: 'emote-feuer', kategorie: 'emote', name: 'Feuer', seltenheit: 'gewoehnlich', quelle: 'shop', text: '' },
  { id: 'emote-gruss', kategorie: 'emote', name: 'Salutieren', seltenheit: 'selten', quelle: 'shop', text: '' },
  { id: 'emote-rose', kategorie: 'emote', name: 'Verwelkte Rose', seltenheit: 'selten', quelle: 'shop', text: '' },
  { id: 'emote-tod', kategorie: 'emote', name: 'Totenkopf', seltenheit: 'selten', quelle: 'shop', text: '', gruselig: true },
  basis('sound-aus', 'sound', 'Aus', 'Keine Töne.'),
  /* Sound-Pakete haben im Shop bewusst keinen Text, man hört sie an */
  { id: 'sound-arcade', kategorie: 'sound', name: 'Arcade', seltenheit: 'gewoehnlich', quelle: 'shop', text: '' },
  { id: 'sound-kristall', kategorie: 'sound', name: 'Kristall', seltenheit: 'selten', quelle: 'shop', text: '' },
  { id: 'sound-arena', kategorie: 'sound', name: 'Arena', seltenheit: 'episch', quelle: 'shop', text: '' },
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
  emote: '',
  sound: 'sound-aus',
  rang: 'rang-standard',
  abzeichen: '',
}

export const gegenstandVon = (id: string): Gegenstand | undefined => KATALOG.find((g) => g.id === id)

const STERN_EFFEKTE: SternEffekt[] = ['konfetti', 'feuerwerk', 'muenzregen', 'blitzschlag', 'schwarzes-loch']
/** «effekt-feuerwerk» → «feuerwerk»; Unbekanntes ist kein Effekt */
export const sternEffektVon = (id: string): SternEffekt => STERN_EFFEKTE.find((e) => id === `effekt-${e}`) ?? 'keiner'

/** Figur eines Mitschülers aus seiner rohen Ausrüstung (null = keine) */
export function duellFigur(roh: Record<string, string | null | undefined> | undefined): string | null {
  return darstellung({ ...BASIS_AUSRUESTUNG, figur: roh?.figur || BASIS_AUSRUESTUNG.figur }).figur
}

const NAMEN_STILE: NamenStil[] = ['neon', 'eis', 'gold', 'lava', 'galaxie']
/** «namen-gold» → «gold»; Unbekanntes ist die normale Schrift */
export const namenStilVon = (id: string): NamenStil => NAMEN_STILE.find((n) => id === `namen-${n}`) ?? 'schlicht'

/** Was die Seiten aus einer Ausrüstung brauchen: Figur und Hintergrund (null = Basis), Fortschritts-Anzeige, Effekt */
export function darstellung(a: Ausruestung) {
  return {
    /* «figur-katze» → «katze», «figur-roboter» → «roboter»; der Platzhalter ist keine Figur */
    figur: a.figur === 'figur-platzhalter' || !a.figur.startsWith('figur-') ? null : a.figur.slice('figur-'.length),
    hintergrund: a.hintergrund === 'hintergrund-schlicht' ? null : a.hintergrund.replace('hintergrund-', ''),
    fortschritt: a.fortschritt === 'fortschritt-weg' ? ('weg' as const) : ('leiste' as const),
    rahmen: a.rahmen.replace('rahmen-', ''),
    namenStil: namenStilVon(a.namen),
    effekt: sternEffektVon(a.effekt),
    sound: a.sound === 'sound-aus' ? null : a.sound.replace('sound-', ''),
  }
}

/* Die Preise stehen nur in der Datenbank (Tabelle shop_preise) und werden beim Öffnen des Shops geladen (shopPreise.ts).
   Reaktiv, damit die Seiten die Preise zeigen, sobald sie da sind. */
const preise = shallowRef(new Map<string, number>())

/** Preise aus der Datenbank übernehmen */
export function preiseSetzen(liste: { gegenstand: string; preis: number }[]) {
  preise.value = new Map(liste.map((z) => [z.gegenstand, z.preis]))
}

/** Preis im Shop in Coins. Basis-Gegenstände sind gratis. null: Preis (noch) unbekannt, dann kann man ihn nicht kaufen. */
export function preisVon(g: Gegenstand): number | null {
  if (g.quelle === 'basis') return 0
  return preise.value.get(g.id) ?? null
}

/** Rang-Schild eines Fachs als Gegenstand: «rang-mathe-3» = Gold in Mathe */
export const rangGegenstandId = (fachId: string, nummer: number) => `rang-${fachId}-${nummer}`
export function rangAusId(id: string): { fachId: string; nummer: number } | null {
  const m = /^rang-(.+)-([1-7])$/.exec(id)
  return m ? { fachId: m[1], nummer: Number(m[2]) } : null
}

/** «Hintergrund: Wiese» statt der technischen Kennung «hintergrund-wiese» (unbekannt: null) */
export function gegenstandText(id: string | null | undefined): string | null {
  const g = KATALOG.find((x) => x.id === id)
  if (!g) return null
  const art: Record<Kategorie, string> = { figur: 'Figur', fortschritt: 'Fortschritt', hintergrund: 'Hintergrund', rahmen: 'Rahmen', namen: 'Namen', effekt: 'Effekt', emote: 'Emote', sound: 'Sound', rang: 'Rang', abzeichen: 'Abzeichen' }
  return `${art[g.kategorie]}: ${g.name}`
}
