<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Negative Zahlen» (Daten: NBild in negativBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich etwas. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { NBild } from '../../api/negativBau'
import { mz } from '../../api/negativSpiel'
import NegativBild2 from './NegativBild2.vue'
import NegativBild3 from './NegativBild3.vue'
import NegativBild4 from './NegativBild4.vue'
import NegativBild5 from './NegativBild5.vue'
import NegativBild6 from './NegativBild6.vue'
import NegativBild7 from './NegativBild7.vue'
import NegativLeine from './NegativLeine.vue'
import NegativSkala from './NegativSkala.vue'
import NegativStrahl from './NegativStrahl.vue'
import NegativThermometer from './NegativThermometer.vue'

const props = defineProps<{ bild: NBild; fertig: boolean }>()
/* ---------- Eine Uhr von 0 bis 1, sobald die Karte gelöst ist ---------- */
const lauf = ref(props.fertig ? 1 : 0)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
/** So viele Schritte macht die Bewegung */
const schritte = computed(() => { const b = props.bild; return b.art === 'thermo' ? Math.abs(b.zu - b.wert) : b.art === 'huepfen' ? Math.round(Math.abs(b.ziel - b.start) / b.strich) : b.art === 'mitte' ? 3 : b.art === 'plaetze' ? 1 : b.art === 'spiegel' ? 1 : b.art === 'lupe' ? (b.tut === 'stueck' ? 4 : Math.round((b.stueck + 1 - b.wert) * b.teile)) : b.art === 'punkte' ? Math.max(2, b.neu.length * 2) : b.art === 'lift' ? Math.abs(b.ziel - b.start) : b.art === 'satz' ? 3 : b.art === 'plaettchen' ? (b.tut === 'ruhig' ? 1 : b.tut === 'paare' ? Math.min(b.plus, b.minus) : Math.max(b.p ?? 0, b.m ?? 0)) : b.art === 'schalter' ? (b.tut === 'fertig' ? 1 : b.n * 1.8) : b.art === 'maschine' ? (b.lauf === 'still' ? 1 : 5) : 4 })
watch(() => props.fertig, (f) => {
  cancelAnimationFrame(uhr)
  if (!f || ruhig) { lauf.value = f ? 1 : 0; return }
  const dauer = props.bild.art === 'skala' ? 1800 : Math.min(3200, Math.max(1200, schritte.value * 420))
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; lauf.value = Math.min(1, (t - t0) / dauer); if (lauf.value < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const weich = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)

/** Hüpfen von a nach b in n Sprüngen: Ort, Höhe und die Bögen, die schon gemacht sind */
function sprung(a: number, b: number, n: number, t: number) {
  const w = t * n, i = Math.min(n - 1, Math.floor(w)), q = t === 1 ? 1 : w - i, d = (b - a) / n
  return { x: a + (i + weich(q)) * d, hoch: Math.sin(Math.PI * q) * 30, boegen: Array.from({ length: t === 1 ? n : i }, (_, j): [number, number] => [a + j * d, a + (j + 1) * d]) }
}
const huepf = computed(() => { const b = props.bild; return b.art === 'huepfen' ? sprung(b.start, b.ziel, schritte.value, lauf.value) : null })
const paar = computed(() => {
  const b = props.bild
  if (b.art !== 'mitte' || b.zeigt !== 'treffen') return null
  const m = (b.a + b.b) / 2, l = sprung(b.a, m, 3, lauf.value), r = sprung(b.b, m, 3, lauf.value)
  /* Am Schluss sitzen sie nebeneinander */
  const neben = (b.b - b.a) * 0.028
  return { froesche: [{ x: Math.min(l.x, m - neben), hoch: l.hoch }, { x: Math.max(r.x, m + neben), hoch: r.hoch }], boegen: [...l.boegen, ...r.boegen], m }
})
/* ---------- Der Strahl klappt nach links auf ---------- */
const N = 4
const klapp = computed(() => Math.cos(Math.PI * (1 - weich(lauf.value))))
const sx = (k: number) => 280 + k * 58
</script>

<template>
  <div class="nb">
    <NegativThermometer v-if="bild.art === 'thermo'" class="nb-thermo" :von="bild.von" :bis="bild.bis" :jede="bild.jede" :wert="bild.wert + (bild.zu - bild.wert) * lauf" />
    <NegativSkala v-else-if="bild.art === 'skala'" :szene="bild.szene" :zeilen="bild.zeilen" :null="bild.null" :ziel="bild.ziel" :wert="bild.wert" :still="bild.still" :lauf="weich(lauf)" />
    <NegativStrahl v-else-if="bild.art === 'huepfen'" :von="bild.von" :bis="bild.bis" :strich="bild.strich" :schrift="bild.schrift" :boegen="huepf!.boegen" :froesche="[...(bild.sitzt ? [{ x: bild.ziel, blass: true }] : []), { x: huepf!.x, hoch: huepf!.hoch }]" />
    <NegativLeine v-else-if="bild.art === 'leine'" :von="bild.von" :bis="bild.bis" :schritt="bild.schritt" :da="bild.da" :haengt="fertig ? Object.fromEntries(bild.karten.map((k) => [k, k])) : {}" faellt />
    <NegativStrahl
      v-else-if="bild.art === 'mitte'" :von="bild.a - (bild.b - bild.a) * 0.06" :bis="bild.b + (bild.b - bild.a) * 0.06" :strich="0" :schrift="bild.verdeckt && lauf === 0 ? [0] : bild.zeigt === 'abstand' ? [bild.a, 0, bild.b] : paar && lauf === 1 ? [bild.a, paar.m, bild.b] : [bild.a, bild.b]"
      :froesche="paar?.froesche" :boegen="paar?.boegen" alt="Zahlenstrahl zwischen zwei Zahlen"
    >
      <template #default="{ x }">
        <template v-if="bild.art === 'mitte' && bild.zeigt === 'abstand' && lauf > 0">
          <path :d="`M${x(bild.a)} 84H${x(bild.a) + (x(0) - x(bild.a)) * Math.min(1, lauf * 2)}`" class="nb-stueck" /><text v-if="lauf >= 0.5" :x="(x(bild.a) + x(0)) / 2" y="66" class="nb-text">{{ -bild.a }}</text>
          <path v-if="lauf > 0.5" :d="`M${x(0)} 84H${x(0) + (x(bild.b) - x(0)) * (lauf * 2 - 1)}`" class="nb-stueck nb-stueck--zwei" /><text v-if="lauf === 1" :x="(x(0) + x(bild.b)) / 2" y="66" class="nb-text">{{ bild.b }}</text>
        </template>
      </template>
    </NegativStrahl>
    <NegativBild3 v-else-if="bild.art === 'lift' || bild.art === 'satz' || bild.art === 'richtung'" :bild="bild" :lauf="weich(lauf)" />
    <NegativBild4 v-else-if="bild.art === 'plaettchen' || bild.art === 'mauer'" :bild="bild" :lauf="lauf" />
    <NegativBild5 v-else-if="bild.art === 'tafel' || bild.art === 'schalter' || bild.art === 'maschine'" :bild="bild" :lauf="lauf" />
    <NegativBild6 v-else-if="bild.art === 'lupe' || bild.art === 'punkte' || bild.art === 'schritt'" :bild="bild" :lauf="lauf" />
    <NegativBild7 v-else-if="bild.art === 'quadrat' || bild.art === 'spalten' || bild.art === 'zeichen'" :bild="bild" :lauf="lauf" />
    <NegativBild2 v-else-if="bild.art !== 'spiegel'" :bild="bild" :lauf="weich(lauf)" />
    <svg v-else viewBox="0 0 560 150" class="nb-spiegel" role="img" aria-label="Zahlenstrahl, der von der Null aus nach links wächst">
      <path d="M280 70H552" class="nb-linie" /><path v-for="k in N" :key="k" :d="`M${sx(k)} 58V82`" class="nb-linie" /><text v-for="k in N" :key="`r${k}`" :x="sx(k)" y="114" class="nb-text">{{ k * bild.schritt }}</text>
      <text v-if="lauf === 0" :x="sx(-bild.gesucht)" y="78" class="nb-text nb-text--gesucht">?</text>
      <g v-if="lauf > 0"><path :d="`M280 70H${280 - 272 * klapp}`" class="nb-linie nb-linie--neu" /><path v-for="k in N" :key="k" :d="`M${280 - 58 * k * klapp} 58V82`" class="nb-linie nb-linie--neu" /></g>
      <template v-if="lauf === 1"><text v-for="k in N" :key="`l${k}`" :x="sx(-k)" y="114" class="nb-text" :class="{ 'nb-text--gesucht': k === bild.gesucht }">{{ mz(-k * bild.schritt) }}</text></template>
      <path d="M280 48V92" class="nb-linie nb-linie--null" /><text x="280" y="114" class="nb-text nb-text--null">0</text>
    </svg>
  </div>
</template>

<style scoped>
.nb { display: flex; justify-content: center; width: 100%; padding: 8px 0; }
.nb-thermo { width: min(44%, 130px); }
.nb-spiegel { display: block; width: min(100%, 560px); overflow: visible; }
.nb-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.nb-linie--neu { stroke: var(--aufg-bild-rosa); }
.nb-linie--null { stroke: var(--aufg-gold-1); stroke-width: 5; }
.nb-text { fill: var(--aufg-frage-text); font-size: 24px; font-weight: 700; text-anchor: middle; }
.nb-text--null { fill: var(--aufg-gold-1); }
.nb-text--gesucht { fill: var(--aufg-bild-rosa); }
.nb-stueck { stroke: var(--aufg-bild-rosa); stroke-width: 7; stroke-linecap: round; }
.nb-stueck--zwei { stroke: var(--aufg-bild-orange); }
</style>
