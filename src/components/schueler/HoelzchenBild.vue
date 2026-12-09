<script setup lang="ts">
/* Bild zur Erklärung «Figurenfolge weiterführen». Alles steht an seinem Platz, nichts fliegt:
   - Eine Figur: Bei «neu» erscheinen ihre neuen Hölzchen nacheinander (grün), die alten liegen schon da. Danach erscheint «+3».
   - Reihe: Figuren nebeneinander, zwischen ihnen erscheint «+3». */
import { computed } from 'vue'
import type { ErklaerungsHoelzchen } from '../../api'
import { hoelzchenAnzahl, hoelzchenMasse, hoelzchenZuwachs } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'

const props = defineProps<{ hoelzchen: ErklaerungsHoelzchen }>()
const zuwachs = computed(() => hoelzchenZuwachs(props.hoelzchen.form))
const figur = computed(() => props.hoelzchen.figur ?? 1)
/** Rahmen für Figur 3: Alle Figuren der Karten stehen links am selben Platz darin, die alten Hölzchen bewegen sich nicht. */
const gross = computed(() => {
  const m = hoelzchenMasse(props.hoelzchen.form, 3)
  const skala = Math.min(1.3, 380 / (m.b * 64 + 36))
  return { skala, w: (m.b * 64 + 36) * skala, h: (m.h * 64 + 36) * skala }
})
/** Reihe: Alle Figuren gleich gross, zusammen nicht breiter als der Platz */
const klein = computed(() => {
  const ms = (props.hoelzchen.reihe ?? []).map((f) => hoelzchenMasse(props.hoelzchen.form, f))
  const summe = ms.reduce((a, m) => a + m.b * 64 + 36, 0)
  const skala = Math.min(0.7, 330 / Math.max(1, summe))
  return { skala, h: Math.max(0, ...ms.map((m) => m.h * 64 + 36)) * skala }
})
const anzahl = (n: number) => hoelzchenAnzahl(props.hoelzchen.form, n)
/** Gruppen zählen: Die Zahlen 1, 2, 3 … erscheinen nacheinander, danach die Rechnungs-Zeilen. Alles hat feste Plätze, nichts springt. */
const zaehlenEnde = computed(() => (props.hoelzchen.zaehlen ? 0.4 + figur.value * 0.5 + 0.5 : 0.3))
const zeilenStart = (i: number) => `${zaehlenEnde.value + i * 0.8}s`
const gruppenFarbe = (k: number) => (k === 0 ? 'var(--hoelzchen-anfang)' : `var(--hoelzchen-gruppe-${((k - 1) % 4) + 1})`)
/** Wann das «+3» nach den neuen Hölzchen erscheint */
const chipStart = computed(() => `${0.3 + zuwachs.value * 0.45 + 0.1}s`)
</script>

