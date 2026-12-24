<script setup lang="ts">
/* Figur mit rechten Winkeln und angeschriebenen Seiten (Garten, Beet, Rechteck ohne Ecke).
   Seiten antippen oder überstreichen, ein Stück wegnehmen, die Figur in die Länge ziehen. */
import { computed, ref } from 'vue'
import { LANG, seiten, teil, ZIEH_MAX, type Ecke, type FigurBilder } from '../../api/lernenSek2L4'

const props = defineProps<{
  bild: FigurBilder
  still?: boolean
  /** Seiten, die das Kind schon abgefahren ist, in dieser Reihenfolge. Ohne: nicht antippbar */
  gang?: number[]
  /** Das Stück liegt daneben. Ohne: Man kann nichts wegnehmen */
  weg?: boolean
  /** Eingestellte Länge. Ohne: nicht ziehbar */
  laenge?: number
  aktiv?: boolean
  /** Gewählte Schnittlinien. Ohne: nicht schneidbar */
  schnitte?: number[]
}>()
const emit = defineEmits<{ seite: [i: number, an: boolean]; klappe: []; laenge: [n: number]; schnitt: [i: number, an: boolean] }>()
const U = 30, RAND = 46
const b = computed(() => (props.bild.art === 'figur' ? props.bild : null))
const n = computed(() => props.laenge ?? b.value?.n ?? LANG)
const x = (e: Ecke) => (e[0] * n.value + e[1]) * U
const y = (e: Ecke) => e[2] * U
const punkte = (l: Ecke[]) => l.map((e) => `${x(e)},${y(e)}`).join(' ')
/** Solange das Stück noch da ist, sieht man die ganze Figur */
const flaeche = computed(() => (!b.value ? [] : b.value.ganz && !props.weg ? b.value.ganz : b.value.ecken))
const hoch = computed(() => Math.max(...(b.value?.ecken ?? []).map((e) => e[2]), b.value?.feldHoch ?? 0) * U)
const innenLinien = computed(() => [b.value?.innen, b.value?.innen2].filter((l) => !!l))
const breit = computed(() => Math.max(...(b.value?.ecken ?? []).map(x), (b.value?.feld ?? 0) * U))
const kasten = computed(() => `${-RAND} ${-RAND} ${breit.value + 2 * RAND} ${hoch.value + 2 * RAND}`)
interface Linie { i: number; a: Ecke; e: Ecke; text: string; tx: number; ty: number }
const linien = computed((): Linie[] => {
  const f = b.value
  if (!f) return []
  const l = f.ecken, m = seiten(l)
  /** Einspringende Ecke: Dort ist wenig Platz, darum steht die Zahl einer senkrechten Seite innen */
  const innen = (i: number) => { const p = l[(i + l.length - 1) % l.length], q = l[i], r = l[(i + 1) % l.length]; return (x(q) - x(p)) * (y(r) - y(q)) - (y(q) - y(p)) * (x(r) - x(q)) < 0 }
  return l.map((a, i) => {
    const e = l[(i + 1) % l.length], dx = Math.sign(x(e) - x(a)), dy = Math.sign(y(e) - y(a)), text = teil(m[i].a, m[i].z, f.L)
    const nach = dy && (innen(i) || innen((i + 1) % l.length)) ? -1 : 1, abstand = dy ? 13 + 5 * text.length : 19
    return { i, a, e, text, tx: (x(a) + x(e)) / 2 + dy * abstand * nach, ty: (y(a) + y(e)) / 2 - dx * abstand }
  })
})
const mitInnen = computed((): Linie[] => (b.value?.innen ? [...linien.value, { i: linien.value.length, a: b.value.innen[0], e: b.value.innen[1], text: '', tx: 0, ty: 0 }] : linien.value))
const gegangen = (i: number) => !!props.gang?.includes(i)
const schrift = (l: Linie): string => { const s = b.value?.schrift?.[l.i]; return s === '?' ? '?' : s || gegangen(l.i) ? l.text : '' }
/** Ein Stück in der Ecke geht schräg weg, eines mitten in der Seite gerade hinaus */
const amRand = computed(() => !!b.value?.stueck && Math.max(...b.value.stueck.map(x)) >= Math.max(...(b.value.ganz ?? []).map(x)))
const ohneStueck = computed(() => !b.value?.ganz || props.weg)

