<script setup lang="ts">
/* Zeichnet eine Figur zu «Winkel und Konstruktionen» (Daten aus winkelFigur.ts): für Aufgaben, Erklärungen und kleine Karten.
   Neues (neu) wird nach der Antwort gezeichnet, Winkel mit «dreh» gehen dann auf. Winkel, Punkte oder Linien lassen sich antippen. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { bogenFlaeche, bogenLinie, dorthin, linienSchrift, punktSchrift, radius, schriftOrt, striche, uhrRichtung, type WBogen, type WFigur, type WKreis } from '../../api/winkelFigur'
import type { SpielMarke } from '../../api'

const props = defineProps<{ figur: WFigur; fertig?: boolean; tippbar?: 'winkel' | 'punkt' | 'linie'; ziele?: number[]; ein?: string[]; marken?: SpielMarke[]; gesperrt?: boolean; klein?: boolean }>()
const emit = defineEmits<{ tippen: [stelle: number] }>()

/* ---------- Aufdrehen nach der Antwort ---------- */
const lauf = ref(props.fertig ? 1 : 0)
let bild = 0
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
watch(() => props.fertig, (f) => {
  cancelAnimationFrame(bild)
  if (!f || ruhig) { lauf.value = f ? 1 : 0; return }
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; const x = Math.min(1, (t - t0) / 900); lauf.value = 1 - (1 - x) ** 3; if (x < 1) bild = requestAnimationFrame(schritt) }
  bild = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(bild))
const bis = (b: WBogen) => (b.dreh ? b.von + (b.bis - b.von) * lauf.value : b.bis)

const stelle = (art: string, i: number) => (props.tippbar === art && props.ziele ? props.ziele.indexOf(i) : -1)
const klasse = (k: number) => (k < 0 ? '' : [props.ein?.[k] ? 'wb-an' : '', props.marken?.[k] ? `wb-${props.marken[k]}` : ''].join(' '))
const schrift = (b: WBogen) => (props.fertig && b.d ? b.d : b.t)
const kreisWeg = (k: WKreis) => bogenLinie({ x: k.p[0], y: k.p[1], von: k.teil?.[0] ?? 0, bis: k.teil?.[1] ?? 360 }, k.r)
const da = (x: { neu?: boolean }) => !x.neu || props.fertig
const uhr = computed(() => { const u = props.figur.uhr; if (!u) return null; const m: [number, number] = [props.figur.b / 2, props.figur.h / 2]; const r = Math.min(props.figur.b, props.figur.h) / 2 - 6; return { u, m, r, ...uhrRichtung(u) } })
/** Skala des Geodreiecks: Striche alle 5°, Zahlen alle 20° aussen und innen */
const skala = Array.from({ length: 37 }, (_, i) => i * 5)
const zahlen = Array.from({ length: 10 }, (_, i) => i * 20)
function taste(e: KeyboardEvent, k: number) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tippe(k) } }
function tippe(k: number) { if (k >= 0 && !props.gesperrt) emit('tippen', k) }
</script>

