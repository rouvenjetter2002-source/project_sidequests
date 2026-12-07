<script setup lang="ts">
/* Bild zur Rechenreihenfolge: die Rechnung in einer Reihe, ein Teil kann gelb hinterlegt sein. Alles steht still und mittig. */
import { computed } from 'vue'
import type { ErklaerungsReihenfolge } from '../../api'

const props = defineProps<{ reihenfolge: ErklaerungsReihenfolge }>()

const istOp = (t: string) => t === '+' || t === '−' || t === '·' || t === ':'
const istKlammer = (t: string) => t === '(' || t === ')'
const teile = computed(() => props.reihenfolge.teile.map((t, i) => ({ t, i, op: istOp(t), klammer: istKlammer(t) })))
const rang = [
  { nr: 1, zeichen: '( )', name: 'Klammern' },
  { nr: 2, zeichen: '· :', name: 'Mal und Geteilt' },
  { nr: 3, zeichen: '+ −', name: 'Plus und Minus' },
]
const von = computed(() => props.reihenfolge.markiert?.[0] ?? -1)
const bis = computed(() => props.reihenfolge.markiert?.[1] ?? -1)
</script>

<template>
  <div v-if="reihenfolge.rangfolge" class="tr tr--rang" role="img" aria-label="Zuerst Klammern, dann Mal und Geteilt, dann Plus und Minus">
    <div v-for="r in rang" :key="r.nr" class="tr__kachel">
      <span class="tr__nr">{{ r.nr }}</span>
      <span class="tr__zeichen">{{ r.zeichen }}</span>
      <span class="tr__name">{{ r.name }}</span>
    </div>
  </div>
  <div v-else class="tr" role="img" :aria-label="`Die Rechnung ${reihenfolge.teile.join(' ')}`">
    <div class="tr__zeile">
      <span
        v-for="p in teile"
        :key="p.i"
        class="tr__t"
        :class="{ 'tr__t--op': p.op, 'tr__t--klammer': p.klammer, 'tr__t--an': p.i >= von && p.i <= bis, 'tr__t--links': p.i === von, 'tr__t--rechts': p.i === bis }"
      >{{ p.t }}</span>
    </div>
    <div v-if="reihenfolge.beschriftung" class="tr__unter">{{ reihenfolge.beschriftung }}</div>
  </div>
</template>

<style scoped>
.tr { width: 440px; max-width: 100%; display: flex; flex-direction: column; align-items: center; gap: 16px; }
.tr__zeile { display: flex; align-items: center; justify-content: center; }
.tr__t { color: var(--aufg-frage-text); font-weight: 800; font-size: 56px; line-height: 1.5; padding: 0 8px; }
.tr__t--op { color: var(--aufg-gold-rand); padding: 0 10px; }
.tr__t--klammer { padding: 0 2px; }
.tr__t--an { background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); border-top: 3px solid var(--aufg-gold-rand); border-bottom: 3px solid var(--aufg-gold-rand); }
.tr__t--an.tr__t--op { color: var(--aufg-gold-text); }
.tr__t--klammer.tr__t--an { padding: 0 8px; }
.tr__t--links { border-left: 3px solid var(--aufg-gold-rand); border-radius: 14px 0 0 14px; }
.tr__t--rechts { border-right: 3px solid var(--aufg-gold-rand); border-radius: 0 14px 14px 0; }
.tr__t--links.tr__t--rechts { border-radius: 14px; }
.tr__unter { color: var(--aufg-gold-text); font-weight: 800; font-size: 24px; text-align: center; }
.tr--rang { flex-direction: row; justify-content: center; gap: 16px; width: 520px; }
.tr__kachel { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 8px; border-radius: 14px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); }
.tr__nr { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); color: var(--aufg-knopf-text); font-weight: 800; font-size: 18px; }
.tr__zeichen { color: var(--aufg-frage-text); font-weight: 800; font-size: 44px; line-height: 1.2; white-space: nowrap; }
.tr__name { color: var(--aufg-gold-text); font-weight: 800; font-size: 20px; text-align: center; min-height: 52px; display: grid; place-items: center; }
</style>
