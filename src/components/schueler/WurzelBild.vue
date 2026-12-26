<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Potenzen und Wurzeln» (Daten: PBild in wurzelBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich etwas. */
import { computed } from 'vue'
import type { PBild } from '../../api/wurzelBau'
import { tausender } from '../../api/zahlAnzeige'
import WurzelBrett from './WurzelBrett.vue'
import WurzelKisten from './WurzelKisten.vue'
import WurzelPunkte from './WurzelPunkte.vue'
import WurzelRakete from './WurzelRakete.vue'
import WurzelTafel from './WurzelTafel.vue'
import WurzelZoom from './WurzelZoom.vue'
import { quadrat, breiteVon, reihenBild, restBild, schichtenBild, umlegenBild, winkelBild } from './wurzelPunkte'
import { sanft, wurzelUhr } from './wurzelUhr'

const props = defineProps<{ bild: PBild; fertig: boolean }>()
const { lauf, weich } = wurzelUhr(() => props.fertig, () => (props.bild.art === 'punkt' ? 500 + 350 * props.bild.h : 1100))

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

/* ---------- Kette und Potenz: gleiche Zahlen rücken zusammen, die Anzahl wird zur Hochzahl ---------- */
const kette = computed(() => {
  const b = props.bild
  if (b.art !== 'kette') return null
  /* w = 0: lange Kette, w = 1: Potenz */
  const w = b.auf ? 1 - weich.value : weich.value, ab = Math.min(64, 400 / b.h), gross = Math.min(40, ab * 0.62 * (b.b.length > 1 ? 0.8 : 1)), x = (i: number) => (i - (b.h - 1) / 2) * ab
  return { zahlen: Array.from({ length: b.h }, (_, i) => ({ x: 220 + x(i) * (1 - w), o: i ? 1 - sanft((w - 0.7) / 0.3) : 1 })), male: Array.from({ length: b.h - 1 }, (_, i) => ({ x: 220 + (x(i) + ab / 2) * (1 - w) })), mal: 1 - sanft(w * 2.5), gross: gross + (60 - gross) * w, hoch: sanft((w - 0.6) / 0.4), hochX: 220 + (b.b === '□' ? 27 : 19 * b.b.length) }
})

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

/* ---------- Der Dezimalpunkt rückt Stelle um Stelle, leere Plätze füllen sich mit Nullen ---------- */
const punkt = computed(() => {
  const b = props.bild
  if (b.art !== 'punkt') return null
  const vor = b.ziffern.length - b.nach, n = Math.max(b.ziffern.length, vor + b.h), ab = Math.min(40, 400 / n), x = (i: number) => 220 + (i - (n - 1) / 2) * ab
  /* Jeder Sprung ist ein kleiner Bogen */
  const weit = lauf.value * b.h, ganz = Math.min(b.h, Math.floor(weit)), rest = sanft(weit - ganz), stelle = vor + ganz + (ganz < b.h ? rest : 0)
  return {
    gross: Math.min(40, ab * 1.35), y: 92, px: x(stelle - 0.5), py: 92 - (ganz < b.h ? Math.sin(Math.PI * rest) * 30 : 0),
    ziffern: Array.from({ length: n }, (_, i) => ({ x: x(i), c: b.ziffern[i] ?? '0', neu: i >= b.ziffern.length, o: i < b.ziffern.length ? 1 : sanft(stelle - i) })),
    boegen: Array.from({ length: b.h }, (_, i) => ({ d: `M${x(vor + i - 0.5)} 104q${ab / 2} 20 ${ab} 0`, o: sanft(weit - i) })),
  }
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
    <WurzelKisten v-else-if="bild.art === 'kisten'" :n="bild.n" :ding="bild.ding" :offen="fertig ? bild.offen ?? bild.n : 0" />
    <WurzelBrett v-else-if="bild.art === 'brett'" :form="bild.form" :werte="bild.werte" :namen="bild.namen" :da="bild.da" :fertig="fertig" />
    <svg v-else-if="kette && bild.art === 'kette'" viewBox="0 0 440 110" class="wb-svg" role="img" :aria-label="bild.auf ? `Potenz mit der Grundzahl ${bild.b}` : `Kette: ${bild.h}-mal die ${bild.b}`">
      <text v-for="(z, i) in kette.zahlen" :key="i" :x="z.x" y="80" class="wb-kette" :style="{ fontSize: `${kette.gross}px`, opacity: z.o }">{{ bild.b }}</text>
      <text v-for="(z, i) in kette.male" :key="`m${i}`" :x="z.x" y="80" class="wb-kette" :style="{ fontSize: `${kette.gross}px`, opacity: kette.mal }">⋅</text>
      <text :x="kette.hochX" y="46" class="wb-hoch" :style="{ opacity: kette.hoch }">{{ bild.h }}</text>
    </svg>
    <div v-else-if="bild.art === 'schritte'" class="wb-schritte">
      <template v-for="(k, i) in bild.karten" :key="i">
        <span v-if="i" class="wb-pfeil"><small>{{ bild.op }}</small>→</span>
        <span class="wb-karte" :class="{ 'wb-karte--neu': i === bild.karten.length - 1 }"><b :style="{ minWidth: `${k.length * 0.62}em` }"><template v-if="i < bild.karten.length - 1">{{ k }}</template><span v-else-if="!fertig">?</span><span v-else :style="{ opacity: weich }">{{ k }}</span></b><small v-if="bild.namen">{{ bild.namen[i] }}</small></span>
      </template>
    </div>
    <WurzelRakete v-else-if="bild.art === 'stufe'" :stufen="bild.von + (fertig ? 1 : 0)" />
    <WurzelZoom v-else-if="bild.art === 'zoomen'" :nr="bild.von + (fertig ? 1 : 0)" breiten />
    <WurzelTafel v-else-if="bild.art === 'tafel'" :zeilen="bild.zeilen" :zu="bild.zu" :fertig="fertig" />
    <div v-else-if="bild.art === 'nullen'" class="wb-nullen">
      <p class="wb-kettenzeile">{{ Array(bild.h).fill(10).join(' ⋅ ') }}</p>
      <p class="wb-gross wb-reihe"><span>=&nbsp;</span><template v-for="(z, i) in tausender(10 ** bild.h).split('')" :key="i"><span :class="{ 'wb-hell': fertig && z === '0' }">{{ z }}</span></template></p>
      <p class="wb-gross">= 10<sup class="wb-hell wb-spring" :style="fertig ? { opacity: weich, transform: `translateY(${(1 - weich) * 40}px)` } : {}">{{ fertig ? bild.h : '□' }}</sup></p>
    </div>
    <svg v-else-if="punkt && bild.art === 'punkt'" viewBox="0 0 440 130" class="wb-svg" role="img" aria-label="Der Dezimalpunkt rückt nach rechts">
      <text v-for="(z, i) in punkt.ziffern" :key="i" :x="z.x" :y="punkt.y" class="wb-kette" :class="{ 'wb-nullneu': z.neu }" :style="{ fontSize: `${punkt.gross}px`, opacity: z.o }">{{ z.c }}</text>
      <path v-for="(b, i) in punkt.boegen" :key="`b${i}`" :d="b.d" class="wb-bogen" :opacity="b.o" />
      <circle :cx="punkt.px" :cy="punkt.py - 2" r="5" class="wb-orange" />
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
.wb-nullen { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-1); }
.wb-kettenzeile { font-size: 20px; font-weight: var(--gewicht-fett); text-align: center; }
.wb-reihe { display: flex; font-size: 34px; }
.wb-spring { display: inline-block; font-size: 0.65em; line-height: 1; }
.wb-nullneu { fill: var(--aufg-bild-blau); }
.wb-bogen { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 2.5; stroke-linecap: round; }
.wb-text { fill: var(--aufg-frage-text); font-size: 21px; font-weight: 700; text-anchor: middle; }
.wb-text--links { text-anchor: start; }
.wb-text--rechts { text-anchor: end; }
.wb-text--neu { fill: var(--aufg-bild-orange); }
.wb-kette { fill: var(--aufg-frage-text); font-weight: 700; text-anchor: middle; }
.wb-hoch { fill: var(--aufg-bild-orange); font-size: 34px; font-weight: 700; }
.wb-schritte { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3) var(--abstand-2); font-size: 22px; }
.wb-schritte small { font-size: var(--text-klein); font-weight: var(--gewicht-fett); }
.wb-karte { display: inline-flex; flex-direction: column; align-items: center; padding: var(--abstand-2) var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-bild-blau); border-radius: var(--radius-klein); }
.wb-karte b { text-align: center; }
.wb-karte--neu { border-color: var(--aufg-bild-orange); }
.wb-karte--neu b { color: var(--aufg-bild-orange); }
.wb-pfeil { display: inline-flex; flex-direction: column; align-items: center; line-height: 1.1; white-space: nowrap; }
.wb-spur { fill: var(--aufg-zweit-flaeche); }
.wb-rahmen { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-bild-blau); stroke-width: 4; }
.wb-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.wb-blau { fill: var(--aufg-bild-blau); }
.wb-orange { fill: var(--aufg-bild-orange); }
.wb-gelb { fill: var(--aufg-bild-gelb); }
</style>
