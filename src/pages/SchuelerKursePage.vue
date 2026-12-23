<script setup lang="ts">
import { tausender } from '../api/zahlAnzeige'
import { computed, inject, ref, watch } from 'vue'
import { api, type KursUebersicht } from '../api'
import { symbolBilder } from '../assets/design'
import KursKachel from '../components/schueler/KursKachel.vue'
import { startKey, testSchuelerId } from '../composables/testSchueler'

const kurse = ref<KursUebersicht[]>([])

const start = inject(startKey)
/* Auch wenn die Lehrperson etwas geändert hat: Dann kommt der Stand neu */
watch(
  [testSchuelerId, () => start?.value],
  async ([id]) => {
    kurse.value = await api.getSchuelerKurse(id)
  },
  { immediate: true },
)

const summe = computed(() => kurse.value.reduce((a, k) => a + k.sterne, 0))
const summeMax = computed(() => kurse.value.reduce((a, k) => a + k.sterneMax, 0))
const bonus = computed(() => kurse.value.reduce((a, k) => a + k.bonus, 0))
</script>

<template>
  <div class="kurse">
    <div class="kopf">
      <h1>Alle Kurse</h1>
      <div class="gesamt">
        <img :src="symbolBilder.stern" alt="" />
        <span>{{ tausender(summe) }} <small>von {{ tausender(summeMax) }}</small><span class="nur-vorlesen"> Sternen</span><small v-if="bonus" class="plus"> + {{ tausender(bonus) }} Bonus</small></span>
      </div>
    </div>
    <div class="raster">
      <KursKachel v-for="(k, i) in kurse" :key="k.fachId" :kurs="k" gross :style="{ '--i': i }" />
    </div>
  </div>
</template>

<style scoped>
.kurse { display: flex; flex-direction: column; gap: 22px; padding-bottom: 12px; }
.kopf { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
h1 { margin: 0; font-size: 50px; line-height: 1; font-weight: 700; }
.gesamt { display: flex; align-items: center; gap: 10px; font-size: 32px; font-weight: 700; color: var(--farbe-text-hell); }
.gesamt img { height: 46px; width: auto; }
.gesamt small { font-size: 19px; font-weight: 600; color: var(--farbe-text-leise); }
.gesamt .plus { color: var(--aufg-gold-text); }
.raster { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px 20px; }
@media (max-width: 760px) {
  .kurse { gap: 16px; }
  h1 { font-size: 32px; }
  .gesamt { font-size: 24px; gap: 7px; }
  .gesamt img { height: 32px; }
  .gesamt { line-height: 1.15; }
  .gesamt small { font-size: 16px; }
  .gesamt .plus { display: block; }
  .raster { grid-template-columns: minmax(0, 1fr); gap: 18px; }
}
</style>
