/*
  Beispieldaten. Alle Namen und Passwörter sind ERFUNDEN.
  Nur über src/api/index.ts verwenden, nie direkt aus einer Seite.
*/
import { BONUS_TAGE, bonusAufgaben, bonusTage, heuteSchweiz, sterneMax, tagPlus } from './bonus'
import type { Api } from './index'
import { flammeAusDb, flammeBerechnen, wochenzielGeschafft, ZIEL_AUFGABEN, tagText, type FlammenStand } from './flamme'
import { gibtGold, truheZiehen, type Truhe, type TruhenArt } from './truhen'
import { BOOSTER_CHANCE, boosterGeben, boosterNutzen, boosterStarten, keinBooster, type BoosterFaktor, type BoosterStand } from './booster'
import { neueQuests, questAntwort, questRunde, questsAbrechnen, questsAusDb, questTag, type QuestZaehler } from './quests'
import { RAENGE } from './types'
import { ALLES_FREI, BASIS_AUSRUESTUNG, KATALOG, darstellung, gegenstandVon, preisVon, rangAusId, type Ausruestung, type GarderobeStand, type Kategorie } from './garderobe'
import { ohneGleiche } from './gleicheAufgabe'
import { KOPF_THEMA } from './kopfrechnen'
import { rangThemen } from './weiter'
import { aufgabenPool, vorlagenNamen } from './dummyAufgaben'
import { eigeneAufgabeZuAufgabe, type EigeneAufgabeZeile } from './eigeneAufgabe'
import { shopPreiseLaden } from './shopPreise'
import { gehoertZu, LERNZIELE, lernzielVon, zielVonAufgabe } from './lernziele'
import { LEKTIONEN, istAlterStand } from './lektionen'
import type { ThemaBereich } from './hubAusblenden'
import { zuletztErgaenzen } from './zuletzt'
import type { AufgabenTyp, HandyModus, Erklaerung, KursFarbe, LektionLauf, UebersichtThema, Abzeichen, Aufgabe, Runde, RundenErgebnis, Fach, Fortschritt, Klasse, KlassenEinstellung, Schwierigkeit, Sicherheit, KursUebersicht, Rang, Schueler, SchuelerFach, SchuelerStart, NamenStil, Rangliste, RanglistenAnsicht, RanglistenEintrag, RanglistenZeitraum, Stufe, Thema, ThemaStand, ZuletztEintrag } from './types'

const klassen: Klasse[] = [{ id: '1', name: '5b' }]

const schueler: Schueler[] = [
  { id: '1', name: 'Anna M.', benutzername: 'anna.m', passwort: 'krvck422', klasseId: '1', sterne: 12, coins: 45, zuletztAktiv: '2026-12-01T10:15:00', spielername: 'Pixel', serie: 3, figur: 'katze', hintergrund: null, rahmen: 'keiner', namenStil: 'schlicht' },
  { id: '2', name: 'Ben K.', benutzername: 'ben.k', passwort: 'tpwlm807', klasseId: '1', sterne: 35, coins: 95, zuletztAktiv: '2026-12-01T09:40:00', spielername: 'Blitz', serie: 2, figur: 'katze', hintergrund: null, rahmen: 'keiner', namenStil: 'schlicht' },
  { id: '3', name: 'Chiara R.', benutzername: 'chiara.r', passwort: 'hsdnq153', klasseId: '1', sterne: 58, coins: 210, zuletztAktiv: '2026-11-30T16:20:00', spielername: 'Nova', serie: 6, figur: 'katze', hintergrund: 'alpen', rahmen: 'keiner', namenStil: 'eis' },
  { id: '4', name: 'Dario S.', benutzername: 'dario.s', passwort: 'mbzfe369', klasseId: '1', sterne: 12, coins: 40, zuletztAktiv: '2026-11-24T08:05:00', spielername: 'Zimt', serie: 0, figur: 'katze', hintergrund: null, rahmen: 'keiner', namenStil: 'schlicht' },
  { id: '5', name: 'Elif T.', benutzername: 'elif.t', passwort: 'gqrxa741', klasseId: '1', sterne: 47, coins: 160, zuletztAktiv: '2026-12-02T07:55:00', spielername: 'Echo', serie: 5, figur: 'katze', hintergrund: 'strand', rahmen: 'keiner', namenStil: 'schlicht' },
  { id: '6', name: 'Finn W.', benutzername: 'finn.w', passwort: 'jvcto258', klasseId: '1', sterne: 29, coins: 80, zuletztAktiv: '2026-11-28T13:30:00', spielername: 'Kobold', serie: 1, figur: 'katze', hintergrund: null, rahmen: 'keiner', namenStil: 'schlicht' },
  { id: '7', name: 'Gianna L.', benutzername: 'gianna.l', passwort: 'wnyks614', klasseId: '1', sterne: 612, coins: 12480, zuletztAktiv: '2026-12-01T15:10:00', spielername: 'Rakete', serie: 87, figur: 'katze', hintergrund: 'galaxie', rahmen: 'keiner', namenStil: 'gold' },
  { id: '9', name: 'Ida P.', benutzername: 'ida.p', passwort: 'xkdoe582', klasseId: '1', sterne: 128, coins: 140, zuletztAktiv: '2026-12-02T08:20:00', spielername: 'Superdrache12', serie: 12, figur: 'katze', hintergrund: 'wald', rahmen: 'keiner', namenStil: 'eis' },
  { id: '8', name: 'Hugo B.', benutzername: 'hugo.b', passwort: 'pdlrm930', klasseId: '1', sterne: 0, coins: 0, zuletztAktiv: null, spielername: 'Glitch', serie: 0, figur: 'katze', hintergrund: null, rahmen: 'keiner', namenStil: 'schlicht' },
]

const faecher: Fach[] = [
  { id: 'mathe', name: 'Mathe', istEigenerKurs: false, farbe: 'mathe', von: null },
  { id: 'deutsch', name: 'Deutsch', istEigenerKurs: false, farbe: 'deutsch', von: null },
  { id: 'englisch', name: 'Englisch', istEigenerKurs: false, farbe: 'englisch', von: null },
  { id: 'franzoesisch', name: 'Französisch', istEigenerKurs: false, farbe: 'franzoesisch', von: null },
  { id: 'geografie', name: 'Geografie', istEigenerKurs: true, farbe: 'tuerkis', von: 'Frau Keller' },
  { id: 'musik', name: 'Musik', istEigenerKurs: true, farbe: 'rosa', von: 'Frau Keller' },
]

/** Standard-Themen für die Sek (nach Lehrplan 21). Pro Klasse einstellbar im Lehrer-Hub (später). */
const themen: Thema[] = [
  { id: 'm1', fachId: 'mathe', name: 'Grundoperationen' },
  { id: 'm21', fachId: 'mathe', name: 'Kopfrechnen' },
  { id: 'm13', fachId: 'mathe', name: 'Negative Zahlen' },
  { id: 'm14', fachId: 'mathe', name: 'Teilbarkeit und Primzahlen' },
  { id: 'm2', fachId: 'mathe', name: 'Brüche' },
  { id: 'm3', fachId: 'mathe', name: 'Dezimalzahlen' },
  { id: 'm15', fachId: 'mathe', name: 'Potenzen und Wurzeln' },
  { id: 'm6', fachId: 'mathe', name: 'Terme und Variablen' },
  { id: 'm12', fachId: 'mathe', name: 'Gleichungen' },
  { id: 'm9', fachId: 'mathe', name: 'Winkel und Konstruktionen' },
  { id: 'm16', fachId: 'mathe', name: 'Symmetrie und Abbildungen' },
  { id: 'm7', fachId: 'mathe', name: 'Flächen und Umfang' },
  { id: 'm8', fachId: 'mathe', name: 'Körper und Volumen' },
  { id: 'm17', fachId: 'mathe', name: 'Koordinaten' },
  { id: 'm18', fachId: 'mathe', name: 'Satz des Pythagoras' },
  { id: 'm11', fachId: 'mathe', name: 'Grössen und Einheiten' },
  { id: 'm5', fachId: 'mathe', name: 'Proportionalität' },
  { id: 'm4', fachId: 'mathe', name: 'Prozente und Zinsen' },
  { id: 'm19', fachId: 'mathe', name: 'Funktionen' },
  { id: 'm10', fachId: 'mathe', name: 'Daten und Statistik' },
  { id: 'm20', fachId: 'mathe', name: 'Wahrscheinlichkeit' },
  { id: 'd1', fachId: 'deutsch', name: 'Wortarten' },
  { id: 'd6', fachId: 'deutsch', name: 'Nomen und die 4 Fälle' },
  { id: 'd5', fachId: 'deutsch', name: 'Verben und Zeitformen' },
  { id: 'd10', fachId: 'deutsch', name: 'Wortschatz und Wortbildung' },
  { id: 'd4', fachId: 'deutsch', name: 'Satzglieder' },
  { id: 'd11', fachId: 'deutsch', name: 'Haupt- und Nebensätze' },
  { id: 'd7', fachId: 'deutsch', name: 'Kommasetzung' },
  { id: 'd15', fachId: 'deutsch', name: 'Sätze', nurLernen: true },
  { id: 'd12', fachId: 'deutsch', name: 'Satzzeichen und direkte Rede' },
  { id: 'd2', fachId: 'deutsch', name: 'Gross- und Kleinschreibung' },
  { id: 'd8', fachId: 'deutsch', name: 'Wortstammregel' },
  { id: 'd3', fachId: 'deutsch', name: 'Doppelte Buchstaben und langes i' },
  { id: 'd13', fachId: 'deutsch', name: 'das oder dass' },
  { id: 'd9', fachId: 'deutsch', name: 'Lesen und Verstehen' },
  { id: 'd14', fachId: 'deutsch', name: 'Aktiv, Passiv und Konjunktiv' },
  { id: 'e1', fachId: 'englisch', name: 'Vocabulary' },
  { id: 'e2', fachId: 'englisch', name: 'Simple Present' },
  { id: 'e3', fachId: 'englisch', name: 'Present Progressive' },
  { id: 'e4', fachId: 'englisch', name: 'Simple Past' },
  { id: 'e5', fachId: 'englisch', name: 'Present Perfect' },
  { id: 'e6', fachId: 'englisch', name: 'Future' },
  { id: 'e7', fachId: 'englisch', name: 'Comparison of adjectives' },
  { id: 'e8', fachId: 'englisch', name: 'Modal verbs' },
  { id: 'e9', fachId: 'englisch', name: 'Question forms' },
  { id: 'e10', fachId: 'englisch', name: 'Prepositions' },
  { id: 'e11', fachId: 'englisch', name: 'Reading comprehension' },
  { id: 'f1', fachId: 'franzoesisch', name: 'Vocabulaire' },
  { id: 'f2', fachId: 'franzoesisch', name: 'Articles et genre' },
  { id: 'f3', fachId: 'franzoesisch', name: 'Présent' },
  { id: 'f4', fachId: 'franzoesisch', name: 'Verbes irréguliers' },
  { id: 'f5', fachId: 'franzoesisch', name: 'Passé composé' },
  { id: 'f6', fachId: 'franzoesisch', name: 'Futur proche' },
  { id: 'f7', fachId: 'franzoesisch', name: 'La négation' },
  { id: 'f8', fachId: 'franzoesisch', name: 'Les questions' },
  { id: 'f9', fachId: 'franzoesisch', name: 'Adjectifs' },
  { id: 'f10', fachId: 'franzoesisch', name: 'Compréhension écrite' },
  { id: 'g1', fachId: 'geografie', name: 'Schweiz: Kantone' },
  { id: 'g2', fachId: 'geografie', name: 'Kontinente' },
  { id: 'g3', fachId: 'geografie', name: 'Karten lesen' },
  { id: 'u1', fachId: 'musik', name: 'Notenlehre' },
  { id: 'u2', fachId: 'musik', name: 'Rhythmus' },
  { id: 'u3', fachId: 'musik', name: 'Instrumente' },
]

/** Fester, aber unterschiedlicher Fortschritt pro Schüler und Thema (ohne Zufall). */
function erzeugeFortschritt(s: Schueler, t: Thema): Fortschritt {
  const gesamt = 20
  const basis = (Number(s.id) * 37 + t.id.charCodeAt(0) * 11 + Number(t.id.slice(1)) * 23) % 101
  const prozent = s.zuletztAktiv === null ? 0 : basis
  const stufe = Math.min(7, Math.max(1, Math.ceil(prozent / (100 / 7)))) as Stufe
  return { schuelerId: s.id, themaId: t.id, prozent, stufe, geloest: Math.round((prozent / 100) * gesamt), gesamt }
}

const MAX_STERNE = 7

/** Rang im Fach = kleinste Zahl Sterne über alle Themen mit Aufgaben (0 Sterne = noch kein Rang). */
function rangAusThemen(liste: ThemaStand[]): Rang | null {
  const zaehlen = rangThemen(liste)
  if (zaehlen.length === 0) return null
  const kleinste = Math.min(...zaehlen.map((x) => x.sterne))
  return kleinste < 1 ? null : RAENGE[Math.min(kleinste, MAX_STERNE) - 1]
}

const hatRang = (rang: Rang | null, nummer: number): boolean => rang !== null && RAENGE.indexOf(rang) + 1 >= nummer

/** Dieses Thema gibt es nur bei «Lernen» */
const nurLernen = (themaId: string): boolean => themen.some((t) => t.id === themaId && t.nurLernen)

