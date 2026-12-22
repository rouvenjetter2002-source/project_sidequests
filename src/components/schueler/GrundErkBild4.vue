<script setup lang="ts">
/* Die Bilder der Erklärungen zu Grundoperationen, Level 4: Schachteln, Bus, Rechnung mit Tüten, Heft, Zahlenlinie, rückwärts denken.
   «fertig»: Die Karte ist gelöst, jetzt bewegt sich das Bild zur Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { GrundBild4, Teil } from '../../api/erklaerungGrund4'
import type { Wechsel } from '../../api/erklaerungGrund3'
import GrundTueten from './GrundTueten.vue'

const props = defineProps<{ bild: GrundBild4; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()
const txt = (w: Wechsel) => (props.fertig ? w.d ?? w.t : w.t)
const neu = (w: Wechsel) => props.fertig && w.d !== undefined
const da = ref(false)
let uhr = 0
onMounted(() => { uhr = window.setTimeout(() => { da.value = true }, 450) })
onBeforeUnmount(() => clearTimeout(uhr))

/* ---------- Schachteln: höchstens fünf pro Reihe ---------- */
const kisten = computed(() => {
  const b = props.bild
  if (b.art !== 'schachteln') return null
  const proReihe = b.dosen > 5 ? Math.ceil(b.dosen / 2) : b.dosen
  const reihen = Math.ceil(b.dosen / proReihe)
  const breite = Math.min(72, 392 / proReihe - 8)
  const striche = !b.verdeckt && b.inhalt <= 9
  return {
    striche,
    liste: Array.from({ length: b.dosen }, (_, i) => {
      const r = Math.floor(i / proReihe)
      const inReihe = r === reihen - 1 ? b.dosen - r * proReihe : proReihe
      const x = 200 + ((i % proReihe) - (inReihe - 1) / 2) * (breite + 8)
      const y = (reihen === 1 ? 65 : 34 + r * 62)
      const an = !b.nurEine || i === 0
      const los = b.bewegung === 'weg' && props.fertig && an
      return { i, x, y, los, blass: !!b.nurEine && i > 0, an: b.bewegung === 'dazu' && props.fertig && an }
    }),
    breite,
    stift: (k: number) => (k - (b.inhalt - 1) / 2) * Math.min(8, (breite - 10) / b.inhalt),
  }
})

/* ---------- Zahlenlinie ---------- */
const linie = computed(() => {
  const b = props.bild
  if (b.art !== 'linie') return null
  const [min, max] = b.skala
  const x = (n: number) => 60 + ((n - min) / (max - min || 1)) * 280
  const weiter = b.marke.sofort ? da.value : props.fertig
  const n = weiter ? b.marke.nach : b.marke.von
  return { ziel: x(b.ziel), sichtbar: n !== undefined, x: n === undefined ? x(b.marke.nach) : x(n), zahl: n ?? '', getroffen: n === b.ziel, bewegt: weiter && b.marke.von !== b.marke.nach }
})
const PLATZ = [70, 140, 210]
const lang = (t: Teil[]): number => t.reduce((n, x) => n + ('tuete' in x ? lang(x.tuete) + 2 : 1), 0)
/** Gleiche Schrift vor und nach der Antwort */
const breit = computed(() => (props.bild.art === 'zeile' ? Math.max(lang(props.bild.teile), lang(props.bild.danach)) : 0))
</script>

