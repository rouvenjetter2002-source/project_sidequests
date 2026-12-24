<script setup lang="ts">
/* Zahlenmauer mit Termen: Zwei Steine nebeneinander ergeben zusammen den Stein darüber. Leere Steine sind Eingabefelder. */
import { computed } from 'vue'
import type { MauerBild } from '../../api/lernenSek2L3Fassen'

const props = defineProps<{ bild: MauerBild; /** Was das Kind schreibt. Ohne: leere Steine zeigen ein Fragezeichen */ steine?: Record<string, string>; falsch?: string[] }>()
const emit = defineEmits<{ stein: [platz: string, text: string]; enter: [] }>()
const fehlt = computed(() => props.bild.fehlt.map((p) => p.join('-')))
const reihen = computed(() => props.bild.reihen.map((r, y) => r.map((t, x) => ({ t, p: `${y}-${x}` }))).reverse())
/** Das Feld zeigt immer genau, was gespeichert ist (unerlaubte Zeichen verschwinden) */
function tippe(e: Event, p: string) { const el = e.target as HTMLInputElement; emit('stein', p, el.value); requestAnimationFrame(() => { el.value = props.steine?.[p] ?? el.value }) }
</script>

<template>
  <div class="ma" :style="{ '--breit': bild.reihen[0].length }">
    <div v-for="(r, k) in reihen" :key="k" class="ma__reihe">
      <template v-for="s in r" :key="s.p">
        <input v-if="steine && fehlt.includes(s.p)" class="ma__stein ma__stein--leer" :class="{ 'ma__stein--falsch': falsch?.includes(s.p) }" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" :aria-label="`Leerer Stein, Reihe ${reihen.length - k} von unten`" :value="steine[s.p] ?? ''" @input="tippe($event, s.p)" @keydown.enter.prevent="emit('enter')" />
        <span v-else class="ma__stein">{{ fehlt.includes(s.p) ? '?' : s.t }}</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ma { display: grid; gap: 6px; width: min(100%, 460px); margin: 0 auto; }
.ma__reihe { display: flex; justify-content: center; gap: 6px; }
.ma__stein { box-sizing: border-box; display: grid; place-items: center; width: calc((100% - (var(--breit) - 1) * 6px) / var(--breit)); height: 56px; padding: 0 4px; border: 2px solid var(--aufg-gold-rand); border-radius: 8px; background: var(--st-tafel); color: var(--aufg-frage-text); font: inherit; font-size: 21px; font-weight: 800; text-align: center; white-space: nowrap; }
.ma__stein--leer { border-style: dashed; background: var(--aufg-faerbe-leer); }
.ma__stein--leer:focus { outline: 2px solid var(--aufg-gold-1); outline-offset: 1px; }
.ma__stein--falsch { border-color: var(--aufg-falsch-rand); background: var(--aufg-falsch-hinter); }
@media (max-width: 760px) {
  .ma { gap: 5px; }
  .ma__stein { height: 46px; padding: 0 2px; font-size: 16px; }
}
</style>
