<script lang="ts">
/* Wo man war, bevor man die Seite eines Schülers öffnete (pro Klasse), damit es dort weitergeht */
const merkStelle = new Map<string, { kindId: string; suche: string }>()
</script>

<script setup lang="ts">
import HubLaden from './HubLaden.vue'
import HubKlassenAnfragen from './HubKlassenAnfragen.vue'
import HubNamenKreis from './HubNamenKreis.vue'
import { tausender } from '../../api/zahlAnzeige'
/* Neuer Lehrer-Hub: Reiter «Schüler» einer Klasse – Liste, hinzufügen, Passwort, Klassen, löschen */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppModal from '../ui/AppModal.vue'
import KopierKnopf from '../ui/KopierKnopf.vue'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import AppMuenze from '../ui/AppMuenze.vue'
import AppIcon from '../../icons/AppIcon.vue'
import HubAufgabenListe from './HubAufgabenListe.vue'
import { ansichtOeffnen } from '../../composables/schuelerAnsicht'
import {
  anzeigename,
  coinsBetrag,
  coinsLiveBeobachten,
  hubCoinsGeben,
  hubCoinsLaden,
  hubCoinsVerlauf,
  hubPraesenzLaden,
  zuletztText,
  anwesenheit,
  type Praesenz,
  schuelerStatus,
  statusGewicht,
  hubOhneSternLaden,
  type ThemaOhneStern,
  hubThemenNamenLaden,
  protokollLaden,
  type ProtokollEintrag,
  klassenlisteLesen,
  hubSchuelerUmbenennen,
  hubSortierungLaden,
  hubSortierungSpeichern,
  type Sortierung,
  buchungText,
  vorTagenText,
  type CoinsBuchung,
  gleicherName,
  passtZurSuche,
  initialBereinigen,
  mehrBuchstabenErlaubt,
  hubKlassenLaden,
  hubKlassenSetzen,
  hubPasswortZuruecksetzen,
  hubSchuelerErstellen,
  hubSchuelerLaden,
  hubSchuelerLoeschen,
  hubAnfragenLaden,
  hubAnfragenBeantworten,
  hubSperrenAnderswoLaden,
  sperrenAnderswoTexte,
  type KlassenAnfrage,
  type SperreAnderswo,
  initialFehler,
  vornameFehler,
  namenListeLesen,
  NAMENLISTE_MAX,
  type HubKlasse,
  type HubSchueler,
} from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
/** Meldet der Klassenseite, dass sich die Schülerzahl geändert hat */
const emit = defineEmits<{ geaendert: [anzahl: number] }>()

const schueler = ref<HubSchueler[]>([])
/** Alle eigenen Kinder (für «Bestehende hinzufügen») */
const alleKinder = ref<HubSchueler[]>([])
/** Alle eigenen Klassen (für das Fenster «Klassen») */
const alleKlassen = ref<HubKlasse[]>([])
const laedt = ref(true)
const ladeFehler = ref('')
/** Was beim letzten Laden nicht ankam */
const fehlt = ref({ status: false, coins: false, aktiv: false })
const etwasFehlt = computed(() => fehlt.value.status || fehlt.value.coins || fehlt.value.aktiv)

/** Wann jedes Kind zuletzt da war */
const praesenz = ref(new Map<string, Praesenz>())
const zuletztVon = (id: string) => praesenz.value.get(id)?.zuletzt ?? null
const onlineVon = (id: string) => anwesenheit(praesenz.value.get(id), jetzt.value) === 'online'
const jetzt = ref(new Date())
/** Themen mit mehreren Runden ohne Stern */
const ohneStern = ref(new Map<string, ThemaOhneStern[]>())
const themenNamen = ref(new Map<string, string>())
const themaName = (id: string) => themenNamen.value.get(id) ?? id
const statusVon = (id: string) => schuelerStatus(ohneStern.value.get(id) ?? [], zuletztVon(id), jetzt.value)

async function laden() {
  ladeFehler.value = ''
  const klasseId = props.klasse.id
  try {
    const [inKlasse, alle, klassen, kontostaende, da] = await Promise.all([
      hubSchuelerLaden(klasseId),
      hubSchuelerLaden(),
      hubKlassenLaden(),
      /* Ohne Coins und Aktivität geht die Liste trotzdem. Was fehlt, wird als «–» gezeigt, nie als 0 oder «noch nie». */
      hubCoinsLaden().catch(() => null),
      hubPraesenzLaden().catch(() => null),
    ])
    const runden = await hubOhneSternLaden(inKlasse.map((k) => k.id)).catch(() => null)
    if (klasseId !== props.klasse.id) return
    if (kontostaende) coins.value = kontostaende
    if (da) praesenz.value = da
    if (runden) ohneStern.value = runden
    jetzt.value = new Date()
    fehlt.value = { status: !runden || !da, coins: !kontostaende, aktiv: !da }
    markiert.value = markiert.value.filter((id) => inKlasse.some((k) => k.id === id))
    schueler.value = inKlasse
    alleKinder.value = alle
    alleKlassen.value = klassen
    emit('geaendert', inKlasse.length)
  } catch (e) {
    ladeFehler.value = e instanceof Error ? e.message : 'Die Schüler konnten nicht geladen werden.'
  } finally {
    laedt.value = false
  }
}

/** Beim Öffnen: gemerkte Sortierung holen und an der alten Stelle weitermachen */
async function beginnen() {
  const klasseId = props.klasse.id
  const stelle = merkStelle.get(klasseId)
  merkStelle.delete(klasseId)
  listeSuche.value = stelle?.suche ?? ''
  void hubSortierungLaden(klasseId).then((w) => (sortierung.value = w)).catch(() => undefined)
  void hubThemenNamenLaden(klasseId).then((m) => (themenNamen.value = m)).catch(() => undefined)
  await laden()
  if (!stelle) return
  zurueckBei.value = stelle.kindId
  await nextTick()
  document.getElementById(`schueler-${stelle.kindId}`)?.scrollIntoView({ block: 'center' })
}
const zurueckBei = ref('')
const merken = (kindId: string) => merkStelle.set(props.klasse.id, { kindId, suche: listeSuche.value })

onMounted(beginnen)

/* Coins ständig aktuell: Live-Meldung der Datenbank, zur Sicherheit zusätzlich alle 10 Sekunden nachfragen */
let coinsStopp: (() => void) | null = null
let coinsTimer = 0
onMounted(() => {
  coinsStopp = coinsLiveBeobachten((id, c) => {
    if (coins.value.get(id) !== c) coins.value = new Map(coins.value).set(id, c)
  })
  coinsTimer = window.setInterval(async () => {
    if (document.hidden) return
    const neu = await hubCoinsLaden().catch(() => null)
    if (neu) {
      coins.value = neu
      fehlt.value.coins = false
    }
    const da = await hubPraesenzLaden().catch(() => null)
    if (da) praesenz.value = da
    jetzt.value = new Date()
  }, 10_000)
})
onBeforeUnmount(() => {
  coinsStopp?.()
  window.clearInterval(coinsTimer)
})
watch(
  () => props.klasse.id,
  () => {
    markiert.value = []
    beginnen()
  },
)