<template>
  <div class="g4">
    <template v-if="bild.art === 'schachteln' && kisten">
      <svg class="g4-svg" viewBox="0 0 400 130" role="img" :aria-label="`${bild.dosen} Schachteln`">
        <g v-for="k in kisten.liste" :key="k.i" :transform="`translate(${k.x} ${k.y})`">
          <g class="g4-kiste" :class="{ 'g4-kiste--weg': k.los, 'g4-kiste--an': k.an, 'g4-kiste--blass': k.blass }" :style="{ transitionDelay: k.los ? `${k.i * 90}ms` : undefined }">
            <rect class="g4-dose" :x="-kisten.breite / 2" y="-25" :width="kisten.breite" height="50" rx="7" />
            <template v-if="kisten.striche"><rect v-for="s in bild.inhalt" :key="s" class="g4-stift" :x="kisten.stift(s - 1) - 2" y="-15" width="4" height="30" rx="2" :style="{ animationDelay: `${s * 50}ms` }" /></template>
            <text v-else :key="String(fertig)" class="g4-auf">{{ bild.verdeckt && !(fertig && bild.zeigt) ? '?' : bild.inhalt }}</text>
          </g>
        </g>
      </svg>
      <p class="g4-gross"><span :key="txt(bild.rechnung)" class="g4-auf">{{ txt(bild.rechnung) }}</span></p>
    </template>

    <template v-else-if="bild.art === 'bus'">
      <svg class="g4-svg" viewBox="0 0 400 130" role="img" aria-label="Bus mit Leuten">
        <rect class="g4-bus" x="30" y="16" width="210" height="84" rx="16" />
        <rect class="g4-scheibe" x="46" y="30" width="146" height="42" rx="8" /><rect class="g4-scheibe" x="202" y="30" width="26" height="58" rx="5" />
        <circle class="g4-rad" cx="82" cy="102" r="15" /><circle class="g4-rad" cx="188" cy="102" r="15" />
        <text :key="txt(bild.leute)" class="g4-auf g4-zahl" x="119" y="52">{{ txt(bild.leute) }}</text>
        <g class="g4-gruppe" :class="{ 'g4-gruppe--drin': bild.richtung === 'aus' ? !fertig : fertig }">
          <g v-for="n in 3" :key="n" :transform="`translate(${282 + n * 24} 66)`"><circle class="g4-kopf" r="8" cy="-12" /><path class="g4-kopf" d="M-10 16 v-8 a10 10 0 0 1 20 0 v8 z" /></g>
          <text x="330" y="106">{{ bild.gruppe }}</text>
        </g>
      </svg>
      <p class="g4-gross"><span :key="txt(bild.rechnung)" class="g4-auf">{{ txt(bild.rechnung) }}</span></p>
    </template>

    <template v-else-if="bild.art === 'zeile'">
      <div v-if="bild.vorher.length" class="g4-vorher"><p v-for="z in bild.vorher" :key="z">{{ z }}</p></div>
      <div class="g4-rechnung" :class="{ 'g4-rechnung--lang': breit > 8, 'g4-rechnung--sehrlang': breit > 11 }">
        <GrundTueten :key="String(fertig)" :teile="fertig ? bild.danach : bild.teile" :tippbar="bild.tippbar && !fertig" :getippt="getippt" @tippen="(i: number) => emit('tippen', i)" />
      </div>
    </template>

    <ol v-else-if="bild.art === 'heft'" class="g4-heft">
      <li v-for="(z, i) in bild.zeilen" :key="i" class="g4-heftzeile" :class="{ 'g4-heftzeile--an': z.an, 'g4-heftzeile--gut': fertig && z.befund === 'gut', 'g4-heftzeile--falsch': fertig && z.befund === 'falsch' }">
        <small>{{ i + 1 }}</small><span>{{ z.t[0] }}<b>{{ z.t[1] }}</b>{{ z.t[2] }}</span><i aria-hidden="true">{{ fertig && z.befund ? (z.befund === 'gut' ? '✓' : '✗') : '' }}</i>
      </li>
    </ol>

    <template v-else-if="bild.art === 'weg'">
      <div class="g4-weg"><span class="g4-rechnung g4-rechnung--lang"><span>{{ bild.start }}</span><GrundTueten :teile="[{ t: bild.tuete.t, i: 0 }]" innen /></span><b class="g4-schild" :class="{ 'g4-schild--an': bild.weg[0].an }"><span :key="txt(bild.weg[0])" :class="{ 'g4-auf': neu(bild.weg[0]) }">{{ txt(bild.weg[0]) }}</span></b></div>
      <div class="g4-weg g4-weg--heft"><span class="g4-rechnung g4-rechnung--lang">{{ bild.heft }}</span><b class="g4-schild" :class="{ 'g4-schild--an': bild.weg[1].an }"><span :key="txt(bild.weg[1])" :class="{ 'g4-auf': neu(bild.weg[1]) }">{{ txt(bild.weg[1]) }}</span></b></div>
    </template>

    <template v-else-if="bild.art === 'linie' && linie">
      <div class="g4-rechnung" :class="{ 'g4-rechnung--lang': lang(bild.danach ?? bild.teile) > 8, 'g4-rechnung--sehrlang': lang(bild.danach ?? bild.teile) > 11 }"><GrundTueten :key="String(fertig && !!bild.danach)" :teile="fertig && bild.danach ? bild.danach : bild.teile" /></div>
      <svg class="g4-svg" viewBox="0 0 400 110" role="img" :aria-label="`Zahlenlinie mit dem Ziel ${bild.ziel}`">
        <path class="g4-strich" d="M20 56 H380" />
        <text class="g4-gold" :x="linie.ziel" y="26">Ziel {{ bild.ziel }}</text><circle class="g4-ziel" :cx="linie.ziel" cy="56" r="9" />
        <g class="g4-marke" :class="{ 'g4-marke--weg': !linie.sichtbar, 'g4-marke--da': linie.getroffen }" :style="{ transform: `translateX(${linie.x}px)` }"><circle cx="0" cy="56" r="7" /><text :key="linie.zahl" :class="{ 'g4-ankunft': linie.bewegt }" x="0" y="86">{{ linie.zahl }}</text></g>
      </svg>
    </template>

    <template v-else-if="bild.art === 'rueck'">
      <svg class="g4-svg" viewBox="0 0 400 130" role="img" aria-label="Vom Ziel aus rückwärts">
        <g v-for="(p, i) in bild.platz" :key="i">
          <rect v-if="i !== 1 || p.an" class="g4-platz" :class="{ 'g4-platz--an': p.an, 'g4-platz--neu': neu(p) }" :x="PLATZ[i] - (i === 1 ? 24 : 36)" y="20" :width="i === 1 ? 48 : 72" height="48" rx="8" />
          <text :key="txt(p)" :class="{ 'g4-fall': neu(p) }" :x="PLATZ[i]" y="44">{{ txt(p) }}</text>
        </g>
        <text x="266" y="44">=</text><rect class="g4-zielfeld" x="292" y="20" width="76" height="48" rx="8" /><text class="g4-dunkel" x="330" y="44">{{ bild.ziel }}</text>
        <g v-if="bild.pfeil !== undefined" class="g4-pfeil"><path pathLength="1" :d="`M330 78 Q${(330 + PLATZ[bild.pfeil]) / 2} 124 ${PLATZ[bild.pfeil]} 80`" /><path class="g4-spitze" :d="`M${PLATZ[bild.pfeil] - 1} 92 V79 H${PLATZ[bild.pfeil] + 13}`" /></g>
      </svg>
      <div v-if="bild.danach" class="g4-rechnung" :class="{ 'g4-rechnung--lang': lang(bild.danach) > 8 }"><GrundTueten v-if="fertig" :teile="bild.danach" /></div>
      <div v-else class="g4-karten"><span v-for="k in bild.karten" :key="k.t" :class="{ 'g4-karte--aus': k.aus }">{{ k.t }}</span></div>
    </template>
  </div>