/** Themen, in denen es Aufgaben gibt. Mit «kindId» ohne die Aufgaben, die für dieses Kind ausgeblendet sind. */
function themenMitAufgaben(kindId?: string, bereich: ThemaBereich = 'sidequests'): Set<string> {
  const ids = new Set<string>()
  for (const a of aufgabenPool) if (!a.ohneLevel && !ids.has(a.themaId) && (!kindId || !fuerKindAusgeblendet(kindId, a.themaId, a.id, bereich))) ids.add(a.themaId)
  return ids
}

/** Das Thema hat Aufgaben, aber noch keine für dieses Level oder ein höheres. Eigene Kurse haben keine festen Levels. */
const levelFehlt = (themaId: string, stufe: number): boolean => {
  if (!themen.some((t) => t.id === themaId)) return false
  const eigene = aufgabenPool.filter((a) => a.themaId === themaId)
  return eigene.length > 0 && !eigene.some((a) => a.stufe >= stufe)
}

/** Rang-Schild eines Kindes für die Rangliste: das gewählte aus der Sammlung, sonst der höchste Rang in Mathematik */
export function rangFuerRangliste(ausruestung: Record<string, string>, stand: { thema: string; sterne: number }[]): { fachName: string; rang: Rang } | null {
  const w = ausruestung.rang ? rangAusId(ausruestung.rang) : null
  const gewaehlt = w ? faecher.find((f) => f.id === w.fachId) : undefined
  const nachThema = new Map(stand.map((x) => [x.thema, x.sterne]))
  const mitAufgaben = themenMitAufgaben()
  const rangIn = (fachId: string) => rangAusThemen(themen.filter((t) => t.fachId === fachId && mitAufgaben.has(t.id)).map((t) => ({ themaId: t.id, sterne: nachThema.get(t.id) ?? 0 })) as ThemaStand[])
  /* Ein gewähltes Schild gilt nur, solange das Kind den Rang noch hat (ohne Stand lässt es sich nicht prüfen) */
  if (w && gewaehlt && (stand.length === 0 || hatRang(rangIn(gewaehlt.id), w.nummer))) return { fachName: gewaehlt.name === 'Mathe' ? 'Mathematik' : gewaehlt.name, rang: RAENGE[w.nummer - 1] }
  const rang = rangIn('mathe')
  return rang ? { fachName: 'Mathematik', rang } : null
}

/** Stand pro Thema, fest berechnet. Kinder mit Design-Vorgabe bekommen genau den vorgegebenen Rang. */
function themenStand(s: Schueler, fachId: string, bereich: ThemaBereich = 'sidequests'): ThemaStand[] {
  const mitAufgaben = themenMitAufgaben(s.id, bereich)
  return themenStandBasis(s, fachId).filter((t) => (bereich === 'lernen' || !nurLernen(t.themaId)) && !fuerKindAusgeblendet(s.id, t.themaId, undefined, bereich)).map((t) => {
    const stand = ueberschreibungen.get(`${s.id}:${t.themaId}`) ?? t
    /* Weniger Sterne für diese Klasse. Schon geholte Sterne bleiben immer, darum mindestens so viele, wie das Kind hat. */
    const grenze = s.id === ECHTES_KIND_ID ? (sterneProThema.get(t.themaId) ?? sterneProThema.get('*') ?? MAX_STERNE) : MAX_STERNE
    const max = Math.max(grenze, stand.sterne)
    const stufe = Math.min(max, stand.sterne + 1) as Stufe
    return { ...stand, max, stufe, ...(!mitAufgaben.has(t.themaId) ? { leer: true } : stand.sterne < max && levelFehlt(t.themaId, stufe) ? { levelFehlt: true } : {}) }
  })
}

/** Die Ausgangswerte der Beispiel-Kinder, damit «Neu angemeldet» wirklich von vorn beginnt */
const anfangsWerte = new Map(schueler.map((s) => [s.id, { ...s }]))

/** Was in dieser Sitzung geübt wurde (nur im Speicher, noch nicht dauerhaft) */
const ueberschreibungen = new Map<string, ThemaStand>()
/* Welche Aufgaben ein Kind schon hatte. Wird im Browser gemerkt, damit dieselben Zahlen nicht wiederkommen. */
const VERWENDET_SCHLUESSEL = 'sidequests-test-verwendet'
function ladeVerwendet(): Map<string, Set<string>> {
  try {
    const roh = JSON.parse(localStorage.getItem(VERWENDET_SCHLUESSEL) ?? '{}') as Record<string, string[]>
    return new Map(Object.entries(roh).map(([id, liste]) => [id, new Set(liste)]))
  } catch {
    return new Map()
  }
}
function speichereVerwendet() {
  try {
    localStorage.setItem(VERWENDET_SCHLUESSEL, JSON.stringify(Object.fromEntries([...verwendet].map(([id, menge]) => [id, [...menge]]))))
  } catch {
    /* ohne Speicher geht es trotzdem, nur ohne Merken */
  }
}
const verwendet = ladeVerwendet()
const RUNDENLAENGE = 10
/** Für einen Stern müssen alle Aufgaben der Runde richtig sein */
const GRUND_SCHWERE_AUFGABEN = 4
const STERN_AB = 100
/** Hinweis-Zähler, bis zu dem der Stern bleibt: Bei 1 Frage darf man Hinweise nutzen (dort höchstens 2). Gezählt wird in der Seite (SchuelerAufgabePage) */
const HINWEISE_FREI = 1
/* Einstellungen pro Klasse und welche Erklärungen ein Kind schon gesehen hat: im Browser gemerkt */
const KLASSE_SCHLUESSEL = 'sidequests-test-klasse'
const GESEHEN_SCHLUESSEL = 'sidequests-test-erklaerung-gesehen'
const STANDARD_EINSTELLUNG: KlassenEinstellung = { erklaerungPflicht: 'erstesMal', erklaerungFaktor: 1, handyModus: 'hinweis' }
function ladeJson<T>(schluessel: string, standard: T): T {
  try {
    return (JSON.parse(localStorage.getItem(schluessel) ?? 'null') as T | null) ?? standard
  } catch {
    return standard
  }
}
function speichereJson(schluessel: string, wert: unknown) {
  try {
    localStorage.setItem(schluessel, JSON.stringify(wert))
  } catch {
    /* ohne Speicher geht es trotzdem, nur ohne Merken */
  }
}
const klassenEinstellungen = ladeJson<Record<string, KlassenEinstellung>>(KLASSE_SCHLUESSEL, {})
const LEKTION_SCHLUESSEL = 'sidequests-test-lektionen-lauf-3'
/** Pro Kind, Lektion und Niveau: wo das Kind steht, Schlüssel «kind:lektion:niveau» */
const lektionStand = ladeJson<Record<string, LektionLauf>>(LEKTION_SCHLUESSEL, {})
const erklaerungGesehen = ladeJson<Record<string, string[]>>(GESEHEN_SCHLUESSEL, {})
/* Was jedes Kind ausgerüstet hat (Sammlung): im Browser gemerkt */
const AUSRUESTUNG_SCHLUESSEL = 'sidequests-test-ausruestung'
const ausruestungen = ladeJson<Record<string, Partial<Ausruestung>>>(AUSRUESTUNG_SCHLUESSEL, {})
/* Was jedes Kind im Shop gekauft hat: im Browser gemerkt */
/* Wie viele Aufgaben ein Beispiel-Kind pro Tag richtig gelöst hat (für die Flamme): im Browser gemerkt */
const TAGE_SCHLUESSEL = 'sidequests-test-flammentage'
const richtigProTag = ladeJson<Record<string, Record<string, number>>>(TAGE_SCHLUESSEL, {})
/** Flamme des echten Kindes: rechnet die Datenbank (null = kein echtes Kind) */
let echteFlamme: unknown = null
/** Zu welchem Thema eine Aufgabe gehört (leer = unbekannt) */
export const themaDerAufgabe = (id: string): string => aufgabenPool.find((a) => a.id === id)?.themaId ?? ''
/** Neuer Stand der Flamme aus der Datenbank */
export const echteFlammeSetzen = (flamme: unknown) => { echteFlamme = flamme }
/** Eine Aufgabe richtig gelöst: zählt für heute */
function markiereUebung(s: Schueler) {
  if (s.id === ECHTES_KIND_ID && echteFlamme) return
  const tage = (richtigProTag[s.id] ??= {})
  const heute = tagText(new Date())
  tage[heute] = (tage[heute] ?? 0) + 1
  speichereJson(TAGE_SCHLUESSEL, richtigProTag)
  if (tage[heute] !== ZIEL_AUFGABEN) return
  const flamme = flammeVon(s)
  if (!wochenzielGeschafft(flamme)) return
  if (truheGeben(s.id, 'silber', flamme.montag) && gibtGold(flamme.wochen)) truheGeben(s.id, 'gold', String(flamme.wochen))
}
/* Truhen der Beispiel-Kinder: im Browser gemerkt */
const TRUHEN_SCHLUESSEL = 'sidequests-test-truhen'
const truhenStand = ladeJson<Record<string, (Truhe & { offen?: boolean })[]>>(TRUHEN_SCHLUESSEL, {})
function truheGeben(kind: string, art: TruhenArt, anlass: string): boolean {
  const liste = (truhenStand[kind] ??= [])
  const id = `${art}:${anlass}`
  if (liste.some((t) => t.id === id)) return false
  liste.push({ id, art })
  speichereJson(TRUHEN_SCHLUESSEL, truhenStand)
  return true
}
/* Coin-Booster der Beispiel-Kinder: im Browser gemerkt */
const BOOSTER_SCHLUESSEL = 'sidequests-test-booster'
const boosterStand = ladeJson<Record<string, BoosterStand>>(BOOSTER_SCHLUESSEL, {})
const boosterVon = (kind: string): BoosterStand => (boosterStand[kind] ??= keinBooster())
function boosterDazu(kind: string, faktor: BoosterFaktor): boolean {
  const neu = boosterGeben(boosterVon(kind), faktor)
  speichereJson(BOOSTER_SCHLUESSEL, boosterStand)
  return neu
}
/* Quests der Beispiel-Kinder: im Browser gemerkt */
const QUEST_SCHLUESSEL = 'sidequests-test-quests'
const questStand = ladeJson<Record<string, QuestZaehler>>(QUEST_SCHLUESSEL, {})
/** Quests des echten Kindes: kommen aus der Datenbank (undefined = kein echtes Kind) */
let echteQuests: unknown = undefined
export const echteQuestsSetzen = (quests: unknown) => { echteQuests = quests }
function questsVon(s: Schueler): QuestZaehler {
  const z = questStand[s.id]
  return z?.tag === tagText(new Date()) ? z : (questStand[s.id] = neueQuests(s.id))
}
function questsZaehlen(s: Schueler, zaehlen: (z: QuestZaehler) => void) {
  if (s.id === ECHTES_KIND_ID && echteQuests !== undefined) return
  const z = questsVon(s)
  zaehlen(z)
  const schwerVorher = z.wahl[2]?.fertig
  s.coins += questsAbrechnen(z)
  if (z.wahl[2]?.fertig && !schwerVorher) boosterDazu(s.id, 2)
  if (z.wahl.every((w) => w.fertig)) truheGeben(s.id, 'holz', z.tag)
  speichereJson(QUEST_SCHLUESSEL, questStand)
}
/** Beispiel-Kinder beginnen mit den Wochen aus den Beispieldaten */
function flammeVon(s: Schueler): FlammenStand {
  if (s.id === ECHTES_KIND_ID && echteFlamme) return flammeAusDb(echteFlamme)
  const f = flammeBerechnen(richtigProTag[s.id] ?? {}, [])
  return { ...f, wochen: s.serie + f.wochen }
}
const GEKAUFT_SCHLUESSEL = 'sidequests-test-gekauft'
const gekauft = ladeJson<Record<string, string[]>>(GEKAUFT_SCHLUESSEL, {})
const besitzVon = (schuelerId: string): string[] => [
  ...KATALOG.filter((g) => ALLES_FREI || g.quelle === 'basis').map((g) => g.id),
  ...(gekauft[schuelerId] ?? []).filter((id) => KATALOG.some((g) => g.id === id)),
]
/** Gespeicherte Auswahl, aber nur Gegenstände, die es gibt, die zum Bereich passen und die das Kind besitzt. Sonst gilt die Basis. */
function ausruestungVon(schuelerId: string): Ausruestung {
  const gespeichert = ausruestungen[schuelerId] ?? {}
  const besitz = besitzVon(schuelerId)
  const ergebnis = { ...BASIS_AUSRUESTUNG }
  for (const k of Object.keys(BASIS_AUSRUESTUNG) as Kategorie[]) {
    const id = gespeichert[k]
    const g = id ? gegenstandVon(id) : undefined
    if (g && g.kategorie === k && besitz.includes(g.id)) ergebnis[k] = g.id
    /* Rang-Schilder gibt es pro Fach; welche das Kind besitzt, prüft die Sammlung */
    else if (k === 'rang' && id && rangAusId(id)) ergebnis[k] = id
  }
  return ergebnis
}
const darstellungVon = (schuelerId: string) => darstellung(ausruestungVon(schuelerId))
const einstellungVon = (klasseId: string): KlassenEinstellung => ({ ...STANDARD_EINSTELLUNG, ...klassenEinstellungen[klasseId] })

