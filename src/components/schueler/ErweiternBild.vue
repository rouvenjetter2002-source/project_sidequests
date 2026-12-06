<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zum Erweitern: erst die Teile zählen, dann jedes Teil teilen,
   dann die gefärbten Teile neu zählen. Auf der Merke-Karte stehen vorher und nachher nebeneinander.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import { pfeilSpitze } from './pfeil'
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
const kuerzen = computed(() => !!props.erweitern.kuerzen)
const stuecke = (N: number, gefaerbt: number, zaehlen: number, schritt: number, duenn: boolean) =>
  Array.from({ length: N }, (_, i) => {
    const u = umriss(N, i)
    return { ...u, gefaerbt: i < gefaerbt, zahl: i < zaehlen ? i + 1 : null, d0: START + i * schritt, duenn }
  })

/* Die grobe Figur (n Teile) und die feine Figur (n·f Teile). Erweitern: grob → fein. Kürzen: fein → grob. */
const grobP = (zaehlen: number) => stuecke(props.erweitern.n, props.erweitern.k, zaehlen, kuerzen.value ? SCHRITT + 0.05 : SCHRITT, false)
const feinP = (zaehlen: number) => stuecke(nn.value, kk.value, zaehlen, kuerzen.value ? SCHRITT : SCHRITT + 0.05, true)
/** Die Figur der Karten 1 bis 3 */
const haupt = computed(() => {
  if (phase.value === 'vorher') return kuerzen.value ? feinP(nn.value) : grobP(props.erweitern.n)
  if (phase.value === 'teilen') return grobP(0)
  return kuerzen.value ? grobP(props.erweitern.k) : feinP(kk.value)
})
/** Merke-Karte: links vorher, rechts nachher */
const links = computed(() => (kuerzen.value ? feinP(0) : grobP(0)))
const rechts = computed(() => (kuerzen.value ? grobP(0) : feinP(0)))
const linien = computed(() => Array.from({ length: nn.value }, (_, i) => ({ d: umriss(nn.value, i).d, d0: START + i * ER_TEILEN })))
const zahlGroesse = (breite: number) => Math.min(22, breite * 0.6)
/** Zähler, Nenner, Rechenzeichen für Satz und Pfeile */
const startK = computed(() => (kuerzen.value ? kk.value : props.erweitern.k))
const startN = computed(() => (kuerzen.value ? nn.value : props.erweitern.n))
/** Gleichwertig-Prüfung: Der rechte Bruch steht fest und zwischen den Brüchen steht erst «?», dann «=» oder «≠» */
const pruefen = computed(() => props.erweitern.gleich !== undefined)
const endK = computed(() => props.erweitern.rechts?.z ?? (kuerzen.value ? props.erweitern.k : kk.value))
const endN = computed(() => props.erweitern.rechts?.n ?? (kuerzen.value ? props.erweitern.n : nn.value))
const mal = computed(() => (props.erweitern.op === 'plus' ? '+' : kuerzen.value ? ':' : '·'))
const zeichen = computed(() => (!pruefen.value ? '=' : phase.value === 'zaehler' || phase.value === 'merke' ? (props.erweitern.gleich ? '=' : '≠') : '?'))

/* Ohne Figur. Normal: Pfeil unten (Nenner) ab «nenner», Pfeil oben (Zähler) ab «zaehler».
   Fehlt der Nenner, kommt erst der Pfeil oben (ab «zaehler»), dann der Pfeil unten (ab «nenner»). */
const fehlt = computed(() => props.erweitern.fehlt)
const obenDa = computed(() => (fehlt.value === 'nenner' ? phase.value !== 'bruch' : phase.value === 'zaehler' || phase.value === 'merke'))
const untenDa = computed(() => (fehlt.value === 'nenner' ? phase.value === 'nenner' || phase.value === 'merke' : phase.value !== 'bruch'))
/** Welche Zahl im rechten Bruch schon steht (sonst ein Fragezeichen) und welche neu eingeblendet wird */
const zaehlerSichtbar = computed(() => pruefen.value || fehlt.value === 'nenner' || obenDa.value)
const nennerSichtbar = computed(() => pruefen.value || fehlt.value === 'zaehler' || untenDa.value)
const rechtsDa = computed(() => phase.value !== 'bruch' || !!fehlt.value || pruefen.value)
const satz = computed(() => {
  const f = props.erweitern.f
  if (phase.value === 'vorher') return `{${startK.value}|${startN.value}}`
  if (phase.value === 'teilen') return `${startN.value} ${mal.value} ${f} = ${endN.value} Teile`
  return `${startK.value} ${mal.value} ${f} = ${endK.value}  →  {${endK.value}|${endN.value}}`
})
const beschreibung = computed(() => `${props.erweitern.art === 'kreis' ? 'Kreis' : 'Streifen'} mit ${startN.value} Teilen, ${kuerzen.value ? `je ${props.erweitern.f} Teile werden zusammengefasst` : `jedes Teil wird in ${props.erweitern.f} Teile geteilt`}`)
const spitzeOben = pfeilSpitze(235, 50, 140, 10)
const spitzeUnten = pfeilSpitze(235, 6, 140, 46)
</script>