/* ---------- Überstreichen: Die erste Seite bestimmt, ob an- oder abgewählt wird ---------- */
const svg = ref<SVGSVGElement>()
let wischt: { an: boolean; da: Set<number>; zeiger: number } | null = null
let zieht = -1
function start(e: PointerEvent, i: number) {
  if (!props.aktiv || !props.gang || wischt) return
  wischt = { an: !gegangen(i), da: new Set([i]), zeiger: e.pointerId }
  ;(e.target as Element).releasePointerCapture?.(e.pointerId)
  svg.value?.setPointerCapture(e.pointerId)
  emit('seite', i, wischt.an)
}
/** Schneiden: eine Linie antippen, oder ihr mit Maus oder Finger nachfahren (quer darüber zählt nicht) */
let schnitt: { zeiger: number; x: number; y: number } | null = null
function schnittStart(e: PointerEvent) { if (!props.aktiv || !props.schnitte || schnitt) return; schnitt = { zeiger: e.pointerId, x: e.clientX, y: e.clientY }; svg.value?.setPointerCapture(e.pointerId) }
function schnittEnde(e: PointerEvent) {
  const s = schnitt
  if (!s || s.zeiger !== e.pointerId) return
  schnitt = null
  const dx = Math.abs(e.clientX - s.x), dy = Math.abs(e.clientY - s.y), tipp = Math.hypot(dx, dy) < 10
  if (e.type !== 'pointerup' || !props.aktiv || !props.schnitte) return
  const i = document.elementsFromPoint((e.clientX + s.x) / 2, (e.clientY + s.y) / 2).map((el) => (el instanceof SVGElement && svg.value?.contains(el) ? el.dataset.schnitt : undefined)).filter((k) => k !== undefined).map(Number)
    .find((k) => { const l = b.value!.linien![k]; return tipp || (dx > dy) === (l[0][2] === l[1][2]) })
  if (i !== undefined) emit('schnitt', i, tipp ? !props.schnitte.includes(i) : true)
}
function bewegt(e: PointerEvent) {
  if (e.pointerId === zieht) { stelle(e); return }
  if (!wischt || e.pointerId !== wischt.zeiger) return
  const s = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el instanceof SVGElement && el.dataset.seite !== undefined && svg.value?.contains(el)) as SVGElement | undefined
  if (!s) return
  const i = Number(s.dataset.seite)
  /* Beim Wischen zählt die Linie im Innern nicht aus Versehen mit */
  if (wischt.da.has(i) || i >= linien.value.length) return
  wischt.da.add(i); emit('seite', i, wischt.an)
}
function ende(e: PointerEvent) { schnittEnde(e); if (e.pointerId === wischt?.zeiger) wischt = null; if (e.pointerId === zieht) zieht = -1 }
function greifRand(e: PointerEvent) { if (!props.aktiv || props.laenge === undefined) return; zieht = e.pointerId; svg.value?.setPointerCapture(e.pointerId); e.preventDefault() }
function stelle(e: PointerEvent) {
  const r = svg.value!.getBoundingClientRect(), wert = Math.round((((e.clientX - r.left) / r.width) * (breit.value + 2 * RAND) - RAND) / U)
  const neu = Math.min(ZIEH_MAX, Math.max(1, wert))
  if (neu !== props.laenge) emit('laenge', neu)
}
const taste = (i: number) => { if (props.aktiv && props.gang) emit('seite', i, !gegangen(i)) }
</script>