<template>
  <div v-if="hoelzchen.reihe" class="hb hb--reihe" role="img" :aria-label="`Figuren ${hoelzchen.reihe.join(', ')}: bei jeder neuen Figur kommen ${zuwachs} Hölzchen dazu`">
    <template v-for="(f, k) in hoelzchen.reihe" :key="f">
      <div v-if="k > 0" class="hb__plus hb__ein" :style="{ '--d': `${0.3 + (k - 1) * 0.6}s` }">+{{ zuwachs }}</div>
      <div class="hb__figur">
        <div class="hb__bild" :style="{ height: `${klein.h}px` }"><HoelzchenRaster :form="hoelzchen.form" :figur="f" :gruppen="hoelzchen.gruppen" :skala="klein.skala" /></div>
        <span class="hb__name">Figur {{ f }}</span>
        <span class="hb__zahl hb__ein" :style="hoelzchen.beschriftung ? { '--d': `${0.3 + k * 0.7}s` } : undefined">{{ hoelzchen.beschriftung ? hoelzchen.beschriftung[k] : `${anzahl(f)} Hölzchen` }}</span>
      </div>
    </template>
    <div v-if="hoelzchen.zeilen" class="hb__zeilen"><span v-for="(z, i) in hoelzchen.zeilen" :key="i" class="hb__zeile hb__ein" :class="{ 'hb__zeile--erg': z.startsWith('=') }" :style="{ '--d': `${0.3 + (hoelzchen.reihe?.length ?? 0) * 0.7 + i * 0.8}s` }">{{ z }}</span></div>
  </div>
  <div v-else-if="hoelzchen.ohneBild" class="hb hb--zeilen">
    <div class="hb__zeilen"><span v-for="(z, i) in hoelzchen.zeilen ?? []" :key="i" class="hb__zeile hb__ein" :class="{ 'hb__zeile--erg': z.startsWith('=') }" :style="{ '--d': `${0.3 + i * 0.8}s` }">{{ z }}</span></div>
  </div>
  <div v-else class="hb" role="img" :aria-label="`Figur ${figur} hat ${anzahl(figur)} Hölzchen`">
    <div class="hb__bild hb__bild--gross" :style="{ width: `${gross.w}px`, height: `${gross.h}px` }"><HoelzchenRaster :form="hoelzchen.form" :figur="figur" :neu="hoelzchen.neu ? figur : undefined" :gruppen="hoelzchen.gruppen" :skala="gross.skala" /></div>
    <div class="hb__unter">
      <span class="hb__name">{{ hoelzchen.gruppen ? `Figur ${figur}` : `Figur ${figur}: ${anzahl(figur)} Hölzchen` }}</span>
      <span v-if="hoelzchen.neu" class="hb__chip hb__ein" :style="{ '--d': chipStart }">+{{ zuwachs }}</span>
    </div>
    <div v-if="hoelzchen.zaehlen" class="hb__gruppen">
      <span v-for="k in figur" :key="k" class="hb__gruppe hb__ein" :style="{ '--d': `${0.4 + (k - 1) * 0.5}s`, '--farbe': gruppenFarbe(k) }">{{ k }}</span>
      <span class="hb__gruppe hb__gruppe--grau hb__ein" :style="{ '--d': `${0.4 + figur * 0.5}s`, '--farbe': gruppenFarbe(0) }">grau</span>
    </div>
    <div v-if="hoelzchen.zeilen" class="hb__zeilen"><span v-for="(z, i) in hoelzchen.zeilen" :key="i" class="hb__zeile hb__ein" :class="{ 'hb__zeile--erg': z.startsWith('=') }" :style="{ '--d': zeilenStart(i) }">{{ z }}</span></div>
  </div>
</template>

<style scoped>
.hb { width: 440px; max-width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
.hb__bild { display: flex; justify-content: center; align-items: center; }
.hb__bild--gross { justify-content: flex-start; }
.hb__unter { display: flex; align-items: center; justify-content: center; gap: 14px; height: 40px; }
.hb__name { color: var(--aufg-gold-text); font-weight: 800; font-size: 24px; }
.hb__chip, .hb__plus { color: var(--hoelzchen-hell); font-weight: 800; border: 2px solid var(--hoelzchen-hell); border-radius: 999px; padding: 2px 12px; font-size: 22px; line-height: 1.3; }
.hb__ein { animation: hb-ein 0.35s ease-out var(--d, 0s) both; }
.hb--reihe { width: 520px; flex-direction: row; align-items: center; gap: 12px; }
.hb__figur { flex: none; display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; }
.hb__figur .hb__name { font-size: 20px; }
.hb__zahl { color: var(--aufg-frage-text); font-weight: 700; font-size: 17px; }
.hb__plus { flex: none; margin-top: -42px; }
.hb__gruppen { display: flex; align-items: center; justify-content: center; gap: 10px; height: 44px; }
.hb__gruppe { min-width: 40px; height: 40px; padding: 0 10px; display: inline-flex; align-items: center; justify-content: center; border-radius: 999px; border: 3px solid var(--farbe); color: var(--aufg-frage-text); font-weight: 800; font-size: 20px; }
.hb__gruppe--grau { font-size: 16px; }
.hb__zeilen { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; min-height: 48px; }
.hb__zeile { padding: 4px 16px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font-weight: 800; font-size: 24px; }
.hb__zeile--erg { border-color: var(--hoelzchen-hell); color: var(--hoelzchen-hell); }
.hb--zeilen { min-height: 220px; }
.hb--reihe { flex-wrap: wrap; row-gap: 22px; }
.hb--reihe .hb__zeilen { flex-basis: 100%; }
.hb--reihe .hb__zahl { font-size: 15px; text-align: center; }
@keyframes hb-ein { from { opacity: 0; transform: scale(0.8); } }
@media (prefers-reduced-motion: reduce) { .hb__ein { animation: none; } }
</style>
