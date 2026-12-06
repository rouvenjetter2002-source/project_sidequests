<script setup lang="ts">
/* Das animierte Bild einer Erklärungs-Karte: Kreis mit Teilen und der Bruch daneben.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import { zelle } from '../../api'
import type { ErklaerungsBild } from '../../api'
import { endeAlle as endeAlleZeit, endeGefaerbt as endeGefaerbtZeit, SCHRITT, START } from './erklaerungsZeit'

const props = defineProps<{ bild: ErklaerungsBild }>()

const R = 86
const punkt = (w: number) => `${(100 + R * Math.sin(w)).toFixed(2)} ${(100 - R * Math.cos(w)).toFixed(2)}`

const stuecke = computed(() =>
  Array.from({ length: props.bild.n }, (_, i) => {
    const a0 = (2 * Math.PI * i) / props.bild.n
    const a1 = (2 * Math.PI * (i + 1)) / props.bild.n
    const mitte = (a0 + a1) / 2
    const art = props.bild.art
    const z = art === 'kreis' ? null : zelle(art, props.bild.n, i)
    const gefaerbt = i < props.bild.k
    const phase = props.bild.phase
    return {
      d: z
        ? `M${z.x} ${z.y} h${z.breite} v${z.hoehe} h${-z.breite} Z`
        : `M100 100 L${punkt(a0)} A${R} ${R} 0 0 1 ${punkt(a1)} Z`,
      x: z ? z.x + z.breite / 2 : 100 + 56 * Math.sin(mitte),
      y: z ? z.y + z.hoehe / 2 + 7 : 100 - 56 * Math.cos(mitte) + 7,
      gefaerbt,
      /* Welche Zahl im Teil steht und wann sie erscheint */
      zahl: phase === 'alle' ? i + 1 : phase === 'gefaerbt' && gefaerbt ? i + 1 : null,
      verzoegerung: phase === 'alle' ? START + i * SCHRITT : phase === 'gefaerbt' ? START + i * (SCHRITT + 0.05) : 0,
    }
  }),
)

const phase = computed(() => props.bild.phase)
const formName = computed(() => ({ kreis: 'Kreis', streifen: 'Streifen', rechteck: 'Rechteck' })[props.bild.art])
/* Schriftgrösse der Zahlen: in schmalen Teilen kleiner */
const zahlGroesse = computed(() => (props.bild.art === 'kreis' ? 22 : Math.min(22, zelle(props.bild.art, props.bild.n, 0).breite * 0.6)))
/** Wann die Zähl-Animation fertig ist, damit der Bruch danach erscheint */
const endeAlle = computed(() => endeAlleZeit(props.bild.n))
const endeGefaerbt = computed(() => endeGefaerbtZeit(props.bild.k))
const obenVerzoegerung = computed(() => (phase.value === 'gefaerbt' ? endeGefaerbt.value : phase.value === 'bruch' ? 0.15 : 0))
const untenVerzoegerung = computed(() => (phase.value === 'alle' ? endeAlle.value : phase.value === 'bruch' ? 0.5 : 0))
</script>

<template>
  <div class="bild" :class="`bild--${phase}`">
    <svg class="kreis" viewBox="0 0 200 200" role="img" :aria-label="`${formName} mit ${bild.n} gleich grossen Teilen, ${bild.k} davon gefärbt`">
      <g class="kreis__gruppe">
        <path
          v-for="(s, i) in stuecke"
          :key="i"
          :d="s.d"
          class="stueck"
          :class="{ 'stueck--gefaerbt': phase !== 'alle' && s.gefaerbt, 'stueck--gezaehlt': phase === 'alle', 'stueck--animiert': phase === 'alle' || (phase === 'gefaerbt' && s.gefaerbt) }"
          :style="{ '--d': `${s.verzoegerung}s` }"
        />
        <text v-for="(s, i) in stuecke" v-show="s.zahl !== null" :key="`z${i}`" class="zahl" :x="s.x" :y="s.y" text-anchor="middle" :style="{ fontSize: `${zahlGroesse}px`, '--d': `${s.verzoegerung}s` }">{{ s.zahl }}</text>
      </g>
    </svg>

    <div class="bruch" aria-hidden="true">
      <span class="feld feld--oben" :class="{ 'feld--leer': phase === 'alle' }" :style="{ '--d': `${obenVerzoegerung}s` }">{{ phase === 'alle' ? '?' : bild.k }}</span>
      <span class="strich" :style="{ '--d': phase === 'bruch' ? '0.3s' : '0s' }" />
      <span class="feld feld--unten" :style="{ '--d': `${untenVerzoegerung}s` }">{{ bild.n }}</span>
      <span v-if="phase === 'merke'" class="etikett etikett--oben">Zähler</span>
      <span v-if="phase === 'merke'" class="etikett etikett--unten">Nenner</span>
    </div>
  </div>
