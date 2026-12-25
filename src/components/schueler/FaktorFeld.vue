<script setup lang="ts">
/* Zwei gleich breite Rechtecke nebeneinander: Flächen innen, gemeinsame Breite an der Seite, Längen unten.
   Bei einem Minus fehlt am Ende vom ganzen Rechteck ein Stück (gestrichelt). Die Breite lässt sich verstellen: Dann werden die Rechtecke breiter und kürzer. */
import { computed, ref } from 'vue'
import { BREITE_MAX, type FaktorBild, type NurTermBild } from '../../api/lernenSek2L5'

const props = defineProps<{ bild: FaktorBild | NurTermBild; still?: boolean; /** Eingestellte Breite. Ohne: nicht verstellbar */ stellen?: number; aktiv?: boolean }>()
const emit = defineEmits<{ breite: [w: number] }>()
const LINKS = 66, GANZ = 440, GRUND = 74, STUFE = 9
const b = computed(() => (props.bild.art === 'faktor' ? props.bild : null))
const fehlt = computed(() => (b.value?.B ?? 0) < 0)
const w = computed(() => props.stellen ?? (typeof b.value?.breite === 'number' ? b.value.breite : b.value?.hoehe ?? 5))
/** Gleiche Fläche: je breiter, desto kürzer. Nur ein Beispiel, denn der Buchstabe steht für irgendeine Zahl */
const hoch = computed(() => GRUND + STUFE * w.value)
const lang = computed(() => GANZ * (1 - 0.03 * (w.value - 1)))
const anteil = computed(() => { const f = b.value; if (!f || f.leer) return 0.36; const B = Math.abs(f.B); return Math.min(0.45, Math.max(0.3, fehlt.value ? B / (f.A * 4) : B / (f.A * 3 + B))) })
/** Hier beginnt das zweite Rechteck oder das fehlende Stück */
const mitte = computed(() => LINKS + lang.value * (1 - anteil.value))
const ende = computed(() => LINKS + lang.value)
const oben = computed(() => (fehlt.value ? 50 : 6))
/** Längen: bei einem Minus steht die ganze Länge eine Zeile tiefer */
const unten = computed(() => { const f = b.value, z = props.stellen !== undefined || f?.lang ? (fehlt.value ? 2 : 1) : 0; return 12 + 34 * z + (f?.ganz ? 40 : 0) })
const vh = computed(() => oben.value + (props.stellen !== undefined ? GRUND + STUFE * BREITE_MAX : hoch.value) + Math.max(unten.value, props.stellen !== undefined ? 24 : 0))
const y1 = computed(() => oben.value + hoch.value)
const flaeche = computed(() => { const f = b.value!; return f.leer ? ['?', '?'] : [`${f.A === 1 ? '' : f.A}${f.L}`, String(Math.abs(f.B))] })
/** Zwei Klammern hintereinander bleiben in einer Zeile */
const ungeteilt = (t: string) => t.replaceAll(')(', ')\u2060(')
const klammer = (von: number, bis: number, y: number, h: number) => `M${von + 2} ${y}v${h}H${bis - 2}v${-h}`
/** Bei einem Minus kommt die Länge vom Rest zuletzt */
const zeileGanz = computed(() => y1.value + (b.value?.lang ? (fehlt.value ? 76 : 42) : 8))

/* ---------- Unteren Rand ziehen ---------- */
const svg = ref<SVGSVGElement>()
let zeiger = -1
function greif(e: PointerEvent) { if (!props.aktiv || props.stellen === undefined) return; zeiger = e.pointerId; svg.value?.setPointerCapture(e.pointerId); e.preventDefault() }
function zieh(e: PointerEvent) {
  if (e.pointerId !== zeiger || !svg.value) return
  const r = svg.value.getBoundingClientRect(), y = ((e.clientY - r.top) / r.height) * vh.value
  const neu = Math.min(BREITE_MAX, Math.max(1, Math.round((y - oben.value - GRUND) / STUFE)))
  if (neu !== props.stellen) emit('breite', neu)
}
function los(e: PointerEvent) { if (e.pointerId === zeiger) zeiger = -1 }
</script>

