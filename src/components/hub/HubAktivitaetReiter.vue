<script setup lang="ts">
/* Reiter «Aktivität»: drei Karten, Zeitraum, pro Schüler die letzte Übung; ein Klick öffnet den Verlauf */
import AppAuswahl from '../ui/AppAuswahl.vue'
import HubLaden from './HubLaden.vue'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from '../../icons/AppIcon.vue'
import AppLeer from '../ui/AppLeer.vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import HubSchuelerSeitenfenster from './HubSchuelerSeitenfenster.vue'
import {
  aktivitaetText,
  anwesenheit,
  anzeigename,
  hubPauseKinderLaden,
  hubPraesenzLaden,
  hubSchuelerLaden,
  hubThemenNamenLaden,
  hubZeitraumLaden,
  proSchueler,
  uhrzeit,
  zeitraumGrenzen,
  type Anwesenheit,
  type HubKlasse,
  type HubSchueler,
  type Praesenz,
  type ZeitraumEintrag,
  type ZeitraumWahl,
} from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
const route = useRoute()

const schueler = ref<HubSchueler[]>([])
const eintraege = ref<ZeitraumEintrag[]>([])
const praesenz = ref(new Map<string, Praesenz>())
const themen = ref(new Map<string, string>())
const laedt = ref(true)
const fehler = ref('')
/** Das letzte stille Aktualisieren hat nicht geklappt (die Anzeige ist dann veraltet) */
const veraltet = ref(false)
const stand = ref(new Date())
const jetzt = ref(new Date())

const wahl = ref('heute')
const ZEITRAEUME: { id: ZeitraumWahl; label: string }[] = [
  { id: 'jetzt45', label: 'Letzte 45 Min.' },
  { id: 'heute', label: 'Heute' },
  { id: 'woche', label: '7 Tage' },
  { id: 'eigen', label: 'Zeitraum' },
]
const von = ref('')
const bis = ref('')
const grenzen = computed(() => zeitraumGrenzen(wahl.value as ZeitraumWahl, jetzt.value, von.value, bis.value))

let anfrage = 0
async function laden(leise = false) {
  const id = props.klasse.id
  const nr = ++anfrage
  jetzt.value = new Date()
  const g = grenzen.value
  if (!leise) fehler.value = ''
  try {
    const [k, p, e] = await Promise.all([hubSchuelerLaden(id), hubPraesenzLaden(), g ? hubZeitraumLaden(id, g.von, g.bis) : Promise.resolve([])])
    if (nr !== anfrage) return
    schueler.value = k
    praesenz.value = p
    eintraege.value = e
    jetzt.value = stand.value = new Date()
    veraltet.value = false
    fehler.value = ''
  } catch (e) {
    if (nr !== anfrage) return
    veraltet.value = leise
    if (!leise) fehler.value = e instanceof Error ? e.message : 'Die Aktivität konnte nicht geladen werden.'
  } finally {
    if (nr === anfrage) laedt.value = false
  }
}

const themaFilter = ref('')
const statusFilter = ref('')
const offenId = ref('')
/** Kinder, die 7 Tage nicht geübt haben */
const pause = ref(new Set<string>())
watch(
  () => props.klasse.id,
  (id) => {
    laedt.value = true
    themaFilter.value = offenId.value = ''
    /* Der Hinweis auf der Klassenkarte öffnet die Liste schon gefiltert */
    statusFilter.value = route.query.status === 'pause' ? 'pause' : ''
    pause.value = new Set()
    void hubPauseKinderLaden(id).then((p) => { if (id === props.klasse.id) pause.value = p }).catch(() => undefined)
    void laden()
    void hubThemenNamenLaden(id).then((m) => (themen.value = m)).catch(() => undefined)
  },
  { immediate: true },
)
watch([wahl, von, bis], () => void laden())

/* Live: alle 15 Sekunden leise neu laden */
let uhr = 0
onMounted(() => {
  uhr = window.setInterval(() => {
    jetzt.value = new Date()
    if (!document.hidden) void laden(true)
  }, 15_000)
})
onBeforeUnmount(() => window.clearInterval(uhr))

const zustand = (id: string): Anwesenheit => anwesenheit(praesenz.value.get(id), jetzt.value)
const ZUSTAND_TEXT: Record<Anwesenheit, string> = { online: 'Online', inaktiv: 'Inaktiv', offline: 'Offline' }
const heuteDa = (id: string) => {
  const z = praesenz.value.get(id)?.zuletzt
  return !!z && new Date(z).toDateString() === jetzt.value.toDateString()
}

