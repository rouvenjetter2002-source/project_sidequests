<script setup lang="ts">
import {chatKontrolle,chatOffen} from '../composables/chat'
/* Eine Lektion (Modus «Lernen»), neue Fassung: Schritte mit Stationen (Erklärung zum Mitmachen, Aufgaben mit mehreren Teilen) und die Lernkontrolle.
   Keine Coins, keine Sterne, Hinweise sind gratis. Alle Zahlen hängen vom Kind ab (Platz in der Klasse). */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, zielHatVorlagen, zielName, NIVEAUS, farbKlasse, farbStil, type Lektion, type KontrolleAntwort, type LektionLauf, type Niveau, type TeileStand, type SchuelerFach } from '../api'
import { ICH_KANN } from '../api/lernenKontrolle'
import { klassenKind, type KontrollAufgabe, type Seeds, type Station } from '../api/lernenL1'
import { lektionKontrolle, lektionSchritte, lektionSeedsFuerPlatz } from '../api/lektionSchritte'
import { kontrolleDauerText, lektionDauerText, schrittDauerText } from '../api/lernDauer'
import { lehrpersonModus, testSchuelerId } from '../composables/testSchueler'
import ErklaerungsKarten from '../components/schueler/ErklaerungsKarten.vue'
import TermText from '../components/schueler/TermText.vue'
import ZuwachsStation from '../components/schueler/ZuwachsStation.vue'
import RegelStation from '../components/schueler/RegelStation.vue'
import PreisschildStation from '../components/schueler/PreisschildStation.vue'
import DoppeltStation from '../components/schueler/DoppeltStation.vue'
import ZettelStation from '../components/schueler/ZettelStation.vue'
import TurmStation from '../components/schueler/TurmStation.vue'
import SchilderStation from '../components/schueler/SchilderStation.vue'
import AngebotStation from '../components/schueler/AngebotStation.vue'
import KundenStation from '../components/schueler/KundenStation.vue'
import RueckmaschineStation from '../components/schueler/RueckmaschineStation.vue'
import BudgetStation from '../components/schueler/BudgetStation.vue'
import TermPasstStation from '../components/schueler/TermPasstStation.vue'
import ZweiStaendeStation from '../components/schueler/ZweiStaendeStation.vue'
import KipppunktStation from '../components/schueler/KipppunktStation.vue'
import LaengeStation from '../components/schueler/LaengeStation.vue'
import LatteStation from '../components/schueler/LatteStation.vue'
import RahmenStation from '../components/schueler/RahmenStation.vue'
import ZweiLattenStation from '../components/schueler/ZweiLattenStation.vue'
import GegenStation from '../components/schueler/GegenStation.vue'
import PaareStation from '../components/schueler/PaareStation.vue'
import FigurStation from '../components/schueler/FigurStation.vue'
import KlammerStation from '../components/schueler/KlammerStation.vue'
import BruchStation from '../components/schueler/BruchStation.vue'
import SatzStation from '../components/schueler/SatzStation.vue'
import RaumStation from '../components/schueler/RaumStation.vue'
import UmstellStation from '../components/schueler/UmstellStation.vue'
import PotenzStation from '../components/schueler/PotenzStation.vue'
import FelderStation from '../components/schueler/FelderStation.vue'
import EigenTermStation from '../components/schueler/EigenTermStation.vue'
import SortierStation from '../components/schueler/SortierStation.vue'
import SaegeStation from '../components/schueler/SaegeStation.vue'
import RechenwegStation from '../components/schueler/RechenwegStation.vue'
import MauerStation from '../components/schueler/MauerStation.vue'
import TabelleStation from '../components/schueler/TabelleStation.vue'
import FolgeStation from '../components/schueler/FolgeStation.vue'
import TermStation from '../components/schueler/TermStation.vue'
import SprungStation from '../components/schueler/SprungStation.vue'
import PaketStation from '../components/schueler/PaketStation.vue'
import PackenStation from '../components/schueler/PackenStation.vue'
import StimmtStation from '../components/schueler/StimmtStation.vue'
import BeetStation from '../components/schueler/BeetStation.vue'
import GartenStation from '../components/schueler/GartenStation.vue'
import RandStation from '../components/schueler/RandStation.vue'
import ZerlegStation from '../components/schueler/ZerlegStation.vue'
import VerbindeStation from '../components/schueler/VerbindeStation.vue'
import TrickStation from '../components/schueler/TrickStation.vue'
import LegenStation from '../components/schueler/LegenStation.vue'
import TrickBauStation from '../components/schueler/TrickBauStation.vue'
import BeweisStation from '../components/schueler/BeweisStation.vue'
import TuchStation from '../components/schueler/TuchStation.vue'
import RatStation from '../components/schueler/RatStation.vue'
import TheorieStation from '../components/schueler/TheorieStation.vue'
import { leitStation } from '../api/lernenTheorie'
import KasseStation from '../components/schueler/KasseStation.vue'
import MaschineStation from '../components/schueler/MaschineStation.vue'
import AbschlussLeichtStation from '../components/schueler/AbschlussLeichtStation.vue'
import AbschlussStation from '../components/schueler/AbschlussStation.vue'
import EigeneReiheStation from '../components/schueler/EigeneReiheStation.vue'
import RueckwaertsStation from '../components/schueler/RueckwaertsStation.vue'
import FehlerStation from '../components/schueler/FehlerStation.vue'
import VorhersageStation from '../components/schueler/VorhersageStation.vue'
import BauenStation from '../components/schueler/BauenStation.vue'
import BeobachtenStation from '../components/schueler/BeobachtenStation.vue'
import LektionDossier from '../components/schueler/LektionDossier.vue'
import ZusammenfassungBlatt from '../components/schueler/ZusammenfassungBlatt.vue'
import { hatPlakatFuer } from '../api/plakatZiele'
import StatusSymbol from '../components/schueler/StatusSymbol.vue'
import TeileAufgabe from '../components/schueler/TeileAufgabe.vue'
import LernHilfe from '../components/schueler/LernHilfe.vue'
import LernPlakatSeite from '../components/schueler/LernPlakatSeite.vue'
import Krumen from '../components/schueler/Krumen.vue'
import type { Krume } from '../components/schueler/Krumen.vue'

type Ansicht = 'uebersicht' | 'station' | 'kontrolle' | 'ergebnis' | 'vertiefenWahl'
const route = useRoute()
const router = useRouter()
const lektion = ref<Lektion | null>(null)
const fach = ref<SchuelerFach | null>(null)
const lauf = ref<LektionLauf | null>(null)
const geladen = ref(false)
const ansicht = ref<Ansicht>('uebersicht')
chatKontrolle(ansicht)
const platz = ref<number | undefined>(undefined)
const klasse = ref<string | undefined>(undefined)

const lektionId = computed(() => String(route.params.lektionId))
const niveau = computed<Niveau | null>(() => {
  const n = String(route.params.niveau ?? '')
  return NIVEAUS.some((x) => x.id === n) ? (n as Niveau) : null
})
const niveauName = computed(() => NIVEAUS.find((x) => x.id === niveau.value)?.name ?? '')
const lernzielName = (id: string) => zielName(id) ?? id
const zielThema = computed(() => (lektion.value ? `/schueler/lektionen/${lektion.value.fachId}/${lektion.value.themaId}` : '/schueler/lernen'))
const kind = computed(() => testSchuelerId.value)
const samen = computed(() => lauf.value?.grundlageSamen ?? 1)
/** Die Stationen «Was verändert sich?» und «Die nächste Figur bauen» werden bei jedem Öffnen neu gewürfelt */
const wuerfel = () => Math.floor(Math.random() * 1e9) + 1
const seeds = ref<Seeds>({})
/** Kinder mit einem Platz in der Klasse bekommen garantiert andere Aufgaben als die anderen Kinder der Klasse */
const kindEff = computed(() => (platz.value !== undefined && klasse.value ? klassenKind(klasse.value) : kind.value))
const schritte = computed(() => lektionSchritte(lektionId.value, niveau.value ?? 'leicht', kindEff.value, samen.value, platz.value, klasse.value, seeds.value))
/** Eine Lektion in Arbeit hat noch keine Lernkontrolle */
const hatKontrolle = computed(() => kAufgaben.value.length > 0)
/** Zusammenfassungen gibt es bisher nur im Niveau «leicht» */
const hatZusammenfassungen = computed(() => true)
const kSamen = computed(() => lauf.value?.kontrolleSamen ?? 1)
const kAufgaben = computed<KontrollAufgabe[]>(() => lektionKontrolle(lektionId.value, niveau.value ?? 'leicht', kindEff.value, kSamen.value, platz.value, klasse.value))

