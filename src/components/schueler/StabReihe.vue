<script setup lang="ts">
/* Stäbe der Länge a und b hintereinander. Ein Stab a ist immer länger als ein Stab b. Werden sie umgelegt, gleiten sie an ihren neuen Platz. */
import { computed } from 'vue'
import type { StabBild } from '../../api/lernenSek2L3Fassen'
import StabStueck from './StabStueck.vue'

const props = defineProps<{ bild: StabBild; still?: boolean; /** Reihenfolge zum Schieben. Ohne: nur ansehen */ reihe?: number[]; gewaehlt?: number | null; ueber?: string | null }>()
const emit = defineEmits<{ greif: [e: PointerEvent, i: number]; tippe: [i: number] }>()
const LAENGE = { a: 3, b: 2 }
const ganz = computed(() => props.bild.staebe.reduce((s, x) => s + LAENGE[x], 0))
/** Gleiche Stäbe behalten ihren Schlüssel, damit sie sichtbar wandern: a1, a2, b1 … */
const stuecke = computed(() => {
  const zahl = { a: 0, b: 0 }, mit = props.bild.staebe.map((s, i) => ({ s, i, id: `${s}${++zahl[s]}` }))
  return props.reihe ? props.reihe.map((i) => mit[i]) : mit
})
</script>

<template>
  <div class="sr" :class="{ 'sr--still': still }" :style="{ '--ganz': ganz }">
    <TransitionGroup name="sr" tag="div" class="sr__reihe">
      <span v-for="t in stuecke" :key="t.id" class="sr__stab" :class="{ 'sr__stab--an': reihe && gewaehlt === t.i, 'sr__stab--ueber': reihe && ueber === String(t.i) }" :style="{ '--l': LAENGE[t.s] }" :role="reihe ? 'button' : 'img'" :tabindex="reihe ? 0 : undefined" :data-ziel="reihe ? t.i : undefined" :aria-label="`Stab der Länge ${t.s}`" @pointerdown="reihe && emit('greif', $event, t.i)" @click="reihe && emit('tippe', t.i)" @keydown.enter.prevent="reihe && emit('tippe', t.i)" @keydown.space.prevent="reihe && emit('tippe', t.i)">
        <StabStueck :sorte="t.s" :weg="bild.weg?.includes(t.i)" />
      </span>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.sr { container-type: inline-size; width: 100%; padding: 14px 0; }
.sr__reihe { --e: min(var(--stab-einheit, 25px), calc(100cqw / var(--ganz))); position: relative; display: flex; justify-content: center; }
.sr__stab { flex: none; box-sizing: border-box; width: calc(var(--e) * var(--l)); padding: 0 1px; border: 0; background: none; font: inherit; }
[role='button'].sr__stab { padding: 6px 1px; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.sr__stab--an, .sr__stab--ueber { border-radius: 10px; background: var(--aufg-gold-hinter); outline: 2px solid var(--aufg-gold-1); }
.sr-move { transition: transform 0.45s ease; }
.sr-leave-active { display: none; }
.sr--still .sr-move { transition: none; }
@media (prefers-reduced-motion: reduce) { .sr-move { transition: none; } }
</style>