/** Themen, die im Zeitraum vorkommen */
const themenWahl = computed(() =>
  [...new Set(eintraege.value.map((e) => e.thema).filter((t): t is string => !!t))]
    .map((id) => ({ id, name: themen.value.get(id) ?? id }))
    .sort((a, b) => a.name.localeCompare(b.name, 'de-CH')),
)
const gefiltert = computed(() => (themaFilter.value ? eintraege.value.filter((e) => e.thema === themaFilter.value) : eintraege.value))

interface Zeile {
  s: HubSchueler
  zustand: Anwesenheit
  tut: string | null
  letzte: ZeitraumEintrag | null
  runden: number
  anteil: number
}
type Spalte = 'name' | 'zeit' | 'runden' | 'ergebnis'
const sortSpalte = ref<Spalte>('zeit')
const sortAbwaerts = ref(true)
function sortieren(sp: Spalte) {
  sortAbwaerts.value = sortSpalte.value === sp ? !sortAbwaerts.value : sp !== 'name'
  sortSpalte.value = sp
}
const pfeil = (sp: Spalte) => (sortSpalte.value !== sp ? '' : sortAbwaerts.value ? '↓' : '↑')

const zeilen = computed<Zeile[]>(() => {
  const pro = proSchueler(gefiltert.value)
  const liste = schueler.value
    .map((s) => {
      const z = pro.get(s.id)
      const zu = zustand(s.id)
      const l = z?.letzte ?? null
      return { s, zustand: zu, tut: zu === 'offline' ? null : (praesenz.value.get(s.id)?.tut ?? null), letzte: l, runden: z?.runden ?? 0, anteil: l?.gesamt ? (l.richtig ?? 0) / l.gesamt : -1 }
    })
    .filter((z) => !themaFilter.value || z.letzte)
    .filter((z) => !statusFilter.value || (statusFilter.value === 'heute' ? heuteDa(z.s.id) : statusFilter.value === 'pause' ? pause.value.has(z.s.id) : z.zustand === statusFilter.value))
  const r = sortAbwaerts.value ? -1 : 1
  const wert: Record<Spalte, (z: Zeile) => number> = {
    name: () => 0,
    zeit: (z) => Date.parse(z.letzte?.zeit ?? '') || 0,
    runden: (z) => z.runden,
    ergebnis: (z) => z.anteil,
  }
  const nachName = (a: Zeile, b: Zeile) => anzeigename(a.s).localeCompare(anzeigename(b.s), 'de-CH')
  return liste.sort((a, b) => (sortSpalte.value === 'name' ? r * nachName(a, b) : r * (wert[sortSpalte.value](a) - wert[sortSpalte.value](b)) || nachName(a, b)))
})

const zahlen = computed(() => ({
  online: schueler.value.filter((s) => zustand(s.id) === 'online').length,
  heute: schueler.value.filter((s) => heuteDa(s.id)).length,
  runden: eintraege.value.filter((e) => e.art === 'solo').length,
}))
const filterUmschalten = (f: string) => (statusFilter.value = statusFilter.value === f ? '' : f)

const wann = (iso: string) => {
  const d = new Date(iso)
  return d.toDateString() === jetzt.value.toDateString() ? uhrzeit(iso) : `${d.toLocaleDateString('de-CH', { day: 'numeric', month: 'numeric' })} ${uhrzeit(iso)}`
}
const offen = computed(() => schueler.value.find((s) => s.id === offenId.value) ?? null)

const STATUS = [
  { wert: '', label: 'Alle' },
  { wert: 'online', label: 'Online' },
  { wert: 'inaktiv', label: 'Inaktiv' },
  { wert: 'offline', label: 'Offline' },
  { wert: 'heute', label: 'Heute aktiv' },
  { wert: 'pause', label: '7 Tage nicht geübt' },
]
</script>