function themenStandBasis(s: Schueler, fachId: string): ThemaStand[] {
  const vorgabe = VORGABEN[VORGABE_VON[s.id] ?? '']
  const vorgabeRang = vorgabe?.rang
  const rangNr = vorgabeRang ? RAENGE.indexOf(vorgabeRang) + 1 : 0
  return themen
    .filter((t) => t.fachId === fachId)
    .map((t, i) => {
      const p = erzeugeFortschritt(s, t).prozent
      let sterne = Math.min(6, Math.floor(p / (100 / 7)))
      if (rangNr > 0) sterne = i === 0 ? rangNr : Math.max(sterne, rangNr)
      if (vorgabe?.anfaenger) {
        sterne = i < 2 ? 1 : 0
        return { themaId: t.id, name: t.name, stufe: Math.min(7, sterne + 1) as Stufe, prozent: [45, 30, 20, 10][i % 4], sterne }
      }
      const prozent = sterne >= MAX_STERNE ? 100 : Math.round(((p * 7) % 100) * 0.79)
      const fertig = sterne >= MAX_STERNE ? { bonus: i % 3, bonusAb: tagPlus(heuteSchweiz(), [0, 1, 4][i % 3]!) } : {}
      return { themaId: t.id, name: t.name, stufe: Math.min(7, sterne + 1) as Stufe, prozent, sterne, ...fertig }
    })
}

/** Neu angemeldete Kinder (Beispiel «Glitch») haben erst die vier Standard-Kurse. Ein echtes Kind nur die eingeschalteten. */
function faecherFuer(s: Schueler): Fach[] {
  if (s.id !== NEU_ANGEMELDET) return faecher.filter((f) => !echteEigeneKurse.has(f.id))
  return faecher.filter((f) =>
    f.istEigenerKurs ? echteEigeneKurse.has(f.id) : echteGrundkurse === null || echteGrundkurse.includes(f.id),
  )
}

/* ---------- Echt angemeldetes Kind ----------
  Bis der ganze Kinderbereich an der Datenbank hängt, benutzt ein echtes Kind das Beispiel-Kind «Neu angemeldet»
  als Grundlage. Sein Stand pro Thema und die eingeschalteten Kurse kommen aus der Datenbank (siehe echtesKind.ts). */

/** Mit diesem Beispiel-Kind läuft ein echtes Kind */
export const ECHTES_KIND_ID = '8' /* = NEU_ANGEMELDET (weiter unten) */
/** Eingeschaltete Grundkurse des echten Kindes; null = kein echtes Kind angemeldet */
let echteGrundkurse: string[] | null = null

/** Für das echte Kind ausgeblendet (pro Klasse von der Lehrperson eingestellt): Themen, getrennt nach Bereich, und einzelne Aufgaben */
let ausgeblendetThemen: Record<ThemaBereich, Set<string>> = { lernen: new Set(), sidequests: new Set() }
let ausgeblendetAufgaben = new Set<string>()
/** Was dieses Kind im Shop nicht sieht, und wie viele Sterne es pro Thema gibt («*» = alle Themen) */
let shopAusgeblendet = new Set<string>()
let sterneProThema = new Map<string, number>()
export const imShopAusgeblendet = (kindId: string, gegenstand: string): boolean => kindId === ECHTES_KIND_ID && shopAusgeblendet.has(gegenstand)
export function ausgeblendetSetzen(themenIds: Set<string>, aufgabenIds: Set<string>, gegenstaende = new Set<string>(), sterne = new Map<string, number>(), lernenIds = new Set<string>()) {
  shopAusgeblendet = gegenstaende
  sterneProThema = sterne
  ausgeblendetThemen = { sidequests: themenIds, lernen: lernenIds }
  ausgeblendetAufgaben = aufgabenIds
}
export const fuerKindAusgeblendet = (kindId: string, themaId: string, aufgabeId?: string, bereich: ThemaBereich = 'sidequests') =>
  kindId === ECHTES_KIND_ID && (ausgeblendetThemen[bereich].has(themaId) || (aufgabeId !== undefined && ausgeblendetAufgaben.has(aufgabeId)))

/** Stand eines Themas für das echte Kind setzen */
export function echtenThemaStandSetzen(themaId: string, sterne: number, prozent: number, bonus = 0, bonusAb: string | null = null) {
  const thema = themen.find((t) => t.id === themaId)
  if (!thema) return
  ueberschreibungen.set(`${ECHTES_KIND_ID}:${themaId}`, {
    themaId,
    name: thema.name,
    stufe: Math.min(7, sterne + 1) as Stufe,
    prozent,
    sterne,
    bonus,
    bonusAb,
  })
}

/** Nach einer Runde: Die Datenbank hat das letzte Wort, auch bei der Gesamtzahl der Sterne */
export function echtenThemaStandNachRunde(themaId: string, sterne: number, prozent: number, bonus: number, bonusAb: string | null) {
  const zahl = () => {
    const t = ueberschreibungen.get(`${ECHTES_KIND_ID}:${themaId}`)
    return t ? t.sterne + (t.bonus ?? 0) : 0
  }
  const vorher = zahl()
  echtenThemaStandSetzen(themaId, sterne, prozent, bonus, bonusAb)
  const kind = schueler.find((x) => x.id === ECHTES_KIND_ID)
  if (kind) kind.sterne += zahl() - vorher
}

/** Stand aus der Datenbank übernehmen: Themen ohne Eintrag beginnen bei 0 */
export function echtenStandSetzen(stand: { thema: string; sterne: number; prozent: number; bonus?: number; bonus_ab?: string | null }[], grundkurse: string[]) {
  echteGrundkurse = [...grundkurse]
  const nachThema = new Map(stand.map((x) => [x.thema, x]))
  for (const t of themen) {
    const x = nachThema.get(t.id)
    echtenThemaStandSetzen(t.id, x?.sterne ?? 0, x?.prozent ?? 0, x?.bonus ?? 0, x?.bonus_ab ?? null)
  }
  const kind = schueler.find((x) => x.id === ECHTES_KIND_ID)
  if (kind) kind.sterne = stand.reduce((summe, x) => summe + x.sterne + (x.bonus ?? 0), 0)
}

/** Eigener Kurs einer Lehrperson, wie ihn ein echtes Kind bekommt (nur Aufgabenart «Auswahl») */
export interface EchterEigenerKurs {
  id: string
  name: string
  farbe: KursFarbe
  /** Gesetzt bei einem Begleit-Kurs: seine Themen erscheinen im Grundkurs statt als eigener Kurs */
  grundkurs?: string | null
  themen: {
    id: string
    name: string
    aufgaben: EigeneAufgabeZeile[]
  }[]
}

/** Kennungen der eigenen Kurse, die gerade für das echte Kind in faecher, themen und aufgabenPool stehen */
const echteEigeneKurse = new Set<string>()
/** Eigene Themen der Lehrperson, die in einem Grundkurs stehen (Kennungen der Themen) */
const echteBegleitThemen = new Set<string>()

function eigeneKurseEntfernen() {
  const themaIds = new Set(themen.filter((t) => echteEigeneKurse.has(t.fachId) || echteBegleitThemen.has(t.id)).map((t) => t.id))
  const behalte = <T,>(liste: T[], weg: (x: T) => boolean) => {
    for (let i = liste.length - 1; i >= 0; i--) if (weg(liste[i] as T)) liste.splice(i, 1)
  }
  behalte(faecher, (f) => echteEigeneKurse.has(f.id))
  behalte(themen, (t) => themaIds.has(t.id))
  behalte(aufgabenPool, (a) => themaIds.has(a.themaId))
  echteEigeneKurse.clear()
  echteBegleitThemen.clear()
}

/** Eigene Kurse aus der Datenbank übernehmen (vor echtenStandSetzen aufrufen) */
/** «adressen»: Anzeige-Adresse pro Bild (Bilder ohne Adresse werden weggelassen) */
export function eigeneKurseSetzen(kurse: EchterEigenerKurs[], adressen: Map<string, string> = new Map()) {
  eigeneKurseEntfernen()
  for (const k of kurse) {
    if (!k.grundkurs) {
      echteEigeneKurse.add(k.id)
      faecher.push({ id: k.id, name: k.name, istEigenerKurs: true, farbe: k.farbe, von: null })
      standardFarben.set(k.id, k.farbe)
    }
    for (const t of k.themen) {
      if (k.grundkurs) echteBegleitThemen.add(t.id)
      themen.push({ id: t.id, fachId: k.grundkurs ?? k.id, name: t.name })
      for (const a of t.aufgaben) {
        const aufgabe = eigeneAufgabeZuAufgabe(a, t.id, adressen)
        if (aufgabe) aufgabenPool.push(aufgabe)
      }
    }
  }
  fachFarbenAnwenden()
}

/** Gehört das Fach zu einem eigenen Kurs des echten Kindes? */
function istEchterEigenerKurs(fachId: string): boolean {
  return echteEigeneKurse.has(fachId)
}

/* Fachfarben: Standardfarbe jedes Fachs und die Farben, die das Kind oder seine Lehrperson eingestellt haben */
const standardFarben = new Map<string, KursFarbe>()
let fachFarbenKarte: Record<string, string> = {}

function fachFarbenAnwenden() {
  for (const f of faecher) {
    if (!standardFarben.has(f.id)) standardFarben.set(f.id, f.farbe)
    f.farbe = (fachFarbenKarte[f.id] as KursFarbe | undefined) ?? standardFarben.get(f.id) ?? f.farbe
  }
}

/** Alle eingestellten Fachfarben übernehmen (Kennung des Fachs → HEX-Code) */
export function fachFarbenSetzen(karte: Record<string, string>) {
  fachFarbenKarte = { ...karte }
  fachFarbenAnwenden()
}

/** Eine Fachfarbe ändern; null stellt die Standardfarbe (oder die der Lehrperson) wieder her. */
export function fachFarbeLokal(fachId: string, farbe: string | null, ersatz?: string) {
  if (farbe) fachFarbenKarte[fachId] = farbe
  else if (ersatz) fachFarbenKarte[fachId] = ersatz
  else delete fachFarbenKarte[fachId]
  fachFarbenAnwenden()
}

/** Echtes Kind abgemeldet: das Beispiel-Kind wieder wie vorher */
export function echtenStandEntfernen() {
  eigeneKurseEntfernen()
  fachFarbenKarte = {}
  fachFarbenAnwenden()
  echteGrundkurse = null
  ausgeblendetSetzen(new Set(), new Set())
  for (const k of [...ueberschreibungen.keys()]) if (k.startsWith(`${ECHTES_KIND_ID}:`)) ueberschreibungen.delete(k)
  const kind = schueler.find((x) => x.id === ECHTES_KIND_ID)
  const anfang = anfangsWerte.get(ECHTES_KIND_ID)
  if (kind && anfang) kind.sterne = anfang.sterne
  echtenSpielstandEntfernen()
}

function erzeugeFach(s: Schueler, fachId: string, bereich: ThemaBereich = 'sidequests'): SchuelerFach | null {
  const fach = faecherFuer(s).find((f) => f.id === fachId)
  if (!fach) return null
  const liste = themenStand(s, fachId, bereich)
  return {
    fachId: fach.id,
    name: fach.name,
    istEigenerKurs: fach.istEigenerKurs,
    farbe: fach.farbe,
    rang: rangAusThemen(liste),
    sterne: rangThemen(liste).reduce((a, x) => a + x.sterne, 0),
    sterneMax: rangThemen(liste).reduce((a, x) => a + sterneMax(x), 0),
    bonus: liste.reduce((a, x) => a + (x.bonus ?? 0), 0),
    bonusBereit: liste.filter((x) => bonusTage(x) === 0).length,
    themen: liste,
  }
}

function kursProzent(s: Schueler, fachId: string): number {
  const fachThemen = themen.filter((t) => t.fachId === fachId && !t.nurLernen)
  if (fachThemen.length === 0) return 0
  const summe = fachThemen.reduce((a, t) => a + erzeugeFortschritt(s, t).prozent, 0)
  return Math.round(summe / fachThemen.length)
}

/** Fest vorgegebene Beispiel-Werte, damit die Startseite wie im Design aussieht. */
const VORGABEN: Record<
  string,
  { rang: Rang | null; anfaenger?: boolean; kurse: number[]; zuletzt: [string, number, number][]; abzeichen: string[] }
> = {
  /** Anfänger: ein paar erste Schritte, noch kein Rang */
  anfaenger: {
    rang: null,
    anfaenger: true,
    kurse: [18, 12, 9, 6],
    zuletzt: [['m2', 40, 1], ['e1', 30, 1]],
    abzeichen: ['sammler'],
  },
  profi: {
    rang: 'Champion',
    kurse: [98, 91, 83, 70],
    zuletzt: [['m2', 100, 7], ['d4', 95, 6], ['e1', 100, 7]],
    abzeichen: ['perfekte-woche', 'allrounder', 'sterneregen'],
  },
}
const NEU_ANGEMELDET = '8'
const VORGABE_VON: Record<string, string> = { '1': 'anfaenger', '7': 'profi' }

const ABZEICHEN_NAMEN: Record<string, string> = {
  feuerstarter: 'Feuerstarter',
  sternensammler: 'Sternensammler',
  sammler: 'Sammler',
  'erster-stern': 'Erster Stern',
  'perfekte-woche': 'Perfekte Woche',
  allrounder: 'Allrounder',
  sterneregen: 'Sterneregen',
}

