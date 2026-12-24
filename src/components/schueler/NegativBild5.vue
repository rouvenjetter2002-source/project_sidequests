<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Level 5: Rechnungen untereinander, Lampe, Maschine (Daten: NBild in negativBau.ts). «lauf» geht von 0 bis 1, sobald die Karte gelöst ist. */
import { computed } from 'vue'
import type { NBild } from '../../api/negativBau'
import { mz } from '../../api/negativSpiel'
import NegativLampe from './NegativLampe.vue'
import NegativMaschine from './NegativMaschine.vue'
import NegativReihe from './NegativReihe.vue'

const props = defineProps<{ bild: Extract<NBild, { art: 'tafel' | 'schalter' | 'maschine' }>; lauf: number }>()
const weich = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)
/* ---------- Rechnungen ---------- */
/** Wie weit ist Nummer j von n, wenn alles nacheinander kommt? */
const teil = (j: number, n: number) => Math.min(1, Math.max(0, props.lauf * n - j))
const tafel = computed(() => {
  const b = props.bild
  if (b.art !== 'tafel') return null
  const ab = b.ab ?? b.zeilen.length, neu = b.zeilen.length - ab, loch = b.loch
  return {
    links: b.zeilen.map((z, i) => (loch && loch[0] === i && props.lauf === 0 ? loch[1] : z[0])),
    da: b.zeilen.map((_, i) => (i < ab ? 1 : teil(i - ab, neu))),
    rechts: b.zeilen.map((z, i) => (b.zu && teil(i, b.zeilen.length) < 0.5 ? '?' : z[1])),
    /* Zwischen den Zeilen 1 und 2, 2 und 3 und so weiter */
    plus: b.zeilen.map((_, i) => (b.plus && i ? teil(i - 1, b.zeilen.length - 1) : 0)),
    gut: props.lauf === 1 ? b.gut : undefined,
  }
})
/* ---------- Lampe ---------- */
const lampe = computed(() => {
  const b = props.bild
  if (b.art !== 'schalter') return null
  const wie = Math.min(b.n, Math.floor(props.lauf * b.n + 0.001)), leuchtet = b.tut === 'fertig' ? b.n : wie
  let k = 0
  /* Nur ein Minus direkt vor einer Zahl ist ein Vorzeichen. Ohne Zahlen zählt jedes Minus */
  const zeichen = [...(b.zu && props.lauf === 0 ? '' : b.term)].map((c) => ({ c, an: c === '−' && k++ < leuchtet }))
  return { minus: (b.tut === 'fertig' ? b.n : b.tut === 'schalten' ? wie : 0) % 2 === 1, zeichen }
})
/* ---------- Maschine ---------- */
const maschine = computed(() => {
  const b = props.bild
  if (b.art !== 'maschine') return null
  const { lauf } = props, vor = b.lauf === 'vor', unterwegs = b.lauf !== 'still' && lauf > 0 && lauf < 1, ort = vor ? weich(lauf) : 1 - weich(lauf), ein = mz(b.ein), aus = mz(b.aus)
  return {
    /* Rückwärts steht die umgekehrte Rechnung da */
    rechnung: b.lauf === 'rueck' && lauf > 0 ? b.rechnung.replace(/[⋅÷]/, (z) => (z === '⋅' ? '÷' : '⋅')) : b.rechnung,
    /* Vorwärts zeigt die Probe die Lösung, rückwärts bleibt sie offen */
    ein: unterwegs ? (vor ? '' : '?') : vor && lauf === 1 ? ein : '?', aus: unterwegs && !vor ? '' : aus,
    reise: unterwegs ? { ort, text: vor ? (ort < 0.5 ? ein : aus) : ort > 0.5 ? aus : '?' } : null,
  }
})
</script>

<template>
  <NegativReihe v-if="tafel" :zeilen="tafel.links" :da="tafel.da" :gut="tafel.gut">
    <template #rechts="{ zeile }">{{ tafel.rechts[zeile] }}<span v-if="bild.art === 'tafel' && bild.plus && zeile" class="n5-plus" :style="{ opacity: tafel.plus[zeile] }">{{ bild.plus }}</span></template>
  </NegativReihe>
  <div v-else-if="lampe" class="n5-schalter">
    <p class="n5-term"><span v-for="(x, i) in lampe.zeichen" :key="i" :class="{ 'n5-an': x.an }">{{ x.c }}</span>&#8203;</p>
    <NegativLampe :minus="lampe.minus" />
  </div>
  <NegativMaschine v-else-if="maschine && bild.art === 'maschine'" :rechnung="maschine.rechnung" :ein="maschine.ein" :aus="maschine.aus" :reise="maschine.reise" :rueck="bild.lauf === 'rueck' && lauf > 0" alt="Rechenmaschine" />
</template>

<style scoped>
.n5-plus { position: absolute; left: calc(100% + 8px); top: 0; transform: translateY(-50%); margin-top: -3px; color: var(--aufg-bild-orange); font-size: 19px; white-space: nowrap; }
.n5-schalter { display: flex; flex-direction: column; align-items: center; gap: 8px; width: 100%; }
.n5-term { min-height: 1.4em; margin: 0; color: var(--aufg-frage-text); font-size: 28px; font-weight: var(--gewicht-fett); white-space: pre; }
.n5-an { color: var(--aufg-gold-1); }
</style>
