<script setup lang="ts">
/* Reiter «Fortschritt» einer Klasse: das Raster mit allen Kindern, Lektionen und Solo */
import HubLaden from './HubLaden.vue'
import { onBeforeUnmount, ref, watch } from 'vue'
import HubFortschrittRaster from './HubFortschrittRaster.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { fortschrittGemerkt, fortschrittNachfuehren, hubFortschrittLaden, hubLektionenStandLaden, hubSoloStandLaden, sterneLiveBeobachten, type FortschrittDaten, type HubKlasse } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const daten = ref<FortschrittDaten | null>(null)
const fehler = ref('')

/* Der gemerkte Stand ist sofort da, der neue kommt leise nach */
watch(
  () => props.klasse.id,
  async (id) => {
    daten.value = fortschrittGemerkt(id)
    fehler.value = ''
    try {
      const neu = await hubFortschrittLaden(id)
      if (id === props.klasse.id) daten.value = neu
    } catch (e) {
      if (id === props.klasse.id && !daten.value) fehler.value = e instanceof Error ? e.message : 'Der Fortschritt konnte nicht geladen werden.'
    }
  },
  { immediate: true },
)

/* Live: bekommt ein Kind einen Stern, wird der Stand leise neu geladen */
async function leiseNeuLaden(id: string) {
  try {
    const [lernen, solo] = await Promise.all([hubLektionenStandLaden(id), hubSoloStandLaden(id)])
    fortschrittNachfuehren(id, { lernen, solo })
    if (id === props.klasse.id && daten.value) daten.value = { ...daten.value, lernen, solo }
  } catch {
    /* Beim nächsten Mal klappt es wieder */
  }
}
let liveStopp: (() => void) | null = null
watch(
  () => props.klasse.id,
  (id) => {
    liveStopp?.()
    liveStopp = sterneLiveBeobachten(() => void leiseNeuLaden(id), id)
  },
  { immediate: true },
)
onBeforeUnmount(() => liveStopp?.())
</script>

<template>
  <section class="reiter">
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <HubLaden v-else-if="!daten" text="Wird geladen …" :anzahl="6" />
    <HubFortschrittRaster v-else :key="klasse.id" :klasse="klasse" :daten="daten" />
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
