<script setup lang="ts">
/* Reiter «Fortschritt» einer Klasse: Schalter Lernen | Solo */
import { computed, ref, watch } from 'vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import HubFortschritt from './HubFortschritt.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { GRUNDKURSE, hubKlassenKurseLaden, hubKurseLaden, type GrundkursId, type HubKlasse, type HubKurs } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const ansicht = ref('solo')
const optionen = [
  { id: 'lernen', label: 'Lernen' },
  { id: 'solo', label: 'Solo' },
]
const eigene = ref<HubKurs[]>([])
const an = ref<{ grundkurse: GrundkursId[]; kurse: string[] }>({ grundkurse: [], kurse: [] })
const laedt = ref(true)
const fehler = ref('')

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      const [kurse, schalter] = await Promise.all([hubKurseLaden(), hubKlassenKurseLaden(id)])
      eigene.value = kurse
      an.value = schalter
    } catch (e) {
      fehler.value = e instanceof Error ? e.message : 'Der Fortschritt konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

const eigeneAn = computed(() => eigene.value.filter((k) => an.value.kurse.includes(k.id)))
const grundkurseAn = computed<GrundkursId[]>(() => GRUNDKURSE.filter((g) => an.value.grundkurse.includes(g.id)).map((g) => g.id))
</script>

<template>
  <section class="reiter">
    <AppPillGroup v-model="ansicht" :optionen="optionen" label="Ansicht wählen" />
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <p v-else-if="laedt" class="leise">Wird geladen …</p>
    <HubFortschritt v-else-if="ansicht === 'solo'" :klasse="klasse" :grundkurse="grundkurseAn" :eigene="eigeneAn" />
    <div v-else class="bald">
      <p><strong>Lernen</strong> zeigt später, welche Lernziele ein Kind erreicht hat, wo es gerade steht (Check-In, Lektion, Lernkontrolle) und auf welchem Niveau (leicht, mittel, schwer).</p>
      <p class="leise">Dafür muss das Programm diese Ergebnisse zuerst in der Datenbank speichern. Das ist noch nicht gebaut.</p>
    </div>
  </section>
</template>

<style scoped>
.reiter {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

.bald {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-2);
  max-width: var(--formular-breite);
  padding: var(--abstand-5);
  border: var(--linie-gestrichelt) dashed var(--farbe-rand);
  border-radius: var(--radius-gross);
}

.bald p,
.reiter > p {
  margin: 0;
}

.leise {
  color: var(--farbe-text-leise);
}

.meldung {
  display: flex;
  gap: var(--abstand-2);
  color: var(--farbe-fehler);
}
</style>
