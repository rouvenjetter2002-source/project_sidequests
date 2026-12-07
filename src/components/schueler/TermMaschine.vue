<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zu Termen: eine Rechenmaschine. Links steht die Zahl für x, in der Mitte der Term, rechts kommt das Ergebnis heraus.
   Alle Zeichen sind gleich gross. Nichts erscheint aus dem Nichts, jede Zahl ist schon da oder kommt von einer Zahl, die man sieht:
   platzhalter: x atmet.
   einsetzen: die Zahl aus dem Eingang fliegt in einem Bogen zu x, die beiden blenden ineinander über.
   rechnen / rest: die zwei Zahlen schieben sich zusammen, gehen ineinander über, das Ergebnis fliegt in den Ausgang.
   mal: der Malteil wird eingerahmt, die zwei Zahlen schieben sich zur Zwischenzahl zusammen, der Rest rückt nach.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsMaschine } from '../../api'

const props = defineProps<{ maschine: ErklaerungsMaschine }>()

type Tok = { t: string; art: 'zahl' | 'op'; x?: boolean; hl?: boolean }
type Platz = Tok & { mitte: number }

const m = computed(() => props.maschine)
const phase = computed(() => m.value.phase)
const wert = computed(() => {
  const { typ, a, b, x } = m.value
  return typ === 'plus' ? x + a : typ === 'minus' ? x - a : typ === 'mal' ? a * x : typ === 'malPlus' ? a * x + b : a * x - b
})
const zeichen = computed(() => (m.value.typ === 'minus' || m.value.typ === 'malMinus' ? '−' : '+'))

const MITTE = 250
const AUSGANG = 442
const BREITE_ZAHL = 42
const BREITE_OP = 28
const zahl = (t: string, extra: Partial<Tok> = {}): Tok => ({ t, art: 'zahl', ...extra })
const op = (t: string): Tok => ({ t, art: 'op' })

/** Der Term als Stücke. «w» steht an der Stelle von x. */
function term(w: string, opts: { xMarke?: boolean; malMarke?: boolean } = {}): Tok[] {
  const { typ, a, b } = m.value
  const h = !!opts.malMarke
  if (typ === 'plus' || typ === 'minus') return [zahl(w, { x: true, hl: opts.xMarke }), op(zeichen.value), zahl(String(a))]
  if (typ === 'mal') return [zahl(String(a)), op('·'), zahl(w, { x: true, hl: opts.xMarke })]
  return [zahl(String(a), { hl: h }), { ...op('·'), hl: h }, zahl(w, { x: true, hl: opts.xMarke || h }), op(zeichen.value), zahl(String(b))]
}
/** Stücke auf feste Plätze setzen: so liegt jede Zahl immer an derselben Stelle, ob x oder Zahl darin steht. */
function plaetze(toks: Tok[]): Platz[] {
  const breiten = toks.map((s) => (s.art === 'op' ? BREITE_OP : BREITE_ZAHL))
  let links = MITTE - breiten.reduce((p, q) => p + q, 0) / 2
  return toks.map((s, i) => {
    const p = { ...s, mitte: links + breiten[i] / 2 }
    links += breiten[i]
    return p
  })
}

const leer = computed(() => plaetze(term('x', { xMarke: phase.value === 'platzhalter' })))
const voll = computed(() => plaetze(term(String(m.value.x), { malMarke: phase.value === 'mal' })))
/** Nach dem Malteil: «6 + 1» */
const rest = computed(() => plaetze([zahl(String(m.value.a * m.value.x)), op(zeichen.value), zahl(String(m.value.b))]))

const xPlatz = computed(() => leer.value.find((s) => s.x) ?? leer.value[0])
/** Flugweg der Zahl aus dem Eingang zu x */
/** Mitte der Zahl im Eingang: «x = 3» steht als Ganzes in der Mitte des Kastens (Breiten der Schrift gemessen). */
const eingangZahl = computed(() => {
  const n = String(m.value.x).length
  return 58 + (58.8 + 21.6 * n) / 2 - 10.8 * n
})
const flugX = computed(() => xPlatz.value.mitte - eingangZahl.value)
/** Bei «rechnen» und «rest»: die drei Stücke, von denen die äusseren zusammenrücken. */
const rechnung = computed(() => (phase.value === 'rest' ? rest.value : voll.value))
/** Weg einer Zahl zur Mitte, mit etwas Abstand, damit sich zwei Zahlen nie genau überdecken. */
const zurMitte = (von: number, ziel: number) => ziel - von + (von < ziel ? -17 : 17)
const klammer = computed(() => ({ von: voll.value[0].mitte - BREITE_ZAHL / 2 + 4, bis: voll.value[2].mitte + BREITE_ZAHL / 2 - 4 }))

