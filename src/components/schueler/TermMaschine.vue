<script setup lang="ts">
/* Das Bild einer Erklärungs-Karte zu Termen: eine Rechenmaschine. Links steht die Zahl für x, in der Mitte der Term, rechts kommt das Ergebnis heraus.
   Alles läuft auf einer Zeitleiste (Sekunden), jede Bewegung beginnt dort, wo das Auge schon ist:
   platzhalter: x atmet. einsetzen: die Zahl hebt sich aus dem Eingang, fliegt auf ihren Platz im Term und ersetzt x.
   rechnen: der Term leuchtet, dann kommt das Ergebnis. mal / rest: erst der Malteil mit Zwischenergebnis, dann der Rest.
   Die Animation startet, sobald die Karte neu gezeigt wird (die Elternkomponente setzt dafür einen neuen :key). */
import { computed } from 'vue'
import type { ErklaerungsMaschine } from '../../api'

const props = defineProps<{ maschine: ErklaerungsMaschine }>()

type Tok = { t: string; art: 'zahl' | 'op'; x?: boolean; hl?: boolean }
type Platz = Tok & { mitte: number }

const m = computed(() => props.maschine)
const wert = computed(() => {
  const { typ, a, b, x } = m.value
  return typ === 'plus' ? x + a : typ === 'minus' ? x - a : typ === 'mal' ? a * x : typ === 'malPlus' ? a * x + b : a * x - b
})
const zeichen = computed(() => (m.value.typ === 'minus' || m.value.typ === 'malMinus' ? '−' : '+'))
const phase = computed(() => (m.value.ruhig ? 'rechnen' : m.value.phase))
const ruhig = computed(() => !!m.value.ruhig)

const MITTE = 250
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
  return [zahl(String(a), { hl: h }), op('·', ), zahl(w, { x: true, hl: opts.xMarke || h }), op(zeichen.value), zahl(String(b))].map((s, i) => (h && i === 1 ? { ...s, hl: true } : s))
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
/** Nach dem Malteil: «8 + 1» */
const rest = computed(() => {
  const mal = m.value.a * m.value.x
  return plaetze([zahl(String(mal), { hl: true }), op(zeichen.value), zahl(String(m.value.b))])
})
/** Bei «rest» steht zuerst noch der ganze Term, der Malteil verschmilzt dann zur Zwischenzahl. */
const vorher = computed(() => plaetze(term(String(m.value.x), { malMarke: true })))

const xPlatz = computed(() => leer.value.find((s) => s.x) ?? leer.value[0])
const dx = computed(() => xPlatz.value.mitte - 56)
const zwischen = computed(() => `${m.value.a} · ${m.value.x} = ${m.value.a * m.value.x}`)
const malKlammer = computed(() => {
  const p = vorher.value
  return { von: p[0].mitte - BREITE_ZAHL / 2 + 4, bis: p[2].mitte + BREITE_ZAHL / 2 - 4 }
})

/** Sekunden bis zum Ende der Karte. Danach bleibt das Bild noch kurz stehen, bevor «Weiter» frei wird. */
const ende = computed(() => (ruhig.value ? 0 : phase.value === 'platzhalter' ? 2.4 : phase.value === 'einsetzen' ? 3.0 : phase.value === 'mal' ? 3.0 : 3.2))
const beschreibung = computed(() => `Rechenmaschine: Für x geht ${m.value.x} hinein, heraus kommt ${wert.value}.`)
const ausgabe = computed(() => (phase.value === 'rechnen' || phase.value === 'rest' ? String(wert.value) : '?'))
</script>

