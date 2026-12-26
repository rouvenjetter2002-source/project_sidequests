<script lang="ts">
export interface TabellenZeile { x: string; l: string; r: string; /** Unterschied der beiden Terme */ d?: string; /** Diese Zeile ist gesucht oder kommt gerade dazu */ neu?: boolean; gut?: boolean }
</script>
<script setup lang="ts">
/* Zwei Terme mit x nebeneinander, Zeile um Zeile ausgerechnet. «schritt»: Zwischen den letzten zwei Unterschieden erscheint, um wie viel er kleiner wird */
import { computed } from 'vue'

const props = defineProps<{ terme: [string, string]; zeilen: TabellenZeile[]; unterschied?: boolean; schritt?: boolean }>()
const kleiner = computed(() => { const z = props.zeilen.slice(-2); return props.unterschied && z.length === 2 ? Number(z[0].d) - Number(z[1].d) : 0 })
</script>

<template>
  <table class="gt" :class="{ 'gt--breit': unterschied }">
    <thead><tr><th scope="col">x</th><th scope="col">{{ terme[0] }}</th><th scope="col">{{ terme[1] }}</th><th v-if="unterschied" scope="col" class="gt-klein">Unterschied</th></tr></thead>
    <tbody>
      <tr v-for="(z, i) in zeilen" :key="i" :class="{ 'gt-neu': z.neu, 'gt-gut': z.gut }">
        <th scope="row">{{ z.x }}</th><td><span :key="z.l">{{ z.l }}</span></td><td><span :key="z.r">{{ z.r }}</span></td>
        <td v-if="unterschied" class="gt-d">{{ z.d }}<b v-if="i === zeilen.length - 1" class="gt-schritt" :class="{ 'gt-da': schritt }" :aria-hidden="!schritt">{{ schritt ? `−${kleiner}` : '' }}</b></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.gt { width: min(100%, 420px); table-layout: fixed; border-collapse: separate; border-spacing: 0; overflow: hidden; text-align: center; font-size: var(--spiel-geschichte); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); border: var(--linie-aktiv) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.gt--breit { width: min(100%, 520px); }
.gt th, .gt td { box-sizing: border-box; height: 2.1em; padding: 0 var(--abstand-1); white-space: nowrap; }
.gt tr > :first-child { width: 17%; color: var(--aufg-bild-gelb); }
.gt thead th { background: var(--aufg-zweit-flaeche); }
.gt tbody th, .gt td { border-top: 1px solid var(--aufg-chip-rand); }
.gt tr > * + * { border-left: 1px solid var(--aufg-chip-rand); }
.gt .gt-klein { font-size: var(--text-klein); }
.gt td span { display: inline-block; animation: gt-da 0.4s ease-out; }
.gt-neu { background: var(--aufg-zweit-flaeche); }
.gt-gut { background: var(--aufg-bild-schoko-kante); color: var(--aufg-richtig-ring); }
.gt-d { position: relative; }
.gt-schritt { position: absolute; right: 8%; top: 0; transform: translateY(-50%); color: var(--aufg-bild-gelb); font-size: var(--text-normal); opacity: 0; transition: opacity 0.4s; }
.gt-da { opacity: 1; }
@keyframes gt-da { from { opacity: 0; transform: translateY(-0.4em); } }
@media (prefers-reduced-motion: reduce) { .gt td span { animation: none; } .gt-schritt { transition: none; } }
</style>
