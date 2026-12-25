<script setup lang="ts">
/* Die Formeln mit Minus als Bild. «streifen»: Rechteck L+b lang und L−b breit, der Streifen am Ende wandert an die lange Seite, eine Ecke fehlt.
   «ecke»: Vom Quadrat mit der Seite L kommen zwei Streifen weg, die Ecke gehört zu beiden. Die Zeichnung ist immer gleich gross. */
import { computed } from 'vue'
import type { FormelBilder } from '../../api/lernenSek2L5Formeln'

const props = defineProps<{ bild: FormelBilder; still?: boolean; /** Der Streifen lässt sich ziehen, die Streifen lassen sich antippen */ aktiv?: boolean; ueber?: string | null; inHand?: boolean }>()
const emit = defineEmits<{ greif: [e: PointerEvent]; ziel: [ort: string]; weg: [i: number] }>()
const X0 = 112, Y0 = 40, N = 190, W = 380, H = 240
const w = computed(() => 26 + 5 * props.bild.b)
const rest = computed(() => N - w.value)
const kurz = computed(() => `${props.bild.L}−${props.bild.b}`)
const s = computed(() => (props.bild.art === 'streifen' ? props.bild : null))
const e = computed(() => (props.bild.art === 'ecke' ? props.bild : null))
/** Der Streifen dreht sich um seine Mitte an den neuen Ort */
const streifenOrt = computed(() => {
  const o = s.value?.ort
  return o === 'unten' ? `translate(${X0 + rest.value / 2}px, ${Y0 + N - w.value / 2}px) rotate(90deg)` : `translate(${o === 'links' ? X0 - w.value / 2 : X0 + N + w.value / 2}px, ${Y0 + rest.value / 2}px) rotate(0deg)`
})
const zielen = computed(() => (props.aktiv && s.value ? [{ ort: 'links', name: 'An die kurze Seite', x: X0 - w.value, y: Y0, b: w.value, h: rest.value }, { ort: 'unten', name: 'An die lange Seite', x: X0, y: Y0 + rest.value, b: rest.value, h: w.value }].filter((z) => z.ort !== s.value!.ort) : []))
const amRand = computed(() => (props.aktiv || s.value?.ort === 'links' ? 28 : X0 - 40))
const teile = computed(() => [{ i: 0, x: X0 + rest.value, y: Y0, b: w.value, h: rest.value, name: 'Erster Streifen' }, { i: 1, x: X0, y: Y0 + rest.value, b: rest.value, h: w.value, name: 'Zweiter Streifen' }])
const eckeWeg = computed(() => (e.value ? e.value.weg.filter((x) => x).length : 0))
const nimm = (i: number) => { if (props.aktiv) emit('weg', i) }
</script>

<template>
  <div class="fo" :class="{ 'fo--still': still }">
    <p v-if="bild.term || bild.wert" class="fo__kopf"><b v-if="bild.term" class="fo__term">{{ bild.term }}</b><span v-if="bild.wert" class="fo__wert">{{ bild.wert }}</span></p>
    <svg class="fo__bild" :viewBox="`0 0 ${W} ${H}`">
      <template v-if="s">
        <rect class="fo__gross" :x="X0" :y="Y0" :width="N" :height="rest" />
        <g v-if="s.ort === 'unten'" class="fo__fehlt"><rect :x="X0 + rest" :y="Y0 + rest" :width="w" :height="w" /><text v-if="s.ecke" :key="s.ecke" class="fo__text" :x="X0 + rest + w / 2" :y="Y0 + rest + w / 2">{{ s.ecke }}</text></g>
        <rect v-for="z in zielen" :key="z.ort" class="fo__ziel" :class="{ 'fo__ziel--ueber': ueber === z.ort }" :x="z.x" :y="z.y" :width="z.b" :height="z.h" :data-ziel="z.ort" role="button" tabindex="0" :aria-label="z.name" @click="emit('ziel', z.ort)" @keydown.enter="emit('ziel', z.ort)" />
        <g class="fo__streifen" :class="{ 'fo__streifen--aktiv': aktiv, 'fo__streifen--fort': inHand }" :style="{ transform: streifenOrt }" @pointerdown="aktiv && emit('greif', $event)"><rect :x="-w / 2" :y="-rest / 2" :width="w" :height="rest" /></g>
        <text class="fo__mass" :x="X0 + N / 2" :y="20">{{ s.L }}</text>
        <text v-if="s.ort !== 'unten'" class="fo__mass" :x="s.ort === 'ende' ? X0 + N + w / 2 : X0 - w / 2" :y="20">{{ s.b }}</text>
        <text class="fo__mass" :x="amRand" :y="Y0 + rest / 2">{{ kurz }}</text>
        <text v-if="s.ort === 'unten'" class="fo__mass" :x="amRand" :y="Y0 + N - w / 2">{{ s.b }}</text>
      </template>
      <template v-else-if="e">
        <rect class="fo__gross" :x="X0" :y="Y0" :width="rest" :height="rest" />
        <rect v-for="t in teile" :key="t.i" class="fo__rand" :class="{ 'fo__rand--weg': e.weg[t.i], 'fo__rand--aktiv': aktiv && !e.weg[t.i] }" :x="t.x" :y="t.y" :width="t.b" :height="t.h" :role="aktiv ? 'button' : undefined" :tabindex="aktiv ? 0 : undefined" :aria-label="aktiv ? t.name : undefined" @click="nimm(t.i)" @keydown.enter="nimm(t.i)" />
        <rect class="fo__ecke" :class="{ 'fo__ecke--weg': eckeWeg === 1, 'fo__ecke--doppelt': eckeWeg === 2 && !e.zurueck, 'fo__ecke--da': e.zurueck }" :x="X0 + rest" :y="Y0 + rest" :width="w" :height="w" @click="nimm(e.weg[0] ? 1 : 0)" />
        <text v-if="eckeWeg === 2" :key="String(e.zurueck)" class="fo__text" :x="X0 + rest + w / 2" :y="Y0 + rest + w / 2">{{ e.zurueck ? e.b * e.b : '?' }}</text>
        <text class="fo__mass" :x="X0 + rest / 2" :y="20">{{ kurz }}</text>
        <text class="fo__mass" :x="X0 + rest + w / 2" :y="20">{{ e.b }}</text>
        <path class="fo__klammer" :d="`M${X0 - 12} ${Y0} h-8 v${N} h8`" />
        <text class="fo__mass" :x="X0 - 44" :y="Y0 + N / 2">{{ e.L }}</text>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.fo { display: grid; justify-items: center; gap: 6px; width: 100%; }
