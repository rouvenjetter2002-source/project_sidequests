<script lang="ts">
/* Gemeinsamer Zähler für alle Bilder, damit jede Zeichnung ihren eigenen Ausschnitt hat (im «setup» wäre er für jedes Bild neu bei 0) */
let zaehler = 0
export function naechsteBildNummer() { return ++zaehler }
</script>

<script setup lang="ts">
/* Schachteln, die mit «n» beschriftet sind, mit bunten Stiften.
   - «schild»: eine Angabe wie «n = 4», einmal unter allen Schachteln.
   - «offen» + «stifte»: die Schachteln sind offen, in jeder stehen so viele Stifte (sie blenden nacheinander ein).
   - «lose»: einzelne Stifte oberhalb der Schachteln.
   - «verteilen»: alle Stifte (Schachteln mal «stifte») liegen zuerst lose oben. Sobald «verteilt» gilt, fliegen sie reihum in die Schachteln.
   Danach bewegt sich nichts mehr. */
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  anzahl: number
  schild?: string
  stifte?: number
  offen?: boolean
  lose?: number
  still?: boolean
  klein?: boolean
  verteilen?: boolean
  verteilt?: boolean
  /** Einzelne Stifte fliegen von oben herein und nach oben wieder weg (statt einfach zu erscheinen) */
  flug?: boolean
  /** Platz für so viele einzelne Stifte freihalten, damit das Bild nicht springt, wenn sie erscheinen */
  reserviere?: number
  /** Nur die ersten so vielen Schachteln sind mit Stiften gefüllt (die Stifte fallen mit «flug» hinein) */
  gefuellt?: number
  /** So viele Stifte werden aus der letzten Schachtel genommen (sie fliegen mit «flug» nach oben weg) */
  weg?: number
  /** Die ersten so vielen Schachteln sind hervorgehoben */
  markiert?: number
}>(), { markiert: 0, stifte: 0, offen: false, lose: 0, still: false, klein: false, verteilen: false, verteilt: false, flug: false, reserviere: 0, gefuellt: undefined, weg: 0 })

/** Jede Zeichnung braucht ihren eigenen Ausschnitt (sonst nimmt der Browser den der ersten Zeichnung) */
const clipId = `sb-oberhalb-${naechsteBildNummer()}`
const K = computed(() => Math.max(1, Math.min(props.anzahl, 6)))
const B = 200
const S = computed(() => (props.stifte > 9 ? Math.max(8, 110 / (props.stifte - 1)) : 14))
const PRO_REIHE = 12
const farben = ['a', 'b', 'c', 'd', 'e']
const nLose = computed(() => (props.verteilen ? K.value * props.stifte : props.lose))
const reihen = computed(() => (nLose.value > 0 ? Math.ceil(nLose.value / PRO_REIHE) : 0))
/** Gleichmässig auf die Reihen verteilen (zum Beispiel 18 = 9 + 9) */
const proReihe = computed(() => (reihen.value ? Math.ceil(nLose.value / reihen.value) : 0))
const bandReihen = computed(() => Math.max(reihen.value, props.reserviere > 0 ? Math.ceil(props.reserviere / PRO_REIHE) : 0))
/** Stehen Stifte in den Schachteln, ragen sie über den Rand. Die losen Stifte brauchen dann mehr Abstand nach oben. */
const extra = computed(() => (bandReihen.value && (props.stifte > 0 || props.verteilen) ? 50 : 0))
const band = computed(() => (bandReihen.value ? bandReihen.value * 130 - 100 + extra.value : 0))
const breite = computed(() => Math.max(K.value * B, proReihe.value * 22 + 40))
const cx = (i: number) => (breite.value - K.value * B) / 2 + i * B + B / 2
const hoehe = computed(() => (props.schild ? 346 : 292) + band.value)
const rimY = computed(() => band.value + 146)
const zeigeOffen = computed(() => props.offen || props.verteilen)

const losePos = (i: number) => {
  const r = Math.floor(i / proReihe.value)
  const inReihe = Math.min(proReihe.value, nLose.value - r * proReihe.value)
  /* Die unterste Reihe liegt knapp über den Schachteln */
  return { x: breite.value / 2 + ((i % proReihe.value) - (inReihe - 1) / 2) * 22, y: band.value - extra.value - 20 - (reihen.value - 1 - r) * 130 }
}

/** Stifte, die in den Schachteln stehen oder dorthin fliegen */
const imKasten = computed(() => {
  const l: { key: string; box: { x: number; y: number }; lose: { x: number; y: number }; wait: number; farbe: string }[] = []
  if (!zeigeOffen.value) return l
  for (let j = 0; j < props.stifte; j++) for (let b = 0; b < K.value; b++) {
    if (props.gefuellt !== undefined && b >= props.gefuellt) continue
    if (props.weg > 0 && b === K.value - 1 && j >= props.stifte - props.weg) continue
    const g = j * K.value + b
    l.push({
      key: `${b}-${j}`,
      box: { x: cx(b) + (j - (props.stifte - 1) / 2) * S.value, y: band.value + 60 },
      lose: props.verteilen ? losePos(g) : { x: 0, y: 0 },
      wait: props.gefuellt !== undefined || props.weg > 0 ? j * 0.1 : g * 0.12,
      farbe: farben[j % farben.length],
    })
  }
  return l
})
/** Einzelne Stifte oberhalb (nicht im «verteilen»-Modus) */
const einzeln = computed(() => (props.verteilen ? [] : Array.from({ length: props.lose }, (_, i) => ({ key: i, ...losePos(i), farbe: farben[i % farben.length] }))))
const stil = (s: (typeof imKasten.value)[number]) => {
  if (props.verteilen && !props.verteilt) return { transform: `translate(${s.lose.x}px, ${s.lose.y}px) scale(0.8)`, transitionDelay: '0s' }
  return { transform: `translate(${s.box.x}px, ${s.box.y}px) scale(1)`, transitionDelay: `${s.wait}s` }
}
</script>