<template>
  <ul v-if="bild.art === 'angaben'" class="ff__angaben"><li v-for="z in bild.zeilen" :key="z">{{ z }}</li></ul>
  <div v-else-if="b" class="ff" :class="{ 'ff--still': still }">
    <p v-if="b.term || b.wert" class="ff__kopf"><b v-if="b.term" class="ff__term">{{ b.term }}</b><span v-if="b.wert" class="ff__wert">{{ b.wert }}</span></p>
    <svg ref="svg" class="ff__bild" :class="{ 'ff__bild--wischen': gang || schnitte || laenge !== undefined }" :viewBox="kasten" :style="{ '--vb': breit + 2 * RAND, '--vh': hoch + 2 * RAND }" @pointerdown="schnittStart" @pointermove="bewegt" @pointerup="ende" @pointercancel="ende">
      <polygon class="ff__flaeche" :points="punkte(flaeche)" />
      <polygon v-if="b.beet" class="ff__beet" :points="punkte(b.beet)" />
      <polygon v-if="b.drittes" class="ff__drittes" :points="punkte(b.drittes)" />
      <polygon v-if="b.fehlt" class="ff__loch" :points="punkte(b.fehlt)" />
      <line v-if="b.innen" class="ff__innen" :class="{ 'ff__innen--hell': b.hell?.includes(linien.length) || gegangen(linien.length) }" :x1="x(b.innen[0])" :y1="y(b.innen[0])" :x2="x(b.innen[1])" :y2="y(b.innen[1])" />
      <line v-if="b.innen2" class="ff__innen" :x1="x(b.innen2[0])" :y1="y(b.innen2[0])" :x2="x(b.innen2[1])" :y2="y(b.innen2[1])" />
      <template v-for="l in linien" :key="l.i">
        <line v-if="ohneStueck" class="ff__rand" :class="{ 'ff__rand--hell': b.hell?.includes(l.i) || gegangen(l.i) }" :x1="x(l.a)" :y1="y(l.a)" :x2="x(l.e)" :y2="y(l.e)" />
        <text v-if="schrift(l)" class="ff__text" :class="{ 'ff__text--hell': b.hell?.includes(l.i) || gegangen(l.i) }" :x="l.tx" :y="l.ty">{{ schrift(l) }}</text>
      </template>
      <template v-if="b.innenSchrift"><text v-for="(l, i) in innenLinien" :key="`z${i}`" class="ff__text" :x="x(l[0]) - 15" :y="(y(l[0]) + y(l[1])) / 2">{{ Math.abs(l[1][2] - l[0][2]) }}</text></template>
      <text v-for="(t, i) in b.namen" :key="`n${i}`" class="ff__name" :class="{ 'ff__name--lang': t[3].length > 4 && t[3] !== 'Zimmer' }" :x="(t[0] * n + t[1]) * U" :y="t[2] * U">{{ t[3] }}</text>
      <template v-if="b.linien">
        <template v-for="(l, i) in b.linien" :key="`s${i}`">
          <line class="ff__schnitt" :class="{ 'ff__schnitt--an': schnitte?.includes(i) }" :x1="x(l[0])" :y1="y(l[0])" :x2="x(l[1])" :y2="y(l[1])" />
          <line v-if="schnitte" class="ff__ziel" :data-schnitt="i" :x1="x(l[0])" :y1="y(l[0])" :x2="x(l[1])" :y2="y(l[1])" role="button" :tabindex="aktiv ? 0 : -1" :aria-pressed="schnitte.includes(i)" :aria-label="`Schnittlinie ${i + 1}`" @keydown.enter="aktiv && emit('schnitt', i, !schnitte.includes(i))" />
        </template>
      </template>
      <polygon v-if="b.ganz && !weg" class="ff__umriss" :points="punkte(b.ganz)" />
      <g v-if="b.stueck" class="ff__stueck" :class="{ 'ff__stueck--weg': weg }" :style="{ '--weg-x': amRand ? '34px' : '0px' }" :role="aktiv ? 'button' : undefined" :tabindex="aktiv ? 0 : undefined" :aria-label="weg ? 'Stück zurücklegen' : 'Stück wegnehmen'" @click="aktiv && emit('klappe')" @keydown.enter="aktiv && emit('klappe')"><polygon :points="punkte(b.stueck)" /></g>
      <template v-if="gang">
        <line v-for="l in mitInnen" :key="`t${l.i}`" class="ff__ziel" :data-seite="l.i" :x1="x(l.a)" :y1="y(l.a)" :x2="x(l.e)" :y2="y(l.e)" role="button" :tabindex="aktiv ? 0 : -1" :aria-pressed="gegangen(l.i)" :aria-label="l.text ? `Seite ${l.text}` : 'Linie im Innern'" @pointerdown="start($event, l.i)" @keydown.enter="taste(l.i)" />
      </template>
      <g v-if="laenge !== undefined" class="ff__griff" @pointerdown="greifRand"><rect :x="n * U - 24" y="-14" width="48" :height="hoch + 28" /><circle :cx="n * U" :cy="hoch / 2" r="17" /><path :d="`M${n * U - 5} ${hoch / 2 - 6}l-6 6l6 6M${n * U + 5} ${hoch / 2 - 6}l6 6l-6 6`" /></g>
    </svg>
    <div v-if="laenge !== undefined" class="ff__stellen">
      <button type="button" class="st-knopf st-knopf--zweit" aria-label="Kürzer" :disabled="!aktiv || laenge <= 1" @click="emit('laenge', laenge - 1)">−</button>
      <b>{{ b.L }} = {{ laenge }}</b>
      <button type="button" class="st-knopf st-knopf--zweit" aria-label="Länger" :disabled="!aktiv || laenge >= ZIEH_MAX" @click="emit('laenge', laenge + 1)">+</button>
    </div>
  </div>
