<script setup lang="ts">
/* Mit Plättchen eine Zahl legen: über die Plätze wischen, einen Platz antippen oder die Knöpfe benutzen. Jede Reihe füllt sich von links. */
import { computed } from 'vue'
import NegativBrett from './NegativBrett.vue'

const props = defineProps<{ plus: number; minus: number; marken: string[]; gesperrt?: boolean }>()
const emit = defineEmits<{ setze: [reihe: number, anzahl: number] }>()
const reihe = (n: number) => Array.from({ length: 10 }, (_, i) => ({ da: i < n }))
const zeilen = computed(() => [{ name: 'Plus-Plättchen', n: props.plus }, { name: 'Minus-Plättchen', n: props.minus }])
function setze(i: number, n: number) { if (!props.gesperrt && n >= 0 && n <= 10 && n !== zeilen.value[i].n) emit('setze', i, n) }
/** Beginnt der Finger auf einem leeren Platz, legt er Plättchen hin, sonst nimmt er sie weg. Er bleibt in seiner Reihe */
let zieht: { reihe: number; legt: boolean } | null = null
function platz(e: PointerEvent) {
  const p = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-sorte]')
  return p ? { reihe: p.dataset.sorte === 'plus' ? 0 : 1, nr: Number(p.dataset.nr) } : null
}
function start(e: PointerEvent) { const p = platz(e); if (!p || props.gesperrt) return; zieht = { reihe: p.reihe, legt: p.nr >= zeilen.value[p.reihe].n }; wisch(e) }
function wisch(e: PointerEvent) {
  const p = zieht && platz(e)
  if (!zieht || !p || p.reihe !== zieht.reihe) return
  const n = zeilen.value[p.reihe].n
  setze(p.reihe, zieht.legt ? Math.max(n, p.nr + 1) : Math.min(n, p.nr))
}
const halt = () => { zieht = null }
</script>

<template>
  <div class="nl4" @pointermove="wisch" @pointerup="halt" @pointercancel="halt" @pointerleave="halt">
    <NegativBrett :plus="reihe(plus)" :minus="reihe(minus)" plaetze :lebt="!gesperrt" :alt="`${plus} Plus-Plättchen und ${minus} Minus-Plättchen`" @pointerdown="start" />
    <div class="nl4-zeilen">
      <div v-for="(z, i) in zeilen" :key="z.name" class="nl4-zeile">
        <span class="nl4-name">{{ z.name }}:</span>
        <button type="button" class="nl4-knopf" :class="{ 'nl4-unsichtbar': gesperrt }" :disabled="gesperrt || z.n === 0" :aria-label="`Ein ${z.name} wegnehmen`" @click="setze(i, z.n - 1)">◀</button>
        <output class="nl4-zahl" :class="marken[i]">{{ z.n }}</output>
        <button type="button" class="nl4-knopf" :class="{ 'nl4-unsichtbar': gesperrt }" :disabled="gesperrt || z.n === 10" :aria-label="`Ein ${z.name} dazulegen`" @click="setze(i, z.n + 1)">▶</button>
      </div>
    </div>
    <p class="nl4-hilfe" :class="{ 'nl4-unsichtbar': gesperrt }">Wische über die Plätze oder nimm die Pfeile.</p>
  </div>
</template>

<style scoped>
.nl4 { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.nl4-zeilen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.nl4-zeile { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
.nl4-name { min-width: 7.6em; text-align: right; font-size: var(--text-normal); }
.nl4-knopf { width: 48px; height: 48px; padding: 0; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.nl4-knopf:disabled { opacity: 0.45; }
.nl4-zahl { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 52px; height: 48px; border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.nl4-zahl.ns-richtig { border-color: var(--aufg-richtig); }
.nl4-zahl.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.nl4-zahl.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.nl4-hilfe { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.nl4-unsichtbar { visibility: hidden; }
</style>
