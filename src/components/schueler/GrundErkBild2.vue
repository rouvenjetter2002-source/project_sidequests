<script setup lang="ts">
/* Die Bilder der Erklärungen zu Grundoperationen, Level 2: Zahlenstrahl mit Sprüngen, Balken, schriftliche Rechnung, Überschlag.
   «fertig»: Die Karte ist gelöst, jetzt bewegt sich das Bild zur Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { GrundBild2, StrahlPunkt } from '../../api/erklaerungGrund2'
import { kartenText, runde } from '../../api/grundStufe2'
import { tausender } from '../../api/zahlAnzeige'

const props = defineProps<{ bild: GrundBild2; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()

/* ---------- Sprünge ---------- */
const Y = 96
const sprung = computed(() => {
  const b = props.bild
  if (b.art !== 'sprung') return null
  const boegen = b.boegen.map((s) => {
    const m = (s.von + s.bis) / 2
    const h = Math.min(76, 26 + Math.abs(s.bis - s.von) * 0.22) * (s.unten ? -0.9 : 1)
    const da = s.stand === 'da' || (props.fertig && (s.stand === 'neu' || !!s.frage))
    return { ...s, d: `M${s.von} ${Y} Q${m} ${Y - 2 * h} ${s.bis} ${Y}`, m, ty: Y - h + (s.unten ? 20 : -14), da, t: s.frage && !props.fertig ? s.frage : s.text, neu: props.fertig && (s.stand === 'neu' || !!s.frage) }
  })
  /* Neben dem kleinen Bogen nach unten rücken die Zahlen nach aussen */
  const unten = b.boegen.find((s) => s.unten)
  const punkte = b.punkte.map((p) => ({ ...p, tx: p.x + (!unten || (p.x !== unten.von && p.x !== unten.bis) ? 0 : 25 * Math.sign((unten.von === p.x ? unten.von - unten.bis : unten.bis - unten.von))) }))
  return { boegen, punkte, oben: boegen.length === 2 && !unten ? -18 : 0, huepft: props.fertig ? b.boegen.find((s) => s.stand === 'neu') : undefined }
})
/* Die Zahl zählt mit, während der Punkt hüpft */
const lauf = ref(1)
let bild = 0
function zaehle() {
  cancelAnimationFrame(bild)
  if (!sprung.value?.huepft || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { lauf.value = 1; return }
  const start = performance.now()
  lauf.value = 0
  const schritt = (jetzt: number) => { lauf.value = Math.max(0, Math.min(1, (jetzt - start) / 1000)); if (lauf.value < 1) bild = requestAnimationFrame(schritt) }
  bild = requestAnimationFrame(schritt)
}
watch(() => props.fertig, (f) => { if (f) zaehle() })
onBeforeUnmount(() => cancelAnimationFrame(bild))
function punktText(p: StrahlPunkt): string {
  if (Number.isNaN(p.wert)) return '?'
  if (!p.danach) return tausender(p.wert)
  if (!props.fertig) return '?'
  const von = sprung.value!.punkte.find((x) => x.x === sprung.value!.huepft?.von)?.wert ?? p.wert
  return tausender(Math.round(von + (p.wert - von) * lauf.value))
}

/* ---------- Balken ---------- */
/* Das Stück wandert kurz nach dem Erscheinen der Karte hinüber */
const gewandert = ref(false)
let uhr = 0
onMounted(() => { uhr = window.setTimeout(() => { gewandert.value = true }, 500) })
onBeforeUnmount(() => clearTimeout(uhr))
const STUECK = 38
const balken = computed(() => {
  const b = props.bild
  if (b.art !== 'balken') return null
  const nimmt = 1 - b.gibt
  const gross = Math.max(...b.werte)
  /* Länge ohne das Stück, das wandert */
  const ohne = b.werte.map((w, i) => 90 + 140 * (w / gross) - (i === b.gibt ? STUECK : 0))
  const drueben = b.phase === 3 || (b.phase === 2 && (gewandert.value || props.fertig))
  const text = (i: number) => {
    if (b.phase === 3) return b.neu[i]
    if (b.phase < 2) return b.werte[i]
    return i === nimmt ? (i === 0 || i === 1 ? b.werte[i] : '') : props.fertig ? Math.min(b.werte[i], b.neu[i]) : b.neu[i] < b.werte[i] ? '?' : b.neu[i]
  }
  const wo = drueben ? nimmt : b.gibt
  return {
    reihen: [0, 1].map((i) => ({ i, y: 14 + i * 66, b: b.phase === 3 && i === nimmt ? ohne[i] + STUECK : ohne[i], t: text(i), platz: i !== wo && b.phase < 3 })),
    platz: { x: 20 + ohne[drueben ? b.gibt : nimmt] + 4, y: 14 + (drueben ? b.gibt : nimmt) * 66 },
    stueck: { x: 20 + ohne[wo] + 4, y: 14 + wo * 66, t: b.phase === 0 || (b.phase === 1 && !props.fertig) ? '?' : b.stueck, da: b.phase === 2 || (b.phase === 1 && props.fertig), weg: b.phase === 3 },
    zeile: props.fertig ? b.danach : b.zeile,
  }
})

/* ---------- Abstand ---------- */
const abstand = computed(() => {
  const b = props.bild
  if (b.art !== 'abstand') return null
  const weit = b.d > 0 ? 44 : -44
  const [l, r] = [80, 280]
  const rutscht = b.phase > 2 || (b.phase === 2 && props.fertig)
  return {
    l, r, weit, rutscht,
    neuLinks: b.phase === 1 && !props.fertig && !b.gegeben ? '?' : tausender(b.b + b.d),
    neuRechts: !rutscht ? '' : b.phase === 4 || (b.phase === 3 && props.fertig) ? tausender(b.a + b.d) : '?',
    laenge: b.phase === 4 ? (props.fertig ? tausender(b.a - b.b) : '?') : '',
    alt: [tausender(b.b), tausender(b.a)],
  }
})

/* ---------- Schriftliche Rechnung (Spalten von links: 0 = Rechenzeichen) ---------- */
const spalten = computed(() => {
  const b = props.bild
  if (b.art !== 'spalten') return null
  const art = (z: number, i: number) => {
    const jetzt = 2 - i === b.spalte
    if (jetzt && z === b.ziel) return props.fertig ? 'neu' : 'ziel'
    return jetzt ? 'blau' : 'aus'
  }
  const merk = (props.fertig ? b.danach : b.merk).slice().reverse()
  return {
    op: b.op, merk,
    zeilen: b.zeilen.map((l, z) => l.map((t, i) => ({ t: z === b.ziel && 2 - i === b.spalte ? (props.fertig ? b.wert : '?') : t, art: art(z, i), weg: z === 0 && b.op === '−' && /^\d+$/.test(merk[i] ?? '') && merk[i] !== t && t !== '□' }))),
    /* Plus: Der Zehner wandert nach links. Minus: Er kommt von links */
    wandert: (props.fertig || b.sofort) && b.wandert ? { sp: 4 - b.spalte - (b.op === '−' ? 1 : 0), dx: b.op === '+' ? '-1' : '1' } : null,
  }
})

/* ---------- Runden ---------- */
const runden = computed(() => {
  const b = props.bild
  if (b.art !== 'runden') return null
  const x = b.strahl ? 40 + ((b.strahl.zahl - b.strahl.von) / (b.strahl.bis - b.strahl.von)) * 280 : 0
  const rund = b.karte.zahlen.map((n) => runde(n, b.auf))
  const summe = rund.slice(1).reduce((s, n) => (b.karte.op === '+' ? s + n : s - n), rund[0])
  return {
    text: kartenText(b.karte), op: b.karte.op,
    kacheln: rund.map((n, i) => ({ t: b.offen.includes(i) && !props.fertig ? '?' : tausender(n), offen: b.offen.includes(i) })),
    ergebnis: b.ergebnis ? (props.fertig ? tausender(summe) : '?') : '',
    strahl: b.strahl ? { ...b.strahl, x, dx: `${(b.strahl.zahl - b.strahl.von > (b.strahl.bis - b.strahl.von) / 2 ? 320 : 40) - x}px` } : null,
  }
})
const liste = computed(() => (props.bild.art === 'liste' ? props.bild : null))
</script>

<template>
  <div class="g2">
    <svg v-if="sprung" class="g2-svg" :viewBox="`0 ${sprung.oben} 360 172`" role="img" aria-label="Zahlenstrahl mit Sprüngen">
      <path class="g2-linie" :d="`M6 ${Y}H354`" />
      <template v-for="(b, i) in sprung.boegen" :key="i">
        <path v-if="!b.da" class="g2-bogen g2-bogen--offen" :d="b.d" />
        <path v-else class="g2-bogen" :class="[`g2-bogen--${b.farbe}`, { 'g2-bogen--neu': b.neu }]" :d="b.d" pathLength="1" />
        <text :class="`g2-text--${b.farbe}`" :x="Math.max(30, Math.min(330, b.m))" :y="b.ty">{{ b.t }}</text>
      </template>
      <template v-for="p in sprung.punkte" :key="p.x"><circle :cx="p.x" :cy="Y" r="6" /><text :x="p.tx" y="124">{{ punktText(p) }}</text></template>
      <circle v-if="sprung.huepft" class="g2-huepf" r="8" :style="{ offsetPath: `path('${sprung.boegen.find((b) => b.stand === 'neu')!.d}')` }" />
    </svg>

    <template v-else-if="balken">
      <svg class="g2-svg" viewBox="0 0 310 142" role="img" aria-label="Zwei Balken, ein Stück wandert vom einen zum anderen">
        <g v-for="r in balken.reihen" :key="r.i"><rect class="g2-balken" x="20" :y="r.y" :width="r.b" height="48" rx="9" /><text class="g2-dunkel" :x="20 + r.b / 2" :y="r.y + 24">{{ r.t }}</text></g>
        <rect v-if="!balken.stueck.weg" class="g2-platz" :x="balken.platz.x" :y="balken.platz.y + 1" :width="STUECK - 4" height="46" rx="8" />
        <g v-if="!balken.stueck.weg" class="g2-stueck" :class="{ 'g2-stueck--da': balken.stueck.da }" :style="{ transform: `translate(${balken.stueck.x}px, ${balken.stueck.y}px)` }"><rect :width="STUECK - 4" height="48" rx="8" /><text :class="{ 'g2-dunkel': true }" :x="(STUECK - 4) / 2" y="24">{{ balken.stueck.t }}</text></g>
      </svg>
      <p class="g2-zeile">{{ balken.zeile }}</p>
    </template>

    <svg v-else-if="abstand" class="g2-svg" viewBox="0 0 360 150" role="img" aria-label="Der Abstand auf dem Zahlenstrahl">
      <path class="g2-linie" d="M6 104H354" />
      <rect v-if="abstand.rutscht" class="g2-platz" :x="abstand.l" y="56" :width="abstand.r - abstand.l" height="34" rx="8" />
      <g class="g2-rutsch" :style="{ transform: `translateX(${abstand.rutscht ? abstand.weit : 0}px)` }">
        <rect class="g2-balken" :x="abstand.l" y="56" :width="abstand.r - abstand.l" height="34" rx="8" /><text class="g2-dunkel" :x="(abstand.l + abstand.r) / 2" y="73">{{ abstand.laenge }}</text>
      </g>
      <template v-for="(x, i) in [abstand.l, abstand.r]" :key="x">
        <circle :cx="x" cy="104" r="6" /><text :x="x" y="130">{{ abstand.alt[i] }}</text>
        <template v-if="i ? abstand.neuRechts : abstand.neuLinks"><circle class="g2-gold" :cx="x + abstand.weit" cy="104" r="6" /><text class="g2-gold" :x="x + abstand.weit" y="34">{{ i ? abstand.neuRechts : abstand.neuLinks }}</text></template>
      </template>
    </svg>

    <div v-else-if="spalten" class="g2-heft" role="img" aria-label="Schriftliche Rechnung">
      <div v-if="spalten.op === '−'" class="g2-merk"><span /><span v-for="(m, i) in spalten.merk" :key="`${i}${m}`">{{ m }}</span></div>
      <template v-for="(zeile, z) in spalten.zeilen" :key="z">
        <div v-if="z === 2 && spalten.op === '+'" class="g2-merk"><span /><span v-for="(m, i) in spalten.merk" :key="`${i}${m}`">{{ m }}</span></div>
        <i v-if="z === 2" class="g2-strich" />
        <span class="g2-op">{{ z === 1 ? spalten.op : '' }}</span>
        <span v-for="(k, i) in zeile" :key="`${z}${i}`" class="g2-ziffer" :class="[`g2-ziffer--${k.art}`, { 'g2-ziffer--weg': k.weg, 'g2-ziffer--klecks': k.t === '□' }]">{{ k.t === '□' ? '' : k.t }}</span>
      </template>
      <b v-if="spalten.wandert" class="g2-zehner" :class="{ 'g2-zehner--plus': spalten.op === '+' }" :style="{ gridColumn: `${spalten.wandert.sp} / ${spalten.wandert.sp + 1}`, '--dx': spalten.wandert.dx }">10</b>
    </div>

    <template v-else-if="runden">
      <p class="g2-zeile">{{ runden.text }}</p>
      <div class="g2-kacheln">
        <template v-for="(k, i) in runden.kacheln" :key="i"><span v-if="i">{{ runden.op }}</span><b class="g2-kachel" :class="k.offen ? (fertig ? 'g2-kachel--neu' : 'g2-kachel--ziel') : ''">{{ k.t }}</b></template>
      </div>
      <div v-if="runden.ergebnis" class="g2-kacheln"><span>=</span><b class="g2-kachel" :class="fertig ? 'g2-kachel--neu' : 'g2-kachel--ziel'">{{ runden.ergebnis }}</b></div>
      <svg v-if="runden.strahl" class="g2-svg" viewBox="0 0 360 80" role="img" :aria-label="`Zahlenstrahl von ${runden.strahl.von} bis ${runden.strahl.bis}`">
        <path class="g2-linie" d="M6 40H354" /><circle cx="40" cy="40" r="6" /><text x="40" y="66">{{ tausender(runden.strahl.von) }}</text><circle cx="320" cy="40" r="6" /><text x="320" y="66">{{ tausender(runden.strahl.bis) }}</text>
        <g class="g2-rutsch" :style="{ transform: `translateX(${fertig ? runden.strahl.dx : '0px'})` }"><circle class="g2-gold" :cx="runden.strahl.x" cy="40" r="8" /><text class="g2-gold" :x="runden.strahl.x" y="16">{{ runden.strahl.zahl }}</text></g>
      </svg>
    </template>

    <div v-else-if="liste" class="g2-liste">
      <p class="g2-kopf"><span>Ergebnis</span><span>{{ liste.kopf }}</span></p>
      <button v-for="(z, i) in liste.zeilen" :key="i" type="button" class="g2-reihe" :disabled="fertig || z.aus" :aria-pressed="getippt.includes(i)" :class="{ 'g2-reihe--aus': z.aus || (fertig && i !== liste.loesung), 'g2-reihe--an': !fertig && getippt.includes(i), 'g2-reihe--gut': fertig && i === liste.loesung }" @click="emit('tippen', i)"><b>{{ z.text }}</b><span>{{ fertig ? z.danach : z.rechts }}</span></button>
    </div>
  </div>
</template>

<style scoped>
.g2 { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-weight: var(--gewicht-fett); }
.g2-svg { width: min(100%, 440px); overflow: visible; }
.g2 text { font-size: 21px; text-anchor: middle; dominant-baseline: central; fill: currentColor; }
.g2 .g2-dunkel { fill: var(--aufg-knopf-text); }
.g2 .g2-gold { fill: var(--aufg-gold-1); }
.g2-svg circle { fill: currentColor; }
.g2-linie { stroke: currentColor; stroke-width: 3; }
.g2-bogen { fill: none; stroke-width: 4; }
.g2-bogen--a { stroke: var(--aufg-antwort-a-1); }
.g2-bogen--b { stroke: var(--aufg-antwort-b-1); }
.g2-bogen--offen { stroke: var(--aufg-knoten-leer-rand); stroke-width: 3; stroke-dasharray: 6 8; }
.g2-bogen--neu { stroke-dasharray: 1; animation: g2-ziehen 1s ease-in-out both; }
.g2 .g2-text--a { fill: var(--aufg-antwort-a-1); }
.g2 .g2-text--b { fill: var(--aufg-antwort-b-1); }
.g2 .g2-huepf { display: none; fill: var(--aufg-gold-1); }
@supports (offset-path: path('M0 0 L1 1')) { .g2 .g2-huepf { display: inline; offset-distance: 100%; animation: g2-huepfen 1s ease-in-out both; } }

.g2-balken { fill: var(--aufg-antwort-a-1); }
.g2-platz { fill: none; stroke: var(--aufg-knoten-leer-rand); stroke-width: 2; stroke-dasharray: 6 6; }
.g2-stueck { transition: transform 0.9s ease-in-out, opacity 0.4s; opacity: 0; }
.g2-stueck rect { fill: var(--aufg-antwort-b-1); }
.g2-stueck--da { opacity: 1; }
.g2-rutsch { transition: transform 1s ease-in-out; }
.g2-zeile { margin: 0; min-height: 1.4em; font-size: var(--spiel-schrift); text-align: center; }

.g2-heft { position: relative; display: grid; grid-template-columns: repeat(4, var(--spiel-ziffer)); place-items: center; gap: var(--abstand-1); font-size: var(--spiel-schrift); line-height: 1.2; }
.g2-merk { display: contents; }
.g2-merk span { min-height: 1.5em; font-size: var(--text-gross); color: var(--aufg-gold-text); animation: g2-auf 0.4s ease-out both; }
.g2-strich { grid-column: 1 / -1; width: 100%; border-top: var(--linie-aktiv) solid var(--aufg-frage-text); }
.g2-ziffer { box-sizing: border-box; display: grid; place-items: center; width: 100%; height: var(--spiel-zeile); border: var(--linie-aktiv) solid transparent; border-radius: var(--radius-klein); }
.g2-ziffer--aus { opacity: 0.45; }
.g2-ziffer--blau { background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); }
.g2-ziffer--ziel { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.g2-ziffer--neu { background: var(--aufg-gold-hinter); border-color: var(--aufg-richtig); animation: g2-auf 0.4s ease-out both; }
.g2-ziffer--klecks { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-rand); border-radius: 46% 54% 58% 42% / 52% 44% 56% 48%; }
.g2-ziffer--weg { text-decoration: line-through; }
.g2-zehner { position: absolute; grid-row: 1 / 2; place-self: center; display: grid; place-items: center; width: 2em; height: 2em; font-size: var(--text-gross); color: var(--aufg-knopf-text); background: var(--aufg-antwort-b-1); border-radius: 50%; animation: g2-wandern 1.1s ease-in-out both; pointer-events: none; }
.g2-zehner--plus { grid-row: 3 / 4; }