/** Abzeichen gibt es vorerst noch nicht: Kinder bekommen keine und sehen keine. Später auf true stellen. */
export const ABZEICHEN_AKTIV = false

function abzeichenFuer(s: Schueler): Abzeichen[] {
  if (!ABZEICHEN_AKTIV) return []
  const vorgabe = VORGABEN[VORGABE_VON[s.id] ?? '']
  const ids = vorgabe ? vorgabe.abzeichen : [flammeVon(s).wochen >= 7 ? 'feuerstarter' : '', s.sterne >= 1 ? 'erster-stern' : '', s.sterne >= 100 ? 'sternensammler' : ''].filter(Boolean)
  return ids.map((id) => ({ id, name: ABZEICHEN_NAMEN[id] ?? id }))
}

function erzeugeKurse(s: Schueler): KursUebersicht[] {
  const vorgabe = VORGABEN[VORGABE_VON[s.id] ?? '']
  return faecherFuer(s).map((f, i) => {
    const fach = erzeugeFach(s, f.id)!
    return {
      fachId: f.id,
      name: f.name,
      istEigenerKurs: f.istEigenerKurs,
      farbe: f.farbe,
      von: f.von,
      prozent: vorgabe && i < 4 ? vorgabe.kurse[i] : kursProzent(s, f.id),
      rang: fach.rang,
      sterne: fach.sterne,
      sterneMax: fach.sterneMax,
      bonus: fach.bonus,
      bonusBereit: fach.bonusBereit,
    }
  })
}

/** Das Rang-Schild, das das Kind in der Sammlung für die Karte gewählt hat, solange es den Rang noch hat (null = automatisch der höchste Rang) */
function gewaehlterRang(s: Schueler): { fachName: string; rang: Rang } | null {
  const w = rangAusId(ausruestungVon(s.id).rang)
  const fach = w ? faecherFuer(s).find((f) => f.id === w.fachId) : undefined
  if (!w || !fach || !hatRang(rangAusThemen(themenStand(s, fach.id)), w.nummer)) return null
  return { fachName: fach.name === 'Mathe' ? 'Mathematik' : fach.name, rang: RAENGE[w.nummer - 1] }
}

/* Beispiel-Klassen für die Rangliste der Lehrperson (erfundene Namen). Klasse 1 sind die echten Beispiel-Kinder. */
const RANGLISTE_KLASSEN: Klasse[] = [{ id: '1', name: '5b' }, { id: '2', name: '6a' }, { id: '3', name: '4c' }]
const RANGLISTE_NAMEN: Record<string, string[]> = {
  '2': ['Lena B.', 'Noah H.', 'Mia S.', 'Elias F.', 'Sara K.', 'Leon M.', 'Nina W.', 'Jonas R.', 'Lara T.', 'Tim G.', 'Amelie D.', 'Luca P.', 'Emma V.', 'David Z.'],
  '3': ['Yara A.', 'Matteo C.', 'Zoe L.', 'Rafael O.', 'Alina N.', 'Samuel E.', 'Mila J.', 'Paul U.', 'Lia Y.', 'Ruben Q.', 'Ella X.'],
}
const RANGLISTE_FIGUREN = ['katze', 'roboter', 'steingolem', 'adler']
const RANGLISTE_RAHMEN = ['smaragd', 'diamant', 'gold', 'prisma', 'glow', 'glas', 'keiner']
const RANGLISTE_HINTERGRUENDE = ['alpen', 'sonnenuntergang', 'wald', 'galaxie', 'duenen', 'tiefsee', 'sturm', 'uhrwerk', 'eishoehle', 'strand']
const RANGLISTE_ABZEICHEN = ['sternensammler', 'feuerstarter', 'sammler', 'perfekte-woche', 'allrounder', 'sterneregen']
const NAMEN_STILE: NamenStil[] = ['gold', 'eis', 'schlicht', 'schlicht']

function erzeugeRangliste(s: Schueler, zeitraum: RanglistenZeitraum, ansicht: RanglistenAnsicht): Rangliste {
  const klasseId = ansicht.lehrperson ? (RANGLISTE_KLASSEN.find((k) => k.id === ansicht.klasseId)?.id ?? '1') : s.klasseId
  const start = erzeugeStart(s)
  const eintrag = (k: Schueler, name: string, ich: boolean): RanglistenEintrag => {
    const st = erzeugeStart(k)
    return {
      platz: 0, schuelerId: k.id, spielername: name, figur: st.schueler.figur, hintergrund: st.schueler.hintergrund,
      rahmen: st.schueler.rahmen, namenStil: st.schueler.namenStil, rang: st.rang, abzeichen: st.abzeichen,
      sterne: zeitraum === 'gesamt' ? k.sterne : Math.round(k.sterne / 3), serie: flammeVon(k).wochen, coins: k.coins, ich,
    }
  }
  let alle: RanglistenEintrag[]
  if (!ansicht.lehrperson) {
    /* Ein normales Kind sieht (vorerst) nur sich selbst. Später: Mitschüler mit ihren Spielernamen. */
    alle = [eintrag(s, start.schueler.spielername, true)]
  } else if (klasseId === '1') {
    alle = schueler.filter((k) => k.klasseId === '1').map((k) => eintrag(k, k.name, k.id === s.id))
  } else {
    alle = (RANGLISTE_NAMEN[klasseId] ?? []).map((name, i): RanglistenEintrag => {
      const gesamt = 98 - i * 6 - (i % 3)
      return {
        platz: 0, schuelerId: `rangliste-${klasseId}-${i}`, spielername: name,
        figur: RANGLISTE_FIGUREN[(i + Number(klasseId)) % RANGLISTE_FIGUREN.length]!,
        hintergrund: RANGLISTE_HINTERGRUENDE[(i * 3 + Number(klasseId)) % RANGLISTE_HINTERGRUENDE.length]!,
        rahmen: RANGLISTE_RAHMEN[i % RANGLISTE_RAHMEN.length]!,
        namenStil: NAMEN_STILE[i % NAMEN_STILE.length]!,
        rang: { fachName: 'Mathematik', rang: RAENGE[Math.min(6, Math.floor(gesamt / 15))]! },
        abzeichen: ABZEICHEN_AKTIV ? RANGLISTE_ABZEICHEN.slice(i % 3, (i % 3) + 1 + (i % 3)).map((id) => ({ id, name: ABZEICHEN_NAMEN[id] ?? id })) : [],
        sterne: zeitraum === 'gesamt' ? Math.max(1, gesamt) : Math.max(1, Math.round(gesamt / 3)),
        serie: (i * 5 + 2) % 14, coins: 40 + ((i * 37) % 260), ich: false,
      }
    })
    /* Auch die Lehrperson sieht sich selbst in der Rangliste (wie ein Kind, das neu dazukommt) */
    alle.push(eintrag(s, 'Lehrperson', true))
  }
  alle.sort((a, b) => b.sterne - a.sterne)
  alle.forEach((e, i) => { e.platz = i + 1 })
  const ich = alle.find((e) => e.ich) ?? null
  return {
    klassen: ansicht.lehrperson ? RANGLISTE_KLASSEN : [],
    klasseId,
    klasseName: RANGLISTE_KLASSEN.find((k) => k.id === klasseId)?.name ?? '',
    anzahl: alle.length,
    eintraege: alle.slice(0, 5),
    ich: ich && ich.platz > 5 ? ich : null,
  }
}

function erzeugeStart(s: Schueler): SchuelerStart {
  const fach = (id: string) => faecher.find((f) => f.id === id)
  const vorgabe = VORGABEN[VORGABE_VON[s.id] ?? '']
  const rang = rangAusThemen(themenStand(s, 'mathe'))
  const kurse = erzeugeKurse(s)
  const zuletzt = vorgabe
    ? vorgabe.zuletzt.map(([themaId, prozent, sterne]) => ({ themaId, prozent, sterne }))
    : themen
        .map((t) => ({ t, f: erzeugeFortschritt(s, t) }))
        .filter((x) => x.f.prozent > 0)
        .slice(0, 3)
        .map(({ t, f }) => ({ themaId: t.id, prozent: f.prozent, sterne: Math.floor((f.prozent / 100) * 7) }))
  return {
    schueler: {
      id: s.id,
      spielername: s.spielername,
      sterne: s.sterne,
      coins: s.coins,
      serie: flammeVon(s).wochen,
      figur: darstellungVon(s.id).figur,
      hintergrund: darstellungVon(s.id).hintergrund,
      rahmen: ausruestungen[s.id]?.rahmen ? darstellungVon(s.id).rahmen : s.rahmen,
      namenStil: ausruestungen[s.id]?.namen ? darstellungVon(s.id).namenStil : s.namenStil,
    },
    rang: gewaehlterRang(s) ?? (rang ? { fachName: 'Mathematik', rang } : null),
    kurse,
    zuletzt: zuletzt.map((z) => {
      const t = themen.find((x) => x.id === z.themaId)!
      return {
        themaId: t.id,
        themaName: t.name,
        fachId: t.fachId,
        fachName: fach(t.fachId)?.name ?? '',
        istEigenerKurs: fach(t.fachId)?.istEigenerKurs ?? false,
        farbe: fach(t.fachId)?.farbe ?? 'gold',
        prozent: z.prozent,
        sterne: z.sterne,
      }
    }),
    abzeichen: abzeichenFuer(s),
    flamme: flammeVon(s),
  }
}

/** Kopien zurückgeben, damit niemand die Beispieldaten aus Versehen verändert. */
function kopie<T>(wert: T): Promise<T> {
  return Promise.resolve(structuredClone(wert))
}

/** Wunsch-Schwierigkeit pro Platz (nur für die ersten sieben Plätze): Unsichere starten leicht, Starke sofort mittel bis schwer */
const WUNSCH: Record<Sicherheit, Schwierigkeit[]> = {
  unsicher: [1, 1, 2, 2, 1, 2, 2],
  normal: [2, 2, 1, 2, 3, 2, 2],
  stark: [2, 3, 2, 3, 3, 2, 3],
}

/** «Terme und Variablen»: Wer aufsteigen will, muss in den 10 Aufgaben wirklich gefordert werden. Mit dem «Beweis» (3 Plätze) sind es bei normalen Kindern 6 schwere, bei starken 8, bei unsicheren 4. Dies gilt auch für «Grundoperationen». */
const WUNSCH_ANSPRUCHSVOLL: Record<Sicherheit, Schwierigkeit[]> = {
  unsicher: [1, 2, 2, 3, 2, 3, 3],
  normal: [1, 2, 3, 3, 2, 3, 3],
  stark: [2, 3, 3, 3, 3, 3, 3],
}

/** Bei gleicher Schwierigkeit und Rechenart sorgt die Runde für wechselnde Eingabeformen. */
function grundformateAbwechseln(kandidaten: Aufgabe[], genommen: Aufgabe[]): Aufgabe[] {
  const format = (a: Aufgabe) => a.teile ? 'mehrteilig' : a.strahl ? 'strahl' : a.zahl?.rechnung ? 'luecke' : a.zahl ? 'eingabe' : 'wahl'
  const anzahl = (a: Aufgabe) => genommen.filter(x => format(x) === format(a)).length
  const seltenstes = Math.min(...kandidaten.map(anzahl))
  return kandidaten.filter(a => anzahl(a) === seltenstes)
}

/**
 * Runde nach Lernzielen (Stufe 1 bis 3):
 * - Jedes Lernziel der Stufe kommt mindestens einmal dran, schwächere Lernziele öfter.
 * - Die letzten drei Plätze sind der «Beweis»: zwei schwerste Aufgaben aus zwei verschiedenen Lernzielen und eine Übung im schwächsten Lernziel.
 * - Gleiches Lernziel und gleicher Aufgabentyp kommen nie direkt hintereinander.
 * Gibt es für die Stufe keine Lernziele oder zu wenig Aufgaben, gilt die einfache Auswahl.
 */
function waehleAufgaben(frisch: Aufgabe[], stufe: Stufe | null, sicherheit: Sicherheit, schwaeche: (lernzielId: string) => number): { aufgaben: Aufgabe[]; vorrat: Aufgabe[] } {
  /* Weil die Aufgaben nach Schwierigkeit sortiert werden, können gleiche Lernziele nebeneinander landen. Darum mehrere Versuche und der beste gewinnt. */
  let beste = waehleAufgabenEinmal(frisch, stufe, sicherheit, schwaeche)
  const strafe = (l: Aufgabe[]) => l.reduce((n, a, i) => (i > 0 && lernzielVon(a.vorlage)?.id === lernzielVon(l[i - 1].vorlage)?.id ? n + 2 : 0) + (i > 0 && (a.vorlage ?? a.themaId) === (l[i - 1].vorlage ?? l[i - 1].themaId) ? n + 1 : n), 0)
  if (!beste.aufgaben.some((a) => a.themaId === 'm6')) return beste
  let bestePunkte = strafe(beste.aufgaben)
  for (let i = 0; i < 40 && bestePunkte > 0; i++) {
    const versuch = waehleAufgabenEinmal(frisch, stufe, sicherheit, schwaeche)
    const punkte = strafe(versuch.aufgaben)
    if (punkte < bestePunkte) { beste = versuch; bestePunkte = punkte }
  }
  return beste
}

