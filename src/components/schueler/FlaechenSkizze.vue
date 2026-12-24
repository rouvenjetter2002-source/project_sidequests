<script setup lang="ts">
/* Umriss einer Figur mit Längen an den Seiten (Daten: FSkizze in flaechenFigur.ts), auf Wunsch mit Gitter.
   Mit «schneidbar» meldet das Bild, wo der Finger durch die Figur zieht. */
import { computed, ref } from 'vue'
import { rechterWinkel, schriftOrt, type FSkizze, type Z } from '../../api/flaechenFigur'

const props = defineProps<{ skizze: FSkizze; netz?: boolean; schneidbar?: boolean; alt?: string }>()
const emit = defineEmits<{ start: [p: Z]; bewegt: [p: Z]; ende: [] }>()
const RX = 66, RY = 40
const b = computed(() => Math.max(...props.skizze.ecken.map((p) => p[0]))), h = computed(() => Math.max(...props.skizze.ecken.map((p) => p[1])))
/** Pixel pro Einheit */
const k = computed(() => Math.min(40, 330 / b.value, 230 / h.value))
const breite = computed(() => b.value * k.value + 2 * RX)
const punkte = computed(() => props.skizze.ecken.map(([x, y]) => `${x * k.value},${y * k.value}`).join(' '))
const linien = computed(() => (props.netz ? [...Array.from({ length: b.value - 1 }, (_, i) => `M${(i + 1) * k.value} 0V${h.value * k.value}`), ...Array.from({ length: h.value - 1 }, (_, i) => `M0 ${(i + 1) * k.value}H${b.value * k.value}`)].join('') : ''))
const schrift = computed(() => props.skizze.lab.map(([i, t]) => ({ t, p: schriftOrt(props.skizze.ecken, i, k.value) })))
const winkel = computed(() => { const e = props.skizze.ecken, i = props.skizze.recht, n = e.length, m = (p: Z): Z => [p[0] * k.value, p[1] * k.value]; return i === undefined ? '' : rechterWinkel(m(e[i]), m(e[(i + 1) % n]), m(e[(i + n - 1) % n]), 20) })
/** Die Länge steht am Ende der Linie, ausserhalb der Figur: rechts von der waagrechten, über der senkrechten */
const staebe = computed(() => (props.skizze.staebe ?? []).map(({ a, b: e, t }) => { const n = k.value, quer = a[1] === e[1]; return { t, d: `M${a[0] * n} ${a[1] * n}L${e[0] * n} ${e[1] * n}`, x: quer ? e[0] * n + 36 : a[0] * n, y: quer ? a[1] * n + 6 : a[1] * n - 12 } }))
const kennung = `fk-${Math.random().toString(36).slice(2)}`

const svg = ref<SVGSVGElement | null>(null), zieht = ref(false)
function stelle(e: PointerEvent): Z { const r = svg.value!.getBoundingClientRect(), f = breite.value / r.width; return [((e.clientX - r.left) * f - RX) / k.value, ((e.clientY - r.top) * f - RY) / k.value] }
function greif(e: PointerEvent) { if (!props.schneidbar || (e.pointerType === 'mouse' && e.button !== 0)) return; zieht.value = true; svg.value?.setPointerCapture?.(e.pointerId); emit('start', stelle(e)) }
function schieb(e: PointerEvent) { if (zieht.value) emit('bewegt', stelle(e)) }
function los() { if (zieht.value) { zieht.value = false; emit('ende') } }
</script>

<template>
  <svg ref="svg" class="fk" :class="{ 'fk--lebt': schneidbar }" :viewBox="`${-RX} ${-RY} ${breite} ${h * k + 2 * RY}`" :style="{ '--b': breite }" role="img" :aria-label="alt ?? 'Figur mit Längen an den Seiten'" @pointerdown="greif" @pointermove="schieb" @pointerup="los" @pointercancel="los">
    <clipPath :id="kennung"><polygon :points="punkte" /></clipPath>
    <polygon :points="punkte" class="fk-innen" /><path v-if="netz" :d="linien" class="fk-netz" :clip-path="`url(#${kennung})`" /><polygon :points="punkte" class="fk-rand" />
    <path v-if="winkel" :d="winkel" class="fk-winkel" />
    <g v-for="(q, i) in staebe" :key="`q${i}`"><path :d="q.d" class="fk-stab" /><text :x="q.x" :y="q.y">{{ q.t }}</text></g>
    <slot :k="k" />
    <text v-for="s in schrift" :key="s.t + s.p" :x="s.p[0]" :y="s.p[1] + 6">{{ s.t }}</text>
  </svg>
</template>

<style scoped>
.fk { display: block; width: min(100%, calc(var(--b) * 1px)); height: auto; margin: 0 auto; }
.fk--lebt { touch-action: none; cursor: crosshair; user-select: none; -webkit-user-select: none; }
.fk-innen { fill: var(--aufg-bild-blau); opacity: 0.35; }
.fk-netz { fill: none; stroke: var(--aufg-karte); stroke-width: 2; }
.fk-rand { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 5; stroke-linejoin: round; }
.fk-winkel { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
.fk-stab { fill: none; stroke: var(--aufg-bild-rosa); stroke-width: 5; stroke-linecap: round; }
text { fill: var(--aufg-frage-text); font-size: 19px; font-weight: 700; text-anchor: middle; pointer-events: none; }
</style>
