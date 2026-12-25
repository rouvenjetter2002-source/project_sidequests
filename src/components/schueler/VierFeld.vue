<script setup lang="ts">
/* Klammer mal Klammer: Rechteck aus vier Feldern, Seiten am Rand angeschrieben. Felder, die abgezogen werden, sind gestrichelt.
   Die Zeichnung ist immer gleich gross. «legen»: Karten lassen sich in die Felder ziehen (data-ziel) oder antippen. */
import { computed } from 'vue'
import type { FelderBild } from '../../api/felder'

const props = defineProps<{ bild: FelderBild; /** Nach der Antwort steht das in den Feldern */ dann?: string[]; fertig?: boolean; still?: boolean; legen?: boolean; ueber?: string | null; klein?: boolean }>()
const emit = defineEmits<{ feld: [i: number]; greif: [e: PointerEvent, i: number] }>()
/** L ist auf beiden Seiten gleich lang gezeichnet, und eine grössere Zahl ist immer länger als eine kleinere */
const X0 = 58, Y0 = 40, LANG = 150, W = 380, H = 326
/** Mit einer Zahl für L ist das Bild massstäblich: So viel Platz hat eine Länge von 1 */
const EINS = computed(() => (props.bild.n ? 284 / ((props.bild.k ?? 1) * Math.max(8, props.bild.n) + Math.abs(props.bild.p)) : 0))
const gross = computed(() => (props.bild.n ? props.bild.n * (props.bild.k ?? 1) * EINS.value : LANG))
const amL = computed(() => (props.bild.n ? String(props.bild.n * (props.bild.k ?? 1)) : `${props.bild.k ?? ''}${props.bild.L}`))
const stueckLang = (k: number) => (props.bild.n ? Math.abs(k) * EINS.value : 50 + Math.min(12, Math.abs(k)) * 7)
const w2 = computed(() => stueckLang(props.bild.p))
const h2 = computed(() => stueckLang(props.bild.q))
const orte = computed(() => { const g = gross.value; return [[X0, Y0, g, g], [X0 + g, Y0, w2.value, g], [X0, Y0 + g, g, h2.value], [X0 + g, Y0 + g, w2.value, h2.value]] })
const texte = computed(() => (props.fertig && props.dann ? props.dann : props.bild.felder ?? ['', '', '', '']))
const minus = (i: number) => (props.bild.p < 0 && i % 2 === 1) || (props.bild.q < 0 && i > 1)
const blass = (i: number) => !!props.bild.hell && !props.bild.hell.includes(i)
const am = (n: 'p' | 'q') => (props.bild.ohneSeiten || props.bild.ohneZahl === n ? '?' : String(props.bild[n]).replace('-', '−'))
</script>

<template>
  <div class="vf" :class="{ 'vf--still': still, 'vf--klein': klein, 'vf--zahlen': bild.n }">
    <p v-if="bild.term || bild.wert" class="vf__kopf"><b v-if="bild.term" class="vf__term">{{ bild.term }}</b><span v-if="bild.wert" class="vf__wert">{{ bild.wert }}</span></p>
    <svg class="vf__bild" :viewBox="klein ? '-30 -24 376 352' : `0 0 ${W} ${H}`">
      <g v-for="([x, y, w, h], i) in orte" :key="i" class="vf__feld" :class="[`vf__feld--${i}`, { 'vf__feld--minus': minus(i), 'vf__feld--blass': blass(i), 'vf__feld--legen': legen, 'vf__feld--ueber': legen && ueber === String(i) }]" :data-ziel="legen ? i : undefined" :role="legen ? 'button' : undefined" :tabindex="legen ? 0 : undefined" :aria-label="legen ? `Feld ${i + 1}, ${i % 2 ? am('p') : amL} lang und ${i > 1 ? am('q') : amL} breit` : undefined" @click="legen && emit('feld', i)" @keydown.enter="legen && emit('feld', i)" @pointerdown="legen && texte[i] && emit('greif', $event, i)">
        <rect :x="x" :y="y" :width="w" :height="h" />
        <text v-if="texte[i]" :key="texte[i]" class="vf__text" :class="{ 'vf__text--neu': fertig && dann && dann[i] !== bild.felder?.[i], 'vf__text--frage': texte[i] === '?' }" :x="x + w / 2" :y="y + h / 2">{{ texte[i] }}</text>
      </g>
      <text class="vf__mass" :x="X0 + gross / 2" :y="klein ? 6 : 20">{{ amL }}</text>
      <text class="vf__mass" :x="X0 + gross + w2 / 2" :y="klein ? 6 : 20">{{ am('p') }}</text>
      <text class="vf__mass" :x="klein ? 12 : 28" :y="Y0 + gross / 2">{{ amL }}</text>
      <text class="vf__mass" :x="klein ? 12 : 28" :y="Y0 + gross + h2 / 2">{{ am('q') }}</text>
    </svg>
  </div>
