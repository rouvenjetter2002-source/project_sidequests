<script setup lang="ts">
/* Alle Bilder zum Kreis (Daten: FKreis in flaechenFigur.ts): Rad auf seiner Spur, Kreis aus Stücken, Kurven und Rennbahn, Pizzas.
   t läuft von 0 bis 1. Der Bildausschnitt bleibt dabei immer gleich. */
import { computed } from 'vue'
import type { FBogen, FKreis } from '../../api/flaechenFigur'

const props = defineProps<{ bild: FKreis; t: number }>()
const x = computed(() => props.bild)
const mal = (a: number, b: number) => a + (b - a) * props.t
const BREIT = 340

/* ---------- Rad ---------- */
const RR = 40, X0 = 46, BODEN = 96, UMFANG = 2 * Math.PI * RR
const rad = computed(() => { const b = x.value; if (b.art !== 'rad') return null; const a = mal(b.von, b.bis); return { x: X0 + a * UMFANG, grad: a * 360, spur: a * UMFANG, stuecke: b.stuecke === 'da' ? 1 : props.t, d: b.d } })
/** Die Durchmesser unter der Spur kommen der Reihe nach */
const stueck = (i: number) => Math.min(1, Math.max(0, (rad.value?.stuecke ?? 0) * 4 - i))

/* ---------- Kreis aus Stücken ---------- */
const RS = 62, MX = BREIT / 2, MY = 68, OBEN = 152
const streifen = computed(() => {
  const b = x.value
  if (b.art !== 'streifen') return null
  const w = (2 * Math.PI) / Math.max(1, b.n), halbe = RS * Math.sin(w / 2), tief = RS * Math.cos(w / 2), breit = (b.n + 1) * halbe, links = (BREIT - breit) / 2, t = b.da ? 1 : props.t
  /* Die eine Kreishälfte liegt mit dem Bogen unten, die andere passt von oben in die Lücken */
  const stuecke = Array.from({ length: b.n }, (_, i) => {
    const unten = i < b.n / 2, k = unten ? 2 * i : 2 * (i - b.n / 2) + 1, grad = ((i + 0.5) * 360) / b.n - 90, ziel = unten ? 0 : 180
    const zx = links + (k + 1) * halbe, zy = unten ? OBEN : OBEN + tief
    return { unten, um: `translate(${MX + (zx - MX) * t} ${MY + (zy - MY) * t}) rotate(${grad + (ziel - grad) * t})` }
  })
  return { form: `M0 0L${-halbe} ${tief}A${RS} ${RS} 0 0 0 ${halbe} ${tief}Z`, stuecke, links, breit, t, r: b.r, halb: b.halb }
})

/* ---------- Kurven und Rennbahn ---------- */
const RB = 58, BY = 78
const FORMEN: Record<FBogen, { abstand: number; rechts: number; seite: number; gerade: number }> = { kurve: { abstand: 0, rechts: 0, seite: 0, gerade: 0 }, ganz: { abstand: 0, rechts: 1, seite: 0, gerade: 0 }, beet: { abstand: 0, rechts: 0, seite: 1, gerade: 0 }, bahn: { abstand: 150, rechts: 1, seite: 0, gerade: 1 } }
const bogen = computed(() => {
  const b = x.value
  if (b.art !== 'bogen') return null
  const a = FORMEN[b.form], z = FORMEN[b.zu ?? b.form], abstand = mal(a.abstand, z.abstand)
  return { l: MX - abstand / 2, r: MX + abstand / 2, rechts: mal(a.rechts, z.rechts), seite: mal(a.seite, z.seite), gerade: mal(a.gerade, z.gerade), d: b.d, lab: b.l }
})

