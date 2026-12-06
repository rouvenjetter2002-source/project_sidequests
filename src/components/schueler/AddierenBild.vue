<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zum Addieren von Brüchen mit gleichem Nenner (Level 5).
   Zeigen: zwei Streifen, erster Bruch blau, zweiter Bruch rosa. Zusammen: Die Teile rutschen in einen dritten Streifen.
   Ergebnis: ein Streifen mit allen Teilen und die Rechnung, der Nenner leuchtet.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsAddieren } from '../../api'
import BruchText from './BruchText.vue'
import { AD_TEIL, BAU, START, addierenTakt } from './erklaerungsZeit'

const props = defineProps<{ addieren: ErklaerungsAddieren }>()
const d = computed(() => props.addieren)
const phase = computed(() => d.value.phase)
const summe = computed(() => d.value.a + d.value.b)

const BREITE = 300
const RAND = 10
const HOEHE = 46
const ZEILE = 62
const durch = computed(() => d.value.durch ?? 0)
/** Teilen: Schneiden (a nicht durch k teilbar) macht n·k kleine Teile, sonst bleiben es n Teile. */
const schnitt = computed(() => durch.value > 0 && d.value.a % durch.value !== 0)
const kleinGanz = computed(() => schnitt.value && phase.value !== 'zeigen')
const w = computed(() => (BREITE - 2 * RAND) / (kleinGanz.value ? d.value.n * durch.value : d.value.n))