function waehleAufgabenEinmal(frisch: Aufgabe[], stufe: Stufe | null, sicherheit: Sicherheit, schwaeche: (lernzielId: string) => number): { aufgaben: Aufgabe[]; vorrat: Aufgabe[] } {
  const ziele = stufe === null ? [] : LERNZIELE.filter((z) => z.stufe === stufe && frisch.some((a) => a.stufe === stufe && lernzielVon(a.vorlage)?.id === z.id))
  if (stufe === null || ziele.length < 2) return waehleAufgabenAlt(frisch, stufe, sicherheit)
  const eigene = frisch.filter((a) => a.stufe === stufe)
  const imZiel = (zielId: string) => eigene.filter((a) => lernzielVon(a.vorlage)?.id === zielId)
  const genommen: Aufgabe[] = []
  const anspruchsvoll = eigene.some((a) => a.themaId === 'm6' || a.themaId === 'm1')
  const art = (a: Aufgabe) => a.rechenart ?? a.vorlage ?? a.themaId

  /* 1) Plätze pro Lernziel: gleich viele, Rest an die schwächsten */
  const grundAnzahl = Math.max(1, Math.floor(RUNDENLAENGE / ziele.length))
  const nachSchwaeche = mische(ziele).sort((x, y) => schwaeche(y.id) - schwaeche(x.id))
  const platzListe: string[] = ziele.flatMap((z) => Array<string>(grundAnzahl).fill(z.id))
  for (let i = 0; platzListe.length < RUNDENLAENGE; i++) platzListe.push(nachSchwaeche[i % nachSchwaeche.length].id)
  platzListe.length = Math.min(platzListe.length, RUNDENLAENGE)
  const entferne = (zielId: string) => {
    const i = platzListe.indexOf(zielId)
    if (i >= 0) platzListe.splice(i, 1)
  }

  /* 2) Beweis: zwei schwerste aus verschiedenen Lernzielen, dazu eine Übung im schwächsten */
  const schwerZiele = mische(ziele).slice(0, 2)
  schwerZiele.forEach((z) => entferne(z.id))
  const schwaechstes = nachSchwaeche[0].id
  entferne(schwaechstes)

  /* 3) Aufgabe für einen Platz wählen: passende Schwierigkeit, Aufgabentyp möglichst anders als die letzten beiden */
  const waehle = (zielId: string, wunsch: Schwierigkeit): Aufgabe | undefined => {
    /* Nie zweimal die gleiche Aufgabe in einer Runde: lieber ein anderes Lernziel */
    const frei = ohneGleiche(imZiel(zielId), genommen)
    const pool = frei.length > 0 ? frei : ohneGleiche(eigene, genommen)
    if (pool.length === 0) return undefined
    const abstand = Math.min(...pool.map((a) => Math.abs((a.schwierigkeit ?? 2) - wunsch)))
    const treffer = pool.filter((a) => Math.abs((a.schwierigkeit ?? 2) - wunsch) === abstand)
    const letzte = genommen.slice(-2).map(art)
    const anzahl = (a: Aufgabe) => genommen.filter((x) => art(x) === art(a)).length
    const anders = treffer.filter((a) => !letzte.includes(art(a)))
    /* Auch die Figurenform (Quadrate, Dreiecke …) soll nicht zweimal hintereinander kommen */
    const formVon = (a: Aufgabe) => a.folge?.form ?? a.legen?.form ?? /-(quadrate|dreiecke|treppe|zickzack|rechtecke)-\d+$/.exec(a.id)?.[1]
    const letzteFormen = genommen.slice(-2).map(formVon).filter(Boolean)
    const basis = anders.length > 0 ? anders : treffer
    const andereForm = basis.filter((a) => !letzteFormen.includes(formVon(a)))
    const kandidaten = andereForm.length > 0 ? andereForm : basis
    const wenigste = Math.min(...kandidaten.map(anzahl))
    const faire = kandidaten.filter((a) => anzahl(a) === wenigste)
    const gemischt = faire.every(a => a.themaId === 'm1') ? grundformateAbwechseln(faire, genommen) : faire
    return gemischt[Math.floor(Math.random() * gemischt.length)]
  }

  /* 4) Reihenfolge der ersten Plätze: nie zweimal dasselbe Lernziel direkt hintereinander */
  const uebrig = mische(platzListe)
  const reihenfolge: string[] = []
  while (uebrig.length > 0) {
    const letztes = reihenfolge[reihenfolge.length - 1]
    const zaehlen = (id: string) => uebrig.filter((x) => x === id).length
    const moegliche = [...new Set(uebrig)].filter((id) => id !== letztes)
    const wahl = (moegliche.length > 0 ? moegliche : [uebrig[0]]).sort((x, y) => zaehlen(y) - zaehlen(x) || Math.random() - 0.5)[0]
    reihenfolge.push(wahl)
    uebrig.splice(uebrig.indexOf(wahl), 1)
  }
  reihenfolge.forEach((zielId, i) => {
    const a = waehle(zielId, (anspruchsvoll ? WUNSCH_ANSPRUCHSVOLL : WUNSCH)[sicherheit][i] ?? 2)
    if (a) genommen.push(a)
  })

  /* 5) Beweis: schwer, Übung, schwer */
  const [ziel1, ziel2] = [schwerZiele[0].id, schwerZiele[1]?.id ?? schwerZiele[0].id]
  const beweis: [string, Schwierigkeit][] =
    schwaechstes === ziel1 ? [[schwaechstes, 2], [ziel2, 3], [ziel1, 3]]
    : schwaechstes === ziel2 ? [[schwaechstes, 2], [ziel1, 3], [ziel2, 3]]
    : [[ziel1, 3], [schwaechstes, 2], [ziel2, 3]]
  for (const [zielId, wunsch] of beweis) {
    const a = waehle(zielId, wunsch)
    if (a) genommen.push(a)
  }
  /* Bei anspruchsvolleren Themen steigt die Schwierigkeit im Verlauf der Runde.
     Innerhalb gleicher Schwierigkeit kommen Lernziel und Aufgabentyp möglichst nicht zweimal hintereinander. */
  if (anspruchsvoll) {
    const sortiert = [...genommen].sort((x, y) => (x.schwierigkeit ?? 2) - (y.schwierigkeit ?? 2))
    const geordnet: Aufgabe[] = []
    while (sortiert.length > 0) {
      const stufeMin = sortiert[0].schwierigkeit ?? 2
      const gruppe = sortiert.filter((a) => (a.schwierigkeit ?? 2) === stufeMin)
      const davor = geordnet[geordnet.length - 1]
      const zielVon = (a: Aufgabe) => lernzielVon(a.vorlage)?.id
      const wahl = gruppe.find((a) => !davor || (zielVon(a) !== zielVon(davor) && art(a) !== art(davor))) ?? gruppe.find((a) => !davor || zielVon(a) !== zielVon(davor)) ?? gruppe[0]
      geordnet.push(wahl)
      sortiert.splice(sortiert.indexOf(wahl), 1)
    }
    genommen.splice(0, genommen.length, ...geordnet)
  }
  const rest = frisch.filter((a) => !genommen.includes(a))
  return { aufgaben: genommen, vorrat: mische(rest) }
}

/** Wunsch-Schwierigkeit pro Platz beim Vertiefen (aus einer Lektion): das Niveau der Lektion bestimmt, wo es anfängt. Wer richtig antwortet, bekommt im Lauf der Runde schwerere Aufgaben (siehe passeNaechsteAufgabeAn). */
const WUNSCH_VERTIEFEN: Record<'leicht' | 'mittel' | 'schwer', Schwierigkeit[]> = {
  leicht: [1, 1, 1, 2, 1, 1, 2, 1, 2, 2],
  mittel: [2, 2, 2, 3, 2, 2, 3, 2, 3, 2],
  schwer: [2, 3, 3, 3, 3, 3, 3, 3, 3, 3],
}

/** Vertiefen: Aufgaben eines einzigen Lernziels aus dem ganzen Pool (jedes Level), Schwierigkeit nach Niveau der Lektion.
    Derselbe Aufgabentyp und dieselbe Figurenform kommen nicht direkt hintereinander. */
function waehleVertiefen(pool: Aufgabe[], niveau: 'leicht' | 'mittel' | 'schwer', ziele: string[]): { aufgaben: Aufgabe[]; vorrat: Aufgabe[] } {
  /* Das Ziel jeder Aufgabe nur einmal suchen: Der Vorrat hat Tausende Aufgaben */
  const zielMerk = new Map(pool.map((a) => [a, zielVonAufgabe(a, ziele)]))
  const zielVon = (a: Aufgabe) => zielMerk.get(a)
  const zielZahl = new Map<string | undefined, number>()
  const genommen: Aufgabe[] = []
  const art = (a: Aufgabe) => a.vorlage ?? a.themaId
  const formVon = (a: Aufgabe) => a.folge?.form ?? a.legen?.form ?? /-(quadrate|dreiecke|treppe|zickzack|rechtecke)-\d+$/.exec(a.id)?.[1]
  for (const wunsch of WUNSCH_VERTIEFEN[niveau].slice(0, RUNDENLAENGE)) {
    const frei = ohneGleiche(pool, genommen)
    if (frei.length === 0) break
    const abstand = Math.min(...frei.map((a) => Math.abs((a.schwierigkeit ?? 2) - wunsch)))
    const treffer = frei.filter((a) => Math.abs((a.schwierigkeit ?? 2) - wunsch) === abstand)
    const letzte = genommen.slice(-2)
    const andere = treffer.filter((a) => !letzte.map(art).includes(art(a)))
    const basis = andere.length > 0 ? andere : treffer
    const andereForm = basis.filter((a) => !letzte.map(formVon).filter(Boolean).includes(formVon(a)))
    const gemischt = andereForm.length > 0 ? andereForm : basis
    /* Mehrere Lernziele gemischt: Das Lernziel, das bisher am wenigsten dran war, kommt zuerst */
    const zielAnzahl = (a: Aufgabe) => zielZahl.get(zielVon(a)) ?? 0
    const wenigZiel = Math.min(...gemischt.map(zielAnzahl))
    const kandidaten = gemischt.filter((a) => zielAnzahl(a) === wenigZiel)
    const anzahl = (a: Aufgabe) => genommen.filter((x) => art(x) === art(a)).length
    const wenigste = Math.min(...kandidaten.map(anzahl))
    const faire = kandidaten.filter((a) => anzahl(a) === wenigste)
    const neu = faire[Math.floor(Math.random() * faire.length)]
    genommen.push(neu)
    zielZahl.set(zielVon(neu), (zielZahl.get(zielVon(neu)) ?? 0) + 1)
  }
  return { aufgaben: genommen, vorrat: mische(pool.filter((a) => !genommen.includes(a))) }
}

/** Nimmt zuerst Aufgaben der eigenen Stufe. Reichen sie nicht, kommen die nächsten Stufen dazu (bis genug Aufgaben da sind). */
function waehleAufgabenAlt(frisch: Aufgabe[], stufe: Stufe | null, sicherheit: Sicherheit): { aufgaben: Aufgabe[]; vorrat: Aufgabe[] } {
  /* Kandidaten: erst die Aufgaben der eigenen Stufe, dann die nächsten Stufen */
  let kandidaten: Aufgabe[]
  if (stufe === null) kandidaten = mische(frisch)
  else {
    /* Nur so viele Stufen dazunehmen, wie für eine ganze Runde nötig sind: Wer Stufe 1 ist, bekommt nur Aufgaben der Stufe 1 */
    const abstaende = [...new Set(frisch.map((a) => Math.abs(a.stufe - stufe)))].sort((x, y) => x - y)
    kandidaten = []
    for (const d of abstaende) {
      if (kandidaten.length >= RUNDENLAENGE) break
      kandidaten.push(...mische(frisch.filter((a) => Math.abs(a.stufe - stufe) === d)))
    }
  }
  /* Wunsch-Schwierigkeit pro Platz: Unsichere starten leicht, Starke sofort mittel bis schwer */
  const grundoperationen = stufe !== null && kandidaten.length > 0 && kandidaten.every(a => a.themaId === 'm1')
  const wunsch: Record<Sicherheit, Schwierigkeit[]> = {
    unsicher: [1, 1, 2, 2, 1, 2, 2, 2, 2, 2],
    normal: [2, 2, 1, 2, 3, 2, 2, 3, 2, 2],
    stark: [2, 3, 2, 3, 3, 2, 3, 3, 3, 3],
  }
  const schwierigkeiten = grundoperationen
    ? [...WUNSCH_ANSPRUCHSVOLL[sicherheit], 2, 3, 3].sort((a, b) => a - b)
    : wunsch[sicherheit]
  const rest = [...kandidaten]
  const aufgaben: Aufgabe[] = []
  for (let i = 0; i < RUNDENLAENGE && rest.length > 0; i++) {
    const ziel = schwierigkeiten[i]
    const frei = ohneGleiche(rest, aufgaben)
    if (frei.length === 0) break
    const naechste = Math.min(...frei.map((a) => Math.abs((a.schwierigkeit ?? 2) - ziel)))
    const treffer = frei.filter((a) => Math.abs((a.schwierigkeit ?? 2) - ziel) === naechste)
    /* Aufgabenarten abwechseln: zuerst die Art, die in dieser Runde bisher am seltensten dran war */
    const art = (a: Aufgabe) => a.rechenart ?? a.vorlage ?? a.themaId
    const anzahl = (a: Aufgabe) => aufgaben.filter((x) => art(x) === art(a)).length
    const wenigste = Math.min(...treffer.map(anzahl))
    const faire = treffer.filter((a) => anzahl(a) === wenigste)
    const gemischt = grundoperationen ? grundformateAbwechseln(faire, aufgaben) : faire
    const gewaehlt = gemischt[Math.floor(Math.random() * gemischt.length)]
    aufgaben.push(gewaehlt)
    rest.splice(rest.indexOf(gewaehlt), 1)
  }
  return { aufgaben, vorrat: rest }
}

