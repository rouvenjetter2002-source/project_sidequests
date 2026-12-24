<script setup lang="ts">
/* Bilder zu «Zusammenhänge und Beweise» (Daten: FZusammen in flaechenFigur.ts): Gehege mit Tabelle, wachsendes Rechteck, Schattenflächen, zwei Figuren im Vergleich.
   t läuft von 0 bis 1. Der Bildausschnitt bleibt dabei immer gleich. Der Slot liegt beim Gehege über der Zeichnung (k: Pixel pro Meter). */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { FZusammen, Z } from '../../api/flaechenFigur'
import { tausenderImText } from '../../api/zahlAnzeige'

const props = defineProps<{ bild: FZusammen; t: number; /** Aufgabe zum Anfassen: grösser und ohne Tabelle */ gross?: boolean }>()
const x = computed(() => props.bild)
const BREIT = 340
const mal = (a: number, b: number, t = props.t) => a + (b - a) * t
const punkte = (l: Z[], k: number) => l.map(([p, q]) => `${p * k},${q * k}`).join(' ')

/* ---------- Gehege: Es wächst beim Öffnen der Karte aus dem vorherigen. Nach der Antwort kommt die Rechnung in die Tabelle ---------- */
const auf = ref(1)
let bildLauf = 0
watch(x, (b) => {
  cancelAnimationFrame(bildLauf)
  const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (b.art !== 'gehege' || !b.vor || ruhig) { auf.value = 1; return }
  let start: number | undefined
  const schritt = (jetzt: number) => { start ??= jetzt; const p = Math.min(1, (jetzt - start) / 900); auf.value = 1 - (1 - p) ** 3; if (p < 1) bildLauf = requestAnimationFrame(schritt) }
  auf.value = 0
  bildLauf = requestAnimationFrame(schritt)
}, { immediate: true })
onBeforeUnmount(() => cancelAnimationFrame(bildLauf))
const gehege = computed(() => {
  const b = x.value
  if (b.art !== 'gehege') return null
  const tabelle = !!(b.tab?.length || b.neu), k = Math.min((tabelle ? 150 : 250) / b.platz[0], (props.gross ? 240 : 128) / b.platz[1]), [vb, vh] = b.vor ?? [b.b, b.h]
  const breit = mal(vb, b.b, auf.value), hoch = mal(vh, b.h, auf.value), n = b.zaeune ?? 0
  return { k, links: tabelle || props.gross ? 58 : (BREIT - b.platz[0] * k) / 2 + 10, w: breit * k, h: hoch * k, tb: b.b, th: b.h, mauer: b.mauer, innen: Array.from({ length: n }, (_, i) => (breit * k * (i + 1)) / (n + 1)), zeilen: [...(b.tab ?? []).map((text) => ({ text, da: 1 })), ...(b.neu ? [{ text: b.neu, da: props.t }] : [])], hoehe: Math.max(b.platz[1] * k, tabelle ? 96 : 0) + 46 }
})

/* ---------- Kleines und grosses Rechteck nebeneinander ---------- */
const paar = computed(() => {
  const b = x.value
  if (b.art !== 'paar') return null
  const k = Math.min(248 / (b.b * (1 + b.f)), 170 / (b.h * b.f), 34), netz = (w: number, h: number) => [...Array.from({ length: w - 1 }, (_, i) => `M${(i + 1) * k} 0v${h * k}`), ...Array.from({ length: h - 1 }, (_, i) => `M0 ${(i + 1) * k}h${w * k}`)].join('')
  const w = b.b * k, W = w * b.f, h = b.h * k, H = h * b.f, links = (BREIT - w - W - 28 + 46) / 2
  return { w, W, h, H, links, rechts: links + w + 28, klein: netz(b.b, b.h), gross: netz(b.b * b.f, b.h * b.f), tb: `${b.b} cm`, th: `${b.h} cm`, hoehe: H + 44 }
})