/** Sekunden bis zum Ende der Karte. Danach bleibt das Bild noch kurz stehen, bevor «Weiter» frei wird. */
const ende = computed(() => (phase.value === 'platzhalter' ? 3.0 : phase.value === 'einsetzen' ? 3.6 : phase.value === 'mal' ? 3.4 : 4.0))
const beschreibung = computed(() => `Rechenmaschine: Für x geht ${m.value.x} hinein, heraus kommt ${wert.value}.`)
const rechnet = computed(() => phase.value === 'rechnen' || phase.value === 'rest')
</script>

<template>
  <svg class="masch" :class="`masch--${phase}`" viewBox="0 0 500 190" role="img" :aria-label="beschreibung">
    <!-- Eingang -->
    <rect x="6" y="56" width="104" height="64" rx="14" class="ein" />
    <text x="58" y="99" text-anchor="middle" class="ein__zahl">x = {{ maschine.x }}</text>
    <path d="M114 88 H146 M137 79 L146 88 L137 97" class="pfeil" />

    <!-- Maschine -->
    <rect x="150" y="52" width="200" height="72" rx="14" class="kasten" />

    <!-- platzhalter / einsetzen -->
    <g v-if="phase === 'platzhalter' || phase === 'einsetzen'">
      <rect v-if="phase === 'einsetzen'" :x="xPlatz.mitte - 26" y="60" width="52" height="52" rx="12" class="feld" />
      <g v-for="(s, i) in leer" :key="`l${i}`" :class="['stueck', { 'stueck--atmet': s.hl, 'stueck--x-weg': phase === 'einsetzen' && s.x }]">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op', hl: s.hl, xbuchstabe: s.t === 'x' }]">{{ s.t }}</text>
      </g>
      <text v-if="phase === 'einsetzen'" :x="eingangZahl" y="99" text-anchor="middle" class="t hl flug" :style="{ '--dx': `${flugX}px` }">{{ maschine.x }}</text>
    </g>

    <!-- rechnen / rest: die zwei Zahlen schieben sich zusammen und werden zum Ergebnis -->
    <g v-else-if="rechnet">
      <g v-for="(s, i) in rechnung" :key="`v${i}`" :class="['stueck', i === 1 ? 'stueck--op-weg' : 'stueck--zu']" :style="{ '--sx': `${zurMitte(s.mitte, MITTE)}px` }">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op' }]">{{ s.t }}</text>
      </g>
    </g>

    <!-- mal: der Malteil wird eingerahmt, die zwei Zahlen werden zur Zwischenzahl, der Rest rückt nach -->
    <g v-else>
      <g v-for="(s, i) in voll" :key="`m${i}`" :class="['stueck', i === 1 ? 'stueck--op-weg' : i === 0 || i === 2 ? 'stueck--zu' : 'stueck--rueckt']" :style="{ '--sx': i < 3 ? `${zurMitte(s.mitte, rest[0].mitte)}px` : `${rest[i - 2].mitte - s.mitte}px` }">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op' && !s.hl, hl: s.hl }]">{{ s.t }}</text>
      </g>
      <text :x="rest[0].mitte" y="99" text-anchor="middle" class="t hl zwischen">{{ rest[0].t }}</text>
      <path :d="`M${klammer.von} 116 H${klammer.bis}`" class="klammer" />
    </g>

    <path d="M354 88 H386 M377 79 L386 88 L377 97" class="pfeil" />

    <!-- Ausgang -->
    <rect x="390" y="56" width="104" height="64" rx="14" class="aus" />
    <text :x="AUSGANG" y="100" text-anchor="middle" class="aus__text" :class="{ 'aus__text--frage': rechnet }">?</text>
    <text v-if="rechnet" :x="AUSGANG" y="100" text-anchor="middle" class="aus__text aus__text--da">{{ wert }}</text>

    <!-- das Ergebnis liegt über dem Ausgang, damit man es hineinfliegen sieht -->
    <text v-if="rechnet" :x="MITTE" y="99" text-anchor="middle" class="t hl ergebnis" :style="{ '--dx': `${AUSGANG - MITTE}px` }">{{ wert }}</text>

    <!-- hält die Karte so lange offen, bis die Bewegung gesehen werden konnte -->
    <rect x="0" y="0" width="1" height="1" class="halten" :style="{ '--ende': `${ende}s` }" />
  </svg>
</template>