<template>
  <div class="er" :class="[`er--${phase}`]" :style="{ '--ende': `${ende}s` }" role="img" :aria-label="beschreibung">
    <div v-if="erweitern.art !== 'keine'" class="er__figuren">
      <template v-if="phase === 'merke'">
        <svg class="figur" viewBox="0 0 200 200" aria-hidden="true">
          <path v-for="(s, i) in links" :key="i" :d="s.d" class="stueck" :class="{ 'stueck--gefaerbt': s.gefaerbt, 'stueck--duenn': s.duenn }" />
        </svg>
        <span class="gleich" aria-hidden="true">=</span>
        <svg class="figur" viewBox="0 0 200 200" aria-hidden="true">
          <path v-for="(s, i) in rechts" :key="i" :d="s.d" class="stueck" :class="{ 'stueck--gefaerbt': s.gefaerbt, 'stueck--duenn': s.duenn }" />
        </svg>
      </template>
      <svg v-else class="figur" viewBox="0 0 200 200" aria-hidden="true">
        <path v-for="(s, i) in haupt" :key="i" :d="s.d" class="stueck" :class="{ 'stueck--gefaerbt': s.gefaerbt, 'stueck--duenn': s.duenn, 'stueck--animiert': phase === 'vorher' || (phase === 'faerben' && s.gefaerbt) }" :style="{ '--d': `${s.d0}s` }" />
        <text v-for="(s, i) in haupt" v-show="s.zahl !== null" :key="`z${i}`" class="zahl" :x="s.x" :y="s.y" text-anchor="middle" :style="{ fontSize: `${zahlGroesse(s.breite)}px`, '--d': `${s.d0}s` }">{{ s.zahl }}</text>
        <path v-for="(l, i) in linien" v-show="phase === 'teilen'" :key="`l${i}`" :d="l.d" class="fein" :class="{ 'fein--aus': kuerzen }" :style="{ '--d': `${l.d0}s` }" />
      </svg>
    </div>
    <p v-if="phase !== 'merke' && erweitern.art !== 'keine'" class="satz"><BruchText :text="satz" /></p>
    <div v-else class="rechnung" :class="{ 'rechnung--ruhig': phase === 'merke', 'rechnung--einzel': !rechtsDa && !obenDa && !untenDa }" aria-hidden="true">
      <svg class="pfeil" :class="{ 'pfeil--aus': !obenDa }" viewBox="0 0 280 56">
        <path d="M45 50 Q140 10 235 50" pathLength="1" class="bogen" />
        <path :d="spitzeOben" class="spitze" />
        <text x="140" y="18" text-anchor="middle" class="mal">{{ mal }} {{ erweitern.f }}</text>
      </svg>
      <div class="gleichung">
        <span class="bruch"><b>{{ startK }}</b><i /><b>{{ startN }}</b></span>
        <span class="ist" :class="{ 'ist--aus': !rechtsDa, 'ist--nein': zeichen === '≠' }">{{ zeichen }}</span>
        <span class="bruch" :class="{ 'bruch--aus': !rechtsDa }">
          <b class="neu" :class="{ 'neu--leer': !zaehlerSichtbar, 'neu--an': !pruefen && (!fehlt || fehlt === 'zaehler') }">{{ zaehlerSichtbar ? endK : '?' }}</b><i /><b class="neu" :class="{ 'neu--leer': !nennerSichtbar, 'neu--an': !pruefen && (!fehlt || fehlt === 'nenner') }">{{ nennerSichtbar ? endN : '?' }}</b>
        </span>
      </div>
      <svg class="pfeil pfeil--unten" :class="{ 'pfeil--aus': !untenDa }" viewBox="0 0 280 56">
        <path d="M45 6 Q140 46 235 6" pathLength="1" class="bogen" />
        <path :d="spitzeUnten" class="spitze" />
        <text x="140" y="54" text-anchor="middle" class="mal">{{ mal }} {{ erweitern.f }}</text>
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
.fein--aus { stroke-width: 2.5; animation: ausblenden 0.25s ease-out var(--d) both !important; }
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
/* Nur der Anfangsbruch: ohne leere Spalten, damit er mittig steht */
.rechnung--einzel { width: auto; }
.rechnung--einzel .pfeil, .rechnung--einzel .ist, .rechnung--einzel .bruch--aus { display: none; }
.rechnung--einzel .gleichung { display: flex; width: auto; }
.rechnung--einzel .bruch { font-size: 56px; min-width: 80px; padding: 0 8px; }
.gleichung { display: grid; grid-template-columns: 90px 100px 90px; align-items: center; justify-items: center; width: 280px; max-width: 100%; }
.bruch { display: flex; flex-direction: column; align-items: center; min-width: 60px; font-size: 40px; font-weight: 800; line-height: 1.05; color: var(--aufg-frage-text); }
.bruch b { font-weight: 800; }
.bruch i { display: block; width: 100%; height: 5px; border-radius: 3px; background: var(--aufg-frage-text); }
.ist { font-size: 44px; font-weight: 800; color: var(--aufg-frage-text); }
.ist--nein { color: var(--aufg-weg-rot-hell); }
@keyframes faerben { from { fill: rgba(255, 255, 255, 0.92); } }
@keyframes einblenden { from { opacity: 0; } }
@keyframes ausblenden { from { opacity: 1; } to { opacity: 0; } }
@keyframes zeichnen { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .er * { animation: none !important; } }
@media (max-width: 760px) {
  .figur { width: 150px; height: 150px; }
  .er--merke .figur { width: 100px; height: 100px; }
  .satz { font-size: 22px; }
}
</style>
