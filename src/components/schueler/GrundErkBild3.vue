<script setup lang="ts">
/* Die Bilder der Erklärungen zu Grundoperationen, Level 3: Feld, Ziffernkarten, Schachteln, Busse, Zahlentafel, Gruppen, Etappen.
   «fertig»: Die Karte ist gelöst, jetzt bewegt sich das Bild zur Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { GrundBild3, Wechsel } from '../../api/erklaerungGrund3'

const props = defineProps<{ bild: GrundBild3; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()
const txt = (w: Wechsel | undefined) => (w ? (props.fertig ? w.d ?? w.t : w.t) : '')
const neu = (w: Wechsel) => props.fertig && w.d !== undefined && w.d !== ''
/* Kurz nach dem Erscheinen bewegt sich, was schon klar ist */
const da = ref(false)
let uhr = 0
onMounted(() => { uhr = window.setTimeout(() => { da.value = true }, 450) })
onBeforeUnmount(() => { clearTimeout(uhr); clearInterval(takt) })

/* ---------- Feld ---------- */
const FARBEN = ['a', 'b', 'c', 'gold']
const feld = computed(() => {
  const b = props.bild
  if (b.art !== 'feld') return null
  const zwei = b.links.length === 2
  const [W, H, X, Y] = [286, zwei ? 160 : 112, 62, zwei ? 34 : 50]
  const auf = b.spalt[props.fertig ? 1 : 0]
  const sp = [0, W * b.anteil[0], W]
  const ze = zwei ? [0, H * b.anteil[1], H] : [0, H]
  const weg = auf ? 5 : 0
  return {
    auf,
    stuecke: b.stuecke.map((w, i) => {
      const [s, z] = [i % 2, Math.floor(i / 2)]
      return { w, i, x: X + sp[s], y: Y + ze[z], b: sp[s + 1] - sp[s], h: ze[z + 1] - ze[z], dx: s ? weg : -weg, dy: zwei ? (z ? weg : -weg) : 0, voll: txt(w) !== '' && txt(w) !== '?' }
    }),
    oben: b.oben.map((w, i) => ({ w, x: X + (sp[i] + sp[i + 1]) / 2 + (i ? weg : -weg), y: Y - 19 })),
    links: b.links.map((w, i) => ({ w, x: X - 30, y: Y + (ze[i] + ze[i + 1]) / 2 })),
    /* Noch nicht geschnitten: ein einziges Feld, damit das Bild die Antwort nicht zeigt */
    ganz: !props.fertig && !b.spalt[0] ? { x: X, y: Y, b: W, h: H } : null,
    schnitt: props.fertig && !b.spalt[0] ? { x: X + sp[1], y: Y - 8, h: H + 16 } : null, zeile: b.zeile,
  }
})

/* ---------- Schachteln: Die losen Dinge rutschen in die vollen Schachteln ---------- */
const packen = computed(() => {
  const b = props.bild
  if (b.art !== 'packen') return null
  const drin = b.stand === 'da' || (b.stand === 'jetzt' && props.fertig)
  const proReihe = 18
  const punkte = Array.from({ length: b.lose }, (_, i) => {
    const k = Math.floor(i / b.pro)
    const r = i % b.pro
    return drin && k < b.dazu ? { x: 22 + k * 71 + (r % 3) * 17, y: 72 + Math.floor(r / 3) * 17, rest: false, z: i } : { x: 18 + (i % proReihe) * 19, y: 146 + Math.floor(i / proReihe) * 20, rest: drin, z: i }
  })
  /* Der Rest liegt am Schluss schön in der Mitte */
  const rest = punkte.filter((p) => p.rest)
  rest.forEach((p, i) => { p.x = 180 + (i - (rest.length - 1) / 2) * 22; p.y = 160 })
  return { punkte, plaetze: [0, 1, 2, 3, 4].map((i) => ({ x: 6 + i * 71, voll: drin && i < b.dazu })), block: b.block, schild: b.schild && !(props.fertig && b.stand === 'jetzt') ? b.schild : '', offen: b.stand === 'zu' }
})