<template>
  <section class="aktivitaet">
    <p v-if="fehler" class="fehler" role="alert">{{ fehler }} <button type="button" class="textknopf" @click="laden()">Nochmals versuchen</button></p>
    <HubLaden v-else-if="laedt" text="Aktivität wird geladen …" :anzahl="6" />
    <AppLeer v-else-if="schueler.length === 0" icon="personen" titel="Noch keine Schüler" text="Sobald Schüler in der Klasse sind, siehst du hier, was sie machen." />

    <template v-else>
      <ul class="karten">
        <li>
          <button type="button" class="karte" :aria-pressed="statusFilter === 'online'" @click="filterUmschalten('online')">
            <span class="karte__zahl"><span class="punkt punkt--online" aria-hidden="true" />{{ zahlen.online }}</span>
            <span class="leise">gerade online</span>
          </button>
        </li>
        <li>
          <button type="button" class="karte" :aria-pressed="statusFilter === 'heute'" @click="filterUmschalten('heute')">
            <span class="karte__zahl">{{ zahlen.heute }}</span>
            <span class="leise">heute aktiv</span>
          </button>
        </li>
        <li>
          <button type="button" class="karte" :aria-pressed="sortSpalte === 'runden'" @click="sortieren('runden')">
            <span class="karte__zahl">{{ zahlen.runden }}</span>
            <span class="leise">{{ zahlen.runden === 1 ? 'Übungsrunde' : 'Übungsrunden' }}{{ wahl === 'heute' ? ' heute' : ' im Zeitraum' }}</span>
          </button>
        </li>
      </ul>

      <div class="leiste">
        <AppPillGroup v-model="wahl" :optionen="ZEITRAEUME" label="Zeitraum wählen" />
        <span class="stand" :class="{ fehler: veraltet }" :role="veraltet ? 'alert' : undefined">
          {{ veraltet ? 'Aktualisieren hat nicht geklappt. ' : '' }}Stand {{ uhrzeit(stand.toISOString()) }}
          <button type="button" class="textknopf" @click="laden(true)">Aktualisieren</button>
        </span>
      </div>
      <div v-if="wahl === 'eigen'" class="leiste leiste--links">
        <label>Von <input v-model="von" type="date" /></label>
        <label>Bis <input v-model="bis" type="date" /></label>
        <span v-if="!grenzen" class="leise">Bitte beide Daten wählen.</span>
      </div>
      <div class="leiste leiste--links">
        <label>
          Thema
          <AppAuswahl v-model="themaFilter" label="Thema" :optionen="[{ wert: '', label: 'Alle' }, ...themenWahl.map((t) => ({ wert: t.id, label: t.name }))]" />
        </label>
        <label>
          Status
          <AppAuswahl v-model="statusFilter" label="Status" :optionen="STATUS" />
        </label>
      </div>

      <div class="rahmen">
        <table class="tabelle">
          <thead>
            <tr>
              <th scope="col"><button type="button" class="sortknopf" @click="sortieren('name')">Name <span aria-hidden="true">{{ pfeil('name') }}</span></button></th>
              <th scope="col">Letzte Übung</th>
              <th scope="col">Level</th>
              <th scope="col"><button type="button" class="sortknopf" @click="sortieren('runden')">Runden <span aria-hidden="true">{{ pfeil('runden') }}</span></button></th>
              <th scope="col"><button type="button" class="sortknopf" @click="sortieren('ergebnis')">Letztes Ergebnis <span aria-hidden="true">{{ pfeil('ergebnis') }}</span></button></th>
              <th scope="col"><button type="button" class="sortknopf" @click="sortieren('zeit')">Uhrzeit <span aria-hidden="true">{{ pfeil('zeit') }}</span></button></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="z in zeilen" :key="z.s.id" @click="offenId = z.s.id">
              <th scope="row">
                <button type="button" class="name" :title="`Verlauf von ${anzeigename(z.s)} öffnen`">
                  <span class="punkt" :class="`punkt--${z.zustand}`" :title="ZUSTAND_TEXT[z.zustand]" aria-hidden="true" />
                  {{ anzeigename(z.s) }}
                  <span class="unsichtbar">{{ ZUSTAND_TEXT[z.zustand] }}</span>
                </button>
              </th>
              <td class="was">
                <span v-if="z.tut" class="live">{{ z.tut }}</span>
                <template v-else-if="z.letzte">{{ aktivitaetText(z.letzte, themen).text }}</template>
                <span v-else class="leise">Noch keine Runde</span>
              </td>
              <td>{{ z.letzte?.stufe ?? '–' }}</td>
              <td>{{ z.runden }}</td>
              <td>
                <span v-if="z.letzte && aktivitaetText(z.letzte, themen).wert" class="pille" :class="`pille--${aktivitaetText(z.letzte, themen).ton}`">{{ aktivitaetText(z.letzte, themen).wert }}</span>
                <span v-else class="leise">–</span>
              </td>
              <td class="zeit">
                {{ z.letzte ? wann(z.letzte.zeit) : '–' }}
                <span class="pfeil" aria-hidden="true"><AppIcon name="winkel-rechts" :size="16" /></span>
              </td>
            </tr>
            <tr v-if="!zeilen.length">
              <td colspan="6" class="leise">Niemand passt zu diesem Filter.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <HubSchuelerSeitenfenster
      v-if="offen"
      :klasse-id="klasse.id"
      :schueler-id="offen.id"
      :name="anzeigename(offen)"
      :tut="zustand(offen.id) === 'offline' ? null : (praesenz.get(offen.id)?.tut ?? null)"
      :themen="themen"
      @zu="offenId = ''"
    />
  </section>
