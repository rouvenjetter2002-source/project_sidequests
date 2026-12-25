<script setup lang="ts">
/* Zwei Kreise, die sich überschneiden: links die Primfaktoren von a, rechts die von b, in der Mitte die gemeinsamen.
   «frei»: Antippen schiebt einen Primfaktor in die Mitte oder wieder zurück. Gleiche Primfaktoren aus beiden Kreisen werden in der Mitte zu einem. */
import { computed } from 'vue'
import type { SpielMarke } from '../../api'
import { kreisPrim, primfaktoren } from '../../api/teilerSpiel'

const props = defineProps<{ a: number; b: number; /** pro Primzahl, wie oft sie in der Mitte liegt */ mitte: number[]; /** Beschriftung der Kreise */ namen: [string, string]; marken?: SpielMarke[]; gesperrt?: boolean; frei?: boolean; hell?: 'mitte' | 'links' | 'rechts' | 'alles' }>()
const emit = defineEmits<{ setze: [i: number, wert: string] }>()
const B = 400, H = 300, Y = 168
/** Plätze um die Mitte eines Feldes, damit alles im Kreis bleibt */
const SEITE = [[], [[0, 0]], [[0, -27], [0, 27]], [[0, -54], [0, 0], [0, 54]], [[0, -58], [-26, 0], [26, 0], [0, 58]]]
const MITTE = [[], [[0, 0]], [[-26, 0], [26, 0]], [[-26, -26], [26, -26], [0, 26]], [[-26, -26], [26, -26], [-26, 26], [26, 26]], [[0, -78], [-26, -26], [26, -26], [-26, 26], [26, 26]], [[0, -78], [-26, -26], [26, -26], [-26, 26], [26, 26], [0, 78]]]
const steine = computed(() => {
  const prim = kreisPrim(props), zahl = (n: number, p: number) => primfaktoren(n).filter((x) => x === p).length
  const vor = prim.map((_, i) => props.mitte.slice(0, i).reduce((x, y) => x + y, 0)), alle = props.mitte.reduce((x, y) => x + y, 0)
  const seite = (n: number, x: number, art: 'l' | 'r') => {
    const l = prim.flatMap((p, i) => Array.from({ length: zahl(n, p) }, (_, j) => ({ p, i, j, drin: j < props.mitte[i] }))), draussen = l.filter((s) => !s.drin)
    return l.map((s) => {
      const [dx, dy] = s.drin ? MITTE[Math.min(6, alle)][vor[s.i] + s.j] ?? [0, 0] : SEITE[draussen.length][draussen.indexOf(s)]
      return { ...s, art, id: `${art}${s.p}-${s.j}`, x: (s.drin ? B / 2 : x) + dx, y: Y + dy }
    })
  }
  return [...seite(props.a, 72, 'l'), ...seite(props.b, 328, 'r')]
})
/** Liegt ein Stein aus beiden Kreisen am gleichen Platz, ist nur der linke anzutippen */
const doppelt = (s: { art: string; i: number; j: number; drin: boolean }) => s.art === 'r' && s.drin && steine.value.some((x) => x.art === 'l' && x.i === s.i && x.j === s.j)
const strahlt = (s: { art: string; drin: boolean }) => props.hell === 'alles' || (props.hell === 'mitte' && s.drin) || (props.hell === 'links' && (s.drin || s.art === 'l')) || (props.hell === 'rechts' && (s.drin || s.art === 'r'))
const farbe = (p: number) => `tv-${[2, 3, 5, 7, 11].includes(p) ? p : 'x'}`
function tippe(s: { i: number; drin: boolean }) { if (props.frei && !props.gesperrt) emit('setze', s.i, String(props.mitte[s.i] + (s.drin ? -1 : 1) || '')) }
</script>

