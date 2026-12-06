<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zu Termen: eine Rechenmaschine. Links geht die Zahl für x hinein, in der Mitte steht der Term, rechts kommt das Ergebnis heraus.
   Phasen: platzhalter (x leuchtet), einsetzen (die Zahl fliegt hinein und ersetzt x), rechnen (das Ergebnis erscheint), mal / rest (Rechnung in zwei Schritten).
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsMaschine } from '../../api'

const props = defineProps<{ maschine: ErklaerungsMaschine }>()

type Teil = { t: string; hl?: boolean }
const m = computed(() => props.maschine)
const wert = computed(() => {
  const { typ, a, b, x } = m.value
  return typ === 'plus' ? x + a : typ === 'minus' ? x - a : typ === 'mal' ? a * x : typ === 'malPlus' ? a * x + b : a * x - b
})
const rechenzeichen = computed(() => (m.value.typ === 'malMinus' ? '−' : '+'))

/** Der Term als Stücke. «w» ersetzt x (zum Beispiel x oder die eingesetzte Zahl). */
function stuecke(w: string, markiereW: boolean, malMarkiert = false): Teil[] {
  const { typ, a, b } = m.value
  if (typ === 'plus') return [{ t: w, hl: markiereW }, { t: ` + ${a}` }]
  if (typ === 'minus') return [{ t: w, hl: markiereW }, { t: ` − ${a}` }]
  if (typ === 'mal') return [{ t: `${a} · `}, { t: w, hl: markiereW }]
  return malMarkiert
    ? [{ t: `${a} · ${w}`, hl: true }, { t: ` ${rechenzeichen.value} ${b}` }]
    : [{ t: `${a} · `}, { t: w, hl: markiereW }, { t: ` ${rechenzeichen.value} ${b}` }]
}
const ruhig = computed(() => !!m.value.ruhig)
const phase = computed(() => (m.value.ruhig ? 'rechnen' : m.value.phase))
const x = computed(() => String(m.value.x))

const alterTerm = computed(() => stuecke('x', phase.value === 'platzhalter'))
const neuerTerm = computed<Teil[]>(() => {
  if (phase.value === 'rest') return [{ t: String(m.value.a * m.value.x), hl: true }, { t: ` ${rechenzeichen.value} ${m.value.b}` }]
  return stuecke(x.value, phase.value === 'einsetzen', phase.value === 'mal')
})
const zeigeAlt = computed(() => phase.value === 'platzhalter' || phase.value === 'einsetzen')
const ausgabe = computed(() => (phase.value === 'rechnen' || phase.value === 'rest' ? String(wert.value) : '?'))
const unten = computed(() => (phase.value === 'mal' ? `${m.value.a} · ${m.value.x} = ${m.value.a * m.value.x}` : ''))
const beschreibung = computed(() => `Rechenmaschine: Für x geht ${m.value.x} hinein, heraus kommt ${wert.value}.`)
</script>

<template>
  <svg class="masch" :class="[`masch--${phase}`, { 'masch--ruhig': ruhig }]" viewBox="0 0 440 190" role="img" :aria-label="beschreibung">
    <!-- Eingang -->
    <g>
      <rect x="6" y="56" width="104" height="64" rx="14" class="ein" />
      <text x="58" y="97" text-anchor="middle" class="ein__text">x = {{ maschine.x }}</text>
    </g>
    <path d="M114 88 H140 M132 80 L140 88 L132 96" class="pfeil" />

    <!-- Maschine -->
    <g>
      <circle cx="190" cy="40" r="14" class="zahnrad zahnrad--a" />
      <circle cx="250" cy="40" r="10" class="zahnrad zahnrad--b" />
      <rect x="142" y="52" width="156" height="72" rx="14" class="kasten" />
      <text v-if="zeigeAlt" x="220" y="98" text-anchor="middle" class="term" :class="{ 'term--weg': phase === 'einsetzen' }">
        <tspan v-for="(s, i) in alterTerm" :key="i" :class="{ hl: s.hl }">{{ s.t }}</tspan>
      </text>
      <text v-if="phase !== 'platzhalter'" x="220" y="98" text-anchor="middle" class="term" :class="{ 'term--neu': phase === 'einsetzen' }">
        <tspan v-for="(s, i) in neuerTerm" :key="i" :class="{ hl: s.hl }">{{ s.t }}</tspan>
      </text>
    </g>
    <text v-if="phase === 'einsetzen' && !ruhig" x="58" y="97" text-anchor="middle" class="flug">{{ maschine.x }}</text>
    <path d="M302 88 H328 M320 80 L328 88 L320 96" class="pfeil" />

    <!-- Ausgang -->
    <g>
      <rect x="332" y="56" width="102" height="64" rx="14" class="aus" />
      <text x="383" y="99" text-anchor="middle" class="aus__text" :class="{ 'aus__text--da': ausgabe !== '?' }">{{ ausgabe }}</text>
    </g>

    <text v-if="unten" x="220" y="160" text-anchor="middle" class="unten">{{ unten }}</text>
  </svg>
</template>

<style scoped>
.masch { width: 400px; max-width: 100%; height: auto; display: block; overflow: visible; }
.ein { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.ein__text { fill: var(--aufg-gold-text); font-size: 28px; font-weight: 800; font-family: inherit; }
.kasten { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.term { fill: var(--aufg-frage-text); font-size: 34px; font-weight: 800; font-family: inherit; white-space: pre; }
.hl { fill: var(--aufg-gold-text); }
.aus { fill: var(--aufg-antwort-a-2); stroke: var(--aufg-antwort-a-kante); stroke-width: 3; }
.aus__text { fill: var(--aufg-frage-text); font-size: 38px; font-weight: 800; font-family: inherit; }
.pfeil { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.zahnrad { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 5; stroke-dasharray: 9 7; transform-box: fill-box; transform-origin: center; animation: dreh 5s linear infinite; }
.zahnrad--b { animation-direction: reverse; }
.flug { fill: var(--aufg-gold-text); font-size: 28px; font-weight: 800; font-family: inherit; transform-box: fill-box; transform-origin: center; animation: fliegen 0.9s ease-in-out 0.3s both; }
.term--weg { animation: aus 0.25s ease-out 0.8s forwards; }
.term--neu { animation: ein 0.3s ease-out 0.95s both; }
.aus__text--da { transform-box: fill-box; transform-origin: center; animation: pop 0.45s cubic-bezier(0.3, 1.5, 0.5, 1) 0.6s both; }
.unten { fill: var(--aufg-gold-text); font-size: 26px; font-weight: 800; font-family: inherit; animation: ein 0.3s ease-out 0.6s both; }
.masch--platzhalter .hl { animation: leuchten 0.7s ease-in-out 0.2s 2; }

.masch--ruhig *, .masch--ruhig .flug { animation: none !important; }
@keyframes dreh { to { transform: rotate(360deg); } }
@keyframes fliegen { 0% { transform: translateX(0) scale(1); opacity: 1; } 80% { transform: translateX(162px) scale(1); opacity: 1; } 100% { transform: translateX(162px) scale(0.6); opacity: 0; } }
@keyframes aus { to { opacity: 0; } }
@keyframes ein { from { opacity: 0; } }
@keyframes pop { from { transform: scale(0); opacity: 0; } }
@keyframes leuchten { 50% { fill: var(--aufg-frage-text); } }
@media (prefers-reduced-motion: reduce) { .masch * { animation: none !important; } .term--weg { display: none; } }
</style>
