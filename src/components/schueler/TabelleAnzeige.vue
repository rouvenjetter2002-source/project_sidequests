<script setup lang="ts">
/* Die Tabelle einer Plättchen-Reihe: Zeile «Figur», Zeile «Plättchen», auf Wunsch «kommen dazu».
   Eine fehlende Zahl (null) leuchtet als Fragezeichen. Nichts muss geschoben werden: Die Spalten teilen sich die Breite. */
import { computed } from 'vue'

const props = defineProps<{ zahlen: (number | null)[]; dazu?: boolean; dazuZeile?: (number | '?' | null)[] }>()
const dazuWerte = computed<(number | '?' | null)[]>(() => props.dazuZeile ?? props.zahlen.map((z, i) => (i === 0 ? null : z !== null && props.zahlen[i - 1] !== null ? z - (props.zahlen[i - 1] as number) : null)))
</script>

<template>
  <table class="ta" aria-label="Tabelle mit Figurnummer und Zahl der Plättchen">
    <tbody>
      <tr>
        <th scope="row" class="ta__kopf">Figur</th>
        <td v-for="(_, i) in zahlen" :key="i" class="ta__nr">{{ i + 1 }}</td>
      </tr>
      <tr>
        <th scope="row" class="ta__kopf">Plättchen</th>
        <td v-for="(z, i) in zahlen" :key="i" class="ta__zahl" :class="{ 'ta__zahl--gesucht': z === null }">{{ z === null ? '?' : z }}</td>
      </tr>
      <tr v-if="dazu || dazuZeile">
        <th scope="row" class="ta__kopf">dazu</th>
        <td v-for="(d, i) in dazuWerte" :key="i" class="ta__dazu" :class="{ 'ta__dazu--gesucht': d === '?' }">{{ d === null ? '' : d === '?' ? '?' : `+${d}` }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.ta { width: 100%; max-width: 640px; margin: 0 auto; border-collapse: separate; border-spacing: 4px; table-layout: fixed; }
.ta__kopf { width: 24%; padding: 6px 8px; border-radius: 10px; background: var(--aufg-faerbe-leer); color: var(--aufg-gold-text); font-size: 16px; font-weight: 700; text-align: left; }
.ta__nr, .ta__zahl, .ta__dazu { padding: 6px 2px; border-radius: 10px; text-align: center; font-size: 20px; font-weight: 700; }
.ta__nr { background: var(--aufg-faerbe-leer); color: var(--aufg-gold-text); }
.ta__zahl { border: 2px solid var(--aufg-gold-rand); color: var(--aufg-frage-text); }
.ta__zahl--gesucht { border-style: dashed; border-color: var(--aufg-gold-1); color: var(--aufg-gold-text); background: var(--aufg-faerbe-hover); }
.ta__dazu { color: var(--aufg-gold-text); font-size: 17px; }
.ta__dazu--gesucht { border: 2px dashed var(--aufg-gold-1); background: var(--aufg-faerbe-hover); font-size: 20px; }
@media (max-width: 600px) { .ta { border-spacing: 2px; } .ta__kopf { width: 25%; font-size: 11px; padding: 6px 3px; overflow-wrap: anywhere; } .ta__nr, .ta__zahl { font-size: 15px; padding: 6px 0; } .ta__dazu { font-size: 12px; } }
</style>
