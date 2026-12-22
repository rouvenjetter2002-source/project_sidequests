<script setup lang="ts">
/* Die Bilder der Erklärungen zu Grundoperationen, Level 1: Zahlenmauer, Karten, Zahlenstrahl, Punktefeld, Mal-Gitter.
   «fertig»: Die Karte ist gelöst, jetzt bewegt sich das Bild zur Antwort. Alle Bilder behalten dabei ihre Grösse. */
import { computed } from 'vue'
import type { ErkPunkt, GrundBild } from '../../api/erklaerungGrund1'

const props = defineProps<{ bild: GrundBild; fertig: boolean; getippt: number[] }>()
const emit = defineEmits<{ tippen: [i: number] }>()

/* ---------- Mauer: Steine 0 oben, 1 und 2 in der Mitte, 3 bis 5 unten ---------- */
const SB = 100
const SH = 52
const ORTE = [[106, 2], [54, 60], [158, 60], [2, 118], [106, 118], [210, 118]]
const mauer = computed(() => (props.bild.art === 'mauer' ? props.bild : null))
const steine = computed(() => {
  const b = mauer.value
  if (!b) return []
  return ORTE.map(([x, y], i) => ({ x, y, i, text: i === b.ziel ? (props.fertig && b.wert !== null ? b.wert : '?') : b.steine[i] ?? '', art: i === b.ziel ? (props.fertig && b.wert !== null ? 'neu' : 'ziel') : b.aktiv.includes(i) ? 'an' : 'aus' }))
})
/* Plus: die zwei unteren Steine gleiten in den oberen. Minus: der obere teilt sich in die zwei unteren. */
const gleiter = computed(() => {
  const b = mauer.value
  if (!b || !props.fertig || b.wert === null) return []
  const wege = b.weg === 'plus' ? b.aktiv.map((v) => ({ v, n: b.ziel, t: b.steine[v] })) : [{ v: b.aktiv[0], n: b.aktiv[1], t: b.steine[b.aktiv[1]] }, { v: b.aktiv[0], n: b.ziel, t: b.wert }]
  return wege.map(({ v, n, t }) => ({ x: ORTE[v][0], y: ORTE[v][1], dx: `${ORTE[n][0] - ORTE[v][0]}px`, dy: `${ORTE[n][1] - ORTE[v][1]}px`, t }))
})

/* ---------- Mauer in Stücken ---------- */
const teile = computed(() => {
  const b = props.bild
  if (b.art !== 'teile') return null
  const weg = b.phase === 3 || (b.phase === 2 && props.fertig)
  const t = b.phase === 3 && props.fertig ? b.mitte : '?'
  return {
    oben: weg ? 2 * b.mitte : b.oben, weg, puls: b.phase === 1 && props.fertig, geloest: b.phase === 3 && props.fertig,
    mitte: [{ x: 2, t: b.links, f: 'blau' }, { x: 78, t, f: 'orange' }, { x: 162, t, f: 'orange' }, { x: 238, t: b.rechts, f: 'blau' }],
    unten: [{ x: 41, t: b.links, f: 'blau' }, { x: 119, t, f: 'orange' }, { x: 197, t: b.rechts, f: 'blau' }],
  }
})

/* ---------- Karten ---------- */
const karten = computed(() => (props.bild.art === 'karten' ? props.bild : null))
const gewaehlt = computed(() => {
  const b = karten.value
  if (!b) return []
  return [...b.fest, ...(b.tippbar ? (props.fertig ? b.loesung : props.getippt) : [])]
})
/** Die Rechnung unter den Karten wächst beim Antippen mit */
const rechnung = computed(() => {
  const b = karten.value
  if (!b?.tippbar) return ''
  const z = gewaehlt.value.filter((i) => !b.fest.includes(i)).map((i) => b.karten[i])
  if (!z.length) return ''
  if (b.verdoppelt) return z.map((x) => `${x} doppelt: ${2 * x}`).join(', ')
  if (!b.einer || z.length !== 2) return ''
  return `Einer: ${z.map((x) => x % 10).join(' + ')} = ${z.reduce((s, x) => s + (x % 10), 0)}`
})
const kartenArt = (i: number) => {
  const b = karten.value!
  if (props.fertig && !b.loesung.includes(i)) return 'gb-karte--aus'
  return gewaehlt.value.includes(i) ? (props.fertig ? 'gb-karte--gut' : 'gb-karte--an') : ''
}

