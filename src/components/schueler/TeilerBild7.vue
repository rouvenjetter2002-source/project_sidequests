<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu Level 7 (Daten: TBild in teilerBau.ts). «lauf» geht von 0 bis 1, sobald die Karte gelöst ist. */
import { computed } from 'vue'
import type { TBild } from '../../api/teilerBau'
import TeilerSchraenke from './TeilerSchraenke.vue'
import TeilerTuer from './TeilerTuer.vue'

type Art = 'tuer' | 'drehen' | 'schraenke' | 'summe' | 'einzeln' | 'spalten' | 'tausch' | 'abstand'
const props = defineProps<{ bild: Extract<TBild, { art: Art }>; lauf: number }>()
const weich = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)
const glatt = computed(() => weich(props.lauf))
/* ---------- Eine Tür: Ein Kind nach dem anderen kommt vorbei ---------- */
const tuer = computed(() => {
  const b = props.bild
  if (b.art !== 'tuer') return null
  const da = Math.floor(props.lauf * b.k + 1e-6), breit = Math.min(60, 460 / b.k)
  const kinder = Array.from({ length: b.k }, (_, i) => ({ n: i + 1, x: 240 + (i - (b.k - 1) / 2) * breit, r: Math.min(22, breit / 2 - 2), dreht: i < da && b.nr % (i + 1) === 0, weg: i < da && b.nr % (i + 1) !== 0 }))
  return { kinder, offen: kinder.filter((k) => k.dreht).length % 2 === 1 }
})
/* ---------- Die Tür nach jedem Drehen ---------- */
const drehen = computed(() => {
  const b = props.bild
  if (b.art !== 'drehen') return []
  const n = b.mal + 1, breit = Math.min(84, 470 / n), k = Math.min(1, breit / 68)
  return Array.from({ length: n }, (_, i) => ({ i, k, x: 240 + (i - (n - 1) / 2) * breit - 30 * k, mitte: 240 + (i - (n - 1) / 2) * breit, o: i ? Math.min(1, Math.max(0, props.lauf * b.mal - i + 1)) : 1 }))
})
const schraenke = computed(() => { const b = props.bild; return b.art === 'schraenke' ? Array.from({ length: b.n }, (_, i) => b.offen.includes(i + 1) || (i + 1 === b.neu && props.lauf > 0)) : [] })
/* ---------- Zwei ungerade Zahlen in Zweierreihen, das einzelne Plättchen liegt aussen ---------- */
const einzeln = computed(() => {
  const b = props.bild
  if (b.art !== 'einzeln') return []
  const A = 34, reihe = (n: number, x0: number, seite: number) => Array.from({ length: n }, (_, i) => (i === n - 1 ? { x: x0 + (seite > 0 ? (n - 1) / 2 : 0) * A, y: seite > 0 ? 50 : 84, allein: true } : { x: x0 + (Math.floor(i / 2) + (seite > 0 ? 0 : 1)) * A, y: 50 + (i % 2) * 34, allein: false }))
  const la = ((b.a - 1) / 2) * A, lb = ((b.b - 1) / 2) * A, luecke = 86 * (1 - glatt.value), ganz = la + lb + luecke, x0 = 240 - ganz / 2
  return [...reihe(b.a, x0, 1).map((p) => ({ ...p, f: 'blau' })), ...reihe(b.b, x0 + la + luecke, -1).map((p) => ({ ...p, f: 'orange' }))]
})
/* ---------- Spalten: Jede hat so viele Plätze, wie es Beispiele gibt ---------- */
const spalten = computed(() => {
  const b = props.bild
  if (b.art !== 'spalten') return []
  return [true, false].map((ok) => ({ ok, l: b.l.map((x, i) => ({ t: x.t, ok: x.ok, i, da: i < b.neu ? 1 : i === b.neu ? glatt.value : 0 })).filter((x) => x.ok === ok) }))
})
/* ---------- Ziffern tauschen: Eine Ziffer wandert in die andere Spalte, die zweite macht dort Platz ---------- */
const tausch = computed(() => {
  const b = props.bild
  if (b.art !== 'tausch') return []
  const w = glatt.value
  return [{ z: String(b.a), i: 0, von: 150, zu: 330, wert: [10 * b.a, b.a], wer: b.wer === 'a' }, { z: b.b === null ? '?' : String(b.b), i: 1, von: 330, zu: 150, wert: [b.b ?? 0, 10 * (b.b ?? 0)], wer: b.wer === 'b' }]
    .map((t) => ({ ...t, x: t.wer ? t.von + (t.zu - t.von) * w : b.wer === 'b' ? t.zu : t.von, y: t.wer ? 88 - Math.sin(Math.PI * w) * 26 : 88, o: t.wer ? 1 : 0.35 * (b.wer === 'b' ? w : 1 - w) }))
})
const X = (v: number) => 34 + v * 45.8
</script>

