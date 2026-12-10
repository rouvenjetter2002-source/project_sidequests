<script setup lang="ts">
/* Fortschritt einer Klasse: Kurs wählen, dann Kinder × Themen mit der Stufe (1–7) und dem Prozent */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import AppAufklapp from '../ui/AppAufklapp.vue'
import AppTable, { type Spalte } from '../ui/AppTable.vue'
import StufeFeld from '../ui/StufeFeld.vue'
import AppBadge from '../ui/AppBadge.vue'
import AppIcon from '../../icons/AppIcon.vue'
import {
  anzeigename,
  api,
  GRUNDKURSE,
  HILFE_TEXT,
  hubEigeneGrundkursThemen,
  hubFehlerLaden,
  hubRundenProKursLaden,
  hubSchuelerLaden,
  hubThemenLaden,
  hubThemenStandLaden,
  trefferProzent,
  type FehlerZeile,
  type KursRundenStand,
  vorTagenText,
  standVon,
  sterneLiveBeobachten,
  type GrundkursId,
  type HubKlasse,
  type HubKurs,
  type HubSchueler,
  type Thema,
  type ThemenStandZeile,
} from '../../api'

const props = defineProps<{
  klasse: HubKlasse
  /** Eingeschaltete Grundkurse der Klasse */
  grundkurse: GrundkursId[]
  /** Eingeschaltete eigene Kurse der Klasse */
  eigene: HubKurs[]
}>()

const kurse = computed(() => [
  ...GRUNDKURSE.filter((g) => props.grundkurse.includes(g.id)).map((g) => ({ id: g.id as string, name: g.name, eigen: false })),
  ...props.eigene.map((k) => ({ id: k.id, name: k.name, eigen: true })),
])
const kinder = ref<HubSchueler[]>([])
const stand = ref<ThemenStandZeile[]>([])
const laedt = ref(true)
const fehler = ref('')
const runden = ref<KursRundenStand[]>([])
const fehlerListe = ref<FehlerZeile[]>([])
const rundenVon = (kindId: string, kursId: string) => runden.value.find((r) => r.schuelerId === kindId && r.fach === kursId)
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
/** Braucht das Kind in diesem Kurs Hilfe? (3 Runden hintereinander ohne Stern in einem Thema) */
const brauchtHilfe = (kindId: string, kursId: string) => (rundenVon(kindId, kursId)?.ohneStern ?? 0) >= 3
const anzahlHilfe = (kursId: string) => kinder.value.filter((k) => brauchtHilfe(k.id, kursId)).length
/** Letzte Runde eines Kindes in diesem Kurs */
const zuletztVon = (kindId: string, kursId: string) => vorTagenText(rundenVon(kindId, kursId)?.letzte ?? null)

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      kinder.value = await hubSchuelerLaden(id)
      stand.value = await hubThemenStandLaden(kinder.value.map((k) => k.id))
      runden.value = await hubRundenProKursLaden(id).catch(() => [])
      fehlerListe.value = await hubFehlerLaden(id).catch(() => [])
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Der Fortschritt konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

/* Sterne live: Bekommt ein Kind der Klasse einen Stern, werden Stand und Runden sofort neu geladen (ohne «wird geladen») */
let leiseLaeuft = false
async function leiseNeuLaden() {
  if (leiseLaeuft || laedt.value || kinder.value.length === 0) return
  leiseLaeuft = true
  const id = props.klasse.id
  try {
    const neuerStand = await hubThemenStandLaden(kinder.value.map((k) => k.id))
    const neueRunden = await hubRundenProKursLaden(id).catch(() => runden.value)
    const neueFehler = await hubFehlerLaden(id).catch(() => fehlerListe.value)
    if (id !== props.klasse.id) return
    stand.value = neuerStand
    runden.value = neueRunden
    fehlerListe.value = neueFehler
  } catch {
    /* Beim nächsten Mal klappt es wieder */
  } finally {
    leiseLaeuft = false
  }
}
let liveStopp: (() => void) | null = null
watch(
  () => props.klasse.id,
  (id) => {
    liveStopp?.()
    liveStopp = sterneLiveBeobachten(() => void leiseNeuLaden(), id)
  },
  { immediate: true },
)
onBeforeUnmount(() => liveStopp?.())

