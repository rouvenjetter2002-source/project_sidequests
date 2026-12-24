<script setup lang="ts">
/* Reiter «Fortschritt» einer Klasse: das Raster mit allen Kindern, Lektionen und Solo */
import HubLaden from './HubLaden.vue'
import { computed, ref, watch } from 'vue'
import HubFortschrittRaster from './HubFortschrittRaster.vue'
import AppIcon from '../../icons/AppIcon.vue'
import { GRUNDKURSE, hubKlassenKurseLaden, hubKurseLaden, type GrundkursId, type HubKlasse, type HubKurs } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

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

/* Eingeschaltete Kurse: zuerst die Grundkurse, dann die eigenen */
const kurse = computed(() => [
  ...GRUNDKURSE.filter((g) => an.value.grundkurse.includes(g.id)).map((g) => ({ id: g.id as string, name: g.name, eigen: false })),
  ...eigene.value.filter((k) => an.value.kurse.includes(k.id)).map((k) => ({ id: k.id, name: k.name, eigen: true })),
])
</script>

<template>
  <section class="reiter">
    <p v-if="fehler" class="meldung" role="alert">
      <AppIcon name="warnung" :size="18" />
      {{ fehler }}
    </p>
    <HubLaden v-else-if="laedt" text="Wird geladen …" :anzahl="6" />
    <HubFortschrittRaster v-else :klasse="klasse" :kurse="kurse" />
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
