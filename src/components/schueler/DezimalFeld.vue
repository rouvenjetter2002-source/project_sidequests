<script setup lang="ts">
/* Hunderterfeld, 10 mal 10 mit einem kleinen Abstand nach 5. Färben geht mit Antippen und mit Drüberwischen («farbe» als 100 Zeichen 0 oder 1).
   Für Erklärungen: «n» und «dazu» gefärbte Kästchen, «teil» legt sie in gleich grosse Blöcke. */
import { computed, onBeforeUnmount } from 'vue'

const props = defineProps<{ farbe?: string; n?: number; dazu?: number; teil?: number; malbar?: boolean; marke?: string }>()
const emit = defineEmits<{ malen: [farbe: string] }>()
/** In dieser Reihenfolge werden die Kästchen gefärbt. Ein Viertel ist ein Block 5 mal 5, ein Fünfundzwanzigstel 2 mal 2, sonst geht es Reihe um Reihe */
const reihenfolge = computed(() => {
  const k = Math.sqrt(props.teil ?? 0), alle = Array.from({ length: 100 }, (_, i) => i)
  if (k !== 5 && k !== 2) return alle
  const block = (i: number) => Math.floor(Math.floor(i / 10) / k) * 10 + Math.floor((i % 10) / k)
  return alle.sort((a, b) => block(a) - block(b) || a - b)
})
/** Nachbarteile sind abwechselnd hell und dunkel, damit man jeden Teil einzeln sieht */
function blass(i: number, p: number): boolean {
  const t = props.teil
  if (!t || !Number.isInteger(t)) return false
  const s = i % 10, z = Math.floor(i / 10)
  return (t === 25 ? Math.floor(z / 5) + Math.floor(s / 5) : t === 5 ? z + Math.floor(s / 5) : Math.floor(p / t)) % 2 === 1
}
const kasten = computed(() => {
  const platz = new Map(reihenfolge.value.map((i, p) => [i, p])), n = props.n ?? 0, dazu = props.dazu ?? 0
  return Array.from({ length: 100 }, (_, i) => {
    const p = platz.get(i)!, s = i % 10, z = Math.floor(i / 10), ganz = props.farbe !== undefined ? Number(props.farbe[i] ?? 0) : Math.min(1, Math.max(0, n - p))
    return { i, x: 4 + s * 27 + (s > 4 ? 6 : 0), y: 4 + z * 27 + (z > 4 ? 6 : 0), breit: ganz * 25, gelb: p >= n && p < n + dazu, blass: blass(i, p) }
  })
})
let an = '1', besucht = new Set<number>(), stand = ''
const nummer = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY)?.closest<SVGElement>('[data-kasten]')?.dataset.kasten
function male(i: number) {
  if (besucht.has(i)) return
  besucht.add(i); stand = stand.slice(0, i) + an + stand.slice(i + 1)
  emit('malen', stand.includes('1') ? stand : '')
}
function weiter(e: PointerEvent) { const i = nummer(e); if (i !== undefined) male(Number(i)) }
function ende() { window.removeEventListener('pointermove', weiter); window.removeEventListener('pointerup', ende); window.removeEventListener('pointercancel', ende) }
function los(e: PointerEvent) {
  const i = nummer(e)
  if (!props.malbar || i === undefined || (e.pointerType === 'mouse' && e.button !== 0)) return
  e.preventDefault()
  stand = (props.farbe ?? '').padEnd(100, '0'); an = stand[Number(i)] === '1' ? '0' : '1'; besucht = new Set()
  male(Number(i))
  window.addEventListener('pointermove', weiter); window.addEventListener('pointerup', ende); window.addEventListener('pointercancel', ende)
}
onBeforeUnmount(ende)
</script>

<template>
  <svg viewBox="0 0 282 282" class="dq" :class="[{ 'dq-malbar': malbar }, marke ? `dq-${marke}` : '']" role="img" :aria-label="`Hunderterfeld${farbe === undefined ? `, ${n} Kästchen sind gefärbt${dazu ? `, ${dazu} in einer anderen Farbe` : ''}` : ''}`" @pointerdown="los">
    <rect x="1" y="1" width="280" height="280" rx="5" class="dq-rand" />
    <g v-for="k in kasten" :key="k.i" :data-kasten="k.i">
      <rect :x="k.x - 1" :y="k.y - 1" width="27" height="27" class="dq-ziel" />
      <rect :x="k.x" :y="k.y" width="25" height="25" rx="2" class="dq-kasten" :class="{ 'dq-kasten--blass': k.blass, 'dq-kasten--gelb': k.gelb }" />
      <rect v-if="k.breit" :x="k.x" :y="k.y" :width="k.breit" height="25" rx="2" class="dq-farbe" :class="{ 'dq-farbe--blass': k.blass }" />
    </g>
  </svg>
</template>

<style scoped>
.dq { display: block; width: min(100%, 300px); }
.dq-malbar { cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; }
.dq-rand { fill: none; stroke: var(--aufg-chip-rand); stroke-width: 2; }
.dq-richtig .dq-rand { stroke: var(--aufg-richtig); stroke-width: 4; }
.dq-fast .dq-rand { stroke: var(--aufg-fast-ring); stroke-width: 4; }
.dq-loesung .dq-rand { stroke: var(--aufg-richtig); stroke-width: 4; stroke-dasharray: 8 6; }
.dq-ziel { fill: transparent; }
.dq-kasten { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 1; }
.dq-kasten--blass { fill: var(--aufg-chip-rand); }
.dq-kasten--gelb { fill: var(--aufg-bild-gelb); }
.dq-farbe { fill: var(--aufg-bild-blau); }
.dq-farbe--blass { opacity: 0.75; }
</style>
