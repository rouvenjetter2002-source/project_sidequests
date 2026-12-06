<script setup lang="ts">
/* Das Merke-Bild zu Termen: ein Beispiel in drei Zeilen, auf einen Blick zu lesen.
   Zeile 1: Zahl für x einsetzen. Zeile 2: Malteil zuerst. Zeile 3: Rest. */
import { computed } from 'vue'
import type { ErklaerungsMaschine } from '../../api'

const props = defineProps<{ maschine: ErklaerungsMaschine }>()

const zeichen = computed(() => (props.maschine.typ === 'malMinus' ? '−' : '+'))
const mal = computed(() => props.maschine.a * props.maschine.x)
const ergebnis = computed(() => (props.maschine.typ === 'malMinus' ? mal.value - props.maschine.b : mal.value + props.maschine.b))
const zeilen = computed(() => {
  const { a, b, x } = props.maschine
  return [
    { nr: 1, label: 'x ersetzen', teile: [{ t: String(a) }, { t: '·', op: true }, { t: String(x), hl: true }, { t: zeichen.value, op: true }, { t: String(b) }] },
    { nr: 2, label: 'Mal zuerst', teile: [{ t: String(mal.value), hl: true }, { t: zeichen.value, op: true }, { t: String(b) }] },
    { nr: 3, label: zeichen.value === '+' ? 'Dann plus' : 'Dann minus', teile: [{ t: String(ergebnis.value), hl: true }] },
  ]
})
const kopf = computed(() => `${props.maschine.a} · x ${zeichen.value} ${props.maschine.b}`)
</script>

<template>
  <div class="mk" role="img" :aria-label="`Beispiel: ${kopf} mit x = ${maschine.x} ergibt ${ergebnis}`">
    <div class="mk__kopf"><span class="mk__term">{{ kopf }}</span><span class="mk__mit">mit x = {{ maschine.x }}</span></div>
    <div v-for="z in zeilen" :key="z.nr" class="mk__zeile">
      <span class="mk__nr">{{ z.nr }}</span>
      <span class="mk__label">{{ z.label }}</span>
      <span class="mk__rechnung">
        <span v-for="(s, i) in z.teile" :key="i" :class="['mk__t', { 'mk__t--op': s.op, 'mk__t--hl': s.hl }]">{{ s.t }}</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.mk { width: 380px; max-width: 100%; display: flex; flex-direction: column; gap: 8px; }
.mk__kopf { display: flex; align-items: baseline; justify-content: space-between; padding: 8px 14px; border-radius: 12px; background: var(--aufg-gold-hinter); border: 2px solid var(--aufg-gold-rand); color: var(--aufg-gold-text); font-weight: 800; font-size: 24px; }
.mk__mit { font-size: 18px; }
.mk__zeile { display: grid; grid-template-columns: 30px 1fr auto; align-items: center; gap: 10px; padding: 8px 14px; border-radius: 12px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-gold-rand); }
.mk__nr { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; font-size: 16px; background: var(--aufg-gold-rand); color: var(--aufg-zweit-flaeche); }
.mk__label { color: var(--aufg-gold-text); font-weight: 800; font-size: 18px; }
.mk__rechnung { display: flex; gap: 8px; align-items: baseline; justify-content: flex-end; min-width: 120px; }
.mk__t { color: var(--aufg-frage-text); font-weight: 800; font-size: 30px; }
.mk__t--op { color: var(--aufg-gold-rand); }
.mk__t--hl { color: var(--aufg-gold-text); }
</style>