/* Pro Kind und Lernziel die letzten Antworten: s = sicher (erster Versuch, ohne Hilfe), h = mit Hilfe (Hinweis oder zweiter Versuch), f = falsch */
type LernzielEintrag = { e: 's' | 'h' | 'f'; d: number; t: number }
const LERNZIEL_SCHLUESSEL = 'sidequests-test-lernziele'
const lernzielStand = ladeJson<Record<string, LernzielEintrag[]>>(LERNZIEL_SCHLUESSEL, {})
/** 0 = sicher, 1 = schwach. Ohne Daten ein mittlerer Wert, damit neue Lernziele nicht übergangen werden. */
function schwaecheVon(schuelerId: string, lernzielId: string): number {
  const liste = (lernzielStand[`${schuelerId}:${lernzielId}`] ?? []).slice(-8)
  if (liste.length === 0) return 0.3
  return schwaecheVonListe(liste)
}
function schwaecheVonListe(liste: LernzielEintrag[]): number {
  const punkte = liste.reduce((summe, x, i) => summe + (x.e === 'f' ? 1 : x.e === 'h' ? 0.5 : 0) * (1 + i / liste.length), 0)
  const gewicht = liste.reduce((summe, _, i) => summe + (1 + i / liste.length), 0)
  return punkte / gewicht
}

/* Die letzten Antworten eines Kindes pro Thema (richtig = true). Wird im Browser gemerkt. */
const ANTWORTEN_SCHLUESSEL = 'sidequests-test-antworten'
const letzteAntworten = ladeJson<Record<string, boolean[]>>(ANTWORTEN_SCHLUESSEL, {})
function sicherheitVon(schuelerId: string, themaIds: Set<string>): Sicherheit {
  const liste = [...themaIds].flatMap((t) => letzteAntworten[`${schuelerId}:${t}`] ?? []).slice(-10)
  if (liste.length < 4) return 'normal'
  const quote = liste.filter(Boolean).length / liste.length
  return quote < 0.6 ? 'unsicher' : quote > 0.85 ? 'stark' : 'normal'
}

/** Antworten durchmischen, wenn die Aufgabe es erlaubt. Die richtige Antwort wird mitgeführt. */
/** Zufallszahlen, die bei gleicher Startzahl immer gleich sind (Live-Duell: beide Kinder bekommen dieselben Aufgaben) */
function zufallAusSeed(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Aufgaben für ein Live-Duell: unabhängig vom Kind, nur vom Pool und der Startzahl abhängig. Verschiedene Aufgabenarten zuerst, leichte vor schweren. */
export function aufgabenFuerDuell(pool: Aufgabe[], anzahl: number, seed: number): Aufgabe[] {
  const zufall = zufallAusSeed(seed)
  const sortiert = [...pool].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  for (let i = sortiert.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1))
    ;[sortiert[i], sortiert[j]] = [sortiert[j], sortiert[i]]
  }
  const art = (a: Aufgabe) => a.rechenart ?? a.vorlage ?? a.themaId
  const genommen: Aufgabe[] = []
  const arten = new Set<string>()
  for (const a of sortiert) {
    if (genommen.length >= anzahl) break
    if (!arten.has(art(a))) { arten.add(art(a)); genommen.push(a) }
  }
  for (const a of sortiert) {
    if (genommen.length >= anzahl) break
    if (!genommen.includes(a) && ohneGleiche([a], genommen).length) genommen.push(a)
  }
  /* Leicht vor schwer (sort ist stabil: gleiche Stufen bleiben in der gewürfelten Reihenfolge) */
  return genommen.sort((a, b) => a.stufe - b.stufe)
}

function mischeAntworten(a: Aufgabe): Aufgabe {
  if (!a.mischen) return a
  const reihenfolge = mische(a.antworten.map((_, i) => i))
  return { ...a, antworten: reihenfolge.map((i) => a.antworten[i]), richtig: reihenfolge.indexOf(a.richtig) }
}

