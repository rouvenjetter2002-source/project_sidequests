<script setup lang="ts">
/* Das Merke-Bild zu «Zahl einsetzen»: der ganze Weg in einer Reihe.
   «5 · x»  →  «5 · 3»  →  «15». Nur die eingesetzte Zahl ist farbig, alles andere bleibt gleich. */
import { computed } from 'vue'
import type { ErklaerungsMaschine } from '../../api'

const props = defineProps<{ maschine: ErklaerungsMaschine }>()

const wert = computed(() => {
  const { typ, a, x } = props.maschine
  switch (typ) {
    case 'plus': case 'plusV': return x + a
    case 'minus': return x - a
    case 'minusV': return a - x
    case 'geteilt': return x / a
    case 'geteiltV': return a / x
    default: return a * x
  }
})
/** Der Term als Stücke; «w» steht an der Stelle von x. */
const stuecke = (w: string, hl: boolean) => {
  const { typ, a } = props.maschine
  const z = (t: string, h = false, op = false) => ({ t, h, op })
  switch (typ) {
    case 'mal': return [z(String(a)), z('·', false, true), z(w, hl)]
    case 'plusV': return [z(String(a)), z('+', false, true), z(w, hl)]
    case 'minusV': return [z(String(a)), z('−', false, true), z(w, hl)]
    case 'geteilt': return [z(w, hl), z(':', false, true), z(String(a))]
    case 'geteiltV': return [z(String(a)), z(':', false, true), z(w, hl)]
    default: return [z(w, hl), z(typ === 'minus' ? '−' : '+', false, true), z(String(a))]
  }
}
/** Lange Terme (Zahlen mit drei Ziffern) etwas kleiner schreiben, damit alles in die Reihe passt */
const klein = computed(() => [props.maschine.a, props.maschine.x, wert.value].some((n) => String(n).length >= 3))
const vorher = computed(() => stuecke('x', true))
const nachher = computed(() => stuecke(String(props.maschine.x), true))
</script>

<template>
  <div class="mw" :class="{ 'mw--klein': klein }" role="img" :aria-label="`So geht es: x durch ${maschine.x} ersetzen, dann ausrechnen. Ergebnis ${wert}.`">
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
.mw--klein .mw__t { font-size: 27px; }
.mw--klein .mw__kasten { padding: 0 10px; min-width: 70px; }
.mw { display: flex; align-items: center; width: 580px; max-width: 100%; }
.mw__kasten { flex: none; display: flex; gap: 8px; align-items: center; justify-content: center; min-width: 92px; height: 76px; padding: 0 14px; border-radius: 14px; background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-gold-rand); }
.mw__kasten--ergebnis { min-width: 76px; background: var(--aufg-antwort-a-2); border-color: var(--aufg-antwort-a-kante); }
.mw__t { color: var(--aufg-frage-text); font-weight: 800; font-size: 34px; line-height: 1; }
.mw__t--op { color: var(--aufg-gold-rand); }
.mw__t--hl { color: var(--aufg-gold-text); }
/* Pfeil mit Beschriftung darüber */
.mw__pfeil { position: relative; flex: 1; min-width: 84px; height: 4px; margin: 0 8px; background: var(--aufg-gold-rand); border-radius: 2px; }
.mw__pfeil::after { content: ''; position: absolute; right: -2px; top: -7px; width: 14px; height: 14px; border-top: 4px solid var(--aufg-gold-rand); border-right: 4px solid var(--aufg-gold-rand); transform: rotate(45deg); border-radius: 2px; }
.mw__label { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); white-space: nowrap; color: var(--aufg-gold-text); font-weight: 800; font-size: 15px; }
</style>
