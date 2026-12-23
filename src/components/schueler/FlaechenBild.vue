<script setup lang="ts">
/* Bilder der Mitmach-Erklärungen zu «Flächen und Umfang» (Daten: FBild in flaechenBau.ts).
   «fertig»: Die Karte ist gelöst. Erst dann läuft die Ameise, rollt sich der Rand ab, rücken Kästchen zusammen oder ordnen sich zu Reihen. */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { FBild } from '../../api/flaechenBau'
import { flaeche, halbEcken, innen, masse, rechteck, seiten, type FFigur, type FSeite, type Z } from '../../api/flaechenFigur'
import AmeiseBild from './AmeiseBild.vue'
import FlaechenFigur from './FlaechenFigur.vue'

const props = defineProps<{ bild: FBild; fertig: boolean }>()
const M = 40
/* ---------- Eine Uhr von 0 bis 1, sobald die Karte gelöst ist ---------- */
const lauf = ref(props.fertig ? 1 : 0)
const ruhig = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
let uhr = 0
watch(() => props.fertig, (f) => {
  cancelAnimationFrame(uhr)
  if (!f || ruhig) { lauf.value = f ? 1 : 0; return }
  const dauer = props.bild.art === 'faden' ? 2200 : 1500
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; lauf.value = Math.min(1, (t - t0) / dauer); if (lauf.value < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
/* Beim Erscheinen: Das zweite Kästchen rutscht heran */
const da = ref(false)
onMounted(() => requestAnimationFrame(() => requestAnimationFrame(() => { da.value = true })))
onBeforeUnmount(() => cancelAnimationFrame(uhr))
const weich = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2)

/* ---------- Seiten mit Ameise ---------- */
const figurMasse = computed(() => ('figur' in props.bild ? masse(props.bild.figur) : { x: 0, y: 0, b: 1, h: 1 }))
const alleSeiten = computed<FSeite[]>(() => (props.bild.art === 'seiten' || props.bild.art === 'faden' ? seiten(props.bild.figur.ganz) : []))
const helle = computed(() => (props.bild.art === 'seiten' ? props.bild.hell.map((i) => alleSeiten.value[i]) : []))
/** Schrift neben einer Seite: aussen, bei einer Ecke nach innen auf der Figur (sonst überdecken sich die Zahlen) */
const innenSeiten = computed(() => new Set(innen(alleSeiten.value)))
const neben = (s: FSeite): Z => { const weit = innenSeiten.value.has(alleSeiten.value.indexOf(s)) ? -17 : 15, l = s.n || 1, dx = (s.b[0] - s.a[0]) / l, dy = (s.b[1] - s.a[1]) / l; return [((s.a[0] + s.b[0]) / 2) * M + dy * weit, ((s.a[1] + s.b[1]) / 2) * M - dx * weit] }
const ameise = computed(() => {
  const l = helle.value
  let weg = weich(lauf.value) * l.reduce((a, s) => a + s.n, 0)
  for (const s of l) {
    if (weg <= s.n || s === l[l.length - 1]) { const t = Math.min(1, weg / s.n); return { x: (s.a[0] + (s.b[0] - s.a[0]) * t) * M, y: (s.a[1] + (s.b[1] - s.a[1]) * t) * M, winkel: (Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) * 180) / Math.PI } }
    weg -= s.n
  }
  return { x: 0, y: 0, winkel: 0 }
})

/* ---------- Der Rand als Faden: Jede Ecke geht langsam auf, bis alles gerade liegt ---------- */
const FB = 460
const faden = computed(() => {
  const l = alleSeiten.value, m = figurMasse.value, t = weich(lauf.value), u = l.reduce((a, s) => a + s.n, 0)
  if (props.bild.art !== 'faden') return { ecken: [], schrift: [], h: 1 }
  const k0 = Math.min(34, 380 / m.b, 190 / m.h), k1 = (FB - 30) / u, k = k0 + (k1 - k0) * t, hoch = m.h * k0 + 60
  let w = 0, p: Z = [0, 0], vor = 0
  const ecken: Z[] = [p]
  l.forEach((s, i) => {
    const r = Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0])
    if (i) { let d = r - vor; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; w += d * (1 - t) }
    vor = r; p = [p[0] + Math.cos(w) * s.n * k, p[1] + Math.sin(w) * s.n * k]; ecken.push(p)
  })
  /* Immer in der Mitte und im Bild */
  const xs = ecken.map((q) => q[0]), ys = ecken.map((q) => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2
  const q = ecken.map(([x, y]): Z => [x - mx + FB / 2, y - my + hoch / 2])
  const schrift = l.map((s, i) => { const a = q[i], b = q[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = innenSeiten.value.has(i) ? 34 * t - 17 : 17; return { x: (a[0] + b[0]) / 2 + ((b[1] - a[1]) / n) * w, y: (a[1] + b[1]) / 2 - ((b[0] - a[0]) / n) * w + 6, t: String(s.n) } })
  return { ecken: q, schrift, h: hoch }
})

/* ---------- Einzelne Kästchen, die zusammenrücken ---------- */
const einzelne = computed(() => {
  const x = props.bild
  if (x.art !== 'einzeln') return { zellen: [] as { x: number; y: number }[], b: 1, h: 1 }
  const spalten = Math.ceil(x.anzahl / 2), ab = 1.4, t = weich(lauf.value), m = x.zu ? masse({ ganz: x.zu }) : { b: 0, h: 0 }
  const b = Math.max(spalten * ab - 0.4, m.b), h = Math.max(2 * ab - 0.4, m.h)
  return { b, h, zellen: Array.from({ length: x.anzahl }, (_, i) => { const a = [(b - (spalten * ab - 0.4)) / 2 + (i % spalten) * ab, (h - (2 * ab - 0.4)) / 2 + Math.floor(i / spalten) * ab], z = x.zu?.[i]; return z ? { x: a[0] + ((b - m.b) / 2 + z[0] - a[0]) * t, y: a[1] + ((h - m.h) / 2 + z[1] - a[1]) * t } : { x: a[0], y: a[1] } }) }
})

/* ---------- Ein Rechteck füllt sich Reihe für Reihe oder verändert seine Form ---------- */
const feld = computed(() => {
  const x = props.bild
  if (x.art !== 'feld') return null
  const t = weich(lauf.value), [zb, zh] = x.zu ?? [x.b, x.h], mb = Math.max(x.b, zb), mh = Math.max(x.h, zh), k = Math.min(36, 320 / mb, 190 / mh)
  const b = x.b + (zb - x.b) * t, h = x.h + (zh - x.h) * t, alt = Math.min(x.reihen ?? 0, x.h), neu = x.bis ?? alt
  /* Gefüllt: ganze Reihen und eine angefangene. Die letzte Reihe kann eine halbe sein */
  const zahl = x.zu ? h : alt + (neu - alt) * lauf.value, ganz = x.zu ? h : Math.min(neu, lauf.value === 1 ? neu : Math.floor(zahl + 1e-9)), teil = Math.min(1, zahl - ganz), hoch = Math.min(1, neu - ganz)
  const linien = (bis: number) => [...Array.from({ length: Math.ceil(b) - 1 }, (_, i) => `M${(i + 1) * k} 0V${bis * k}`), ...Array.from({ length: Math.max(0, Math.ceil(bis) - 1) }, (_, i) => `M0 ${(i + 1) * k}H${b * k}`)].join('')
  const offen = 'offen' in x && x.offen
  return { k, bb: mb * k, hh: mh * k, dx: ((mb - b) / 2) * k, dy: ((mh - h) / 2) * k, b: b * k, h: h * k, voll: ganz * k, teil: teil * b * k, hoch: hoch * k, netz: offen ? '' : linien(h), netzVoll: linien(ganz), summe: x.bis !== undefined && lauf.value > 0 ? (lauf.value === 1 ? neu * x.b : Math.floor(zahl) * x.b) : null, unten: Math.max(1, ganz) * k, zaun: x.zaun === 'da' ? 1 : x.zaun ? t : 0, lab: x.lab }
})

/* ---------- Die vier Seiten als zwei gleiche Paare, dann als eine Strecke ---------- */
const PB = 460
const paare = computed(() => {
  const x = props.bild
  if (x.art !== 'paare') return null
  const { b, h } = x, liegt = !!x.reihe || !!x.weg, t = weich(lauf.value), auf = liegt ? 1 : t, zu = x.reihe ? t : 0
  const k = Math.min(34, (PB - 110) / (b + h), 170 / h), kEnd = Math.min(k, (PB - 30) / (2 * (b + h))), kk = k + (kEnd - k) * zu
  const hoch = liegt ? 150 : Math.max(h * k, 60) + 80, mx = PB / 2, my = hoch / 2, halb = ((b + h) * kk) / 2
  const mal = (p: number, q: number, u: number) => p + (q - p) * u
  /* Je Seite: Mitte und Winkel im Rechteck, dann in der Reihe */
  const l = [
    { n: b, lang: true, r: 0, x: mx, y: my - (h * k) / 2, w: 0, sx: 0, sy: -14 },
    { n: h, lang: false, r: 0, x: mx + (b * k) / 2, y: my, w: 90, sx: 24, sy: 7 },
    { n: b, lang: true, r: 1, x: mx, y: my + (h * k) / 2, w: 0, sx: 0, sy: 28 },
    { n: h, lang: false, r: 1, x: mx - (b * k) / 2, y: my, w: 90, sx: -24, sy: 7 },
  ].map((s) => {
    const ende = (s.lang ? b / 2 : b + h / 2) * kk, seite = s.r ? 1 : -1
    const rx = mal(mx - halb + ende, mx + (s.r ? 0 : -2 * halb) + ende, zu), ry = mal(my + seite * 24, my, zu)
    const cx = mal(s.x, rx, auf), cy = mal(s.y, ry, auf)
    const zeigen = x.weg ? (x.weg === 'lang') === s.lang || props.fertig : !x.ohne || (x.ohne === 'zuerst' && props.fertig)
    return { lang: s.lang, d: `M${(-s.n * kk) / 2} 0H${(s.n * kk) / 2}`, ort: `translate(${cx} ${cy}) rotate(${mal(s.w, 0, auf)})`, tx: cx + mal(s.sx, 0, auf), ty: cy + mal(s.sy, s.r ? mal(28, -14, zu) : -14, auf), text: zeigen ? String(s.n) : '', leise: !!x.weg && props.fertig && (x.weg === 'lang') === s.lang }
  })
  return { hoch, l }
})

/* ---------- Kästchen ordnen sich zu Reihen mit 5, zwei halbe werden ein ganzes ---------- */
interface Stueck { ecken: Z[]; x: number; y: number; w: number }
/** e: Lage des halben Kästchens. Das erste wird unten links, das zweite oben rechts gedreht */
const DREH: Record<number, number> = { 0: 0, 1: 90, 2: 180, 3: 270 }
function geordnet(f: FFigur, b: number, t: number, nurHalbe = false): Stueck[] {
  const m = masse(f), dx = (b - m.b) / 2 - m.x, dy = -m.y, r5 = (b - Math.min(5, Math.max(1, Math.ceil(flaeche(f))))) / 2
  const g = f.ganz.map((p, i): Stueck => { const a: Z = [p[0] + dx, p[1] + dy], z: Z = nurHalbe ? a : [r5 + (i % 5), Math.floor(i / 5)]; return { ecken: [[0, 0], [1, 0], [1, 1], [0, 1]], x: a[0] + (z[0] - a[0]) * t, y: a[1] + (z[1] - a[1]) * t, w: 0 } })
  const h = (f.halb ?? []).map((q, i): Stueck => {
    const nr = f.ganz.length + Math.floor(i / 2), a: Z = [q.x + dx, q.y + dy]
    /* Nur die halben: Das zweite kommt zum ersten. Sonst auf den nächsten Platz in der Reihe */
    const partner = f.halb![i - (i % 2)], z: Z = nurHalbe ? [partner.x + dx, partner.y + dy] : [r5 + (nr % 5), Math.floor(nr / 5)]
    const soll = nurHalbe ? DREH[partner.e] + (i % 2 ? 180 : 0) : i % 2 ? 90 : 270
    let d = soll - DREH[q.e]; while (d > 180) d -= 360; while (d < -180) d += 360
    return { ecken: halbEcken({ x: 0, y: 0, e: q.e }), x: a[0] + (z[0] - a[0]) * t, y: a[1] + (z[1] - a[1]) * t, w: d * t }
  })
  return [...g, ...h]
}
const gruppen = computed(() => {
  const x = props.bild, t = weich(lauf.value)
  if (x.art === 'halbe') { const m = masse(x.figur); return [{ name: '', wert: '', b: m.b, h: m.h, st: geordnet(x.figur, m.b, t, true), ganze: x.figur.ganz.length }] }
  if (x.art !== 'umlegen') return []
  const alle = [...(x.muster ? [{ f: x.muster, n: 'Muster', nr: -1 }] : []), ...x.figuren.map((f, i) => ({ f, n: x.namen[i], nr: i }))]
  /* Alle Figuren gleich gross gezeichnet */
  const b = Math.max(5, ...alle.map((a) => masse(a.f).b)), h = Math.max(...alle.map((a) => Math.max(masse(a.f).h, Math.ceil(flaeche(a.f) / 5))))
  return alle.map(({ f, n, nr }) => { const v = nr < 0 || x.schon?.includes(nr) ? 1 : x.neu.includes(nr) ? t : 0; return { name: n, wert: v === 1 ? String(flaeche(f)) : '?', b, h, st: geordnet(f, b, v), ganze: 0 } })
})
</script>

<template>
  <div class="fb">
    <FlaechenFigur v-if="bild.art === 'seiten'" :figur="bild.figur" :b="figurMasse.b" :h="figurMasse.h" class="fb-figur">
      <path v-for="(s, i) in helle" :key="i" :d="`M${s.a[0] * M} ${s.a[1] * M}L${s.b[0] * M} ${s.b[1] * M}`" class="fb-rand" />
      <text v-for="(s, i) in fertig ? helle : []" :key="`t${i}`" :x="neben(s)[0]" :y="neben(s)[1] + 7" class="fb-zahl">{{ s.n }}</text>
      <AmeiseBild v-bind="ameise" />
    </FlaechenFigur>

    <svg v-else-if="bild.art === 'faden'" :viewBox="`0 0 ${FB} ${faden.h}`" class="fb-breit" role="img" aria-label="Der Rand der Figur mit der Länge jeder Seite">
      <polygon v-if="lauf === 0" :points="faden.ecken.map((p) => p.join()).join(' ')" class="fb-innen" />
      <polyline :points="faden.ecken.map((p) => p.join()).join(' ')" class="fb-rand" />
      <circle v-for="(p, i) in faden.ecken" :key="i" :cx="p[0]" :cy="p[1]" r="4.5" class="fb-knoten" />
      <text v-for="(s, i) in faden.schrift" :key="`t${i}`" :x="s.x" :y="s.y" class="fb-zahl fb-zahl--klein">{{ s.t }}</text>
    </svg>

    <svg v-else-if="bild.art === 'paar'" viewBox="0 0 200 72" class="fb-paar" role="img" :aria-label="bild.zusammen ? 'Zwei Kästchen berühren sich' : 'Zwei getrennte Kästchen'">
      <g class="fb-links" :class="{ 'fb-zu': bild.zusammen && da }"><rect x="34" y="12" width="48" height="48" class="fb-kasten" /></g>
      <g class="fb-rechts" :class="{ 'fb-zu': bild.zusammen && da }"><rect x="118" y="12" width="48" height="48" class="fb-kasten" /></g>
      <path v-if="bild.zusammen" d="M100 14V58" class="fb-weg" :class="{ 'fb-weg--an': fertig }" />
    </svg>

    <svg v-else-if="bild.art === 'einzeln'" :viewBox="`-6 -6 ${einzelne.b * M + 12} ${einzelne.h * M + 12}`" class="fb-einzeln" :style="{ '--b': einzelne.b * M + 12 }" role="img" :aria-label="`${bild.anzahl} Kästchen`">
      <rect v-for="(z, i) in einzelne.zellen" :key="i" :x="z.x * M" :y="z.y * M" :width="M" :height="M" class="fb-kasten" />
    </svg>

    <FlaechenFigur v-else-if="bild.art === 'halb'" :figur="{ ganz: rechteck(bild.b, bild.h) }" :b="bild.b" :h="bild.h" class="fb-figur">
      <path :d="`M0 0H${bild.b * M}`" class="fb-rand" :class="{ 'fb-leise': !fertig }" /><path :d="`M${bild.b * M} 0V${bild.h * M}`" class="fb-rand fb-rand--zwei" :class="{ 'fb-leise': !fertig }" />
    </FlaechenFigur>

    <FlaechenFigur v-else-if="bild.art === 'reihen'" :figur="bild.figur" :b="figurMasse.b" :h="figurMasse.h" :hell="bild.hell" :teppich="bild.teppich" :teppich-weg="fertig && bild.hebt" class="fb-figur" />

    <svg v-else-if="feld" :viewBox="`-60 -34 ${feld.bb + 120} ${feld.hh + 46}`" class="fb-feld" :style="{ '--b': feld.bb + 120 }" role="img" aria-label="Rechteck aus Quadraten">
      <g :transform="`translate(${feld.dx} ${feld.dy})`">
        <rect :width="feld.b" :height="feld.h" class="fb-leer" /><path :d="feld.netz" class="fb-netz" />
        <rect :width="feld.b" :height="feld.voll" class="fb-voll" /><rect v-if="feld.teil > 0" :y="feld.voll" :width="feld.teil" :height="feld.hoch" class="fb-voll" /><path :d="feld.netzVoll" class="fb-fugen" />
        <rect v-if="feld.zaun" :width="feld.b" :height="feld.h" class="fb-rand" pathLength="100" :stroke-dasharray="feld.zaun < 1 ? `${feld.zaun * 100} 200` : undefined" />
      </g>
      <text v-if="feld.lab" :x="feld.bb / 2" y="-14" class="fb-zahl fb-zahl--klein">{{ feld.lab[0] }}</text><text v-if="feld.lab" x="-32" :y="feld.hh / 2 + 6" class="fb-zahl fb-zahl--klein">{{ feld.lab[1] }}</text>
      <text v-if="feld.summe" :x="feld.bb + 30" :y="feld.unten - feld.k / 2 + 7" class="fb-zahl">{{ feld.summe }}</text>
    </svg>

    <svg v-else-if="paare" :viewBox="`0 0 ${PB} ${paare.hoch}`" class="fb-breit" role="img" aria-label="Zwei lange und zwei kurze Seiten">
      <path v-for="(p, i) in paare.l" :key="i" :d="p.d" :transform="p.ort" class="fb-rand" :class="{ 'fb-rand--zwei': !p.lang, 'fb-leise': p.leise }" />
      <text v-for="(p, i) in paare.l" :key="`t${i}`" :x="p.tx" :y="p.ty" class="fb-zahl fb-zahl--klein">{{ p.text }}</text>
    </svg>

    <ul v-else class="fb-gruppen" :class="{ 'fb-gruppen--viele': gruppen.length > 2, 'fb-gruppen--eine': gruppen.length === 1 }">
      <li v-for="g in gruppen" :key="g.name" class="fb-gruppe" :class="{ 'fb-gruppe--muster': g.name === 'Muster' && gruppen.length > 2 }">
        <span v-if="g.name" class="fb-name">{{ g.name }}: <b>{{ g.wert }}</b></span>
        <svg :viewBox="`-3 -3 ${g.b * M + 6} ${g.h * M + 6}`" :style="{ '--b': g.b * M + 6 }" role="img" :aria-label="g.name || 'Boden'">
          <polygon v-for="(p, i) in g.st" :key="i" :points="p.ecken.map(([x, y]) => `${(x - 0.5) * M},${(y - 0.5) * M}`).join(' ')" :transform="`translate(${(p.x + 0.5) * M} ${(p.y + 0.5) * M}) rotate(${p.w})`" class="fb-stueck" :class="{ 'fb-stueck--halb': p.ecken.length === 3, 'fb-leise': bild.art === 'halbe' && i < g.ganze }" />
        </svg>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.fb { display: flex; justify-content: center; width: 100%; padding: 12px 0; }
.fb-figur { max-height: 250px; }
.fb-breit { display: block; width: min(100%, 460px); max-height: 260px; overflow: visible; }
.fb-feld { display: block; width: min(100%, calc(var(--b) * 1px)); max-height: 250px; }
.fb-leer { fill: none; stroke: var(--aufg-text-klein); stroke-width: 2; }
.fb-netz { fill: none; stroke: var(--aufg-trenner); stroke-width: 1.5; }
.fb-voll { fill: var(--aufg-bild-blau); }
.fb-fugen { fill: none; stroke: var(--aufg-karte); stroke-width: 2; }
.fb-paar { display: block; width: min(100%, 340px); }
.fb-einzeln { display: block; width: min(100%, calc(var(--b) * 1px)); max-height: 240px; }
.fb-rand { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; transition: opacity 0.5s; }
.fb-rand--zwei { stroke: var(--aufg-bild-rosa); }
.fb-innen { fill: var(--aufg-bild-blau); opacity: 0.3; }
.fb-knoten { fill: var(--aufg-frage-text); }
.fb-zahl { fill: var(--aufg-frage-text); stroke: var(--aufg-karte); stroke-width: 5; stroke-linejoin: round; paint-order: stroke; font-size: 22px; font-weight: 700; text-anchor: middle; }
.fb-zahl--klein { font-size: 18px; stroke-width: 4; }
.fb-kasten { fill: var(--aufg-bild-blau); stroke: var(--aufg-bild-orange); stroke-width: 5; stroke-linejoin: round; }
.fb-links, .fb-rechts { transition: transform 0.9s ease-in-out; }
.fb-links.fb-zu { transform: translateX(18px); }
.fb-rechts.fb-zu { transform: translateX(-18px); }
.fb-weg { fill: none; stroke: var(--aufg-bild-blau); stroke-width: 7; opacity: 0; transition: opacity 0.6s; }
.fb-weg--an { opacity: 1; }
.fb-leise { opacity: 0.35; }
.fb-gruppen { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--abstand-3) var(--abstand-5); width: 100%; margin: 0; padding: 0; list-style: none; }
.fb-gruppen--eine { grid-template-columns: minmax(0, 1fr); }
.fb-gruppen--viele { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--abstand-3); }
.fb-gruppe { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-1); min-width: 0; }
.fb-gruppe--muster { grid-column: 1 / -1; }
.fb-gruppe svg { display: block; width: min(100%, calc(var(--b) * 1px)); max-height: 190px; }
.fb-gruppe--muster svg { max-height: 120px; }
.fb-name { font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); color: var(--aufg-frage-text); }
.fb-stueck { fill: var(--aufg-bild-blau); stroke: var(--aufg-karte); stroke-width: 2.5; stroke-linejoin: round; }
.fb-stueck--halb { fill: var(--aufg-bild-orange); }
@media (max-width: 600px) { .fb-gruppen--viele { grid-template-columns: repeat(2, minmax(0, 1fr)); } .fb-gruppen--viele svg { max-height: 110px; } }
@media (prefers-reduced-motion: reduce) { .fb-links, .fb-rechts, .fb-weg { transition: none; } }
</style>