/* ---------- Busse ---------- */
const busse = computed(() => {
  const b = props.bild
  if (b.art !== 'busse') return null
  const voll = b.voll[props.fertig ? 1 : 0]
  const platz = (i: number) => ({ x: 4 + (i % 5) * 71, y: 10 + Math.floor(i / 5) * 56 })
  const ein = b.einsteigen && props.fertig
  return { plaetze: Array.from({ length: 10 }, (_, i) => ({ ...platz(i), voll: i < voll, neu: i >= b.voll[0] && i < voll, t: i < voll ? b.pro : '', verzug: `${(i - b.voll[0]) * 0.18}s` })), rest: { w: b.rest, ...(ein ? platz(voll) : { x: 90, y: 140 }) }, ein, schild: ein || (props.fertig && b.voll[0] !== b.voll[1]) ? '' : b.schild, nurText: b.rest.t === '' }
})

/* ---------- Zahlentafel ---------- */
const tafel = computed(() => (props.bild.art === 'tafel' ? props.bild : null))
/* Nach der Antwort hüpft der Punkt über die passenden Zahlen */
const schritt = ref(0)
let takt = 0
watch(() => props.fertig, (f) => {
  const b = tafel.value
  if (!f || !b || b.sprung.length < 2) return
  schritt.value = 0
  takt = window.setInterval(() => { if (schritt.value >= b.sprung.length - 1) clearInterval(takt); else schritt.value += 1 }, 420)
})
const punkt = computed(() => {
  const b = tafel.value
  if (!b || !b.sprung.length || !props.fertig) return null
  const i = b.zahlen.indexOf(b.sprung[schritt.value])
  const mitte = (n: number, von: number) => `calc((100% + var(--abstand-1)) * ${(n + 0.5) / von} - var(--abstand-1) / 2)`
  return { left: mitte(i % 5, 5), top: mitte(Math.floor(i / 5), 4) }
})
function tafelArt(n: number, i: number): string {
  const b = tafel.value!
  if (props.fertig && b.ziel.includes(n)) return 'gut'
  if (b.nurBlau && (!b.blau.includes(n) || props.fertig)) return 'aus'
  if (b.blau.includes(n)) return 'blau'
  if (n === b.basis) return 'gold'
  if (props.getippt.includes(i) && !props.fertig) return 'gold'
  return ''
}

/* ---------- Gruppen aus Stickern und Kindern ---------- */
const gruppen = computed(() => {
  const b = props.bild
  if (b.art !== 'gruppen') return null
  const { n, je, ganz } = b
  const [sTeil, kTeil] = props.fertig ? b.nachher : b.vorher
  const w = (352 - (n - 1) * 10) / n
  const x = (i: number) => 4 + i * (w + 10)
  /* Werden es mehr, steht die erste Gruppe schon da, und die anderen kommen dazu */
  const zeigt = (i: number, geteilt: boolean) => !b.waechst || i === 0 || geteilt
  const eng = (i: number) => 4 + (i * 352) / n
  const kennt = !b.waechst && !sTeil && b.kennt === 0
  const balken = Array.from({ length: n }, (_, i) => ({ i, x: sTeil || b.waechst ? x(i) : eng(i), b: sTeil || b.waechst ? w : 352 / n, rund: sTeil || b.waechst ? 6 : 0, t: sTeil || b.waechst || (kennt && i === 0) ? je[0] : '', f: sTeil || b.waechst || (kennt && i === 0) ? FARBEN[i] : 'matt', da: zeigt(i, sTeil), matt: b.eine && !b.waechst && i > 0 }))
  const zahl = n * je[1]
  const kinder = Array.from({ length: zahl }, (_, i) => {
    const gr = Math.floor(i / je[1])
    const r = i % je[1]
    const dicht = Math.min(34, w / je[1])
    const geteilt = kTeil || b.waechst
    const bekannt = !b.waechst && !kTeil && b.kennt === 1 && gr === 0
    return { i, x: geteilt ? x(gr) + w / 2 + (r - (je[1] - 1) / 2) * dicht : 180 + (i - (zahl - 1) / 2) * Math.min(34, 352 / zahl), f: geteilt || bekannt ? FARBEN[gr] : 'matt', da: zeigt(gr, kTeil), matt: b.eine && !b.waechst && gr > 0 }
  })
  const gross = Math.min(1, Math.min(w / je[1], 352 / zahl) / 28)
  return { balken, kinder, gross, ganz: !sTeil && !b.waechst && !kennt ? ganz[0] : '', kind: b.kind ? (props.fertig ? `je ${b.kind} Sticker` : 'je ? Sticker') : '', kindX: b.waechst ? 180 : x(0) + w / 2, zeile: b.zeile }
})
const legen = computed(() => (props.bild.art === 'legen' ? props.bild : null))
const beide = computed(() => (props.bild.art === 'beide' ? props.bild : null))
</script>

