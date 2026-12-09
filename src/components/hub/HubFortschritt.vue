<script setup lang="ts">
/* Fortschritt einer Klasse: Kurs wählen, dann Kinder × Themen mit der Stufe (1–7) und dem Prozent */
import { computed, ref, watch } from 'vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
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
  hubSchuelerLaden,
  hubThemenLaden,
  hubThemenStandLaden,
  letzteAktivitaet,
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
const kurs = ref<string>(kurse.value[0]?.id ?? '')
watch(kurse, (liste) => {
  if (!liste.some((g) => g.id === kurs.value)) kurs.value = liste[0]?.id ?? ''
})

const kinder = ref<HubSchueler[]>([])
const stand = ref<ThemenStandZeile[]>([])
const themen = ref<Thema[]>([])
const laedt = ref(true)
const fehler = ref('')
const hilfe = ref<HilfeEintrag[]>([])
const hilfeVon = (id: string) => hilfe.value.find((h) => h.schuelerId === id)

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      kinder.value = await hubSchuelerLaden(id)
      stand.value = await hubThemenStandLaden(kinder.value.map((k) => k.id))
      hilfe.value = (await hubHilfeLaden().catch(() => [])).filter((h) => h.klasseId === id)
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Der Fortschritt konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

watch(
  kurs,
  async (id) => {
    if (!id) {
      themen.value = []
      return
    }
    const eigen = kurse.value.find((k) => k.id === id)?.eigen
    themen.value = eigen
      ? (await hubThemenLaden(id).catch(() => [])).map((t) => ({ id: t.id, fachId: id, name: t.name }))
      : await api.getThemen(id)
  },
  { immediate: true },
)

const pillen = computed(() => kurse.value.map((g) => ({ id: g.id, label: g.name, markiert: g.eigen })))
const spalten = computed<Spalte[]>(() => [
  { key: 'name', label: 'Name' },
  { key: '_hilfe', label: 'Hilfe', ausrichtung: 'mitte' as const },
  { key: '_zuletzt', label: 'Zuletzt aktiv' },
  ...themen.value.map((t) => ({ key: t.id, label: t.name, ausrichtung: 'mitte' as const })),
])
const zeilen = computed(() => kinder.value.map((k) => ({ id: k.id, name: anzeigename(k) })))
</script>

<template>
  <section class="fortschritt" aria-label="Fortschritt Solo">
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="laedt" class="leise">Fortschritt wird geladen …</p>
    <p v-else-if="kurse.length === 0" class="leise">In dieser Klasse ist kein Kurs eingeschaltet.</p>
    <template v-else>
      <AppPillGroup v-model="kurs" :optionen="pillen" label="Kurs wählen" />
      <p v-if="themen.length === 0" class="leise">Dieser Kurs hat noch keine Themen.</p>
      <AppTable
        v-else
        :spalten="spalten"
        :zeilen="zeilen"
        zeilen-key="id"
        :beschriftung="`Fortschritt der Klasse ${klasse.name}`"
        leer-text="In dieser Klasse sind noch keine Kinder."
      >
        <template #zelle-_hilfe="{ zeile }">
          <AppBadge
            v-if="hilfeVon((zeile as { id: string }).id)"
            text="Hilfe nötig"
            variante="hilfe"
            :title="hilfeVon((zeile as { id: string }).id)!.gruende.map((g) => HILFE_TEXT[g]).join(' · ')"
          />
          <span v-else class="leise">–</span>
        </template>
        <template #zelle-_zuletzt="{ zeile }">
          {{ vorTagenText(letzteAktivitaet(stand, (zeile as { id: string }).id)) }}
        </template>
        <template v-for="t in themen" :key="t.id" #[`zelle-${t.id}`]="{ zeile }">
          <StufeFeld
            :stufe="standVon(stand, (zeile as { id: string }).id, t.id).stufe"
            :prozent="standVon(stand, (zeile as { id: string }).id, t.id).prozent"
            groesse="klein"
          />
        </template>
      </AppTable>
      <p class="leise klein">Die Zahl ist die Stufe (1–7). Darunter steht, wie weit das Kind in dieser Stufe ist.</p>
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

h2 {
  margin: 0;
  font-size: var(--text-titel);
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