/** Angehakte Kinder (für «Coins geben» an mehrere) */
const markiert = ref<string[]>([])

const andereKinder = computed(() => alleKinder.value.filter((k) => !k.klassen.includes(props.klasse.id)))

function klassenNamen(ids: string[]): string {
  const namen = alleKlassen.value.filter((k) => ids.includes(k.id)).map((k) => k.name)
  return namen.length ? namen.join(', ') : 'keine Klasse'
}

/* ---------- Ein Fenster für alle Aktionen ---------- */
type Art = 'ansehen' | 'neu' | 'mehrere' | 'import' | 'bestehende' | 'name' | 'passwort' | 'klassen' | 'status' | 'geben' | 'coins' | 'viele' | 'loeschen'
const fensterOffen = ref(false)
const art = ref<Art>('neu')
const kind = ref<HubSchueler | null>(null)
const laeuft = ref(false)
const fehler = ref('')

const fensterTitel = computed(() => {
  const name = kind.value ? anzeigename(kind.value) : ''
  switch (art.value) {
    case 'neu':
      return `Schüler zu ${props.klasse.name} hinzufügen`
    case 'mehrere':
      return `Mehrere Schüler zu ${props.klasse.name} hinzufügen`
    case 'import':
      return `Klassenliste in ${props.klasse.name} importieren`
    case 'name':
      return `Name von ${name} bearbeiten`
    case 'status':
      return `${name} benötigt Unterstützung`
    case 'geben':
      return `Coins für ${name}`
    case 'bestehende':
      return `Bestehende Schüler zu ${props.klasse.name} hinzufügen`
    case 'passwort':
      return `Neues Passwort für ${name}`
    case 'klassen':
      return `Klassen von ${name}`
    case 'coins':
      return `Coins von ${name}`
    case 'viele':
      return `Coins für ${anzahlViele.value} Schüler`
    case 'loeschen':
      return kind.value?.konto_bei ? `${name} entfernen?` : `${name} löschen?`
  }
  return ''
})

function oeffne(neueArt: Art, fuer: HubSchueler | null = null) {
  /* Kein Fenster: die Seite wechselt zur Ansicht des Schülers und kommt von dort hierher zurück */
  if (neueArt === 'ansehen') {
    if (!fuer) return
    merken(fuer.id)
    ansichtOeffnen(fuer.id, window.location.pathname)
    return
  }
  art.value = neueArt
  kind.value = fuer
  fehler.value = ''
  laeuft.value = false
  vorname.value = ''
  initial.value = ''
  versucht.value = false
  zuletzt.value = null
  neuesPasswort.value = null
  namenText.value = ''
  mehrereErgebnis.value = null
  auswahl.value = neueArt === 'klassen' && fuer ? [...fuer.klassen] : []
  suche.value = ''
  betrag.value = ''
  gegeben.value = null
  verlauf.value = null
  ganzerVerlauf.value = false
  statusAufgaben.value = null
  if (neueArt === 'coins' && fuer) verlaufLaden(fuer.id)
  if (neueArt === 'status' && fuer) statusLaden(fuer.id)
  if (neueArt === 'name' && fuer) {
    vorname.value = fuer.vorname
    initial.value = fuer.initial
  }
  fensterOffen.value = true
}

async function ausfuehren(aktion: () => Promise<void>) {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await aktion()
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}

/* ---------- Neues Kind ---------- */
const vorname = ref('')
const initial = ref('')
const versucht = ref(false)
const formular = ref<HTMLFormElement | null>(null)
/** Das zuletzt hinzugefügte Kind (Bestätigung im Fenster) */
const zuletzt = ref<HubSchueler | null>(null)

/** Gibt es schon ein Kind mit gleichem Vornamen und 1. Buchstaben? Dann darf man mehr Buchstaben nehmen. */
const mehrErlaubt = computed(() => mehrBuchstabenErlaubt(schueler.value, vorname.value, initial.value))
const vornameMeldung = computed(() => (versucht.value ? (vornameFehler(vorname.value) ?? undefined) : undefined))
const initialMeldung = computed(() => {
  const i = initial.value.trim().replace(/\.$/, '')
  /* Zu viele Buchstaben sofort melden, sonst erst nach dem Klick */
  const sofort = i.length > 1 && !mehrErlaubt.value
  return versucht.value || sofort ? (initialFehler(initial.value, mehrErlaubt.value) ?? undefined) : undefined
})
const doppelt = computed(
  () =>
    !vornameFehler(vorname.value) &&
    !initialFehler(initial.value, mehrErlaubt.value) &&
    gleicherName(schueler.value, vorname.value, initial.value),
)
/** Der Name, so wie er gespeichert würde, z. B. «Simon P.» */
const vorschau = computed(() => anzeigename({ vorname: vorname.value.trim().replace(/\s+/g, ' '), initial: initialBereinigen(initial.value) }))

function hinzufuegen() {
  versucht.value = true
  if (vornameFehler(vorname.value) || initialFehler(initial.value, mehrErlaubt.value)) return
  return ausfuehren(async () => {
    zuletzt.value = await hubSchuelerErstellen(vorname.value, initial.value, [props.klasse.id])
    vorname.value = ''
    initial.value = ''
    versucht.value = false
    await laden()
    await nextTick()
    formular.value?.querySelector('input')?.focus()
  })
}

/* ---------- Name bearbeiten ---------- */
function nameSpeichern() {
  const k = kind.value
  versucht.value = true
  if (!k || vornameFehler(vorname.value) || initialFehler(initial.value, true)) return
  return ausfuehren(async () => {
    await hubSchuelerUmbenennen(k.id, vorname.value, initial.value)
    fensterOffen.value = false
    await laden()
  })
}

/* ---------- Klassenliste aus einer Datei ---------- */
async function dateiLesen(e: Event) {
  const feld = e.target as HTMLInputElement
  const datei = feld.files?.[0]
  feld.value = ''
  if (!datei) return
  fehler.value = ''
  if (datei.size > 100_000) {
    fehler.value = 'Die Datei ist zu gross für eine Klassenliste.'
    return
  }
  const bytes = await datei.arrayBuffer()
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    /* Excel speichert CSV oft in der Windows-Schrift */
    text = new TextDecoder('windows-1252').decode(bytes)
  }
  if (text.startsWith('PK')) {
    fehler.value = 'Das ist eine Excel-Datei. Bitte speichere sie in Excel als «CSV» und wähle diese Datei.'
    return
  }
  mehrereErgebnis.value = null
  namenText.value = klassenlisteLesen(text)
}

/* ---------- Status: wobei braucht jemand Hilfe? ---------- */
const statusAufgaben = ref<ProtokollEintrag[] | null>(null)
async function statusLaden(id: string) {
  try {
    const liste = await protokollLaden([id])
    if (kind.value?.id !== id) return
    const themen = statusVon(id).ohneStern.map((t) => t.thema)
    statusAufgaben.value = themen.length ? liste.filter((e) => themen.includes(e.thema)) : liste
  } catch (e) {
    statusAufgaben.value = []
    fehler.value = e instanceof Error ? e.message : 'Die Aufgaben konnten nicht geladen werden.'
  }
}