</template>

<style scoped>
.g4 { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-weight: var(--gewicht-fett); }
.g4-svg { width: min(100%, 440px); overflow: visible; }
.g4 text { font-size: 21px; text-anchor: middle; dominant-baseline: central; fill: currentColor; }
.g4 p { margin: 0; }
.g4-gross { min-height: 1.4em; font-size: var(--spiel-schrift); text-align: center; }
.g4-gross span { display: inline-block; }
.g4 .g4-gold { fill: var(--aufg-gold-1); }
.g4 .g4-dunkel { fill: var(--aufg-knopf-text); }
.g4-ankunft { animation: g4-auf 0.4s 0.8s ease-out both; }
.g4-auf { animation: g4-auf 0.6s ease-out both; }

.g4-kiste { transition: transform 0.8s ease-in, opacity 0.8s ease-in; }
.g4-kiste--weg { transform: translateY(-90px); opacity: 0; }
.g4-kiste--blass { opacity: 0.3; }
.g4-kiste--an { animation: g4-huepf 0.7s ease-in-out; }
.g4-dose { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-antwort-b-1); stroke-width: 3; }
.g4-stift { fill: var(--aufg-antwort-b-1); animation: g4-stift 0.5s ease-out both; }

.g4-bus { fill: var(--aufg-antwort-a-1); }
.g4-scheibe { fill: var(--aufg-knopf-text); opacity: 0.75; }
.g4-rad { fill: var(--aufg-knopf-text); stroke: var(--aufg-knoten-leer-rand); stroke-width: 4; }
.g4 .g4-zahl { font-size: 28px; fill: var(--aufg-frage-text); }
.g4-gruppe { transition: transform 1s ease-in-out, opacity 0.9s; }
.g4-gruppe--drin { transform: translateX(-120px); opacity: 0; }
.g4-kopf { fill: var(--aufg-gold-1); }