/* ---------- Das Rechteck wächst: Kopien kommen der Reihe nach dazu ---------- */
const wachsen = computed(() => {
  const b = x.value
  if (b.art !== 'wachsen') return null
  const k = Math.min(236 / (b.b * b.feld[0]), 142 / (b.h * b.feld[1])), w = b.b * k, h = b.h * k, neu: Z[] = [], alt: Z[] = []
  for (let r = 0; r < b.bis[1]; r++) for (let c = 0; c < b.bis[0]; c++) (c < b.von[0] && r < b.von[1] ? alt : neu).push([c, r])
  const teile = [...alt.map((p) => ({ p, da: 1 })), ...neu.map((p, i) => ({ p, da: Math.min(1, Math.max(0, props.t * (neu.length + 1) - i)) }))]
  const lab = props.t === 1 && b.dann ? b.dann : b.lab, links = (BREIT - w * b.feld[0]) / 2 + 24
  return { w, h, teile, links, lab, bb: mal(b.von[0], b.bis[0]) * w, hh: mal(b.von[1], b.bis[1]) * h, hoehe: h * b.feld[1] + 46 }
})

/* ---------- Schattenflächen ---------- */
const schatten = computed(() => {
  const b = x.value
  if (b.art !== 'schatten') return null
  const rund = b.form === 'viertel' || b.form === 'halbkreis', unten = b.form === 'halbkreis' && b.zeigt ? 2 : 1
  const k = Math.min(230 / b.b, (rund ? 150 : 165) / (b.h * (b.form === 'halbkreis' ? 1.6 : 1))), p: Z = [b.x ?? 0, b.form === 'dreieck' ? 0 : b.y ?? 0], w = b.b * k, h = b.h * k
  /* Jedes gefärbte Dreieck besteht aus zwei Stücken. Eine halbe Drehung legt jedes genau auf seinen Zwilling */
  const ecken: Z[] = b.form === 'dreieck' ? [[0, b.h], [b.b, b.h]] : b.form === 'punkt' ? [[0, 0], [b.b, 0], [0, b.h], [b.b, b.h]] : []
  const stuecke = ecken.map((c) => ({ punkte: punkte([c, b.seitlich ? [c[0], p[1]] : [p[0], c[1]], p], k), mitte: `${((c[0] + p[0]) / 2) * k} ${((c[1] + p[1]) / 2) * k}` }))
  const linien = ecken.map((c) => `M${c[0] * k} ${c[1] * k}L${p[0] * k} ${p[1] * k}`).join(''), r = b.form === 'viertel' ? w / 2 : h
  const viertel = b.form === 'viertel' ? ([[0, 0], [w, 0], [w, h], [0, h]] as Z[]).map(([cx, cy], i) => ({ um: `translate(${b.zeigt ? mal(cx, w / 2) : cx} ${b.zeigt ? mal(cy, h / 2) : cy}) rotate(${i * 90})` })) : []
  return { w, h, r, p: [p[0] * k, p[1] * k], stuecke, linien, viertel, form: b.form, zeigt: b.zeigt, kreuz: b.form === 'dreieck' ? `M${p[0] * k} 0V${h}` : `M${p[0] * k} 0V${h}M0 ${p[1] * k}H${w}`, lab: b.lab, links: (BREIT - w) / 2 + 24, hoehe: h * unten + 46 }
})