</template>

<style scoped>
.vf { display: grid; justify-items: center; gap: 6px; width: 100%; }
.vf__kopf { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 16px; margin: 0; }
.vf__term { font-size: var(--ff-term, 24px); line-height: 1.3; color: var(--aufg-frage-text); }
.vf__wert { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: var(--ff-wert, 18px); line-height: 1.6; font-weight: 800; color: var(--aufg-gold-text); }
.vf__bild { display: block; width: min(100%, 380px * var(--kr-mass, 1), var(--ff-hoch, 270px) * 380 / 326); height: auto; overflow: visible; user-select: none; -webkit-user-select: none; }
.vf--klein .vf__bild { width: 100%; }
.vf__feld rect { stroke: var(--aufg-frage-text); stroke-width: 3; transition: x 0.3s, y 0.3s, width 0.3s, height 0.3s, opacity 0.3s; }
.vf__feld text, .vf__mass { transition: x 0.3s, y 0.3s, opacity 0.3s; }
.vf__feld--0 rect { fill: color-mix(in srgb, var(--aufg-antwort-a-1) 42%, var(--aufg-karte)); }
.vf__feld--1 rect, .vf__feld--2 rect { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 62%, var(--aufg-karte)); }
.vf__feld--3 rect { fill: color-mix(in srgb, var(--aufg-antwort-c-1) 58%, var(--aufg-karte)); }
.vf__feld--minus rect { fill-opacity: 0.35; stroke-dasharray: 8 6; }
.vf__feld--blass { opacity: 0.32; }
.vf__feld--legen { cursor: pointer; touch-action: none; }
.vf__feld--legen:focus-visible { outline: none; }
.vf__feld--legen:focus-visible rect, .vf__feld--ueber rect { stroke: var(--aufg-gold-1); stroke-width: 5; }
.vf__bild text { text-anchor: middle; dominant-baseline: central; font-weight: 800; fill: var(--aufg-frage-text); pointer-events: none; }
.vf__text { font-size: 32px; }
.vf__bild .vf__text--frage { fill: var(--aufg-gold-text); font-size: 38px; }
.vf__text--neu { animation: vf-steigt 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
.vf__mass { font-size: 28px; }
.vf--zahlen .vf__text, .vf--zahlen .vf__mass { font-size: 22px; }
.vf--klein .vf__mass { font-size: 44px; }
.vf--klein .vf__text { font-size: 42px; }
@keyframes vf-steigt { from { opacity: 0; transform: translateY(16px); } }
@media print { .vf__feld rect { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) { .vf__bild { --ff-hoch: 214px; } .vf__text { font-size: 34px; } .vf__mass { font-size: 32px; } .vf--zahlen .vf__text, .vf--zahlen .vf__mass { font-size: 25px; } .vf--klein .vf__mass, .vf--klein .vf__text { font-size: 52px; } .vf__term { font-size: 20px; } .vf__wert { font-size: 16px; } }
@media (prefers-reduced-motion: reduce) { .vf__feld rect, .vf__bild text { transition: none; animation: none; } }
</style>