const gesehen = computed(() => lauf.value?.gesehen ?? [])
/** Die Theorie gilt auch als gesehen, wenn das Kind im selben Schritt schon weiter ist */
const stationFertig = (s: Station) => gesehen.value.includes(`st-${s.id}`) || (!!s.theorie && !!schritte.value.find((x) => x.stationen[0].id === s.id)?.stationen.some((x) => gesehen.value.includes(`st-${x.id}`)))
const schrittFertig = (i: number) => schritte.value[i].stationen.every(stationFertig)
/** Ungefähre Dauer als Spanne. Was geschafft ist, zeigt keine Zeit mehr. */
const schrittDauer = (i: number) => schrittDauerText(lektionId.value, niveau.value ?? 'leicht', i, schritte.value[i].stationen.filter(stationFertig).length, schritte.value[i].stationen.length)
const alleSchritte = computed(() => schritte.value.every((_, i) => schrittFertig(i)))
const gesamtStationen = computed(() => schritte.value.reduce((a, s) => a + s.stationen.length, 0))
const fertigStationen = computed(() => schritte.value.reduce((a, s) => a + s.stationen.filter(stationFertig).length, 0))
/** Wie viele Lernziele die Lernkontrolle schon gezeigt hat (steht auf der Kachel) */
/** Pro Lernziel eine Zeile: Haben mehrere Schritte dasselbe Lernziel, zählt es nur einmal */
const zielSchritte = computed(() => schritte.value.filter((s, i, a) => a.findIndex((x) => x.lernziel === s.lernziel) === i))
const lernzieleGut = computed(() => zielSchritte.value.filter((s) => lauf.value?.kontrolleErgebnis?.[s.lernziel] === 'gut').length)
const kontrolleGeschafft = computed(() => {
  const e = lauf.value?.kontrolleErgebnis
  return !!e && zielSchritte.value.every((s) => e[s.lernziel] === 'gut')
})
const prozent = computed(() => (hatKontrolle.value ? Math.round(((fertigStationen.value + (kontrolleGeschafft.value ? 1 : 0)) / (gesamtStationen.value + 1)) * 100) : Math.round((fertigStationen.value / gesamtStationen.value) * 100)))

const gesamtDauer = computed(() => lektionDauerText(lektionId.value, niveau.value ?? 'leicht', prozent.value))

async function speichern(neu: Partial<LektionLauf>) {
  if (!lauf.value) return
  lauf.value = { ...lauf.value, ...neu }
  lauf.value.prozent = prozent.value
  lauf.value.erledigt = hatKontrolle.value ? kontrolleGeschafft.value : alleSchritte.value
  await api.speichereLektionLauf(lauf.value)
}

/** Platz des Kindes in der Klasse (sortiert nach Nummer): so bekommt jedes Kind andere Zahlen */
/** Fassung der Stationen (siehe Zwischenstand) */
const STAND_FASSUNG = 2
async function platzLaden(k: string) {
  platz.value = undefined
  klasse.value = undefined
  try {
    for (const kl of await api.getKlassen()) {
      const l = (await api.getSchueler(kl.id)).map((s) => s.id).sort()
      const i = l.indexOf(k)
      if (i >= 0) { platz.value = i; klasse.value = kl.id; return }
    }
  } catch { /* ohne Klassenliste würfelt die Lektion nur nach dem Kind */ }
}

watch([lektionId, niveau, testSchuelerId], async ([id, n, k]) => {
  geladen.value = false
  lektion.value = await api.getLektion(id)
  fach.value = lektion.value ? await api.getSchuelerFach(k, lektion.value.fachId, 'lernen') : null
  /* Das Thema ist bei «Lernen» ausgeschaltet */
  if (fach.value && !fach.value.themen.some((t) => t.themaId === lektion.value?.themaId)) lektion.value = null
  if (lektion.value && (!n || lektion.value.ersetzt)) { router.replace(zielThema.value); return }
  if (lektion.value && n) {
    await platzLaden(k)
    const gespeichert = (await api.getLektionLaeufe(k)).find((x) => x.lektionId === id && x.niveau === n)
    lauf.value = { schuelerId: k, lektionId: id, niveau: n, checkin: 'offen', checkinErgebnis: {}, prozent: 0, erledigt: false, ...gespeichert, gesehen: gespeichert?.gesehen ?? [], stationStand: Object.fromEntries(Object.entries(gespeichert?.stationStand ?? {}).filter(([, x]) => x.fassung === STAND_FASSUNG)) }
    void api.merkeZuletzt(k, { id: `lektion:${id}`, titel: lektion.value.name, unter: `${fach.value?.name ?? ''} · Lernen`, farbe: fach.value?.farbe ?? 'gold', pfad: `/schueler/lektion/${id}/${n}` })
    ansicht.value = route.query.vertiefen === '1' ? 'vertiefenWahl' : 'uebersicht'
    /* Lehrperson: ?schritt=2 springt direkt in diesen Schritt (derselbe Weg wie bei den Kindern) */
    if (lehrpersonModus.value && route.query.schritt) oeffneSchritt(Math.max(0, Math.min(schritte.value.length - 1, Number(route.query.schritt ?? 1) - 1)))
  }
  geladen.value = true
}, { immediate: true })

const thema = computed(() => fach.value?.themen.find((t) => t.themaId === lektion.value?.themaId) ?? null)
const weg = computed<Krume[]>(() => {
  const l = lektion.value
  const f = fach.value
  if (!l || !f) return [{ name: 'Lernen', ziel: '/schueler/lernen' }]
  const kopf: Krume[] = [{ name: 'Lernen', ziel: '/schueler/lernen' }, { name: f.name, ziel: '/schueler/lernen' }, { name: thema.value?.name ?? 'Thema', ziel: zielThema.value }]
  if (ansicht.value === 'uebersicht') return [...kopf, { name: l.name }]
  return [...kopf, { name: l.name, klick: () => { ansicht.value = 'uebersicht' } }, { name: ansicht.value === 'station' ? schritte.value[schrittNr.value].titel : ansicht.value === 'vertiefenWahl' ? 'Vertiefen' : 'Lernkontrolle' }]
})

/* ---------- Stationen ---------- */
const schrittNr = ref(0)
const stationNr = ref(0)
const station = computed<Station>(() => schritte.value[schrittNr.value].stationen[stationNr.value])
/** Jeder Schritt läuft gleich ab: Theorie, Erarbeiten, Üben */
const PHASEN = [['theorie', 'Theorie'], ['erarbeiten', 'Erarbeiten'], ['ueben', 'Üben']] as const
const phasen = computed(() => PHASEN.map(([id, name]) => ({ name, stationen: schritte.value[schrittNr.value].stationen.map((st, i) => ({ st, i })).filter((x) => (x.st.phase ?? 'ueben') === id) })).filter((p) => p.stationen.length))
/** Die gerade offene Aufgabe (für «Richtige Antwort einsetzen» der Lehrperson) */
const aufgabeRef = ref<{ richtigEinsetzen: () => void } | null>(null)
const kontrolleRef = ref<{ richtigEinsetzen: () => void } | null>(null)
const ergebnis = ref<{ ok: boolean; hinweise: number } | null>(null)
/** Station, die gerade mit «Neue Aufgabe» neu begonnen wurde: Der alte Kasten «Geschafft» bleibt weg, bis sie fertig ist */
const neuBegonnen = ref<string | null>(null)
const key = ref(0)