/* ---------- Zwei Figuren im gleichen Massstab, nebeneinander oder untereinander ---------- */
const zwei = computed(() => {
  const b = x.value
  if (b.art !== 'zwei') return null
  const [p, q] = b.l, neben = Math.min(286 / (p.b + q.b), 118 / Math.max(p.h, q.h)), unter = Math.min(300 / Math.max(p.b, q.b), 108 / (p.h + q.h)), quer = neben >= unter, k = Math.max(neben, unter)
  const text = (i: number) => (b.hell === i && props.t < 1 ? '?' : b.l[i].t), hoch = Math.max(p.h, q.h) * k
  const form = (f: { b: number; h: number }) => (b.dreieck ? `M0 ${f.h * k}H${f.b * k}L${f.b * k * 0.35} 0Z` : `M0 0H${f.b * k}V${f.h * k}H0Z`)
  const links = (BREIT - (p.b + q.b) * k - 34) / 2
  return b.l.map((f, i) => ({ d: form(f), mitte: (f.b * k) / 2, unten: f.h * k + 23, text: text(i), hell: b.hell === i,
    x: quer ? (i ? links + p.b * k + 34 : links) : (BREIT - f.b * k) / 2, y: quer ? 8 + hoch - f.h * k : i ? 8 + p.h * k + 40 : 8, hoehe: quer ? hoch + 42 : (p.h + q.h) * k + 82 }))
})
const hoehe = computed(() => gehege.value?.hoehe ?? paar.value?.hoehe ?? wachsen.value?.hoehe ?? schatten.value?.hoehe ?? zwei.value?.[0].hoehe ?? 100)
const NAME = { gehege: 'Rechteckiges Gehege mit den Längen der Seiten', paar: 'Kleines und grosses Rechteck auf dem gleichen Gitter', wachsen: 'Rechteck aus gleich grossen kleinen Rechtecken', schatten: 'Figur mit gefärbter Fläche', zwei: 'Zwei Figuren im gleichen Massstab' }
</script>

<template>
  <svg class="zb" :class="{ 'zb--gross': gross }" :viewBox="`0 0 ${BREIT} ${hoehe}`" role="img" :aria-label="NAME[x.art]">
    <g v-if="gehege" :transform="`translate(${gehege.links} 32)`">
      <rect :width="gehege.w" :height="gehege.h" class="zb-wiese" />
      <path v-if="gehege.mauer" :d="`M-14 -4H${gehege.w + 14}`" class="zb-mauer" /><path :d="gehege.mauer ? `M0 0V${gehege.h}H${gehege.w}V0` : `M0 0H${gehege.w}V${gehege.h}H0Z`" class="zb-zaun" />
      <path v-for="(p, i) in gehege.innen" :key="i" :d="`M${p} 0V${gehege.h}`" class="zb-zaun" />
      <text :x="gehege.w / 2" y="-13">{{ gehege.tb }} m</text><text x="-32" :y="gehege.h / 2 + 6">{{ gehege.th }} m</text>
      <text v-for="(z, i) in gehege.zeilen" :key="`z${i}`" :x="BREIT - gehege.links - 8" :y="16 + i * 29" :opacity="z.da" class="zb-zeile">{{ tausenderImText(z.text) }}</text>
      <slot :k="gehege.k" :x="gehege.links" :y="32" />
    </g>

    <template v-else-if="paar">
      <g :transform="`translate(${paar.links} 32)`"><rect :width="paar.w" :height="paar.h" class="zb-orange" /><path :d="paar.klein" class="zb-netz" /><text :x="paar.w / 2" y="-11">{{ paar.tb }}</text><text x="-28" :y="paar.h / 2 + 6">{{ paar.th }}</text></g>
      <g :transform="`translate(${paar.rechts} 32)`"><rect :width="paar.W" :height="paar.H" class="zb-blau" /><path :d="paar.gross" class="zb-netz" /></g>
    </template>

    <g v-else-if="wachsen" :transform="`translate(${wachsen.links} 32)`">
      <rect v-for="(q, i) in wachsen.teile" :key="i" :x="q.p[0] * wachsen.w" :y="q.p[1] * wachsen.h" :width="wachsen.w" :height="wachsen.h" :opacity="q.da" class="zb-teil" :class="{ 'zb-teil--erstes': !i }" />
      <template v-if="wachsen.lab"><text :x="wachsen.bb / 2" y="-11">{{ wachsen.lab[0] }}</text><text x="-32" :y="wachsen.hh / 2 + 6">{{ wachsen.lab[1] }}</text></template>
    </g>

    <g v-else-if="schatten" :transform="`translate(${schatten.links} 32)`">
      <template v-if="schatten.form === 'viertel' || schatten.form === 'halbkreis'">
        <rect :width="schatten.w" :height="schatten.h" class="zb-orange" />
        <path v-for="(v, i) in schatten.viertel" :key="i" :d="`M0 0H${schatten.r}A${schatten.r} ${schatten.r} 0 0 1 0 ${schatten.r}Z`" :transform="v.um" class="zb-viertel" />
        <template v-if="schatten.form === 'halbkreis'"><path :d="`M0 ${schatten.h}A${schatten.r} ${schatten.r} 0 0 1 ${schatten.w} ${schatten.h}Z`" class="zb-viertel" /><path v-if="schatten.zeigt" :d="`M0 ${schatten.h}A${schatten.r} ${schatten.r} 0 0 0 ${schatten.w} ${schatten.h}Z`" class="zb-viertel" :opacity="t" /></template>
      </template>
      <template v-else>
        <rect :width="schatten.w" :height="schatten.h" class="zb-blau" />
        <polygon v-for="(q, i) in schatten.stuecke" :key="i" :points="q.punkte" class="zb-schatten" />
        <template v-if="schatten.zeigt"><polygon v-for="(q, i) in schatten.stuecke" :key="`r${i}`" :points="q.punkte" class="zb-zwilling" :opacity="Math.min(1, t * 8)" :transform="`rotate(${180 * t} ${q.mitte})`" /><path :d="schatten.kreuz" class="zb-hilfe" /></template>
        <path :d="schatten.linien" class="zb-linie" /><circle v-if="schatten.form === 'punkt'" :cx="schatten.p[0]" :cy="schatten.p[1]" r="5" class="zb-punkt" />
      </template>
      <rect :width="schatten.w" :height="schatten.h" class="zb-rahmen" />
      <text :x="schatten.w / 2" y="-11">{{ schatten.lab[0] }}</text><text x="-32" :y="schatten.h / 2 + 6">{{ schatten.lab[1] }}</text>
    </g>

    <template v-else-if="zwei"><g v-for="(f, i) in zwei" :key="i" :transform="`translate(${f.x} ${f.y})`"><path :d="f.d" :class="i ? 'zb-orange' : 'zb-blau'" /><text :x="f.mitte" :y="f.unten" :class="{ 'zb-hell': f.hell }">{{ f.text }}</text></g></template>
  </svg>