/** Themen jedes eingeschalteten Kurses */
const themenVon = ref<Record<string, Thema[]>>({})
watch(
  kurse,
  async (liste) => {
    const neu: Record<string, Thema[]> = {}
    for (const k of liste) {
      neu[k.id] = k.eigen
        ? (await hubThemenLaden(k.id).catch(() => [])).map((t) => ({ id: t.id, fachId: k.id, name: t.name }))
        : [
            ...(await api.getThemen(k.id)),
            /* Eigene Themen der Lehrperson in diesem Grundkurs */
            ...(await hubEigeneGrundkursThemen(k.id as GrundkursId).catch(() => [])).map((t) => ({ id: t.id, fachId: k.id, name: t.name })),
          ]
    }
    themenVon.value = neu
  },
  { immediate: true },
)

const zeilen = computed(() => kinder.value.map((k) => ({ id: k.id, name: anzeigename(k) })))
const themaSpalten: Spalte[] = [
  { key: 'name', label: 'Name' },
  { key: '_stufe', label: 'Stufe und Fortschritt', ausrichtung: 'mitte' },
]
const fehlerVon = (themaId: string) => fehlerListe.value.filter((f) => f.thema === themaId)
/** Überblick der Klasse: pro Kind eine Spalte je Kurs */
const klassenSpalten = computed<Spalte[]>(() => [
  { key: 'name', label: 'Name' },
  ...kurse.value.map((k) => ({ key: `kurs:${k.id}`, label: k.name, ausrichtung: 'mitte' as const })),
])
/** Sterne eines Kindes in den Themen eines Kurses, und wie viele Sterne es dort höchstens gibt (7 pro Thema) */
function sterneImKurs(kindId: string, kursId: string): { sterne: number; moeglich: number } {
  const themen = themenVon.value[kursId] ?? []
  const ids = new Set(themen.map((t) => t.id))
  const sterne = stand.value.filter((z) => z.schuelerId === kindId && ids.has(z.thema)).reduce((summe, z) => summe + z.sterne, 0)
  return { sterne, moeglich: themen.length * 7 }
}
/* Bei vielen Kursen zeigt der Überblick zuerst nur einen Kurs, sonst alle nebeneinander */
const ansicht = ref('alle')
const ansichtPillen = computed(() => [{ id: 'alle', label: 'Alle Kurse' }, ...kurse.value.map((k) => ({ id: k.id, label: k.name }))])
watch(
  kurse,
  (liste) => {
    if (ansicht.value !== 'alle' && !liste.some((k) => k.id === ansicht.value)) ansicht.value = 'alle'
    else if (ansicht.value === 'alle' && liste.length > 4) ansicht.value = liste[0]!.id
  },
  { immediate: true },
)
const gewaehlterKurs = computed(() => kurse.value.find((k) => k.id === ansicht.value))
const kursSpalten: Spalte[] = [
  { key: 'name', label: 'Name' },
  { key: '_sterne', label: 'Sterne', ausrichtung: 'mitte' },
  { key: '_runden', label: 'Runden' },
  { key: '_zuletzt', label: 'Zuletzt aktiv' },
  { key: '_hilfe', label: 'Hilfe', ausrichtung: 'mitte' },
]
const themenText = (n: number) => (n === 1 ? '1 Thema' : `${n} Themen`)
</script>

