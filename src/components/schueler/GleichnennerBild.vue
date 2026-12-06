<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zum gleichen Nenner (Level 4).
   Reihen: Zwei Zahlenreihen auf derselben Linie. Gleiche Zahlen stehen genau untereinander, die erste gleiche Zahl leuchtet.
   Erweitern: Beide Brüche werden mit einem Pfeil auf den gemeinsamen Nenner umgeschrieben.
   Vergleich: Die Zähler leuchten, dazwischen erscheint > < oder =.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsGleichnenner } from '../../api'
import { GN_CHIP, START, gleichnennerTakt } from './erklaerungsZeit'

const props = defineProps<{ gleichnenner: ErklaerungsGleichnenner }>()

const g = computed(() => props.gleichnenner)
const phase = computed(() => g.value.phase)
const takt = computed(() => gleichnennerTakt(g.value))
const istReihe = computed(() => ['reihe-a', 'reihe-b', 'gemeinsam', 'reihen'].includes(phase.value))
const istErweitern = computed(() => phase.value === 'erweitern')
/* Zwei Brüche (a, b) oder eine längere Liste */
const brueche = computed(() => g.value.liste ?? [g.value.a, g.value.b])
const viele = computed(() => brueche.value.length > 2)
const zeilen = computed(() => brueche.value.map((b) => ({ b, f: g.value.kgv / b.n, neu: b.z * (g.value.kgv / b.n) })))

/* Zahlenreihen: Zahl v steht bei x = v / kgv, also stehen gleiche Zahlen genau untereinander */
const BREITE = 460
const LINKS = 26
const LAENGE = BREITE - 2 * LINKS
const x = (v: number) => LINKS + (v / g.value.kgv) * LAENGE
const abstand = computed(() => (Math.min(...brueche.value.map((b) => b.n)) / g.value.kgv) * LAENGE)
const r = computed(() => Math.min(19, abstand.value * 0.47))
const ZEILE = computed(() => (viele.value ? 78 : 86))
const sichtbar = computed(() => (phase.value === 'reihe-a' ? 1 : phase.value === 'reihe-b' ? 2 : brueche.value.length))
const hoehe = computed(() => 30 + sichtbar.value * ZEILE.value)
const yReihe = (i: number) => 58 + i * ZEILE.value

interface Chip { v: number; d: number; still: boolean; treffer: boolean }
/** Welche Reihe entsteht gerade (animiert), welche steht schon da (still) */
const animiert = (i: number) => (phase.value === 'reihe-a' ? i === 0 : phase.value === 'reihe-b' ? i === 1 : phase.value === 'reihen')
const reihen = computed(() =>
  brueche.value.slice(0, sichtbar.value).map((b, i) => ({
    n: b.n,
    y: yReihe(i),
    chips: Array.from({ length: g.value.kgv / b.n }, (_, k): Chip => ({
      v: b.n * (k + 1),
      d: START + k * GN_CHIP,
      still: !animiert(i),
      treffer: b.n * (k + 1) === g.value.kgv && ['gemeinsam', 'reihen'].includes(phase.value),
    })),
  })),
)
const beschreibung = computed(() => {
  const { kgv } = g.value
  if (istReihe.value) return `${brueche.value.map((b) => `Die ${b.n}er-Reihe`).join(', ')}. Die erste gleiche Zahl ist ${kgv}.`
  if (istErweitern.value) return zeilen.value.map((z) => `${z.b.z} von ${z.b.n} wird zu ${z.neu} von ${kgv}`).join(', ') + '.'
  return zeilen.value.map((z) => `${z.neu} von ${kgv}`).join(' und ') + '.'

})
const ruhig = computed(() => !!g.value.ruhig)
</script>