<template>
  <svg class="masch" :class="[`masch--${phase}`, { 'masch--ruhig': ruhig }]" viewBox="0 0 500 190" role="img" :aria-label="beschreibung">
    <!-- Eingang -->
    <rect x="6" y="56" width="104" height="64" rx="14" class="ein" />
    <text x="30" y="98" text-anchor="middle" class="ein__x">x =</text>
    <text x="84" y="99" text-anchor="middle" class="ein__zahl" :class="{ 'ein__zahl--leer': phase === 'einsetzen' }">{{ maschine.x }}</text>
    <path d="M114 88 H146 M137 79 L146 88 L137 97" class="pfeil" />

    <!-- Maschine -->
    <rect x="150" y="52" width="200" height="72" rx="14" class="kasten" />

    <!-- platzhalter / einsetzen: x steht im Term, dann ersetzt die Zahl es -->
    <g v-if="phase === 'platzhalter' || phase === 'einsetzen'" class="term">
      <g v-for="(s, i) in leer" :key="`l${i}`" :class="['stueck', { 'stueck--atmet': s.hl, 'stueck--x-weg': phase === 'einsetzen' && s.x }]">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op', hl: s.hl }]">{{ s.t }}</text>
      </g>
      <g v-if="phase === 'einsetzen'">
        <text :x="xPlatz.mitte" y="99" text-anchor="middle" class="t hl stueck--zahl-neu">{{ maschine.x }}</text>
      </g>
    </g>

    <!-- rechnen: Zahlen im Term, der Term leuchtet kurz -->
    <g v-else-if="phase === 'rechnen'" class="term">
      <g v-for="(s, i) in voll" :key="`v${i}`" class="stueck stueck--leuchtet">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op' }]">{{ s.t }}</text>
      </g>
    </g>

    <!-- mal: der Malteil wird eingerahmt, das Zwischenergebnis rutscht darunter -->
    <g v-else-if="phase === 'mal'" class="term">
      <g v-for="(s, i) in voll" :key="`m${i}`" class="stueck">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op' && !s.hl, hl: s.hl }]">{{ s.t }}</text>
      </g>
      <path :d="`M${malKlammer.von} 116 H${malKlammer.bis}`" class="klammer" />
    </g>

    <!-- rest: der Malteil wird zur Zwischenzahl, dann kommt das Ergebnis -->
    <g v-else-if="phase === 'rest'" class="term">
      <g v-for="(s, i) in vorher" :key="`a${i}`" class="stueck stueck--verschwindet">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op' && !s.hl, hl: s.hl }]">{{ s.t }}</text>
      </g>
      <g v-for="(s, i) in rest" :key="`n${i}`" class="stueck stueck--erscheint">
        <text :x="s.mitte" y="99" text-anchor="middle" :class="['t', { op: s.art === 'op', hl: s.hl }]">{{ s.t }}</text>
      </g>
    </g>

    <text v-if="phase === 'mal'" x="250" y="160" text-anchor="middle" class="unten">{{ zwischen }}</text>

    <!-- die fliegende Zahl -->
    <text v-if="phase === 'einsetzen'" x="84" y="99" text-anchor="middle" class="flug" :style="{ '--dx': `${dx - 28}px` }">{{ maschine.x }}</text>

    <path d="M354 88 H386 M377 79 L386 88 L377 97" class="pfeil pfeil--aus" />

    <!-- Ausgang -->
    <rect x="390" y="56" width="104" height="64" rx="14" class="aus" />
    <text v-if="ausgabe === '?' || !ruhig" x="442" y="100" text-anchor="middle" class="aus__text" :class="{ 'aus__text--frage': ausgabe !== '?' }">?</text>
    <text v-if="ausgabe !== '?'" x="442" y="100" text-anchor="middle" class="aus__text aus__text--da">{{ ausgabe }}</text>

    <!-- hält die Karte so lange offen, bis die Bewegung gesehen werden konnte -->
    <rect v-if="!ruhig" x="0" y="0" width="1" height="1" class="halten" :style="{ '--ende': `${ende}s` }" />
  </svg>
</template>