<template>
  <svg v-if="bild.art === 'tuer' && tuer" viewBox="0 0 480 200" class="t7" role="img" :aria-label="`Schrank ${bild.nr}, die Kinder 1 bis ${bild.k} gehen vorbei`">
    <g transform="translate(200 8) scale(1.3)"><TeilerTuer :offen="tuer.offen" /></g><text x="300" y="70" class="t7-text t7-links">Schrank {{ bild.nr }}</text>
    <g v-for="k in tuer.kinder" :key="k.n" :transform="`translate(${k.x} ${k.dreht ? 146 : 158})`" :opacity="k.weg ? 0.35 : 1"><circle :r="k.r" class="t7-kind" :class="{ 't7-dreht': k.dreht }" /><text y="7" class="t7-text t7-klein">{{ k.n }}</text></g>
  </svg>
  <svg v-else-if="bild.art === 'drehen'" viewBox="0 0 480 130" class="t7" role="img" aria-label="Die Tür nach jedem Drehen">
    <g v-for="t in drehen" :key="t.i" :opacity="t.o"><g :transform="`translate(${t.x} ${88 - 80 * t.k}) scale(${t.k})`"><TeilerTuer :offen="t.i % 2 === 1" /></g><text :x="t.mitte" y="118" class="t7-text t7-klein">{{ t.i }}</text></g>
  </svg>
  <TeilerSchraenke v-else-if="bild.art === 'schraenke'" :offen="schraenke" :hell="lauf > 0 ? bild.neu : undefined" />
  <svg v-else-if="bild.art === 'summe'" viewBox="0 0 480 130" class="t7" role="img" :aria-label="`${bild.n} ist ${bild.p} plus eine andere Zahl`">
    <rect x="12" y="10" width="456" height="44" rx="8" class="t7-ganz" /><text x="240" y="40" class="t7-text">{{ bild.n }}</text>
    <rect x="12" y="66" :width="Math.max(52, (456 * bild.p) / bild.n) - 3" height="44" rx="8" class="t7-p" /><text :x="12 + Math.max(52, (456 * bild.p) / bild.n) / 2" y="96" class="t7-text">{{ bild.p }}</text>
    <rect :x="12 + Math.max(52, (456 * bild.p) / bild.n)" y="66" :width="456 - Math.max(52, (456 * bild.p) / bild.n)" height="44" rx="8" class="t7-rest" :class="{ 't7-voll': lauf > 0 }" :style="{ fillOpacity: lauf }" />
    <text :x="12 + (456 + Math.max(52, (456 * bild.p) / bild.n)) / 2" y="96" class="t7-text">{{ lauf > 0 ? bild.n - bild.p : '?' }}</text>
  </svg>
  <svg v-else-if="bild.art === 'einzeln'" viewBox="0 0 480 130" class="t7" role="img" :aria-label="`${bild.a} und ${bild.b} Plättchen in Paaren`">
    <circle v-for="(p, i) in einzeln" :key="i" :cx="p.x" :cy="p.y" r="13" :class="[`t7-${p.f}`, { 't7-allein': p.allein }]" />
  </svg>
  <div v-else-if="bild.art === 'spalten'" class="t7-spalten">
    <div v-for="s in spalten" :key="String(s.ok)" class="t7-spalte" :class="{ 't7-spalte--ja': s.ok }">
      <b>{{ s.ok ? '✓ stimmt' : '✗ stimmt nicht' }}</b>
      <div class="t7-platz"><p v-for="x in s.l" :key="x.i" :style="{ opacity: x.da, transform: `translateY(${(x.da - 1) * 40}px)` }">{{ x.da > 0 ? x.t : '\u00a0' }}</p></div>
    </div>
  </div>
  <svg v-else-if="bild.art === 'tausch'" viewBox="0 0 480 176" class="t7" role="img" aria-label="Eine Ziffer wechselt die Stelle">
    <g v-for="(n, i) in ['Zehner', 'Einer']" :key="n"><rect :x="70 + i * 180" y="6" width="160" height="124" rx="10" class="t7-ganz" /><text :x="150 + i * 180" y="34" class="t7-text t7-klein">{{ n }}</text></g>
    <g v-for="t in tausch" :key="t.i" :transform="`translate(${t.x} ${t.y})`" :opacity="t.o"><rect x="-28" y="-32" width="56" height="64" rx="9" class="t7-ziffer" :class="`t7-ziffer--${t.i}`" /><text y="12" class="t7-text t7-gross">{{ t.z }}</text></g>
    <template v-for="t in tausch" :key="`w${t.i}`"><template v-if="t.wer"><text :x="t.von" y="164" class="t7-text">zählt {{ t.wert[0] }}</text><text :x="t.zu" y="164" class="t7-text t7-neu" :opacity="lauf">zählt {{ t.wert[1] }}</text></template></template>
  </svg>
  <svg v-else-if="bild.art === 'abstand'" viewBox="0 0 480 130" class="t7" role="img" aria-label="Zahlenstrahl von 0 bis 9">
    <path d="M20 84H466" class="t7-linie" /><g v-for="i in 10" :key="i"><path :d="`M${X(i - 1)} 76V92`" class="t7-linie" /><text :x="X(i - 1)" y="118" class="t7-text t7-klein">{{ i - 1 }}</text></g>
    <path v-for="i in bild.a - bild.b" :key="`b${i}`" :d="`M${X(bild.a - i + 1)} 76Q${X(bild.a - i + 0.5)} 34 ${X(bild.a - i)} 76`" pathLength="1" class="t7-bogen" :stroke-dasharray="`${Math.min(1, Math.max(0, lauf * (bild.a - bild.b) - i + 1))} 2`" :visibility="lauf * (bild.a - bild.b) > i - 1 ? 'visible' : 'hidden'" />
    <circle :cx="X(bild.a)" cy="84" r="10" class="t7-dreht" /><circle v-if="lauf === 1" :cx="X(bild.b)" cy="84" r="10" class="t7-punkt" />
  </svg>