/* ---------- Mehrere Kinder auf einmal ---------- */
const namenText = ref('')
const gelesen = computed(() => namenListeLesen(namenText.value))
const gueltige = computed(() => gelesen.value.filter((g) => !g.fehler))
const zuViele = computed(() => gelesen.value.length > NAMENLISTE_MAX)
/** Namen, die es in der Klasse (oder weiter oben in der Liste) schon mit gleichem Anfang gibt */
const schonDa = computed(() => {
  const gesehen = schueler.value.map((s) => anzeigename(s).toLowerCase())
  return gelesen.value.map((g) => {
    if (g.fehler) return false
    const name = anzeigename({ vorname: g.vorname, initial: g.initial }).toLowerCase()
    const doppelt = gesehen.includes(name)
    gesehen.push(name)
    return doppelt
  })
})
const mehrereErgebnis = ref<{ ok: number; fehlgeschlagen: string[] } | null>(null)

function mehrereHinzufuegen() {
  if (gueltige.value.length === 0 || zuViele.value) return
  return ausfuehren(async () => {
    const offen: string[] = []
    let ok = 0
    for (const g of gueltige.value) {
      try {
        await hubSchuelerErstellen(g.vorname, g.initial, [props.klasse.id])
        ok += 1
      } catch {
        offen.push(g.zeile)
      }
    }
    /* Was nicht geklappt hat und was falsch geschrieben war, bleibt zum Verbessern stehen */
    namenText.value = [...gelesen.value.filter((g) => g.fehler).map((g) => g.zeile), ...offen].join('\n')
    mehrereErgebnis.value = { ok, fehlgeschlagen: offen }
    await laden()
  })
}

/* ---------- Bestehende Kinder ---------- */
const auswahl = ref<string[]>([])
const suche = ref('')
/** Gefilterte Liste. Angehakte Kinder bleiben angehakt, auch wenn sie gerade nicht angezeigt werden. */
const gefundeneKinder = computed(() =>
  andereKinder.value.filter((k) =>
    passtZurSuche(`${anzeigename(k)} ${k.benutzername} ${klassenNamen(k.klassen)}`, suche.value),
  ),
)

function bestehendeHinzufuegen() {
  return ausfuehren(async () => {
    for (const id of auswahl.value) {
      const k = alleKinder.value.find((x) => x.id === id)
      if (k) await hubKlassenSetzen(k.id, k.klassen, [...k.klassen, props.klasse.id])
    }
    fensterOffen.value = false
    await laden()
  })
}

/* ---------- Passwort zurücksetzen ---------- */
const neuesPasswort = ref<string | null>(null)

function passwortZuruecksetzen() {
  const k = kind.value
  if (!k) return
  return ausfuehren(async () => {
    neuesPasswort.value = await hubPasswortZuruecksetzen(k.id)
    await laden()
  })
}

/* ---------- Klassen ---------- */
function klassenSpeichern() {
  const k = kind.value
  if (!k) return
  return ausfuehren(async () => {
    await hubKlassenSetzen(k.id, k.klassen, auswahl.value)
    fensterOffen.value = false
    await laden()
  })
}

/* ---------- Coins ---------- */
/** Coins pro Kind (Kennung → Coins) */
const coins = ref(new Map<string, number>())
const coinsVon = (id: string) => coins.value.get(id) ?? 0
/** Gerade vergebene Coins, als kurze Rückmeldung in der Zeile */
const coinsGegeben = ref<Record<string, number>>({})
const SCHNELL = [10, 50, 100]

function coinsGeben(zahl: number | string) {
  const k = kind.value
  if (!k) return
  if (typeof zahl === 'string') {
    fehler.value = zahl
    return
  }
  return ausfuehren(async () => {
    const neu = await hubCoinsGeben(k.id, zahl)
    coins.value = new Map(coins.value).set(k.id, neu)
    coinsGegeben.value = { ...coinsGegeben.value, [k.id]: zahl }
    window.setTimeout(() => delete coinsGegeben.value[k.id], 5000)
    fensterOffen.value = false
  })
}

const vorzeichen = (n: number) => `${n > 0 ? '+' : '−'}${tausender(Math.abs(n))}`

/* Verlauf eines Kindes (null: wird geladen) */
const verlauf = ref<CoinsBuchung[] | null>(null)
const ganzerVerlauf = ref(false)
async function verlaufLaden(id: string) {
  try {
    const liste = await hubCoinsVerlauf(id, 200)
    if (kind.value?.id === id) verlauf.value = liste
  } catch (e) {
    verlauf.value = []
    fehler.value = e instanceof Error ? e.message : 'Der Verlauf konnte nicht geladen werden.'
  }
}

/* Coins an mehrere Kinder zusammen */
const betrag = ref('')
const gegeben = ref<number | null>(null)
const empfaenger = ref<string[]>([])
/* Für den Titel: bleibt stehen, auch wenn die Liste beim Speichern leer wird */
const anzahlViele = ref(0)
function oeffneViele(ids: string[]) {
  empfaenger.value = [...ids]
  anzahlViele.value = ids.length
  oeffne('viele')
}
function vieleSpeichern() {
  const zahl = coinsBetrag(betrag.value)
  if (typeof zahl === 'string') {
    fehler.value = zahl
    return
  }
  return ausfuehren(async () => {
    /* Eines nach dem anderen. Klappt etwas nicht, bleiben nur die fehlenden Kinder in der Liste, damit niemand doppelt bekommt. */
    const gesamt = empfaenger.value.length
    for (const id of [...empfaenger.value]) {
      try {
        const neu = await hubCoinsGeben(id, zahl)
        coins.value = new Map(coins.value).set(id, neu)
        empfaenger.value = empfaenger.value.filter((x) => x !== id)
      } catch {
        throw new Error(`Nicht alle bekamen die Coins: ${gesamt - empfaenger.value.length} von ${gesamt} sind gespeichert. «Speichern» versucht es für die übrigen nochmals.`)
      }
    }
    gegeben.value = zahl
    markiert.value = []
  })
}

/* ---------- Löschen ---------- */
const andereKlassenDesKindes = computed(() =>
  kind.value ? kind.value.klassen.filter((id) => id !== props.klasse.id) : [],
)

function loeschen() {
  const k = kind.value
  if (!k) return
  return ausfuehren(async () => {
    await hubSchuelerLoeschen(k.id)
    fensterOffen.value = false
    await laden()
  })
}

