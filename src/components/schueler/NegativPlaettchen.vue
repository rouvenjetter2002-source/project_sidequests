<script setup lang="ts">
/* Plättchen zum Ausprobieren über dem Zahlenfeld: Paare aus Plus und Minus wegnehmen, einzelne Plättchen wegnehmen, Paare dazulegen.
   Antippen oder darüberwischen. Geprüft wird nur die eingetippte Zahl. Ist die Aufgabe fertig, zeigt das Brett den Schluss. */
import { computed, ref } from 'vue'
import NegativBrett from './NegativBrett.vue'

const props = defineProps<{ plus: number; minus: number; tut: 'paare' | 'weg'; dazu?: number; nimm?: number; gesperrt?: boolean }>()
type Sorte = 'plus' | 'minus'
const neu = ref(0)
/** Weggenommene Plättchen, zum Beispiel «minus3» */
const weg = ref(new Set<string>())
const anzahl = computed(() => { const n = props.gesperrt ? props.dazu ?? 0 : neu.value; return { plus: props.plus + n, minus: props.minus + n } })
const paare = computed(() => Math.min(anzahl.value.plus, anzahl.value.minus))
function da(sorte: Sorte, i: number) {
  if (!props.gesperrt) return !weg.value.has(sorte + i)
  return props.tut === 'paare' ? i >= paare.value : sorte === 'plus' || i < anzahl.value.minus - (props.nimm ?? 0)
}
const reihe = (sorte: Sorte) => Array.from({ length: anzahl.value[sorte] }, (_, i) => ({ da: da(sorte, i) }))
/** Bei «paare» verschwinden Plus und Minus übereinander zusammen */
function nimmWeg(sorte: Sorte, i: number) {
  if (props.tut === 'paare' && i >= paare.value) return
  const s = new Set(weg.value)
  if (props.tut === 'paare') { s.add(`plus${i}`); s.add(`minus${i}`) } else s.add(sorte + i)
  weg.value = s
}
let wischt = false
function wisch(e: PointerEvent) {
  if (props.gesperrt || !wischt) return
  const p = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-sorte]')
  if (p) nimmWeg(p.dataset.sorte as Sorte, Number(p.dataset.nr))
}
function start(e: PointerEvent) { wischt = true; wisch(e) }
const voll = computed(() => Math.max(anzahl.value.plus, anzahl.value.minus) >= 10)
function vonVorn() { neu.value = 0; weg.value = new Set() }
const wort = (n: number, sorte: string) => `${n} ${sorte}-Plättchen`
</script>

<template>
  <div class="npl" @pointermove="wisch" @pointerup="wischt = false" @pointercancel="wischt = false" @pointerleave="wischt = false">
    <NegativBrett :plus="reihe('plus')" :minus="reihe('minus')" :zwei="!!dazu" :lebt="!gesperrt" :alt="`${wort(reihe('plus').filter((x) => x.da).length, 'Plus')} und ${wort(reihe('minus').filter((x) => x.da).length, 'Minus')}`" @pointerdown="start" />
    <div class="npl-knoepfe" :class="{ 'npl-unsichtbar': gesperrt }">
      <button v-if="dazu" type="button" class="npl-knopf" :disabled="gesperrt || voll" @click="neu++">Paar dazulegen</button>
      <button type="button" class="npl-knopf" :disabled="gesperrt || (!neu && !weg.size)" @click="vonVorn">Von vorne</button>
    </div>
    <p class="npl-hilfe" :class="{ 'npl-unsichtbar': gesperrt }">{{ tut === 'paare' ? 'Tippe ein Paar an oder wische darüber. Dann verschwindet es.' : 'Tippe Plättchen an oder wische darüber. Dann sind sie weg.' }}</p>
  </div>
</template>

<style scoped>
.npl { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.npl-knoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.npl-knopf { min-height: 48px; padding: 0 var(--abstand-4); font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.npl-knopf:disabled { opacity: 0.45; }
.npl-hilfe { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.npl-unsichtbar { visibility: hidden; }
</style>
