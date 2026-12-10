<script setup lang="ts">
/* Neuer Lehrer-Hub: Reiter «Schüler» einer Klasse – Liste, hinzufügen, Passwort, Klassen, löschen */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppModal from '../ui/AppModal.vue'
import AppBadge from '../ui/AppBadge.vue'
import KopierKnopf from '../ui/KopierKnopf.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  anzeigename,
  coinsBetrag,
  coinsLiveBeobachten,
  hubCoinsGeben,
  hubCoinsLaden,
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
/** Kinder dieser Klasse, die Hilfe brauchen */
const hilfe = ref<HilfeEintrag[]>([])

function hilfeVon(id: string): HilfeEintrag | undefined {
  return hilfe.value.find((h) => h.schuelerId === id && h.klasseId === props.klasse.id)
}

async function laden() {
  ladeFehler.value = ''
  try {
    const [inKlasse, alle, klassen, braucht, kontostaende] = await Promise.all([
      hubSchuelerLaden(props.klasse.id),
      hubSchuelerLaden(),
      hubKlassenLaden(),
      /* Ohne Hilfe-Angaben und Coins geht die Liste trotzdem */
      hubHilfeLaden().catch(() => []),
      hubCoinsLaden().catch(() => new Map<string, number>()),
    ])
    hilfe.value = braucht
    coins.value = kontostaende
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
    if (neu) coins.value = neu
  }, 10_000)
})
onBeforeUnmount(() => {
  coinsStopp?.()
  window.clearInterval(coinsTimer)
})
watch(() => props.klasse.id, laden)

const andereKinder = computed(() => alleKinder.value.filter((k) => !k.klassen.includes(props.klasse.id)))

function klassenNamen(ids: string[]): string {
  const namen = alleKlassen.value.filter((k) => ids.includes(k.id)).map((k) => k.name)
  return namen.length ? namen.join(', ') : 'keine Klasse'
}

/* ---------- Ein Fenster für alle Aktionen ---------- */
type Art = 'neu' | 'mehrere' | 'bestehende' | 'passwort' | 'klassen' | 'loeschen'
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

function schuelerText(anzahl: number): string {
  return anzahl === 1 ? '1 Schüler' : `${anzahl} Schüler`
}
</script>

