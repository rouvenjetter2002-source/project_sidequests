<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Level 7: magisches Quadrat, Spalten «stimmt» und «stimmt nicht», alle möglichen Vorzeichen (Daten: NBild in negativBau.ts). «lauf» geht von 0 bis 1, sobald die Karte gelöst ist. */
import { computed } from 'vue'
import type { NBild } from '../../api/negativBau'
import { mz } from '../../api/negativSpiel'
import NegativQuadrat from './NegativQuadrat.vue'

const props = defineProps<{ bild: Extract<NBild, { art: 'quadrat' | 'spalten' | 'zeichen' }>; lauf: number }>()
const weich = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)
/* ---------- Quadrat: Ein Feld nach dem anderen leuchtet auf, dann rutscht die Zahl hinein ---------- */
const hell = computed(() => { const b = props.bild; return b.art === 'quadrat' ? (b.ganz ? b.dabei : b.dabei.filter((_, i) => props.lauf * b.dabei.length > i)) : [] })
const zahl = computed(() => weich(props.lauf))
/* ---------- Spalten: Jede hat so viele Plätze, wie es Beispiele gibt ---------- */
const spalten = computed(() => {
  const b = props.bild
  if (b.art !== 'spalten') return []
  return [true, false].map((ok) => ({ ok, l: b.l.map((x, i) => ({ t: x.t, da: x.ok !== ok ? 0 : i < b.neu ? 1 : i === b.neu ? weich(props.lauf) : 0, i })).filter((x) => b.l[x.i].ok === ok) }))
})
/* ---------- Möglichkeiten: nacheinander durchstreichen ---------- */
const strich = (j: number) => { const b = props.bild; if (b.art !== 'zeichen') return 0; const n = b.neu.indexOf(j); return b.weg.includes(j) ? 1 : n < 0 ? 0 : Math.min(1, Math.max(0, props.lauf * b.neu.length - n)) }
const ton = (f: string) => ({ color: `var(--aufg-bild-${{ Rot: 'rot', Blau: 'blau', Grün: 'gruen', Gelb: 'gelb' }[f]})` })
</script>

<template>
  <NegativQuadrat v-if="bild.art === 'quadrat'" class="n7-quadrat" :zahlen="bild.zahlen" :dabei="hell">
    <template #leer="{ feld }"><span v-if="bild.neu === feld" class="n7-neu"><span v-if="lauf === 0">?</span><span v-else :style="{ opacity: zahl, transform: `translateY(${(zahl - 1) * 40}px)` }">{{ mz(bild.wert ?? 0) }}</span></span></template>
  </NegativQuadrat>
  <div v-else-if="bild.art === 'spalten'" class="n7-spalten">
    <div v-for="s in spalten" :key="String(s.ok)" class="n7-spalte" :class="{ 'n7-spalte--ja': s.ok }">
      <b>{{ s.ok ? '✓ stimmt' : '✗ stimmt nicht' }}</b>
      <div class="n7-platz"><p v-for="x in s.l" :key="x.i" :style="{ opacity: x.da, transform: `translateY(${(x.da - 1) * 40}px)` }">{{ x.da > 0 ? x.t : '\u00a0' }}</p></div>
    </div>
  </div>
  <div v-else class="n7-liste" :class="{ 'n7-liste--zwei': bild.reihen.length > 4 }" role="img" aria-label="Alle möglichen Vorzeichen">
    <table v-for="h in bild.reihen.length > 4 ? 2 : 1" :key="h">
      <thead><tr><th v-for="f in bild.farben" :key="f" :style="ton(f)">{{ f }}</th></tr></thead>
      <tbody><tr v-for="(m, i) in bild.reihen.slice((h - 1) * 4, h * 4)" :key="m" :style="{ '--weg': strich((h - 1) * 4 + i) }"><td v-for="(c, k) in m" :key="k" :class="{ 'n7-hell': bild.hell === k && lauf > 0 && !strich((h - 1) * 4 + i) }">{{ c }}</td></tr></tbody>
    </table>
  </div>
</template>

<style scoped>
.n7-quadrat { width: min(100%, 300px); }
.n7-neu { color: var(--aufg-gold-1); }
.n7-neu span { display: inline-block; }
.n7-spalten { display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-3); width: min(100%, 480px); color: var(--aufg-frage-text); }
.n7-spalte { box-sizing: border-box; min-width: 0; padding: var(--abstand-2); text-align: center; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-fast-ring); border-radius: var(--radius-klein); }
.n7-spalte--ja { border-color: var(--aufg-richtig); }
.n7-platz { min-height: 88px; }
.n7-platz p { display: flex; align-items: center; justify-content: center; min-height: 44px; margin: 0; font-size: 18px; font-weight: var(--gewicht-fett); }
.n7-liste { display: flex; justify-content: center; gap: var(--abstand-5); color: var(--aufg-frage-text); }
table { border-collapse: collapse; }
th { min-width: 44px; padding: 2px 4px; font-size: var(--text-normal); }
td { height: 32px; font-size: 24px; font-weight: var(--gewicht-fett); line-height: 1; text-align: center; opacity: calc(1 - var(--weg) * 0.6); }
.n7-hell { color: var(--aufg-gold-1); }
/* Der Strich wächst von links nach rechts */
tbody tr { background: linear-gradient(var(--aufg-fast-ring), var(--aufg-fast-ring)) no-repeat left center / calc(var(--weg) * 100%) 3px; }
@media (max-width: 600px) { .n7-platz p { font-size: 15px; } .n7-liste { gap: var(--abstand-3); } th { min-width: 40px; padding: 2px; } }
</style>