/* ---------- Punkte ---------- */
const Z = 22
const L = 10
const ort = (n: number) => n * Z + (n >= 5 ? L : 0) + Z / 2
const feld = computed(() => {
  const b = props.bild
  if (b.art !== 'punkte') return null
  const ziel = props.fertig ? b.nach : b.vor
  /* Punkte, die erst danach dazukommen, warten unsichtbar über ihrem Platz */
  const alle = b.nach.map((n, i) => {
    const da = i < b.vor.length
    const p: ErkPunkt = da ? ziel[i] : n
    return { i, x: ort(p[0]), y: ort(p[1]) - (!da && !props.fertig ? Z : 0), f: p[2], da: da || props.fertig, warte: `${Math.min(i * 18, 700)}ms` }
  })
  return { alle, b: ort(b.spalten - 1) + Z / 2, h: ort(b.reihen - 1) + Z / 2, zeile: b.zeile }
})

/* ---------- Gitter ---------- */
const gitter = computed(() => (props.bild.art === 'gitter' ? props.bild : null))
const PLAETZE = [-1, 0, 1, 2, 4, 5, 3, 6, 7]
const an = computed(() => (props.fertig && gitter.value?.loesung.length ? gitter.value.loesung : props.getippt))
const feldText = (i: number) => {
  const b = gitter.value!
  if (i === b.ziel) return props.fertig && b.wert !== null ? b.wert : '?'
  return b.felder[i] ?? ''
}
const feldArt = (i: number) => {
  const b = gitter.value!
  if (i === b.ziel) return props.fertig && b.wert !== null ? 'gb-feld--neu' : 'gb-feld--ziel'
  if (b.tippbar.includes(i)) return an.value.includes(i) ? 'gb-feld--an' : ''
  return b.aktiv.includes(i) ? 'gb-feld--blau' : 'gb-feld--aus'
}
const feldName = (i: number) => `Zahl ${i < 2 ? 'oben' : 'links'}: ${gitter.value!.felder[i]}`
</script>