/* Suche und Sortierung der Liste */
const listeSuche = ref('')
type Spalte = 'name' | 'aktiv' | 'status' | 'coins'
const sortierung = ref<Sortierung>('name-auf')
const sortSpalte = computed(() => sortierung.value.split('-')[0] as Spalte)
const sortAbwaerts = computed(() => sortierung.value.endsWith('-ab'))
const zeitVon = (id: string) => Date.parse(zuletztVon(id) ?? '') || 0
const angezeigt = computed(() => {
  const liste = schueler.value.filter((k) => passtZurSuche(`${anzeigename(k)} ${k.benutzername}`, listeSuche.value))
  const r = sortAbwaerts.value ? -1 : 1
  const wert: Record<Spalte, (k: HubSchueler) => number> = {
    name: () => 0,
    aktiv: (k) => zeitVon(k.id),
    status: (k) => statusGewicht(statusVon(k.id)),
    coins: (k) => coinsVon(k.id),
  }
  const nachName = (a: HubSchueler, b: HubSchueler) => anzeigename(a).localeCompare(anzeigename(b), 'de-CH', { sensitivity: 'base' })
  return liste.sort((a, b) =>
    sortSpalte.value === 'name' ? r * nachName(a, b) : r * (wert[sortSpalte.value](a) - wert[sortSpalte.value](b)) || nachName(a, b),
  )
})
/** Ein Klick auf die Spalte sortiert, ein zweiter dreht um. Die Wahl wird pro Klasse gespeichert. */
function sortieren(spalte: Spalte) {
  const abwaerts = sortSpalte.value === spalte ? !sortAbwaerts.value : spalte !== 'name'
  sortierung.value = `${spalte}-${abwaerts ? 'ab' : 'auf'}`
  void hubSortierungSpeichern(props.klasse.id, sortierung.value).catch(() => undefined)
}
const sortPfeil = (spalte: Spalte) => (sortSpalte.value !== spalte ? '' : sortAbwaerts.value ? '↓' : '↑')
const sortAria = (spalte: Spalte) => (sortSpalte.value !== spalte ? 'none' : sortAbwaerts.value ? 'descending' : 'ascending')
const SPALTEN: { id: Spalte; text: string }[] = [
  { id: 'aktiv', text: 'Zuletzt aktiv' },
  { id: 'status', text: 'Status' },
  { id: 'coins', text: 'Coins' },
]
/** Benutzername und Passwort nur zeigen, wenn man sie braucht */
const zugangZeigen = ref(false)
const spaltenZahl = computed(() => (zugangZeigen.value ? 9 : 7))

const alleMarkiert = computed(() => angezeigt.value.length > 0 && angezeigt.value.every((s) => markiert.value.includes(s.id)))
function alleUmschalten() {
  const ids = angezeigt.value.map((s) => s.id)
  markiert.value = alleMarkiert.value ? markiert.value.filter((id) => !ids.includes(id)) : [...new Set([...markiert.value, ...ids])]
}
/** Jedes Kind behält seine Farbe, auch wenn man sortiert oder sucht */
const farbeVon = (id: string) => (schueler.value.findIndex((s) => s.id === id) % 6) + 1

const MENUE: MenuePunkt[] = [
  { id: 'ansehen', text: 'Schüleransicht öffnen', icon: 'auge' },
  { id: 'name', text: 'Name bearbeiten', icon: 'stift' },
  { id: 'passwort', text: 'Neues Passwort', icon: 'schluessel' },
  { id: 'klassen', text: 'Klassen ändern', icon: 'gruppe' },
  { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true },
]
/** Das Konto verwaltet eine andere Lehrperson: Name, Passwort und Schüleransicht gibt es nur dort */
const MENUE_GETEILT: MenuePunkt[] = [
  { id: 'klassen', text: 'Klassen ändern', icon: 'gruppe' },
  { id: 'loeschen', text: 'Aus meinen Klassen entfernen', icon: 'papierkorb', gefahr: true },
]

/* ---------- Anfragen: Kinder mit bestehendem Konto möchten in diese Klasse ---------- */
const anfragen = ref<KlassenAnfrage[]>([])
const anfrageLaeuft = ref(false)
const anfrageFehler = ref('')
const sperren = ref<SperreAnderswo[]>([])
const sperrTexte = computed(() => sperrenAnderswoTexte(sperren.value))
async function anfragenLaden() {
  const klasseId = props.klasse.id
  const [a, s] = await Promise.all([hubAnfragenLaden(klasseId).catch(() => null), hubSperrenAnderswoLaden(klasseId).catch(() => null)])
  if (klasseId !== props.klasse.id || anfrageLaeuft.value) return
  if (a) anfragen.value = a
  if (s) sperren.value = s
}
async function anfrageBeantworten(ids: string[], annehmen: boolean) {
  if (anfrageLaeuft.value) return
  anfrageLaeuft.value = true
  anfrageFehler.value = ''
  try {
    await hubAnfragenBeantworten(props.klasse.id, ids, annehmen)
    anfragen.value = anfragen.value.filter((a) => !ids.includes(a.id))
    if (annehmen) await laden()
  } catch (e) {
    anfrageFehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    anfrageLaeuft.value = false
  }
}
watch(() => props.klasse.id, () => { anfragen.value = []; sperren.value = []; void anfragenLaden() }, { immediate: true })
/* Die Kinder geben den Code oft gleichzeitig ein: neue Anfragen erscheinen von selbst */
let anfragenUhr = 0
onMounted(() => { anfragenUhr = window.setInterval(() => { if (!document.hidden) void anfragenLaden() }, 10_000) })
onBeforeUnmount(() => window.clearInterval(anfragenUhr))

const HINZUFUEGEN: MenuePunkt[] = [
  { id: 'neu', text: 'Einzelnen Schüler erstellen', icon: 'plus' },
  { id: 'mehrere', text: 'Mehrere Schüler erstellen', icon: 'gruppe' },
  { id: 'bestehende', text: 'Bestehende Schüler hinzufügen', icon: 'haken' },
  { id: 'import', text: 'Klassenliste importieren', icon: 'hochladen' },
]
</script>

