<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Level 6: Lupe, Karten auf dem Zahlenstrahl, Rechnung Zeile für Zeile (Daten: NBild in negativBau.ts). «lauf» geht von 0 bis 1, sobald die Karte gelöst ist. */
import { computed } from 'vue'
import type { NBild } from '../../api/negativBau'
import { rund } from '../../api/negativSpiel'
import BruchText from './BruchText.vue'
import NegativLupe from './NegativLupe.vue'
import NegativStrahl from './NegativStrahl.vue'
import NegativZahl from './NegativZahl.vue'

const props = defineProps<{ bild: Extract<NBild, { art: 'lupe' | 'punkte' | 'schritt' }>; lauf: number }>()
const weich = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)
/* ---------- Lupe: Der Frosch hüpft vom rechten Rand nach links ---------- */
const lupe = computed(() => {
  const b = props.bild
  if (b.art !== 'lupe') return null
  if (b.tut === 'stueck') return { stueck: props.lauf > 0 ? b.stueck : null, gross: weich(Math.max(0, (props.lauf - 0.25) / 0.75)), frosch: null, hoch: 0, boegen: [] }
  const re = b.stueck + 1, n = Math.round((re - b.wert) * b.teile), w = props.lauf * n, i = Math.min(n - 1, Math.floor(w)), q = props.lauf === 1 ? 1 : w - i, ort = (k: number) => rund(re - k / b.teile)
  return { stueck: b.stueck, gross: 1, frosch: re - (i + weich(q)) / b.teile, hoch: Math.sin(Math.PI * q) * 26, boegen: Array.from({ length: props.lauf === 1 ? n : i }, (_, j): [number, number] => [ort(j), ort(j + 1)]) }
})
/* ---------- Karten: Nachbarn liegen auf verschiedenen Höhen, die unteren werden zuletzt gezeichnet ---------- */
const karten = computed(() => {
  const b = props.bild
  if (b.art !== 'punkte') return []
  const alle = [...b.da.map(([t, w]) => ({ t, w, neu: -1 })), ...b.neu.map(([t, w], i) => ({ t, w, neu: i }))].sort((x, y) => x.w - y.w)
  return alle.map((k, i) => { const da = k.neu < 0 ? 1 : weich(Math.min(1, Math.max(0, props.lauf * b.neu.length - k.neu))); return { ...k, da, y: i % 2 ? 24 : 70 } }).sort((a, b) => a.y - b.y)
})
/* ---------- Zeilen ---------- */
const zeilen = computed(() => {
  const b = props.bild
  if (b.art !== 'schritt') return []
  const letzte = b.zeilen.length - 1
  return Array.from({ length: b.platz }, (_, i) => {
    const z = b.zeilen[i], kommt = b.neu && i === letzte
    /* Nur in der letzten Zeile leuchtet der Teil erst nach der Antwort */
    return { z: z ?? ['', '\u00a0', ''], da: !z ? 0 : kommt ? Math.max(0, props.lauf * 2 - 1) : 1, an: !!z && (i < letzte || (!b.neu && props.lauf > 0)) }
  })
})
</script>

<template>
  <NegativLupe v-if="lupe && bild.art === 'lupe'" :von="bild.von" :bis="bild.bis" :teile="bild.teile" :stueck="lupe.stueck" :gross="lupe.gross" leuchtet :frosch="lupe.frosch" :hoch="lupe.hoch" :boegen="lupe.boegen" />
  <NegativStrahl v-else-if="bild.art === 'punkte'" :von="bild.von" :bis="bild.bis" :strich="bild.strich" :schrift="bild.schrift" alt="Zahlenstrahl mit Karten">
    <template #default="{ x }">
      <template v-for="k in karten" :key="k.t">
        <g v-if="k.da > 0" :opacity="k.da" :transform="`translate(${x(k.w)} ${(k.da - 1) * 40})`">
          <path :d="`M0 ${k.y + 18}V112`" class="n6-stiel" /><circle cy="112" r="6" class="n6-punkt" />
          <rect x="-39" :y="k.y - 22" width="78" height="44" rx="8" class="n6-karte" /><NegativZahl :text="k.t" :x="0" :y="k.y" :gross="k.t.includes('{') ? 20 : 24" />
        </g>
      </template>
    </template>
  </NegativStrahl>
  <div v-else class="n6-zeilen">
    <p v-for="(r, i) in zeilen" :key="i" class="n6-zeile" :style="{ opacity: r.da, transform: `translateY(${(r.da - 1) * 24}px)` }"><BruchText :text="r.z[0]" /><span class="n6-teil" :class="{ 'n6-teil--an': r.an }"><BruchText :text="r.z[1]" /></span><BruchText :text="r.z[2]" /></p>
  </div>
</template>

<style scoped>
.n6-stiel { fill: none; stroke: var(--aufg-antwort-a-1); stroke-width: 3; }
.n6-punkt { fill: var(--aufg-antwort-a-1); }
.n6-karte { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); stroke-width: 2; }
.n6-zeilen { display: flex; flex-direction: column; align-items: center; gap: 4px; color: var(--aufg-frage-text); font-size: 26px; font-weight: var(--gewicht-fett); }
.n6-zeile { display: flex; align-items: center; min-height: 54px; margin: 0; white-space: pre; }
.n6-teil { margin: 0 -5px; padding: 2px 5px; border: var(--linie-mittel) solid transparent; border-radius: var(--radius-klein); }
.n6-teil--an { color: var(--aufg-gold-1); border-color: var(--aufg-gold-1); }
</style>