function mische<T>(liste: T[]): T[] {
  const a = [...liste]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const ZULETZT_SCHLUESSEL = 'sidequests-test-zuletzt-1'
const zuletztStand = ladeJson<Record<string, ZuletztEintrag[]>>(ZULETZT_SCHLUESSEL, {})

export const dummyApi: Api = {
  /* Ohne Einträge zu Themen, die für das Kind inzwischen ausgeschaltet sind */
  getZuletzt: (schuelerId) => kopie((zuletztStand[schuelerId] ?? []).filter((z) => {
    /* Leere Einträge, die früher nach einem Live-Quiz entstanden sind: führen nirgends hin */
    if (!z.titel || z.id.includes('undefined')) return false
    const [art, fachOderLektion = '', ...rest] = z.id.split(':')
    return art === 'lektion' ? !fuerKindAusgeblendet(schuelerId, LEKTIONEN.find((l) => l.id === fachOderLektion)?.themaId ?? '', undefined, 'lernen') : !fuerKindAusgeblendet(schuelerId, rest.join(':'))
  })),
  merkeZuletzt: (schuelerId, eintrag) => {
    zuletztStand[schuelerId] = zuletztErgaenzen(zuletztStand[schuelerId] ?? [], { ...eintrag, zeit: Date.now() })
    speichereJson(ZULETZT_SCHLUESSEL, zuletztStand)
    return Promise.resolve()
  },
  getLektionen: (fachId, themaId) => kopie(LEKTIONEN.filter((l) => l.fachId === fachId && l.themaId === themaId)),
  getLektionLaeufe: (schuelerId) => kopie(Object.values(lektionStand).filter((l) => l.schuelerId === schuelerId && !istAlterStand(l))),
  speichereLektionLauf: (lauf) => {
    lektionStand[`${lauf.schuelerId}:${lauf.lektionId}:${lauf.niveau}`] = JSON.parse(JSON.stringify(lauf)) as LektionLauf
    speichereJson(LEKTION_SCHLUESSEL, lektionStand)
    return Promise.resolve()
  },
  getLektion: (lektionId) => kopie(LEKTIONEN.find((l) => l.id === lektionId) ?? null),
  getKlassen: () => kopie(klassen),
  getSchueler: (klasseId) => kopie(schueler.filter((s) => s.klasseId === klasseId)),
  getFaecher: () => kopie(faecher),
  getThemen: (fachId) => kopie(themen.filter((t) => t.fachId === fachId)),
  getFortschritt: (klasseId, fachId) => {
    const fachThemen = themen.filter((t) => t.fachId === fachId)
    const liste = schueler
      .filter((s) => s.klasseId === klasseId)
      .flatMap((s) => fachThemen.map((t) => erzeugeFortschritt(s, t)))
    return kopie(liste)
  },
  getSchuelerDetail: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s) return kopie(null)
    return kopie({ schueler: s, fortschritt: themen.map((t) => erzeugeFortschritt(s, t)) })
  },
  getBeispielKinder: () =>
    kopie([
      { id: '8', titel: 'Neu angemeldet', beschreibung: 'Alles bei null, jedes Mal neu' },
      { id: '9', titel: 'Anfänger', beschreibung: 'Wenig Coins, erste Ränge' },
      { id: '7', titel: 'Profi', beschreibung: 'Viele Coins, hoher Rang' },
      { id: 'lehrperson', titel: 'Lehrperson', beschreibung: 'Alles offen, Lösungen eintragen' },
    ]),
  getSchuelerKurse: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    return kopie(s ? erzeugeKurse(s) : [])
  },
  getSchuelerFach: (schuelerId, fachId, bereich) => {
    const s = schueler.find((x) => x.id === schuelerId)
    return kopie(s ? erzeugeFach(s, fachId, bereich) : null)
  },
  getSchuelerStart: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    return kopie(s ? erzeugeStart(s) : null)
  },
  getRangliste: (schuelerId, zeitraum, ansicht) => {
    const s = schueler.find((x) => x.id === schuelerId)
    return kopie(s ? erzeugeRangliste(s, zeitraum, ansicht) : null)
  },
  getAufgabenZurPruefung: (vorlage, gemischt) => kopie(aufgabenPool.filter((a) => (a.vorlage ?? a.themaId) === vorlage).map((a) => (gemischt ? mischeAntworten(a) : a))),
  getAufgabenTypen: () => {
    const typen = new Map<string, AufgabenTyp>()
    for (const a of aufgabenPool) {
      const v = a.vorlage ?? a.themaId
      const t = typen.get(v)
      const s = (a.schwierigkeit ?? 2) - 1
      if (t) {
        t.anzahl += 1
        t.proSchwierigkeit[s] += 1
      } else {
        const thema = themen.find((t) => t.id === a.themaId)
        const fachId = thema?.fachId ?? 'mathe'
        typen.set(v, { proSchwierigkeit: [s === 0 ? 1 : 0, s === 1 ? 1 : 0, s === 2 ? 1 : 0], vorlage: v, name: vorlagenNamen[v] ?? v, lernziel: lernzielVon(a.vorlage)?.name ?? null, anzahl: 1, stufe: a.stufe, fachId, fachName: faecher.find((f) => f.id === fachId)?.name ?? fachId, themaId: a.themaId, themaName: thema?.name ?? a.themaId, ohneLevel: a.ohneLevel })
      }
    }
    /* Kurse und Themen in derselben Reihenfolge wie in den Kursen */
    const platz = new Map(themen.map((t, i) => [t.id, i]))
    return kopie([...typen.values()].sort((a, b) => (platz.get(a.themaId) ?? themen.length) - (platz.get(b.themaId) ?? themen.length)))
  },
  getLernzielUebersicht: (schuelerId, fachId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    const fach = s ? erzeugeFach(s, fachId) : null
    if (!s || !fach) return kopie(null)
    /* Der Vorrat ist gross: nur einmal durchgehen und die Vorlagen pro Thema sammeln */
    const vorlagen = new Map<string, Set<string>>(fach.themen.map((t) => [t.themaId, new Set()]))
    for (const a of aufgabenPool) if (!a.ohneLevel && a.vorlage) vorlagen.get(a.themaId)?.add(a.vorlage)
    const themenListe: UebersichtThema[] = fach.themen.map((t) => {
      const da = new Set([...vorlagen.get(t.themaId)!].map((v) => lernzielVon(v)?.id))
      return { themaId: t.themaId, name: t.name, ziele: LERNZIELE.filter((z) => da.has(z.id)).map((z) => ({ id: z.id, name: z.name })) }
    })
    return kopie({ fachId: fach.fachId, fachName: fach.name, farbe: fach.farbe, themen: themenListe })
  },
  getKlassenkameraden: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s) return kopie([])
    return kopie(schueler.filter((x) => x.klasseId === s.klasseId && x.id !== s.id).map((x) => ({ id: x.id, name: x.name, spielername: x.spielername, coins: x.coins, ausruestung: { figur: ausruestungVon(x.id).figur } })))
  },
  startDuellRunde: async (schuelerId, fachId, themaId, maxStufe, anzahl, seed) => {
    const s = schueler.find((x) => x.id === schuelerId)
    const basis = await dummyApi.startRunde(schuelerId, fachId, themaId, undefined, undefined, undefined, maxStufe)
    if (!s || !basis) return kopie(null)
    const pool = aufgabenPool.filter((a) => !fuerKindAusgeblendet(s.id, a.themaId, a.id) && a.themaId === themaId && !a.ohneLevel && a.stufe <= maxStufe)
    basis.aufgaben = aufgabenFuerDuell(pool, anzahl, seed).map(mischeAntworten)
    basis.vorrat = []
    basis.erklaerungPflicht = 'freiwillig'
    return kopie(basis)
  },
  coinsVerschoben: (schuelerId, delta) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s) return Promise.resolve(0)
    s.coins = Math.max(0, s.coins + delta)
    return Promise.resolve(s.coins)
  },
  startRunde: (schuelerId, fachId, themaId, nurVorlage, nurStufe, nurLernziele, nurBisStufe, vertiefenNiveau) => {
    const s = schueler.find((x) => x.id === schuelerId)
    /* «Vertiefen» gehört zu «Lernen» und bleibt offen, auch wenn das Thema bei Sidequests aus ist */
    const bereich: ThemaBereich = vertiefenNiveau || nurLernen(themaId) ? 'lernen' : 'sidequests'
    const fach = s ? erzeugeFach(s, fachId, bereich) : null
    if (!s || !fach) return kopie(null)
    const gewaehlt = fach.themen.find((t) => t.themaId === themaId)
    if (!gewaehlt) return kopie(null)
    const themaIds = new Set([themaId])
    const pool = aufgabenPool.filter((a) => !fuerKindAusgeblendet(s.id, a.themaId, a.id, bereich) && themaIds.has(a.themaId) && (nurVorlage || nurLernziele?.length || !a.ohneLevel) && (!nurVorlage || a.vorlage === nurVorlage) && (!nurStufe || a.stufe === nurStufe) && (!nurLernziele?.length || nurLernziele.some((z) => gehoertZu(a, z))) && (!nurBisStufe || a.stufe <= nurBisStufe) && (nurVorlage || nurStufe || nurLernziele?.length || a.stufe <= sterneMax(gewaehlt)))
    /* Eigene Kurse haben oft wenige Aufgaben: dort dürfen Aufgaben wiederkommen */
    const gesehen = nurVorlage || nurStufe || nurLernziele?.length || nurBisStufe || istEchterEigenerKurs(fachId) || echteBegleitThemen.has(themaId) ? new Set<string>() : (verwendet.get(s.id) ?? new Set<string>())
    // Beim Testen einer einzelnen Vorlage zählt deren Level, unabhängig vom Testkonto.
    const vorlagenStufe = nurVorlage && pool.every(a => a.stufe === pool[0]?.stufe) ? pool[0]?.stufe : undefined
    const stufe = nurStufe ?? vorlagenStufe ?? gewaehlt.stufe
    const grundRunde = themaId === 'm1' && !nurBisStufe && !nurLernziele?.length
    /* Beim Kopfrechnen kommen dieselben Rechnungen mit der Zeit wieder, das gehört zum Üben */
    const nurDiesesLevel = grundRunde || (themaId === KOPF_THEMA && !nurBisStufe && !nurLernziele?.length)
    /* Ein Thema, das noch nicht alle Level hat: Ohne eigene Aufgaben gibt es kein Level und damit keinen Stern (sonst gäbe es Stern 2 mit Aufgaben von Level 1) */
    const kommtBald = !nurVorlage && !nurLernziele?.length && !nurBisStufe && gewaehlt.sterne < MAX_STERNE && levelFehlt(themaId, stufe)
    const stufenPool = kommtBald ? [] : nurDiesesLevel ? pool.filter(a => a.stufe === stufe) : pool
    const frisch = stufenPool.filter(a => !gesehen.has(a.id))
    // Wenn eine Schwierigkeit fast ausgeschöpft ist, bleiben Aufgaben dieses Levels im Spiel.
    const kandidaten = [...frisch]
    if (nurDiesesLevel) {
      for (const grad of [1, 2, 3]) {
        if (frisch.filter(a => (a.schwierigkeit ?? 2) === grad).length < RUNDENLAENGE) {
          kandidaten.push(...stufenPool.filter(a => (a.schwierigkeit ?? 2) === grad && gesehen.has(a.id)))
        }
      }
    }
    const sicherheit = sicherheitVon(s.id, themaIds)
    /* Alle Sterne und die Woche ist vorbei: Bonusrunde mit Aufgaben aus allen Levels */
    const wartet = nurVorlage || nurStufe || nurLernziele?.length || nurBisStufe ? null : bonusTage(gewaehlt)
    const istBonus = wartet === 0
    const auswahl = istBonus ? { aufgaben: bonusAufgaben(pool, gesehen, RUNDENLAENGE), vorrat: [] } : vertiefenNiveau && nurLernziele?.length ? waehleVertiefen(pool, vertiefenNiveau, nurLernziele) : waehleAufgaben(kandidaten, nurBisStufe ? null : stufe, sicherheit, (id) => schwaecheVon(s.id, id))
    const runde: Runde = {
      fachId: fach.fachId,
      fachName: fach.name,
      themaName: nurVorlage ? (vorlagenNamen[nurVorlage] ?? nurVorlage).replace(/\s*\([^)]*\)\s*$/, '') : gewaehlt.name,
      farbe: fach.farbe,
      stufe,
      aufgaben: auswahl.aufgaben.map(mischeAntworten),
      vorrat: auswahl.vorrat.map(mischeAntworten),
      sicherheit,
      figur: darstellungVon(s.id).figur,
      hintergrund: darstellungVon(s.id).hintergrund,
      fortschritt: darstellungVon(s.id).fortschritt,
      effekt: darstellungVon(s.id).effekt,
      sound: darstellungVon(s.id).sound,
      coins: s.coins,
      sternAb: STERN_AB,
      hinweiseFrei: HINWEISE_FREI,
      erklaerungFaktor: einstellungFuer(s).erklaerungFaktor,
      erklaerungPflicht: einstellungFuer(s).erklaerungPflicht,
      erklaerungGesehen: [...(erklaerungGesehen[s.id] ?? [])],
      kommtBald,
      alleGeloest: !istBonus && stufenPool.length > 0 && kandidaten.length === 0,
      istMix: !!nurBisStufe,
      istBonus,
      bonusIn: wartet || undefined,
      sterneMax: sterneMax(gewaehlt),
      nurUebung: !istBonus && themaId === 'm1' && !nurBisStufe && (auswahl.aufgaben.length < RUNDENLAENGE
        || auswahl.aufgaben.some(a => a.stufe !== stufe)
        || auswahl.aufgaben.filter(a => a.schwierigkeit === 3).length < GRUND_SCHWERE_AUFGABEN),
    }
    return kopie(runde)
  },
  getLernzielInhalt: (lernzielId) => {
    const as = aufgabenPool.filter((a) => gehoertZu(a, lernzielId))
    const erklaerung: Erklaerung | null = as.length > 0 ? as[0].erklaerung : null
    return kopie({ aufgaben: as.length, erklaerung })
  },
  aufgabeBeantwortet: (schuelerId, aufgabeId, coins, richtig, hilfe = false, mehr = {}) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s) return Promise.resolve(0)
    /* Zählt für das Tagesziel der Flamme */
    if (richtig) markiereUebung(s)
    const aufgabe = aufgabenPool.find((a) => a.id === aufgabeId)
    const themaId = aufgabe?.themaId
    const ziel = lernzielVon(aufgabe?.vorlage)
    if (aufgabe && ziel) {
      const k = `${s.id}:${ziel.id}`
      const eintrag: LernzielEintrag = { e: !richtig ? 'f' : hilfe ? 'h' : 's', d: aufgabe.schwierigkeit ?? 2, t: Date.now() }
      lernzielStand[k] = [...(lernzielStand[k] ?? []), eintrag].slice(-12)
      speichereJson(LERNZIEL_SCHLUESSEL, lernzielStand)
    }
    if (themaId) {
      const schluessel = `${s.id}:${themaId}`
      letzteAntworten[schluessel] = [...(letzteAntworten[schluessel] ?? []), richtig].slice(-10)
      speichereJson(ANTWORTEN_SCHLUESSEL, letzteAntworten)
    }
    const menge = verwendet.get(s.id) ?? new Set<string>()
    menge.add(aufgabeId)
    verwendet.set(s.id, menge)
    speichereVerwendet()
    if (coins > 0) {
      s.coins += coins * boosterNutzen(boosterVon(s.id))
      speichereJson(BOOSTER_SCHLUESSEL, boosterStand)
    }
    if (!mehr.vertiefen) questsZaehlen(s, (z) => questAntwort(z, richtig, !mehr.zweiter, hilfe, themaId ?? ''))
    return Promise.resolve(s.coins)
  },
  getQuests: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s) return kopie(null)
    return kopie(s.id === ECHTES_KIND_ID && echteQuests !== undefined ? questsAusDb(echteQuests) : questTag(questsVon(s)))
  },
  getBooster: (schuelerId) => kopie(boosterVon(schuelerId)),
  starteBooster: (schuelerId, faktor) => {
    boosterStarten(boosterVon(schuelerId), faktor)
    speichereJson(BOOSTER_SCHLUESSEL, boosterStand)
    return kopie(boosterVon(schuelerId))
  },
  getTruhen: (schuelerId) => kopie((truhenStand[schuelerId] ?? []).filter((t) => !t.offen).map(({ id, art }) => ({ id, art }))),
  oeffneTruhe: async (schuelerId, truheId) => {
    await shopPreiseLaden()
    const s = schueler.find((x) => x.id === schuelerId)
    const truhe = truhenStand[schuelerId]?.find((t) => t.id === truheId && !t.offen)
    if (!s || !truhe) return null
    const besitz = besitzVon(schuelerId)
    const waren = KATALOG.filter((g) => g.quelle === 'shop' && g.seltenheit === 'gewoehnlich' && !besitz.includes(g.id))
    const inhalt = truheZiehen(truhe.art, waren)
    truhe.offen = true
    speichereJson(TRUHEN_SCHLUESSEL, truhenStand)
    s.coins += inhalt.coins
    if (inhalt.gegenstand) {
      gekauft[schuelerId] = [...(gekauft[schuelerId] ?? []), inhalt.gegenstand]
      speichereJson(GEKAUFT_SCHLUESSEL, gekauft)
    }
    const booster = truhe.art === 'gold' && Math.random() < BOOSTER_CHANCE && boosterDazu(schuelerId, 3) ? 3 : null
    return { ...inhalt, booster, kontostand: s.coins }
  },
  getFlamme: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    return kopie(s ? flammeVon(s) : null)
  },
  getLernzielStand: (schuelerId) =>
    kopie(
      LERNZIELE.map((z) => {
        const liste = (lernzielStand[`${schuelerId}:${z.id}`] ?? []).slice(-8)
        const koennen = liste.length === 0 ? null : Math.round((1 - schwaecheVonListe(liste)) * 100)
        /* Wie viele sichere Antworten bis zur nächsten Stufe (Fast sicher ab 50, Sicher ab 80)? */
        let naechste: number | null = null
        if (koennen !== null && koennen < 80) {
          const ziel = koennen < 50 ? 50 : 80
          let l = [...liste]
          for (let n = 1; n <= 8; n++) {
            l = [...l, { e: 's' } as (typeof liste)[number]].slice(-8)
            if (Math.round((1 - schwaecheVonListe(l)) * 100) >= ziel) { naechste = n; break }
          }
        }
        return {
          id: z.id,
          themaId: z.themaId ?? '',
          stufe: z.stufe ?? null,
          name: z.name,
          sicher: liste.filter((x) => x.e === 's').length,
          mitHilfe: liste.filter((x) => x.e === 'h').length,
          falsch: liste.filter((x) => x.e === 'f').length,
          koennen,
          naechste,
        }
      }),
    ),
  erklaerungVerstanden: (schuelerId, vorlage) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s) return Promise.resolve()
    const liste = erklaerungGesehen[s.id] ?? []
    if (!liste.includes(vorlage)) liste.push(vorlage)
    erklaerungGesehen[s.id] = liste
    speichereJson(GESEHEN_SCHLUESSEL, erklaerungGesehen)
    return Promise.resolve()
  },
  getKlassenEinstellung: (klasseId) => Promise.resolve(einstellungVon(klasseId)),
  setzeKlassenEinstellung: (klasseId, aenderung) => {
    klassenEinstellungen[klasseId] = { ...einstellungVon(klasseId), ...aenderung }
    speichereJson(KLASSE_SCHLUESSEL, klassenEinstellungen)
    return Promise.resolve(einstellungVon(klasseId))
  },
  setzeKindZurueck: (schuelerId) => {
    const s = schueler.find((x) => x.id === schuelerId)
    const anfang = anfangsWerte.get(schuelerId)
    if (s && anfang) Object.assign(s, anfang)
    verwendet.delete(schuelerId)
    speichereVerwendet()
    delete richtigProTag[schuelerId]
    speichereJson(TAGE_SCHLUESSEL, richtigProTag)
    delete truhenStand[schuelerId]
    speichereJson(TRUHEN_SCHLUESSEL, truhenStand)
    delete boosterStand[schuelerId]
    speichereJson(BOOSTER_SCHLUESSEL, boosterStand)
    delete questStand[schuelerId]
    speichereJson(QUEST_SCHLUESSEL, questStand)
    delete erklaerungGesehen[schuelerId]
    speichereJson(GESEHEN_SCHLUESSEL, erklaerungGesehen)
    for (const k of Object.keys(lektionStand)) if (k.startsWith(`${schuelerId}:`)) delete lektionStand[k]
    speichereJson(LEKTION_SCHLUESSEL, lektionStand)
    for (const k of Object.keys(letzteAntworten)) if (k.startsWith(`${schuelerId}:`)) delete letzteAntworten[k]
    speichereJson(ANTWORTEN_SCHLUESSEL, letzteAntworten)
    for (const k of Object.keys(lernzielStand)) if (k.startsWith(`${schuelerId}:`)) delete lernzielStand[k]
    speichereJson(LERNZIEL_SCHLUESSEL, lernzielStand)
    for (const k of [...ueberschreibungen.keys()]) if (k.startsWith(`${schuelerId}:`)) ueberschreibungen.delete(k)
    delete ausruestungen[schuelerId]
    speichereJson(AUSRUESTUNG_SCHLUESSEL, ausruestungen)
    delete gekauft[schuelerId]
    speichereJson(GEKAUFT_SCHLUESSEL, gekauft)
    delete zuletztStand[schuelerId]
    speichereJson(ZULETZT_SCHLUESSEL, zuletztStand)
    return Promise.resolve()
  },
  getGarderobe: (schuelerId) => {
    const stand: GarderobeStand = { ausruestung: ausruestungVon(schuelerId), besitz: besitzVon(schuelerId) }
    return Promise.resolve(kopie(stand))
  },
  ruesteAus: (schuelerId, kategorie, gegenstandId) => {
    const g = gegenstandVon(gegenstandId)
    if (kategorie === 'rang' && rangAusId(gegenstandId)) {
      ausruestungen[schuelerId] = { ...ausruestungen[schuelerId], rang: gegenstandId }
      speichereJson(AUSRUESTUNG_SCHLUESSEL, ausruestungen)
      return Promise.resolve(kopie(ausruestungVon(schuelerId)))
    }
    if (!g || g.kategorie !== kategorie || !besitzVon(schuelerId).includes(g.id)) return Promise.resolve(null)
    ausruestungen[schuelerId] = { ...ausruestungen[schuelerId], [kategorie]: g.id }
    speichereJson(AUSRUESTUNG_SCHLUESSEL, ausruestungen)
    return Promise.resolve(kopie(ausruestungVon(schuelerId)))
  },
  /* Beispiel-Kinder haben ihre Figur schon; die Wahl gibt es nur bei echten Kindern */
  getStartfigurOffen: async () => false,
  waehleStartfigur: async () => null,
  setzeAusruestungZurueck: (schuelerId) => {
    delete ausruestungen[schuelerId]
    speichereJson(AUSRUESTUNG_SCHLUESSEL, ausruestungen)
    return Promise.resolve(kopie(ausruestungVon(schuelerId)))
  },
  setzeVerlaufZurueck: () => {
    verwendet.clear()
    speichereVerwendet()
    for (const k of Object.keys(letzteAntworten)) delete letzteAntworten[k]
    speichereJson(ANTWORTEN_SCHLUESSEL, letzteAntworten)
    for (const k of Object.keys(lernzielStand)) delete lernzielStand[k]
    speichereJson(LERNZIEL_SCHLUESSEL, lernzielStand)
    for (const k of Object.keys(erklaerungGesehen)) delete erklaerungGesehen[k]
    speichereJson(GESEHEN_SCHLUESSEL, erklaerungGesehen)
    for (const k of Object.keys(zuletztStand)) delete zuletztStand[k]
    speichereJson(ZULETZT_SCHLUESSEL, zuletztStand)
    /* Auch die Lektionen: Stand, Stationen und Zahlen beginnen wieder wie bei einem neuen Kind */
    for (const k of Object.keys(lektionStand)) delete lektionStand[k]
    speichereJson(LEKTION_SCHLUESSEL, lektionStand)
    return Promise.resolve()
  },
  kaufeGegenstand: async (schuelerId, gegenstandId, gratis = false) => {
    await shopPreiseLaden()
    const s = schueler.find((x) => x.id === schuelerId)
    const g = gegenstandVon(gegenstandId)
    if (!s || !g || g.quelle === 'basis' || besitzVon(schuelerId).includes(g.id)) return null
    const preis = preisVon(g)
    if (!gratis && (preis === null || s.coins < preis)) return null
    if (!gratis && preis !== null) s.coins -= preis
    gekauft[schuelerId] = [...(gekauft[schuelerId] ?? []), g.id]
    speichereJson(GEKAUFT_SCHLUESSEL, gekauft)
    return { coins: s.coins, besitz: besitzVon(schuelerId) }
  },
  kaufeHinweis: (schuelerId, preis) => {
    const s = schueler.find((x) => x.id === schuelerId)
    if (!s || s.coins < preis) return Promise.resolve(null)
    s.coins -= preis
    return Promise.resolve(s.coins)
  },
  beendeRunde: (schuelerId, fachId, themaId, richtig, gesamt, coins, hinweise, nachtraeglich, _fehler, testStufe) => {
    const s = schueler.find((x) => x.id === schuelerId)!
    const prozent = gesamt === 0 ? 0 : Math.round((richtig / gesamt) * 100)
    const ergebnis: RundenErgebnis = { richtig, gesamt, prozent, coins, hinweise, nachtraeglich, stern: false, neueStufe: null, neuerRang: null, neueAbzeichen: [] }
    const abzeichenVorher = abzeichenFuer(s).map((a) => a.id)
    questsZaehlen(s, (z) => questRunde(z, richtig, gesamt))
    const fertig = () => {
      ergebnis.neueAbzeichen = abzeichenFuer(s).filter((a) => !abzeichenVorher.includes(a.id))
      return Promise.resolve(ergebnis)
    }
    const thema = themenStand(s, fachId).find((t) => t.themaId === themaId)
    if (!thema) return fertig()
    /* «Als Kind lösen» mit einem anderen Level als dem des Kindes: Das nächste Level zählt ab dem gespielten, der Stand bleibt */
    if (testStufe && testStufe !== thema.stufe) {
      ergebnis.nurTest = true
      if (prozent >= STERN_AB && nachtraeglich === 0 && hinweise <= HINWEISE_FREI) {
        ergebnis.stern = true
        ergebnis.neueStufe = Math.min(MAX_STERNE, testStufe + 1) as Stufe
        ergebnis.levelFehlt = testStufe < MAX_STERNE && levelFehlt(themaId, testStufe + 1)
      }
      return fertig()
    }
    const rangVorher = rangAusThemen(themenStand(s, fachId))
    /* Stern nur, wenn alle Aufgaben gleich beim ersten Versuch richtig waren */
    if (prozent >= STERN_AB && nachtraeglich === 0 && hinweise <= HINWEISE_FREI && thema.sterne < sterneMax(thema)) {
      const sterne = thema.sterne + 1
      const neu: ThemaStand = { ...thema, sterne, stufe: Math.min(sterneMax(thema), sterne + 1) as Stufe, prozent: sterne >= sterneMax(thema) ? 100 : 0, ...(sterne >= sterneMax(thema) ? { bonusAb: tagPlus(heuteSchweiz(), BONUS_TAGE) } : {}) }
      ueberschreibungen.set(`${s.id}:${thema.themaId}`, neu)
      s.sterne += 1
      ergebnis.stern = true
      ergebnis.neueStufe = neu.stufe
      ergebnis.levelFehlt = sterne < sterneMax(thema) && levelFehlt(thema.themaId, neu.stufe)
      const rangNachher = rangAusThemen(themenStand(s, fachId))
      if (rangNachher && rangNachher !== rangVorher) {
        const fach = faecher.find((f) => f.id === fachId)!
        ergebnis.neuerRang = { fachName: fach.id === 'mathe' ? 'Mathematik' : fach.name, rang: rangNachher }
      }
    } else if (prozent >= STERN_AB && nachtraeglich === 0 && hinweise <= HINWEISE_FREI && bonusTage(thema) === 0) {
      ueberschreibungen.set(`${s.id}:${thema.themaId}`, { ...thema, bonus: (thema.bonus ?? 0) + 1, bonusAb: tagPlus(heuteSchweiz(), BONUS_TAGE) })
      s.sterne += 1
      ergebnis.stern = true
      ergebnis.bonus = true
    } else if (thema.sterne < sterneMax(thema)) {
      ueberschreibungen.set(`${s.id}:${thema.themaId}`, { ...thema, prozent: Math.max(thema.prozent, Math.min(prozent, STERN_AB - 1)) })
    }
    return fertig()
  },
}