/* ---------- Radius und Durchmesser, Pizzas ---------- */
const radius = computed(() => { const b = x.value; if (b.art !== 'radius') return null; const lang = b.von === 'Radius' ? props.t : 1 - props.t; return { links: MX - 60 * lang, text: props.t < 1 ? `${b.von}: ${b.lab}` : `${b.von === 'Radius' ? 'Durchmesser' : 'Radius'}: ${b.dann}` } })
const pizzas = computed(() => {
  const b = x.value
  if (b.art !== 'pizzas') return null
  const k = 66 / Math.max(b.r, b.R), r = b.r * k, R = b.R * k
  return { r, R, x: b.innen ? mal(MX - 40, MX - 76) : MX + 84, k: b.innen ? mal(MX - 40, MX + 90) : MX - 84, innen: b.innen, durch: b.durch, lab: b.lab }
})
const hoch = computed(() => ({ rad: 142, radius: 160, streifen: 250, bogen: 156, pizzas: 172 })[x.value.art])
const NAME = { rad: 'Ein Rad auf seiner Spur, darunter Durchmesser nebeneinander', radius: 'Kreis mit Radius oder Durchmesser', streifen: 'Kreis, in gleiche Stücke geschnitten', bogen: 'Weg aus Halbkreisen und geraden Strecken', pizzas: 'Runde Pizzas' }
</script>

<template>
  <svg class="kb" :viewBox="`0 0 ${BREIT} ${hoch}`" role="img" :aria-label="NAME[x.art]">
    <template v-if="rad">
      <path :d="`M8 ${BODEN}H${BREIT - 8}`" class="kb-boden" /><path :d="`M${X0} ${BODEN}h${rad.spur}`" class="kb-rand kb-dick" />
      <g :transform="`translate(${rad.x} ${BODEN - RR}) rotate(${rad.grad})`"><circle :r="RR - 2" class="kb-blau" /><path :d="`M0 ${-RR + 3}V${RR - 3}`" class="kb-linie" /><circle :cy="RR - 4" r="6" class="kb-punkt" /></g>
      <g v-for="i in 4" :key="i" :opacity="stueck(i - 1)"><path :d="`M${X0 + (i - 1) * 2 * RR + 2} ${BODEN + 14}h${i < 4 ? 2 * RR - 4 : UMFANG - 6 * RR - 2}`" :class="i < 4 ? 'kb-stueck' : 'kb-stueck kb-rest'" /><text v-if="i < 4" :x="X0 + (2 * i - 1) * RR" :y="BODEN + 38">{{ rad.d }}</text></g>
    </template>

    <template v-else-if="radius"><circle :cx="MX" cy="68" r="60" class="kb-blau" /><path :d="`M${radius.links} 68H${MX + 60}`" class="kb-linie kb-dick" /><circle :cx="MX" cy="68" r="5" class="kb-punkt" /><text :x="MX" y="152">{{ radius.text }}</text></template>

    <template v-else-if="streifen">
      <circle :cx="MX" :cy="MY" :r="RS" class="kb-geist" />
      <template v-if="!streifen.stuecke.length"><circle :cx="MX" :cy="MY" :r="RS" class="kb-blau" /><path :d="`M${MX} ${MY}h${RS - 2}`" class="kb-linie" /><circle :cx="MX" :cy="MY" r="5" class="kb-punkt" /><text :x="MX + RS / 2" :y="MY - 9">{{ streifen.r }}</text></template>
      <path v-for="(p, i) in streifen.stuecke" :key="i" :d="streifen.form" :transform="p.um" :class="p.unten ? 'kb-teil' : 'kb-teil kb-teil--rosa'" />
      <g :opacity="streifen.t === 1 && streifen.stuecke.length ? 1 : 0"><text :x="streifen.links - 30" :y="OBEN + RS / 2 + 6">{{ streifen.r }}</text><path :d="`M${streifen.links + 2} ${OBEN + RS + 7}h${streifen.breit - 4}`" class="kb-stueck" /><text :x="MX" :y="OBEN + RS + 29">{{ streifen.halb ?? 'halber Umfang' }}</text></g>
    </template>

    <template v-else-if="bogen">
      <rect :x="bogen.l" :y="BY - RB" :width="bogen.r - bogen.l" :height="2 * RB" class="kb-innen" />
      <path :d="`M${bogen.l} ${BY - RB}A${RB} ${RB} 0 0 0 ${bogen.l} ${BY + RB}`" class="kb-innen" /><path :d="`M${bogen.r} ${BY - RB}A${RB} ${RB} 0 0 1 ${bogen.r} ${BY + RB}`" class="kb-innen" :opacity="bogen.rechts" />
      <path :d="`M${bogen.l} ${BY - RB}V${BY + RB}`" class="kb-mass" /><path :d="`M${bogen.l} ${BY - RB}V${BY + RB}`" class="kb-rand" :opacity="bogen.seite" />
      <path :d="`M${bogen.l} ${BY - RB}H${bogen.r}M${bogen.l} ${BY + RB}H${bogen.r}`" class="kb-rand" :opacity="bogen.gerade" />
      <path :d="`M${bogen.l} ${BY - RB}A${RB} ${RB} 0 0 0 ${bogen.l} ${BY + RB}`" class="kb-rand" /><path :d="`M${bogen.r} ${BY - RB}A${RB} ${RB} 0 0 1 ${bogen.r} ${BY + RB}`" class="kb-rand" :opacity="bogen.rechts" />
      <text :x="bogen.l + 30" :y="BY + 6">{{ bogen.d }}</text><text v-if="bogen.lab" :x="MX + 12" :y="BY - RB + 24" :opacity="bogen.gerade">{{ bogen.lab }}</text>
    </template>

    <template v-else-if="pizzas">
      <g :transform="`translate(${pizzas.x} 72)`"><circle :r="pizzas.R - 2" class="kb-pizza" /><circle v-if="pizzas.innen" :r="pizzas.r" class="kb-loch" /><path v-if="!pizzas.innen" :d="`M${pizzas.durch ? 2 - pizzas.R : 0} 0H${pizzas.R - 2}`" class="kb-linie" /></g>
      <g :transform="`translate(${pizzas.k} 72)`"><circle :r="pizzas.innen ? pizzas.r : pizzas.r - 2" :class="pizzas.innen ? 'kb-belag' : 'kb-pizza'" /><path v-if="!pizzas.innen" :d="`M${pizzas.durch ? 2 - pizzas.r : 0} 0H${pizzas.r - 2}`" class="kb-linie" /></g>
      <text v-if="pizzas.innen" :x="MX" y="164">{{ pizzas.lab[0] }}</text><template v-else><text :x="pizzas.k" y="164">{{ pizzas.lab[0] }}</text><text :x="pizzas.x" y="164">{{ pizzas.lab[1] }}</text></template>
    </template>
  </svg>