<template>
  <section class="reiter-schueler">
    <p v-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>
    <HubLaden v-else-if="laedt" text="Schüler werden geladen …" :anzahl="6" />

    <template v-else>
    <HubKlassenAnfragen v-if="anfragen.length" :anfragen="anfragen" :laeuft="anfrageLaeuft" @annehmen="(ids) => anfrageBeantworten(ids, true)" @ablehnen="(id) => anfrageBeantworten([id], false)" />
    <p v-if="anfrageFehler" class="meldung meldung--abstand" role="alert"><AppIcon name="warnung" :size="18" />{{ anfrageFehler }}</p>
    <p v-for="text in sperrTexte" :key="text" class="sperrhinweis"><AppIcon name="schloss" :size="18" />{{ text }}</p>

    <div v-if="schueler.length === 0" class="leer">
      <h2>Noch keine Schüler in dieser Klasse</h2>
      <p>1. Schüler anlegen · 2. Zugangsdaten verteilen · 3. Kurse einschalten</p>
      <div class="leer__knoepfe">
        <AppButton text="Schüler hinzufügen" icon="plus" @click="oeffne('neu')" />
        <AppButton text="Mehrere Schüler" icon="personen" variante="sekundaer" @click="oeffne('mehrere')" />
        <AppButton v-if="andereKinder.length" text="Bestehende hinzufügen" icon="personen" variante="sekundaer" @click="oeffne('bestehende')" />
      </div>
    </div>

    <template v-else>
      <p v-if="etwasFehlt" class="meldung" role="alert">
        <AppIcon name="warnung" :size="18" />
        Einige Angaben konnten nicht geladen werden.
        <button type="button" class="nochmal" @click="laden">Nochmals laden</button>
      </p>
      <div class="leiste">
        <label class="suchfeld">
          <AppIcon name="suche" :size="18" />
          <input v-model="listeSuche" type="search" autocomplete="off" placeholder="Schüler suchen" aria-label="Schüler suchen" />
        </label>
        <div class="leiste__knoepfe">
          <AppButton :text="zugangZeigen ? 'Zugangsdaten ausblenden' : 'Zugangsdaten zeigen'" icon="schluessel" variante="sekundaer" groesse="klein" @click="zugangZeigen = !zugangZeigen" />
          <button type="button" class="muenzknopf" @click="oeffneViele(schueler.map((s) => s.id))">
            <AppMuenze />
            Coins an alle
          </button>
          <AppMenue knopf-text="Schüler hinzufügen" :punkte="HINZUFUEGEN" label="Schüler hinzufügen" @waehle="oeffne($event as Art)" />
        </div>
      </div>

      <div class="tabelle-rahmen">
        <table class="tabelle">
          <thead>
            <tr>
              <th scope="col" class="haken"><input type="checkbox" :checked="alleMarkiert" aria-label="Alle auswählen" @change="alleUmschalten" /></th>
              <th scope="col" :aria-sort="sortAria('name')"><button type="button" class="sortknopf" @click="sortieren('name')">Name <span aria-hidden="true">{{ sortPfeil('name') }}</span></button></th>
              <th v-if="zugangZeigen" scope="col">Benutzername</th>
              <th v-if="zugangZeigen" scope="col">Passwort</th>
              <th v-for="sp in SPALTEN" :key="sp.id" scope="col" :aria-sort="sortAria(sp.id)">
                <button type="button" class="sortknopf" @click="sortieren(sp.id)">{{ sp.text }} <span aria-hidden="true">{{ sortPfeil(sp.id) }}</span></button>
              </th>
              <th scope="col"><span class="unsichtbar">Coins geben</span></th>
              <th scope="col"><span class="unsichtbar">Aktionen</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in angezeigt" :id="`schueler-${s.id}`" :key="s.id" :class="{ 'zeile--markiert': markiert.includes(s.id), 'zeile--zurueck': zurueckBei === s.id }">
              <td class="haken"><input v-model="markiert" type="checkbox" :value="s.id" :aria-label="`${anzeigename(s)} auswählen`" /></td>
              <th scope="row">
                <span class="person">
                  <HubNamenKreis :vorname="s.vorname" :initial="s.initial" :farbe="farbeVon(s.id)" />
                  <RouterLink class="person__link" :to="`/lehrperson/klasse/${klasse.id}/kind/${s.id}`" title="Sterne, Runden und Fehler ansehen" @click="merken(s.id)">{{ anzeigename(s) }}</RouterLink>
                  <span v-if="s.konto_bei" class="leise konto-bei">Konto bei {{ s.konto_bei }}</span>
                </span>
              </th>
              <td v-if="zugangZeigen" class="mono leise">{{ s.benutzername }}</td>
              <td v-if="zugangZeigen">
                <span v-if="s.startpasswort" class="passwort">
                  <span class="mono">{{ s.startpasswort }}</span>
                  <KopierKnopf :text="s.startpasswort" :label="`Passwort von ${anzeigename(s)} kopieren`" />
                </span>
                <span v-else-if="s.konto_bei" class="leise">bei {{ s.konto_bei }}</span>
                <span v-else class="leise" title="Selbst geändert"><span aria-hidden="true">–</span><span class="unsichtbar">selbst geändert</span></span>
              </td>
              <td>
                <span v-if="fehlt.aktiv" class="leise">–</span>
                <span v-else class="aktiv" :class="{ 'aktiv--nie': !zuletztVon(s.id) }">
                  <span class="aktiv__punkt" :class="onlineVon(s.id) ? 'aktiv__punkt--online' : 'aktiv__punkt--weg'" aria-hidden="true" />
                  {{ zuletztText(zuletztVon(s.id), jetzt) }}
                  <span v-if="onlineVon(s.id)" class="unsichtbar">(gerade online)</span>
                </span>
              </td>
              <td>
                <span v-if="fehlt.status" class="leise">–</span>
                <span v-else-if="statusVon(s.id).ohneStern.length || statusVon(s.id).inaktivTage" class="pillen">
                  <button v-if="statusVon(s.id).ohneStern.length" type="button" class="pille pille--rot" @click="oeffne('status', s)">{{ statusVon(s.id).ohneStern[0]!.runden }} Runden ohne Stern</button>
                  <button v-if="statusVon(s.id).inaktivTage" type="button" class="pille pille--orange" @click="oeffne('status', s)">Inaktiv seit {{ statusVon(s.id).inaktivTage }} Tagen</button>
                </span>
                <span v-else class="leise">–</span>
              </td>
              <td>
                <button type="button" class="coins" :title="`Coins-Verlauf von ${anzeigename(s)}`" :aria-label="`${fehlt.coins ? 'Unbekannte Anzahl' : coinsVon(s.id)} Coins, Verlauf von ${anzeigename(s)} öffnen`" @click="oeffne('coins', s)">
                  <AppMuenze />
                  {{ fehlt.coins ? '–' : tausender(coinsVon(s.id)) }}
                </button>
              </td>
              <td class="coinsgeben">
                <button type="button" class="plusknopf" :title="`${anzeigename(s)} Coins geben`" :aria-label="`${anzeigename(s)} Coins geben`" @click="oeffne('geben', s)">
                  <AppIcon name="plus" :size="18" />
                </button>
                <span v-if="coinsGegeben[s.id] !== undefined" class="coinsgeben__meldung" role="status">{{ vorzeichen(coinsGegeben[s.id]!) }}</span>
              </td>
              <td>
                <span class="aktionen">
                  <AppMenue :punkte="s.konto_bei ? MENUE_GETEILT : MENUE" :label="`Weitere Aktionen für ${anzeigename(s)}`" @waehle="oeffne($event as Art, s)" />
                </span>
              </td>
            </tr>
            <tr v-if="angezeigt.length === 0">
              <td :colspan="spaltenZahl" class="leise">Niemand gefunden.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="markiert.length" class="markiert-leiste" role="status">
        <strong>{{ `${markiert.length} Schüler ausgewählt` }}</strong>
        <AppButton text="Coins geben" @click="oeffneViele(markiert)" />
        <AppButton text="Auswahl aufheben" variante="sekundaer" @click="markiert = []" />
      </div>
    </template>
    </template>

    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel" :breite="art === 'status' ? 'breit' : 'normal'">
      <!-- Neues Kind -->
      <form v-if="art === 'neu'" ref="formular" class="fenster" novalidate @submit.prevent="hinzufuegen">
        <p class="leise">Hat ein Schüler schon ein Konto bei einer anderen Lehrperson? Dann wählt er in seinem Konto-Menü «Klasse beitreten» und gibt den Code {{ klasse.code }} ein.</p>
        <p v-if="zuletzt" class="erfolg" role="status">
          <AppIcon name="haken" :size="18" />
          <span>
            <strong>{{ anzeigename(zuletzt) }}</strong> ist dabei. Benutzername
            <span class="mono">{{ zuletzt.benutzername }}</span>, Passwort
            <span class="mono">{{ zuletzt.startpasswort }}</span>
          </span>
        </p>
        <div class="zeile">
          <AppInput v-model="vorname" label="Vorname" autocomplete="off" pflicht :fehler="vornameMeldung" />
          <AppInput
            v-model="initial"
            :label="mehrErlaubt ? 'Nachname (1 bis 3 Buchstaben)' : 'Nachname (1. Buchstabe)'"
            platzhalter="z. B. P"
            autocomplete="off"
            pflicht
            :fehler="initialMeldung"
          />
        </div>
        <p v-if="doppelt" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>
            «{{ vorschau }}» gibt es in dieser Klasse schon. Damit man sie unterscheiden kann, darfst du beim
            Nachnamen bis zu 3 Buchstaben eingeben (zum Beispiel «Pi»). Lässt du es so, bekommt der Schüler einen
            Benutzernamen mit einer Zahl (zum Beispiel simon.p2).
          </span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton :text="zuletzt ? 'Fertig' : 'Abbrechen'" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Hinzufügen'" typ="submit" :gesperrt="laeuft" />
        </div>
      </form>

      <!-- Mehrere Kinder auf einmal -->
      <form v-else-if="art === 'mehrere' || art === 'import'" class="fenster" novalidate @submit.prevent="mehrereHinzufuegen">
        <p class="leise">Hat ein Schüler schon ein Konto bei einer anderen Lehrperson? Dann wählt er in seinem Konto-Menü «Klasse beitreten» und gibt den Code {{ klasse.code }} ein.</p>
        <label v-if="art === 'import'" class="datei">
          <span>Datei wählen (CSV oder Textdatei). In Excel: «Speichern unter» → «CSV».</span>
          <input type="file" accept=".csv,.txt,text/csv,text/plain" @change="dateiLesen" />
        </label>
        <p v-if="mehrereErgebnis" class="erfolg" role="status">
          <AppIcon name="haken" :size="18" />
          <span>
            {{ mehrereErgebnis.ok === 1 ? '1 Schüler ist dabei.' : `${mehrereErgebnis.ok} Schüler sind dabei.` }}
            Benutzername und Passwort stehen in der Liste.
          </span>
        </p>
        <p v-if="mehrereErgebnis?.fehlgeschlagen.length" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          <span>Diese Zeilen haben nicht geklappt. Sie stehen unten noch im Feld.</span>
        </p>
        <AppInput
          v-model="namenText"
          label="Namen, einen pro Zeile"
          :zeilen="8"
          platzhalter="Julian Wenkler&#10;Mia Berger&#10;Leon Roth"
          hinweis="Vorname und Nachname, zum Beispiel «Julian Wenkler». Auch «Wenkler, Julian» geht. Du kannst eine Liste aus Word oder Excel einfügen."
        />
        <ul v-if="gelesen.length" class="vorschauliste" aria-label="So werden die Namen gelesen">
          <li v-for="(g, i) in gelesen" :key="`${i}-${g.zeile}`" :class="{ 'vorschauliste__fehler': g.fehler }">
            <template v-if="g.fehler"><strong>{{ g.zeile }}</strong>: {{ g.fehler }}</template>
            <template v-else>
              <strong>{{ g.vorname }}</strong>, Nachname beginnt mit «{{ g.initial }}»
              <span v-if="schonDa[i]" class="leise klein"> · gleicher Name wie ein anderer Schüler, bekommt eine Zahl im Benutzernamen</span>
            </template>
          </li>
        </ul>
        <p v-if="zuViele" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          Das sind zu viele auf einmal. Bitte höchstens {{ NAMENLISTE_MAX }} Namen einfügen.
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton :text="mehrereErgebnis ? 'Fertig' : 'Abbrechen'" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton
            :text="laeuft ? 'Einen Moment …' : gueltige.length ? `${gueltige.length} hinzufügen` : 'Hinzufügen'"
            typ="submit"
            :gesperrt="laeuft || gueltige.length === 0 || zuViele"
          />
        </div>
      </form>

      <!-- Bestehende Kinder hinzufügen -->
      <div v-else-if="art === 'bestehende'" class="fenster">
        <p class="leise">Diese Schüler sind schon in einer deiner anderen Klassen.</p>
        <AppInput
          v-model="suche"
          label="Suchen"
          typ="search"
          platzhalter="Name, Benutzername oder Klasse"
          hinweis="Zum Beispiel «simon» oder «lena 5a»"
        />
        <p v-if="gefundeneKinder.length === 0" class="leise">Niemand gefunden.</p>
        <ul v-else class="auswahl">
          <li v-for="k in gefundeneKinder" :key="k.id">
            <label class="auswahl__punkt">
              <input v-model="auswahl" type="checkbox" :value="k.id" />
              <span>
                <strong>{{ anzeigename(k) }}</strong>
                <span class="leise klein"> · {{ k.benutzername }} · {{ klassenNamen(k.klassen) }}</span>
              </span>
            </label>
          </li>
        </ul>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton
            :text="laeuft ? 'Einen Moment …' : auswahl.length ? `Hinzufügen (${auswahl.length})` : 'Hinzufügen'"
            :gesperrt="laeuft || auswahl.length === 0"
            @click="bestehendeHinzufuegen"
          />
        </div>
      </div>

      <!-- Neues Passwort -->
      <div v-else-if="art === 'passwort' && kind" class="fenster">
        <template v-if="neuesPasswort">
          <p>Das neue Passwort von <strong>{{ anzeigename(kind) }}</strong>:</p>
          <p class="gross-passwort">
            <span class="mono">{{ neuesPasswort }}</span>
            <KopierKnopf :text="neuesPasswort" :label="`Passwort von ${anzeigename(kind)} kopieren`" />
          </p>
          <p class="leise klein">Es steht auch in der Liste, bis der Schüler es selbst ändert.</p>
          <div class="knoepfe">
            <AppButton text="Fertig" @click="fensterOffen = false" />
          </div>
        </template>
        <template v-else>
          <p>
            Möchtest du für <strong>{{ anzeigename(kind) }}</strong> ein neues Passwort erstellen? Das alte Passwort
            funktioniert danach nicht mehr.
          </p>
          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>
          <div class="knoepfe">
            <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
            <AppButton
              :text="laeuft ? 'Einen Moment …' : 'Neues Passwort erstellen'"
              :gesperrt="laeuft"
              @click="passwortZuruecksetzen"
            />
          </div>
        </template>
      </div>

      <!-- Klassen -->
      <div v-else-if="art === 'klassen' && kind" class="fenster">
        <p class="leise">In welchen Klassen ist {{ anzeigename(kind) }}?</p>
        <ul class="auswahl">
          <li v-for="k in alleKlassen" :key="k.id">
            <label class="auswahl__punkt">
              <input v-model="auswahl" type="checkbox" :value="k.id" />
              <strong>{{ k.name }}</strong>
            </label>
          </li>
        </ul>
        <p v-if="auswahl.length === 0" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>Der Schüler ist dann in keiner Klasse. Es bleibt aber gespeichert und kann später wieder hinzugefügt werden.</span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" :gesperrt="laeuft" @click="klassenSpeichern" />
        </div>
      </div>

      <!-- Name bearbeiten -->
      <form v-else-if="art === 'name' && kind" class="fenster" novalidate @submit.prevent="nameSpeichern">
        <div class="zeile">
          <AppInput v-model="vorname" label="Vorname" autocomplete="off" pflicht :fehler="vornameMeldung" />
          <AppInput v-model="initial" label="Nachname (1 bis 3 Buchstaben)" autocomplete="off" pflicht :fehler="versucht ? (initialFehler(initial, true) ?? undefined) : undefined" />
        </div>
        <p class="leise klein">Der Benutzername zum Anmelden bleibt <span class="mono">{{ kind.benutzername }}</span>.</p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" typ="submit" :gesperrt="laeuft" />
        </div>
      </form>

      <!-- Wobei braucht jemand Hilfe? -->
      <div v-else-if="art === 'status' && kind" class="fenster">
        <ul v-if="statusVon(kind.id).ohneStern.length" class="verlauf">
          <li v-for="t in statusVon(kind.id).ohneStern" :key="t.thema">
            <span>{{ themaName(t.thema) }}</span>
            <strong class="minus">{{ t.runden }} Runden ohne Stern</strong>
          </li>
        </ul>
        <p v-if="statusVon(kind.id).inaktivTage" class="warnung">
          <AppIcon name="uhr" :size="18" />
          <span>Seit {{ statusVon(kind.id).inaktivTage }} Tagen nicht mehr aktiv.</span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <p v-if="statusAufgaben === null" class="leise">Aufgaben werden geladen …</p>
        <HubAufgabenListe v-else :klasse-id="klasse.id" schmal :eintraege="statusAufgaben" />
        <RouterLink :to="`/lehrperson/klasse/${klasse.id}/kind/${kind.id}`" class="alles-link" @click="merken(kind.id)">
          Zur Seite von {{ anzeigename(kind) }}
          <AppIcon name="pfeil-rechts" :size="16" />
        </RouterLink>
      </div>

      <!-- Coins geben -->
      <div v-else-if="art === 'geben' && kind" class="fenster">
        <div class="schnell">
          <AppButton v-for="n in SCHNELL" :key="n" :text="`+${n}`" variante="sekundaer" :gesperrt="laeuft" @click="coinsGeben(n)" />
        </div>
        <form novalidate @submit.prevent="coinsGeben(coinsBetrag(betrag))">
          <AppInput v-model="betrag" label="Anderer Betrag" hinweis="Mit Minus abziehen, zum Beispiel -20" autocomplete="off" />
          <div class="knoepfe">
            <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
            <AppButton :text="laeuft ? 'Einen Moment …' : 'Geben'" typ="submit" :gesperrt="laeuft || !betrag.trim()" />
          </div>
        </form>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
      </div>

      <!-- Coins eines Kindes: Kontostand und Verlauf -->
      <div v-else-if="art === 'coins' && kind" class="fenster">
        <p class="kontostand"><AppMuenze :size="28" /> <strong>{{ fehlt.coins ? '–' : tausender(coinsVon(kind.id)) }}</strong> Coins</p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <p v-if="verlauf === null" class="leise">Wird geladen …</p>
        <p v-else-if="verlauf.length === 0" class="leise">Noch keine Buchungen.</p>
        <ul v-else class="verlauf">
          <li v-for="(b, i) in ganzerVerlauf ? verlauf : verlauf.slice(0, 3)" :key="i">
            <span>{{ buchungText(b) }}<small class="leise">{{ vorTagenText(b.zeit) }}</small></span>
            <strong :class="b.betrag >= 0 ? 'plus' : 'minus'">{{ b.betrag >= 0 ? '+' : '−' }}{{ tausender(Math.abs(b.betrag)) }}</strong>
          </li>
        </ul>
        <div class="knoepfe">
          <AppButton v-if="!ganzerVerlauf && (verlauf?.length ?? 0) > 3" text="Ganzer Verlauf ansehen" variante="sekundaer" @click="ganzerVerlauf = true" />
          <AppButton text="Schliessen" variante="sekundaer" @click="fensterOffen = false" />
        </div>
      </div>

      <!-- Coins an mehrere Kinder -->
      <div v-else-if="art === 'viele'" class="fenster">
        <template v-if="gegeben !== null">
          <p>{{ gegeben > 0 ? `Jeder Schüler hat ${tausender(gegeben)} Coins bekommen.` : `Jedem Schüler wurden ${tausender((-gegeben))} Coins abgezogen.` }}</p>
          <div class="knoepfe">
            <AppButton text="Fertig" @click="fensterOffen = false" />
          </div>
        </template>
        <form v-else novalidate @submit.prevent="vieleSpeichern">
          <AppInput v-model="betrag" label="Wie viele Coins pro Schüler?" hinweis="Mit Minus abziehen, zum Beispiel -20" pflicht />
          <p v-if="fehler" class="meldung" role="alert">
            <AppIcon name="warnung" :size="18" />
            {{ fehler }}
          </p>
          <div class="knoepfe">
            <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
            <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" typ="submit" :gesperrt="laeuft" />
          </div>
        </form>
      </div>

      <div v-else-if="art === 'loeschen' && kind" class="fenster">
        <p v-if="kind.konto_bei">
          Möchtest du <strong>{{ anzeigename(kind) }}</strong> aus allen deinen Klassen entfernen? Das Konto bei {{ kind.konto_bei }} bleibt bestehen.
        </p>
        <p v-else>
          Möchtest du <strong>{{ anzeigename(kind) }}</strong> wirklich löschen? Das Konto und alle Fortschritte werden
          gelöscht. Das kann man nicht rückgängig machen. Ist der Schüler auch bei einer anderen Lehrperson, bleibt das Konto dort bestehen.
        </p>
        <p v-if="andereKlassenDesKindes.length && !kind.konto_bei" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>
            Der Schüler ist auch in {{ klassenNamen(andereKlassenDesKindes) }} und wird dort ebenfalls gelöscht. Soll es nur
            diese Klasse verlassen, nutze stattdessen «Klassen ändern».
          </span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : kind.konto_bei ? 'Ja, entfernen' : 'Ja, löschen'" variante="gefahr" :gesperrt="laeuft" @click="loeschen" />
        </div>
      </div>
    </AppModal>
  </section>
