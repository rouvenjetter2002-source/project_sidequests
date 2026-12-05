<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zum Erweitern: erst die Teile zählen, dann jedes Teil teilen,
   dann die gefärbten Teile neu zählen. Auf der Merke-Karte stehen vorher und nachher nebeneinander.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import { zelle } from '../../api'
import type { ErklaerungsErweitern } from '../../api'
import BruchText from './BruchText.vue'
import { ER_TEILEN, SCHRITT, START, erweiternTakt } from './erklaerungsZeit'

const props = defineProps<{ erweitern: ErklaerungsErweitern }>()

const R = 86
const punkt = (w: number) => `${(100 + R * Math.sin(w)).toFixed(2)} ${(100 - R * Math.cos(w)).toFixed(2)}`
const nn = computed(() => props.erweitern.n * props.erweitern.f)
const kk = computed(() => props.erweitern.k * props.erweitern.f)
const phase = computed(() => props.erweitern.phase)
const ende = computed(() => erweiternTakt(props.erweitern).ende)

/** Umriss von Teil i, wenn die Figur in N Teile geteilt ist */
function umriss(N: number, i: number) {
  if (props.erweitern.art === 'kreis') {
    const a0 = (2 * Math.PI * i) / N
    const a1 = (2 * Math.PI * (i + 1)) / N
    return { d: `M100 100 L${punkt(a0)} A${R} ${R} 0 0 1 ${punkt(a1)} Z`, x: 100 + 56 * Math.sin((a0 + a1) / 2), y: 100 - 56 * Math.cos((a0 + a1) / 2) + 7, breite: 60 }
  }
  const z = zelle('streifen', N, i)
  return { d: `M${z.x} ${z.y} h${z.breite} v${z.hoehe} h${-z.breite} Z`, x: z.x + z.breite / 2, y: z.y + z.hoehe / 2 + 7, breite: z.breite }
}
const stuecke = (N: number, gefaerbt: number, zaehlen: number, zaehlStart: number, schritt: number) =>
  Array.from({ length: N }, (_, i) => {
    const u = umriss(N, i)
    const zahl = i < zaehlen ? i + 1 : null
    return { ...u, gefaerbt: i < gefaerbt, zahl, d0: zaehlStart + i * schritt }
  })

/* Die grobe Figur (n Teile) und die feine Figur (n·f Teile) */
const grob = computed(() => stuecke(props.erweitern.n, props.erweitern.k, phase.value === 'vorher' ? props.erweitern.n : 0, START, SCHRITT))
const fein = computed(() => stuecke(nn.value, kk.value, phase.value === 'faerben' ? kk.value : 0, START, SCHRITT + 0.05))
const linien = computed(() => Array.from({ length: nn.value }, (_, i) => ({ d: umriss(nn.value, i).d, d0: START + i * ER_TEILEN })))
const zahlGroesse = (breite: number) => Math.min(22, breite * 0.6)

/* Ohne Figur. Normal: Pfeil unten (Nenner) ab «nenner», Pfeil oben (Zähler) ab «zaehler».
   Fehlt der Nenner, kommt erst der Pfeil oben (ab «zaehler»), dann der Pfeil unten (ab «nenner»). */
const fehlt = computed(() => props.erweitern.fehlt)
const obenDa = computed(() => (fehlt.value === 'nenner' ? phase.value !== 'bruch' : phase.value === 'zaehler' || phase.value === 'merke'))
const untenDa = computed(() => (fehlt.value === 'nenner' ? phase.value === 'nenner' || phase.value === 'merke' : phase.value !== 'bruch'))
/** Welche Zahl im rechten Bruch schon steht (sonst ein Fragezeichen) und welche neu eingeblendet wird */
const zaehlerSichtbar = computed(() => fehlt.value === 'nenner' || obenDa.value)
const nennerSichtbar = computed(() => fehlt.value === 'zaehler' || untenDa.value)
const rechtsDa = computed(() => phase.value !== 'bruch' || !!fehlt.value)
const zeigeFein = computed(() => phase.value === 'faerben' || phase.value === 'merke')
const satz = computed(() => {
  const { n, k, f } = props.erweitern
  if (phase.value === 'vorher') return `{${k}|${n}}`
  if (phase.value === 'teilen') return `${n} · ${f} = ${nn.value} Teile`
  if (phase.value === 'faerben') return `${k} · ${f} = ${kk.value}  →  {${kk.value}|${nn.value}}`
  return `{${k}|${n}} = {${kk.value}|${nn.value}}`
})
const beschreibung = computed(() => `${props.erweitern.art === 'kreis' ? 'Kreis' : 'Streifen'} mit ${props.erweitern.n} Teilen, jedes Teil wird in ${props.erweitern.f} Teile geteilt`)
</script>