.g4-vorher { color: var(--aufg-text-klein); font-size: var(--spiel-rechnung); text-align: center; line-height: 1.45; }
.g4-rechnung { display: flex; align-items: center; justify-content: center; gap: 0.3em; min-height: calc(var(--spiel-zeile) + 1.6em); font-size: var(--spiel-schrift); }
.g4-rechnung--lang { font-size: clamp(17px, 4.9vw, 28px); }
.g4-rechnung--sehrlang { font-size: clamp(13px, 3.9vw, 26px); }

.g4-heft { display: grid; gap: var(--abstand-1); width: min(100%, 380px); margin: 0; padding: 0; list-style: none; font-size: clamp(16px, 4.7vw, 22px); }
.g4-heftzeile { display: grid; grid-template-columns: 1.4em 1fr 1.4em; align-items: center; min-height: 1.9em; padding: 0 var(--abstand-2); text-align: center; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); opacity: 0.45; transition: border-color 0.4s; }
.g4-heftzeile small { opacity: 0.7; }
.g4-heftzeile b { color: var(--aufg-gold-1); }
.g4-heftzeile i { font-style: normal; }
.g4-heftzeile--an { border-color: var(--aufg-gold-1); opacity: 1; }
.g4-heftzeile--gut { border-color: var(--aufg-richtig); }
.g4-heftzeile--gut i { color: var(--aufg-richtig); animation: g4-auf 0.5s ease-out both; }
.g4-heftzeile--falsch { border-color: var(--aufg-antwort-b-1); }
.g4-heftzeile--falsch i { color: var(--aufg-antwort-b-1); animation: g4-auf 0.5s ease-out both; }

.g4-weg { box-sizing: border-box; display: grid; grid-template-columns: 1fr 5.4em; align-items: center; width: min(100%, 420px); min-height: 84px; padding: 0 var(--abstand-2); font-size: clamp(16px, 4.7vw, 22px); }
.g4-weg--heft { min-height: 60px; background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.g4-schild { text-align: right; white-space: nowrap; }
.g4-schild span { display: inline-block; }
.g4-schild--an { color: var(--aufg-gold-1); }

.g4-strich { fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; }
.g4-ziel { fill: none; stroke: var(--aufg-gold-1); stroke-width: 4; }
.g4-marke { transition: transform 1s ease-in-out, opacity 0.4s; }
.g4-marke circle { fill: var(--aufg-antwort-a-1); }
.g4-marke--weg { opacity: 0; }
.g4-marke--da circle { fill: var(--aufg-richtig); }

.g4-platz { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; transition: stroke 0.4s; }
.g4-platz--an { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-1); stroke-width: 3; }
.g4-platz--neu { stroke: var(--aufg-richtig); }
.g4-zielfeld { fill: var(--aufg-antwort-a-1); }
.g4-fall { animation: g4-fall 0.6s ease-out both; }
.g4-pfeil path { fill: none; stroke: var(--aufg-gold-1); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.g4-pfeil path:first-child { stroke-dasharray: 1; animation: g4-pfeil 0.9s 0.2s ease-in-out both; }
.g4-pfeil .g4-spitze { animation: g4-auf 0.3s 1s ease-out both; }
.g4-karten { display: flex; gap: var(--abstand-2); font-size: var(--spiel-schrift); }
.g4-karten span { box-sizing: border-box; display: grid; place-items: center; min-width: var(--spiel-ziffer); height: var(--spiel-zeile); padding: 0 var(--abstand-2); background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.g4-karten .g4-karte--aus { opacity: 0.25; }

@keyframes g4-auf { from { opacity: 0; } }
@keyframes g4-stift { from { opacity: 0; transform: translateY(-40px); } }
@keyframes g4-fall { from { opacity: 0; transform: translateY(-50px); } }
@keyframes g4-huepf { 40% { transform: translateY(-14px); } }
@keyframes g4-pfeil { from { stroke-dashoffset: 1; } }
@media (prefers-reduced-motion: reduce) { .g4 * { animation: none !important; transition: none !important; } }
</style>