/** Zufallszahlen für alle Stationen: eine angefangene Station behält ihre Aufgabe, alle anderen werden neu gewürfelt */
function seedsFuerSchritt(i: number): Seeds {
  const neu: Seeds = {}
  const platzSeeds = platz.value !== undefined && klasse.value ? lektionSeedsFuerPlatz(lektionId.value, niveau.value ?? 'leicht', klasse.value, platz.value) : {}
  const l = schritte.value[i].stationen
  /* Eine angefangene Theorie zeigt dieselbe Reihe wie die erste Station danach */
  const theorieStand = l[0].theorie ? lauf.value?.stationStand?.[l[0].id] : undefined
  for (const st of l) {
    if (st.theorie) continue
    const stand = lauf.value?.stationStand?.[st.id]
    const leit = leitStation(lektionId.value, st.id)
    neu[st.id] = stand ? stand.samen : (st.id === l[1].id ? theorieStand?.samen : undefined) ?? (leit ? neu[leit] : undefined) ?? platzSeeds[st.id] ?? wuerfel()
  }
  return neu
}
function oeffneSchritt(i: number) {
  seeds.value = seedsFuerSchritt(i)
  schrittNr.value = i
  const erste = schritte.value[i].stationen.findIndex((s) => !stationFertig(s))
  stationNr.value = erste < 0 ? 0 : erste
  ergebnis.value = null
  key.value += 1
  ansicht.value = 'station'
}
/* ---------- Zwischenstand der Station (wird laufend gespeichert) ---------- */
/** Ändern sich die Zahlen der Stationen, wird diese Nummer erhöht: Ein alter Zwischenstand passt dann nicht mehr zur Aufgabe, die Station beginnt neu (Konstante STAND_FASSUNG oben) */
let standZeit: number | undefined
function stationStandOhne(id: string) {
  const rest = { ...(lauf.value?.stationStand ?? {}) }
  delete rest[id]
  return rest
}
function loescheStand(id: string) {
  window.clearTimeout(standZeit)
  if (lauf.value?.stationStand?.[id]) void speichern({ stationStand: stationStandOhne(id) })
}
/** Merkt den Stand der offenen Station und speichert ihn kurz danach (nicht bei jedem Tastendruck) */
function standMerken(zustand: Record<string, unknown>) {
  if (!lauf.value) return
  const id = station.value.id
  lauf.value.stationStand = { ...(lauf.value.stationStand ?? {}), [id]: { samen: seeds.value[station.value.theorie ? schritte.value[schrittNr.value].stationen[1].id : id], zustand, fassung: STAND_FASSUNG } }
  window.clearTimeout(standZeit)
  standZeit = window.setTimeout(() => { void speichern({}) }, 500)
}
function standSofortSpeichern() {
  if (standZeit === undefined) return
  window.clearTimeout(standZeit)
  standZeit = undefined
  void speichern({})
}
onBeforeUnmount(standSofortSpeichern)
if (typeof window !== 'undefined') window.addEventListener('pagehide', standSofortSpeichern)
onBeforeUnmount(() => window.removeEventListener('pagehide', standSofortSpeichern))
async function stationAbgeschlossen() {
  if (!stationFertig(station.value)) await speichern({ gesehen: [...gesehen.value, `st-${station.value.id}`] })
}
async function erklaerungFertig() {
  await stationAbgeschlossen()
  naechste()
}
async function teileFertig(ok: boolean, hinweise: number) {
  neuBegonnen.value = null
  ergebnis.value = { ok, hinweise }
  if (lauf.value) {
    lauf.value.stationOk = { ...(lauf.value.stationOk ?? {}), [station.value.id]: ok }
    /* Für die Lehrperson: «war schwierig» bleibt stehen, auch wenn es nach dem Üben klappt */
    if (!ok) lauf.value.stationSchwer = { ...(lauf.value.stationSchwer ?? {}), [station.value.id]: true }
  }
  const schonFertig = stationFertig(station.value)
  await stationAbgeschlossen()
  if (schonFertig) await speichern({})
}
/** Nur die aktuelle Station wird neu gewürfelt und von vorn gemacht */
/** Das Kind übt mit neuen Zahlen (am Ende der Station oder mitten in der Station) */
function uebungGezaehlt() {
  if (!lauf.value) return
  const id = station.value.id
  lauf.value.stationUebungen = { ...(lauf.value.stationUebungen ?? {}), [id]: (lauf.value.stationUebungen?.[id] ?? 0) + 1 }
  void speichern({})
}
function neueAufgabe() {
  uebungGezaehlt()
  loescheStand(station.value.id)
  seeds.value = { ...seeds.value, [station.value.id]: wuerfel() }
  ergebnis.value = null
  neuBegonnen.value = station.value.id
  key.value += 1
}
function naechste() {
  ergebnis.value = null
  key.value += 1
  const s = schritte.value[schrittNr.value]
  if (stationNr.value < s.stationen.length - 1) { stationNr.value += 1; return }
  if (schrittNr.value < schritte.value.length - 1) { oeffneSchritt(schrittNr.value + 1); return }
  ansicht.value = 'uebersicht'
}
/** Nach vorne geht es nur bis zur ersten Station, die noch nicht gelöst ist; zurück jederzeit */
const hoechsteStation = computed(() => {
  const l = schritte.value[schrittNr.value]?.stationen ?? []
  const erste = l.findIndex((s) => !stationFertig(s))
  /* Die Lehrperson kann alle Stationen frei wählen */
  return lehrpersonModus.value || erste < 0 ? l.length - 1 : erste
})
function gehZuStation(i: number) {
  if (i === stationNr.value || i < 0 || i > hoechsteStation.value) return
  standSofortSpeichern()
  stationNr.value = i
  ergebnis.value = null
  key.value += 1
}
function zurueckStation() { gehZuStation(stationNr.value - 1) }
/** Anzeige «Geschafft» auch bei einer fertigen Station, die man erneut öffnet */
const rueck = computed(() => ergebnis.value ?? (stationFertig(station.value) && neuBegonnen.value !== station.value.id ? { ok: lauf.value?.stationOk?.[station.value.id] ?? true, hinweise: 0 } : null))