</template>

<style scoped>
.zb { display: block; width: min(100%, 440px); max-height: 270px; margin: 0 auto; user-select: none; -webkit-user-select: none; }
.zb--gross { max-height: none; }
.zb-wiese { fill: var(--aufg-bild-blau); fill-opacity: 0.35; }
.zb-zaun { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 5; stroke-linejoin: round; stroke-linecap: round; }
.zb-mauer { fill: none; stroke: var(--aufg-text-klein); stroke-width: 9; }
.zb-orange { fill: var(--aufg-bild-orange); stroke: var(--aufg-karte); stroke-width: 1.5; }
.zb-blau { fill: var(--aufg-bild-blau); fill-opacity: 0.55; stroke: var(--aufg-bild-blau); stroke-width: 2; }
.zb-netz { fill: none; stroke: var(--aufg-karte); stroke-width: 1.5; }
.zb-teil { fill: var(--aufg-bild-blau); stroke: var(--aufg-karte); stroke-width: 3; }
.zb-teil--erstes { fill: var(--aufg-bild-orange); }
.zb-schatten { fill: var(--aufg-bild-orange); stroke: var(--aufg-bild-orange); stroke-width: 1; }
.zb-zwilling { fill: var(--aufg-bild-rosa); stroke: var(--aufg-karte); stroke-width: 1.5; }
.zb-viertel { fill: var(--aufg-bild-blau); stroke: var(--aufg-karte); stroke-width: 1.5; }
.zb-linie { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-linecap: round; }
.zb-hilfe { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-dasharray: 6 5; }
.zb-rahmen { fill: none; stroke: var(--aufg-frage-text); stroke-width: 3; stroke-linejoin: round; }
.zb-punkt { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 1.5; }
text { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 4; stroke-linejoin: round; paint-order: stroke; font-size: 17px; font-weight: 700; text-anchor: middle; }
.zb-zeile { font-size: 14.5px; text-anchor: end; }
.zb-hell { fill: var(--aufg-gold-1); }
</style>
