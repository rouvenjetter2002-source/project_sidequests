<script setup lang="ts">
/* Inhalt einer Karte bei «Karten sortieren»: dieselbe Reihe als Tabelle, Term, Regel oder Graph */
import { bis, graphPunkte, tabWert, termVon, type GraphBild, type KartenArt, type TabReihe } from '../../api/lernenSek2Basis'
import GraphFeld from './GraphFeld.vue'

defineProps<{ typ: KartenArt; r: TabReihe; max: number }>()
</script>

<template>
  <GraphFeld v-if="typ === 'graph'" klein still :bild="({ art: 'graph', figuren: 4, max, punkte: graphPunkte(r, bis(4)) } as GraphBild)" />
  <span v-else-if="typ === 'tabelle'" class="rk-tab"><small>Figur</small><small v-for="n in 3" :key="n">{{ n }}</small><small>Anzahl</small><b v-for="n in 3" :key="`w${n}`">{{ tabWert(r, n) }}</b></span>
  <b v-else-if="typ === 'term'" class="rk-term">{{ termVon(r) }}</b>
  <span v-else class="rk-regel">Figur 1: {{ tabWert(r, 1) }}<br>immer +{{ r.k }}</span>
</template>

<style scoped>
.rk-tab { display: grid; grid-template-columns: auto repeat(3, minmax(18px, 1fr)); gap: 4px 3px; align-items: center; justify-items: center; width: 100%; font-size: 17px; }
.rk-tab small { font-size: 12px; font-weight: 700; color: var(--aufg-text-leise); }
.rk-term { font-size: 24px; }
.rk-regel { font-size: 18px; line-height: 1.3; }
@media (max-width: 760px) { .rk-tab { gap: 3px; font-size: 15px; } .rk-tab small { font-size: 10px; } .rk-term { font-size: 20px; } .rk-regel { font-size: 15px; } }
</style>