/* ---------- Lernkontrolle ---------- */
type KErgebnis = { lernziel: string; ok: boolean; richtig: number; gesamt: number; punkte: boolean[]; antworten?: KontrolleAntwort[] }
const kNr = ref(0)
const kErgebnisse = ref<KErgebnis[]>([])
const kFertigAufgabe = ref(false)
/* Jede neue Station und jede neue Ansicht beginnt oben. Auf dem Handy scrollt das Fenster, am Computer der Rahmen der Seite. */
watch([ansicht, schrittNr, stationNr, kNr], () => {
  window.scrollTo(0, 0)
  document.querySelector('.aussen')?.scrollTo(0, 0)
}, { flush: 'post' })
/** Stand der Aufgabe, die gerade offen ist (nach dem Wiederkommen), damit sie dort weitergeht */
const kStart = ref<TeileStand | undefined>(undefined)
const kAufgabe = computed(() => kAufgaben.value[kNr.value])
/** Spätere Fragen sind verdeckt (nur «Aufgabe 2» usw. als Kachel, wie in Schritt 1), bis sie dran sind. Muss derselbe Wert bleiben, solange die Aufgabe offen ist: Sonst setzt TeileAufgabe die Teile zurück */
const kTeile = computed(() => ({ teile: kAufgabe.value.teile, naechsteFragenVerbergen: true }))
/** Alles wird gespeichert: Wo das Kind steht, was es bisher richtig hatte und der Stand der offenen Aufgabe */
const kSpeichern = (teile?: TeileStand, nr = kNr.value) => speichern({ kontrolleLaeuft: true, kontrolleStand: { nr, ergebnisse: kErgebnisse.value.map((e) => ({ ...e, punkte: [...e.punkte], antworten: e.antworten ? [...e.antworten] : undefined })), ...(teile ? { teile } : {}) } })
/** Kachel «Kannst du alles?»: läuft eine Kontrolle, geht es dort weiter; ist eine fertig, kommt die Auswertung; sonst beginnt eine neue */
function kontrolleOeffnen() {
  const l = lauf.value
  if (!l) return
  if (l.kontrolleLaeuft && l.kontrolleStand) {
    kNr.value = l.kontrolleStand.nr
    kErgebnisse.value = l.kontrolleStand.ergebnisse.map((e) => ({ ...e, punkte: [...e.punkte], antworten: e.antworten ? [...e.antworten] : undefined }))
    kStart.value = l.kontrolleStand.teile
    kFertigAufgabe.value = false
    key.value += 1
    if (kNr.value >= kAufgaben.value.length) { void kAuswerten(); return }
    ansicht.value = 'kontrolle'
    return
  }
  if (l.kontrolleErgebnis && Object.keys(l.kontrolleErgebnis).length > 0) { ansicht.value = 'ergebnis'; return }
  void kontrolleStarten()
}
async function kontrolleStarten() {
  kNr.value = 0
  kErgebnisse.value = []
  kFertigAufgabe.value = false
  kStart.value = undefined
  key.value += 1
  ansicht.value = 'kontrolle'
  await kSpeichern()
}
function kTeileStand(stand: TeileStand) { void kSpeichern(stand) }
async function kTeileFertig(ok: boolean, _hinweise: number, _zweiter: boolean, richtig: number, gesamt: number, punkte: boolean[], antworten: { frage: string; gegeben: string; richtig: string; ok: boolean }[]) {
  kErgebnisse.value.push({ lernziel: kAufgabe.value.lernziel, ok, richtig, gesamt, punkte, antworten: antworten.map((f) => ({ ...f, station: kAufgabe.value.station })) })
  kFertigAufgabe.value = true
  /* Die nächste Aufgabe ist schon vorgemerkt: Wer jetzt aufhört, macht dort weiter */
  await kSpeichern(undefined, kNr.value + 1)
}
async function kWeiter() {
  /* Letzte Aufgabe: Sie bleibt stehen, bis die Auswertung da ist */
  if (kNr.value >= kAufgaben.value.length - 1) { await kAuswerten(); return }
  kFertigAufgabe.value = false
  kStart.value = undefined
  key.value += 1
  kNr.value += 1
}
/** Zählt nur, was richtig war (Hinweise kosten nichts): alles richtig = sicher, mindestens 60 % = fast sicher */
async function kAuswerten() {
  const erg: Record<string, 'gut' | 'fast' | 'noch'> = {}
  const zahlen: Record<string, { richtig: number; gesamt: number }> = {}
  const punkte: Record<string, boolean[]> = {}
  const antworten: Record<string, KontrolleAntwort[]> = {}
  for (const s of zielSchritte.value) {
    const l = kErgebnisse.value.filter((e) => e.lernziel === s.lernziel)
    const richtig = l.reduce((a, e) => a + e.richtig, 0)
    const gesamt = l.reduce((a, e) => a + e.gesamt, 0)
    zahlen[s.lernziel] = { richtig, gesamt }
    punkte[s.lernziel] = l.flatMap((e) => e.punkte)
    antworten[s.lernziel] = l.flatMap((e) => e.antworten ?? [])
    erg[s.lernziel] = gesamt > 0 && richtig === gesamt ? 'gut' : gesamt > 0 && richtig / gesamt >= 0.6 ? 'fast' : 'noch'
  }
  await speichern({ kontrolleErgebnis: erg, kontrolleZahlen: zahlen, kontrollePunkte: punkte, kontrolleVerlauf: antworten, kontrolleLaeuft: false, kontrolleStand: undefined })
  ansicht.value = 'ergebnis'
}
async function nochmal() {
  await speichern({ kontrolleSamen: kSamen.value + 1 })
  await kontrolleStarten()
}
/* ---------- Auswertung ---------- */
const WORT = ['kein', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht']
/** Ein Lernziel «sitzt», wenn bei seinen Fragen alles richtig war */
const sitzt = (lernziel: string) => lauf.value?.kontrolleErgebnis?.[lernziel] === 'gut'
const auswSatz = computed(() => {
  const gesamt = zielSchritte.value.length
  const n = zielSchritte.value.filter((s) => sitzt(s.lernziel)).length
  if (n === gesamt) return 'Das kannst du alles. Gut gemacht!'
  if (n === 0) return 'Das üben wir noch einmal. Tippe auf eine Zeile, dann siehst du, was falsch war.'
  return `${n === 1 ? 'Eines' : WORT[n][0].toUpperCase() + WORT[n].slice(1)} von ${WORT[gesamt]} Lernzielen hast du schon erreicht.`
})
const auswAntworten = (lernziel: string): KontrolleAntwort[] => lauf.value?.kontrolleVerlauf?.[lernziel] ?? []
/** Aufgeklappt sind zuerst die Lernziele, die noch nicht sitzen; ein Tipp klappt jedes Lernziel um */
const auswUmgeschaltet = ref<string[]>([])
const auswOffen = (lernziel: string) => !sitzt(lernziel) !== auswUmgeschaltet.value.includes(lernziel)
const auswUmschalten = (lernziel: string) => { auswUmgeschaltet.value = auswUmgeschaltet.value.includes(lernziel) ? auswUmgeschaltet.value.filter((x) => x !== lernziel) : [...auswUmgeschaltet.value, lernziel] }
/* ---------- Vertiefen: dieselben Aufgaben wie in Sidequests (nur dieses Lernziel), ohne Coins und Sterne ---------- */
/** Alle verschiedenen Lernziele dieser Lektion (für «Alle gemischt») */
/** Zu manchen Lernzielen gibt es noch keine Übungsaufgaben: Sie fehlen bei Vertiefen */
const hatAufgaben = (lz: string) => zielHatVorlagen(lz)
const vertiefenSchritte = computed(() => zielSchritte.value.filter((s) => hatAufgaben(s.lernziel)))
const alleZiele = computed(() => vertiefenSchritte.value.map((s) => s.lernziel))
function vertiefenOeffnen() { ansicht.value = 'vertiefenWahl' }
/** Öffnet die Aufgabenseite mit dem Vertiefen-Modus; «Beenden» führt hierher zurück */
function vertiefenStarten(lz: string) {
  const zurueck = `/schueler/lernen/${lektion.value?.id ?? route.params.lektionId}/${niveau.value ?? 'leicht'}?vertiefen=1`
  void router.push({ path: `/schueler/aufgabe/${lektion.value?.fachId ?? 'mathe'}/${lektion.value?.themaId ?? 'm6'}`, query: { ziele: lz, vertiefen: '1', niveau: niveau.value ?? 'leicht', zurueck } })
}
/** Die beiden bisherigen Lernplakate (mit Bildern, zum Blättern und Drucken) */
/** Hat der Schritt eine Theorie, ist sie sein Plakat */
/** Was beim nächsten Mal anders ist */
const inhaltName = computed(() => (lektion.value?.fachId === 'deutsch' ? 'Sätzen' : 'Zahlen'))
const hatBlatt = (lernziel: string) => hatPlakatFuer(lernziel) || schritte.value.some((s) => s.lernziel === lernziel && !!s.stationen[0].theorie)
/** Das Plakat steht neben der Aufgabe und bleibt bei der nächsten Station offen, bis das Kind es schliesst */
const plakatOffen = ref(false)
const plakatStation = computed(() => !station.value.theorie && hatBlatt(schritte.value[schrittNr.value].lernziel))
/** Breiter Bildschirm: Bild, Aufgabe und Plakat haben nebeneinander Platz. Sonst steht das Bild über der Aufgabe. */
const breit = window.matchMedia('(min-aspect-ratio: 185/100)')
const plakatPlatz = ref(breit.matches)
const breitNeu = () => { plakatPlatz.value = breit.matches }
breit.addEventListener('change', breitNeu)
onBeforeUnmount(() => breit.removeEventListener('change', breitNeu))
/** Lernkontrolle: die Plakate der Schritte mit diesem Lernziel (in Lektion 1 gehören zwei Schritte zum ersten Lernziel) */
const kPlakate = computed(() => { const l = schritte.value.filter((s) => s.lernziel === kAufgabe.value?.lernziel).map((s) => s.stationen[0].theorie); return l.length ? l : [undefined] })
const zusAlle = ref(false)
const zusOffen = ref<number[]>([])
const zusUmschalten = (i: number) => { zusOffen.value = zusOffen.value.includes(i) ? zusOffen.value.filter((x) => x !== i) : [...zusOffen.value, i] }
/** Der erste Schritt, der noch nicht fertig ist: Dort geht es weiter */
const naechsterSchritt = computed(() => schritte.value.findIndex((_, i) => !schrittFertig(i)))
const kachelKlasse = (i: number) => (schrittFertig(i) ? 'kachel--gut' : i === naechsterSchritt.value ? 'kachel--neu kachel--weiter' : 'kachel--neu')
</script>

<template>
  <div v-if="lektion && lauf" class="lek" :class="fach ? farbKlasse(fach.farbe) : ''" :style="fach ? farbStil(fach.farbe) : undefined">
    <Krumen kurz :weg="weg" />
    <!-- In Stationen und Lernkontrolle steht der Name der Lektion nur im Pfad: So bleibt mehr Platz für die Aufgabe -->
    <div v-if="ansicht !== 'station' && ansicht !== 'kontrolle'" class="lek__titelzeile">
      <h1 class="lek__titel">{{ lektion.name }}</h1>
      <span class="lek__niveau">{{ lektion.klasse }} · {{ niveauName }}<template v-if="ansicht === 'uebersicht' && gesamtDauer"> · {{ gesamtDauer }}</template></span>
    </div>

    <!-- Übersicht -->
    <template v-if="ansicht === 'uebersicht'">
      <section class="lek__seite">
        <div class="kacheln kacheln--lernen">
          <button v-for="(s, i) in schritte" :key="s.id" type="button" class="kachel" :class="kachelKlasse(i)" @click="oeffneSchritt(i)">
            <span class="kachel__art">Schritt {{ i + 1 }}</span>
            <span class="kachel__name">{{ s.titel }}</span>
            <span class="kachel__punkte" aria-hidden="true"><i v-for="st in s.stationen" :key="st.id" :class="{ an: stationFertig(st) }" /></span>
            <span class="kachel__status">
              <template v-if="schrittFertig(i)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> Geschafft</template>
              <template v-else>{{ s.stationen.filter(stationFertig).length }} von {{ s.stationen.length }} Stationen<template v-if="schrittDauer(i)"> · {{ schrittDauer(i) }}</template></template>
            </span>
            <span v-if="i === naechsterSchritt && !schrittFertig(i)" class="stein-knopf kachel__los">{{ s.stationen.some(stationFertig) ? 'Weiter' : 'Los' }}</span>
          </button>
          <button v-if="hatKontrolle" type="button" class="kachel" :class="[kontrolleGeschafft ? 'kachel--gut' : lauf.kontrolleErgebnis && !lauf.kontrolleLaeuft ? 'kachel--teil' : 'kachel--neu', { 'kachel--weiter': alleSchritte && !kontrolleGeschafft, 'kachel--gesperrt': !alleSchritte && !lehrpersonModus }]" :disabled="!alleSchritte && !lehrpersonModus" @click="kontrolleOeffnen">
            <span class="kachel__art">Lernkontrolle</span>
            <span class="kachel__name">Kannst du alles?</span>
            <span v-if="lauf.kontrolleErgebnis && !lauf.kontrolleLaeuft" class="kachel__punkte" aria-hidden="true"><i v-for="s in zielSchritte" :key="s.lernziel" :class="{ an: sitzt(s.lernziel) }" /></span>
            <span class="kachel__status"><svg v-if="kontrolleGeschafft" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{{ lauf.kontrolleLaeuft ? 'Weitermachen' : lauf.kontrolleErgebnis ? (kontrolleGeschafft ? 'Alles geschafft' : `${lernzieleGut} von ${zielSchritte.length} Lernzielen erreicht`) : !alleSchritte ? 'Zuerst alle Schritte machen' : 'Hier geht es weiter' }}<template v-if="!lauf.kontrolleLaeuft && !lauf.kontrolleErgebnis"> · {{ kontrolleDauerText(lektionId, niveau ?? 'leicht') }}</template></span>
          </button>
          <button v-if="hatKontrolle && lauf.kontrolleErgebnis" type="button" class="kachel kachel--neu" @click="vertiefenOeffnen">
            <span class="kachel__art">Zusätzliche Übungen</span>
            <span class="kachel__name">Vertiefen</span>
            <span class="kachel__status">Gezielt üben</span>
          </button>
        </div>
      </section>

    </template>

    <!-- Station -->
    <template v-else-if="ansicht === 'station'">
      <section class="lek__seite lek__seite--station" :class="{ 'lek__seite--plakat': plakatOffen && plakatStation, 'lek__seite--eng': !plakatPlatz || chatOffen }">
        <div class="lek__kopf">
        <h2>{{ station.titel }}</h2>
        <div class="lek__phasen">
          <div v-for="ph in phasen" :key="ph.name" class="lek__phase" :class="{ 'lek__phase--jetzt': ph.stationen.some((x) => x.i === stationNr) }">
            <span class="lek__phasenname">{{ ph.name }}</span>
            <ol class="lek__punkte" :aria-label="`${ph.name}, Station ${stationNr + 1} von ${schritte[schrittNr].stationen.length}`">
              <li v-for="{ st, i } in ph.stationen" :key="st.id">
                <button type="button" class="lek__punkt" :class="{ jetzt: i === stationNr, da: stationFertig(st), gesperrt: i > hoechsteStation }" :disabled="i > hoechsteStation" :aria-current="i === stationNr ? 'step' : undefined" :aria-label="`Station ${i + 1}: ${st.titel}`" :title="st.titel" @click="gehZuStation(i)" />
              </li>
            </ol>
          </div>
        </div>
        <!-- In der Theorie gibt es das Plakat noch nicht: Es zeigt schon die Antworten auf ihre Fragen und kommt am Schluss -->
        <LernHilfe v-model="plakatOffen" class="lek__hilfe" :plakat="plakatStation" :frage="'Lernen · '+lektion.name+'\nSchritt '+(schrittNr+1)+' · '+schritte[schrittNr].titel+'\nStation '+(stationNr+1)+' von '+schritte[schrittNr].stationen.length+' · '+station.titel" bild=".lek__aufgabe, .lek__erkl, .lek__seite--station .ts" />
        </div>
        <div v-if="station.erklaerung" :key="`e${key}`" class="lek__erkl erklaerung-kompakt">
          <ErklaerungsKarten :erklaerung="station.erklaerung" :faktor="1" :ohne-sperre="lehrpersonModus" @fertig="erklaerungFertig" />
        </div>
        <TheorieStation v-else-if="station.theorie" :key="`t${station.id}${key}`" ref="aufgabeRef" :daten="station.theorie" :start="lauf.stationStand?.[station.id]?.zustand" @stand="standMerken" @fertig="erklaerungFertig" />
        <div v-else-if="station.teile || station.beobachten || station.bauen || station.zuwachs || station.vorhersage || station.fehlersuche || station.rueckwaerts || station.eigene || station.abschluss || station.abschlussLeicht || station.regel || station.kasse || station.maschine || station.preisschilder || station.doppelt || station.zettelFehler || station.turm || station.schilder || station.angebot || station.kunden || station.latte || station.laenge || station.tuch || station.rahmen || station.zweiLatten || station.gegen || station.paare || station.eigenTerm || station.sortieren || station.saege || station.rechenweg || station.mauer || station.tabelle || station.sprung || station.folge || station.figur || station.klammer || station.potenz || station.bruch || station.umstellen || station.raum || station.satz || station.felder || station.term || station.auspacken || station.packen || station.stimmt || station.beet || station.garten || station.randFlaeche || station.zerlegen || station.verbinden || station.trick || station.legenTisch || station.trickBau || station.beweis || station.rueckmaschine || station.budget || station.termPasst || station.zweiStaende || station.kipppunkt || station.rat" :key="`t${key}`" class="lek__aufgabe">
          <p v-if="station.intro" class="lek__intro">{{ station.intro }}</p>
          <BeobachtenStation v-if="station.beobachten" ref="aufgabeRef" :daten="station.beobachten" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <BauenStation v-else-if="station.bauen" ref="aufgabeRef" :daten="station.bauen" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <ZuwachsStation v-else-if="station.zuwachs" ref="aufgabeRef" :daten="station.zuwachs" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <VorhersageStation v-else-if="station.vorhersage" ref="aufgabeRef" :daten="station.vorhersage" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <FehlerStation v-else-if="station.fehlersuche" ref="aufgabeRef" :daten="station.fehlersuche" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RueckwaertsStation v-else-if="station.rueckwaerts" ref="aufgabeRef" :daten="station.rueckwaerts" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <EigeneReiheStation v-else-if="station.eigene" ref="aufgabeRef" :daten="station.eigene" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <AbschlussStation v-else-if="station.abschluss" ref="aufgabeRef" :daten="station.abschluss" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RegelStation v-else-if="station.regel" ref="aufgabeRef" :daten="station.regel" :start="lauf?.stationStand?.[station.id]?.zustand" @ueben="uebungGezaehlt" @fertig="teileFertig" @stand="standMerken" />
          <KasseStation v-else-if="station.kasse" ref="aufgabeRef" :daten="station.kasse" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <MaschineStation v-else-if="station.maschine" ref="aufgabeRef" :daten="station.maschine" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <PreisschildStation v-else-if="station.preisschilder" ref="aufgabeRef" :daten="station.preisschilder" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <DoppeltStation v-else-if="station.doppelt" ref="aufgabeRef" :daten="station.doppelt" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <ZettelStation v-else-if="station.zettelFehler" ref="aufgabeRef" :daten="station.zettelFehler" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TurmStation v-else-if="station.turm" ref="aufgabeRef" :daten="station.turm" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <SchilderStation v-else-if="station.schilder" ref="aufgabeRef" :daten="station.schilder" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <AngebotStation v-else-if="station.angebot" ref="aufgabeRef" :daten="station.angebot" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <KundenStation v-else-if="station.kunden" ref="aufgabeRef" :daten="station.kunden" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RueckmaschineStation v-else-if="station.rueckmaschine" ref="aufgabeRef" :daten="station.rueckmaschine" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <BudgetStation v-else-if="station.budget" ref="aufgabeRef" :daten="station.budget" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TermPasstStation v-else-if="station.termPasst" ref="aufgabeRef" :daten="station.termPasst" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <ZweiStaendeStation v-else-if="station.zweiStaende" ref="aufgabeRef" :daten="station.zweiStaende" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <KipppunktStation v-else-if="station.kipppunkt" ref="aufgabeRef" :daten="station.kipppunkt" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RatStation v-else-if="station.rat" ref="aufgabeRef" :daten="station.rat" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <LatteStation v-else-if="station.latte" ref="aufgabeRef" :daten="station.latte" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <LaengeStation v-else-if="station.laenge" ref="aufgabeRef" :daten="station.laenge" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TuchStation v-else-if="station.tuch" ref="aufgabeRef" :daten="station.tuch" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RahmenStation v-else-if="station.rahmen" ref="aufgabeRef" :daten="station.rahmen" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <ZweiLattenStation v-else-if="station.zweiLatten" ref="aufgabeRef" :daten="station.zweiLatten" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <GegenStation v-else-if="station.gegen" ref="aufgabeRef" :daten="station.gegen" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <PaareStation v-else-if="station.paare" ref="aufgabeRef" :daten="station.paare" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <EigenTermStation v-else-if="station.eigenTerm" ref="aufgabeRef" :daten="station.eigenTerm" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <SortierStation v-else-if="station.sortieren" ref="aufgabeRef" :daten="station.sortieren" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <SaegeStation v-else-if="station.saege" ref="aufgabeRef" :daten="station.saege" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RechenwegStation v-else-if="station.rechenweg" ref="aufgabeRef" :daten="station.rechenweg" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TabelleStation v-else-if="station.tabelle" ref="aufgabeRef" :daten="station.tabelle" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <FolgeStation v-else-if="station.folge" ref="aufgabeRef" :daten="station.folge" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <FigurStation v-else-if="station.figur" ref="aufgabeRef" :daten="station.figur" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <KlammerStation v-else-if="station.klammer" ref="aufgabeRef" :daten="station.klammer" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <FelderStation v-else-if="station.felder" ref="aufgabeRef" :daten="station.felder" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <BruchStation v-else-if="station.bruch" ref="aufgabeRef" :daten="station.bruch" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <UmstellStation v-else-if="station.umstellen" ref="aufgabeRef" :daten="station.umstellen" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RaumStation v-else-if="station.raum" ref="aufgabeRef" :daten="station.raum" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <SatzStation v-else-if="station.satz" ref="aufgabeRef" :daten="station.satz" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <PotenzStation v-else-if="station.potenz" ref="aufgabeRef" :daten="station.potenz" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TermStation v-else-if="station.term" ref="aufgabeRef" :daten="station.term" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <SprungStation v-else-if="station.sprung" ref="aufgabeRef" :daten="station.sprung" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <MauerStation v-else-if="station.mauer" ref="aufgabeRef" :daten="station.mauer" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <PaketStation v-else-if="station.auspacken" ref="aufgabeRef" :daten="station.auspacken" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <PackenStation v-else-if="station.packen" ref="aufgabeRef" :daten="station.packen" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <StimmtStation v-else-if="station.stimmt" ref="aufgabeRef" :daten="station.stimmt" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <BeetStation v-else-if="station.beet" ref="aufgabeRef" :daten="station.beet" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <GartenStation v-else-if="station.garten" ref="aufgabeRef" :daten="station.garten" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <RandStation v-else-if="station.randFlaeche" ref="aufgabeRef" :daten="station.randFlaeche" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <ZerlegStation v-else-if="station.zerlegen" ref="aufgabeRef" :daten="station.zerlegen" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <VerbindeStation v-else-if="station.verbinden" ref="aufgabeRef" :daten="station.verbinden" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TrickStation v-else-if="station.trick" ref="aufgabeRef" :daten="station.trick" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <LegenStation v-else-if="station.legenTisch" ref="aufgabeRef" :daten="station.legenTisch" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TrickBauStation v-else-if="station.trickBau" ref="aufgabeRef" :daten="station.trickBau" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <BeweisStation v-else-if="station.beweis" ref="aufgabeRef" :daten="station.beweis" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <AbschlussLeichtStation v-else-if="station.abschlussLeicht" ref="aufgabeRef" :daten="station.abschlussLeicht" :start="lauf?.stationStand?.[station.id]?.zustand" @fertig="teileFertig" @stand="standMerken" />
          <TeileAufgabe v-else-if="station.teile" ref="aufgabeRef" :teile="{ teile: station.teile }" @fertig="teileFertig" />
          <div v-if="rueck" class="lek__rueck" :class="rueck.ok ? 'lek__rueck--ok' : 'lek__rueck--nein'" role="status">
            <div class="lek__rueck-text">
              <b>{{ rueck.ok ? 'Geschafft!' : 'Das sitzt noch nicht ganz.' }}</b>
              <span>{{ rueck.ok ? 'Alle Teile stimmen.' : 'Das war schwierig. Möchtest du eine ähnliche Aufgabe mit neuen ' + inhaltName + ' üben?' }}</span>
            </div>
            <div class="lek__rueck-knoepfe">
              <template v-if="!rueck.ok && (station.beobachten || station.bauen || station.zuwachs || station.vorhersage || station.fehlersuche || station.rueckwaerts || station.eigene || station.abschluss || station.abschlussLeicht || station.regel || station.kasse || station.maschine || station.preisschilder || station.doppelt || station.zettelFehler || station.turm || station.schilder || station.angebot || station.kunden || station.latte || station.laenge || station.tuch || station.rahmen || station.zweiLatten || station.gegen || station.paare || station.eigenTerm || station.sortieren || station.saege || station.rechenweg || station.mauer || station.tabelle || station.sprung || station.folge || station.figur || station.klammer || station.potenz || station.bruch || station.umstellen || station.raum || station.satz || station.felder || station.term || station.auspacken || station.packen || station.stimmt || station.beet || station.garten || station.randFlaeche || station.zerlegen || station.verbinden || station.trick || station.legenTisch || station.trickBau || station.beweis || station.rueckmaschine || station.budget || station.termPasst || station.zweiStaende || station.kipppunkt || station.rat)">
                <button type="button" class="lek__weiter lek__weiter--vorschlag" @click="neueAufgabe">Ja, üben</button>
                <button type="button" class="lek__zweit" @click="naechste">Nein, weiter</button>
              </template>
              <template v-else>
                <button v-if="station.beobachten || station.bauen || station.zuwachs || station.vorhersage || station.fehlersuche || station.rueckwaerts || station.eigene || station.abschluss || station.abschlussLeicht || station.regel || station.kasse || station.maschine || station.preisschilder || station.doppelt || station.zettelFehler || station.turm || station.schilder || station.angebot || station.kunden || station.latte || station.laenge || station.tuch || station.rahmen || station.zweiLatten || station.gegen || station.paare || station.eigenTerm || station.sortieren || station.saege || station.rechenweg || station.mauer || station.tabelle || station.sprung || station.folge || station.figur || station.klammer || station.potenz || station.bruch || station.umstellen || station.raum || station.satz || station.felder || station.term || station.auspacken || station.packen || station.stimmt || station.beet || station.garten || station.randFlaeche || station.zerlegen || station.verbinden || station.trick || station.legenTisch || station.trickBau || station.beweis || station.rueckmaschine || station.budget || station.termPasst || station.zweiStaende || station.kipppunkt || station.rat" type="button" class="lek__zweit" @click="neueAufgabe">Neue Aufgabe</button>
                <button type="button" class="lek__weiter" @click="naechste">Weiter</button>
              </template>
            </div>
          </div>
        </div>
        <LernPlakatSeite v-if="plakatOffen && plakatStation" :lernziel="schritte[schrittNr].lernziel" :niveau="niveau ?? 'leicht'" :theorien="[schritte[schrittNr].stationen[0].theorie]" @zu="plakatOffen = false" />
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
        <button v-if="stationNr > 0" type="button" class="lek__zweit" @click="zurueckStation">Zurück</button>
        <button v-if="lehrpersonModus && !station.erklaerung" type="button" class="lek__zweit" @click="aufgabeRef?.richtigEinsetzen()">Richtige Antwort einsetzen (Lehrperson)</button>
        <button v-if="lehrpersonModus && station.erklaerung" type="button" class="lek__zweit" @click="erklaerungFertig">Station überspringen (Lehrperson)</button>
      </footer>
    </template>

    <!-- Lernkontrolle -->
    <template v-else-if="ansicht === 'kontrolle'">
      <section class="lek__seite lek__seite--station" :class="{ 'lek__seite--plakat': plakatOffen && hatBlatt(kAufgabe.lernziel), 'lek__seite--eng': !plakatPlatz || chatOffen }">
        <div class="lek__kopf">
        <h2>{{ kAufgabe.titel }}</h2>
        <ol class="lek__punkte" aria-label="Fortschritt der Lernkontrolle">
          <li v-for="(a, i) in kAufgaben" :key="a.id">
            <span class="lek__punkt gesperrt" :class="{ jetzt: i === kNr, da: i < kNr || (i === kNr && kFertigAufgabe) }" :aria-current="i === kNr ? 'step' : undefined" />
          </li>
        </ol>
        <LernHilfe v-model="plakatOffen" class="lek__hilfe" :plakat="hatBlatt(kAufgabe.lernziel)" frage="" bild="" />
        </div>
        <div :key="`k${key}`" class="lek__aufgabe">
          <p v-if="kAufgabe.intro" class="lek__intro">{{ kAufgabe.intro }}</p>
          <TeileAufgabe ref="kontrolleRef" kontrolle :teile="kTeile" :start="kStart" @stand="kTeileStand" @fertig="kTeileFertig" />
          <div v-if="kFertigAufgabe" class="lek__rueck" :class="kErgebnisse[kErgebnisse.length - 1].ok ? 'lek__rueck--ok' : 'lek__rueck--nein'" role="status">
            <b>{{ kErgebnisse[kErgebnisse.length - 1].ok ? 'Alles richtig.' : 'Die Lösungen stehen oben.' }}</b>
            <button type="button" class="lek__weiter" @click="kWeiter">{{ kNr < kAufgaben.length - 1 ? 'Weiter' : 'Auswerten' }}</button>
          </div>
        </div>
        <LernPlakatSeite v-if="plakatOffen && hatBlatt(kAufgabe.lernziel)" :lernziel="kAufgabe.lernziel" :niveau="niveau ?? 'leicht'" :theorien="kPlakate" @zu="plakatOffen = false" />
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="ansicht = 'uebersicht'">Abbrechen</button>
        <button v-if="lehrpersonModus && !kFertigAufgabe" type="button" class="lek__zweit" @click="kontrolleRef?.richtigEinsetzen()">Richtige Antwort einsetzen (Lehrperson)</button>
      </footer>
    </template>

    <!-- Vertiefen: Auswahl -->
    <template v-else-if="ansicht === 'vertiefenWahl'">
      <section class="lek__seite lek__seite--kurz">
        <div class="lek__art">Vertiefen</div>
        <h2>Was möchtest du üben?</h2>
        <ul class="ausw__liste">
          <li v-if="alleZiele.length > 1" class="ausw__karte ausw__karte--mix">
            <button type="button" class="ausw__kopf" @click="vertiefenStarten(alleZiele.join(','))">
              <span class="ausw__text">
                <b>Alle Lernziele gemischt</b>
                <small>Aufgaben aus allen Lernzielen, durcheinander</small>
              </span>
              <svg class="vert__los" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </li>
          <li v-for="s in vertiefenSchritte" :key="s.id" class="ausw__karte" :class="sitzt(s.lernziel) ? 'ausw__karte--ok' : 'ausw__karte--noch'">
            <button type="button" class="ausw__kopf" @click="vertiefenStarten(s.lernziel)">
              <StatusSymbol :art="sitzt(s.lernziel) ? 'ok' : 'noch'" />
              <span class="ausw__text">
                <b>{{ ICH_KANN[s.lernziel] ?? lernzielName(s.lernziel) }}</b>
                <small>{{ sitzt(s.lernziel) ? 'Das kannst du.' : 'Das üben wir noch.' }}</small>
              </span>
              <svg class="vert__los" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
            </button>
          </li>
        </ul>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
      </footer>
    </template>

    <!-- Auswertung -->
    <template v-else>
      <section class="lek__seite">
        <div class="lek__art">Lernkontrolle</div>
        <h2>Deine Auswertung</h2>
        <p class="ausw__satz">{{ auswSatz }}</p>
        <ul class="ausw__liste">
          <li v-for="s in zielSchritte" :key="s.id" class="ausw__karte" :class="sitzt(s.lernziel) ? 'ausw__karte--ok' : 'ausw__karte--noch'">
            <button type="button" class="ausw__kopf" :aria-expanded="auswOffen(s.lernziel)" @click="auswUmschalten(s.lernziel)">
              <StatusSymbol :art="sitzt(s.lernziel) ? 'ok' : 'noch'" />
              <span class="ausw__text">
                <b>{{ ICH_KANN[s.lernziel] ?? lernzielName(s.lernziel) }}</b>
                <small>{{ sitzt(s.lernziel) ? 'Das kannst du.' : 'Das üben wir noch.' }}</small>
              </span>
              <svg class="ausw__pfeil" :class="{ 'ausw__pfeil--offen': auswOffen(s.lernziel) }" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <div class="ausw__auf" :class="{ 'ausw__auf--offen': auswOffen(s.lernziel) }">
              <div class="ausw__innen">
                <ul v-if="auswAntworten(s.lernziel).length" class="ausw__fragen">
                  <li v-for="(f, fi) in auswAntworten(s.lernziel)" :key="fi" class="ausw__frageblock" :class="f.ok ? 'ausw__frageblock--ok' : 'ausw__frageblock--nein'">
                    <span class="ausw__marke" aria-hidden="true">{{ f.ok ? '✓' : '✕' }}</span>
                    <div class="ausw__inhalt">
                      <p class="ausw__frage"><TermText :text="f.frage" /></p>
                      <p v-if="f.ok" class="ausw__antwort ausw__antwort--richtig"><TermText :text="f.richtig" /></p>
                      <template v-else>
                        <p class="ausw__antwort ausw__antwort--falsch">Du hast geschrieben: <b><TermText :text="f.gegeben || '—'" /></b></p>
                        <p class="ausw__antwort ausw__antwort--richtig">Richtig ist: <b><TermText :text="f.richtig" /></b></p>
                      </template>
                    </div>
                  </li>
                </ul>
                <button v-if="!sitzt(s.lernziel) && hatAufgaben(s.lernziel)" type="button" class="lek__weiter ausw__ueben" @click="vertiefenStarten(s.lernziel)">Das nochmal üben</button>
              </div>
            </div>
          </li>
        </ul>
      </section>
      <footer class="lek__unten">
        <button type="button" class="lek__zweit" @click="nochmal">Nochmal mit neuen {{ inhaltName }}</button>
        <button type="button" class="lek__weiter" @click="ansicht = 'uebersicht'">Zur Übersicht</button>
      </footer>
    </template>
      <section v-if="hatZusammenfassungen && (ansicht === 'uebersicht' || ansicht === 'vertiefenWahl')" class="lek__seite lek__seite--kurz">
        <div class="zus__knoepfe">
          <h2>Zusammenfassungen</h2>
          <button type="button" class="lek__zweit lek__zweit--breit" :aria-expanded="zusAlle" @click="zusAlle = !zusAlle">{{ zusAlle ? 'Zusammenfassungen schliessen' : schritte.length === 1 ? 'Zusammenfassung öffnen' : `Alle ${schritte.length} Zusammenfassungen öffnen` }}</button>
          <LektionDossier v-if="lektion" :titel="lektion.name" :fach="`${fach?.name ?? ''} · ${lektion.klasse}`" :schritte="schritte" :kind-id="kind" :samen="[kindEff, platz, klasse, samen, lektion.id, niveau].join('-')" />
        </div>
        <div v-if="zusAlle" class="zus">
          <div v-for="(s, i) in schritte" :key="s.id" class="zus__eintrag">
            <button type="button" class="zus__kopf" :aria-expanded="zusOffen.includes(i)" @click="zusUmschalten(i)">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h9l3 3v14H6z" /><path d="M9 11h6M9 14.5h6" /></svg>
              <span class="zus__name">{{ s.titel }}</span>
              <span class="zus__aktion">{{ zusOffen.includes(i) ? 'Schliessen' : 'Öffnen' }}</span>
            </button>
            <div v-if="zusOffen.includes(i)" class="zus__blatt" :class="{ 'zus__blatt--bild': hatBlatt(s.lernziel) || s.stationen[0].theorie }">
              <ZusammenfassungBlatt v-if="hatBlatt(s.lernziel) || s.stationen[0].theorie" :lernziel="s.lernziel" :theorie="s.stationen[0].theorie" :niveau="niveau ?? 'leicht'" />
              <template v-else>
                <div class="zus__blatt-titel">{{ s.titel }}</div>
                <ul class="zus__liste"><li v-for="(z, k) in s.zusammenfassung" :key="k">{{ z }}</li></ul>
              </template>
            </div>
          </div>
        </div>
      </section>
  </div>
  <div v-else-if="geladen" class="lek__leer">
    <p>Diese Lektion gibt es nicht.</p>
    <button type="button" class="lek__weiter" @click="router.push('/schueler/lernen')">Zurück zu «Lernen»</button>
  </div>
</template>

<style scoped>
.lek { display: flex; flex-direction: column; gap: 16px; color: var(--aufg-frage-text); }
button { font-family: inherit; cursor: pointer; }
.lek__titelzeile { display: flex; align-items: baseline; flex-wrap: wrap; justify-content: space-between; gap: var(--abstand-3); }
.lek__niveau { font-size: 20px; font-weight: 600; color: var(--farbe-text-leise); }
.lek__titel { margin: 2px 0 0; font-size: 34px; font-weight: 700; letter-spacing: -0.01em; color: var(--aufg-frage-text); }
.lek__seite { position: relative; display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; min-height: 420px; padding: 28px 32px; border-radius: 12px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
.lek__seite--kurz { min-height: 0; }
.lek__seite--station { min-height: 0; padding: 16px 24px 24px; }
.lek__art { font-size: 15px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--k1, var(--aufg-fach)); }
.lek__seite h2 { margin: 0; font-size: max(26px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; text-wrap: pretty; color: var(--aufg-frage-text); }
/* Plakat neben der Aufgabe */
@media (min-width: 761px) {
  .lek__seite--plakat { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 540px); align-items: start; }
  .lek__seite--plakat > .lek__kopf { grid-column: 1 / -1; }
}
.lek__kopf { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 28px; }
.lek__hilfe { margin-left: auto; }
.lek__phasen { display: flex; flex-wrap: wrap; gap: 8px 26px; }
.lek__phase { display: grid; gap: 2px; }
.lek__phasenname { font-size: 14px; font-weight: 700; color: var(--aufg-text-klein); }
.lek__phase--jetzt .lek__phasenname { color: var(--aufg-gold-1); }
.lek__punkte { list-style: none; margin: 0 0 0 -6px; padding: 0; display: flex; gap: 2px; }
.lek__punkte li { display: flex; }
.lek__punkt { width: 26px; height: 26px; padding: 0; margin: 0; border: 0; background: none; position: relative; cursor: pointer; }
.lek__punkt::before { content: ''; position: absolute; inset: 6px; border-radius: 50%; border: 2px solid var(--thema-stufe); transition: background 0.3s, transform 0.3s; }
.lek__punkt.da::before { background: var(--aufg-richtig); border-color: var(--aufg-richtig); }
.lek__punkt.jetzt::before { background: var(--aufg-gold-1); border-color: var(--aufg-gold-1); transform: scale(1.3); }
.lek__punkt:hover:not(:disabled)::before { filter: brightness(1.25); }
.lek__punkt:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 1px; border-radius: 50%; }
.lek__punkt.gesperrt { cursor: default; }
.lek__erkl, .lek__aufgabe { padding: 16px; border-radius: var(--radius-kachel); background: var(--thema-flaeche); border: 2px solid var(--thema-rand); }
.lek__intro { margin: 0 0 12px; font-size: 22px; font-weight: 600; line-height: 1.4; }
.lek__rueck { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 14px; padding: 12px 16px; border-radius: 12px; border: 2px solid; animation: lek-rein 0.4s ease-out; }
.lek__rueck--ok { border-color: var(--aufg-richtig); background: color-mix(in srgb, var(--aufg-richtig) 18%, transparent); }
.lek__rueck--nein { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
.lek__rueck b { font-size: 22px; }
.lek__rueck-text { display: flex; flex-direction: column; gap: 2px; flex: 1 1 220px; }
.lek__rueck-text span { font-size: 17px; color: var(--aufg-text-leise); }
.lek__rueck-knoepfe { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-left: auto; }
.lek__weiter--vorschlag { margin-left: 0; }
.lek__unten { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
.lek__weiter { display: inline-flex; align-items: center; justify-content: center; min-width: 200px; height: 60px; margin-left: auto; padding: 0 24px; border-radius: 12px; border: 0; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font-size: 22px; font-weight: 700; }
.lek__weiter:hover { filter: brightness(1.04); }
.lek__zweit { display: inline-flex; align-items: center; justify-content: center; min-width: 160px; height: 60px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--knopf-kopf-flaeche); color: var(--aufg-chip-text); font-size: 20px; font-weight: 700; box-shadow: var(--knopf-kopf-schatten); }
.lek__zweit:hover { filter: brightness(1.15); }
.lek__zweit--breit { min-width: 300px; }
.lek__seite .zus__knoepfe h2 { margin-right: auto; font-size: 28px; }
.zus__knoepfe { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-3); }
.ausw__satz { margin: 0 0 6px; font-size: 21px; line-height: 1.4; }
.ausw__liste { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.ausw__karte { position: relative; overflow: hidden; border-radius: 14px; border: 1px solid var(--thema-rand); background: linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0) 60%), var(--thema-flaeche); transition: border-color 0.15s ease, transform 0.15s ease; }
.ausw__karte::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 5px; background: var(--aufg-gold-1); }
.ausw__karte--ok::before { background: var(--aufg-richtig); }
.ausw__karte:hover { border-color: color-mix(in srgb, var(--aufg-frage-text) 30%, var(--thema-rand)); }
.ausw__kopf { display: flex; align-items: center; gap: 16px; width: 100%; padding: 16px 20px 16px 22px; border: 0; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.ausw__kopf:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: -3px; }
.ausw__text { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.ausw__text b { font-size: 20px; font-weight: 700; line-height: 1.3; }
.ausw__text small { font-size: 16px; font-weight: 600; color: var(--aufg-gold-text); }
.ausw__karte--ok .ausw__text small { color: var(--aufg-richtig); }
.ausw__pfeil { flex: none; opacity: 0.6; transition: transform 0.25s; }
.ausw__pfeil--offen { transform: rotate(180deg); }
.ausw__auf { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.3s ease; }
.ausw__auf--offen { grid-template-rows: 1fr; }
.ausw__innen { overflow: hidden; min-height: 0; display: flex; flex-direction: column; gap: 14px; padding: 0 20px 0 22px; }
.ausw__auf--offen .ausw__innen { padding-bottom: 16px; }
.ausw__fragen { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border-top: 1px solid var(--thema-rand); }
.ausw__frageblock { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--thema-rand); }
.ausw__frageblock:last-child { border-bottom: 0; }
.ausw__marke { flex: none; width: 22px; font-size: 19px; font-weight: 800; text-align: center; line-height: 1.3; }
.ausw__frageblock--ok .ausw__marke { color: var(--aufg-richtig); }
.ausw__frageblock--nein .ausw__marke { color: var(--aufg-falsch); }
.ausw__inhalt { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1; }
.ausw__frage { margin: 0; font-size: 18px; line-height: 1.4; }
.ausw__antwort { margin: 0; font-size: 18px; line-height: 1.4; }
.ausw__antwort--falsch b { color: var(--aufg-falsch); }
.ausw__antwort--richtig { color: var(--aufg-richtig); }
.ausw__antwort--richtig b { font-weight: 800; }
.ausw__ueben { align-self: flex-start; margin-left: 0; height: 52px; min-width: 0; font-size: 20px; }
@media (max-width: 700px) {
  .ausw__ueben { align-self: stretch; }
}
.vert__los { flex: none; opacity: 0.55; }
.lek__klein { grid-column: 1 / -1; font-size: 16px; opacity: 0.75; }
.lek__leer { text-align: center; }
.kacheln { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); gap: 16px; margin-top: var(--abstand-2); }
.kacheln--lernen { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 0; }
.kachel { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 240px; padding: 16px 12px; border-radius: var(--radius-kachel); overflow: hidden; color: var(--farbe-text-hell); background: var(--knopf-kopf-flaeche); box-shadow: 0 var(--stein-kante) 0 var(--stein-ruhig-kante); border: 0; transition: transform 0.2s ease, filter 0.2s ease; }
.kachel:hover:not(:disabled), .kachel:focus-visible { transform: translateY(-3px); filter: brightness(1.08); }
.kachel__name { display: flex; align-items: flex-end; justify-content: center; min-height: 3.45em; font-size: 24px; font-weight: 700; line-height: 1.15; text-align: center; overflow-wrap: break-word; }
.kachel__art { font-size: 16px; font-weight: 500; color: var(--thema-stufe); }
.kachel__symbol { color: var(--k1); margin: 6px 0 4px; }
.kachel__status { display: inline-flex; align-items: center; gap: 6px; font-size: 16px; font-weight: 700; color: var(--k1); text-align: center; }
.kachel__punkte { display: flex; gap: 6px; }
.kachel__punkte i { width: 10px; height: 10px; border-radius: 50%; border: 2px solid var(--thema-stufe); }
.kachel__punkte i.an { background: var(--aufg-richtig); border-color: var(--aufg-richtig); }
.kachel--neu .kachel__symbol, .kachel--neu .kachel__status { color: var(--farbe-text-leise); }
.kachel--weiter { background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--k1) 45%, var(--k2)) 0 57%, var(--k2) 57.2%); box-shadow: 0 var(--stein-kante) 0 color-mix(in srgb, var(--k3) 55%, #000); }
.kachel--weiter .kachel__art { color: inherit; }
.kachel--weiter .kachel__symbol, .kachel--weiter .kachel__status { color: var(--farbe-text-hell); }
.kachel--weiter .kachel__punkte i { border-color: var(--farbe-text-hell); }
.kachel--weiter .kachel__punkte i.an { background: var(--farbe-text-hell); }
.kachel--gut .kachel__symbol { color: var(--farbe-text-hell); }
.kachel--gut .kachel__status { color: var(--aufg-richtig); }
.kachel--teil .kachel__symbol { color: var(--farbe-text-hell); }
.kachel--teil .kachel__status { color: var(--aufg-gold-rand); }
.kachel--teil .kachel__punkte i { border-color: var(--aufg-gold-rand); }
.kachel--teil .kachel__punkte i.an { background: var(--aufg-richtig); border-color: var(--aufg-richtig); }
/* Übersicht der Schritte: links ausgerichtet, ruhig, der nächste Schritt farbig mit Knopf */
.kacheln--lernen .kachel { align-items: flex-start; justify-content: flex-end; gap: 8px; min-height: 176px; padding: 18px 22px; text-align: left; }
.kacheln--lernen .kachel__art { margin-bottom: auto; font-weight: 700; }
.kacheln--lernen .kachel__name { min-height: 0; font-size: 26px; text-align: left; }
.kacheln--lernen .kachel__status { text-align: left; }
.kachel__los { position: absolute; right: 18px; top: 18px; }
.kachel--gesperrt { filter: grayscale(1); opacity: 0.5; cursor: not-allowed; }
.zus { display: flex; flex-direction: column; gap: 12px; margin-top: var(--abstand-2); }
.zus__eintrag { border-radius: var(--radius-kachel); background: var(--knopf-kopf-flaeche); box-shadow: 0 var(--stein-kante) 0 var(--stein-ruhig-kante); overflow: hidden; }
.zus__kopf { background: transparent; border: 0; display: flex; align-items: center; gap: 12px; width: 100%; padding: 16px 20px; color: var(--farbe-text-hell); font-size: 20px; font-weight: 700; text-align: left; }
.zus__kopf:hover, .zus__kopf:focus-visible { filter: brightness(1.12); }
.zus__name { flex: 1; }
.zus__aktion { font-size: 16px; font-weight: 700; color: var(--k1); }
.zus__blatt { margin: 0 20px 20px; padding: 24px; border-radius: 8px; background: var(--farbe-text-hell); color: var(--farbe-kopf); display: flex; flex-direction: column; gap: 12px; animation: lek-rein 0.3s ease-out; }
.zus__blatt--bild { background: transparent; color: var(--farbe-text-hell); padding: 0; }
.zus__blatt-titel { font-size: 22px; font-weight: 700; text-align: center; }
.zus__liste { margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 8px; font-size: 20px; line-height: 1.4; }
@keyframes lek-rein { from { opacity: 0; transform: translateY(8px); } }
@media (max-width: 760px) {
  /* Platz unter der Aufgabe, damit man sie über dem Plakat fertig lesen kann */
  .lek__seite--plakat { margin-bottom: 48dvh; }
  .lek__titel { font-size: 26px; }
  .lek__seite { padding: 18px; }
  .lek__seite h2 { font-size: 28px; }
  .lek__weiter, .lek__zweit { width: 100%; min-width: 0; }
  .lek__intro { font-size: 18px; }
  .kacheln--lernen { grid-template-columns: 1fr; }
  .kachel { min-height: 0; padding: 18px 12px; }
  .kacheln--lernen { gap: 14px; margin-top: 0; }
  .kacheln--lernen .kachel { min-height: 118px; padding: 12px 16px; gap: 6px; }
  .kacheln--lernen .kachel__name { font-size: 21px; }
  /* Platz für den Knopf über dem Namen */
  .kacheln--lernen .kachel:has(.kachel__los) { min-height: 150px; }
  .kachel__los { right: 12px; top: 12px; }
  .lek__niveau { font-size: 17px; }
  .kachel__name { min-height: 0; }
}
@media (prefers-reduced-motion: reduce) { .lek__rueck, .zus__blatt { animation: none; } }
.lek__zweit--breit { height: auto; min-height: 56px; padding-block: 10px; line-height: 1.25; }
</style>