<template>
  <section class="fortschritt" aria-label="Fortschritt Solo">
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="laedt" class="leise">Wird geladen …</p>
    <p v-else-if="kurse.length === 0" class="leise">In dieser Klasse ist kein Kurs eingeschaltet.</p>
    <template v-else>
      <AppAufklapp titel="Überblick über die Klasse" :zusatz="`${kurse.length} ${kurse.length === 1 ? 'Kurs' : 'Kurse'}`" offen>
        <AppPillGroup v-if="kurse.length > 1" v-model="ansicht" :optionen="ansichtPillen" label="Überblick wählen" />
        <!-- Alle Kurse: pro Kurs eine kleine Spalte -->
        <AppTable v-if="ansicht === 'alle'" :spalten="klassenSpalten" :zeilen="zeilen" zeilen-key="id" :beschriftung="`Überblick der Klasse ${klasse.name} pro Kurs`" leer-text="In dieser Klasse sind noch keine Kinder.">
          <template v-for="k in kurse" :key="k.id" #[`zelle-kurs:${k.id}`]="{ zeile }">
            <div class="kurszelle">
              <span class="kurszelle__sterne">★ {{ sterneImKurs((zeile as { id: string }).id, k.id).sterne }}</span>
              <AppBadge v-if="brauchtHilfe((zeile as { id: string }).id, k.id)" text="Hilfe" variante="hilfe" :title="HILFE_TEXT.runden" />
            </div>
          </template>
        </AppTable>
        <!-- Ein Kurs: alle Einzelheiten -->
        <AppTable v-else :spalten="kursSpalten" :zeilen="zeilen" zeilen-key="id" :beschriftung="`Überblick ${gewaehlterKurs?.name ?? ''} der Klasse ${klasse.name}`" leer-text="In dieser Klasse sind noch keine Kinder.">
          <template #zelle-_sterne="{ zeile }">
            ★ {{ sterneImKurs((zeile as { id: string }).id, ansicht).sterne }} <span class="leise klein">von {{ sterneImKurs((zeile as { id: string }).id, ansicht).moeglich }}</span>
          </template>
          <template #zelle-_runden="{ zeile }">
            <template v-if="rundenVon((zeile as { id: string }).id, ansicht)">
              {{ rundenVon((zeile as { id: string }).id, ansicht)!.runden }}
              <span class="leise klein">({{ trefferProzent(rundenVon((zeile as { id: string }).id, ansicht)!) }} % richtig)</span>
            </template>
            <span v-else class="leise">–</span>
          </template>
          <template #zelle-_zuletzt="{ zeile }">{{ zuletztVon((zeile as { id: string }).id, ansicht) }}</template>
          <template #zelle-_hilfe="{ zeile }">
            <AppBadge v-if="brauchtHilfe((zeile as { id: string }).id, ansicht)" text="Hilfe nötig" variante="hilfe" :title="HILFE_TEXT.runden" />
            <span v-else class="leise">–</span>
          </template>
        </AppTable>
        <p class="leise klein">Sterne: so viele hat das Kind in den Themen des Kurses gesammelt. Die Themen stehen weiter unten bei jedem Kurs.</p>
      </AppAufklapp>

      <AppAufklapp v-for="k in kurse" :key="k.id" :titel="k.name" :zusatz="`${themenText(themenVon[k.id]?.length ?? 0)} · ${anzahlHilfe(k.id) ? `${anzahlHilfe(k.id)} brauchen Hilfe` : 'Niemand braucht Hilfe'}`">
        <p v-if="!themenVon[k.id]?.length" class="leise">Dieser Kurs hat noch keine Themen.</p>
        <AppAufklapp v-for="t in themenVon[k.id]" :key="t.id" :titel="t.name" :ebene="2">
          <AppTable :spalten="themaSpalten" :zeilen="zeilen" zeilen-key="id" :beschriftung="`${t.name}: Fortschritt der Klasse ${klasse.name}`" leer-text="In dieser Klasse sind noch keine Kinder.">
            <template #zelle-_stufe="{ zeile }">
              <StufeFeld
                :stufe="standVon(stand, (zeile as { id: string }).id, t.id).stufe"
                :prozent="standVon(stand, (zeile as { id: string }).id, t.id).prozent"
                groesse="klein"
              />
            </template>
          </AppTable>
          <div v-if="fehlerVon(t.id).length" class="fehler-block">
            <h3>Häufige Fehler</h3>
            <ol class="fehler-liste">
              <li v-for="f in fehlerVon(t.id)" :key="f.schluessel">
                <span class="fehler-liste__frage">{{ klartext(f.frage) || f.schluessel }}</span>
                <span class="leise klein">{{ f.anzahl }} Fehler von {{ f.kinder }} {{ f.kinder === 1 ? 'Kind' : 'Kindern' }}</span>
              </li>
            </ol>
          </div>
        </AppAufklapp>
      </AppAufklapp>
      <p class="leise klein">Die Zahl ist die Stufe (1–7). Darunter steht, wie weit das Kind in dieser Stufe ist. Aufgaben mit gleicher Vorlage (zum Beispiel mit anderen Zahlen) zählen bei den Fehlern zusammen.</p>
    </template>
  </section>
</template>

<style scoped>
.fortschritt {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  min-width: 0;
}

.fortschritt p {
  margin: 0;
}

h3 {
  margin: 0;
  font-size: var(--text-gross);
}

.kurszelle {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--abstand-1);
}

.kurszelle__sterne {
  font-weight: var(--gewicht-halbfett);
}

.fehler-block {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin-top: var(--abstand-2);
}

.fehler-liste {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  margin: 0;
  padding-left: var(--abstand-5);
}

.fehler-liste li {
  display: flex;
  flex-wrap: wrap;
  gap: var(--abstand-1) var(--abstand-3);
}

.fehler-liste__frage {
  font-weight: var(--gewicht-halbfett);
}

.leise {
  color: var(--farbe-text-leise);
}

.klein {
  font-size: var(--text-klein);
}

.meldung {
  display: flex;
  align-items: flex-start;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}
</style>
