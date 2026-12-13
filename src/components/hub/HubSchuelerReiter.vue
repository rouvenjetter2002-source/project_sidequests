<script setup lang="ts">
/* Neuer Lehrer-Hub: Reiter «Schüler» einer Klasse – Liste, hinzufügen, Passwort, Klassen, löschen */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppModal from '../ui/AppModal.vue'
import AppBadge from '../ui/AppBadge.vue'
import KopierKnopf from '../ui/KopierKnopf.vue'
import AppMenue, { type MenuePunkt } from '../ui/AppMenue.vue'
import AppMuenze from '../ui/AppMuenze.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  anzeigename,
  coinsBetrag,
  coinsLiveBeobachten,
  hubCoinsGeben,
  hubCoinsLaden,
  hubCoinsVerlauf,
  hubZuletztAktivLaden,
  aktivStufe,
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
  hubHilfeLaden,
  HILFE_TEXT,
  type HilfeEintrag,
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
const fehlt = ref({ hilfe: false, coins: false, aktiv: false })
const etwasFehlt = computed(() => fehlt.value.hilfe || fehlt.value.coins || fehlt.value.aktiv)
/** Kinder dieser Klasse, die Hilfe brauchen */
const hilfe = ref<HilfeEintrag[]>([])

function hilfeVon(id: string): HilfeEintrag | undefined {
  return hilfe.value.find((h) => h.schuelerId === id && h.klasseId === props.klasse.id)
}

async function laden() {
  ladeFehler.value = ''
  try {
    const [inKlasse, alle, klassen, braucht, kontostaende, aktivitaet] = await Promise.all([
      hubSchuelerLaden(props.klasse.id),
      hubSchuelerLaden(),
      hubKlassenLaden(),
      /* Ohne Hilfe-Angaben und Coins geht die Liste trotzdem. Was fehlt, wird als «–» gezeigt, nie als 0 oder «noch nie». */
      hubHilfeLaden().catch(() => null),
      hubCoinsLaden().catch(() => null),
      hubZuletztAktivLaden().catch(() => null),
    ])
    if (braucht) hilfe.value = braucht
    if (kontostaende) coins.value = kontostaende
    if (aktivitaet) aktiv.value = aktivitaet
    fehlt.value = { hilfe: !braucht, coins: !kontostaende, aktiv: !aktivitaet }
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

onMounted(laden)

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
    listeSuche.value = ''
    laden()
  },
)

/** Wann jedes Kind zuletzt da war */
const aktiv = ref(new Map<string, string | null>())
const zuletztVon = (id: string) => aktiv.value.get(id) ?? null
/** Angehakte Kinder (für «Coins geben» an mehrere) */
const markiert = ref<string[]>([])

const andereKinder = computed(() => alleKinder.value.filter((k) => !k.klassen.includes(props.klasse.id)))

function klassenNamen(ids: string[]): string {
  const namen = alleKlassen.value.filter((k) => ids.includes(k.id)).map((k) => k.name)
  return namen.length ? namen.join(', ') : 'keine Klasse'
}

/* ---------- Ein Fenster für alle Aktionen ---------- */
type Art = 'neu' | 'mehrere' | 'bestehende' | 'passwort' | 'klassen' | 'coins' | 'viele' | 'loeschen'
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
    case 'bestehende':
      return `Bestehende Schüler zu ${props.klasse.name} hinzufügen`
    case 'passwort':
      return `Neues Passwort für ${name}`
    case 'klassen':
      return `Klassen von ${name}`
    case 'coins':
      return `Coins von ${name}`
    case 'viele':
      return `Coins für ${empfaenger.value.length === 1 ? '1 Kind' : `${empfaenger.value.length} Kinder`}`
    case 'loeschen':
      return `${name} löschen?`
  }
  return ''
})

