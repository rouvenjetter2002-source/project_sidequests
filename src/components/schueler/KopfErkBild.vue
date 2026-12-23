<script setup lang="ts">
/* Die Bilder der Erklärungen zum Kopfrechnen: Punktefeld (Mal) und Schachteln (Teilen), darunter die Rechnung.
   «fertig»: Die Karte ist gelöst, jetzt zeigt das Bild die Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed } from 'vue'
import type { KopfBild } from '../../api/erklaerungKopf'

const props = defineProps<{ bild: KopfBild; fertig: boolean }>()

/* Nach 5 Punkten kommt ein kleiner Abstand, damit man «5 und 2» sieht */
const ABSTAND = 20, LUECKE = 8
const ort = (i: number) => 10 + i * ABSTAND + (i > 4 ? LUECKE : 0)
/** Alle Bewegungen zusammen dauern höchstens etwa 1.5 Sekunden */
const verzug = (i: number, von: number) => `${((i / Math.max(von, 8)) * 1).toFixed(2)}s`
const feld = computed(() => {
  const b = props.bild
  if (b.art !== 'feld') return null
  const farbig = (f?: string) => f === 'a' || f === 'b'
  const jetzt = props.fertig ? b.nach : b.vor
  const plaetze = Array.from({ length: b.platz }, (_, y) => ({ y: ort(y), art: jetzt[y] === 'matt' ? 'matt' : farbig(b.vor[y]) ? 'weg' : 'leer' })).filter((p) => p.art !== 'weg')
  /* Neue Reihen rutschen aus der letzten Reihe heraus an ihren Platz */
  const letzte = b.vor.length - 1
  const reihen = Array.from({ length: b.platz }, (_, y) => y).filter((y) => farbig(jetzt[y]) || farbig(b.vor[y])).map((y) => {
    const neu = !farbig(b.vor[y])
    const weg = props.fertig && !farbig(b.nach[y])
    return {
      nr: y, y: ort(y), farbe: weg ? b.vor[y] : jetzt[y],
      bewegung: !props.fertig ? 'auf' : weg ? 'weg' : neu ? 'rutscht' : b.vor.length === b.nach.length && b.nach.every((f, k) => f === b.vor[k]) ? 'huepft' : '',
      stil: { '--dy': `${(letzte < 0 ? -ABSTAND : ort(letzte) - ort(y))}px`, animationDelay: weg ? '0s' : props.fertig ? verzug(neu ? y - letzte - 1 : y, b.platz) : `${y * 0.05}s` },
    }
  })
  return { b: ort(b.spalten - 1) + 10, h: ort(b.platz - 1) + 10, spalten: Array.from({ length: b.spalten }, (_, x) => ort(x)), plaetze, reihen, wert: b.wert?.[props.fertig ? 1 : 0] ?? '' }
})

const BREIT = 68, HOCH = 42
const schachteln = computed(() => {
  const b = props.bild
  if (b.art !== 'schachteln') return null
  const inhalt = props.fertig ? b.nach : b.vor
  const spalten = Math.min(5, b.platz)
  const zahl = ([x, y]: [number, number] = [0, 0]) => x + y
  const bewegt = b.nach.reduce((s, k) => s + zahl(k), 0) - b.vor.reduce((s, k) => s + zahl(k), 0)
  /* Sind schon Stifte in allen Schachteln, kommt der Rest reihum dazu, sonst wird eine Schachtel nach der anderen voll */
  const reihum = b.vor.length === b.nach.length
  return {
    b: spalten * (BREIT + 6) - 2, h: Math.ceil(b.platz / 5) * (HOCH + 6) - 2,
    kisten: Array.from({ length: b.platz }, (_, i) => {
      const n = zahl(inhalt[i]), alt = zahl(b.vor[i]), blau = inhalt[i]?.[0] ?? 0
      const wann = (s: number) => (reihum ? (s - alt) * b.nach.length + i : (i - b.vor.length) * n + s)
      return {
        x: 2 + (i % 5) * (BREIT + 6), y: 2 + Math.floor(i / 5) * (HOCH + 6), voll: n > 0,
        huepft: props.fertig && !bewegt && n > 0, verzug: verzug(i, b.platz), rand: props.fertig && !alt && n ? verzug(wann(0), bewegt) : '0s',
        stifte: Array.from({ length: n }, (_, s) => ({
          x: 32 + ((s % 5) - (Math.min(5, n) - 1) / 2) * 12, y: n > 5 ? 13 + Math.floor(s / 5) * 14 : 20, farbe: s < blau ? 'a' : 'b',
          neu: props.fertig && s >= alt, verzug: s >= alt ? verzug(wann(s), bewegt) : '0s',
        })),
      }
    }),
  }
})
</script>

