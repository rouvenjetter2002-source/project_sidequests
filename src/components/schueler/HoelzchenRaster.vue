<script setup lang="ts">
/*
  Zeigt Hölzchen-Figuren. Zwei Arten:
  - Anzeige: nur die Hölzchen der Figur «figur» (Vorgabebild)
  - Feld zum Legen: alle Plätze bis Figur «m»; angetippte Plätze bekommen ein Hölzchen
  «hell»: die Hölzchen, die bei dieser Figur neu dazukommen, leuchten auf.
*/
import { computed } from 'vue'
import { hoelzchenPlaetze, type HoelzchenForm } from '../../api/hoelzchen'

const props = defineProps<{
  form: HoelzchenForm
  /** Anzeige: Nummer der gezeigten Figur */
  figur?: number
  /** Feld zum Legen: grösste Figur, für die Plätze da sind */
  m?: number
  gelegt?: boolean[]
  gesperrt?: boolean
  hell?: number
  /** Nach dem Prüfen: welche Plätze falsch belegt sind (rot) */
  falsch?: boolean[]
}>()
const emit = defineEmits<{ (e: 'umschalten', i: number): void }>()

const SK = 64
const RAND = 14
const DICKE = 11
const feld = computed(() => props.gelegt !== undefined)
const maxFig = computed(() => (feld.value ? props.m ?? 1 : props.figur ?? 1))
const alle = computed(() => hoelzchenPlaetze(props.form, maxFig.value))
const plaetze = computed(() => alle.value.map((h, i) => ({ ...h, i })).filter((h) => feld.value || h.fig <= (props.figur ?? 1)))
const breite = computed(() => (props.form === 'quadrate' ? maxFig.value : maxFig.value / 2 + 0.5) * SK + 2 * RAND)
const hoehe = SK + 2 * RAND
const px = (v: number) => v * SK + RAND
const voll = (i: number) => !feld.value || !!props.gelegt?.[i]
function klick(i: number) {
  if (feld.value && !props.gesperrt) emit('umschalten', i)
}
</script>

<template>
  <svg class="hr" :class="{ 'hr--feld': feld }" :viewBox="`0 0 ${breite} ${hoehe}`" :style="{ width: `${breite * (feld ? 1 : 0.62)}px` }" role="img" :aria-label="feld ? 'Feld zum Legen der Hölzchen' : `Figur ${figur}`">
    <g v-for="h in plaetze" :key="h.i">
      <line
        class="hr__holz"
        :class="{ 'hr__holz--leer': !voll(h.i), 'hr__holz--hell': hell === h.fig, 'hr__holz--falsch': falsch?.[h.i] }"
        :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)"
        :stroke-width="DICKE"
        stroke-linecap="round"
      />
      <line
        v-if="feld"
        class="hr__treffer"
        :x1="px(h.x1)" :y1="px(h.y1)" :x2="px(h.x2)" :y2="px(h.y2)"
        stroke-width="30"
        stroke-linecap="round"
        :data-i="h.i"
        @click="klick(h.i)"
      />
    </g>
  </svg>
</template>

<style scoped>
.hr { display: block; max-width: 100%; height: auto; overflow: visible; }
.hr__holz { stroke: var(--hoelzchen); transition: stroke 0.15s, opacity 0.15s; pointer-events: none; }
.hr__holz--leer { stroke: var(--aufg-text-klein); opacity: 0.28; stroke-dasharray: 2 14; }
.hr__holz--hell { stroke: var(--hoelzchen-hell); }
.hr__holz--leer.hr__holz--hell { opacity: 0.8; stroke-dasharray: none; }
.hr__holz--falsch { stroke: var(--aufg-falsch); opacity: 1; }
.hr__treffer { stroke: transparent; cursor: pointer; touch-action: manipulation; }
</style>
