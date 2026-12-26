<script setup lang="ts">
/* Der gemeinsame Bildbaustein der Mitmach-Erklärungen (siehe src/api/erklaerungHeft.ts).
   «fertig»: Die Karte ist gelöst. Erst dann bewegt sich das Bild zur Antwort, und die «?» werden gefüllt. */
import { computed } from 'vue'
import { dunklesBild } from '../../api/dunkelBild'
import type { HeftBild, HeftStreifen } from '../../api/erklaerungHeft'
import BruchText from './BruchText.vue'
import NennerBild from './NennerBild.vue'
import RaumFeld from './RaumFeld.vue'
import KuerzFeld from './KuerzFeld.vue'
import VierFeld from './VierFeld.vue'
import WinkelBild from './WinkelBild.vue'
import HoelzchenFolge from './HoelzchenFolge.vue'
import SchachtelBild from './SchachtelBild.vue'

const props = defineProps<{ bild: HeftBild; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()

const alsBild = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(dunklesBild(svg))}`
const svgBild = computed(() => (props.bild.svg ? alsBild(props.bild.svg) : ''))
const bis = (n: number) => Array.from({ length: n }, (_, i) => i)

/* ---------- Streifen und Kreise ---------- */
const B = 300, HOCH = 34
const punkt = (r: number, w: number) => `${(70 + r * Math.sin(w)).toFixed(2)} ${(70 - r * Math.cos(w)).toFixed(2)}`
function form(s: HeftStreifen, i: number, n: number) {
  if (s.form !== 'kreis') return `M${((B * i) / n).toFixed(2)} 0 h${(B / n).toFixed(2)} v${HOCH} h${(-B / n).toFixed(2)} Z`
  const a = (2 * Math.PI * i) / n, b = (2 * Math.PI * (i + 1)) / n
  return `M70 70 L${punkt(66, a)} A66 66 0 0 1 ${punkt(66, b)} Z`
}
const linie = (s: HeftStreifen, i: number, n: number) => (s.form === 'kreis' ? `M70 70 L${punkt(66, (2 * Math.PI * i) / n)}` : `M${((B * i) / n).toFixed(2)} 0 V${HOCH}`)
const farbe = (s: HeftStreifen, i: number) => (i >= s.k || (s.offen && !props.fertig) ? '' : i >= s.k - (s.k2 ?? 0) ? 'hb-rosa' : 'hb-orange')
const box = (s: HeftStreifen) => (s.form === 'kreis' ? '0 0 140 140' : `-3 -5 ${B + 6} ${HOCH + 10}`)
/* Linien, die beim Verfeinern dazukommen oder beim Zusammenfassen verschwinden */
const neueLinien = (s: HeftStreifen) => (s.fein ? bis(s.n * s.fein).filter((i) => i % s.fein!) : [])
const alteLinien = (s: HeftStreifen) => bis(s.n).filter((i) => i > 0 || s.form === 'kreis')
const verschwindet = (s: HeftStreifen, i: number) => !!s.grob && props.fertig && i % s.grob !== 0
const rahmen = (s: HeftStreifen) => (s.gruppe && props.fertig ? bis(Math.floor(s.k / s.gruppe)) : [])

/* ---------- Zahlenstrahl ---------- */
const X = (i: number, n: number) => 14 + (292 * i) / n
const boegen = computed(() => { const b = props.bild.strahl?.bogen; return b && props.fertig ? bis(b[1] - b[0]).map((i) => i + b[0]) : [] })
function strichBei(e: MouseEvent) {
  const s = props.bild.strahl
  if (!s?.tippen || props.fertig) return
  const r = (e.currentTarget as SVGElement).getBoundingClientRect()
  const x = ((e.clientX - r.left) / r.width) * 320
  emit('tippen', Math.max(0, Math.min(s.n, Math.round(((x - 14) / 292) * s.n))))
}
function pfeil(d: number) { const s = props.bild.strahl; if (s?.tippen && !props.fertig) emit('tippen', Math.max(0, Math.min(s.n, (props.getippt[0] ?? 0) + d))) }

/* ---------- Gruppen ---------- */
const menge = computed(() => {
  const m = props.bild.menge
  if (!m) return null
  const pro = m.n / m.gruppen
  /* Eine Gruppe: höchstens 3 nebeneinander */
  const breit = Math.min(3, pro), hoch = Math.ceil(pro / 3)
  const spalten = Math.min(m.gruppen, Math.floor(330 / (breit * 26 + 22)))
  const zeilen = Math.ceil(m.gruppen / spalten)
  const gb = breit * 26 + 12, gh = hoch * 26 + 12
  const w = Math.max(spalten * (gb + 10), 10 * 26 + 20)
  const h = Math.max(zeilen * (gh + 10), Math.ceil(m.n / 10) * 28 + 10)
  const kaesten = bis(m.gruppen).map((g) => ({ x: (w - spalten * (gb + 10)) / 2 + (g % spalten) * (gb + 10) + 5, y: Math.floor(g / spalten) * (gh + 10) + 5 }))
  const da = m.schon || props.fertig
  const dinge = bis(m.n).map((i) => {
    if (!da) { const reihe = Math.min(m.n, 10); return { x: (w - reihe * 26) / 2 + (i % 10) * 26 + 13, y: h / 2 - (Math.ceil(m.n / 10) - 1) * 14 + Math.floor(i / 10) * 28 } }
    /* Reihum verteilt: eins hierhin, eins dorthin */
    const g = i % m.gruppen, p = Math.floor(i / m.gruppen)
    return { x: kaesten[g].x + 6 + (p % breit) * 26 + 13, y: kaesten[g].y + 6 + Math.floor(p / breit) * 26 + 13 }
  })
  return { w, h, gb, gh, kaesten, dinge, da }
})
const STERN = 'M0 -11 L3.2 -3.8 L11 -3.2 L5 2 L6.8 9.6 L0 5.4 L-6.8 9.6 L-5 2 L-11 -3.2 L-3.2 -3.8 Z'

/* ---------- Kästchenfeld ---------- */
const K = computed(() => { const g = props.bild.gitter; return g ? Math.min(34, 270 / g.n1, 190 / g.n2) : 0 })
const letzte = computed(() => (props.bild.zeilen ?? []).length - 1)
</script>

<template>
  <div class="hb">
    <WinkelBild v-if="bild.winkel" :figur="bild.winkel" :fertig="fertig" class="hb-winkel" />
    <KuerzFeld v-if="bild.bruch" :bild="fertig ? { ...bild.bruch, ...bild.bruch.dann } : bild.bruch" />
    <NennerBild v-if="bild.nenner" class="hb-nenner" :bild="fertig ? bild.nennerDann ?? bild.nenner : bild.nenner" />
    <RaumFeld v-if="bild.plan" class="hb-plan" :bild="fertig ? bild.planDann ?? bild.plan : bild.plan" still />
    <VierFeld v-if="bild.felder" class="hb-felder" :bild="bild.felder" :dann="bild.felder.dann" :fertig="fertig" />
    <img v-if="svgBild" class="hb-svg" :src="svgBild" :alt="bild.alt ?? ''" />

    <ul v-if="bild.streifen" class="hb-streifen" :class="{ 'hb-streifen--kreis': bild.streifen[0].form === 'kreis' }">
      <li v-for="(s, j) in bild.streifen" :key="j" class="hb-reihe">
        <span v-if="s.name" class="hb-name"><BruchText :text="s.name" /></span>
        <svg :viewBox="box(s)" class="hb-figur" :class="{ 'hb-figur--kreis': s.form === 'kreis' }" role="img" :aria-label="s.form === 'kreis' ? 'Kreis aus gleich grossen Teilen' : 'Streifen aus gleich grossen Teilen'">
          <path v-for="i in bis(s.n)" :key="i" :d="form(s, i, s.n)" class="hb-teil" :class="[farbe(s, i), { 'hb-weg': fertig && !!s.weg && i < s.k && i >= s.k - s.weg }]" :style="{ transitionDelay: s.offen ? `${i * 0.07}s` : undefined }" />
          <path v-for="i in alteLinien(s)" :key="`l${i}`" :d="linie(s, i, s.n)" class="hb-linie" :class="{ 'hb-linie--aus': verschwindet(s, i) }" />
          <path v-for="i in neueLinien(s)" :key="`f${i}`" :d="linie(s, i, s.n * s.fein!)" class="hb-linie hb-linie--neu" :class="{ 'hb-linie--aus': !fertig }" />
          <rect v-for="i in rahmen(s)" :key="`r${i}`" :x="(B * i * s.gruppe!) / s.n + 1.5" y="-3" :width="(B * s.gruppe!) / s.n - 3" :height="HOCH + 6" rx="5" class="hb-rahmen" :style="{ animationDelay: `${i * 0.25}s` }" />
          <path v-if="bild.haelfte && s.form !== 'kreis'" :d="`M${B / 2} -5 V${HOCH + 5}`" class="hb-mitte" />
        </svg>
      </li>
    </ul>

    <svg v-if="bild.strahl" viewBox="0 0 320 92" class="hb-strahl" :class="{ 'hb-strahl--aktiv': bild.strahl.tippen && !fertig }" :role="bild.strahl.tippen ? 'slider' : 'img'" :aria-label="`Zahlenstrahl von 0 bis 1`" :aria-valuenow="bild.strahl.tippen ? (getippt[0] ?? 0) : undefined" :aria-valuemin="bild.strahl.tippen ? 0 : undefined" :aria-valuemax="bild.strahl.tippen ? bild.strahl.n : undefined" :tabindex="bild.strahl.tippen && !fertig ? 0 : undefined" @click="strichBei" @keydown.right.prevent="pfeil(1)" @keydown.left.prevent="pfeil(-1)">
      <rect width="320" height="92" class="hb-luft" />
      <path d="M14 54 H306" class="hb-achse" />
      <path v-for="i in bis(bild.strahl.n + 1)" :key="i" :d="`M${X(i, bild.strahl.n)} ${i % bild.strahl.n ? 46 : 42} V${i % bild.strahl.n ? 62 : 66}`" class="hb-achse" />
      <text x="14" y="86" class="hb-schrift">0</text><text x="306" y="86" class="hb-schrift">1</text>
      <path v-for="(i, nr) in boegen" :key="`b${i}`" pathLength="1" :d="`M${X(i, bild.strahl.n)} 44 Q${(X(i, bild.strahl.n) + X(i + 1, bild.strahl.n)) / 2} 14 ${X(i + 1, bild.strahl.n)} 44`" class="hb-bogen" :style="{ animationDelay: `${(nr * 1.6) / boegen.length}s` }" />
      <circle v-if="bild.strahl.punkt !== undefined" :cx="X(bild.strahl.punkt, bild.strahl.n)" cy="54" r="8" class="hb-punkt" />
      <circle v-else-if="bild.strahl.tippen && !fertig && getippt.length" :cx="X(getippt[0], bild.strahl.n)" cy="54" r="8" class="hb-punkt hb-punkt--wahl" />
      <circle v-else-if="fertig && bild.strahl.bogen && bild.strahl.tippen" :cx="X(bild.strahl.bogen[1], bild.strahl.n)" cy="54" r="8" class="hb-punkt hb-punkt--gut" />
    </svg>

    <svg v-if="bild.menge && menge" :viewBox="`0 0 ${menge.w} ${menge.h}`" class="hb-menge" :style="{ maxWidth: `${menge.w * 1.25}px` }" role="img" :aria-label="menge.da ? 'In Gruppen verteilt' : 'Noch nicht verteilt'">
      <rect v-for="(k, i) in menge.kaesten" :key="i" :x="k.x" :y="k.y" :width="menge.gb" :height="menge.gh" rx="9" class="hb-kasten" :class="{ 'hb-kasten--da': menge.da }" />
      <g v-for="(d, i) in menge.dinge" :key="`d${i}`" class="hb-ding" :style="{ transform: `translate(${d.x}px, ${d.y}px)`, transitionDelay: `${i * 0.06}s` }">
        <path v-if="bild.menge.art === 'stern'" :d="STERN" class="hb-stern" />
        <template v-else><circle r="9.5" :class="bild.menge.art === 'apfel' ? 'hb-apfel' : 'hb-kugel'" /><path v-if="bild.menge.art === 'apfel'" d="M0 -8 q1 -5 5 -5" class="hb-stiel" /></template>
      </g>
    </svg>

    <svg v-if="bild.gitter" :viewBox="`-3 -3 ${K * bild.gitter.n1 + 6} ${K * bild.gitter.n2 + 6}`" class="hb-gitter" :style="{ maxWidth: `${K * bild.gitter.n1 + 6}px` }" role="img" aria-label="Rechteck aus Kästchen">
      <template v-for="y in bis(bild.gitter.n2)" :key="y">
        <rect v-for="x in bis(bild.gitter.n1)" :key="x" :x="x * K" :y="y * K" :width="K" :height="K" class="hb-feld" :class="{ 'hb-blau': x < bild.gitter.z1 && y >= bild.gitter.z2, 'hb-rosa': y < bild.gitter.z2 && x >= bild.gitter.z1, 'hb-beide': x < bild.gitter.z1 && y < bild.gitter.z2, 'hb-blass': fertig && bild.gitter.doppelt && !(x < bild.gitter.z1 && y < bild.gitter.z2) }" />
      </template>
    </svg>

    <HoelzchenFolge v-if="bild.folge" :folge="bild.folge.folge" :ohne-gesucht="bild.folge.ohneGesucht" class="hb-folge" />
    <SchachtelBild v-if="bild.schachtel" :anzahl="bild.schachtel.anzahl" :stifte="bild.schachtel.stifte" :lose="bild.schachtel.lose" :schild="bild.schachtel.schild" :offen="bild.schachtel.stifte > 0" :reserviere="bild.schachtel.lose ?? 0" :weg="fertig ? (bild.schachtel.weg ?? 0) : 0" flug />

    <ul v-if="bild.bilder" class="hb-bilder">
      <li v-for="(b, i) in bild.bilder" :key="i" class="hb-bildkarte"><span class="hb-buchstabe">{{ 'ABCDEF'[i] }}</span><img :src="alsBild(b.svg)" :alt="b.alt" /></li>
    </ul>

    <div v-if="bild.tabelle" class="hb-tabelle" role="img" :aria-label="bild.tabelle.namen.map((x, i) => `${x}: ${bild.tabelle!.werte[i] || 'leer'}`).join(', ')">
      <div v-for="(x, i) in bild.tabelle.namen" :key="i" class="hb-spalte" :class="{ 'hb-spalte--jetzt': bild.tabelle.werte[i] === '?', 'hb-spalte--gut': fertig && bild.tabelle.werte[i] === '?' }">
        <span class="hb-oben">{{ x }}</span><span :key="fertig ? 'd' : 't'" class="hb-unten" :class="{ 'hb-auf': fertig && bild.tabelle.werte[i] === '?' }">{{ fertig && bild.tabelle.werte[i] === '?' ? bild.tabelle.dann : bild.tabelle.werte[i] }}</span>
      </div>
    </div>

    <ol v-if="bild.zeilen?.length" class="hb-zeilen">
      <li v-for="(z, i) in bild.zeilen" :key="i" class="hb-zeile" :class="{ 'hb-zeile--jetzt': i === letzte || !!z.d, 'hb-zeile--gut': fertig && !!z.d }">
        <span :key="fertig && z.d ? 'd' : 't'" class="hb-text" :class="{ 'hb-auf': fertig && z.d }"><BruchText :text="fertig && z.d ? z.d : z.t" /></span>
        <!-- Unsichtbar: hält den Platz für beide Texte frei, damit nichts springt -->
        <span v-if="z.d" class="hb-text hb-platz" aria-hidden="true"><BruchText :text="fertig ? z.t : z.d" /></span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.hb-winkel { max-width: 400px; }
.hb-felder { --ff-hoch: 200px; }
.hb { align-self: center; display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.hb-svg { display: block; width: 100%; max-width: 440px; max-height: 210px; object-fit: contain; }
.hb-streifen { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 460px; margin: 0; padding: 0; list-style: none; }
.hb-streifen--kreis { flex-direction: row; justify-content: center; }
.hb-reihe { display: flex; align-items: center; gap: 12px; }
.hb-name { flex: none; min-width: 46px; text-align: center; font-size: 20px; font-weight: 700; color: var(--aufg-frage-text); }
.hb-figur { flex: 1 1 0; min-width: 0; overflow: visible; }
.hb-figur--kreis { flex: none; width: 160px; }
.hb-teil { fill: var(--aufg-teil-leer); stroke: none; transition: fill 0.35s ease, opacity 0.7s ease, transform 0.7s ease; }
.hb-orange { fill: var(--aufg-bild-orange); }
.hb-rosa { fill: var(--aufg-teil-b); }
.hb-weg { opacity: 0.18; transform: translateY(-9px); }
.hb-linie { fill: none; stroke: var(--aufg-teil-rand); stroke-width: 2.5; transition: opacity 0.8s ease 0.1s; }
.hb-linie--neu { stroke-dasharray: 5 3; }
.hb-linie--aus { opacity: 0; }
.hb-rahmen { fill: none; stroke: var(--aufg-richtig); stroke-width: 3.5; animation: hb-auf 0.4s ease-out both; }
.hb-mitte { fill: none; stroke: var(--aufg-richtig-2); stroke-width: 4; }
.hb-strahl { display: block; width: 100%; max-width: 480px; }
.hb-strahl:focus { outline: none; }
.hb-strahl:focus-visible { outline: 3px solid var(--aufg-gold-1); border-radius: 12px; }
.hb-strahl--aktiv { cursor: pointer; }
.hb-luft { fill: transparent; }
.hb-achse { fill: none; stroke: var(--aufg-frage-text); stroke-width: 2.5; stroke-linecap: round; }
.hb-schrift { fill: var(--aufg-frage-text); font-size: 17px; font-weight: 700; text-anchor: middle; }
.hb-bogen { fill: none; stroke: var(--aufg-gold-1); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 0; animation: hb-zeichnen 0.35s ease-out both; }
.hb-punkt { fill: var(--aufg-bild-orange); stroke: var(--aufg-teil-rand); stroke-width: 2; }
.hb-punkt--gut { fill: var(--aufg-richtig); animation: hb-auf 0.4s ease-out 1.6s both; transform-box: fill-box; transform-origin: center; }
.hb-menge { display: block; width: 100%; max-height: 200px; }
.hb-kasten { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-gold-rand); stroke-width: 2; opacity: 0; transition: opacity 0.5s; }
.hb-kasten--da { opacity: 1; }
.hb-ding { transition: transform 0.7s ease-in-out; }
.hb-stern { fill: var(--aufg-gold-1); }
.hb-apfel { fill: var(--aufg-teil-b); }
.hb-kugel { fill: var(--aufg-teil-a); }
.hb-stiel { fill: none; stroke: var(--aufg-richtig); stroke-width: 2.5; stroke-linecap: round; }
.hb-gitter { display: block; width: 100%; }
.hb-feld { fill: var(--aufg-teil-leer); stroke: var(--aufg-teil-rand); stroke-width: 2; transition: opacity 0.6s; }
.hb-blau { fill: var(--aufg-teil-a); }
.hb-gitter .hb-rosa { fill: var(--aufg-teil-b); }
.hb-beide { fill: var(--aufg-bild-violett); }
.hb-blass { opacity: 0.3; }
.hb-folge { width: 100%; }
.hb-bilder { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; max-width: 480px; margin: 0; padding: 0; list-style: none; }
.hb-bildkarte { position: relative; display: flex; align-items: center; justify-content: center; box-sizing: border-box; min-width: 0; padding: 6px 6px 6px 26px; background: var(--aufg-zweit-flaeche); border: 2px solid var(--aufg-chip-rand); border-radius: 10px; }
.hb-bildkarte img { display: block; width: 100%; max-height: 120px; object-fit: contain; }
.hb-buchstabe { position: absolute; top: 4px; left: 8px; font-size: 16px; font-weight: 800; color: var(--aufg-gold-1); }
.hb-tabelle { display: flex; justify-content: center; width: 100%; max-width: 520px; }
.hb-spalte { display: flex; flex: 1 1 0; flex-direction: column; min-width: 0; max-width: 76px; text-align: center; border: 2px solid var(--aufg-chip-rand); border-left-width: 0; }
.hb-spalte:first-child { border-left-width: 2px; border-radius: 10px 0 0 10px; }
.hb-spalte:last-child { border-radius: 0 10px 10px 0; }
.hb-oben { padding: 4px 0; font-size: 15px; color: var(--aufg-text-klein); border-bottom: 2px solid var(--aufg-chip-rand); }
/* Etwas kleiner als in der Lektion, damit «Weiter» ohne Schieben sichtbar bleibt */
.hb-nenner { --kr-mass: 0.75; }
.hb-unten { min-height: 1.5em; padding: 6px 0; font-size: 18px; font-weight: 700; color: var(--aufg-frage-text); }
.hb-spalte--jetzt { background: var(--aufg-zweit-flaeche); box-shadow: inset 0 0 0 2px var(--aufg-gold-1); }
.hb-spalte--gut { box-shadow: inset 0 0 0 2px var(--aufg-richtig); }
.hb-zeilen { display: flex; flex-direction: column; align-items: center; gap: 6px; max-width: 100%; margin: 0; padding: 0; list-style: none; }
.hb-zeile { display: grid; place-items: center; box-sizing: border-box; min-height: 58px; max-width: 100%; padding: 4px 16px; font-size: 21px; font-weight: 700; line-height: 1.5; text-align: center; color: var(--aufg-text-klein); border: 2px solid transparent; border-radius: 12px; }
.hb-text { grid-area: 1 / 1; }
.hb-platz { visibility: hidden; }
.hb-zeile--jetzt { color: var(--aufg-frage-text); background: var(--aufg-zweit-flaeche); border-color: var(--aufg-chip-rand); }
.hb-zeile--gut { border-color: var(--aufg-richtig); }
.hb-auf { display: inline-block; animation: hb-steigt 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
@keyframes hb-auf { from { opacity: 0; transform: scale(0.8); } }
@keyframes hb-steigt { from { opacity: 0; transform: translateY(14px); } }
@keyframes hb-zeichnen { from { stroke-dashoffset: 1; opacity: 0; } }
@media (max-width: 600px) { .hb-zeile { padding: 4px 10px; font-size: 19px; } .hb-name { min-width: 38px; font-size: 18px; } .hb-reihe { gap: 8px; } }
@media (prefers-reduced-motion: reduce) { .hb * { animation: none !important; transition: none !important; } }
.hb-plan { --rf-hoch: 190px; --rf-mass: 1.2px; --rf-titel: 21px; }
</style>
