<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

const props = defineProps<{ optionen: string[]; textteile?: string[]; richtig: number; weitereGueltige?: number[]; geloest: boolean }>()
const emit = defineEmits<{ wahl: [index: number] }>()
const falschNr = ref<number | null>(null)
let timer: number | undefined
function waehlen(i: number) {
  if (props.geloest) return
  if (i !== props.richtig && !props.weitereGueltige?.includes(i)) {
    falschNr.value = i
    window.clearTimeout(timer)
    timer = window.setTimeout(() => { falschNr.value = null }, 500)
  }
  emit('wahl', i)
}
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div class="wahl" :class="{ 'wahl--text': textteile }" role="group" aria-label="Antworten">
    <template v-for="(o, i) in optionen" :key="i">
      <template v-if="textteile">{{ textteile[i] }}</template>
      <button type="button" class="opt"
        :class="{ 'opt--richtig': geloest && richtig === i, 'opt--falsch': falschNr === i, 'opt--grau': geloest && richtig !== i }"
        :disabled="geloest" @click="waehlen(i)">{{ o }}</button>
    </template>
    <template v-if="textteile">{{ textteile[optionen.length] }}</template>
  </div>
</template>

<style scoped>
.wahl { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.wahl--text { display: block; text-align: center; font-size: var(--text-titel); font-weight: var(--gewicht-halbfett); line-height: 1.6; text-wrap: balance; }
.wahl--text .opt { margin-block: var(--abstand-1); }
.opt { min-height: 56px; padding: 8px 22px; border: 3px solid var(--aufg-gold-rand); border-radius: 14px; font: inherit; font-size: 26px; font-weight: 700; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); cursor: pointer; transition: transform 0.15s, background 0.25s, opacity 0.25s; }
.opt:hover:not(:disabled), .opt:focus-visible { background: var(--aufg-faerbe-hover); transform: translateY(-2px); outline: none; }
.opt--richtig { border-color: var(--aufg-richtig-rand); background: var(--aufg-richtig-hinter); animation: zahl-gross 0.5s cubic-bezier(0.2, 1.4, 0.4, 1); }
.opt--falsch { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); animation: wackeln 0.45s ease-in-out; }
.opt--grau { opacity: 0.45; }
.opt:disabled { cursor: default; }
@keyframes zahl-gross { 0% { opacity: 0; transform: scale(0.2) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(0); } }
@keyframes wackeln { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@media (prefers-reduced-motion: reduce) {
  .opt { animation: none; transition: none; }
}
@media (max-width: 760px) {
  .opt { font-size: 22px; }
}
</style>