<style scoped>
.masch { --weich: cubic-bezier(0.4, 0, 0.2, 1); width: 420px; max-width: 100%; height: auto; display: block; overflow: visible; }
.ein { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.ein__zahl { fill: var(--aufg-gold-text); font-size: 36px; font-weight: 800; font-family: inherit; }
.kasten { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.t { fill: var(--aufg-frage-text); font-size: 36px; font-weight: 800; font-family: inherit; }
.t.xbuchstabe { font-size: 48px; }
.t.op { fill: var(--aufg-gold-rand); }
.t.hl { fill: var(--aufg-gold-text); }
.aus { fill: var(--aufg-antwort-a-2); stroke: var(--aufg-antwort-a-kante); stroke-width: 3; }
.aus__text { fill: var(--aufg-frage-text); font-size: 40px; font-weight: 800; font-family: inherit; }
.pfeil { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.klammer { stroke: var(--aufg-gold-text); stroke-width: 4; stroke-linecap: round; fill: none; stroke-dasharray: 160; }
.feld { fill: var(--aufg-gold-rand); opacity: 0; }
.halten { opacity: 0; }
.stueck, .flug, .ergebnis, .zwischen, .aus__text { transform-box: fill-box; transform-origin: center; }

/* Zeitleiste: eine Bewegung nach der anderen, überall dieselbe weiche Kurve. */
.halten { animation: halten var(--ende, 2s) linear both; }

.masch--platzhalter .stueck--atmet { animation: atmen 1.2s var(--weich) 0.5s 2; }

/* einsetzen: die Zahl fliegt im Bogen zu x, beide blenden am selben Ort ineinander über */
.masch--einsetzen .flug { animation: fliegen 1.4s linear 0.8s both; }
.masch--einsetzen .stueck--x-weg { animation: ausblenden 0.5s ease-in-out 1.85s both; }
.masch--einsetzen .feld { animation: feld 2.4s ease-in-out 1.0s both; }

/* rechnen / rest: die äusseren Zahlen schieben sich zusammen, das Ergebnis geht daraus hervor und fliegt in den Ausgang */
.masch--rechnen .stueck--zu, .masch--rest .stueck--zu { animation: zusammen 0.9s var(--weich) 0.6s both; }
.masch--rechnen .stueck--op-weg, .masch--rest .stueck--op-weg { animation: ausblenden 0.4s ease-in-out 0.6s both; }
.masch--rechnen .ergebnis, .masch--rest .ergebnis { animation: ergebnis 2.3s linear 1.1s both; }
.masch--rechnen .aus__text--frage, .masch--rest .aus__text--frage { animation: ausblenden 0.3s ease-in-out 2.15s both; }
.masch--rechnen .aus__text--da, .masch--rest .aus__text--da { animation: einblenden 0.4s ease-in-out 2.8s both; }

/* mal: Malteil einrahmen, dann zur Zwischenzahl zusammenschieben */
.masch--mal .klammer { animation: zeichnen 0.5s var(--weich) 0.5s both, ausblenden 0.4s ease-in-out 2.0s both; }
.masch--mal .stueck--zu { animation: zusammen 0.9s var(--weich) 1.3s both; }
.masch--mal .stueck--op-weg { animation: ausblenden 0.4s ease-in-out 1.3s both; }
.masch--mal .stueck--rueckt { animation: rueckt 0.9s var(--weich) 1.3s both; }
.masch--mal .zwischen { animation: erscheint 0.45s ease-out 1.85s both; }

@keyframes halten { from { opacity: 0.001; } to { opacity: 0; } }
@keyframes atmen { 50% { transform: scale(1.25); } }
@keyframes ausblenden { to { opacity: 0; } }
@keyframes einblenden { from { opacity: 0; } }
@keyframes erscheint { from { opacity: 0; transform: scale(0.8); } }
@keyframes zeichnen { from { stroke-dashoffset: 160; } to { stroke-dashoffset: 0; } }
@keyframes feld { 0%, 100% { opacity: 0; } 30%, 70% { opacity: 0.22; } }
/* Die Zahl löst sich vom Eingang und fliegt in einem sanften Bogen zu x. */
@keyframes fliegen {
  0% { transform: translate(0, 0) scale(1); animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1); }
  50% { transform: translate(calc(var(--dx) / 2), -50px) scale(1.15); animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1); }
  100% { transform: translate(var(--dx), 0) scale(1); }
}
@keyframes zusammen { 0%, 25% { opacity: 1; } 100% { opacity: 0; transform: translateX(var(--sx)); } }
@keyframes rueckt { to { transform: translateX(var(--sx)); } }
/* Das Ergebnis entsteht dort, wo die Zahlen sich treffen, bleibt kurz stehen und fliegt dann in den Ausgang. */
@keyframes ergebnis {
  0% { opacity: 0; transform: scale(0.8); animation-timing-function: ease-out; }
  12% { opacity: 1; transform: scale(1); }
  40% { opacity: 1; transform: translateX(0) scale(1); animation-timing-function: cubic-bezier(0.45, 0, 0.25, 1); }
  78% { opacity: 1; transform: translateX(var(--dx)) scale(1.11); }
  92% { opacity: 0; transform: translateX(var(--dx)) scale(1.11); }
  100% { opacity: 0; transform: translateX(var(--dx)) scale(1.11); }
}
@media (prefers-reduced-motion: reduce) {
  .masch * { animation: none !important; }
  .flug, .feld, .masch--einsetzen .stueck--x-weg, .stueck--zu, .stueck--op-weg, .klammer, .masch--rechnen .aus__text--frage, .masch--rest .aus__text--frage { display: none; }
  .masch--mal .stueck--rueckt { transform: translateX(var(--sx)); }
  .masch--mal .zwischen { opacity: 1; }
  .ergebnis { opacity: 0; }
}
</style>