.g2-kacheln { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); font-size: var(--spiel-schrift); }
.g2-kachel { box-sizing: border-box; display: grid; place-items: center; min-width: var(--spiel-zahlfeld); height: var(--spiel-zeile); padding: 0 var(--abstand-2); background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.g2-kachel--ziel { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.g2-kachel--neu { background: var(--aufg-gold-hinter); border-color: var(--aufg-richtig); animation: g2-auf 0.4s ease-out 0.5s both; }

.g2-liste { display: grid; gap: var(--abstand-2); width: var(--spiel-kartenliste); }
.g2-kopf, .g2-reihe { box-sizing: border-box; display: flex; justify-content: space-between; align-items: center; gap: var(--abstand-2); width: 100%; margin: 0; padding: 0 var(--abstand-3); font: inherit; font-size: clamp(14px, 4vw, 20px); white-space: nowrap; }
.g2-kopf { font-size: var(--text-normal); color: var(--aufg-text-klein); }
.g2-reihe { min-height: var(--spiel-zeile); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius); transition: opacity 0.4s; }
.g2-reihe span { color: var(--aufg-gold-text); }
.g2-reihe:disabled { opacity: 1; }
.g2-reihe--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.g2-reihe--gut { background: var(--aufg-gold-hinter); border-color: var(--aufg-richtig); }
.g2-reihe--aus, .g2-reihe--aus:disabled { opacity: 0.45; }

@keyframes g2-ziehen { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes g2-huepfen { from { offset-distance: 0%; } to { offset-distance: 100%; } }
@keyframes g2-auf { from { opacity: 0; } }
@keyframes g2-wandern { 0% { opacity: 0; } 15% { opacity: 1; transform: none; } 85% { opacity: 1; transform: translateX(calc(var(--dx) * (var(--spiel-ziffer) + var(--abstand-1)))); } 100% { opacity: 0; transform: translateX(calc(var(--dx) * (var(--spiel-ziffer) + var(--abstand-1)))); } }
@media (prefers-reduced-motion: reduce) {
  .g2 * { animation: none !important; transition: none !important; }
  .g2 .g2-zehner { display: none; }
}
</style>
