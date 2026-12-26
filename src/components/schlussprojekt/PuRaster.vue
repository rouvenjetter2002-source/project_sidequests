<script setup lang="ts">
/* Kriterienraster: links das Kriterium, rechts 0 bis 4 Punkte. tippen: Die Lehrperson wählt die Punkte. */
import type { KriteriumId, ProjektPunkte, RasterZeile } from '../../api'
defineProps<{ raster: { titel: string; zeilen: RasterZeile[] }[]; punkte: ProjektPunkte; tippen?: boolean }>()
defineEmits<{ punkt: [id: KriteriumId, wert: number] }>()
const WERTE = [0, 1, 2, 3, 4]
const sagt = (z: RasterZeile, n: number, an: boolean) => `${z.titel}: ${n} ${n === 1 ? 'Punkt' : 'Punkte'}${an ? ', gewählt' : ''}`
</script>

<template>
  <div class="pu-raster" :class="{ 'pu-raster--tippen': tippen }">
    <template v-for="g in raster" :key="g.titel">
      <div class="pu-raster__zeile pu-raster__zeile--kopf"><h2>{{ g.titel }}</h2><span v-for="n in WERTE" :key="n">{{ n }}</span></div>
      <div v-for="z in g.zeilen" :key="z.id" class="pu-raster__zeile">
        <p><strong><span v-if="z.doppelt">(2x) </span>{{ z.titel }}:</strong> {{ z.text }}</p>
        <component
          :is="tippen ? 'button' : 'span'"
          v-for="n in WERTE"
          :key="n"
          class="pu-raster__punkt"
          :class="{ 'pu-raster__punkt--an': punkte[z.id] === n }"
          :type="tippen ? 'button' : undefined"
          :role="tippen ? undefined : 'img'"
          :aria-label="sagt(z, n, punkte[z.id] === n)"
          :aria-pressed="tippen ? punkte[z.id] === n : undefined"
          @click="tippen && $emit('punkt', z.id, n)"
        ><i aria-hidden="true" /></component>
      </div>
    </template>
  </div>
</template>