interface Teil { x: number; y: number; farbe: 'a' | 'b' | 'leer'; delay: number; dx: number; dy: number; neu: boolean; weg?: boolean; aus?: boolean }
const zeile = (i: number) => RAND + i * ZEILE
/** Eine Reihe aus n Teilen. «fuell» sagt, welche Teile gefärbt sind (a = blau, b = rosa, sonst leer). */
function reihe(z: number, farbeVon: (i: number) => 'a' | 'b' | 'leer', delay: (i: number) => number, gleiten?: (i: number) => { dx: number; dy: number }): Teil[] {
  return Array.from({ length: d.value.n }, (_, i) => {
    const f = farbeVon(i)
    const g = gleiten?.(i) ?? { dx: 0, dy: 0 }
    return { x: RAND + i * w.value, y: zeile(z), farbe: f, delay: delay(i), dx: g.dx, dy: g.dy, neu: f !== 'leer' }
  })
}
const nurA = (i: number) => (i < d.value.a ? ('a' as const) : ('leer' as const))
const nurB = (i: number) => (i < d.value.b ? ('b' as const) : ('leer' as const))
const beide = (i: number) => (i < d.value.a ? ('a' as const) : i < summe.value ? ('b' as const) : ('leer' as const))
const minus = computed(() => d.value.op === 'minus')
const rest = computed(() => d.value.a - d.value.b)
/** Subtrahieren: a Teile blau. Beim Wegnehmen werden die letzten b Teile rosa, durchgestrichen und verschwinden. */
const teileMinus = computed<Teil[]>(() => {
  const { n, a } = d.value
  const r = rest.value
  return Array.from({ length: n }, (_, i): Teil => {
    const x = RAND + i * w.value
    if (phase.value === 'zeigen') return { x, y: zeile(0), farbe: i < a ? 'a' : 'leer', delay: START + i * AD_TEIL, dx: 0, dy: 0, neu: i < a }
    if (phase.value === 'zusammen') return { x, y: zeile(0), farbe: i < a ? 'a' : 'leer', delay: START + (i - r) * AD_TEIL * 1.5, dx: 0, dy: 0, neu: false, weg: i >= r && i < a }
    return { x, y: zeile(0), farbe: i < r ? 'a' : 'leer', delay: 0, dx: 0, dy: 0, neu: false }
  })
})
const mal = computed(() => d.value.mal ?? 0)
/** Teilen: Eine Reihe. Siehe ErklaerungsAddieren.durch. */
const teileDurch = computed<Teil[]>(() => {
  const k = durch.value
  const z = d.value.a
  const n = d.value.n
  const anzahl = kleinGanz.value ? n * k : n
  const gruppe = schnitt.value ? 0 : z / k
  const x = (i: number) => RAND + i * w.value
  return Array.from({ length: anzahl }, (_, i): Teil => {
    const t = { x: x(i), y: zeile(0), dx: 0, dy: 0 }
    if (phase.value === 'zeigen') return { ...t, farbe: i < z ? 'a' : 'leer', delay: START + i * AD_TEIL, neu: i < z }
    if (schnitt.value) {
      if (phase.value === 'zusammen') return { ...t, farbe: i < z * k ? 'a' : 'leer', delay: 0, neu: false }
      if (phase.value === 'bleibt') return { ...t, farbe: i < z * k ? 'a' : 'leer', delay: START + (i - z) * AD_TEIL * 3, neu: false, aus: i >= z && i < z * k }
      return { ...t, farbe: i < z ? 'a' : 'leer', delay: 0, neu: false }
    }
    const g = Math.floor(i / gruppe)
    if (phase.value === 'zusammen') return { ...t, farbe: i < z ? (g % 2 === 0 ? 'a' : 'b') : 'leer', delay: START + g * 0.35, neu: i < z }
    if (phase.value === 'bleibt') return { ...t, farbe: i < z ? (g % 2 === 0 ? 'a' : 'b') : 'leer', delay: START + (i - gruppe) * AD_TEIL * 3, neu: false, aus: i >= gruppe && i < z }
    return { ...t, farbe: i < gruppe ? 'a' : 'leer', delay: 0, neu: false }
  })
})
/** Malnehmen: k Reihen mit je a Teilen (abwechselnd blau und rosa), im Schritt «zusammen» rutschen alle Teile in eine letzte Reihe. */
const teileMal = computed<Teil[]>(() => {
  const k = mal.value
  const z = d.value.a
  const farbe = (g: number) => (g % 2 === 0 ? ('a' as const) : ('b' as const))
  const reihenTeile = (g: number, delay: (i: number) => number, neu: boolean): Teil[] =>
    Array.from({ length: d.value.n }, (_, i): Teil => ({ x: RAND + i * w.value, y: zeile(g), farbe: i < z ? farbe(g) : 'leer', delay: delay(i), dx: 0, dy: 0, neu: neu && i < z }))
  if (phase.value === 'zeigen') return Array.from({ length: k }, (_, g) => reihenTeile(g, (i) => START + (g * z + i) * AD_TEIL, true)).flat()
  if (phase.value === 'zusammen') {
    const oben = Array.from({ length: k }, (_, g) => reihenTeile(g, () => 0, false)).flat()
    const ergebnisReihe = Array.from({ length: d.value.n }, (_, p): Teil => {
      const g = Math.floor(p / z)
      const i = p % z
      const gefuellt = p < k * z
      return { x: RAND + p * w.value, y: zeile(k), farbe: gefuellt ? farbe(g) : 'leer', delay: START + p * AD_TEIL * 1.3, dx: -g * z * w.value, dy: (g - k) * ZEILE, neu: gefuellt && i >= 0 }
    })
    return [...oben, ...ergebnisReihe]
  }
  return Array.from({ length: d.value.n }, (_, p): Teil => ({ x: RAND + p * w.value, y: zeile(0), farbe: p < k * z ? (Math.floor(p / z) % 2 === 0 ? 'a' : 'b') : 'leer', delay: 0, dx: 0, dy: 0, neu: false }))
})
/** Erst bauen sich alle Teile (weiss) von links nach rechts auf, danach färben sie sich. */
const bau = (t: Teil) => ((t.x - RAND) / w.value) * 0.03 + Math.round((t.y - RAND) / ZEILE) * 0.12
const teile = computed<Teil[]>(() => {
  if (durch.value) return teileDurch.value
  if (mal.value) return teileMal.value
  if (minus.value) return teileMinus.value
  if (phase.value === 'zeigen') return [...reihe(0, nurA, (i) => START + i * AD_TEIL), ...reihe(1, nurB, (i) => START + (d.value.a + i) * AD_TEIL)]
  if (phase.value === 'zusammen') {
    return [
      ...reihe(0, nurA, () => 0).map((t) => ({ ...t, neu: false })),
      ...reihe(1, nurB, () => 0).map((t) => ({ ...t, neu: false })),
      ...reihe(2, beide, (i) => START + i * AD_TEIL * 1.3, (i) => (i < d.value.a ? { dx: 0, dy: -2 * ZEILE } : { dx: -d.value.a * w.value, dy: -ZEILE })),
    ]
  }
  return reihe(0, beide, () => 0).map((t) => ({ ...t, neu: false }))
})
const hoehe = computed(() => (durch.value ? HOEHE + 2 * RAND : mal.value ? (phase.value === 'zeigen' ? mal.value : phase.value === 'zusammen' ? mal.value + 1 : 1) * ZEILE + HOEHE - ZEILE + RAND : minus.value || phase.value === 'ergebnis' ? HOEHE + 2 * RAND : phase.value === 'zeigen' ? ZEILE + HOEHE + RAND : 2 * ZEILE + HOEHE + RAND))
const satz = computed(() => {
  const { n, a, b } = d.value
  if (durch.value) {
    const l = `{${a}|${n}} : ${durch.value}`
    const erg = schnitt.value ? `{${a}|${n * durch.value}}` : `{${a / durch.value}|${n}}`
    return phase.value === 'ergebnis' || (phase.value === 'bleibt' && !schnitt.value) ? `${l} = ${erg}` : phase.value === 'zeigen' ? l : `${l} = ?`
  }
  if (mal.value) {
    const l = `${mal.value} · {${a}|${n}}`
    return phase.value === 'zeigen' ? l : phase.value === 'zusammen' ? `${l} = ?` : `${l} = {${a * mal.value}|${n}}`
  }
  if (minus.value) {
    const l = `{${a}|${n}} − {${b}|${n}}`
    return phase.value === 'zeigen' ? `{${a}|${n}}` : phase.value === 'zusammen' ? `${l} = ?` : `${l} = {${rest.value}|${n}}`
  }
  const links = `{${a}|${n}} + {${b}|${n}}`
  if (phase.value === 'zeigen') return links
  if (phase.value === 'zusammen') return `${links} = ?`
  return `${links} = {${summe.value}|${n}}`
})
const ende = computed(() => addierenTakt(d.value).ende)
const beschreibung = computed(() => durch.value ? `${d.value.a} von ${d.value.n} Teilen geteilt durch ${durch.value}.` : mal.value ? `${mal.value} mal ${d.value.a} von ${d.value.n} Teilen sind ${d.value.a * mal.value} von ${d.value.n} Teilen.` : minus.value ? `${d.value.a} von ${d.value.n} Teilen minus ${d.value.b} von ${d.value.n} Teilen sind ${rest.value} von ${d.value.n} Teilen.` : `${d.value.a} von ${d.value.n} Teilen plus ${d.value.b} von ${d.value.n} Teilen sind ${summe.value} von ${d.value.n} Teilen.`)
</script>