<template>
  <svg :viewBox="`0 0 ${figur.b} ${figur.h}`" class="wb" :class="{ 'wb--klein': klein }" :role="tippbar ? 'group' : 'img'" :aria-label="figur.alt">
    <template v-if="uhr">
      <circle :cx="uhr.m[0]" :cy="uhr.m[1]" :r="uhr.r" class="wb-zifferblatt" />
      <path v-for="i in 12" :key="i" :d="`M${dorthin(uhr.m, i * 30, uhr.r).join(' ')} L${dorthin(uhr.m, i * 30, uhr.r - 7).join(' ')}`" class="wb-linie" />
      <text v-for="i in 12" :key="`z${i}`" :x="dorthin(uhr.m, 90 - i * 30, uhr.r - 19)[0]" :y="dorthin(uhr.m, 90 - i * 30, uhr.r - 19)[1] + 6" class="wb-text">{{ i }}</text>
    </template>

    <g v-for="(b, i) in figur.boegen" :key="`b${i}`" class="wb-bogen" :class="[`wb-f-${b.f ?? 'a'}`, klasse(stelle('winkel', i)), { 'wb-weg': !da(b), 'wb-tipp': stelle('winkel', i) >= 0 }]">
      <path v-if="!b.recht" :d="bogenFlaeche(b, radius(b), bis(b))" class="wb-flaeche" />
      <path :d="bogenLinie(b, radius(b), bis(b))" class="wb-bogenlinie" :pathLength="b.neu ? 1 : undefined" :class="{ 'wb-zeichnen': b.neu && fertig }" />
    </g>
    <template v-for="(k, i) in figur.kreise" :key="`k${i}`"><path v-if="da(k)" :d="kreisWeg(k)" :pathLength="k.neu ? 1 : undefined" class="wb-kreis" :class="[`wb-kreis--${k.s ?? 'hilf'}`, { 'wb-zeichnen': k.neu }]" /></template>
    <template v-for="(l, i) in figur.linien" :key="`l${i}`">
      <g v-if="da(l)" :class="klasse(stelle('linie', i))">
        <line :x1="l.a[0]" :y1="l.a[1]" :x2="l.b[0]" :y2="l.b[1]" :pathLength="l.neu && l.s !== 'hilf' ? 1 : undefined" class="wb-linie" :class="[`wb-linie--${l.s ?? 'haupt'}`, l.neu ? (l.s === 'hilf' ? 'wb-auf' : 'wb-zeichnen') : '']" />
        <path v-if="l.m" :d="striche(l)" class="wb-linie wb-strich" />
        <line v-if="stelle('linie', i) >= 0" :x1="l.a[0]" :y1="l.a[1]" :x2="l.b[0]" :y2="l.b[1]" class="wb-griff" role="button" :tabindex="gesperrt ? -1 : 0" :aria-label="l.t ? `Linie ${l.t}` : `Linie ${i + 1}`" :aria-pressed="!!ein?.[stelle('linie', i)]" @click="tippe(stelle('linie', i))" @keydown="taste($event, stelle('linie', i))" />
      </g>
    </template>
    <template v-for="(b, i) in figur.boegen" :key="`d${i}`"><line v-if="b.dreh" :x1="b.x" :y1="b.y" :x2="dorthin([b.x, b.y], bis(b), b.dreh)[0]" :y2="dorthin([b.x, b.y], bis(b), b.dreh)[1]" class="wb-linie wb-linie--bunt" /></template>

    <template v-if="uhr">
      <line v-if="!uhr.u.ohneStunde" :x1="uhr.m[0]" :y1="uhr.m[1]" :x2="dorthin(uhr.m, uhr.stunde, uhr.r * 0.44)[0]" :y2="dorthin(uhr.m, uhr.stunde, uhr.r * 0.44)[1]" class="wb-stunde" />
      <line v-if="!uhr.u.ohneMinute" :x1="uhr.m[0]" :y1="uhr.m[1]" :x2="dorthin(uhr.m, uhr.minute, uhr.r * 0.66)[0]" :y2="dorthin(uhr.m, uhr.minute, uhr.r * 0.66)[1]" class="wb-minute" />
      <circle :cx="uhr.m[0]" :cy="uhr.m[1]" r="6" class="wb-punkt" />
    </template>

    <g v-if="figur.geo" class="wb-geo" :transform="`translate(${figur.geo.x} ${figur.geo.y}) rotate(${-figur.geo.rot})`">
      <path :d="`M${-figur.geo.r} 0 A${figur.geo.r} ${figur.geo.r} 0 0 1 ${figur.geo.r} 0 Z`" class="wb-geoflaeche" />
      <path v-for="g in skala" :key="g" :d="`M${dorthin([0, 0], g, figur.geo.r).join(' ')} L${dorthin([0, 0], g, figur.geo.r - (g % 10 ? 6 : 11)).join(' ')}`" class="wb-geostrich" />
      <path :d="`M0 0 V-9 M${-figur.geo.r} 0 H${figur.geo.r}`" class="wb-geostrich" />
      <template v-for="g in zahlen" :key="`g${g}`">
        <text :transform="`translate(${dorthin([0, 0], g, figur.geo.r - 20).join(' ')}) rotate(${90 - g})`" class="wb-geozahl" dy="4">{{ g }}</text>
        <text :transform="`translate(${dorthin([0, 0], g, figur.geo.r - 36).join(' ')}) rotate(${90 - g})`" class="wb-geozahl wb-geozahl--innen" dy="4">{{ 180 - g }}</text>
      </template>
    </g>

    <template v-for="(l, i) in figur.linien" :key="`lt${i}`"><text v-if="l.t && da(l)" :x="linienSchrift(l)[0]" :y="linienSchrift(l)[1] + 6" class="wb-text">{{ l.t }}</text></template>
    <template v-for="(p, i) in figur.punkte" :key="`p${i}`">
      <g v-if="da(p)" :class="[klasse(stelle('punkt', i)), { 'wb-auf': p.neu }]">
        <circle :cx="p.p[0]" :cy="p.p[1]" :r="tippbar === 'punkt' ? 8 : 5" class="wb-punkt" :class="p.f ? `wb-punkt--${p.f}` : ''" />
        <text v-if="p.t" :x="punktSchrift(p)[0]" :y="punktSchrift(p)[1] + 6" class="wb-text">{{ p.t }}</text>
        <circle v-if="stelle('punkt', i) >= 0" :cx="p.p[0]" :cy="p.p[1]" r="22" class="wb-griff wb-griff--rund" role="button" :tabindex="gesperrt ? -1 : 0" :aria-label="`Punkt ${p.t ?? i + 1}`" :aria-pressed="!!ein?.[stelle('punkt', i)]" @click="tippe(stelle('punkt', i))" @keydown="taste($event, stelle('punkt', i))" />
      </g>
    </template>
    <template v-for="(b, i) in figur.boegen" :key="`t${i}`">
      <text v-if="schrift(b) && da(b)" :key="fertig ? 'd' : 't'" :x="schriftOrt(b, schrift(b))[0]" :y="schriftOrt(b, schrift(b))[1] + 6" class="wb-text" :class="{ 'wb-auf wb-text--neu': fertig && b.d }">{{ schrift(b) }}</text>
      <path v-if="stelle('winkel', i) >= 0" :d="bogenFlaeche(b, radius(b) + 12)" class="wb-griff wb-griff--rund" role="button" :tabindex="gesperrt ? -1 : 0" :aria-label="b.t ? `Winkel ${b.t}` : `Winkel ${i + 1}`" :aria-pressed="!!ein?.[stelle('winkel', i)]" @click="tippe(stelle('winkel', i))" @keydown="taste($event, stelle('winkel', i))" />
    </template>
  </svg>