<template>
  <div class="gb">
    <svg v-if="mauer" class="gb-mauer" viewBox="0 0 312 172" role="img" aria-label="Zahlenmauer">
      <g v-for="s in steine" :key="s.i" :class="`gb-stein gb-stein--${s.art}`" :transform="`translate(${s.x} ${s.y})`">
        <rect :width="SB" :height="SH" rx="9" /><text :x="SB / 2" :y="SH / 2">{{ s.text }}</text>
      </g>
      <g v-for="(w, i) in gleiter" :key="`g${i}`" :transform="`translate(${w.x} ${w.y})`">
        <g class="gb-gleiter" :style="{ '--dx': w.dx, '--dy': w.dy }"><rect :width="SB" :height="SH" rx="9" /><text :x="SB / 2" :y="SH / 2">{{ w.t }}</text></g>
      </g>
    </svg>

    <svg v-else-if="teile" class="gb-mauer" viewBox="0 0 312 172" role="img" aria-label="Zahlenmauer mit zerlegten Steinen in der Mitte">
      <g class="gb-oben" :class="{ 'gb-oben--kurz': teile.weg }"><rect x="2" y="2" width="308" :height="SH" rx="9" /></g>
      <text class="gb-obentext" x="156" :y="2 + SH / 2">{{ teile.oben }}</text>
      <g v-for="(t, i) in teile.mitte" :key="`m${i}`" class="gb-teil" :class="[`gb-teil--${t.f}`, { 'gb-teil--weg': teile.weg && t.f === 'blau', 'gb-teil--puls': teile.puls && t.f === 'orange' }]">
        <rect :x="t.x" y="60" width="72" :height="SH" rx="9" /><text :x="t.x + 36" :y="60 + SH / 2">{{ t.t }}</text>
      </g>
      <g v-for="(t, i) in teile.unten" :key="`u${i}`" class="gb-teil" :class="[`gb-teil--${t.f}`, { 'gb-teil--puls': teile.geloest && t.f === 'orange' }]">
        <rect :x="t.x" y="118" width="74" :height="SH" rx="9" /><text :x="t.x + 37" :y="118 + SH / 2">{{ t.t }}</text>
      </g>
    </svg>

    <template v-else-if="karten">
      <div class="gb-karten">
        <component :is="karten.tippbar ? 'button' : 'span'" v-for="(k, i) in karten.karten" :key="i" class="gb-karte" :class="kartenArt(i)" :type="karten.tippbar ? 'button' : undefined" :disabled="karten.tippbar ? fertig || karten.fest.includes(i) : undefined" :aria-pressed="karten.tippbar ? gewaehlt.includes(i) : undefined" @click="karten.tippbar && emit('tippen', i)">
          <template v-if="karten.einer && k > 9"><span class="gb-zehner">{{ Math.floor(k / 10) }}</span><span class="gb-einer">{{ k % 10 }}</span></template>
          <template v-else>{{ k }}</template>
        </component>
      </div>
      <p v-if="karten.tippbar" class="gb-zeile gb-zeile--klein" aria-live="polite">{{ rechnung }}</p>
    </template>

    <svg v-else-if="bild.art === 'strahl'" class="gb-strahl" viewBox="0 0 312 130" role="img" :aria-label="`Zahlenstrahl mit ${bild.ohne - bild.zahl}, ${bild.ohne} und ${bild.ohne + bild.zahl}`">
      <path class="gb-linie" d="M8 92H304" />
      <path class="gb-bogen gb-bogen--plus" d="M156 86 Q208 20 260 86" pathLength="1" /><path class="gb-bogen gb-bogen--minus" d="M156 86 Q104 20 52 86" pathLength="1" />
      <text class="gb-plus" x="208" y="32">+ {{ bild.zahl }}</text><text class="gb-minus" x="104" y="32">− {{ bild.zahl }}</text>
      <template v-for="[x, n] in [[52, bild.ohne - bild.zahl], [156, bild.ohne], [260, bild.ohne + bild.zahl]]" :key="x"><circle :cx="x" cy="92" r="6" /><text :x="x" y="116">{{ n }}</text></template>
      <path v-if="fertig" class="gb-bogen gb-bogen--ganz" d="M260 92H52" pathLength="1" />
    </svg>

    <template v-else-if="feld">
      <svg class="gb-punkte" :viewBox="`0 0 ${feld.b} ${feld.h}`" role="img" aria-label="Punktefeld" :style="{ width: `min(100%, ${feld.b * 1.6}px, var(--spiel-erkpunkte) * ${feld.b / feld.h})` }">
        <g v-for="p in feld.alle" :key="p.i" class="gb-platz" :class="{ 'gb-platz--zu': !p.da }" :style="{ transform: `translate(${p.x}px, ${p.y}px)`, transitionDelay: p.warte }">
          <circle r="8" class="gb-punkt" :class="`gb-punkt--${p.f}`" :style="{ animationDelay: p.warte }" />
        </g>
      </svg>
      <p v-if="feld.zeile" class="gb-zeile"><span v-for="(t, i) in feld.zeile" :key="i" :class="t.f && `gb-text--${t.f}`">{{ t.t }}</span></p>
    </template>

    <template v-else-if="gitter">
      <div class="gb-gitter">
        <template v-for="i in PLAETZE" :key="i">
          <span v-if="i < 0" class="gb-feld gb-feld--mal" aria-label="mal">·</span>
          <button v-else-if="gitter.tippbar.includes(i)" type="button" class="gb-feld" :class="feldArt(i)" :disabled="fertig" :aria-pressed="an.includes(i)" :aria-label="feldName(i)" @click="emit('tippen', i)">{{ feldText(i) }}</button>
          <span v-else class="gb-feld" :class="feldArt(i)">{{ feldText(i) }}</span>
        </template>
      </div>
      <div v-if="gitter.chips" class="gb-chips">
        <button v-for="c in gitter.chips" :key="c" type="button" class="gb-chip" :class="{ 'gb-feld--an': an.includes(c), 'gb-chip--aus': fertig && !an.includes(c) }" :disabled="fertig" :aria-pressed="an.includes(c)" @click="emit('tippen', c)">{{ c }}</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.gb { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-3); width: 100%; min-height: var(--spiel-erkbild); color: var(--aufg-frage-text); font-weight: var(--gewicht-fett); }
.gb-mauer, .gb-strahl { width: min(100%, 400px); overflow: visible; }
.gb text { font-size: 23px; text-anchor: middle; dominant-baseline: central; fill: currentColor; }
.gb-stein rect, .gb-oben rect { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-trenner); stroke-width: 2; }
.gb-stein--aus { opacity: 0.35; }
.gb-stein--an rect, .gb-gleiter rect, .gb-teil--blau rect { fill: var(--aufg-antwort-a-1); stroke: none; }
.gb-stein--ziel rect { fill: var(--aufg-gold-hinter); stroke: var(--aufg-gold-1); stroke-width: 3; }
.gb-stein--neu rect { fill: var(--aufg-gold-hinter); stroke: var(--aufg-richtig); stroke-width: 3; }
.gb-stein--neu text { animation: gb-auf 0.35s ease-out 0.75s both; }
.gb .gb-stein--an text, .gb .gb-gleiter text, .gb .gb-teil text { fill: var(--aufg-knopf-text); }
.gb-gleiter { animation: gb-gleiten 0.9s ease-in-out both; pointer-events: none; }
.gb-oben { transform-origin: 156px 28px; transition: transform 0.8s ease-in-out; }
.gb-oben--kurz { transform: scaleX(0.51); }
.gb-teil { transition: transform 0.8s ease-in-out, opacity 0.8s ease-in-out; transform-box: fill-box; transform-origin: center; }
.gb-teil--orange rect { fill: var(--aufg-antwort-b-1); }
.gb-teil--weg { opacity: 0; transform: translateY(-40px); }
.gb-teil--puls { animation: gb-puls 0.6s ease-in-out 2; }