<template>
  <div class="g3" :class="{ 'g3--da': da }">
    <svg v-if="feld" class="g3-svg" viewBox="0 0 360 210" role="img" aria-label="Ein Feld, in Stücke geschnitten">
      <rect v-if="feld.ganz" class="g3-f-still" :x="feld.ganz.x" :y="feld.ganz.y" :width="feld.ganz.b" :height="feld.ganz.h" />
      <g v-for="s in feld.ganz ? [] : feld.stuecke" :key="s.i" class="g3-weg" :class="{ 'g3-weg--raus': fertig && s.w.weg }" :style="{ transform: `translate(${s.dx}px, ${s.dy}px)` }">
        <rect class="g3-stueck" :class="[s.w.an ? `g3-f-${FARBEN[s.i]}` : s.voll ? 'g3-f-still' : 'g3-f-leer']" :x="s.x" :y="s.y" :width="s.b" :height="s.h" :rx="feld.auf ? 8 : 0" />
        <text :key="txt(s.w)" class="g3-auf" :class="{ 'g3-dunkel': s.w.an }" :x="s.x + s.b / 2" :y="s.y + s.h / 2">{{ txt(s.w) }}</text>
      </g>
      <text v-for="(o, i) in [...feld.oben, ...feld.links]" :key="`${i}${txt(o.w)}`" class="g3-auf" :class="{ 'g3-gold': o.w.an }" :x="o.x" :y="o.y">{{ txt(o.w) }}</text>
      <path v-if="feld.schnitt" class="g3-schnitt" :d="`M${feld.schnitt.x} ${feld.schnitt.y}v${feld.schnitt.h}`" pathLength="1" />
    </svg>
    <p v-if="feld?.zeile" class="g3-zeile">{{ txt(feld.zeile) }}</p>

    <template v-else-if="legen">
      <div v-if="legen.karten.length" class="g3-reihe">
        <component :is="legen.tippbar ? 'button' : 'span'" v-for="(k, i) in legen.karten" :key="i" :type="legen.tippbar ? 'button' : undefined" class="g3-karte" :disabled="legen.tippbar ? fertig : undefined" :aria-pressed="legen.tippbar ? getippt.includes(i) : undefined"
          :class="{ 'g3-karte--weg': txt(k) === '', 'g3-karte--an': legen.tippbar && !fertig && getippt.includes(i) }" @click="legen.tippbar && emit('tippen', i)">{{ k.t }}</component>
      </div>
      <p v-for="z in legen.zeilen" :key="z" class="g3-zeile g3-zeile--still">{{ z }}</p>
      <div class="g3-reihe" :class="{ 'g3-reihe--lang': legen.plaetze.length > 4 }">
        <template v-for="(p, i) in legen.plaetze" :key="i"><span v-if="p.t === '·'">·</span><b v-else class="g3-platz" :class="{ 'g3-platz--ziel': p.an && !neu(p), 'g3-platz--neu': neu(p), 'g3-platz--leer': !txt(p) }"><span :key="txt(p)" :class="{ 'g3-fall': neu(p), 'g3-tausch': p.an && p.d === undefined }" :style="{ '--weg': i ? '-1' : '1' }">{{ txt(p) }}</span></b></template>
      </div>
      <p v-if="legen.zeile" class="g3-zeile">{{ txt(legen.zeile) }}</p>
    </template>

    <svg v-else-if="packen" class="g3-svg" viewBox="0 0 360 210" role="img" aria-label="Schachteln und was noch übrig ist">
      <rect class="g3-stueck" :class="packen.offen && !fertig ? 'g3-f-leer' : 'g3-f-a'" x="6" y="4" width="348" height="42" rx="8" /><text :key="txt(packen.block)" class="g3-auf" :class="{ 'g3-dunkel': !packen.offen || fertig }" x="180" y="26">{{ txt(packen.block) }}</text>
      <template v-if="!packen.offen"><rect v-for="p in packen.plaetze" :key="p.x" class="g3-schachtel" :class="{ 'g3-schachtel--voll': p.voll }" :x="p.x" y="56" width="64" height="66" rx="8" /></template>
      <circle v-for="p in packen.punkte" :key="p.z" class="g3-punkt" :class="{ 'g3-punkt--rest': p.rest }" r="7" :style="{ transform: `translate(${p.x}px, ${p.y}px)`, transitionDelay: `${p.z * 0.02}s` }" />
      <text v-if="packen.schild" x="180" :y="packen.offen ? 120 : 136 - 4 + 74">{{ packen.schild }}</text>
    </svg>

    <svg v-else-if="busse" class="g3-svg" viewBox="0 0 360 196" role="img" aria-label="Volle Plätze und was noch keinen Platz hat">
      <template v-for="(p, i) in busse.plaetze" :key="i"><rect class="g3-schachtel" :x="p.x" :y="p.y" width="65" height="46" rx="8" />
        <g v-if="p.voll" :class="{ 'g3-reinfahrt': p.neu }" :style="{ animationDelay: p.neu ? p.verzug : undefined }"><rect class="g3-f-a" :x="p.x" :y="p.y" width="65" height="46" rx="8" /><text class="g3-dunkel" :x="p.x + 32" :y="p.y + 24">{{ p.t }}</text></g></template>
      <g v-if="!busse.nurText" class="g3-weg" :style="{ transform: `translate(${busse.rest.x}px, ${busse.rest.y}px)` }"><rect class="g3-f-b" width="65" height="46" rx="8" /><text class="g3-dunkel" x="32" y="24">{{ txt(busse.rest.w) }}</text></g>
      <text :x="busse.nurText ? 180 : 260" y="164">{{ busse.schild }}</text>
    </svg>

    <div v-else-if="tafel" class="g3-tafel" role="group" aria-label="Zahlentafel">
      <component :is="tafel.tippbar && !tafel.blau.includes(n) ? 'button' : 'span'" v-for="(n, i) in tafel.zahlen" :key="n" :type="tafel.tippbar && !tafel.blau.includes(n) ? 'button' : undefined" class="g3-feld" :class="`g3-feld--${tafelArt(n, i)}`" :disabled="tafel.tippbar ? fertig : undefined" :aria-pressed="tafel.tippbar && !tafel.blau.includes(n) ? getippt.includes(i) : undefined" @click="tafel.tippbar && !tafel.blau.includes(n) && emit('tippen', i)">{{ n }}</component>
      <i v-if="punkt" class="g3-huepf" :style="punkt" aria-hidden="true"><b :key="schritt" /></i>
    </div>

    <template v-else-if="gruppen">
      <svg class="g3-svg" viewBox="0 0 360 150" role="img" aria-label="Sticker und Kinder in gleichen Gruppen">
        <g v-for="b in gruppen.balken" :key="b.i" class="g3-weg" :class="{ 'g3-unsichtbar': !b.da, 'g3-matt': b.matt }" :style="{ transform: `translateX(${b.x}px)` }"><rect class="g3-stueck" :class="`g3-f-${b.f}`" y="8" :width="b.b" height="46" :rx="b.rund" shape-rendering="crispEdges" /><text :key="String(b.t)" class="g3-auf" :class="{ 'g3-dunkel': b.f !== 'matt' }" :x="b.b / 2" y="32">{{ b.t }}</text></g>
        <text v-if="gruppen.ganz" x="180" y="32">{{ gruppen.ganz }}</text>
        <g v-for="k in gruppen.kinder" :key="k.i" class="g3-weg g3-kind" :class="[`g3-f-${k.f}`, { 'g3-unsichtbar': !k.da, 'g3-matt': k.matt }]" :style="{ transform: `translate(${k.x}px, 92px) scale(${gruppen.gross})` }"><circle cy="-10" r="9" /><rect x="-12" y="2" width="24" height="18" rx="8" /></g>
        <text v-if="gruppen.kind" :key="gruppen.kind" class="g3-gold g3-auf" :x="Math.max(70, gruppen.kindX)" y="136">{{ gruppen.kind }}</text>
      </svg>
      <p class="g3-zeile">{{ txt(gruppen.zeile) }}</p>
    </template>

    <template v-else-if="beide">
      <div class="g3-reihe"><b class="g3-zahl">{{ beide.alt[0] }}</b><span>:</span><b class="g3-zahl">{{ beide.alt[1] }}</b><template v-if="beide.ergebnis"><span>=</span><b class="g3-zahl g3-zahl--kurz" :class="fertig ? 'g3-platz--neu' : 'g3-platz--ziel'">{{ txt(beide.ergebnis) }}</b></template></div>
      <template v-if="beide.faktor && beide.neu">
        <div class="g3-reihe g3-pfeile"><span v-for="i in 2" :key="i" class="g3-pfeil"><svg viewBox="0 0 14 30" aria-hidden="true"><path d="M7 1v26M1 20l6 7 6-7" /></svg><b :key="txt(beide.faktor)" class="g3-auf">{{ txt(beide.faktor) }}</b></span></div>
        <div class="g3-reihe"><template v-for="(w, i) in beide.neu" :key="i"><span v-if="i">:</span><b class="g3-zahl" :class="{ 'g3-platz--ziel': w.an && !neu(w), 'g3-platz--neu': neu(w), 'g3-platz--leer': !txt(w) }"><span :key="txt(w)" :class="{ 'g3-fall': neu(w) }">{{ txt(w) }}</span></b></template></div>
      </template>
      <p class="g3-zeile g3-zeile--still">{{ txt(beide.zeile) }}</p>
    </template>
  </div>