</template>

<style scoped>
.aktivitaet {
  display: grid;
  gap: var(--abstand-4);
}

.karten {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--abstand-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.karte {
  display: grid;
  width: 100%;
  height: 100%;
  padding: var(--abstand-3) var(--abstand-4);
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
  color: var(--farbe-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.karte:hover,
.karte[aria-pressed='true'] {
  border-color: var(--farbe-akzent);
}

.karte__zahl {
  display: flex;
  align-items: center;
  gap: var(--abstand-2);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
  font-variant-numeric: tabular-nums;
}

button:focus-visible,
select:focus-visible,
input:focus-visible {
  outline: var(--fokus-rahmen);
  outline-offset: var(--fokus-abstand);
}

.leiste {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--abstand-3);
}

.leiste--links {
  justify-content: flex-start;
}

.leiste label {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
}

input[type='date'] {
  min-height: var(--hoehe-bedienelement);
  padding: 0 var(--abstand-2);
  border: var(--linie-duenn) solid var(--farbe-rand);
  border-radius: var(--radius-klein);
  background: var(--farbe-seite);
  color: var(--farbe-text);
  font: inherit;
}

/* Unter 16 px zoomt das iPhone beim Antippen hinein */
@media (max-width: 760px) {
  input[type='date'] { font-size: 16px; }
}

.stand,
.leise {
  color: var(--farbe-text-leise);
}

.stand {
  font-size: var(--text-klein);
}

.fehler {
  color: var(--farbe-fehler);
}

.textknopf,
.sortknopf,
.name {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.textknopf {
  margin-left: var(--abstand-2);
  color: var(--farbe-akzent);
  text-decoration: underline;
}

.rahmen {
  overflow-x: auto;
  border: var(--linie-duenn) solid var(--flaeche-rand);
  border-radius: var(--radius-flaeche);
  background: var(--flaeche-verlauf);
  box-shadow: var(--flaeche-glanz), var(--schatten-flaeche);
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
  white-space: nowrap;
}

.tabelle thead th {
  color: var(--farbe-text-leise);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-halbfett);
}

.tabelle tbody tr {
  cursor: pointer;
}

.tabelle tbody tr:hover {
  background: var(--farbe-zeile-hover);
}

.tabelle tbody tr:last-child > * {
  border-bottom: 0;
}

.tabelle td.was {
  white-space: normal;
}

.name {
  display: inline-flex;
  align-items: center;
  gap: var(--abstand-2);
  font-weight: var(--gewicht-halbfett);
}

.live {
  color: var(--farbe-akzent);
}

.punkt {
  width: var(--punkt-groesse);
  height: var(--punkt-groesse);
  border-radius: var(--radius-rund);
}

.punkt--online {
  background: var(--farbe-ok);
}

.punkt--inaktiv {
  background: var(--farbe-warn);
}

.punkt--offline {
  background: var(--farbe-text-leise);
  opacity: 0.25;
}

.pille {
  display: inline-block;
  min-width: var(--aktivitaet-wert-min);
  padding: var(--abstand-1) var(--abstand-2);
  border-radius: var(--radius-rund);
  background: var(--farbe-akzent-sanft);
  font-size: var(--text-klein);
  font-weight: var(--gewicht-fett);
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.pille--gut {
  color: var(--farbe-ok);
}

.pille--mittel {
  background: var(--farbe-warn-sanft);
  color: var(--farbe-warn);
}

.pille--hilfe {
  background: var(--farbe-fehler-sanft);
  color: var(--farbe-fehler);
}

.zeit {
  font-variant-numeric: tabular-nums;
}

.pfeil {
  display: inline-flex;
  margin-left: var(--abstand-2);
  color: var(--farbe-text-leise);
  vertical-align: middle;
}

.unsichtbar {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

@media (max-width: 640px) {
  .karten {
    gap: var(--abstand-2);
  }
  .karte {
    padding: var(--abstand-2);
    font-size: var(--text-klein);
  }
}
</style>
