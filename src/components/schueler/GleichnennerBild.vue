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
const faktorA = computed(() => g.value.kgv / g.value.a.n)
const faktorB = computed(() => g.value.kgv / g.value.b.n)
const neuA = computed(() => g.value.a.z * faktorA.value)
const neuB = computed(() => g.value.b.z * faktorB.value)

/* Zahlenreihen: Zahl v steht bei x = v / kgv, also stehen gleiche Zahlen genau untereinander */
const BREITE = 460
const LINKS = 26
const LAENGE = BREITE - 2 * LINKS
const x = (v: number) => LINKS + (v / g.value.kgv) * LAENGE
const abstand = computed(() => (Math.min(g.value.a.n, g.value.b.n) / g.value.kgv) * LAENGE)
const r = computed(() => Math.min(19, abstand.value * 0.47))
const zeigeB = computed(() => phase.value !== 'reihe-a')
const hoehe = computed(() => (zeigeB.value ? 176 : 92))
const yA = 58
const yB = 144

interface Chip { v: number; d: number; still: boolean; treffer: boolean }
const reihe = (n: number, animiert: boolean): Chip[] =>
  Array.from({ length: g.value.kgv / n }, (_, i) => ({
    v: n * (i + 1),
    d: START + i * GN_CHIP,
    still: !animiert,
    treffer: n * (i + 1) === g.value.kgv && ['gemeinsam', 'reihen'].includes(phase.value),
  }))
const chipsA = computed(() => reihe(g.value.a.n, phase.value !== 'reihe-b' && phase.value !== 'gemeinsam'))
const chipsB = computed(() => reihe(g.value.b.n, phase.value !== 'gemeinsam'))
const beschreibung = computed(() => {
  const { a, b, kgv } = g.value
  if (istReihe.value) return `Die ${a.n}er-Reihe und die ${b.n}er-Reihe. Die erste gleiche Zahl ist ${kgv}.`
  if (istErweitern.value) return `${a.z} von ${a.n} wird zu ${neuA.value} von ${kgv}, ${b.z} von ${b.n} wird zu ${neuB.value} von ${kgv}.`
  return `${neuA.value} von ${kgv} und ${neuB.value} von ${kgv}.`
})
const ruhig = computed(() => !!g.value.ruhig)
</script>

