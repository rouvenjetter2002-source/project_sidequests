<script setup lang="ts">
import { tausender } from '../../api/zahlAnzeige'
import { bewegungAus } from '../../composables/bewegung'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

/* Eine Zahl, die beim Erscheinen von 0 (oder von «von») bis zum Wert hochzählt. Bei «weniger Bewegung» steht sie sofort da. */
const props = defineProps<{ wert: number; von?: number; dauer?: number }>()
const leise = bewegungAus()
const angezeigt = ref(leise ? props.wert : (props.von ?? 0))
let raf = 0
function lauf() {
  cancelAnimationFrame(raf)
  const start = performance.now()
  const ab = angezeigt.value
  const dauer = props.dauer ?? 900
  const schritt = (t: number) => {
    const f = Math.min(1, (t - start) / dauer)
    angezeigt.value = Math.round(ab + (props.wert - ab) * (1 - (1 - f) ** 3))
    if (f < 1) raf = requestAnimationFrame(schritt)
  }
  raf = requestAnimationFrame(schritt)
}
onMounted(() => { if (leise) angezeigt.value = props.wert; else lauf() })
watch(() => props.wert, () => { if (leise) angezeigt.value = props.wert; else lauf() })
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template><span class="zz">{{ tausender(angezeigt) }}</span></template>

<style scoped>
.zz { font-variant-numeric: tabular-nums; }
</style>
