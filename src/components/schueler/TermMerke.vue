<script setup lang="ts">
/* Das Merke-Bild zu «Zahl einsetzen»: der ganze Weg in einer Reihe.
   «5 · x»  →  «5 · 3»  →  «15». Nur die eingesetzte Zahl ist farbig, alles andere bleibt gleich. */
import { computed } from 'vue'
import type { ErklaerungsMaschine } from '../../api'

const props = defineProps<{ maschine: ErklaerungsMaschine }>()

const wert = computed(() => {
  const { typ, a, x } = props.maschine
  return typ === 'plus' ? x + a : typ === 'minus' ? x - a : a * x
})
/** Der Term als Stücke; «w» steht an der Stelle von x. */
const stuecke = (w: string, hl: boolean) => {
  const { typ, a } = props.maschine
  const z = (t: string, h = false, op = false) => ({ t, h, op })
  if (typ === 'mal') return [z(String(a)), z('·', false, true), z(w, hl)]
  return [z(w, hl), z(typ === 'minus' ? '−' : '+', false, true), z(String(a))]
}
const vorher = computed(() => stuecke('x', true))
const nachher = computed(() => stuecke(String(props.maschine.x), true))
</script>

<template>
  <div class="mw" role="img" :aria-label="`So geht es: x durch ${maschine.x} ersetzen, dann ausrechnen. Ergebnis ${wert}.`">
    <div class="mw__kasten">
      <span v-for="(s, i) in vorher" :key="i" :class="['mw__t', { 'mw__t--hl': s.h, 'mw__t--op': s.op }]">{{ s.t }}</span>
    </div>
    <div class="mw__pfeil"><span class="mw__label">x ersetzen</span></div>
    <div class="mw__kasten">
      <span v-for="(s, i) in nachher" :key="i" :class="['mw__t', { 'mw__t--hl': s.h, 'mw__t--op': s.op }]">{{ s.t }}</span>
    </div>
    <div class="mw__pfeil"><span class="mw__label">ausrechnen</span></div>
    <div class="mw__kasten mw__kasten--ergebnis"><span class="mw__t">{{ wert }}</span></div>
  </div>
</template>

<style scoped>
.mw { display: flex; align-items: center; width: 520px; max-width: 100%; }
.mw__kasten { flex: none; display: flex; gap: 8px; align-items: center; justify-content: center; min-width: 92px; height: 76px; padding: 0 14px; border-radius: 14px; background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-gold-rand); }
.mw__kasten--ergebnis { min-width: 76px; background: var(--aufg-antwort-a-2); border-color: var(--aufg-antwort-a-kante); }
.mw__t { color: var(--aufg-frage-text); font-weight: 800; font-size: 34px; line-height: 1; }
.mw__t--op { color: var(--aufg-gold-rand); }
.mw__t--hl { color: var(--aufg-gold-text); }
/* Pfeil mit Beschriftung darüber */
.mw__pfeil { position: relative; flex: 1; min-width: 96px; height: 4px; margin: 0 10px; background: var(--aufg-gold-rand); border-radius: 2px; }
.mw__pfeil::after { content: ''; position: absolute; right: -2px; top: -7px; width: 14px; height: 14px; border-top: 4px solid var(--aufg-gold-rand); border-right: 4px solid var(--aufg-gold-rand); transform: rotate(45deg); border-radius: 2px; }
.mw__label { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); white-space: nowrap; color: var(--aufg-gold-text); font-weight: 800; font-size: 15px; }
</style>