</template>

<style scoped>
.alles-link {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
  margin-top: var(--abstand-2);
  color: var(--farbe-akzent);
  font-weight: var(--gewicht-halbfett);
  text-decoration: none;
}

.alles-link:hover {
  text-decoration: underline;
}

.person__link {
  color: inherit;
  text-decoration: none;
}

.person__link:hover {
  text-decoration: underline;
}

.person__link:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.leiste {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--abstand-3);
  margin-bottom: var(--abstand-3);
}

.leiste__knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
}

/* Alle Bedienelemente der Leiste gleich hoch, damit mehr Kinder sichtbar sind */
.leiste__knoepfe :deep(.menue__knopf) {
  height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  font-size: var(--text-klein);
}

.suchfeld {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  flex: 1 1 14rem;
  max-width: 20rem;
  height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius);
  background: var(--farbe-kopf);
  color: var(--farbe-text-leise);
}

.suchfeld:focus-within {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.suchfeld input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--farbe-text);
  font: inherit;
}

.muenzknopf,
.coins {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  border: var(--linie-duenn) solid var(--farbe-muenze-rand);
  background: var(--farbe-muenze-sanft);
  color: var(--farbe-text);
  font: inherit;
  font-weight: var(--gewicht-fett);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
}

.muenzknopf {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  font-size: var(--text-klein);
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.coins {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3) 0 var(--abstand-2);
  border-radius: var(--radius-rund);
}

