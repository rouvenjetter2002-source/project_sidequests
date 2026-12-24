<script setup lang="ts">
/* Grundstück («fGrund») und Insel («fInsel») auf dem Gitter. Beim Grundstück darf das Kind Hilfslinien
   von Gitterpunkt zu Gitterpunkt ziehen. Sie helfen nur und werden nicht geprüft. */
import { computed, ref, watch } from 'vue'
import type { FlaechenSpiel } from '../../api'
import type { Z } from '../../api/flaechenFigur'

const props = defineProps<{ spiel: Extract<FlaechenSpiel, { art: 'fGrund' | 'fInsel' }>; gesperrt?: boolean }>()
const s = computed(() => props.spiel)
const M = 40, R = 14
const rand = computed<Z[]>(() => (s.value.art === 'fGrund' ? s.value.ecken : s.value.rand))
const b = computed(() => Math.ceil(Math.max(...rand.value.map((p) => p[0])))), h = computed(() => Math.ceil(Math.max(...rand.value.map((p) => p[1]))))
const breite = computed(() => b.value * M + 2 * R)
const punkte = computed(() => rand.value.map(([x, y]) => `${x * M},${y * M}`).join(' '))
const netz = computed(() => [...Array.from({ length: b.value + 1 }, (_, i) => `M${i * M} 0V${h.value * M}`), ...Array.from({ length: h.value + 1 }, (_, i) => `M0 ${i * M}H${b.value * M}`)].join(''))
const strich = ([p, q]: [Z, Z]) => `M${p[0] * M} ${p[1] * M}L${q[0] * M} ${q[1] * M}`

const linien = ref<[Z, Z][]>([]), zug = ref<[Z, Z] | null>(null)
watch(() => props.spiel, () => { linien.value = []; zug.value = null })
const frei = computed(() => s.value.art === 'fGrund' && !!s.value.ziehen && !props.gesperrt)
const svg = ref<SVGSVGElement | null>(null)
function punkt(e: PointerEvent): Z { const r = svg.value!.getBoundingClientRect(), f = breite.value / r.width, fest = (x: number, m: number) => Math.min(m, Math.max(0, Math.round((x * f - R) / M))); return [fest(e.clientX - r.left, b.value), fest(e.clientY - r.top, h.value)] }
function greif(e: PointerEvent) { if (!frei.value || (e.pointerType === 'mouse' && e.button !== 0)) return; svg.value?.setPointerCapture?.(e.pointerId); const p = punkt(e); zug.value = [p, p] }
function schieb(e: PointerEvent) { if (zug.value) zug.value = [zug.value[0], punkt(e)] }
function los() { const z = zug.value; zug.value = null; if (z && z[0].join() !== z[1].join()) linien.value = [...linien.value, z].slice(-8) }
</script>

<template>
  <svg ref="svg" class="fg" :class="{ 'fg--lebt': frei }" :viewBox="`${-R} ${-R} ${breite} ${h * M + 2 * R}`" :style="{ '--b': breite }" role="img" :aria-label="s.art === 'fGrund' ? `Grundstück auf dem Gitter mit den Ecken ${s.ecken.map(([x, y]) => `(${x}, ${h - y})`).join(', ')}` : 'Insel mit krummem Rand auf dem Gitter'" @pointerdown="greif" @pointermove="schieb" @pointerup="los" @pointercancel="los">
    <template v-if="s.art === 'fInsel' && s.farbig"><rect v-for="p in s.ganz" :key="`g${p}`" :x="p[0] * M" :y="p[1] * M" :width="M" :height="M" class="fg-ganz" /><rect v-for="p in s.teil" :key="`t${p}`" :x="p[0] * M" :y="p[1] * M" :width="M" :height="M" class="fg-teil" /></template>
    <polygon v-else :points="punkte" class="fg-innen" />
    <path :d="netz" class="fg-netz" /><polygon :points="punkte" class="fg-rand" />
    <template v-if="s.art === 'fGrund'">
      <path v-for="(l, i) in s.teile" :key="`k${i}`" :d="strich(l)" class="fg-linie" />
      <path v-for="(l, i) in linien" :key="i" :d="strich(l)" class="fg-linie" /><path v-if="zug" :d="strich(zug)" class="fg-linie fg-linie--neu" />
    </template>
  </svg>
  <div v-if="s.art === 'fGrund' && s.ziehen" class="fg-hilfe" :class="{ 'fg-unsichtbar': gesperrt }"><p>Du kannst Hilfslinien in das Bild ziehen.</p><button type="button" :disabled="!linien.length || gesperrt" @click="linien = []">Linien löschen</button></div>
</template>

<style scoped>
.fg { display: block; width: min(100%, calc(var(--b) * 1px)); height: auto; margin: 0 auto; user-select: none; -webkit-user-select: none; }
.fg--lebt { touch-action: none; cursor: crosshair; }
.fg-innen { fill: var(--aufg-bild-blau); fill-opacity: 0.45; }
.fg-ganz { fill: var(--aufg-bild-blau); fill-opacity: 0.6; }
.fg-teil { fill: var(--aufg-bild-rosa); fill-opacity: 0.55; }
.fg-netz { fill: none; stroke: var(--aufg-text-klein); stroke-opacity: 0.55; stroke-width: 1.5; }
.fg-rand { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 5; stroke-linejoin: round; }
.fg-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 9 8; }
.fg-linie--neu { stroke: var(--aufg-gold-1); }
.fg-hilfe { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); }
.fg-hilfe p { margin: 0; text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.fg-hilfe button { min-height: 44px; padding: 0 var(--abstand-4); font: inherit; color: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.fg-hilfe button:disabled { opacity: 0.45; }
.fg-unsichtbar { visibility: hidden; }
</style>