<template>
  <div class="gn" :class="[`gn--${phase}`, { 'gn--ruhig': ruhig }]" role="img" :aria-label="beschreibung">
    <svg v-if="istReihe" class="reihen" :viewBox="`0 0 ${BREITE} ${hoehe}`" aria-hidden="true">
      <text :x="LINKS - r" y="22" class="reihen__name">{{ g.a.n }}er-Reihe</text>
      <line :x1="x(0)" :x2="x(g.kgv)" :y1="yA" :y2="yA" class="reihen__linie" />
      <g v-for="c in chipsA" :key="`a${c.v}`" class="chip" :class="{ 'chip--still': c.still, 'chip--treffer': c.treffer }" :style="{ '--d': `${c.d}s`, '--t': `${takt.treffer}s` }">
        <circle :cx="x(c.v)" :cy="yA" :r="r" />
        <text :x="x(c.v)" :y="yA + r * 0.36" text-anchor="middle" :style="{ fontSize: `${r * 1.05}px` }">{{ c.v }}</text>
      </g>
      <template v-if="zeigeB">
        <text :x="LINKS - r" y="108" class="reihen__name">{{ g.b.n }}er-Reihe</text>
        <line :x1="x(0)" :x2="x(g.kgv)" :y1="yB" :y2="yB" class="reihen__linie" />
        <g v-for="c in chipsB" :key="`b${c.v}`" class="chip" :class="{ 'chip--still': c.still, 'chip--treffer': c.treffer }" :style="{ '--d': `${c.d}s`, '--t': `${takt.treffer}s` }">
          <circle :cx="x(c.v)" :cy="yB" :r="r" />
          <text :x="x(c.v)" :y="yB + r * 0.36" text-anchor="middle" :style="{ fontSize: `${r * 1.05}px` }">{{ c.v }}</text>
        </g>
        <line v-if="phase === 'gemeinsam' || phase === 'reihen'" :x1="x(g.kgv)" :x2="x(g.kgv)" :y1="yA + r + 4" :y2="yB - r - 4" class="reihen__treffer" :style="{ '--t': `${takt.treffer}s` }" />
      </template>
    </svg>

    <div v-else-if="istErweitern" class="umschreiben">
      <div v-for="(z, i) in [{ b: g.a, neu: neuA, f: faktorA }, { b: g.b, neu: neuB, f: faktorB }]" :key="i" class="zeile" :style="{ '--s': `${i * 1.0}s` }">
        <span class="bruch"><b>{{ z.b.z }}</b><i /><b>{{ z.b.n }}</b></span>
        <svg class="pfeil" viewBox="0 0 150 56" aria-hidden="true">
          <path d="M8 38 H128" class="pfeil__linie" pathLength="1" />
          <path d="M116 28 L130 38 L116 48" class="pfeil__spitze" />
          <text x="68" y="24" text-anchor="middle" class="pfeil__mal">{{ z.f === 1 ? 'bleibt' : `· ${z.f}` }}</text>
        </svg>
        <span class="bruch bruch--neu"><b class="neu">{{ z.neu }}</b><i /><b class="neu neu--nenner">{{ g.kgv }}</b></span>
      </div>
    </div>

    <div v-else class="paar" :class="{ 'paar--vergleich': phase === 'vergleich' }">
      <span class="bruch"><b :class="{ hell: phase === 'vergleich' }">{{ neuA }}</b><i /><b class="nenner-gold">{{ g.kgv }}</b></span>
      <span v-if="phase === 'vergleich'" class="zeichen" :class="{ 'zeichen--gleich': g.zeichen === '=' }">{{ g.zeichen ?? '=' }}</span>
      <span v-else class="und">und</span>
      <span class="bruch"><b :class="{ hell: phase === 'vergleich' }">{{ neuB }}</b><i /><b class="nenner-gold">{{ g.kgv }}</b></span>
    </div>
  </div>
</template>

<style scoped>
.gn { display: flex; align-items: center; justify-content: center; width: 400px; max-width: 100%; min-height: 150px; }
.reihen { width: 100%; height: auto; overflow: visible; }
.reihen__name { fill: var(--aufg-gold-text); font-size: 19px; font-weight: 800; font-family: inherit; animation: einblenden 0.3s ease-out both; }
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
.und { font-size: 28px; font-weight: 700; color: var(--aufg-frage-text); }
.nenner-gold { color: var(--aufg-gold-text); }
.hell { color: var(--aufg-gold-text); animation: gross 0.5s ease-out 0.2s both; display: inline-block; }
.zeichen { font-size: 64px; font-weight: 800; line-height: 1; color: var(--aufg-gold-text); animation: einploppen 0.4s ease-out 0.9s both; }
.paar--vergleich .bruch:last-child b.hell { animation-delay: 0.45s; }
.paar:not(.paar--vergleich) .bruch { animation: einblenden 0.4s ease-out both; }
.paar:not(.paar--vergleich) .bruch:last-child { animation-delay: 0.35s; }

.gn--ruhig *, .gn--ruhig { animation: none !important; }
@keyframes einblenden { from { opacity: 0; } }
@keyframes einploppen { from { opacity: 0; transform: scale(0.4); } }
@keyframes zeichnen { from { stroke-dashoffset: 1; } }
@keyframes leuchten { to { fill: var(--aufg-gold-1); stroke: var(--aufg-gold-2); } }
@keyframes dunkel { to { fill: var(--aufg-knopf-text); } }
@keyframes gross { 50% { transform: scale(1.35); } }
@media (prefers-reduced-motion: reduce) { .gn *, .gn { animation: none !important; } .chip--treffer circle { fill: var(--aufg-gold-1); } }
@media (max-width: 760px) {
  .bruch { font-size: 34px; min-width: 50px; }
  .pfeil { width: 110px; }
  .zeichen { font-size: 50px; }
}
</style>