</template>

<style scoped>
.wb { display: block; width: 100%; height: auto; overflow: visible; }
.wb-zifferblatt { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-frage-text); stroke-width: 3; }
.wb-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linecap: round; }
.wb-linie--bunt { stroke: var(--aufg-bild-blau); stroke-width: 4; }
.wb-linie--hilf { stroke-dasharray: 7 6; stroke: var(--aufg-text-leise); }
.wb-linie--duenn { stroke: var(--aufg-text-klein); stroke-width: 2; }
.wb-strich { stroke-width: 2.5; }
.wb-stunde { stroke: var(--aufg-bild-orange); stroke-width: 7; stroke-linecap: round; }
.wb-minute { stroke: var(--aufg-bild-blau); stroke-width: 5; stroke-linecap: round; }
.wb-kreis { fill: none; stroke: var(--aufg-text-klein); stroke-width: 2.5; }
.wb-kreis--bunt { stroke: var(--aufg-bild-blau); stroke-width: 3; }
.wb-bogen { --farbe: var(--aufg-bild-blau); }
.wb-f-b { --farbe: var(--aufg-bild-orange); }
.wb-f-c { --farbe: var(--aufg-bild-rosa); }
.wb-f-g { --farbe: var(--aufg-text-klein); }
.wb-flaeche { fill: var(--farbe); fill-opacity: 0.32; }
.wb-bogenlinie { fill: none; stroke: var(--farbe); stroke-width: 3; }
.wb-weg { opacity: 0; }
.wb-punkt { fill: var(--aufg-bild-orange); stroke: var(--aufg-karte); stroke-width: 1.5; }
.wb-punkt--a { fill: var(--aufg-bild-blau); }
.wb-punkt--g { fill: var(--aufg-frage-text); }
.wb-text { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 4; stroke-linejoin: round; paint-order: stroke; font-size: 18px; font-weight: 700; text-anchor: middle; pointer-events: none; user-select: none; -webkit-user-select: none; }
.wb-text--neu { fill: var(--aufg-richtig); }
.wb-geo { pointer-events: none; }
.wb-geoflaeche { fill: var(--aufg-teil-leer-erk); stroke: var(--aufg-gold-1); stroke-width: 2; }
.wb-geostrich { fill: none; stroke: var(--aufg-gold-1); stroke-width: 1.8; }
.wb-geozahl { fill: var(--aufg-gold-text); font-size: 12px; font-weight: 700; text-anchor: middle; }
.wb-geozahl--innen { fill: var(--aufg-frage-text); }

/* Antippen */
.wb-griff { fill: none; stroke: transparent; stroke-width: 28; stroke-linecap: round; cursor: pointer; pointer-events: stroke; outline: none; }
.wb-griff--rund { fill: transparent; stroke-width: 0; pointer-events: all; }
.wb-griff[tabindex='-1'] { cursor: default; }
.wb-griff:focus-visible { stroke: var(--aufg-gold-1); stroke-opacity: 0.45; stroke-width: 6; }
.wb-tipp .wb-flaeche { fill: var(--aufg-frage-text); fill-opacity: 0.1; transition: fill-opacity 0.2s; }
.wb-tipp .wb-bogenlinie { stroke: var(--aufg-text-leise); stroke-width: 2; }
.wb-an { --zeichen: var(--aufg-gold-1); }
.wb-an.wb-richtig { --zeichen: var(--aufg-richtig); }
.wb-an.wb-fast { --zeichen: var(--aufg-fast-ring); }
.wb-an.wb-loesung { --zeichen: var(--aufg-richtig); }
.wb-tipp.wb-an .wb-flaeche { fill: var(--zeichen); fill-opacity: 0.6; }
.wb-tipp.wb-an .wb-bogenlinie { stroke: var(--zeichen); stroke-width: 4; }
.wb-an .wb-linie { stroke: var(--zeichen); stroke-width: 6; }
.wb-an .wb-punkt { fill: var(--zeichen); r: 12px; }

.wb-auf { animation: wb-auf 0.5s ease-out both; }
.wb-zeichnen { stroke-dasharray: 1; animation: wb-zeichnen 0.9s ease-out both; }
@keyframes wb-auf { from { opacity: 0; } }
@keyframes wb-zeichnen { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .wb * { animation: none !important; transition: none !important; } }
</style>
