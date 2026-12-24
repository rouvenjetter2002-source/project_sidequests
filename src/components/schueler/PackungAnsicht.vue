<script setup lang="ts">
/* Packungen mit Stäben der Länge a und b. Zu: Auf der Packung steht, was drin ist, Antippen öffnet sie. Ausgepackt: Alle Stäbe liegen nach Sorten da.
   Statt der Packungen können auch Schilder mit Geld dastehen (gleiche Theorie, zweites Beispiel). */
import { computed } from 'vue'
import type { PackungBild } from '../../api/lernenSek2L3Klammer'
import GeldSchilder from './GeldSchilder.vue'
import StabStueck from './StabStueck.vue'

const props = defineProps<{ bild: PackungBild; still?: boolean; /** Nummern der offenen Packungen. Ohne: alle offen */ offen?: number[] }>()
const emit = defineEmits<{ tippe: [i: number] }>()
const LAENGE = { a: 3, b: 2 }
const zahl = (s: 'a' | 'b') => props.bild.innen.filter((x) => x === s).length
const teil = (s: 'a' | 'b') => (zahl(s) ? `${zahl(s) === 1 ? '' : zahl(s)}${s}` : '')
const schrift = computed(() => [teil('a'), teil('b')].filter(Boolean).join('+'))
const innen = computed(() => props.bild.innen.reduce((n, s) => n + LAENGE[s], 0))
const reihen = computed(() => (['a', 'b'] as const).map((s) => ({ s, n: zahl(s) * props.bild.anzahl })))
const ganz = computed(() => Math.max(...reihen.value.map((x) => x.n * LAENGE[x.s]), 1))
const istAuf = (i: number) => (props.offen ? props.offen.includes(i) : !props.bild.zu)
</script>

<template>
  <GeldSchilder v-if="bild.geld" :schilder="bild.geld" />
  <div v-else-if="bild.aus" class="pa pa--aus" :class="{ 'pa--still': still }" :style="{ '--ganz': ganz }">
    <div v-for="x in reihen" :key="x.s" class="pa__reihe"><span v-for="i in x.n" :key="i" class="pa__stab" :style="{ '--l': LAENGE[x.s], '--nr': i }"><StabStueck :sorte="x.s" /></span></div>
  </div>
  <div v-else class="pa" :class="{ 'pa--drei': bild.anzahl === 3 }" :style="{ '--ganz': innen }">
    <component :is="offen ? 'button' : 'div'" v-for="i in bild.anzahl" :key="i" :type="offen ? 'button' : undefined" class="pa__packung" :class="{ 'pa__packung--auf': istAuf(i - 1) }" :aria-label="`Packung ${i}, ${istAuf(i - 1) ? 'offen' : 'zu'}, darin ${schrift}`" @click="offen && emit('tippe', i - 1)">
      <span v-if="istAuf(i - 1)" class="pa__innen"><span v-for="(s, k) in bild.innen" :key="k" class="pa__stab" :style="{ '--l': LAENGE[s] }"><StabStueck :sorte="s" /></span></span>
      <b v-else>{{ schrift }}</b>
    </component>
  </div>
</template>

<style scoped>
.pa { --stab-hoehe: var(--pa-hoehe, 32px); --stab-schrift: var(--pa-schrift, 18px); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; width: min(100%, var(--pa-breit, 460px)); margin: 0 auto; }
.pa__packung { container-type: inline-size; box-sizing: border-box; display: grid; place-items: center; width: 100%; height: calc(var(--stab-hoehe) + 22px); padding: 0 8px; border: 2px solid var(--aufg-gold-rand); border-top-width: 8px; border-radius: 6px 6px 10px 10px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; }
button.pa__packung { cursor: pointer; }
.pa__packung b { font-size: 21px; font-weight: 800; }
.pa__packung--auf { border-top-width: 2px; border-top-style: dashed; background: var(--aufg-faerbe-leer); }
/* Bei drei Packungen steht die dritte in der Mitte */
.pa--drei .pa__packung:last-child { grid-column: 1 / -1; justify-self: center; width: calc(50% - 6px); }
.pa__innen { display: flex; justify-content: center; width: 100%; }
.pa__innen .pa__stab { width: min(var(--pa-einheit, 17px) * var(--l), 100cqw / var(--ganz) * var(--l)); }
.pa__stab { flex: none; box-sizing: border-box; padding: 0 1px; }
.pa--aus { container-type: inline-size; grid-template-columns: 1fr; gap: 8px; }
.pa__reihe { display: flex; justify-content: center; }
.pa__reihe .pa__stab { width: min(var(--pa-einheit, 17px) * var(--l), 100cqw / var(--ganz) * var(--l)); animation: pa-da 0.4s ease-out backwards; animation-delay: calc(var(--nr) * 50ms); }
.pa--still .pa__stab { animation: none; }
@keyframes pa-da { from { opacity: 0; transform: translateY(-18px); } }
@media (max-width: 760px) { .pa { --stab-schrift: 15px; --stab-hoehe: 28px; gap: 6px; } .pa__packung { padding: 0 4px; } .pa__packung b { font-size: 18px; } }
@media (prefers-reduced-motion: reduce) { .pa__reihe .pa__stab { animation: none; } }
</style>
