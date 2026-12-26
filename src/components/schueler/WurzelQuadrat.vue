<script setup lang="ts">
/* Ein Rechteck aus Plättchen aufziehen: Finger oder Maus von links oben nach rechts unten ziehen, oder die Ecke antippen.
   Mit den Pfeiltasten geht es auch. */
import { computed, ref } from 'vue'
import { FELD_MAX, platzVon } from '../../api/wurzelSpiel'

const props = defineProps<{ breite: number; hoehe: number; gesperrt?: boolean; marke?: string }>()
const emit = defineEmits<{ legen: [breite: number, hoehe: number] }>()
/** Rand rundherum und Breite des Feldes, gemessen in Plättchen */
const R = 0.4, L = FELD_MAX + 0.35 + 2 * R, plaetze = Array.from({ length: FELD_MAX ** 2 }, (_, i) => ({ s: i % FELD_MAX, z: Math.floor(i / FELD_MAX) }))
const feld = ref<SVGSVGElement>()
let zeiger = -1
const da = (s: number, z: number) => s < props.breite && z < props.hoehe
/** Welches Plättchen liegt unter dem Finger? */
function stelle(px: number, laenge: number) { const w = (px / laenge) * L - R; return Math.min(FELD_MAX, Math.max(1, Math.ceil(w > 5 ? w - 0.35 : w))) }
function zieh(e: PointerEvent) {
  if (e.pointerId !== zeiger || props.gesperrt || !feld.value) return
  const r = feld.value.getBoundingClientRect(), b = stelle(e.clientX - r.left, r.width), h = stelle(e.clientY - r.top, r.height)
  if (b !== props.breite || h !== props.hoehe) emit('legen', b, h)
}
function start(e: PointerEvent) { if (props.gesperrt || (e.pointerType === 'mouse' && e.button !== 0)) return; zeiger = e.pointerId; feld.value?.setPointerCapture?.(e.pointerId); zieh(e) }
function taste(e: KeyboardEvent) {
  const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
  if (!d || props.gesperrt) return
  e.preventDefault()
  const g = (x: number) => Math.min(FELD_MAX, Math.max(1, x))
  emit('legen', g((props.breite || (d[0] ? 0 : 1)) + d[0]), g((props.hoehe || (d[1] ? 0 : 1)) + d[1]))
}
const name = computed(() => (props.breite ? `${props.hoehe} Reihen mit je ${props.breite} Plättchen` : 'Leeres Feld. Mit den Pfeiltasten legst du Plättchen.'))
</script>

<template>
  <svg ref="feld" :viewBox="`${-R} ${-R} ${L} ${L}`" class="wqu" :class="[marke, { 'wqu--fest': gesperrt }]" role="application" :tabindex="gesperrt ? -1 : 0" :aria-label="name" @pointerdown="start" @pointermove="zieh" @pointerup="zeiger = -1" @pointercancel="zeiger = -1" @keydown="taste">
    <circle v-for="p in plaetze" :key="`${p.s}|${p.z}`" :cx="platzVon(p.s) + 0.5" :cy="platzVon(p.z) + 0.5" :r="da(p.s, p.z) ? 0.42 : 0.12" :class="da(p.s, p.z) ? 'wqu-da' : 'wqu-leer'" />
  </svg>
</template>

<style scoped>
.wqu { box-sizing: border-box; display: block; width: min(100%, 290px); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); touch-action: none; cursor: crosshair; user-select: none; -webkit-user-select: none; }
.wqu--fest { cursor: default; }
.wqu:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
.wqu circle { transition: r 0.15s; }
.wqu-da { fill: var(--aufg-bild-blau); }
.wqu-leer { fill: var(--aufg-chip-rand); }
.wqu.pw-richtig { border-color: var(--aufg-richtig); }
.wqu.pw-fast { border-color: var(--aufg-fast-ring); }
.wqu.pw-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (prefers-reduced-motion: reduce) { .wqu circle { transition: none; } }
</style>
