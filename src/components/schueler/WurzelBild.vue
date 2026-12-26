<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Potenzen und Wurzeln» (Daten: PBild in wurzelBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich etwas. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { PBild } from '../../api/wurzelBau'
import { tausender } from '../../api/zahlAnzeige'
import WurzelPunkte from './WurzelPunkte.vue'
import { quadrat, breiteVon, reihenBild, restBild, schichtenBild, umlegenBild, winkelBild } from './wurzelPunkte'

const props = defineProps<{ bild: PBild; fertig: boolean }>()
/* ---------- Eine Uhr von 0 bis 1, sobald die Karte gelöst ist ---------- */
const lauf = ref(props.fertig ? 1 : 0)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
watch(() => props.fertig, (f) => {
  cancelAnimationFrame(uhr)
  if (!f || ruhig) { lauf.value = f ? 1 : 0; return }
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; lauf.value = Math.min(1, (t - t0) / 1100); if (lauf.value < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const weich = computed(() => lauf.value * lauf.value * (3 - 2 * lauf.value))

const punkte = computed(() => {
  const b = props.bild, f = props.fertig
  switch (b.art) {
    case 'reihen': return { ...reihenBild(b.n, b.da, f, b.hell), name: `${f ? b.n : b.da} Reihen mit je ${b.n} Plättchen` }
    case 'rest': return { ...restBild(b.n, b.seite, f), name: f ? `Quadrat mit ${b.seite} Plättchen in jeder Reihe, ${b.n - b.seite ** 2} bleiben übrig` : `${b.n} Plättchen` }
    case 'winkel': return { ...winkelBild(b.n, b.ecke || f, !!b.ecke && f), name: `Quadrat mit ${b.n} Plättchen in jeder Reihe${b.ecke || f ? ', rechts und unten liegen Plättchen an' : ''}` }
    case 'schichten': return { ...schichtenBild(b.n, f), name: `Quadrat aus ${f ? b.n : b.n - 1} Winkeln` }
    case 'umlegen': return { ...umlegenBild(b.n, f, b.quer), name: `Quadrat mit ${b.n} Plättchen in jeder Reihe${f ? ', ein Teil ist umgelegt' : ''}` }
    case 'kurz': return b.punkte ? { punkte: quadrat(b.n), breite: breiteVon(b.n), hoehe: breiteVon(b.n), name: `${b.n} Reihen mit je ${b.n} Plättchen` } : null
    default: return null
  }
})
/** Unter den Schichten steht die Summe */
const summe = computed(() => (props.bild.art === 'schichten' ? Array.from({ length: props.bild.n }, (_, i) => 2 * i + 1) : []))
const balken = computed(() => { const b = props.bild; if (b.art !== 'balken') return []; const m = Math.max(b.a.wert, b.b.wert); return [b.a, b.b].map((x, i) => ({ ...x, y: 20 + i * 80, l: (x.wert / m) * 330 * weich.value })) })

/* ---------- Flächen ohne einzelne Plättchen ---------- */
const S = 150, X = 130, Y = 26, D = 22
const teile = computed(() => {
  const b = props.bild
  if (b.art !== 'flaeche') return []
  const w = weich.value, nur = (i: number) => (b.teile === i ? w : b.teile > i ? 1 : 0)
  if (b.weg) {
    /* Zuerst ist das Quadrat voll. Die Spalte rechts und die Reihe unten rücken weg */
    const r = nur(1), u = nur(2)
    return [{ x: X, y: Y, b: S - D, h: S - D, k: 'blau', o: 1 }, { x: X, y: Y + S - D + u * 24, b: S - D, h: D, k: b.teile === 2 ? 'orange' : 'blau', o: 1 - 0.65 * u }, { x: X + S - D + r * 24, y: Y, b: D, h: S, k: 'orange', o: 1 - 0.65 * r }]
  }
  const r = nur(1), u = nur(2), e = nur(3)
  return [{ x: X, y: Y, b: S, h: S, k: 'blau', o: 1 }, { x: X + S + (1 - r) * 40, y: Y, b: D, h: S, k: 'orange', o: r }, { x: X, y: Y + S + (1 - u) * 20, b: S, h: D, k: 'orange', o: u }, { x: X + S + (1 - e) * 20, y: Y + S + (1 - e) * 10, b: D, h: D, k: 'gelb', o: e }]
})
const spalten = computed(() => {
  const b = props.bild
  if (b.art !== 'spalten') return null
  /* Der Streifen dreht sich um 90 Grad und liegt danach unten */
  const w = weich.value, d = b.k * D, l = S - d, a = { x: X + l + d / 2, y: Y + l / 2 }, z = { x: X + l / 2, y: Y + S + d / 2 }
  return { l, d, m: { x: a.x + (z.x - a.x) * w, y: a.y + (z.y - a.y) * w }, dreh: 90 * w, rest: { x: X + l + w * 14, y: Y + l + w * d }, w }
})
</script>

<template>
  <div class="wb">
    <WurzelPunkte v-if="punkte" v-bind="punkte" />
    <p v-if="summe.length" class="wb-zeile"><template v-for="(z, i) in summe" :key="z"><span :class="{ 'wb-neu': i === summe.length - 1, 'wb-aus': i === summe.length - 1 && !fertig }">{{ i ? '+ ' : '' }}{{ z }}</span></template></p>
    <p v-if="bild.art === 'kurz'" class="wb-gross">
      <template v-if="bild.punkte"><span class="wb-auf" :style="{ opacity: weich }">{{ bild.n }} ⋅ {{ bild.n }} = <b class="wb-hell">{{ bild.n }}²</b></span></template>
      <template v-else>{{ bild.n }}² = <span class="wb-auf wb-hell" :class="{ 'wb-aus': !fertig }" :style="{ opacity: weich }">{{ bild.n }} ⋅ {{ bild.n }}</span></template>
    </p>
    <p v-else-if="bild.art === 'endet'" class="wb-gross">
      <template v-for="i in 2" :key="i">{{ i === 2 ? ' ⋅ ' : '' }}{{ Math.floor(bild.n / 10) }}<b class="wb-hell">{{ bild.n % 10 }}</b></template> = <span class="wb-leer">□□</span><b class="wb-hell"><span v-if="!fertig">□</span><span v-else :style="{ opacity: weich }">{{ (bild.n * bild.n) % 10 }}</span></b>
    </p>
    <svg v-else-if="bild.art === 'balken'" viewBox="0 0 440 170" class="wb-svg" role="img" :aria-label="`Zwei Balken: ${bild.a.text} und ${bild.b.text}`">
      <g v-for="(b, i) in balken" :key="i"><text x="20" :y="b.y + 4" class="wb-text wb-text--links">{{ b.text }}</text><rect x="20" :y="b.y + 14" width="330" height="30" rx="4" class="wb-spur" /><rect x="20" :y="b.y + 14" :width="b.l" height="30" rx="4" :class="i ? 'wb-orange' : 'wb-blau'" /><text x="362" :y="b.y + 36" class="wb-text wb-text--links" :style="{ opacity: weich }">{{ tausender(b.wert) }}</text></g>
    </svg>
    <svg v-else-if="bild.art === 'leer'" viewBox="0 0 440 220" class="wb-svg" role="img" :aria-label="`Quadrat mit ${bild.n} Plättchen`">
      <rect x="135" y="36" width="170" height="170" rx="6" class="wb-rahmen" /><text x="220" y="118" class="wb-text">{{ bild.n }}</text><text x="220" y="144" class="wb-text">Plättchen</text>
      <g :style="{ opacity: weich }"><text x="220" y="26" class="wb-text wb-text--neu">□</text><text x="112" y="129" class="wb-text wb-text--neu">□</text></g>
    </svg>
    <svg v-else-if="bild.art === 'flaeche'" viewBox="0 0 440 224" class="wb-svg" role="img" :aria-label="`Quadrat mit ${bild.n} Plättchen in jeder Reihe`">
      <rect v-for="(t, i) in teile" :key="i" :x="t.x" :y="t.y" :width="t.b" :height="t.h" :class="`wb-${t.k}`" :opacity="t.o" />
      <text :x="X + S / 2" y="18" class="wb-text">{{ bild.n }}</text><text :x="X - 12" :y="Y + S / 2 + 7" class="wb-text wb-text--rechts">{{ bild.n }}</text>
    </svg>
    <svg v-else-if="spalten && bild.art === 'spalten'" viewBox="0 0 440 226" class="wb-svg" role="img" :aria-label="`Quadrat mit ${bild.n} Plättchen in jeder Reihe`">
      <rect :x="X" :y="Y" :width="spalten.l" :height="S" class="wb-blau" />
      <rect :x="-spalten.d / 2" :y="-spalten.l / 2" :width="spalten.d" :height="spalten.l" class="wb-orange" :transform="`translate(${spalten.m.x} ${spalten.m.y}) rotate(${spalten.dreh})`" />
      <rect :x="spalten.rest.x" :y="spalten.rest.y" :width="spalten.d" :height="spalten.d" class="wb-gelb" />
      <g :style="{ opacity: 1 - weich }"><text :x="X + S / 2" y="18" class="wb-text">{{ bild.n }}</text><text :x="X - 12" :y="Y + S / 2 + 7" class="wb-text wb-text--rechts">{{ bild.n }}</text></g>
      <g :style="{ opacity: weich }"><text :x="X + spalten.l / 2" y="18" class="wb-text">{{ bild.n - bild.k }}</text><text :x="X - 12" :y="Y + S / 2 + 7" class="wb-text wb-text--rechts">{{ bild.n + bild.k }}</text></g>
    </svg>
    <svg v-else-if="bild.art === 'mitte'" viewBox="0 0 440 120" class="wb-svg" role="img" :aria-label="`Zahlenstrahl von ${bild.n - bild.k} bis ${bild.n + bild.k}`">
      <path d="M40 66h360" class="wb-linie" /><path v-for="i in 2 * bild.k + 1" :key="i" :d="`M${70 + ((i - 1) * 300) / (2 * bild.k)} 56v20`" class="wb-linie" />
      <text x="70" y="104" class="wb-text">{{ bild.n - bild.k }}</text><text x="370" y="104" class="wb-text">{{ bild.n + bild.k }}</text>
      <g :style="{ opacity: weich }"><path :d="`M${70 + 150 * weich} 66a6 6 0 1 0 .1 0M${370 - 150 * weich} 66a6 6 0 1 0 .1 0`" class="wb-orange" /><text x="220" y="104" class="wb-text wb-text--neu">{{ bild.n }}</text></g>
    </svg>
  </div>
</template>

<style scoped>
.wb { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; color: var(--aufg-frage-text); }
.wb p { margin: 0; }
.wb-svg { display: block; width: min(100%, 480px); }
.wb-zeile { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.3em; font-size: 22px; font-weight: var(--gewicht-fett); }
.wb-gross { font-size: 40px; font-weight: var(--gewicht-fett); line-height: 1.3; }
.wb-hell, .wb-neu { color: var(--aufg-bild-orange); }
.wb-aus { visibility: hidden; }
.wb-leer { opacity: 0.45; }
.wb-text { fill: var(--aufg-frage-text); font-size: 21px; font-weight: 700; text-anchor: middle; }
.wb-text--links { text-anchor: start; }
.wb-text--rechts { text-anchor: end; }
.wb-text--neu { fill: var(--aufg-bild-orange); }
.wb-spur { fill: var(--aufg-zweit-flaeche); }
.wb-rahmen { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-bild-blau); stroke-width: 4; }
.wb-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.wb-blau { fill: var(--aufg-bild-blau); }
.wb-orange { fill: var(--aufg-bild-orange); }
.wb-gelb { fill: var(--aufg-bild-gelb); }
</style>