</template>

<style scoped>
.bild { display: flex; align-items: center; justify-content: center; gap: 28px; min-width: 0; }
.kreis { flex: none; width: 210px; height: 210px; }
.bild--merke { gap: 16px; }
.bild--merke .kreis { width: 120px; height: 120px; }
.bild--merke .feld { font-size: 44px; min-width: 56px; }
.bild--merke .etikett { font-size: 20px; }
.kreis__gruppe { animation: kreis-rein 0.15s ease-out both; }
.stueck { fill: rgba(255, 255, 255, 0.92); stroke: var(--aufg-knopf-text); stroke-width: 4.5; stroke-linejoin: round; }
.stueck--gefaerbt { fill: var(--aufg-gold-2); }
.stueck--gezaehlt { fill: var(--aufg-antwort-a-1); }
.stueck--animiert { animation: faerben 0.18s ease-out var(--d) both; }
.zahl { font-size: 22px; font-weight: 800; fill: var(--aufg-knopf-text); animation: zahl-rein 0.2s ease-out var(--d) both; pointer-events: none; }

.bruch { display: grid; grid-template-columns: auto auto; grid-template-rows: auto auto auto; align-items: center; justify-items: center; column-gap: 18px; }
.feld { grid-column: 1; min-width: 70px; text-align: center; font-size: 60px; font-weight: 800; line-height: 1.05; color: var(--aufg-frage-text); animation: feld-rein 0.25s ease-out var(--d) both; }
.feld--leer { color: var(--aufg-gold-text); opacity: 0.55; }
.strich { grid-column: 1; width: 100%; height: 6px; border-radius: 4px; background: var(--aufg-frage-text); transform-origin: left; animation: zeichnen 0.2s ease-out var(--d) both; }
.etikett { grid-column: 2; display: flex; flex-direction: column; justify-self: start; font-size: 24px; font-weight: 700; color: var(--aufg-gold-text); animation: einblenden 0.3s ease-out 0.25s both; }
.feld--oben, .etikett--oben { grid-row: 1; }
.strich { grid-row: 2; }
.feld--unten, .etikett--unten { grid-row: 3; }

@keyframes kreis-rein { from { opacity: 0; } }
/* Nur die Farbe wechselt (kein Skalieren: auf SVG-Teilen würde es um die Ecke oben links drehen) */
@keyframes faerben { from { fill: rgba(255, 255, 255, 0.92); } }
/* Zahlen blenden nur weich ein (kein Aufploppen) */
@keyframes zahl-rein { from { opacity: 0; } }
@keyframes feld-rein { from { opacity: 0; transform: translateY(8px); } }
@keyframes zeichnen { from { transform: scaleX(0); } }
@keyframes einblenden { from { opacity: 0; transform: translateY(6px); } }

@media (prefers-reduced-motion: reduce) {
  .kreis__gruppe, .stueck--animiert, .zahl, .feld, .strich, .etikett { animation: none; }
}

@media (max-width: 760px) {
  .bild { gap: 18px; }
  .kreis, .bild--merke .kreis { width: 140px; height: 140px; }
  .zahl { font-size: 24px; }
  .feld { font-size: 44px; min-width: 52px; }
  .strich { height: 5px; }
  .etikett { font-size: 18px; }
}
@media (max-width: 420px) {
  .bild { gap: 12px; }
  .kreis, .bild--merke .kreis { width: 112px; height: 112px; }
  .feld, .bild--merke .feld { font-size: 38px; min-width: 44px; }
  .etikett, .bild--merke .etikett { font-size: 16px; }
}
</style>