<template>
  <svg class="sb" :class="{ 'sb--still': still, 'sb--klein': klein }" :style="{ '--k': Math.min(K, 4) }" :viewBox="`0 0 ${breite} ${hoehe}`" role="img" :aria-label="`${K} Schachtel${K > 1 ? 'n' : ''} mit je n Stiften`">
    <defs><clipPath :id="clipId"><rect x="-1000" y="-1000" width="4000" :height="1000 + rimY" /></clipPath></defs>
    <TransitionGroup tag="g" name="sbl" :css="flug" :appear="flug">
      <g v-for="(l, i) in einzeln" :key="`l${l.key}`" class="sb__einzeln" :style="{ transitionDelay: `${i * 0.12}s` }" :transform="`translate(${l.x} ${l.y}) scale(0.8)`">
        <rect x="-6" y="22" width="12" height="126" rx="2" :class="`sb__holz sb__holz--${l.farbe}`" />
        <polygon points="-6,22 6,22 0,0" class="sb__spitze" />
        <polygon points="-2.5,10 2.5,10 0,0" class="sb__mine" />
      </g>
    </TransitionGroup>
    <g :clip-path="`url(#${clipId})`">
      <TransitionGroup tag="g" name="sbf" move-class="sbf-nomove" :css="flug" :appear="flug">
        <g v-for="s in imKasten" :key="s.key" class="sb__p" :style="stil(s)">
          <g class="sb__stift-in" :style="{ animationDelay: verteilen ? '0s' : `${s.wait}s` }">
            <rect x="-6" y="22" width="12" height="126" rx="2" :class="`sb__holz sb__holz--${s.farbe}`" />
            <polygon points="-6,22 6,22 0,0" class="sb__spitze" />
            <polygon points="-2.5,10 2.5,10 0,0" class="sb__mine" />
          </g>
        </g>
      </TransitionGroup>
    </g>
    <g :transform="`translate(0 ${band})`">
      <g v-for="i in K" :key="`k${i}`">
        <rect v-if="!zeigeOffen" :x="cx(i - 1) - 78" y="112" width="156" height="34" rx="9" class="sb__rand" />
        <rect :x="cx(i - 1) - 70" y="146" width="140" height="110" rx="12" class="sb__box" :class="{ 'sb__box--an': i <= markiert }" />
        <text :x="cx(i - 1)" y="216" text-anchor="middle" class="sb__n">n</text>
      </g>
      <g v-if="schild">
        <rect :x="breite / 2 - 78" y="282" width="156" height="54" rx="27" class="sb__pille" />
        <text :x="breite / 2" y="319" text-anchor="middle" class="sb__schild">{{ schild }}</text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.sb { display: block; width: 100%; max-width: calc(var(--k, 1) * 230px); max-height: 280px; height: auto; margin: 0 auto; overflow: visible; }
.sb__rand, .sb__box { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 4; }
.sb__box--an { stroke: var(--aufg-antwort-a-1); stroke-width: 6; }
.sb__n { fill: var(--aufg-gold-text); font-size: 78px; font-weight: 800; }
.sb__pille { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-rand); stroke-width: 3; }
.sb__schild { fill: var(--aufg-frage-text); font-size: 38px; font-weight: 800; }
.sb__p { transition: transform 0.85s ease-in-out; transform-origin: 0 0; }
.sb__stift-in { animation: stift-fall 0.4s ease-out both; }
.sb__holz { stroke: rgba(0, 0, 0, 0.35); stroke-width: 1.5; }
.sb__holz--a { fill: var(--aufg-antwort-a-1); }
.sb__holz--b { fill: var(--aufg-antwort-b-1); }
.sb__holz--c { fill: var(--aufg-antwort-c-1); }
.sb__holz--d { fill: var(--aufg-antwort-d-1); }
.sb__holz--e { fill: var(--aufg-antwort-e-1); }
.sb__spitze { fill: #f2d6a8; }
.sb__mine { fill: #3a3a45; }
.sb--klein { max-height: 250px; }
.sb--still .sb__p { transition: none; }
.sb--still .sb__stift-in { animation: none; }
/* Einzelne Stifte: fallen von oben herein, beim Wegnehmen fliegen sie nach oben davon (CSS «translate» zählt zusätzlich zum SVG-Attribut) */
.sbl-enter-active { transition: translate 0.75s cubic-bezier(0.2, 0.9, 0.3, 1.1), opacity 0.35s ease-out; }
.sbl-leave-active { transition: translate 0.6s ease-in, opacity 0.5s ease-in; }
.sbf-nomove { transition: none; }
.sbf-enter-active { transition: translate 0.7s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.3s ease-out; }
.sbf-leave-active { transition: translate 0.6s ease-in, opacity 0.5s ease-in; }
.sbf-enter-from, .sbf-leave-to { translate: 0 -260px; opacity: 0; }
.sbl-enter-from, .sbl-leave-to { translate: 0 -220px; opacity: 0; }
@keyframes stift-fall { from { opacity: 0; } to { opacity: 1; } }
@media (max-width: 760px) { .sb--klein { max-height: 170px; } }
@media (prefers-reduced-motion: reduce) { .sbl-enter-active, .sbl-leave-active, .sbf-enter-active, .sbf-leave-active { transition: none; } .sb__p { transition: none; } .sb__stift-in { animation: none; } }
</style>