<template>
  <section class="reiter-schueler">
    <div class="leiste">
      <p class="leise">{{ laedt ? 'Schüler werden geladen …' : `${schuelerText(schueler.length)} · ${coinsSumme.toLocaleString('de-CH')} Coins zusammen` }}</p>
      <div class="leiste__knoepfe">
        <AppButton
          v-if="andereKinder.length"
          text="Bestehende hinzufügen"
          icon="personen"
          variante="sekundaer"
          @click="oeffne('bestehende')"
        />
        <AppButton text="Mehrere Schüler" icon="personen" variante="sekundaer" @click="oeffne('mehrere')" />
        <AppButton text="Schüler" icon="plus" @click="oeffne('neu')" />
      </div>
    </div>

    <p v-if="ladeFehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ ladeFehler }}
    </p>

    <p v-else-if="!laedt && schueler.length === 0" class="leer">
      Noch keine Schüler in dieser Klasse. Klicke auf «+ Schüler», um Kinder hinzuzufügen.
    </p>

    <div v-if="!ladeFehler && schueler.length > 5" class="suche">
      <input v-model="listeSuche" class="suche__feld" type="search" autocomplete="off" placeholder="Schüler suchen" aria-label="Schüler suchen" />
    </div>

    <p v-if="!ladeFehler && schueler.length && angezeigt.length === 0" class="leer">Kein Schüler passt zur Suche.</p>

    <div v-else-if="schueler.length" class="tabelle-rahmen">
      <table class="tabelle">
        <thead>
          <tr>
            <th scope="col" :aria-sort="sortAria('name')"><button type="button" class="sortknopf" @click="sortieren('name')">Name <span aria-hidden="true">{{ sortPfeil('name') }}</span></button></th>
            <th scope="col">Benutzername</th>
            <th scope="col">Passwort</th>
            <th scope="col" class="zahl" :aria-sort="sortAria('coins')"><button type="button" class="sortknopf" @click="sortieren('coins')"><span aria-hidden="true">{{ sortPfeil('coins') }}</span> Coins</button></th>
            <th scope="col">Coins geben</th>
            <th scope="col"><span class="unsichtbar">Aktionen</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in angezeigt" :key="s.id">
            <th scope="row" class="name">
              {{ anzeigename(s) }}
              <AppBadge
                v-if="hilfeVon(s.id)"
                text="Hilfe"
                variante="hilfe"
                class="hilfe"
                :title="hilfeVon(s.id)!.gruende.map((g) => HILFE_TEXT[g]).join(' · ')"
              />
            </th>
            <td class="mono">{{ s.benutzername }}</td>
            <td>
              <span v-if="s.startpasswort" class="passwort">
                <span class="mono">{{ s.startpasswort }}</span>
                <KopierKnopf :text="s.startpasswort" :label="`Passwort von ${anzeigename(s)} kopieren`" />
              </span>
              <span v-else class="leise klein">vom Kind geändert</span>
            </td>
            <td class="zahl">{{ coinsVon(s.id).toLocaleString('de-CH') }}</td>
            <td class="coinsgeben">
              <form class="coinsgeben__zeile" novalidate @submit.prevent="coinsGeben(s)">
                <input
                  v-model="eingaben[s.id]"
                  class="coinsgeben__feld"
                  type="text"
                  inputmode="numeric"
                  autocomplete="off"
                  placeholder="50 oder -20"
                  :aria-label="`Coins für ${anzeigename(s)}: Zahl eintippen, mit Minus abziehen`"
                  :aria-invalid="coinsFehler[s.id] ? 'true' : undefined"
                  @input="coinsGetippt(s.id)"
                />
                <AppButton text="Geben" typ="submit" groesse="klein" variante="sekundaer" :gesperrt="coinsLaeuft === s.id || !(eingaben[s.id] ?? '').trim()" />
              </form>
              <p v-if="coinsFehler[s.id]" class="coinsgeben__meldung coinsgeben__meldung--fehler" role="alert">{{ coinsFehler[s.id] }}</p>
              <p v-else-if="coinsGegeben[s.id] !== undefined" class="coinsgeben__meldung" role="status">{{ vorzeichen(coinsGegeben[s.id]!) }} Coins</p>
            </td>
            <td class="aktionen-zelle"><div class="aktionen">
              <AppButton :text="`Neues Passwort für ${anzeigename(s)}`" icon="schluessel" nur-icon groesse="klein" variante="sekundaer" @click="oeffne('passwort', s)" />
              <AppButton text="Klassen" icon="gruppe" groesse="klein" variante="sekundaer" @click="oeffne('klassen', s)" />
              <AppButton :text="`${anzeigename(s)} löschen`" icon="papierkorb" nur-icon groesse="klein" variante="gefahr" @click="oeffne('loeschen', s)" />
            </div></td>
          </tr>
        </tbody>
      </table>
    </div>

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

      <div v-else-if="art === 'loeschen' && kind" class="fenster">
        <p>
          Möchtest du <strong>{{ anzeigename(kind) }}</strong> wirklich löschen? Das Konto und alle Fortschritte werden
          gelöscht. Das kann man nicht rückgängig machen.
        </p>
        <p v-if="andereKlassenDesKindes.length" class="warnung" role="status">
          <AppIcon name="warnung" :size="18" />
          <span>
            Das Kind ist auch in {{ klassenNamen(andereKlassenDesKindes) }} und wird dort ebenfalls gelöscht. Soll es nur
            diese Klasse verlassen, nutze stattdessen «Klassen».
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
.leiste {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--abstand-3);
  margin-bottom: var(--abstand-4);
}

.leiste p {
  margin: 0;
}

.leiste__knoepfe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-2);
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
  color: var(--farbe-text-leise);
  text-align: center;
}

.meldung,
.warnung,
.erfolg {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  margin: 0;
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
.tabelle-rahmen {
  overflow-x: auto;
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-gross);
  background: var(--farbe-flaeche);
}

.tabelle {
  width: 100%;
  border-collapse: collapse;
}

.tabelle th,
.tabelle td {
  padding: var(--abstand-3) var(--abstand-4);
  border-bottom: var(--linie-duenn) solid var(--farbe-linie);
  text-align: left;
  vertical-align: middle;
  white-space: nowrap;
}

.tabelle thead th {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.tabelle tbody tr:last-child th,
.tabelle tbody tr:last-child td {
  border-bottom: 0;
}

.tabelle tbody tr:hover {
  background: var(--farbe-flaeche-hover);
}

.name {
  font-weight: var(--gewicht-halbfett);
}

.hilfe {
  margin-left: var(--abstand-2);
}

.passwort {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-1);
}

.aktionen-zelle {
  width: 1%;
}

.aktionen {
  display: flex;
  justify-content: flex-end;
  gap: var(--abstand-2);
}

.suche {
  margin-bottom: var(--abstand-3);
}

.suche__feld {
  width: 100%;
  max-width: 320px;
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-3);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-flaeche);
  color: var(--farbe-text);
  font: inherit;
}

.suche__feld:focus-visible {
  outline: 2px solid var(--farbe-akzent);
  outline-offset: 1px;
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

/* Zahlen rechtsbündig, Ziffern gleich breit */
.zahl {
  text-align: right;
  font-variant-numeric: tabular-nums;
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

.coinsgeben__feld {
  width: 120px;
  min-height: var(--hoehe-bedienelement);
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
