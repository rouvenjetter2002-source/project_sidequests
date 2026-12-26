<script setup lang="ts">
/* Beurteilung: das Kriterienraster. Punkte stehen erst darin, wenn die Lehrperson sie freigegeben hat. */
import { computed } from 'vue'
import { RASTER_MAX, punkteTotal, rasterFuerBlatt } from '../../api'
import { useProjekt } from '../../composables/projektBlatt'
import PuRaster from './PuRaster.vue'
const p = useProjekt()
const raster = computed(() => rasterFuerBlatt(p.value.blaetter.anmeldung))
</script>

<template>
  <PuRaster :raster="raster" :punkte="p.beurteilung?.punkte ?? {}" />
  <template v-if="p.beurteilung">
    <div class="pu-total"><span>Total</span><span>{{ punkteTotal(p.beurteilung.punkte) }} von {{ RASTER_MAX }} Punkten</span></div>
    <section v-if="p.beurteilung.rueckmeldung" class="pu-tafel"><h2>Rückmeldung</h2><p class="text">{{ p.beurteilung.rueckmeldung }}</p></section>
  </template>
</template>

<style scoped>
.pu-tafel { gap: 10px; }
.text { font-size: 18px; line-height: 1.5; white-space: pre-line; }
</style>
