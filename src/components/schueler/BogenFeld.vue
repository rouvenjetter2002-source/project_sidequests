<script setup lang="ts">
/* Zwei Klammern mit je zwei Teilen: Teile antippen oder aufeinanderziehen. Jede gefundene Verbindung ist ein Bogen mit ihrem Produkt. */
import { computed } from 'vue'
import { produktVon, teileVon, type BogenBild } from '../../api/lernenSek2L5Klammer'

const props = defineProps<{ bild: BogenBild; /** Gefundene Verbindungen, zum Beispiel «01», mit dem eingetippten Produkt */ da: Record<string, string>; aktiv: boolean; gewaehlt: string | null; ueber?: string | null }>()
const emit = defineEmits<{ teil: [t: string]; greif: [e: PointerEvent, t: string] }>()
/** Mitte der vier Teile: «0-1» = erste Klammer, zweiter Teil */
const X: Record<string, number> = { '0-0': 74, '0-1': 160, '1-0': 280, '1-1': 366 }
const Y = 140, SCHEITEL: Record<string, number> = { '00': 80, '01': 24, '10': 200, '11': 256 }
const teile = computed(() => { const [a, b] = teileVon(props.bild); return [['0-0', a[0]], ['0-1', a[1]], ['1-0', b[0]], ['1-1', b[1]]].map(([id, t]) => ({ id, t: id.endsWith('1') && !t.startsWith('−') ? `+${t}` : t })) })
const boegen = computed(() => (props.bild.fertig ? Object.keys(SCHEITEL).map((k) => [k, produktVon(props.bild, Number(k[0]), Number(k[1]))]) : Object.entries(props.da)).map(([k, t]) => {
  const von = X[`0-${k[0]}`], bis = X[`1-${k[1]}`], y = SCHEITEL[k], rand = k[0] === '0' ? Y - 26 : Y + 26
  return { k, t: t.replace('^2', '²').replace('-', '−') || '?', weg: `M${von} ${rand}Q${(von + bis) / 2} ${2 * y - rand} ${bis} ${rand}`, x: (von + bis) / 2, y }
}))
</script>

<template>
  <svg class="bo" viewBox="0 0 440 282">
    <path v-for="b in boegen" :key="b.k" class="bo__bogen" :class="`bo__bogen--${b.k[0]}`" pathLength="1" :d="b.weg" />
    <text v-for="x in [[28, '('], [212, ')'], [234, '('], [414, ')']]" :key="x[0]" class="bo__klammer" :x="x[0]" :y="Y - 3">{{ x[1] }}</text>
    <g v-for="t in teile" :key="t.id" class="bo__teil" :class="{ 'bo__teil--aktiv': aktiv, 'bo__teil--an': gewaehlt === t.id, 'bo__teil--ueber': ueber === t.id }" :data-ziel="aktiv ? t.id : undefined" :role="aktiv ? 'button' : undefined" :tabindex="aktiv ? 0 : undefined" :aria-label="`${t.t} in der ${t.id[0] === '0' ? 'ersten' : 'zweiten'} Klammer`" @click="aktiv && emit('teil', t.id)" @keydown.enter="aktiv && emit('teil', t.id)" @pointerdown="aktiv && emit('greif', $event, t.id)">
      <rect :x="X[t.id] - 37" :y="Y - 26" width="74" height="52" rx="10" /><text :x="X[t.id]" :y="Y + 1">{{ t.t }}</text>
    </g>
    <text v-for="b in boegen" :key="`t${b.k}`" class="bo__produkt" :x="b.x" :y="b.y">{{ b.t }}</text>
  </svg>
</template>

<style scoped>
.bo { display: block; width: min(100%, 450px); height: auto; overflow: visible; user-select: none; -webkit-user-select: none; }
.bo text { text-anchor: middle; dominant-baseline: central; font-weight: 800; fill: var(--aufg-frage-text); pointer-events: none; }
.bo__teil rect { fill: var(--st-tafel); stroke: var(--aufg-gold-rand); stroke-width: 2.5; }
.bo__teil text { font-size: 30px; }
.bo__teil:focus { outline: none; }
.bo__teil--aktiv { cursor: grab; touch-action: none; }
.bo__teil--aktiv:hover rect, .bo__teil--aktiv:focus-visible rect { stroke: var(--aufg-gold-1); }
.bo__teil--an rect, .bo__teil--ueber rect { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-1); stroke-width: 4; }
.bo__klammer { font-size: 58px; font-weight: 500; }
.bo__bogen { fill: none; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; animation: bo-zeichnen 0.45s ease-out; }
.bo__bogen--0 { stroke: var(--aufg-antwort-a-1); }
.bo__bogen--1 { stroke: var(--aufg-antwort-b-1); }
.bo .bo__produkt { font-size: 28px; stroke: var(--aufg-karte); stroke-width: 12; stroke-linejoin: round; paint-order: stroke; }
@keyframes bo-zeichnen { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (max-width: 760px) { .bo { width: min(100%, 330px); } .bo__teil text { font-size: 34px; } .bo .bo__produkt { font-size: 32px; } }
@media (prefers-reduced-motion: reduce) { .bo__bogen { animation: none; } }
</style>