</template>

<style scoped>
.t7 { display: block; width: min(100%, 520px); }
.t7-text { fill: var(--aufg-frage-text); font-size: 24px; font-weight: 700; text-anchor: middle; }
.t7-links { text-anchor: start; }
.t7-klein { font-size: 20px; }
.t7-gross { font-size: 36px; }
.t7-neu { fill: var(--aufg-bild-rosa); }
.t7-kind { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 3; }
.t7-dreht { fill: var(--aufg-antwort-b-kante); stroke: var(--aufg-antwort-b-1); stroke-width: 3; }
.t7-ganz { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 3; }
.t7-p { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); stroke-width: 3; }
.t7-rest { fill: var(--aufg-antwort-b-kante); stroke: var(--aufg-antwort-b-1); stroke-width: 3; stroke-dasharray: 7 6; }
.t7-voll { stroke-dasharray: none; }
.t7-blau { fill: var(--aufg-bild-blau); }
.t7-orange { fill: var(--aufg-bild-orange); }
.t7-allein { stroke: var(--aufg-bild-gelb); stroke-width: 5; }
.t7-ziffer { stroke-width: 3; }
.t7-ziffer--0 { fill: var(--aufg-antwort-a-kante); stroke: var(--aufg-antwort-a-1); }
.t7-ziffer--1 { fill: var(--aufg-antwort-b-kante); stroke: var(--aufg-antwort-b-1); }
.t7-linie { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.t7-bogen { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 4; }
.t7-punkt { fill: var(--aufg-bild-rosa); }
.t7-spalten { display: grid; grid-template-columns: 1fr 1fr; gap: var(--abstand-3); width: min(100%, 480px); color: var(--aufg-frage-text); }
.t7-spalte { box-sizing: border-box; min-width: 0; padding: var(--abstand-2); text-align: center; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-fast-ring); border-radius: var(--radius-klein); }
.t7-spalte--ja { border-color: var(--aufg-richtig); }
.t7-platz { min-height: 104px; }
.t7-platz p { display: flex; align-items: center; justify-content: center; min-height: 52px; margin: 0; font-size: 17px; font-weight: var(--gewicht-fett); line-height: 1.25; }
@media (max-width: 600px) { .t7-platz p { font-size: 15px; } }
</style>