function oeffne(neueArt: Art, fuer: HubSchueler | null = null) {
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
  if (neueArt === 'coins' && fuer) verlaufLaden(fuer.id)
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
/** Was in der Spalte «Coins geben» eingetippt wurde (Kennung → Text) */
const eingaben = ref<Record<string, string>>({})
const coinsFehler = ref<Record<string, string>>({})
/** Letzte Änderung pro Kind, als Rückmeldung (Kennung → Betrag, negativ: abgezogen) */
const coinsGegeben = ref<Record<string, number>>({})
const coinsLaeuft = ref<string | null>(null)

async function coinsGeben(k: HubSchueler) {
  if (coinsLaeuft.value) return
  const zahl = coinsBetrag(eingaben.value[k.id] ?? '')
  if (typeof zahl === 'string') {
    coinsFehler.value = { ...coinsFehler.value, [k.id]: zahl }
    return
  }
  coinsFehler.value = { ...coinsFehler.value, [k.id]: '' }
  coinsLaeuft.value = k.id
  try {
    const neu = await hubCoinsGeben(k.id, zahl)
    coins.value = new Map(coins.value).set(k.id, neu)
    coinsGegeben.value = { ...coinsGegeben.value, [k.id]: zahl }
    eingaben.value = { ...eingaben.value, [k.id]: '' }
  } catch (e) {
    coinsFehler.value = { ...coinsFehler.value, [k.id]: e instanceof Error ? e.message : 'Etwas hat nicht geklappt.' }
  } finally {
    coinsLaeuft.value = null
  }
}

/** Beim Tippen verschwindet die alte Rückmeldung */
function coinsGetippt(id: string) {
  if (coinsFehler.value[id]) coinsFehler.value = { ...coinsFehler.value, [id]: '' }
  if (coinsGegeben.value[id] !== undefined) {
    const rest = { ...coinsGegeben.value }
    delete rest[id]
    coinsGegeben.value = rest
  }
}

const vorzeichen = (n: number) => `${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString('de-CH')}`

/* Verlauf eines Kindes (null: wird geladen) */
const verlauf = ref<CoinsBuchung[] | null>(null)
async function verlaufLaden(id: string) {
  try {
    const liste = await hubCoinsVerlauf(id)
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
function oeffneViele(ids: string[]) {
  empfaenger.value = [...ids]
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
const sortSpalte = ref<'name' | 'coins'>('name')
const sortAbwaerts = ref(false)
const angezeigt = computed(() => {
  const liste = schueler.value.filter((k) => passtZurSuche(`${anzeigename(k)} ${k.benutzername}`, listeSuche.value))
  const r = sortAbwaerts.value ? -1 : 1
  return liste.sort((a, b) =>
    sortSpalte.value === 'coins'
      ? r * (coinsVon(a.id) - coinsVon(b.id)) || anzeigename(a).localeCompare(anzeigename(b), 'de-CH')
      : r * anzeigename(a).localeCompare(anzeigename(b), 'de-CH', { sensitivity: 'base' }),
  )
})
const coinsSumme = computed(() => schueler.value.reduce((summe, k) => summe + coinsVon(k.id), 0))
function sortieren(spalte: 'name' | 'coins') {
  if (sortSpalte.value === spalte) sortAbwaerts.value = !sortAbwaerts.value
  else {
    sortSpalte.value = spalte
    sortAbwaerts.value = spalte === 'coins'
  }
}
const sortPfeil = (spalte: 'name' | 'coins') => (sortSpalte.value !== spalte ? '' : sortAbwaerts.value ? '↓' : '↑')
const sortAria = (spalte: 'name' | 'coins') => (sortSpalte.value !== spalte ? 'none' : sortAbwaerts.value ? 'descending' : 'ascending')

const alleMarkiert = computed(() => angezeigt.value.length > 0 && angezeigt.value.every((s) => markiert.value.includes(s.id)))
function alleUmschalten() {
  const ids = angezeigt.value.map((s) => s.id)
  markiert.value = alleMarkiert.value ? markiert.value.filter((id) => !ids.includes(id)) : [...new Set([...markiert.value, ...ids])]
}
const aktivDieseWoche = computed(() => schueler.value.filter((s) => aktivStufe(zuletztVon(s.id)) === 'frisch').length)
const anzahlHilfe = computed(() => schueler.value.filter((s) => hilfeVon(s.id)).length)
const initialen = (s: HubSchueler) => `${s.vorname.charAt(0)}${s.initial.charAt(0)}`.toLocaleUpperCase('de-CH')
/** Jedes Kind behält seine Farbe, auch wenn man sortiert oder sucht */
const farbeVon = (id: string) => (schueler.value.findIndex((s) => s.id === id) % 6) + 1

const MENUE: MenuePunkt[] = [
  { id: 'passwort', text: 'Neues Passwort', icon: 'schluessel' },
  { id: 'klassen', text: 'Klassen ändern', icon: 'gruppe' },
  { id: 'coins', text: 'Coins-Verlauf' },
  { id: 'loeschen', text: 'Löschen', icon: 'papierkorb', gefahr: true },
]
</script>

<template>
  <section class="reiter-schueler">
    <p v-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>
    <p v-else-if="laedt" class="leise">Schüler werden geladen …</p>

    <div v-else-if="schueler.length === 0" class="leer">
      <h2>Noch keine Kinder in dieser Klasse</h2>
      <p>1. Kinder anlegen · 2. Zugangsdaten verteilen · 3. Kurse einschalten</p>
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
      <ul class="zahlen">
        <li class="zahlkarte">
          <span class="zahlkarte__zeichen"><AppIcon name="gruppe" :size="22" /></span>
          <span><strong>{{ schueler.length }}</strong><small>{{ schueler.length === 1 ? 'Kind' : 'Kinder' }}</small></span>
        </li>
        <li class="zahlkarte">
          <span class="zahlkarte__zeichen zahlkarte__zeichen--muenze"><AppMuenze :size="24" /></span>
          <span><strong>{{ fehlt.coins ? '–' : coinsSumme.toLocaleString('de-CH') }}</strong><small>Coins in der Klasse</small></span>
        </li>
        <li class="zahlkarte">
          <span class="zahlkarte__zeichen"><AppIcon name="uhr" :size="22" /></span>
          <span><strong>{{ fehlt.aktiv ? '–' : `${aktivDieseWoche} von ${schueler.length}` }}</strong><small>diese Woche aktiv</small></span>
        </li>
        <li class="zahlkarte">
          <span class="zahlkarte__zeichen zahlkarte__zeichen--warn"><AppIcon name="warnung" :size="22" /></span>
          <span><strong>{{ fehlt.hilfe ? '–' : anzahlHilfe }}</strong><small>{{ anzahlHilfe === 1 ? 'braucht Hilfe' : 'brauchen Hilfe' }}</small></span>
        </li>
      </ul>

      <div class="leiste">
        <label class="suchfeld">
          <AppIcon name="suche" :size="18" />
          <input v-model="listeSuche" type="search" autocomplete="off" placeholder="Kind suchen" aria-label="Kind suchen" />
        </label>
        <div class="leiste__knoepfe">
          <button type="button" class="muenzknopf" @click="oeffneViele(schueler.map((s) => s.id))">
            <AppMuenze />
            Coins an alle
          </button>
          <AppButton v-if="andereKinder.length" text="Bestehende hinzufügen" icon="personen" variante="sekundaer" @click="oeffne('bestehende')" />
          <AppButton text="Mehrere Schüler" icon="personen" variante="sekundaer" @click="oeffne('mehrere')" />
          <AppButton text="Schüler" icon="plus" @click="oeffne('neu')" />
        </div>
      </div>

      <div class="tabelle-rahmen">
        <table class="tabelle">
          <thead>
            <tr>
              <th scope="col" class="haken"><input type="checkbox" :checked="alleMarkiert" aria-label="Alle auswählen" @change="alleUmschalten" /></th>
              <th scope="col" :aria-sort="sortAria('name')"><button type="button" class="sortknopf" @click="sortieren('name')">Name <span aria-hidden="true">{{ sortPfeil('name') }}</span></button></th>
              <th scope="col">Benutzername</th>
              <th scope="col">Passwort</th>
              <th scope="col">Zuletzt aktiv</th>
              <th scope="col" :aria-sort="sortAria('coins')"><button type="button" class="sortknopf" @click="sortieren('coins')">Coins <span aria-hidden="true">{{ sortPfeil('coins') }}</span></button></th>
              <th scope="col">Coins geben</th>
              <th scope="col"><span class="unsichtbar">Aktionen</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in angezeigt" :key="s.id" :class="{ 'zeile--markiert': markiert.includes(s.id) }">
              <td class="haken"><input v-model="markiert" type="checkbox" :value="s.id" :aria-label="`${anzeigename(s)} auswählen`" /></td>
              <th scope="row">
                <span class="person">
                  <span class="person__kreis" :class="`person__kreis--${farbeVon(s.id)}`" aria-hidden="true">{{ initialen(s) }}</span>
                  <RouterLink class="person__link" :to="`/lehrperson/klasse/${klasse.id}/kind/${s.id}`" title="Sterne, Runden und Fehler ansehen">{{ anzeigename(s) }}</RouterLink>
                  <AppBadge v-if="hilfeVon(s.id)" text="Hilfe" variante="hilfe" :title="hilfeVon(s.id)!.gruende.map((g) => HILFE_TEXT[g]).join(' · ')" />
                </span>
              </th>
              <td class="mono leise">{{ s.benutzername }}</td>
              <td>
                <span v-if="s.startpasswort" class="passwort">
                  <span class="mono">{{ s.startpasswort }}</span>
                  <KopierKnopf :text="s.startpasswort" :label="`Passwort von ${anzeigename(s)} kopieren`" />
                </span>
                <span v-else class="leise" title="Das Kind hat sein Passwort selbst geändert."><span aria-hidden="true">–</span><span class="unsichtbar">vom Kind geändert</span></span>
              </td>
              <td>
                <span v-if="fehlt.aktiv" class="leise">–</span>
                <span v-else class="aktiv" :class="{ 'aktiv--nie': aktivStufe(zuletztVon(s.id)) === 'nie' }">
                  <span class="aktiv__punkt" :class="`aktiv__punkt--${aktivStufe(zuletztVon(s.id))}`" aria-hidden="true" />
                  {{ vorTagenText(zuletztVon(s.id)) }}
                </span>
              </td>
              <td>
                <button type="button" class="coins" :title="`Coins und Verlauf von ${anzeigename(s)}`" :aria-label="`${fehlt.coins ? 'Unbekannte Anzahl' : coinsVon(s.id)} Coins, Verlauf von ${anzeigename(s)} öffnen`" @click="oeffne('coins', s)">
                  <AppMuenze />
                  {{ fehlt.coins ? '–' : coinsVon(s.id).toLocaleString('de-CH') }}
                </button>
              </td>
            <td class="coinsgeben">
              <form class="coinsgeben__zeile" :class="{ 'coinsgeben__zeile--sichtbar': (eingaben[s.id] ?? '').trim() || coinsFehler[s.id] || coinsGegeben[s.id] !== undefined }" novalidate @submit.prevent="coinsGeben(s)">
                <input
                  v-model="eingaben[s.id]"
                  class="coinsgeben__feld"
                  type="text"
                  inputmode="numeric"
                  autocomplete="off"
                  placeholder="z. B. 50"
                  :aria-label="`Coins für ${anzeigename(s)}: Zahl eintippen, mit Minus abziehen`"
                  :aria-invalid="coinsFehler[s.id] ? 'true' : undefined"
                  @input="coinsGetippt(s.id)"
                />
                <AppButton text="Geben" typ="submit" groesse="klein" variante="sekundaer" :gesperrt="coinsLaeuft === s.id || !(eingaben[s.id] ?? '').trim()" />
              </form>
              <p v-if="coinsFehler[s.id]" class="coinsgeben__meldung coinsgeben__meldung--fehler" role="alert">{{ coinsFehler[s.id] }}</p>
              <p v-else-if="coinsGegeben[s.id] !== undefined" class="coinsgeben__meldung" role="status">{{ vorzeichen(coinsGegeben[s.id]!) }} Coins</p>
            </td>
              <td>
                <span class="aktionen">
                  <AppMenue :punkte="MENUE" :label="`Weitere Aktionen für ${anzeigename(s)}`" @waehle="oeffne($event as Art, s)" />
                </span>
              </td>
            </tr>
            <tr v-if="angezeigt.length === 0">
              <td colspan="8" class="leise">Kein Kind gefunden.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="markiert.length" class="markiert-leiste" role="status">
        <strong>{{ markiert.length === 1 ? '1 Kind ausgewählt' : `${markiert.length} Kinder ausgewählt` }}</strong>
        <AppButton text="Coins geben" @click="oeffneViele(markiert)" />
        <AppButton text="Auswahl aufheben" variante="sekundaer" @click="markiert = []" />
      </div>
    </template>

    <AppModal v-model:offen="fensterOffen" :titel="fensterTitel">
      <!-- Neues Kind -->
      <form v-if="art === 'neu'" ref="formular" class="fenster" novalidate @submit.prevent="hinzufuegen">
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
            «{{ vorschau }}» gibt es in dieser Klasse schon. Damit man die Kinder unterscheiden kann, darfst du beim
            Nachnamen bis zu 3 Buchstaben eingeben (zum Beispiel «Pi»). Lässt du es so, bekommt das Kind einen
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
      <form v-else-if="art === 'mehrere'" class="fenster" novalidate @submit.prevent="mehrereHinzufuegen">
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
              <span v-if="schonDa[i]" class="leise klein"> · gleicher Name wie ein anderes Kind, bekommt eine Zahl im Benutzernamen</span>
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
        <p class="leise">Diese Kinder sind schon in einer deiner anderen Klassen.</p>
        <AppInput
          v-model="suche"
          label="Suchen"
          typ="search"
          platzhalter="Name, Benutzername oder Klasse"
          hinweis="Zum Beispiel «simon» oder «lena 5a»"
        />
        <p v-if="gefundeneKinder.length === 0" class="leise">Kein Kind gefunden.</p>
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
          <p class="leise klein">Es steht auch in der Liste, bis das Kind es selbst ändert.</p>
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
          <span>Das Kind ist dann in keiner Klasse. Es bleibt aber gespeichert und kann später wieder hinzugefügt werden.</span>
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

      <!-- Coins eines Kindes: Kontostand und Verlauf -->
      <div v-else-if="art === 'coins' && kind" class="fenster">
        <p class="kontostand"><AppMuenze :size="28" /> <strong>{{ fehlt.coins ? '–' : coinsVon(kind.id).toLocaleString('de-CH') }}</strong> Coins</p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <h3 class="verlauf__titel">Verlauf</h3>
        <p v-if="verlauf === null" class="leise">Wird geladen …</p>
        <p v-else-if="verlauf.length === 0" class="leise">Noch keine Buchungen.</p>
        <ul v-else class="verlauf">
          <li v-for="(b, i) in verlauf" :key="i">
            <span>{{ buchungText(b) }}<small class="leise">{{ vorTagenText(b.zeit) }}</small></span>
            <strong :class="b.betrag >= 0 ? 'plus' : 'minus'">{{ b.betrag >= 0 ? '+' : '−' }}{{ Math.abs(b.betrag).toLocaleString('de-CH') }}</strong>
          </li>
        </ul>
        <RouterLink :to="`/lehrperson/klasse/${klasse.id}/kind/${kind.id}?reiter=verlauf`" class="alles-link">
          Alles von {{ anzeigename(kind) }} ansehen
          <AppIcon name="pfeil-rechts" :size="16" />
        </RouterLink>
        <div class="knoepfe">
          <AppButton text="Schliessen" variante="sekundaer" @click="fensterOffen = false" />
        </div>
      </div>

      <!-- Coins an mehrere Kinder -->
      <div v-else-if="art === 'viele'" class="fenster">
        <template v-if="gegeben !== null">
          <p>{{ gegeben > 0 ? `Jedes Kind hat ${gegeben.toLocaleString('de-CH')} Coins bekommen.` : `Jedem Kind wurden ${(-gegeben).toLocaleString('de-CH')} Coins abgezogen.` }}</p>
          <div class="knoepfe">
            <AppButton text="Fertig" @click="fensterOffen = false" />
          </div>
        </template>
        <form v-else novalidate @submit.prevent="vieleSpeichern">
          <AppInput v-model="betrag" label="Wie viele Coins pro Kind?" hinweis="Mit Minus abziehen, zum Beispiel -20" pflicht />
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
        <p>
          Möchtest du <strong>{{ anzeigename(kind) }}</strong> wirklich löschen? Das Konto und alle Fortschritte werden
          gelöscht. Das kann man nicht rückgängig machen.
        </p>
        <p v-if="andereKlassenDesKindes.length" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>
            Das Kind ist auch in {{ klassenNamen(andereKlassenDesKindes) }} und wird dort ebenfalls gelöscht. Soll es nur
            diese Klasse verlassen, nutze stattdessen «Klassen ändern».
          </span>
        </p>
        <p v-if="fehler" class="meldung" role="alert">
          <AppIcon name="warnung" :size="18" />
          {{ fehler }}
        </p>
        <div class="knoepfe">
          <AppButton text="Abbrechen" variante="sekundaer" @click="fensterOffen = false" />
          <AppButton :text="laeuft ? 'Einen Moment …' : 'Ja, löschen'" variante="gefahr" :gesperrt="laeuft" @click="loeschen" />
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

.zahlen {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: var(--abstand-3);
  margin: 0 0 var(--abstand-5);
  padding: 0;
  list-style: none;
}

.zahlkarte {
  display: flex;
  align-items: center;
  gap: var(--abstand-3);
  padding: var(--abstand-4) var(--abstand-5);
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

.zahlkarte__zeichen {
  display: grid;
  place-items: center;
  width: var(--hoehe-bedienelement);
  height: var(--hoehe-bedienelement);
  border-radius: var(--radius);
  background: var(--farbe-akzent-sanft);
  color: var(--farbe-akzent);
}

.zahlkarte__zeichen--muenze {
  background: var(--farbe-muenze-sanft);
}

.zahlkarte__zeichen--warn {
  background: var(--farbe-warn-sanft);
  color: var(--farbe-warn);
}

.zahlkarte strong {
  display: block;
  font-size: var(--text-titel);
  letter-spacing: var(--buchstaben-titel);
  font-variant-numeric: tabular-nums;
}

.zahlkarte small {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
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

.suchfeld {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  flex: 1 1 14rem;
  max-width: 20rem;
  height: var(--hoehe-bedienelement);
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
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-4);
  border-radius: var(--radius);
}

.coins {
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3) 0 var(--abstand-2);
  border-radius: var(--radius-rund);
}

.muenzknopf:hover,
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
  border: var(--linie-duenn) solid var(--farbe-rand-sanft);
  border-radius: var(--radius-gross);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
}

@media (max-width: 960px) {
  .tabelle-rahmen {
    overflow-x: auto;
  }
}

.tabelle {
  width: 100%;
  border-collapse: collapse;
}

.tabelle th,
.tabelle td {
  padding: var(--abstand-3);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;
}

.tabelle thead th {
  padding-top: var(--abstand-4);
  padding-bottom: var(--abstand-4);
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

.person__kreis {
  display: grid;
  place-items: center;
  width: var(--hoehe-bedienelement-klein);
  height: var(--hoehe-bedienelement-klein);
  border-radius: var(--radius-rund);
  color: var(--rang-text);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
}

.person__kreis--1 { background: var(--farbe-akzent); }
.person__kreis--2 { background: var(--rang-6); }
.person__kreis--3 { background: var(--rang-3); }
.person__kreis--4 { background: var(--rang-1); }
.person__kreis--5 { background: var(--rang-2); }
.person__kreis--6 { background: var(--rang-5); }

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

.aktiv__punkt--frisch {
  background: var(--farbe-ok);
}

.aktiv__punkt--alt {
  background: var(--farbe-warn);
}

.aktiv__punkt--nie {
  background: var(--farbe-text-leise);
  opacity: 0.4;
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

.coinsgeben__zeile {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
}

/* Ruhige Liste: das Feld zum Coins-Geben erscheint erst, wenn man mit der Maus über die Zeile fährt
   (oder mit der Tastatur hineinspringt). Auf Tablets und Handys ist es immer sichtbar. */
@media (hover: hover) {
  .coinsgeben__zeile {
    opacity: 0;
    transition: opacity var(--dauer-mittel) ease;
  }
  .tabelle tbody tr:hover .coinsgeben__zeile,
  .coinsgeben__zeile:focus-within,
  .coinsgeben__zeile--sichtbar {
    opacity: 1;
  }
}

.aktiv--nie {
  color: var(--farbe-text-leise);
}

.coinsgeben__feld {
  width: var(--coins-feld-breite);
  min-height: var(--hoehe-bedienelement-klein);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-seite);
  color: var(--farbe-text);
  font: inherit;
  font-size: var(--text-normal);
}

.coinsgeben__feld:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.coinsgeben__meldung {
  margin: var(--abstand-1) 0 0;
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

.coinsgeben__meldung--fehler {
  color: var(--farbe-fehler);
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
