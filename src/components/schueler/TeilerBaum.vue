<script setup lang="ts">
/* Zahlenbaum: Oben steht eine Zahl, unter Platz i hängen die Plätze 2i + 1 und 2i + 2.
   Als Bild («frei» fehlt) oder zum Ausfüllen: leere Felder tippen, mit «teilen» wachsen zwei neue Äste. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { SpielMarke } from '../../api'
import { geteilt, nurZiffern, unten } from '../../api/teilerSpiel'

const props = defineProps<{
  baum: string[]; /** Was schon am Anfang dasteht */ vor?: string[]; marken?: SpielMarke[]; gesperrt?: boolean
  /** Felder zum Ausfüllen */ frei?: boolean; /** Zahlen dürfen weiter aufgeteilt werden */ teilbar?: boolean
  /** So stark sind diese Plätze zu sehen (0 bis 1) */ sicht?: number[]; /** Diese Plätze leuchten */ hell?: number[]
}>()
const emit = defineEmits<{ aendern: [baum: string[]] }>()
const ebene = (i: number) => Math.floor(Math.log2(i + 1))
const ebenen = computed(() => ebene(props.baum.length - 1) + 1)
const HOCH = computed(() => (props.teilbar ? 100 : 84))
const da = computed(() => props.baum.flatMap((x, i) => (x ? [i] : [])))
/* ---------- Jeder Ast bekommt gleich viel Platz. Wächst der Baum, gleiten die Zahlen an ihren neuen Ort ---------- */
const ziel = computed(() => {
  const l = unten(props.baum), x: Record<number, number> = {}
  const setze = (i: number): number => (x[i] = geteilt(props.baum, i) ? (setze(2 * i + 1) + setze(2 * i + 2)) / 2 : ((l.indexOf(i) + 0.5) / l.length) * 100)
  setze(0)
  return x
})
const ort = ref<Record<number, number>>({ ...ziel.value })
let uhr = 0
watch(ziel, (neu) => {
  cancelAnimationFrame(uhr)
  const alt = { ...ort.value }, start = (i: number): number => alt[i] ?? (i ? start(Math.floor((i - 1) / 2)) : 50)
  const ab = Object.fromEntries(Object.keys(neu).map((k) => [k, start(Number(k))]))
  if (typeof matchMedia === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) { ort.value = { ...neu }; return }
  ort.value = ab
  let t0 = 0
  const schritt = (t: number) => {
    t0 ||= t
    const p = Math.min(1, (t - t0) / 260), w = 1 - (1 - p) ** 2
    ort.value = Object.fromEntries(Object.entries(neu).map(([k, x]) => [k, ab[k] + (x - ab[k]) * w]))
    if (p < 1) uhr = requestAnimationFrame(schritt)
  }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const x = (i: number) => ort.value[i] ?? ziel.value[i]
/** Die Äste beginnen unter der oberen Zahl und enden über der unteren */
const oben = (i: number) => ebene(i) * HOCH.value
const drunterAb = (i: number) => oben(i) + 48
const sichtbar = (i: number) => props.sicht?.[i] ?? 1

/* ---------- Ausfüllen ---------- */
const meins = (i: number) => !!props.frei && (!props.vor?.[i] || props.vor[i] === '?')
const darfTeilen = (i: number) => !!props.teilbar && !props.gesperrt && 2 * i + 2 < props.baum.length && !geteilt(props.baum, i) && props.baum[i] !== '?'
function tippe(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = nurZiffern(el.value); const t = el.value || '?'; emit('aendern', props.baum.map((v, k) => (k === i ? t : v))) }
const teile = (i: number) => emit('aendern', props.baum.map((v, k) => (k === 2 * i + 1 || k === 2 * i + 2 ? '?' : v)))
const drunter = (k: number, i: number): boolean => k > i && (Math.floor((k - 1) / 2) === i || drunter(Math.floor((k - 1) / 2), i))
const stutze = (i: number) => emit('aendern', props.baum.map((v, k) => (drunter(k, i) ? '' : v)))
</script>

<template>
  <div class="tw" :style="{ height: `${ebenen * HOCH}px` }" role="group" aria-label="Zahlenbaum">
    <svg class="tw-aeste" :viewBox="`0 0 100 ${ebenen * HOCH}`" preserveAspectRatio="none" aria-hidden="true">
      <line v-for="i in da.filter((k) => k > 0)" :key="i" :x1="x(Math.floor((i - 1) / 2))" :y1="drunterAb(Math.floor((i - 1) / 2))" :x2="x(i)" :y2="oben(i)" :opacity="sichtbar(i)" vector-effect="non-scaling-stroke" />
    </svg>
    <div v-for="i in da" :key="i" class="tw-ort" :style="{ left: `${x(i)}%`, top: `${oben(i)}px`, opacity: sichtbar(i) }">
      <input v-if="meins(i)" class="tw-zahl tw-feld" type="text" inputmode="numeric" autocomplete="off" :aria-label="`Zahl unter der ${baum[Math.floor((i - 1) / 2)]}`" :value="baum[i] === '?' ? '' : baum[i]" :disabled="gesperrt" :class="marken?.[i] ? `tw-${marken[i]}` : ''" @input="tippe($event, i)" />
      <span v-else class="tw-zahl" :class="{ 'tw-hell': hell?.includes(i) }">{{ baum[i] }}</span>
      <button v-if="darfTeilen(i)" type="button" class="tw-knopf" :aria-label="`${baum[i]} teilen`" @click="teile(i)">teilen</button>
      <button v-else-if="teilbar && !gesperrt && geteilt(baum, i)" type="button" class="tw-knopf tw-knopf--weg" :aria-label="`Äste unter der ${baum[i]} wegnehmen`" @click="stutze(i)">×</button>
    </div>
  </div>
</template>

<style scoped>
.tw { position: relative; width: min(100%, 480px); }
.tw-aeste { position: absolute; inset: 0; width: 100%; height: 100%; }
.tw-aeste line { stroke: var(--aufg-bild-gruen, var(--aufg-richtig)); stroke-width: 4; stroke-linecap: round; }
.tw-ort { position: absolute; display: flex; flex-direction: column; align-items: center; gap: 2px; transform: translateX(-50%); }
.tw-zahl { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 56px; height: 48px; padding: 0; text-align: center; font: inherit; font-size: var(--text-gross); font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.tw-feld { border: var(--linie-aktiv) solid var(--aufg-gold-rand); }
.tw-feld:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
.tw-feld:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.tw-hell { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.tw-knopf { min-width: 56px; height: 30px; padding: 0 4px; font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); line-height: 1; color: var(--aufg-frage-text); background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); }
.tw-knopf--weg { min-width: 34px; background: var(--aufg-antwort-f-kante); border-color: var(--aufg-antwort-f-1); }
.tw-richtig { border-color: var(--aufg-richtig); }
.tw-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.tw-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