/* ------------------------------------------------------------------
   Spielstand des echten Kindes: kommt aus der Datenbank (siehe echtesKind.ts).
   Hier wird er in die Beispieldaten des Kindes «Neu angemeldet» gelegt und wieder herausgelesen.
------------------------------------------------------------------ */

/** Teile des Lernstands, wie sie in der Datenbank heissen */
export type LernstandTeil = 'zuletzt' | 'lektionen' | 'lernziele' | 'antworten' | 'verwendet' | 'gesehen'

export interface EchterSpielstand {
  coins: number
  besitz: string[]
  ausruestung: Partial<Ausruestung>
  lernstand: Partial<Record<LernstandTeil, unknown>>
  einstellung: KlassenEinstellung
  flamme?: unknown
  quests?: unknown
}

/** Klassen-Einstellung des echten Kindes (null = keines angemeldet) */
let echteEinstellung: KlassenEinstellung | null = null
/** Einstellung «Handy» der Klasse des angemeldeten Kindes. Ohne echtes Kind (Vorschau der Lehrperson): aus. */
export const handyModusKind = (): HandyModus => echteEinstellung?.handyModus ?? 'aus'
const einstellungFuer = (s: Schueler): KlassenEinstellung =>
  s.id === ECHTES_KIND_ID && echteEinstellung ? echteEinstellung : einstellungVon(s.klasseId)

const PRAEFIX = `${ECHTES_KIND_ID}:`
/** Einträge «8:…» aus einer Sammlung als Objekt ohne Vorsilbe */
const ohnePraefix = <T>(sammlung: Record<string, T>): Record<string, T> =>
  Object.fromEntries(Object.entries(sammlung).filter(([k]) => k.startsWith(PRAEFIX)).map(([k, v]) => [k.slice(PRAEFIX.length), v]))
/** Alle Einträge «8:…» einer Sammlung löschen und durch neue ersetzen */
function ersetzeMitPraefix<T>(sammlung: Record<string, T>, neu: Record<string, T>) {
  for (const k of Object.keys(sammlung)) if (k.startsWith(PRAEFIX)) delete sammlung[k]
  for (const [k, v] of Object.entries(neu)) sammlung[PRAEFIX + k] = v
}
const istObjekt = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const alsListe = <T>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : [])

/** Ein Teil des Lernstands des echten Kindes, so wie er gespeichert wird */
export function echterLernstand(teil: LernstandTeil): unknown {
  const id = ECHTES_KIND_ID
  switch (teil) {
    case 'zuletzt':
      return zuletztStand[id] ?? []
    case 'lektionen':
      return Object.values(lektionStand).filter((l) => l.schuelerId === id)
    case 'lernziele':
      return ohnePraefix(lernzielStand)
    case 'antworten':
      return ohnePraefix(letzteAntworten)
    case 'verwendet':
      return [...(verwendet.get(id) ?? [])].slice(-1500)
    case 'gesehen':
      return erklaerungGesehen[id] ?? []
  }
}

/** Spielstand aus der Datenbank übernehmen (beim Anmelden). Was fehlt, ist leer. */
export function echtenSpielstandSetzen(stand: EchterSpielstand) {
  const id = ECHTES_KIND_ID
  const kind = schueler.find((x) => x.id === id)
  const l = stand.lernstand
  if (kind) {
    kind.coins = stand.coins
    kind.serie = 0
  }
  gekauft[id] = [...stand.besitz]
  speichereJson(GEKAUFT_SCHLUESSEL, gekauft)
  ausruestungen[id] = { ...stand.ausruestung }
  speichereJson(AUSRUESTUNG_SCHLUESSEL, ausruestungen)
  zuletztStand[id] = alsListe<ZuletztEintrag>(l.zuletzt)
  speichereJson(ZULETZT_SCHLUESSEL, zuletztStand)
  for (const k of Object.keys(lektionStand)) if (k.startsWith(PRAEFIX)) delete lektionStand[k]
  for (const lauf of alsListe<LektionLauf>(l.lektionen)) lektionStand[`${id}:${lauf.lektionId}:${lauf.niveau}`] = { ...lauf, schuelerId: id }
  speichereJson(LEKTION_SCHLUESSEL, lektionStand)
  ersetzeMitPraefix(lernzielStand, istObjekt(l.lernziele) ? (l.lernziele as Record<string, LernzielEintrag[]>) : {})
  speichereJson(LERNZIEL_SCHLUESSEL, lernzielStand)
  ersetzeMitPraefix(letzteAntworten, istObjekt(l.antworten) ? (l.antworten as Record<string, boolean[]>) : {})
  speichereJson(ANTWORTEN_SCHLUESSEL, letzteAntworten)
  verwendet.set(id, new Set(alsListe<string>(l.verwendet)))
  speichereVerwendet()
  erklaerungGesehen[id] = alsListe<string>(l.gesehen)
  speichereJson(GESEHEN_SCHLUESSEL, erklaerungGesehen)
  echteFlamme = stand.flamme ?? {}
  echteQuests = stand.quests ?? null
  echteEinstellung = { ...stand.einstellung }
}

/** Aktuelle Coins des echten Kindes */
export const echteCoins = (): number => schueler.find((x) => x.id === ECHTES_KIND_ID)?.coins ?? 0

/** Coins und Besitz des echten Kindes nach einer Antwort der Datenbank */
export function echteCoinsSetzen(coins: number, besitz?: string[]) {
  const kind = schueler.find((x) => x.id === ECHTES_KIND_ID)
  if (kind) kind.coins = coins
  if (besitz) {
    gekauft[ECHTES_KIND_ID] = [...besitz]
    speichereJson(GEKAUFT_SCHLUESSEL, gekauft)
  }
}

/** Ausrüstung des echten Kindes, wie sie die Datenbank gespeichert hat */
export function echteAusruestungSetzen(ausruestung: Partial<Ausruestung>) {
  ausruestungen[ECHTES_KIND_ID] = { ...ausruestung }
  speichereJson(AUSRUESTUNG_SCHLUESSEL, ausruestungen)
}

/** Echtes Kind abgemeldet: nichts von seinem Spielstand bleibt im Browser */
function echtenSpielstandEntfernen() {
  echteEinstellung = null
  echtenSpielstandSetzen({ coins: 0, besitz: [], ausruestung: {}, lernstand: {}, einstellung: STANDARD_EINSTELLUNG })
  echteEinstellung = null
  echteFlamme = null
  echteQuests = undefined
  const anfang = anfangsWerte.get(ECHTES_KIND_ID)
  const kind = schueler.find((x) => x.id === ECHTES_KIND_ID)
  if (kind && anfang) {
    kind.coins = anfang.coins
    kind.serie = anfang.serie
  }
}