<template>
  <div class="er" :class="[`er--${phase}`]" :style="{ '--ende': `${ende}s` }" role="img" :aria-label="beschreibung">
    <div v-if="erweitern.art !== 'keine'" class="er__figuren">
      <svg v-if="phase === 'merke'" class="figur" viewBox="0 0 200 200" aria-hidden="true">
        <path v-for="(s, i) in grob" :key="i" :d="s.d" class="stueck" :class="{ 'stueck--gefaerbt': s.gefaerbt }" />
      </svg>
      <span v-if="phase === 'merke'" class="gleich" aria-hidden="true">=</span>
      <svg class="figur" viewBox="0 0 200 200" aria-hidden="true">
        <template v-if="!zeigeFein">
          <path v-for="(s, i) in grob" :key="i" :d="s.d" class="stueck" :class="{ 'stueck--gefaerbt': s.gefaerbt, 'stueck--animiert': phase === 'vorher' }" :style="{ '--d': `${s.d0}s` }" />
          <text v-for="(s, i) in grob" v-show="s.zahl !== null" :key="`g${i}`" class="zahl" :x="s.x" :y="s.y" text-anchor="middle" :style="{ fontSize: `${zahlGroesse(s.breite)}px`, '--d': `${s.d0}s` }">{{ s.zahl }}</text>
          <path v-for="(l, i) in linien" v-show="phase === 'teilen'" :key="`l${i}`" :d="l.d" class="fein" :style="{ '--d': `${l.d0}s` }" />
        </template>
        <template v-else>
          <path v-for="(s, i) in fein" :key="i" :d="s.d" class="stueck stueck--duenn" :class="{ 'stueck--gefaerbt': s.gefaerbt, 'stueck--animiert': phase === 'faerben' && s.gefaerbt }" :style="{ '--d': `${s.d0}s` }" />
          <text v-for="(s, i) in fein" v-show="s.zahl !== null" :key="`f${i}`" class="zahl" :x="s.x" :y="s.y" text-anchor="middle" :style="{ fontSize: `${zahlGroesse(s.breite)}px`, '--d': `${s.d0}s` }">{{ s.zahl }}</text>
        </template>
      </svg>
    </div>
    <p v-if="phase !== 'merke' && erweitern.art !== 'keine'" class="satz"><BruchText :text="satz" /></p>
    <div v-else class="rechnung" :class="{ 'rechnung--ruhig': phase === 'merke' }" aria-hidden="true">
      <svg class="pfeil" :class="{ 'pfeil--aus': !obenDa }" viewBox="0 0 280 56">
        <path d="M45 50 Q140 10 235 50" pathLength="1" class="bogen" />
        <path d="M225 39 L235 51 L220 52" class="spitze" />
        <text x="140" y="18" text-anchor="middle" class="mal">· {{ erweitern.f }}</text>
      </svg>
      <div class="gleichung">
        <span class="bruch"><b>{{ erweitern.k }}</b><i /><b>{{ erweitern.n }}</b></span>
        <span class="ist" :class="{ 'ist--aus': !rechtsDa }">=</span>
        <span class="bruch" :class="{ 'bruch--aus': !rechtsDa }">
          <b class="neu" :class="{ 'neu--leer': !zaehlerSichtbar, 'neu--an': !fehlt || fehlt === 'zaehler' }">{{ zaehlerSichtbar ? kk : '?' }}</b><i /><b class="neu" :class="{ 'neu--leer': !nennerSichtbar, 'neu--an': !fehlt || fehlt === 'nenner' }">{{ nennerSichtbar ? nn : '?' }}</b>
        </span>
      </div>
      <svg class="pfeil pfeil--unten" :class="{ 'pfeil--aus': !untenDa }" viewBox="0 0 280 56">
        <path d="M45 6 Q140 46 235 6" pathLength="1" class="bogen" />
        <path d="M225 17 L235 5 L220 4" class="spitze" />
        <text x="140" y="54" text-anchor="middle" class="mal">· {{ erweitern.f }}</text>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.er { display: flex; flex-direction: column; align-items: center; gap: 12px; min-width: 0; }