</template>

<style scoped>
.kb { display: block; width: min(100%, 460px); max-height: 270px; margin: 0 auto; user-select: none; -webkit-user-select: none; }
.kb-boden { fill: none; stroke: var(--aufg-trenner); stroke-width: 3; }
.kb-blau, .kb-innen { fill: var(--aufg-bild-blau); fill-opacity: 0.45; }
.kb-blau { stroke: var(--aufg-bild-blau); stroke-width: 4; }
.kb-rand { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 5; stroke-linecap: round; }
.kb-dick { stroke-width: 6; }
.kb-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.kb-mass { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-dasharray: 7 6; }
.kb-punkt { fill: var(--aufg-bild-orange); stroke: var(--aufg-karte); stroke-width: 1.5; }
.kb-stueck { fill: none; stroke: var(--aufg-bild-blau); stroke-width: 6; }
.kb-rest { stroke: var(--aufg-bild-rosa); }
.kb-geist { fill: none; stroke: var(--aufg-text-klein); stroke-width: 2; stroke-dasharray: 5 6; }
.kb-teil { fill: var(--aufg-bild-blau); stroke: var(--aufg-karte); stroke-width: 1; stroke-linejoin: round; }
.kb-teil--rosa { fill: var(--aufg-bild-rosa); }
.kb-pizza { fill: var(--aufg-bild-orange); fill-opacity: 0.55; stroke: var(--aufg-bild-orange); stroke-width: 4; }
.kb-belag { fill: var(--aufg-bild-rosa); }
.kb-loch { fill: var(--aufg-karte); }
text { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 4; stroke-linejoin: round; paint-order: stroke; font-size: 17px; font-weight: 700; text-anchor: middle; }
</style>
