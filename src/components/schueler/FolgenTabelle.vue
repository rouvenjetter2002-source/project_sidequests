<script setup lang="ts">
/* Tabelle für zwei Folgen: Figur 1, 2, 3 … mit den Hölzchenzahlen von Folge A und B. Eine Zelle kann gesucht sein («?»). */
import { computed } from 'vue'

const props = defineProps<{
  a: number[]
  b: number[]
  /** Wie viele Figuren (Spalten) zu sehen sind */
  anzahl: number
  /** Figur (ab 1), bei der B zum ersten Mal vorne liegt, wird hervorgehoben */
  treffer?: number
  /** Gesuchte Zelle: Folge und Figur (ab 1) */
  gesucht?: { folge: 'A' | 'B'; figur: number }
}>()
const spalten = computed(() => Math.max(1, Math.min(props.anzahl, props.a.length)))
const nummern = computed(() => Array.from({ length: spalten.value }, (_, i) => i + 1))
const istGesucht = (folge: 'A' | 'B', n: number) => props.gesucht?.folge === folge && props.gesucht.figur === n
</script>

<template>
  <div class="ft" role="table" aria-label="Hölzchenzahlen der beiden Folgen">
    <div class="ft__zeile ft__zeile--kopf" role="row" :style="{ '--sp': spalten }">
      <span class="ft__name" role="columnheader">Figur</span>
      <span v-for="n in nummern" :key="n" class="ft__zelle ft__zelle--kopf" :class="{ 'ft__zelle--treffer': n === treffer }" role="columnheader">{{ n }}</span>
    </div>
    <div class="ft__zeile" role="row" :style="{ '--sp': spalten }">
      <span class="ft__name" role="rowheader">Folge A</span>
      <span v-for="n in nummern" :key="n" class="ft__zelle" :class="{ 'ft__zelle--frage': istGesucht('A', n), 'ft__zelle--treffer': n === treffer }" role="cell">{{ istGesucht('A', n) ? '?' : a[n - 1] }}</span>
    </div>
    <div class="ft__zeile" role="row" :style="{ '--sp': spalten }">
      <span class="ft__name" role="rowheader">Folge B</span>
      <span v-for="n in nummern" :key="n" class="ft__zelle" :class="{ 'ft__zelle--frage': istGesucht('B', n), 'ft__zelle--treffer': n === treffer }" role="cell">{{ istGesucht('B', n) ? '?' : b[n - 1] }}</span>
    </div>
  </div>
</template>

<style scoped>
.ft { width: 100%; max-width: 620px; margin: 0 auto; display: flex; flex-direction: column; gap: 6px; }
.ft__zeile { display: grid; grid-template-columns: 4.6em repeat(var(--sp), minmax(0, 1fr)); gap: 6px; align-items: stretch; }
.ft__name { display: flex; align-items: center; font-weight: 800; color: var(--aufg-gold-text); font-size: 0.95rem; white-space: nowrap; }
.ft__zelle { display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 10px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); color: var(--aufg-frage-text); font-weight: 800; font-size: 1.15rem; }
.ft__zelle--kopf { background: transparent; border-color: transparent; color: var(--aufg-text-klein); min-height: 28px; }
.ft__zelle--frage { background: var(--aufg-faerbe-leer); border-style: dashed; color: var(--aufg-gold-text); }
.ft__zelle--treffer { border-color: var(--aufg-richtig-ring); }
.ft__zelle--kopf.ft__zelle--treffer { color: var(--aufg-richtig-ring); }
@media (max-width: 520px) { .ft__zeile { grid-template-columns: 3.6em repeat(var(--sp), minmax(0, 1fr)); gap: 3px; } .ft__name { font-size: 0.75rem; } .ft__zelle { font-size: 0.9rem; min-height: 38px; border-radius: 7px; border-width: 1.5px; } }
</style>
