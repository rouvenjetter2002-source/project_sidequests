<script setup lang="ts">
/* Die Bilder der Erklärungen zum Kopfrechnen: Punktefeld (Mal) und Schachteln (Teilen), darunter die Rechnung.
   «fertig»: Die Karte ist gelöst, jetzt zeigt das Bild die Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed } from 'vue'
import type { KopfBild } from '../../api/erklaerungKopf'

const props = defineProps<{ bild: KopfBild; fertig: boolean }>()

/* Nach 5 Punkten kommt ein kleiner Abstand, damit man «5 und 2» sieht */
const ABSTAND = 20, LUECKE = 8
const ort = (i: number) => 10 + i * ABSTAND + (i > 4 ? LUECKE : 0)
const feld = computed(() => {
  const b = props.bild
  if (b.art !== 'feld') return null
  /* Wo noch keine Reihe liegt, sieht man die leeren Plätze */
  const farben = props.fertig ? b.nach : b.vor
  const punkte = Array.from({ length: b.platz }, (_, y) => farben[y] ?? 'leer').flatMap((farbe, y) => Array.from({ length: b.spalten }, (_, x) => ({ x: ort(x), y: ort(y), farbe })))
  return { b: ort(b.spalten - 1) + 10, h: ort(b.platz - 1) + 10, punkte }
})

const BREIT = 68, HOCH = 42
const schachteln = computed(() => {
  const b = props.bild
  if (b.art !== 'schachteln') return null
  const inhalt = props.fertig ? b.nach : b.vor
  const spalten = Math.min(5, b.platz)
  return {
    b: spalten * (BREIT + 6) - 2, h: Math.ceil(b.platz / 5) * (HOCH + 6) - 2,
    kisten: Array.from({ length: b.platz }, (_, i) => {
      const [blau, orange] = inhalt[i] ?? [0, 0]
      return { x: 2 + (i % 5) * (BREIT + 6), y: 2 + Math.floor(i / 5) * (HOCH + 6), voll: blau + orange > 0,
        stifte: Array.from({ length: blau + orange }, (_, s) => ({ x: 32 + ((s % 5) - (Math.min(5, blau + orange) - 1) / 2) * 12, y: blau + orange > 5 ? 13 + Math.floor(s / 5) * 14 : 20, farbe: s < blau ? 'a' : 'b' })) }
    }),
  }
})
</script>

<template>
  <div class="ke">
    <svg v-if="feld" class="ke-svg" :viewBox="`0 0 ${feld.b} ${feld.h}`" :style="{ maxWidth: `${feld.b * 1.1}px` }" role="img" :aria-label="`Punktefeld, in jeder Reihe ${bild.art === 'feld' ? bild.spalten : 0} Punkte`">
      <circle v-for="(p, i) in feld.punkte" :key="i" :cx="p.x" :cy="p.y" r="7.5" :class="`ke-${p.farbe}`" />
    </svg>
    <svg v-else-if="schachteln" class="ke-svg" :viewBox="`0 0 ${schachteln.b} ${schachteln.h}`" :style="{ maxWidth: `${schachteln.b * 1.15}px` }" role="img" aria-label="Schachteln mit Stiften">
      <g v-for="(k, i) in schachteln.kisten" :key="i" :transform="`translate(${k.x} ${k.y})`">
        <rect class="ke-kiste" :class="{ 'ke-kiste--voll': k.voll }" :width="BREIT - 4" :height="HOCH - 2" rx="7" />
        <circle v-for="(s, j) in k.stifte" :key="j" :cx="s.x" :cy="s.y" r="4.6" :class="`ke-${s.farbe}`" />
      </g>
    </svg>
    <p class="ke-zeile">{{ fertig ? bild.zeile.d : bild.zeile.t }}</p>
  </div>
</template>

<style scoped>
.ke { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-weight: var(--gewicht-fett); }
.ke-svg { width: 100%; }
.ke-a { fill: var(--aufg-antwort-a-1); }
.ke-b { fill: var(--aufg-antwort-b-1); }
.ke-matt { fill: var(--aufg-knoten-leer-rand); opacity: 0.45; }
.ke-leer { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 1.5; stroke-dasharray: 3 3; opacity: 0.6; }
.ke-kiste { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; stroke-dasharray: 5 5; }
.ke-kiste--voll { stroke: var(--aufg-gold-rand); stroke-dasharray: none; }
.ke-zeile { margin: 0; min-height: 1.4em; font-size: var(--spiel-schrift); text-align: center; }
</style>