<template>
  <div class="ke">
    <svg v-if="feld" class="ke-svg" :viewBox="`0 0 ${feld.b} ${feld.h}`" :style="{ maxWidth: `${feld.b * 1.1}px` }" role="img" :aria-label="`Punktefeld, in jeder Reihe ${bild.art === 'feld' ? bild.spalten : 0} Punkte`">
      <g v-for="p in feld.plaetze" :key="p.y"><circle v-for="x in feld.spalten" :key="x" :cx="x" :cy="p.y" r="7.5" :class="`ke-${p.art}`" /></g>
      <g v-for="r in feld.reihen" :key="`${bild.zeile.t}${r.nr}`" :class="r.bewegung && `ke-reihe--${r.bewegung}`" :style="r.stil"><circle v-for="x in feld.spalten" :key="x" :cx="x" :cy="r.y" r="7.5" :class="`ke-${r.farbe}`" /><template v-if="feld.wert"><text v-for="x in feld.spalten" :key="`t${x}`" class="ke-wert" :class="{ 'ke-wert--klein': feld.wert.length > 2 }" :x="x" :y="r.y">{{ feld.wert }}</text></template></g>
    </svg>
    <svg v-else-if="schachteln" class="ke-svg" :viewBox="`0 0 ${schachteln.b} ${schachteln.h}`" :style="{ maxWidth: `${schachteln.b * 1.15}px` }" role="img" aria-label="Schachteln mit Stiften">
      <g v-for="(k, i) in schachteln.kisten" :key="i" :transform="`translate(${k.x} ${k.y})`">
        <g :class="{ 'ke-reihe--huepft': k.huepft }" :style="{ animationDelay: k.verzug }">
          <rect class="ke-kiste" :class="{ 'ke-kiste--leer': k.voll }" :width="BREIT - 4" :height="HOCH - 2" rx="7" />
          <rect class="ke-kiste ke-kiste--voll" :class="{ 'ke-kiste--leer': !k.voll }" :width="BREIT - 4" :height="HOCH - 2" rx="7" :style="{ transitionDelay: k.rand }" />
          <circle v-for="(s, j) in k.stifte" :key="j" :cx="s.x" :cy="s.y" r="4.6" :class="[`ke-${s.farbe}`, { 'ke-stift--neu': s.neu }]" :style="{ animationDelay: s.verzug }" />
        </g>
      </g>
    </svg>
    <p class="ke-zeile">{{ fertig ? bild.zeile.d : bild.zeile.t }}</p>
  </div>
</template>

<style scoped>
.ke { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-weight: var(--gewicht-fett); }
.ke-svg { width: 100%; overflow: visible; }
.ke-a { fill: var(--aufg-antwort-a-1); }
.ke-b { fill: var(--aufg-antwort-b-1); }
.ke-matt { fill: var(--aufg-knoten-leer-rand); opacity: 0.45; }
.ke-leer { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 1.5; stroke-dasharray: 3 3; opacity: 0.6; }
.ke-kiste { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; stroke-dasharray: 5 5; }
.ke-kiste--voll { stroke: var(--aufg-gold-rand); stroke-dasharray: none; transition: opacity 0.3s; }
.ke-kiste--leer { opacity: 0; }
.ke-wert { font-size: 9px; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-knopf-text); }
.ke-wert--klein { font-size: 7px; }
.ke-zeile { margin: 0; min-height: 1.4em; font-size: var(--spiel-schrift); text-align: center; }

.ke-reihe--auf { animation: ke-auf 0.3s ease-out both; }
.ke-reihe--huepft { animation: ke-huepfen 0.4s ease-in-out both; }
.ke-reihe--rutscht { animation: ke-rutschen 0.5s ease-in-out both; }
.ke-reihe--weg { animation: ke-weg 0.9s ease-in both; }
.ke-stift--neu { animation: ke-fallen 0.4s ease-in both; }
@keyframes ke-auf { from { opacity: 0; } }
@keyframes ke-huepfen { 50% { transform: translateY(-5px); } }
@keyframes ke-rutschen { from { opacity: 0; transform: translateY(var(--dy)); } 20% { opacity: 1; } }
@keyframes ke-weg { 70% { opacity: 1; } to { opacity: 0; transform: translateX(60px); } }
@keyframes ke-fallen { from { opacity: 0; transform: translateY(-13px); } 30% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .ke-svg g, .ke-svg circle { animation-duration: 0.01s; animation-delay: 0s !important; } .ke-kiste--voll { transition: none; } }
</style>