<template>
  <div class="ad" :class="[`ad--${phase}`, { 'ad--ruhig': d.ruhig }]" :style="{ '--ende': `${ende}s` }" role="img" :aria-label="beschreibung">
    <svg class="ad__streifen" :viewBox="`0 0 ${BREITE} ${hoehe}`" aria-hidden="true">
      <template v-for="(t, i) in teile" :key="i">
        <rect v-if="phase === 'zusammen' && t.dy !== 0" class="teil teil--leer" :x="t.x" :y="t.y" :width="w" :height="HOEHE" rx="7" :style="{ '--b': `${bau(t)}s` }" />
        <rect class="teil" :class="[`teil--${t.farbe}`, { 'teil--neu': t.neu, 'teil--gleitet': phase === 'zusammen' && t.dy !== 0, 'teil--weg': t.weg, 'teil--aus': t.aus }]" :x="t.x" :y="t.y" :width="w" :height="HOEHE" rx="7" :style="{ '--d': `${t.delay + BAU}s`, '--b': `${bau(t)}s`, '--dx': `${t.dx}px`, '--dy': `${t.dy}px` }" />
      </template>
      <g v-if="minus && phase === 'zusammen'" class="kreuze">
        <template v-for="(t, i) in teile" :key="`k${i}`">
          <g v-if="t.weg" class="kreuz" :style="{ '--d': `${t.delay + 0.2 + BAU}s` }">
            <line :x1="t.x + 6" :y1="t.y + 6" :x2="t.x + w - 6" :y2="t.y + HOEHE - 6" />
            <line :x1="t.x + w - 6" :y1="t.y + 6" :x2="t.x + 6" :y2="t.y + HOEHE - 6" />
          </g>
        </template>
      </g>
    </svg>
    <p class="ad__satz"><BruchText :text="satz" /></p>
  </div>