.er__figuren { display: flex; align-items: center; justify-content: center; gap: 14px; }
.figur { flex: none; width: 210px; height: 210px; }
.er--merke .figur { width: 130px; height: 130px; }
.gleich { font-size: 44px; font-weight: 800; color: var(--aufg-frage-text); }
.stueck { fill: rgba(255, 255, 255, 0.92); stroke: var(--aufg-knopf-text); stroke-width: 4.5; stroke-linejoin: round; }
.stueck--duenn { stroke-width: 3; }
.stueck--gefaerbt { fill: var(--aufg-gold-2); }
.stueck--animiert { animation: faerben 0.18s ease-out var(--d) both; }
/* Die neuen Trennlinien blenden Teil für Teil ein */
.fein { fill: none; stroke: var(--aufg-knopf-text); stroke-width: 2.5; stroke-linejoin: round; animation: einblenden 0.2s ease-out var(--d) both; }
.zahl { font-weight: 800; fill: var(--aufg-knopf-text); animation: einblenden 0.2s ease-out var(--d) both; pointer-events: none; }
.satz { margin: 0; text-align: center; font-size: 26px; font-weight: 700; color: var(--aufg-gold-text); animation: einblenden 0.4s ease-out calc(var(--ende) + 0.1s) both; }
.rechnung { display: flex; flex-direction: column; align-items: center; width: 280px; max-width: 100%; }
.pfeil { width: 100%; height: auto; overflow: visible; }
.bogen, .spitze { fill: none; stroke: var(--aufg-gold-text); stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; }
.mal { fill: var(--aufg-gold-text); font-size: 26px; font-weight: 800; font-family: inherit; }
.pfeil--aus { visibility: hidden; }
.bruch--aus, .ist--aus { visibility: hidden; }
.neu--leer { color: var(--aufg-gold-text); opacity: 0.6; }
.neu--an:not(.neu--leer) { animation: einblenden 0.3s ease-out 0.5s both; }
.rechnung:not(.rechnung--ruhig) .pfeil:not(.pfeil--aus) .bogen { stroke-dasharray: 1; animation: zeichnen 0.45s ease-out 0.1s both; }
.rechnung:not(.rechnung--ruhig) .pfeil:not(.pfeil--aus) .spitze, .rechnung:not(.rechnung--ruhig) .pfeil:not(.pfeil--aus) .mal { animation: einblenden 0.2s ease-out 0.45s both; }
.rechnung--ruhig * { animation: none !important; }
.gleichung { display: grid; grid-template-columns: 90px 100px 90px; align-items: center; justify-items: center; width: 280px; max-width: 100%; }
.bruch { display: flex; flex-direction: column; align-items: center; min-width: 60px; font-size: 40px; font-weight: 800; line-height: 1.05; color: var(--aufg-frage-text); }
.bruch b { font-weight: 800; }
.bruch i { display: block; width: 100%; height: 5px; border-radius: 3px; background: var(--aufg-frage-text); }
.ist { font-size: 44px; font-weight: 800; color: var(--aufg-frage-text); }
@keyframes faerben { from { fill: rgba(255, 255, 255, 0.92); } }
@keyframes einblenden { from { opacity: 0; } }
@keyframes zeichnen { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .er * { animation: none !important; } }
@media (max-width: 760px) {
  .figur { width: 150px; height: 150px; }
  .er--merke .figur { width: 100px; height: 100px; }
  .satz { font-size: 22px; }
}
</style>