.muenzknopf:hover {
  background: var(--hub-knopf-ruhig-hover);
}

.coins:hover {
  border-color: var(--rang-3);
}

.muenzknopf:focus-visible,
.coins:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.mono {
  font-variant-numeric: tabular-nums;
  letter-spacing: var(--abstand-code);
}

.leer {
  padding: var(--abstand-6) var(--abstand-5);
  border: var(--linie-gestrichelt) dashed var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
  text-align: center;
}

.leer h2 {
  margin: 0 0 var(--abstand-2);
  font-size: var(--text-gross);
}

.leer p {
  margin: 0 0 var(--abstand-4);
  color: var(--farbe-text-leise);
}

.leer__knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--abstand-2);
}

.meldung,
.warnung,
.erfolg {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  margin: 0;
}

.nochmal {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

/* Etwas Luft zur Liste darunter */
.meldung--abstand,
.sperrhinweis {
  margin-bottom: var(--abstand-3);
}

.sperrhinweis {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  margin-top: 0;
  color: var(--farbe-warn);
}

.konto-bei {
  font-size: var(--text-klein);
  font-weight: normal;
}

.meldung {
  color: var(--farbe-fehler);
}

.warnung {
  color: var(--farbe-warn);
}

.erfolg {
  padding: var(--abstand-3);
  border-radius: var(--radius-klein);
  background: var(--farbe-seite);
  color: var(--farbe-ok);
}

.erfolg span {
  color: var(--farbe-text);
}

/* ---------- Tabelle ---------- */
/* Kein «overflow» auf breiten Bildschirmen, sonst würde das «⋯»-Menü abgeschnitten */
.tabelle-rahmen {
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

@media (max-width: 960px) {
  .tabelle-rahmen {
    /* relative: sonst ragen die unsichtbaren Texte der Tabelle aus der Seite */
    position: relative;
    overflow-x: auto;
  }
}

.tabelle {
  width: 100%;
  border-collapse: collapse;
}

.tabelle th,
.tabelle td {
  padding: var(--abstand-1) var(--abstand-3);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;
}

.tabelle thead th {
  padding-top: var(--abstand-2);
  padding-bottom: var(--abstand-2);
  border-bottom-color: var(--farbe-rand-sanft);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.tabelle tbody tr:last-child th,
.tabelle tbody tr:last-child td {
  border-bottom: 0;
}

.tabelle tbody tr {
  transition: background var(--dauer-mittel) ease;
}

.tabelle tbody tr:hover {
  background: var(--farbe-zeile-hover);
}

.tabelle tbody tr.zeile--markiert {
  background: var(--farbe-akzent-sanft);
}

.haken {
  width: var(--abstand-6);
}

.haken input {
  width: var(--abstand-4);
  height: var(--abstand-4);
  accent-color: var(--farbe-akzent);
  cursor: pointer;
}

.person {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-3);
  font-weight: var(--gewicht-halbfett);
}

.passwort,
.aktiv {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
}

.aktiv__punkt {
  width: var(--punkt-groesse);
  height: var(--punkt-groesse);
  border-radius: var(--radius-rund);
}

.aktiv__punkt--online {
  background: var(--farbe-ok);
}

.aktiv__punkt--weg {
  background: var(--farbe-text-leise);
  opacity: 0.25;
}

.aktionen {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--abstand-1);
}

.markiert-leiste {
  position: sticky;
  bottom: var(--abstand-4);
  z-index: 6;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--abstand-3);
  width: fit-content;
  max-width: 100%;
  margin: var(--abstand-4) auto 0;
  padding: var(--abstand-3) var(--abstand-4);
  border: var(--linie-duenn) solid var(--farbe-akzent);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche-hover);
  box-shadow: var(--schatten-leiste);
}