<template>
  <div v-if="bild.art === 'nurTerm'" class="kt"><b v-for="z in bild.zeilen" :key="z" class="kt__zeile">{{ ungeteilt(z) }}</b></div>
  <div v-else-if="b" class="kr" :class="{ 'kr--still': still }">
    <p v-if="b.term || b.wert" class="kr__kopf"><b v-if="b.term" class="kr__term">{{ b.term }}</b><span v-if="b.wert" class="kr__wert">{{ b.wert }}</span></p>
    <svg ref="svg" class="kr__bild" :viewBox="`0 0 520 ${vh}`" :style="{ '--vh': vh }" @pointermove="zieh" @pointerup="los" @pointercancel="los">
      <template v-if="fehlt">
        <path class="kr__klammer" :d="klammer(LINKS, ende, 44, -9)" />
        <text class="kr__klein" :x="(LINKS + ende) / 2" y="14">{{ `ganzes Rechteck: ${flaeche[0]}` }}</text>
      </template>
      <rect class="kr__eins" :x="LINKS" :y="oben" :width="mitte - LINKS" :height="hoch" />
      <rect :class="fehlt ? 'kr__loch' : 'kr__zwei'" :x="mitte" :y="oben" :width="ende - mitte" :height="hoch" />
      <text v-if="!fehlt" class="kr__flaeche" :x="(LINKS + mitte) / 2" :y="oben + hoch / 2">{{ flaeche[0] }}</text>
      <template v-if="fehlt">
        <text class="kr__klein" :x="(mitte + ende) / 2" :y="oben + hoch / 2 - 17">fehlt</text>
        <text class="kr__flaeche" :x="(mitte + ende) / 2" :y="oben + hoch / 2 + 15">{{ flaeche[1] }}</text>
      </template>
      <text v-else class="kr__flaeche" :x="(mitte + ende) / 2" :y="oben + hoch / 2">{{ flaeche[1] }}</text>
      <text v-if="b.breite !== undefined" class="kr__mass" :x="LINKS - 26" :y="oben + hoch / 2">{{ b.breite }}</text>
      <template v-if="b.lang">
        <text v-if="b.lang[0]" class="kr__mass" :class="{ 'kr__mass--nein': b.lang[0] === '✗' }" :x="fehlt ? (LINKS + ende) / 2 : (LINKS + mitte) / 2" :y="y1 + (fehlt ? 65 : 22)">{{ b.lang[0] }}</text>
        <path v-if="fehlt && b.lang[0]" class="kr__klammer" :d="klammer(LINKS, ende, y1 + 42, 8)" />
        <text v-if="b.lang[1]" class="kr__mass" :class="{ 'kr__mass--nein': b.lang[1] === '✗' }" :x="(mitte + ende) / 2" :y="y1 + 20">{{ b.lang[1] }}</text>
      </template>
      <template v-if="b.ganz">
        <path class="kr__klammer kr__klammer--hell" :d="klammer(LINKS, fehlt ? mitte : ende, fehlt ? y1 + 5 : zeileGanz - 4, 8)" />
        <text class="kr__mass kr__mass--hell" :x="(LINKS + (fehlt ? mitte : ende)) / 2" :y="fehlt ? y1 + 26 : zeileGanz + 20">{{ b.ganz }}</text>
      </template>
      <g v-if="stellen !== undefined" class="kr__griff" @pointerdown="greif"><rect :x="LINKS" :y="y1 - 20" :width="ende - LINKS" height="40" /><circle :cx="LINKS + 26" :cy="y1" r="17" /><path :d="`M${LINKS + 20} ${y1 - 5}l6 -6l6 6M${LINKS + 20} ${y1 + 5}l6 6l6 -6`" /></g>
    </svg>
    <div v-if="stellen !== undefined" class="kr__stellen">
      <button type="button" class="st-knopf st-knopf--zweit" aria-label="Breite kleiner" :disabled="!aktiv || stellen <= 1" @click="emit('breite', stellen - 1)">−</button>
      <b>Breite {{ stellen }}</b>
      <button type="button" class="st-knopf st-knopf--zweit" aria-label="Breite grösser" :disabled="!aktiv || stellen >= BREITE_MAX" @click="emit('breite', stellen + 1)">+</button>
    </div>
  </div>
</template>

<style scoped>
.kr { display: grid; justify-items: center; gap: 6px; width: 100%; }
.kr__kopf { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 16px; margin: 0; }
.kr__term { font-size: var(--ff-term, 24px); line-height: 1.3; color: var(--aufg-frage-text); }
.kr__wert { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: var(--ff-wert, 18px); line-height: 1.6; font-weight: 800; color: var(--aufg-gold-text); }
.kr__bild { display: block; width: min(100%, 470px * var(--kr-mass, 1), var(--ff-hoch, 262px) * 520 / var(--vh)); height: auto; overflow: visible; user-select: none; -webkit-user-select: none; }
.kr__bild rect, .kr__bild text, .kr__klammer { transition: x 0.3s, y 0.3s, width 0.3s, height 0.3s; }
.kr__eins, .kr__zwei { stroke: var(--aufg-frage-text); stroke-width: 3; }
.kr__eins { fill: color-mix(in srgb, var(--aufg-antwort-a-1) 42%, var(--aufg-karte)); }
.kr__zwei { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 62%, var(--aufg-karte)); }
.kr__loch { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-dasharray: 7 6; }
.kr__bild text { text-anchor: middle; dominant-baseline: central; font-weight: 800; fill: var(--aufg-frage-text); }
.kr__flaeche { font-size: 30px; }
.kr__klein { font-size: 20px; }
.kr__mass { font-size: 27px; }
.kr__bild .kr__mass--nein { fill: var(--aufg-falsch); }
.kr__bild .kr__mass--hell { fill: var(--aufg-gold-text); }
.kr__klammer { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; }
.kr__klammer--hell { stroke: var(--aufg-gold-1); stroke-width: 3.5; }
.kr__griff { cursor: ns-resize; touch-action: none; }
.kr__griff rect { fill: transparent; }
.kr__griff circle { fill: var(--aufg-gold-1); }
.kr__griff path { fill: none; stroke: var(--stab-text); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.kr__stellen { display: flex; align-items: center; gap: 14px; font-size: 21px; color: var(--aufg-frage-text); }
.kr__stellen b { min-width: 104px; text-align: center; }
.kr__stellen .st-knopf { min-width: 52px; }
.kt { display: grid; justify-items: center; gap: 12px; width: 100%; }
.kt__zeile { padding: 14px 24px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); font-size: 28px; line-height: 1.25; text-align: center; color: var(--aufg-frage-text); }
@media print { .kr__eins, .kr__zwei { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) { .kr__bild { --ff-hoch: 210px; } .kr__flaeche { font-size: 36px; } .kr__mass { font-size: 34px; } .kr__klein { font-size: 27px; } .kr__term { font-size: 20px; } .kr__wert { font-size: 16px; } .kt__zeile { font-size: 22px; padding: 10px 16px; } }
@media (prefers-reduced-motion: reduce) { .kr__bild rect, .kr__bild text { transition: none; } }
</style>