<template>
  <div class="tv" role="group" :aria-label="`Zwei Kreise: ${namen.join(' und ')}`">
    <svg :viewBox="`0 0 ${B} ${H}`" class="tv-kreise" aria-hidden="true">
      <circle cx="140" :cy="Y" r="128" class="tv-kreis tv-links" :class="{ 'tv-hell': hell === 'links' }" /><circle cx="260" :cy="Y" r="128" class="tv-kreis tv-rechts" :class="{ 'tv-hell': hell === 'rechts' }" />
      <text x="84" y="26" class="tv-name tv-name--l">{{ namen[0] }}</text><text x="316" y="26" class="tv-name tv-name--r">{{ namen[1] }}</text>
    </svg>
    <component
      :is="frei ? 'button' : 'span'" v-for="s in steine" :key="s.id" class="tv-stein" :class="[farbe(s.p), { 'tv-strahlt': strahlt(s), 'tv-blass': hell && !strahlt(s), 'tv-hinten': doppelt(s) }, s.drin && marken?.[s.i] ? `tv-${marken[s.i]}` : '']"
      :style="{ left: `${(s.x / B) * 100}%`, top: `${(s.y / H) * 100}%` }" :type="frei ? 'button' : undefined" :disabled="frei && gesperrt ? true : undefined" :tabindex="doppelt(s) ? -1 : undefined" :aria-hidden="doppelt(s) || undefined"
      :aria-label="frei ? `${s.p} ${s.drin ? 'aus der Mitte zurück' : 'in die Mitte'}` : undefined" @click="tippe(s)"
    >{{ s.p }}</component>
  </div>
</template>

<style scoped>
.tv { position: relative; width: min(100%, 440px); aspect-ratio: 400 / 300; }
.tv-kreise { position: absolute; inset: 0; width: 100%; height: 100%; }
.tv-kreis { fill-opacity: 0.16; stroke-width: 3; }
.tv-links { fill: var(--aufg-bild-blau); stroke: var(--aufg-bild-blau); }
.tv-rechts { fill: var(--aufg-bild-orange); stroke: var(--aufg-bild-orange); }
.tv-hell { stroke-width: 6; }
.tv-name { font-size: 22px; font-weight: 700; text-anchor: middle; }
.tv-name--l { fill: var(--aufg-bild-blau); }
.tv-name--r { fill: var(--aufg-bild-orange); }
.tv-stein { --t1: var(--aufg-antwort-f-1); --t2: var(--aufg-antwort-f-kante); position: absolute; box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 12%; aspect-ratio: 1; padding: 0; font: inherit; font-size: var(--text-gross); font-weight: var(--gewicht-fett); line-height: 1; color: var(--aufg-frage-text); background: var(--t2); border: var(--linie-aktiv) solid var(--t1); border-radius: var(--radius-klein); translate: -50% -50%; transition: left 0.6s ease-in-out, top 0.6s ease-in-out, opacity 0.3s; }
.tv-stein:disabled { opacity: 1; }
.tv-2 { --t1: var(--aufg-antwort-a-1); --t2: var(--aufg-antwort-a-kante); }
.tv-3 { --t1: var(--aufg-antwort-b-1); --t2: var(--aufg-antwort-b-kante); }
.tv-5 { --t1: var(--aufg-antwort-c-1); --t2: var(--aufg-antwort-c-kante); }
.tv-7 { --t1: var(--aufg-antwort-d-1); --t2: var(--aufg-antwort-d-kante); }
.tv-11 { --t1: var(--aufg-antwort-e-2); --t2: var(--aufg-antwort-e-kante); }
.tv-hinten { pointer-events: none; }
.tv-strahlt { border-color: var(--aufg-bild-gelb); }
.tv-blass { opacity: 0.4; }
.tv-richtig { border-color: var(--aufg-richtig); }
.tv-fast { border-color: var(--aufg-fast-ring); border-style: dashed; }
.tv-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (prefers-reduced-motion: reduce) { .tv-stein { transition: none; } }
</style>
