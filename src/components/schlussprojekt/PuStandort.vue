<script setup lang="ts">
/* Standortbestimmung: zweimal im Projekt. Schreiben kann man erst, wenn die Lehrperson sie freigegeben hat. */
import { computed, ref } from 'vue'
import { standortPapier } from '../../api'
import { useProjekt } from '../../composables/projektBlatt'
import PuPapier from './PuPapier.vue'
import PuStandortFormular from './PuStandortFormular.vue'

const p = useProjekt()
/* Offen ist zuerst die neuste freigegebene */
const nr = ref<1 | 2>(p.value.standort2 ? 2 : 1)
const art = computed(() => (nr.value === 1 ? 'standort1' : 'standort2') as 'standort1' | 'standort2')
const blatt = computed(() => p.value.blaetter[art.value])
const zeigt = computed(() => blatt.value?.stand === 'eingereicht' || blatt.value?.stand === 'genehmigt')
</script>

<template>
  <div class="pu-stapel">
    <div role="group" aria-label="Welche Standortbestimmung?" class="pu-chips"><button v-for="n in ([1, 2] as const)" :key="n" type="button" class="pu-chip" :aria-pressed="nr === n" @click="nr = n">{{ n }}. Standortbestimmung</button></div>
    <div v-if="zeigt && blatt" class="pu-blatt-neben">
      <PuPapier :art="`${nr}. Standortbestimmung`" titel="Hier stehe ich heute" :wer="[p.name, p.klasse].filter(Boolean).join(', ')" :teile="standortPapier(blatt)" />
      <aside class="pu-tafel">
        <h2>{{ blatt.stand === 'genehmigt' ? 'Geprüft' : 'Eingereicht' }}</h2>
        <p class="satz">{{ blatt.stand === 'genehmigt' ? blatt.rueckmeldung || 'Deine Lehrperson hat die Standortbestimmung geprüft.' : 'Deine Lehrperson schaut sie an.' }}</p>
      </aside>
    </div>
    <section v-else-if="!p[art]" class="pu-tafel zu"><h2>Noch nicht freigegeben</h2><p class="pu-lauftext">Deine Lehrperson gibt die Standortbestimmung frei, wenn es so weit ist.</p></section>
    <PuStandortFormular v-else :key="art" :art="art" />
  </div>
</template>

<style scoped>
.zu { gap: 10px; }
.satz { font-size: 19px; line-height: 1.45; font-weight: 600; white-space: pre-line; }
</style>
