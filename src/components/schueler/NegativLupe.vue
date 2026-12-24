<script setup lang="ts">
/* Zahlenstrahl mit ganzen Zahlen. Ein Stück davon ist darunter vergrössert, mit «teile» gleichen Teilen.
   «lebt»: Das Kind tippt zuerst das Stück an und setzt dann den Frosch auf den vergrösserten Strahl. */
import { computed, ref } from 'vue'
import { mz, rund } from '../../api/negativSpiel'

const props = defineProps<{ von: number; bis: number; teile: number; /** Linke Zahl des Stücks */ stueck: number | null; frosch?: number | null; hoch?: number; boegen?: [number, number][]; lebt?: boolean; /** So weit ist das Stück schon vergrössert, 0 bis 1 */ gross?: number; /** Das Stück leuchtet */ leuchtet?: boolean }>()
const emit = defineEmits<{ stueck: [links: number]; setze: [wert: number] }>()
const B = 560, R = 34, L = 24
const x = (v: number) => R + ((v - props.von) / (props.bis - props.von)) * (B - 2 * R)
const ganze = computed(() => Array.from({ length: props.bis - props.von + 1 }, (_, i) => props.von + i))
const gross = computed(() => props.gross ?? 1)
/** Ort auf dem vergrösserten Strahl. Beim Vergrössern wächst er aus dem Stück heraus */
const lx = (v: number) => { const s = props.stueck ?? 0, klein = x(v), weit = R + L + (v - s) * (B - 2 * R - 2 * L); return klein + (weit - klein) * gross.value }
const ly = computed(() => 40 + 200 * gross.value)
const striche = computed(() => Array.from({ length: props.teile + 1 }, (_, i) => ({ v: rund((props.stueck ?? 0) + i / props.teile), h: i === 0 || i === props.teile ? 15 : i * 2 === props.teile ? 13 : 9 })))
const svg = ref<SVGSVGElement | null>(null)
let zieht = false
/** Über die gezeichnete Breite rechnen: Das stimmt auch, wenn die Seite verkleinert ist */
function ort(e: PointerEvent) { const r = svg.value!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * B, y: ((e.clientY - r.top) / r.height) * 296 } }
function setze(px: number) {
  const s = props.stueck
  if (s === null) return
  const t = (px - lx(s)) / (lx(s + 1) - lx(s))
  emit('setze', rund(s + Math.min(props.teile, Math.max(0, Math.round(t * props.teile))) / props.teile))
}
function greif(e: PointerEvent) {
  if (!props.lebt || (e.pointerType === 'mouse' && e.button !== 0)) return
  const p = ort(e)
  if (p.y < 105) { const v = props.von + ((p.x - x(props.von)) / (x(props.bis) - x(props.von))) * (props.bis - props.von); emit('stueck', Math.min(props.bis - 1, Math.max(props.von, Math.floor(v)))); return }
  if (props.stueck === null) return
  zieht = true; svg.value!.setPointerCapture?.(e.pointerId); setze(p.x)
}
function schieb(e: PointerEvent) { if (zieht && props.lebt) setze(ort(e).x) }
</script>

<template>
  <svg ref="svg" class="lu" :class="{ 'lu--lebt': lebt }" :viewBox="`0 0 ${B} 296`" role="img" aria-label="Zahlenstrahl mit Lupe" @pointerdown="greif" @pointermove="schieb" @pointerup="zieht = false" @pointercancel="zieht = false">
    <rect :width="B" height="296" class="lu-griff" />
    <template v-if="stueck !== null && (leuchtet || gross > 0)">
      <path v-if="gross > 0" :d="`M${x(stueck)} 40L${lx(stueck)} ${ly}H${lx(stueck + 1)}L${x(stueck + 1)} 40Z`" class="lu-licht" />
      <rect :x="x(stueck)" y="22" :width="x(stueck + 1) - x(stueck)" height="36" rx="6" class="lu-stueck" />
    </template>
    <template v-if="lebt"><rect v-for="v in ganze.slice(0, -1)" :key="`s${v}`" :x="x(v) + 3" y="22" :width="x(v + 1) - x(v) - 6" height="36" rx="6" class="lu-wahl" /></template>
    <path :d="`M8 40H${B - 8}`" class="lu-linie" /><path v-for="v in ganze" :key="v" :d="`M${x(v)} 27V53`" class="lu-linie" /><text v-for="v in ganze" :key="`t${v}`" :x="x(v)" y="84" class="lu-zahl">{{ mz(v) }}</text>
    <g v-if="stueck !== null && gross > 0">
      <path :d="`M${lx(stueck)} ${ly}H${lx(stueck + 1)}`" class="lu-linie" /><path v-for="s in striche" :key="s.v" :d="`M${lx(s.v)} ${ly - s.h}V${ly + s.h}`" class="lu-linie" />
      <template v-if="gross === 1">
        <text v-for="v in [stueck, stueck + 1]" :key="v" :x="lx(v)" y="284" class="lu-zahl">{{ mz(v) }}</text>
        <path v-for="([a, b], i) in boegen" :key="`b${i}`" :d="`M${lx(a)} 232Q${(lx(a) + lx(b)) / 2} 186 ${lx(b)} 232`" class="lu-bogen" />
        <g v-if="frosch !== null && frosch !== undefined" :transform="`translate(${lx(frosch)} ${236 - (hoch ?? 0)})`" class="lu-frosch">
          <path d="M-19 0q-3 -12 8 -14M19 0q3 -12 -8 -14" class="lu-bein" /><ellipse cy="-13" rx="14" ry="12" /><circle cx="-8" cy="-26" r="6.5" /><circle cx="8" cy="-26" r="6.5" />
          <circle cx="-8" cy="-27" r="3.4" class="lu-auge" /><circle cx="8" cy="-27" r="3.4" class="lu-auge" /><path d="M-6 -13q6 5 12 0" class="lu-mund" />
        </g>
      </template>
    </g>
  </svg>
</template>

<style scoped>
.lu { display: block; width: min(100%, 640px); overflow: visible; user-select: none; -webkit-user-select: none; }
.lu--lebt { touch-action: none; cursor: pointer; }
.lu-griff { fill: transparent; }
.lu-licht { fill: var(--aufg-gold-1); opacity: 0.16; }
.lu-stueck { fill: var(--aufg-gold-1); opacity: 0.45; }
.lu-wahl { fill: transparent; stroke: var(--aufg-chip-rand); stroke-width: 2; stroke-dasharray: 5 5; }
.lu-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.lu-zahl { fill: var(--aufg-frage-text); font-size: 26px; font-weight: 700; text-anchor: middle; }
.lu-bogen { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 3.5; stroke-linecap: round; }
.lu-frosch { fill: var(--aufg-weg-gruen); }
.lu-bein { fill: none; stroke: var(--aufg-weg-gruen); stroke-width: 6; stroke-linecap: round; }
.lu-auge { fill: var(--aufg-karte); }
.lu-mund { fill: none; stroke: var(--aufg-karte); stroke-width: 2; stroke-linecap: round; }
</style>
