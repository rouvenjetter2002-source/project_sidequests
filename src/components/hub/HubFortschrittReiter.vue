<script setup lang="ts">
/* Reiter «Fortschritt» einer Klasse: Schalter Lernen | Solo */
import { computed, ref, watch } from 'vue'
import AppPillGroup from '../ui/AppPillGroup.vue'
import HubFortschritt from './HubFortschritt.vue'
import HubLernen from './HubLernen.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { GRUNDKURSE, hubKlassenKurseLaden, hubKurseLaden, type GrundkursId, type HubKlasse, type HubKurs } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const ansicht = ref('lernen')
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
    <HubLernen v-else :klasse="klasse" />
  </section>
</template>

<style scoped>
.reiter {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-4);
}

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