.gb-karten { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.gb-karte { display: grid; grid-auto-flow: column; place-content: center; width: var(--spiel-karte); height: var(--spiel-karte-hoehe); padding: 0; font: inherit; font-size: var(--spiel-schrift); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius); transition: transform 0.4s ease-in-out, opacity 0.4s; }
.gb-karte:disabled { opacity: 1; }
.gb-zehner { opacity: 0.4; }
.gb-einer { color: var(--aufg-gold-1); }
.gb-karte--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); transform: translateY(-8px); }
.gb-karte--gut { background: var(--aufg-gold-hinter); border-color: var(--aufg-richtig); transform: translateY(-8px); }
.gb-karte--aus, .gb-karte--aus:disabled { opacity: 0.3; }
.gb-zeile { margin: 0; min-height: 1.4em; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); font-size: var(--spiel-schrift); }
.gb-zeile--klein { font-size: var(--text-gross); color: var(--aufg-gold-text); }

.gb-linie { stroke: currentColor; stroke-width: 3; }
.gb-strahl circle { fill: currentColor; }
.gb-bogen { fill: none; stroke-width: 4; stroke-dasharray: 1; animation: gb-ziehen 0.7s ease-in-out both; }
.gb-bogen--plus { stroke: var(--aufg-antwort-a-1); }
.gb-bogen--minus { stroke: var(--aufg-antwort-b-1); animation-delay: 0.7s; }
.gb-bogen--ganz { stroke: var(--aufg-gold-1); stroke-width: 7; }
.gb .gb-plus { fill: var(--aufg-antwort-a-1); }
.gb .gb-minus { fill: var(--aufg-antwort-b-1); }

.gb-punkte { display: block; overflow: visible; }
.gb-platz { transition: transform 0.6s ease-in-out, opacity 0.4s; }
.gb-platz--zu { opacity: 0; }
.gb-punkt { animation: gb-fallen 0.4s ease-out both; transition: fill 0.4s; }
.gb-punkt--blau { fill: var(--aufg-antwort-a-1); }
.gb-punkt--orange { fill: var(--aufg-antwort-b-1); }
.gb-text--blau { color: var(--aufg-antwort-a-1); }
.gb-text--orange { color: var(--aufg-antwort-b-1); }

.gb-gitter { display: grid; grid-template-columns: repeat(3, var(--spiel-feld)); gap: var(--abstand-1); }
.gb-feld, .gb-chip { box-sizing: border-box; display: grid; place-items: center; height: var(--spiel-hoehe); padding: 0; font: inherit; font-size: var(--spiel-schrift); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gb-feld:disabled, .gb-chip:disabled { opacity: 1; }
.gb-feld--mal { border-color: transparent; background: none; }
.gb-feld--aus { opacity: 0.4; border-color: var(--aufg-trenner); }
.gb-feld--blau { background: var(--aufg-antwort-a-1); border-color: transparent; color: var(--aufg-knopf-text); animation: gb-auf 0.4s ease-out both; }
.gb-feld--ziel, .gb-feld--an { background: var(--aufg-gold-hinter); border-color: var(--aufg-gold-1); }
.gb-feld--neu { background: var(--aufg-gold-hinter); border-color: var(--aufg-richtig); animation: gb-auf 0.4s ease-out both; }
.gb-chip--aus, .gb-chip--aus:disabled { opacity: 0.35; }
.gb-chips { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); gap: var(--abstand-1); width: min(100%, 460px); }
@media (max-width: 480px) { .gb-chip--aus, .gb-chip--aus:disabled { opacity: 0.35; }
.gb-chips { grid-template-columns: repeat(5, minmax(0, 1fr)); } }

@keyframes gb-gleiten { 0% { transform: none; opacity: 1; } 85% { transform: translate(var(--dx), var(--dy)); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)); opacity: 0; } }
@keyframes gb-auf { from { opacity: 0; } }
@keyframes gb-puls { 50% { transform: scale(1.1); } }
@keyframes gb-ziehen { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes gb-fallen { from { opacity: 0; transform: translateY(-16px); } }
@media (prefers-reduced-motion: reduce) {
  .gb *, .gb-gleiter { animation: none !important; transition: none !important; }
  .gb-gleiter { display: none; }
}
</style>