<template>
  <div class="gn" :class="[`gn--${phase}`, { 'gn--ruhig': ruhig }]" role="img" :aria-label="beschreibung">
    <svg v-if="istReihe" class="reihen" :viewBox="`0 0 ${BREITE} ${hoehe}`" aria-hidden="true">
      <template v-for="(reihe, i) in reihen" :key="i">
        <text :x="LINKS - r" :y="reihe.y - (viele ? 31 : 36)" class="reihen__name">{{ reihe.n }}er-Reihe</text>
        <line :x1="x(0)" :x2="x(g.kgv)" :y1="reihe.y" :y2="reihe.y" class="reihen__linie" />
        <g v-for="c in reihe.chips" :key="c.v" class="chip" :class="{ 'chip--still': c.still, 'chip--treffer': c.treffer }" :style="{ '--d': `${c.d}s`, '--t': `${takt.treffer}s` }">
          <circle :cx="x(c.v)" :cy="reihe.y" :r="r" />
          <text :x="x(c.v)" :y="reihe.y + r * 0.36" text-anchor="middle" :style="{ fontSize: `${r * 1.05}px` }">{{ c.v }}</text>
        </g>
      </template>
      <line v-if="(phase === 'gemeinsam' || phase === 'reihen') && reihen.length > 1" :x1="x(g.kgv)" :x2="x(g.kgv)" :y1="yReihe(0) + r + 4" :y2="yReihe(reihen.length - 1) - r - 4" class="reihen__treffer" :style="{ '--t': `${takt.treffer}s` }" />
    </svg>

    <div v-else-if="istErweitern" class="umschreiben" :class="{ 'umschreiben--viele': viele }">
      <div v-for="(z, i) in zeilen" :key="i" class="zeile" :style="{ '--s': `${i * 0.8}s` }">
        <span class="bruch"><b>{{ z.b.z }}</b><i /><b>{{ z.b.n }}</b></span>
        <svg class="pfeil" viewBox="0 0 150 56" aria-hidden="true">
          <path d="M8 38 H128" class="pfeil__linie" pathLength="1" />
          <path d="M116 28 L130 38 L116 48" class="pfeil__spitze" />
          <text x="68" y="24" text-anchor="middle" class="pfeil__mal">{{ z.f === 1 ? 'bleibt' : `· ${z.f}` }}</text>
        </svg>
        <span class="bruch bruch--neu"><b class="neu">{{ z.neu }}</b><i /><b class="neu neu--nenner">{{ g.kgv }}</b></span>
      </div>
    </div>

    <div v-else class="paar" :class="{ 'paar--vergleich': phase === 'vergleich', 'paar--viele': viele }">
      <template v-for="(z, i) in zeilen" :key="i">
        <span v-if="i > 0" class="zeichen-klein" :class="{ 'zeichen': phase === 'vergleich' && !viele }">
          <template v-if="phase === 'vergleich'">{{ viele ? '<' : (g.zeichen ?? '=') }}</template>
          <template v-else>und</template>
        </span>
        <span class="bruch" :style="{ '--i': i }"><b :class="{ hell: phase === 'vergleich' }">{{ z.neu }}</b><i /><b class="nenner-gold">{{ g.kgv }}</b></span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.gn { display: flex; align-items: center; justify-content: center; width: 400px; max-width: 100%; min-height: 150px; }
.reihen { width: 100%; height: auto; overflow: visible; }
.reihen__name { fill: var(--aufg-gold-text); font-size: 17px; font-weight: 800; font-family: inherit; animation: einblenden 0.3s ease-out both; }
.reihen__linie { stroke: var(--aufg-gold-rand); stroke-width: 3; stroke-linecap: round; opacity: 0.55; }
.chip circle { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 2.5; }
.chip text { fill: var(--aufg-frage-text); font-weight: 800; font-family: inherit; }
.chip { transform-box: fill-box; transform-origin: center; animation: einploppen 0.25s ease-out var(--d) both; }
.chip--still { animation: none; }
.chip--treffer circle { animation: leuchten 0.4s ease-out var(--t) both; }
.chip--treffer text { animation: dunkel 0.4s ease-out var(--t) both; }
.chip--treffer { animation: einploppen 0.25s ease-out var(--d) both, gross 0.5s ease-out var(--t) both; }
.chip--still.chip--treffer { animation: gross 0.5s ease-out var(--t) both; }
.reihen__treffer { stroke: var(--aufg-gold-1); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 0.01 9; animation: einblenden 0.4s ease-out var(--t) both; }