.kontostand {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  font-size: var(--text-titel);
}

.verlauf__titel {
  margin: 0;
  font-size: var(--text-gross);
}

.verlauf {
  max-height: 30vh;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.verlauf li {
  display: flex;
  justify-content: space-between;
  gap: var(--abstand-3);
  padding: var(--abstand-2) 0;
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
}

.verlauf small {
  display: block;
  font-size: var(--text-klein);
}

.plus {
  color: var(--farbe-ok);
}

.minus {
  color: var(--farbe-fehler);
}

.sortknopf {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  cursor: pointer;
}

.sortknopf:hover {
  color: var(--farbe-text);
}

.unsichtbar {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* ---------- Fenster ---------- */
.fenster {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.fenster > p {
  margin: 0;
}

.fenster > form {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.fenster > form > p {
  margin: 0;
}

.vorschauliste {
  max-height: 220px;
  margin: 0;
  padding: var(--abstand-2) var(--abstand-3) var(--abstand-2) var(--abstand-5);
  overflow-y: auto;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius);
  font-size: var(--text-klein);
}

.vorschauliste__fehler {
  color: var(--farbe-fehler);
}

.aktiv--nie {
  color: var(--farbe-text-leise);
}

.coinsgeben {
  width: 6rem;
}

.plusknopf {
  display: inline-grid;
  place-items: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  margin-right: var(--abstand-2);
  color: var(--farbe-ok);
  cursor: pointer;
  border: 0;
  border-radius: var(--hub-knopf-radius);
  background: var(--hub-knopf-ruhig);
  box-shadow: var(--hub-knopf-ruhig-schatten);
}

.plusknopf:hover {
  background: var(--hub-knopf-ruhig-hover);
}

.plusknopf:focus-visible,
.pille:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.coinsgeben__meldung {
  color: var(--farbe-ok);
  font-size: var(--text-klein);
  font-variant-numeric: tabular-nums;
}

.pillen {
  display: inline-flex;
  flex-wrap: wrap;
  gap: var(--abstand-1);
}

.pille {
  padding: var(--abstand-1) var(--abstand-3);
  border: var(--linie-duenn) solid transparent;
  border-radius: var(--radius-rund);
  font: inherit;
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
  cursor: pointer;
}

.pille--rot {
  background: var(--farbe-fehler-sanft);
  color: var(--farbe-fehler);
}

.pille--orange {
  background: var(--farbe-warn-sanft);
  color: var(--farbe-warn);
}

.pille:hover {
  border-color: currentColor;
}

.schnell {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--abstand-2);
}

.datei {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.tabelle tbody tr.zeile--zurueck {
  background: var(--farbe-akzent-sanft);
}

.zeile {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--abstand-4);
}

@media (max-width: 480px) {
  .zeile {
    grid-template-columns: 1fr;
  }
}

.knoepfe {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--abstand-2);
}

.gross-passwort {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
}

.auswahl {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-1);
  max-height: 50vh;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

.auswahl__punkt {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border-radius: var(--radius-klein);
  cursor: pointer;
}

.auswahl__punkt:hover {
  background: var(--farbe-flaeche-hover);
}

.auswahl__punkt input {
  width: var(--abstand-5);
  height: var(--abstand-5);
  accent-color: var(--farbe-akzent);
}
</style>
