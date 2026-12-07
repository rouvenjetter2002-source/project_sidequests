<script setup lang="ts">
/* Bild zur Rechenreihenfolge. Alles steht von Anfang an an seinem Platz, nichts springt oder fliegt:
   - Rechnung mit gelb hinterlegtem Teil: der Teil leuchtet auf, wird zu seinem Ergebnis und die Beschriftung darunter wechselt.
   - Rechnung ohne Teil: nur die Beschriftung wechselt (zuerst «beschriftung», dann «danach»).
   - Rangfolge: drei Kacheln erscheinen nacheinander. */
import { computed } from 'vue'
import type { ErklaerungsReihenfolge } from '../../api'

const props = defineProps<{ reihenfolge: ErklaerungsReihenfolge }>()

const istOp = (t: string) => t === '+' || t === '−' || t === '·' || t === ':'
const istKlammer = (t: string) => t === '(' || t === ')'
const stueck = (t: string, i: number) => ({ t, i, op: istOp(t), klammer: istKlammer(t) })
const vor = computed(() => (props.reihenfolge.markiert ? props.reihenfolge.teile.slice(0, props.reihenfolge.markiert[0]).map((t, i) => stueck(t, i)) : props.reihenfolge.teile.map((t, i) => stueck(t, i))))
const gruppe = computed(() => {
  const m = props.reihenfolge.markiert
  return m ? props.reihenfolge.teile.slice(m[0], m[1] + 1).map((t, i) => stueck(t, m[0] + i)) : []
})
const nach = computed(() => {
  const m = props.reihenfolge.markiert
  return m ? props.reihenfolge.teile.slice(m[1] + 1).map((t, i) => stueck(t, m[1] + 1 + i)) : []
})
const rang = [
  { nr: 1, zeichen: '( )', name: 'Klammern' },
  { nr: 2, zeichen: '· :', name: 'Mal und Geteilt' },
  { nr: 3, zeichen: '+ −', name: 'Plus und Minus' },
]
</script>

<template>
  <div v-if="reihenfolge.rangfolge" class="tr tr--rang" role="img" aria-label="Zuerst Klammern, dann Mal und Geteilt, dann Plus und Minus">
    <div v-for="(r, k) in rang" :key="r.nr" class="tr__kachel tr__ein" :style="{ '--d': `${k * 0.4}s` }">
      <span class="tr__nr">{{ r.nr }}</span>
      <span class="tr__zeichen">{{ r.zeichen }}</span>
      <span class="tr__name">{{ r.name }}</span>
    </div>
  </div>
  <div v-else class="tr" role="img" :aria-label="`Die Rechnung ${reihenfolge.teile.join(' ')}`">
    <div class="tr__zeile">
      <span v-for="p in vor" :key="p.i" class="tr__t" :class="{ 'tr__t--op': p.op, 'tr__t--klammer': p.klammer }">{{ p.t }}</span>
      <span v-if="gruppe.length" class="tr__gruppe">
        <span class="tr__inhalt">
          <span v-for="p in gruppe" :key="p.i" class="tr__t" :class="{ 'tr__t--op': p.op, 'tr__t--klammer': p.klammer }">{{ p.t }}</span>
        </span>
        <span v-if="reihenfolge.ergebnis" class="tr__erg">{{ reihenfolge.ergebnis }}</span>
      </span>
      <span v-for="p in nach" :key="p.i" class="tr__t" :class="{ 'tr__t--op': p.op, 'tr__t--klammer': p.klammer }">{{ p.t }}</span>
    </div>
    <div v-if="reihenfolge.beschriftung" class="tr__unter">
      <span class="tr__text tr__text--erst" :class="{ 'tr__text--wechsel': reihenfolge.danach }">{{ reihenfolge.beschriftung }}</span>
      <span v-if="reihenfolge.danach" class="tr__text tr__text--danach">{{ reihenfolge.danach }}</span>
    </div>
  </div>
</template>

<style scoped>
.tr { width: 440px; max-width: 100%; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.tr__zeile { display: flex; align-items: center; justify-content: center; }
.tr__t { color: var(--aufg-frage-text); font-weight: 800; font-size: 56px; line-height: 1.5; padding: 0 8px; }
.tr__t--op { color: var(--aufg-gold-rand); padding: 0 10px; }
.tr__t--klammer { padding: 0 2px; }

/* Der gelb hinterlegte Teil: Rahmen leuchtet auf, der Inhalt wird zum Ergebnis (gleiche Stelle, gleiche Breite) */
.tr__gruppe { position: relative; display: inline-flex; align-items: center; justify-content: center; padding: 0 8px; border-radius: 14px; border: 3px solid transparent; animation: tr-rahmen 0.3s ease-out 0.2s both; }
.tr__inhalt { display: inline-flex; align-items: center; }
.tr__gruppe:has(.tr__erg) .tr__inhalt { animation: tr-aus 0.4s ease-in-out 0.9s both; }
.tr__erg { position: absolute; inset: 0; display: grid; place-items: center; color: var(--aufg-gold-text); font-weight: 800; font-size: 56px; animation: tr-ein 0.4s ease-in-out 0.9s both; }

/* Beschriftung: zwei Texte übereinander, erst der eine, dann der andere */
.tr__unter { display: grid; justify-items: center; color: var(--aufg-gold-text); font-weight: 800; font-size: 24px; text-align: center; }
.tr__text { grid-area: 1 / 1; }
.tr__text--erst { animation: tr-ein 0.3s ease-out 0.2s both; }
.tr__text--wechsel { animation: tr-ein 0.3s ease-out 0.2s both, tr-aus 0.25s ease-in-out 1.3s both; }
.tr__text--danach { animation: tr-ein 0.3s ease-in-out 1.55s both; }

/* Rangfolge: drei Kacheln */
.tr--rang { flex-direction: row; justify-content: center; gap: 16px; width: 520px; }
.tr__kachel { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 8px; border-radius: 14px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); }
.tr__ein { animation: tr-ein 0.4s ease-out var(--d, 0s) both; }
.tr__nr { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-weight: 800; font-size: 18px; }
.tr__zeichen { color: var(--aufg-frage-text); font-weight: 800; font-size: 44px; line-height: 1.2; white-space: nowrap; }
.tr__name { color: var(--aufg-gold-text); font-weight: 800; font-size: 20px; text-align: center; min-height: 52px; display: grid; place-items: center; }

@keyframes tr-ein { from { opacity: 0; } }
@keyframes tr-aus { to { opacity: 0; } }
@keyframes tr-rahmen { from { background: transparent; border-color: transparent; } to { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-rand); } }
@media (prefers-reduced-motion: reduce) { .tr__gruppe, .tr__inhalt, .tr__erg, .tr__text, .tr__ein { animation: none !important; } .tr__gruppe { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-rand); } }
</style>