.umschreiben { display: flex; flex-direction: column; gap: 14px; }
.zeile { display: flex; align-items: center; gap: 4px; }
.bruch { display: flex; flex-direction: column; align-items: center; min-width: 62px; font-size: 42px; font-weight: 800; line-height: 1.05; color: var(--aufg-frage-text); }
.bruch b { font-weight: 800; }
.bruch i { display: block; width: 100%; height: 5px; border-radius: 3px; background: var(--aufg-frage-text); }
.pfeil { width: 150px; height: 56px; flex: none; overflow: visible; }
.pfeil__linie, .pfeil__spitze { fill: none; stroke: var(--aufg-gold-text); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.pfeil__linie { stroke-dasharray: 1; animation: zeichnen 0.4s ease-out calc(var(--s) + 0.15s) both; }
.pfeil__spitze, .pfeil__mal { animation: einblenden 0.2s ease-out calc(var(--s) + 0.45s) both; }
.pfeil__mal { fill: var(--aufg-gold-text); font-size: 26px; font-weight: 800; font-family: inherit; }
.bruch--neu { animation: einblenden 0.3s ease-out calc(var(--s) + 0.6s) both; }
.neu--nenner { color: var(--aufg-gold-text); }

.paar { display: flex; align-items: center; justify-content: center; gap: 26px; }
.nenner-gold { color: var(--aufg-gold-text); }
.hell { color: var(--aufg-gold-text); animation: gross 0.5s ease-out 0.2s both; display: inline-block; }
.zeichen { font-size: 64px; font-weight: 800; line-height: 1; color: var(--aufg-gold-text); animation: einploppen 0.4s ease-out 0.9s both; }
.paar--vergleich .bruch b.hell { animation-delay: calc(0.2s + var(--i) * 0.25s); }
.paar:not(.paar--vergleich) .bruch { animation: einblenden 0.4s ease-out calc(var(--i) * 0.35s) both; }
.zeichen-klein { font-size: 28px; font-weight: 700; color: var(--aufg-frage-text); }
.zeichen-klein.zeichen { font-size: 64px; }
.paar--viele { gap: 16px; }
.paar--viele .bruch { font-size: 36px; min-width: 50px; }
.paar--viele .zeichen-klein { font-size: 40px; font-weight: 800; color: var(--aufg-gold-text); animation: einploppen 0.4s ease-out 1.0s both; }
.umschreiben--viele { gap: 6px; }
.umschreiben--viele .bruch { font-size: 34px; min-width: 50px; }

.gn--ruhig *, .gn--ruhig { animation: none !important; }
@keyframes einblenden { from { opacity: 0; } }
@keyframes einploppen { from { opacity: 0; transform: scale(0.9); } }
@keyframes zeichnen { from { stroke-dashoffset: 1; } }
@keyframes leuchten { to { fill: var(--aufg-gold-1); stroke: var(--aufg-gold-2); } }
@keyframes dunkel { to { fill: var(--aufg-knopf-text); } }
@keyframes gross { 50% { transform: scale(1.08); } }
@media (prefers-reduced-motion: reduce) { .gn *, .gn { animation: none !important; } .chip--treffer circle { fill: var(--aufg-gold-1); } }
@media (max-width: 760px) {
  .paar--viele { gap: 6px; }
  .paar--viele .bruch { font-size: 26px; min-width: 34px; }
  .paar--viele .zeichen-klein { font-size: 26px; }
  .umschreiben--viele .bruch { font-size: 26px; min-width: 34px; }
  .bruch { font-size: 34px; min-width: 50px; }
  .pfeil { width: 110px; }
  .zeichen { font-size: 50px; }
}
</style>