<style scoped>
.masch { width: 420px; max-width: 100%; height: auto; display: block; overflow: visible; }
.ein { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.ein__x { fill: var(--aufg-gold-text); font-size: 26px; font-weight: 800; font-family: inherit; }
.ein__zahl { fill: var(--aufg-gold-text); font-size: 34px; font-weight: 800; font-family: inherit; }
.kasten { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.t { fill: var(--aufg-frage-text); font-size: 36px; font-weight: 800; font-family: inherit; }
.t.op { fill: var(--aufg-gold-rand); }
.t.hl { fill: var(--aufg-gold-text); }
.aus { fill: var(--aufg-antwort-a-2); stroke: var(--aufg-antwort-a-kante); stroke-width: 3; }
.aus__text { fill: var(--aufg-frage-text); font-size: 40px; font-weight: 800; font-family: inherit; }
.pfeil { fill: none; stroke: var(--aufg-gold-rand); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.klammer { stroke: var(--aufg-gold-text); stroke-width: 4; stroke-linecap: round; fill: none; }
.unten { fill: var(--aufg-gold-text); font-size: 28px; font-weight: 800; font-family: inherit; }
.flug { fill: var(--aufg-gold-text); font-size: 34px; font-weight: 800; font-family: inherit; }
.halten { opacity: 0; }
.stueck { transform-box: fill-box; transform-origin: center; }
.masch--ruhig .aus__text--frage { display: none; }
.masch--rechnen .aus__text--frage, .masch--rest .aus__text--frage { animation: weg 0.4s ease-in 1.8s both; }

/* Zeitleiste: alles mit weichem Ein- und Ausklingen, nichts springt */
.masch--platzhalter .stueck--atmet { transform-box: fill-box; transform-origin: center; animation: atmen 1.1s ease-in-out 0.4s 2; }

.masch--einsetzen .ein__zahl--leer { animation: ghost 0.5s ease-in-out 0.5s both; }
.masch--einsetzen .flug { transform-box: fill-box; transform-origin: center; animation: fliegen 1.1s cubic-bezier(0.45, 0, 0.25, 1) 0.6s both; }
.masch--einsetzen .stueck--x-weg { transform-box: fill-box; transform-origin: center; animation: weg 0.35s ease-in 1.45s both; }
.masch--einsetzen .stueck--zahl-neu { transform-box: fill-box; transform-origin: center; animation: ankommen 0.45s ease-out 1.5s both; }

.masch--rechnen .stueck--leuchtet { animation: leuchten 0.9s ease-in-out 0.5s both; }
.masch--rechnen .pfeil--aus, .masch--rest .pfeil--aus { stroke-dasharray: 60; animation: zeichnen 0.5s ease-out 1.5s both; }
.masch--rechnen .aus__text--da, .masch--rest .aus__text--da { transform-box: fill-box; transform-origin: center; animation: ankommen 0.7s ease-out 1.9s both; }

.masch--mal .klammer { stroke-dasharray: 160; animation: zeichnen 0.6s ease-out 0.6s both; }
.masch--mal .unten { animation: rutschen 0.7s ease-out 1.4s both; }

.masch--rest .stueck--verschwindet { animation: weg 0.5s ease-in-out 0.6s both; }
.masch--rest .stueck--erscheint { animation: ein 0.6s ease-out 0.9s both; }

.halten { animation: halten var(--ende, 2s) linear both; }

.masch--ruhig *, .masch--ruhig .flug { animation: none !important; }
.masch--ruhig .flug { display: none; }
@keyframes halten { from { opacity: 0.001; } to { opacity: 0; } }
@keyframes atmen { 50% { transform: scale(1.22); } }
@keyframes fliegen {
  0% { transform: translate(0, 0) scale(1); opacity: 1; }
  15% { transform: translate(0, -6px) scale(1.2); opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translate(var(--dx), 0) scale(1); opacity: 0; }
}
@keyframes ghost { to { opacity: 0.25; } }
@keyframes weg { to { opacity: 0; transform: scale(0.8); } }
@keyframes ankommen { from { opacity: 0; transform: scale(0.7); } }
@keyframes ein { from { opacity: 0; } }
@keyframes leuchten { 50% { opacity: 0.55; } }
@keyframes zeichnen { from { stroke-dashoffset: 160; } to { stroke-dashoffset: 0; } }
@keyframes rutschen { from { opacity: 0; transform: translateY(-16px); } }
@media (prefers-reduced-motion: reduce) { .masch * { animation: none !important; } .flug { display: none; } }
</style>