</template>

<style scoped>
.ff { display: grid; justify-items: center; gap: 6px; width: 100%; }
.ff__kopf { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px 16px; margin: 0; }
.ff__term { font-size: var(--ff-term, 24px); line-height: 1.3; color: var(--aufg-frage-text); }
.ff__wert { padding: 0 14px; border: 2px solid var(--aufg-gold-rand); border-radius: 18px; font-size: var(--ff-wert, 19px); line-height: 1.6; font-weight: 800; color: var(--aufg-gold-text); }
/* Alle Figuren im gleichen Massstab, solange sie Platz haben */
.ff__bild { display: block; width: min(100%, var(--vb) * var(--ff-mass, 1.25px), var(--ff-hoch, 270px) * var(--vb) / var(--vh)); height: auto; overflow: visible; }
.ff__bild--wischen { touch-action: none; user-select: none; -webkit-user-select: none; }
.ff__flaeche { fill: color-mix(in srgb, var(--aufg-antwort-a-1) 42%, var(--aufg-karte)); }
.ff__beet { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 62%, var(--aufg-karte)); }
.ff__drittes { fill: color-mix(in srgb, var(--aufg-antwort-c-1) 62%, var(--aufg-karte)); }
.ff__loch { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-dasharray: 7 6; opacity: 0.6; }
.ff__schnitt { stroke: var(--aufg-frage-text); stroke-width: 3; stroke-dasharray: 7 7; opacity: 0.75; }
.ff__schnitt--an { stroke: var(--aufg-gold-1); stroke-width: 7; stroke-dasharray: none; opacity: 1; }
.ff__name { font-size: 24px; font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); pointer-events: none; }
.ff__name--lang { font-size: 19px; }
.ff__rand, .ff__umriss { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.ff__rand--hell { stroke: var(--aufg-gold-1); stroke-width: 7; }
.ff__innen { stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-dasharray: 7 6; }
.ff__innen--hell { stroke: var(--aufg-falsch); stroke-width: 5; }
.ff__text { font-size: var(--ff-schrift, 22px); font-weight: 800; text-anchor: middle; dominant-baseline: central; fill: var(--aufg-frage-text); }
.ff__text--hell { fill: var(--aufg-gold-text); }
.ff__ziel { stroke: transparent; stroke-width: 30; stroke-linecap: butt; pointer-events: stroke; cursor: pointer; outline: none; }
.ff__ziel:hover, .ff__ziel:focus-visible { stroke: color-mix(in srgb, var(--aufg-gold-1) 30%, transparent); }
.ff__stueck { cursor: pointer; transition: transform 0.45s ease-in-out, opacity 0.45s; }
.ff__stueck polygon { fill: color-mix(in srgb, var(--aufg-antwort-b-1) 75%, var(--aufg-karte)); stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linejoin: round; }
.ff__stueck--weg { transform: translate(var(--weg-x), -34px); opacity: 0.35; }
.ff__griff { cursor: ew-resize; }
.ff__griff rect { fill: transparent; }
.ff__griff circle { fill: var(--aufg-gold-1); }
.ff__griff path { fill: none; stroke: var(--stab-text); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.ff__stellen { display: flex; align-items: center; gap: 14px; font-size: 21px; color: var(--aufg-frage-text); }
.ff__stellen b { min-width: 78px; text-align: center; }
.ff__stellen .st-knopf { min-width: 52px; }
.ff__angaben { display: grid; gap: 12px; width: min(100%, 440px); margin: 0 auto; padding: 0; list-style: none; }
.ff__angaben li { padding: 12px 16px; border: 2px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); font-size: 19px; line-height: 1.35; font-weight: 700; color: var(--aufg-frage-text); }
@media print { .ff__flaeche, .ff__beet { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) { .ff__bild { --ff-hoch: 210px; } .ff__term { font-size: 20px; } .ff__wert { font-size: 17px; } .ff__angaben li { font-size: 17px; padding: 8px 12px; } }
@media (prefers-reduced-motion: reduce) { .ff__stueck { transition: none; } }
</style>
