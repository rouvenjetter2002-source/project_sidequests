<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Dezimalzahlen» (Daten: DBild in dezimalBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich etwas. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { DBild } from '../../api/dezimalBau'
import { dez, dezMit, STELLEN } from '../../api/dezimalSpiel'
import DezimalSchoko from './DezimalSchoko.vue'
import DezimalTafel from './DezimalTafel.vue'
import DezimalZaehler from './DezimalZaehler.vue'
import TeilerTafel from './TeilerTafel.vue'

const props = defineProps<{ bild: DBild; fertig: boolean }>()
/* ---------- Eine Uhr von 0 bis 1, sobald die Karte gelöst ist ---------- */
const lauf = ref(props.fertig ? 1 : 0)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
watch(() => props.fertig, (f) => {
  cancelAnimationFrame(uhr)
  if (!f || ruhig) { lauf.value = f ? 1 : 0; return }
  const dauer = props.bild.art === 'lupe' && props.bild.zeig === 'teile' ? props.bild.skala.teile * 160 : props.bild.art === 'zaehler' ? 1500 : 900
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; lauf.value = Math.min(1, (t - t0) / dauer); if (lauf.value < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))

/* ---------- Bündeln: Je zehn rücken zusammen ---------- */
const buendel = computed(() => {
  const b = props.bild
  if (b.art !== 'buendeln') return null
  const voll = Math.floor(b.n / 10) * 10, klein = b.was === 'stueckchen', weich = lauf.value * lauf.value * (3 - 2 * lauf.value)
  const teile = Array.from({ length: b.n }, (_, i) => {
    const offen = i < voll ? 1 - weich : 1, k = i % 10, g = Math.floor(i / 10)
    /* Stückchen liegen nebeneinander, Reihen untereinander. Die Zehn bleibt beim Zusammenrücken in der Mitte. */
    return klein ? { x: 240 + (k - 5) * 26 + (k - 4.5) * 14 * offen + (k > 4 ? 5 : -5) * offen, y: 14 + g * 46 } : { x: 18 + g * 154, y: 98 + (k - 5) * 12 + (k - 4.5) * 5 * offen + (k > 4 ? 3 : -3) * offen }
  })
  return { klein, teile, hoehe: klein ? 14 + Math.ceil(b.n / 10) * 46 : 200 }
})
/* ---------- Ziffern: Verdeckte Spalten gehen auf ---------- */
const auf = computed(() => lauf.value > 0.3)
const ziffern = computed(() => {
  const b = props.bild
  if (b.art === 'ziffern') return b.ziffern.map((z, i) => (b.neu.includes(i) && !auf.value ? '?' : z))
  if (b.art === 'einordnen') return [b.schoko.t, b.schoko.r, b.schoko.s].map((z, i) => (auf.value ? String(z) : i === b.hell ? '?' : ''))
  return []
})
/* ---------- Lupe ---------- */
const lupe = computed(() => {
  const b = props.bild
  if (b.art !== 'lupe') return null
  const { von: a, gross, teile, wert } = b.skala, x = (i: number) => 40 + (i / teile) * 400
  return {
    klein: Array.from({ length: 4 }, (_, i) => ({ x: 105 + i * 90, t: dez(a + (i - 1) * gross) })), fein: Array.from({ length: 3 * teile + 1 }, (_, i) => 105 + (i * 90) / teile),
    striche: Array.from({ length: teile + 1 }, (_, i) => ({ x: x(i), lang: i % teile ? 20 : 30 })), a: dez(a), b: dez(a + gross), marke: x(((wert - a) / gross) * teile),
    teile: b.zeig === 'teile' ? Array.from({ length: teile }, (_, i) => ({ x: x(i + 0.5), n: i + 1, da: lauf.value * teile >= i + 1 })) : [], eins: b.zeig === 'strich' ? { x: x(1), t: dez(a + gross / teile) } : null, bis: x(1) - x(0),
  }
})
/* ---------- Zwei Zahlen untereinander ---------- */
const vergleich = computed(() => {
  const b = props.bild
  if (b.art !== 'vergleich') return null
  const breite = 460 / (b.stellen + 1)
  return { breite, namen: STELLEN.slice(0, b.stellen + 1), hell: b.hell, reihen: b.zahlen.map((z) => { const da = dez(z).replace('.', ''); return [...dezMit(z, b.stellen).replace('.', '')].map((t, i) => ({ t, neu: i >= da.length })) }) }
})
/* ---------- Wie weit ist es bis zum Ziel? ---------- */
const naehe = computed(() => {
  const b = props.bild
  if (b.art !== 'naehe') return null
  const ab = b.zahlen.map((z) => Math.abs(z - b.ziel)), weit = Math.max(...ab), seiten = b.zahlen.map((z) => Math.sign(z - b.ziel)), beide = seiten[0] !== seiten[1]
  /* Liegen beide Zahlen auf derselben Seite, steht das Ziel am Rand */
  const mitte = beide ? 240 : seiten[0] > 0 ? 45 : 435, x = (z: number) => mitte + ((z - b.ziel) / weit) * (beide ? 185 : 370)
  return { ziel: { x: mitte, t: dez(b.ziel) }, zahlen: b.zahlen.map((z, i) => {
    const p = x(z), breit = Math.abs(p - mitte) * lauf.value
    return { x: p, t: dez(z), y: i ? 128 : 72, zahlY: i ? 158 : 58, ab: dez(ab[i]), abX: mitte + (p - mitte) / 2, abY: i ? 188 : 28, links: seiten[i] > 0 ? mitte : mitte - breit, breit, kurz: ab[i] < ab[1 - i] }
  }) }
})
</script>

<template>
  <div class="db">
    <svg v-if="buendel" :viewBox="`0 0 480 ${buendel.hoehe}`" class="db-svg" role="img" :aria-label="`${bild.art === 'buendeln' ? bild.n : ''} ${buendel.klein ? 'Stückchen, je 10 in einer Zeile' : 'Reihen, je 10 in einem Stapel'}`">
      <template v-if="buendel.klein"><rect v-for="(t, i) in buendel.teile" :key="i" :x="t.x" :y="t.y" width="26" height="26" rx="3" class="db-schoko" /></template>
      <g v-for="(t, i) in buendel.teile" v-else :key="`r${i}`" :transform="`translate(${t.x} ${t.y})`"><rect width="136" height="12" rx="2" class="db-schoko" /><path :d="Array.from({ length: 9 }, (_, k) => `M${(k + 1) * 13.6} 0v12`).join('')" class="db-rille" /></g>
    </svg>
    <template v-else-if="bild.art === 'einordnen'"><DezimalSchoko :schoko="bild.schoko" class="db-schmal" /><DezimalTafel :ziffern="ziffern" :neu="[bild.hell]" :hell="bild.hell" /></template>
    <DezimalTafel v-else-if="bild.art === 'ziffern'" :ziffern="ziffern" :neu="bild.neu" :hell="auf ? bild.hell : undefined" />
    <TeilerTafel v-else-if="bild.art === 'tafel'" :stellen="bild.stellen" :wandern="bild.wandern" :los="fertig" :namen="STELLEN" :hell="fertig ? bild.hell : undefined" />
    <svg v-else-if="vergleich" viewBox="0 0 480 176" class="db-svg" role="img" :aria-label="`${bild.art === 'vergleich' ? bild.zahlen.map(dez).join(' und ') : ''} in der Stellentafel untereinander`">
      <g v-for="(n, i) in vergleich.namen" :key="n">
        <rect :x="10 + i * vergleich.breite" y="4" :width="vergleich.breite" height="168" class="db-feld" />
        <text :x="10 + (i + 0.5) * vergleich.breite" y="28" class="db-text db-text--klein">{{ n }}</text>
        <text v-for="(r, k) in vergleich.reihen" :key="k" :x="10 + (i + 0.5) * vergleich.breite" :y="86 + k * 66" class="db-text db-ziffer" :class="{ 'db-text--neu': r[i].neu }" :style="{ opacity: r[i].neu ? lauf : 1 }">{{ r[i].t }}</text>
      </g>
      <path d="M10 38h460M10 105h460" class="db-gitter" />
      <rect v-if="vergleich.hell !== undefined" :x="10 + vergleich.hell * vergleich.breite" y="4" :width="vergleich.breite" height="168" class="db-hell" :style="{ opacity: lauf }" />
      <circle v-for="k in 2" :key="k" :cx="10 + vergleich.breite" :cy="18 + k * 66" r="5.5" class="db-punkt" />
    </svg>
    <svg v-else-if="naehe" viewBox="0 0 480 200" class="db-svg" role="img" :aria-label="`Zahlenstrahl mit ${naehe.zahlen[0].t}, ${naehe.zahlen[1].t} und dem Ziel ${naehe.ziel.t}`">
      <path d="M10 100h460" class="db-linie" />
      <template v-for="z in naehe.zahlen" :key="z.t">
        <rect :x="z.links" :y="z.y - 5" :width="z.breit" height="10" class="db-weg" :class="{ 'db-weg--kurz': z.kurz }" />
        <path :d="`M${z.x} 100V${z.y}`" class="db-linie" />
      </template>
      <path :d="`M${naehe.ziel.x} 72V128`" class="db-linie db-ziel" />
      <template v-for="z in naehe.zahlen" :key="`t${z.t}`">
        <text :x="z.x" :y="z.zahlY" class="db-text">{{ z.t }}</text>
        <text :x="z.abX" :y="z.abY" class="db-text" :class="{ 'db-text--neu': z.kurz }" :style="{ opacity: lauf }">{{ z.ab }}</text>
      </template>
      <text :x="naehe.ziel.x + (naehe.ziel.x >= 240 ? 20 : -20)" y="92" class="db-text db-text--ziel">{{ naehe.ziel.t }}</text>
    </svg>
    <DezimalZaehler v-else-if="bild.art === 'zaehler'" :wert="bild.von + (bild.nach - bild.von) * lauf" :stellen="bild.stellen" />
    <svg v-else-if="lupe" viewBox="0 0 480 214" class="db-svg" role="img" :aria-label="`Skala zwischen ${lupe.a} und ${lupe.b}, vergrössert`">
      <path d="M195 46L20 92M285 46L460 92" class="db-strahl" /><rect x="195" y="8" width="90" height="38" class="db-glas" />
      <path :d="`M105 40h270${lupe.fein.map((x) => `M${x} 40v-7`).join('')}${lupe.klein.map((k) => `M${k.x} 40v-14`).join('')}`" class="db-fein" />
      <text v-for="k in lupe.klein" :key="k.t" :x="k.x" y="66" class="db-text db-text--klein">{{ k.t }}</text>
      <rect x="10" y="92" width="460" height="116" rx="14" class="db-glas" />
      <rect v-if="lupe.eins" x="40" y="128" :width="lupe.bis" height="12" class="db-teil" :style="{ opacity: lauf }" />
      <path d="M40 140h400" class="db-linie" /><path v-for="s in lupe.striche" :key="s.x" :d="`M${s.x} 140v${-s.lang}`" class="db-linie" />
      <text v-for="t in lupe.teile" :key="t.n" :x="t.x" y="162" class="db-text db-text--zaehl" :class="{ 'db-aus': !t.da }">{{ t.n }}</text>
      <text x="40" y="194" class="db-text">{{ lupe.a }}</text><text x="440" y="194" class="db-text">{{ lupe.b }}</text>
      <text v-if="lupe.eins" :x="lupe.eins.x + 8" y="170" class="db-text db-text--neu" :style="{ opacity: lauf }">{{ lupe.eins.t }}</text>
      <path v-if="bild.art === 'lupe' && !bild.ohne" :d="`M${lupe.marke} 118l-7 -18h14z`" class="db-marke" />
    </svg>
  </div>
</template>

<style scoped>
.db { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.db-svg { display: block; width: min(100%, 500px); }
.db-schmal { max-width: 340px; }
.db-schoko { fill: var(--aufg-bild-schoko); stroke: var(--aufg-bild-schoko-kante); stroke-width: 1.5; }
.db-rille { fill: none; stroke: var(--aufg-bild-schoko-kante); stroke-width: 1.5; }
.db-glas { fill: none; stroke: var(--aufg-bild-blau); stroke-width: 3; }
.db-strahl { fill: none; stroke: var(--aufg-bild-blau); stroke-width: 2; stroke-dasharray: 5 5; }
.db-fein { fill: none; stroke: var(--aufg-frage-text); stroke-width: 1.5; }
.db-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; }
.db-teil { fill: var(--aufg-bild-orange); }
.db-marke { fill: var(--aufg-bild-orange); }
.db-text { fill: var(--aufg-frage-text); font-size: 22px; font-weight: 700; text-anchor: middle; }
.db-text--klein { font-size: 17px; }
.db-text--zaehl { fill: var(--aufg-bild-gelb); font-size: 19px; }
.db-text--neu { fill: var(--aufg-bild-orange); }
.db-text--ziel { fill: var(--aufg-bild-gelb); }
.db-ziffer { font-size: 42px; }
.db-feld { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 2; }
.db-gitter { stroke: var(--aufg-chip-rand); stroke-width: 2; }
.db-punkt { fill: var(--aufg-frage-text); }
.db-hell { fill: none; stroke: var(--aufg-bild-gelb); stroke-width: 5; }
.db-weg { fill: var(--aufg-chip-rand); }
.db-weg--kurz { fill: var(--aufg-bild-orange); }
.db-ziel { stroke: var(--aufg-bild-gelb); }
.db-aus { visibility: hidden; }
</style>
