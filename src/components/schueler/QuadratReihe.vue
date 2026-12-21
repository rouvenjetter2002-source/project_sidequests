<script setup lang="ts">
/* Plättchen-Figuren eines Lernplakats, aufgebaut wie die Hölzchen-Reihe (HoelzchenReihe.vue): Anzahl oben, Figur, Name unten, dazwischen «+n». Kein v-html. */
import { computed } from 'vue'

const props = defineProps<{ seiten: number[]; zusatz?: number; alt: string }>()
const SP = 14
const R = SP * 0.38
const figuren = computed(() => props.seiten.map((s) => {
  const spalten = s + (props.zusatz ?? 0)
  const punkte: { cx: number; cy: number; neu: boolean }[] = []
  for (let i = 0; i < s; i++) for (let j = 0; j < spalten; j++) punkte.push({ cx: j * SP + SP / 2, cy: i * SP + SP / 2, neu: j >= s })
  return { nr: s, anzahl: s * spalten, breite: spalten * SP, hoehe: s * SP, punkte }
}))
const hoechste = computed(() => Math.max(...figuren.value.map((f) => f.hoehe)))
</script>

<template>
  <ul class="qr" :aria-label="alt">
    <template v-for="(f, i) in figuren" :key="f.nr">
      <li v-if="i > 0" class="qr__plus" aria-hidden="true">+{{ f.anzahl - figuren[i - 1].anzahl }}</li>
      <li class="qr__figur">
        <span class="qr__anzahl"><b>{{ f.anzahl }}</b> <span class="qr__wort">Plättchen</span></span>
        <span class="qr__bild" :style="{ height: `${hoechste + 4}px` }">
          <svg :viewBox="`-2 -2 ${f.breite + 4} ${f.hoehe + 4}`" :width="f.breite + 4" :height="f.hoehe + 4" aria-hidden="true">
            <circle v-for="(p, k) in f.punkte" :key="k" :cx="p.cx" :cy="p.cy" :r="R" class="qr__punkt" :class="{ 'qr__punkt--neu': p.neu }" />
          </svg>
        </span>
        <span class="qr__name">Figur {{ f.nr }}</span>
      </li>
    </template>
  </ul>
</template>

<style scoped>
.qr { display: flex; align-items: flex-end; justify-content: center; gap: 14px; margin: 0; padding: 0; list-style: none; }
.qr__figur { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.qr__anzahl { font-size: 18px; font-weight: 600; color: var(--aufg-gold-text); white-space: nowrap; }
.qr__anzahl b { font-size: 24px; font-weight: 700; }
.qr__bild { display: flex; align-items: flex-end; justify-content: center; }
.qr__name { font-size: 18px; font-weight: 700; white-space: nowrap; color: var(--aufg-text-klein); }
.qr__plus { align-self: center; font-size: 22px; font-weight: 700; color: var(--aufg-gold-text); }
.qr__punkt { fill: var(--aufg-chip-akzent); stroke: var(--aufg-chip-rand); stroke-width: 1; }
.qr__punkt--neu { fill: var(--aufg-gold-2); }
@media (max-width: 760px) {
  .qr { gap: 3px; }
  .qr__figur { gap: 8px; }
  .qr__anzahl { display: flex; flex-direction: column; align-items: center; font-size: 11px; line-height: 1.1; }
  .qr__anzahl b { font-size: 18px; }
  .qr__name { font-size: 11px; }
  .qr__plus { font-size: 13px; }
  .qr__bild svg { max-width: 56px; height: auto; }
}
/* Druck: auch in Schwarzweiss erkennbar (Quadrat gefüllt, Zusatzreihen als helle Ringe) */
@media print {
  .qr__punkt { fill: #176f60; stroke: #176f60; }
  .qr__punkt--neu { fill: #fff; stroke: #111; stroke-width: 2.5; }
}
</style>