.fo__kopf { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 16px; margin: 0; }
.fo__term { font-size: var(--ff-term, 24px); line-height: 1.3; color: var(--aufg-frage-text); }
.fo__wert { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: var(--ff-wert, 18px); line-height: 1.6; font-weight: 800; color: var(--aufg-gold-text); }
.fo__bild { display: block; width: min(100%, 420px * var(--kr-mass, 1), var(--ff-hoch, 262px) * 380 / 240); height: auto; overflow: visible; user-select: none; -webkit-user-select: none; }
.fo__bild rect { stroke: var(--aufg-frage-text); stroke-width: 3; transition: x 0.4s, y 0.4s, width 0.4s, height 0.4s, fill-opacity 0.4s; }
.fo__gross { fill: color-mix(in srgb, var(--aufg-antwort-a-1) 42%, var(--aufg-karte)); }
.fo__streifen { transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1); }
.fo__streifen rect, .fo__rand { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 62%, var(--aufg-karte)); }
.fo__streifen--aktiv { cursor: grab; touch-action: none; }
.fo__streifen--fort { opacity: 0.3; }
.fo__bild .fo__fehlt rect { fill: var(--aufg-antwort-c-1); fill-opacity: 0.18; stroke-dasharray: 7 6; }
.fo__bild .fo__ziel { fill: var(--aufg-gold-1); fill-opacity: 0.08; stroke: var(--aufg-gold-1); stroke-dasharray: 8 6; cursor: pointer; }
.fo__bild .fo__ziel--ueber, .fo__bild .fo__ziel:hover { fill-opacity: 0.3; }
.fo__ziel:focus-visible, .fo__rand:focus-visible { outline: none; stroke-width: 5; }
.fo__rand--aktiv { cursor: pointer; }
.fo__bild .fo__rand--aktiv:hover { fill-opacity: 0.75; }
.fo__bild .fo__rand--weg, .fo__bild .fo__ecke--weg { fill-opacity: 0.06; stroke-dasharray: 8 6; }
.fo__ecke { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 62%, var(--aufg-karte)); }
.fo__bild .fo__ecke--doppelt { fill: var(--aufg-gold-1); fill-opacity: 0.18; stroke: var(--aufg-gold-1); stroke-width: 5; }
.fo__ecke--da { fill: color-mix(in srgb, var(--aufg-antwort-c-1) 58%, var(--aufg-karte)); }
.fo__klammer { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
.fo__bild text { text-anchor: middle; dominant-baseline: central; font-weight: 800; fill: var(--aufg-frage-text); pointer-events: none; }
.fo__text { font-size: 25px; animation: fo-steigt 0.5s 0.3s cubic-bezier(0.2, 0.9, 0.3, 1.2) backwards; }
.fo__mass { font-size: 25px; }
.fo--still .fo__text { animation: none; }
@keyframes fo-steigt { from { opacity: 0; transform: translateY(14px); } }
@media print { .fo__bild rect { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) { .fo__bild { --ff-hoch: 200px; } .fo__mass, .fo__text { font-size: 27px; } .fo__term { font-size: 20px; } .fo__wert { font-size: 16px; } }
@media (prefers-reduced-motion: reduce) { .fo__bild rect, .fo__streifen, .fo__bild text { transition: none; animation: none; } }
</style>
