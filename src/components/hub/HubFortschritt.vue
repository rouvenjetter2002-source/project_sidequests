<script setup lang="ts">
/* Fortschritt einer Klasse: Kurs wählen, dann Kinder × Themen mit der Stufe (1–7) und dem Prozent */
import { computed, ref, watch } from 'vue'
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
  hubHilfeLaden,
  hubEigeneGrundkursThemen,
  hubFehlerLaden,
  hubRundenStandLaden,
  hubSchuelerLaden,
  hubThemenLaden,
  hubThemenStandLaden,
  letzteAktivitaet,
  trefferProzent,
  type FehlerZeile,
  type RundenStand,
  vorTagenText,
  type HilfeEintrag,
  standVon,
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
const hilfe = ref<HilfeEintrag[]>([])
const runden = ref<RundenStand[]>([])
const fehlerListe = ref<FehlerZeile[]>([])
const rundenVon = (id: string) => runden.value.find((r) => r.schuelerId === id)
const klartext = (t: string) => t.replace(/\{([^|{}]+)\|([^|{}]+)\}/g, '$1/$2')
const hilfeVon = (id: string) => hilfe.value.find((h) => h.schuelerId === id)

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      kinder.value = await hubSchuelerLaden(id)
      stand.value = await hubThemenStandLaden(kinder.value.map((k) => k.id))
      runden.value = await hubRundenStandLaden(id).catch(() => [])
      fehlerListe.value = await hubFehlerLaden(id).catch(() => [])
      hilfe.value = (await hubHilfeLaden().catch(() => [])).filter((h) => h.klasseId === id)
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Der Fortschritt konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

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
const ueberblick: Spalte[] = [
  { key: 'name', label: 'Name' },
  { key: '_hilfe', label: 'Hilfe', ausrichtung: 'mitte' },
  { key: '_runden', label: 'Runden' },
  { key: '_zuletzt', label: 'Zuletzt aktiv' },
]
const themaSpalten: Spalte[] = [
  { key: 'name', label: 'Name' },
  { key: '_stufe', label: 'Stufe und Fortschritt', ausrichtung: 'mitte' },
]
const fehlerVon = (themaId: string) => fehlerListe.value.filter((f) => f.thema === themaId)
const anzahlHilfe = computed(() => hilfe.value.length)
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
      <AppAufklapp titel="Überblick über die Klasse" :zusatz="anzahlHilfe ? `${anzahlHilfe} brauchen Hilfe` : 'Niemand braucht Hilfe'" offen>
        <AppTable :spalten="ueberblick" :zeilen="zeilen" zeilen-key="id" :beschriftung="`Überblick der Klasse ${klasse.name}`" leer-text="In dieser Klasse sind noch keine Kinder.">
          <template #zelle-_hilfe="{ zeile }">
            <AppBadge
              v-if="hilfeVon((zeile as { id: string }).id)"
              text="Hilfe nötig"
              variante="hilfe"
              :title="hilfeVon((zeile as { id: string }).id)!.gruende.map((g) => HILFE_TEXT[g]).join(' · ')"
            />
            <span v-else class="leise">–</span>
          </template>
          <template #zelle-_runden="{ zeile }">
            <template v-if="rundenVon((zeile as { id: string }).id)?.runden">
              {{ rundenVon((zeile as { id: string }).id)!.runden }}
              <span class="leise klein">({{ trefferProzent(rundenVon((zeile as { id: string }).id)!) }} % richtig)</span>
            </template>
            <span v-else class="leise">–</span>
          </template>
          <template #zelle-_zuletzt="{ zeile }">
            {{ vorTagenText(letzteAktivitaet(stand, (zeile as { id: string }).id)) }}
          </template>
        </AppTable>
      </AppAufklapp>

      <AppAufklapp v-for="k in kurse" :key="k.id" :titel="k.name" :zusatz="themenText(themenVon[k.id]?.length ?? 0)">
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