</template>

<style scoped>
.ad { display: flex; flex-direction: column; align-items: center; gap: 14px; width: 340px; max-width: 100%; padding: 16px 14px 12px; border-radius: var(--radius-gross); background: var(--aufg-teil-flaeche-erk); }
.ad__streifen { width: 100%; height: auto; overflow: visible; }
.teil { stroke: var(--aufg-teil-rand-erk); stroke-width: 2; stroke-linejoin: round; transform-box: fill-box; transform-origin: center; }
.teil--leer { fill: var(--aufg-teil-leer-erk); }
.teil--a { fill: var(--aufg-teil-a); }
.teil--b { fill: var(--aufg-teil-b); }
.teil { animation: aufbauen 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2) var(--b) both; }
.teil--neu { animation: aufbauen 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2) var(--b) both, faerben 0.3s ease-out var(--d) both; }
.teil--aus.teil--a { animation: aufbauen 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2) var(--b) both, aus-a 0.7s ease-in-out var(--d) both; }
.teil--aus.teil--b { animation: aufbauen 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2) var(--b) both, aus-b 0.7s ease-in-out var(--d) both; }
.teil--weg { animation: aufbauen 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2) var(--b) both, wegnehmen 0.9s ease-in-out var(--d) both; }
.kreuz line { stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; animation: einblenden 0.2s ease-out var(--d) both; }
.teil--gleitet, .teil--gleitet.teil--neu { animation: gleiten 0.5s ease-out var(--d) both; }
.ad__satz { margin: 0; text-align: center; font-size: 30px; font-weight: 800; color: var(--aufg-frage-text); animation: einblenden 0.4s ease-out 0.2s both; }
.ad--ergebnis .ad__satz { color: var(--aufg-gold-text); }
.ad--ruhig *, .ad--ruhig { animation: none !important; }
@keyframes einblenden { from { opacity: 0; } }
@keyframes aufbauen { from { opacity: 0; transform: scale(0.55); } }
@keyframes faerben { from { fill: var(--aufg-teil-leer-erk); } }
@keyframes aus-a { to { fill: var(--aufg-teil-leer-erk); } }
@keyframes aus-b { to { fill: var(--aufg-teil-leer-erk); } }
@keyframes wegnehmen { 0% { fill: var(--aufg-teil-a); } 35% { fill: var(--aufg-teil-b); } 100% { fill: var(--aufg-teil-leer-erk); } }
@keyframes gleiten { from { opacity: 0.4; transform: translate(var(--dx), var(--dy)); } }
@media (prefers-reduced-motion: reduce) { .ad *, .ad { animation: none !important; } }
@media (max-width: 760px) { .ad__satz { font-size: 24px; } }
</style>