</template>

<style scoped>
.g3 { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-weight: var(--gewicht-fett); }
.g3-svg { width: min(100%, 440px); overflow: visible; }
.g3 text { font-size: 20px; text-anchor: middle; dominant-baseline: central; fill: currentColor; }
.g3 .g3-dunkel { fill: var(--aufg-knopf-text); }
.g3 .g3-gold { fill: var(--aufg-gold-1); }
.g3-f-a { fill: var(--aufg-antwort-a-1); }
.g3-f-b { fill: var(--aufg-antwort-b-1); }
.g3-f-c { fill: var(--aufg-antwort-c-1); }
.g3-f-gold { fill: var(--aufg-gold-1); }
.g3-f-still { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; }
.g3-f-matt { fill: var(--aufg-knoten-leer-rand); }
.g3-f-leer { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; stroke-dasharray: 6 6; }
.g3-stueck { transition: fill 0.4s; }
.g3-weg { transition: transform 0.9s ease-in-out, opacity 0.5s; }
.g3-kind { transition: transform 0.9s ease-in-out, opacity 0.5s, fill 0.5s; }
.g3-unsichtbar { opacity: 0; }
.g3-matt { opacity: 0.3; }
.g3-schnitt { fill: none; stroke: var(--aufg-gold-1); stroke-width: 4; stroke-dasharray: 1; animation: g3-schnitt 1s ease-in-out both; }
.g3-auf { animation: g3-auf 0.45s ease-out both; }
.g3-zeile { margin: 0; min-height: 1.4em; font-size: clamp(16px, 4.6vw, 24px); text-align: center; }
.g3-zeile--still { color: var(--aufg-text-klein); }

.g3-schachtel { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; stroke-dasharray: 6 6; transition: stroke 0.5s; }
.g3-schachtel--voll { stroke: var(--aufg-richtig); stroke-width: 3; stroke-dasharray: none; }
.g3-punkt { fill: var(--aufg-antwort-b-1); transition: transform 0.7s ease-in-out, fill 0.4s; }
.g3-punkt--rest { fill: var(--aufg-gold-1); }
.g3-reinfahrt { animation: g3-reinfahrt 0.6s ease-out both; }

.g3-reihe { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); font-size: var(--spiel-schrift); }
.g3-karte, .g3-platz, .g3-zahl { box-sizing: border-box; display: grid; place-items: center; min-width: var(--spiel-ziffer); height: var(--spiel-zeile); padding: 0 var(--abstand-2); font: inherit; font-size: var(--spiel-schrift); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.g3-karte { transition: opacity 0.4s; }
.g3-karte:disabled { opacity: 1; }
.g3-karte--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.g3-karte--weg, .g3-karte--weg:disabled { opacity: 0.12; }
.g3-reihe--lang { gap: var(--abstand-1); }
.g3-zahl { min-width: clamp(96px, 28vw, 130px); }
.g3-zahl--kurz { min-width: var(--spiel-ziffer); }
.g3-platz--leer { background: none; border-style: dashed; }
.g3-platz--ziel { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.g3-platz--neu { background: var(--aufg-gold-hinter); border-color: var(--aufg-richtig); }
.g3-fall { animation: g3-fall 0.6s ease-out both; }
.g3-tausch { animation: g3-tausch 0.9s ease-in-out both; }
.g3-pfeile { gap: clamp(40px, 12vw, 64px); }
.g3-pfeil { display: flex; align-items: center; justify-content: center; gap: var(--abstand-1); width: clamp(68px, 20vw, 90px); color: var(--aufg-gold-text); font-size: var(--text-gross); }
.g3-pfeil svg { width: 14px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }

.g3-tafel { position: relative; display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--abstand-1); width: min(100%, 380px); font-size: var(--spiel-schrift); }
.g3-feld { box-sizing: border-box; display: grid; place-items: center; height: var(--spiel-zeile); padding: 0; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); transition: opacity 0.4s, background 0.4s; }
.g3-feld:disabled { opacity: 1; }
.g3-feld--gold { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.g3-feld--blau { color: var(--aufg-knopf-text); background: var(--aufg-antwort-a-1); }
.g3-feld--gut { background: var(--aufg-gold-hinter); border-color: var(--aufg-richtig); }
.g3-feld--aus, .g3-feld--aus:disabled { opacity: 0.28; }
.g3-huepf { position: absolute; width: 0; height: 0; pointer-events: none; transition: left 0.4s ease-in-out, top 0.4s ease-in-out; }
.g3-huepf b { position: absolute; left: -7px; top: 10px; width: 14px; height: 14px; background: var(--aufg-gold-1); border-radius: 50%; animation: g3-huepf 0.4s ease-in-out; }

@keyframes g3-auf { from { opacity: 0; } }
@keyframes g3-fall { from { opacity: 0; transform: translateY(-60px); } }
@keyframes g3-tausch { from { transform: translateX(calc(var(--weg) * 90px)); } }
@keyframes g3-reinfahrt { from { opacity: 0; transform: translateY(70px); } }
@keyframes g3-huepf { 50% { transform: translateY(-26px); } }
@keyframes g3-schnitt { 0% { stroke-dashoffset: 1; } 60% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .g3 * { animation: none !important; transition: none !important; } .g3-schnitt { display: none; } }
.g3-weg--raus { animation: g3-raus 0.9s ease-in both; }
@keyframes g3-raus { 60% { opacity: 1; } to { opacity: 0; transform: translateX(50px); } }
@media (prefers-reduced-motion: reduce) { .g3-weg--raus { animation-duration: 0.01s; } }
</style>
