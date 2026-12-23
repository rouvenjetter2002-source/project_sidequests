<script setup lang="ts">
/* Die Spiel-Aufgaben zu «Flächen und Umfang»: Zahl zur Figur, Gehege bauen, Figuren ordnen, Figur ergänzen.
   Der Baustein zeichnet und meldet jede Änderung mit «aendern». Geprüft wird auf der Aufgabenseite (Regeln in flaechenSpiel.ts). */
import { computed, reactive, ref } from 'vue'
import type { FlaechenSpiel, SpielMarke } from '../../api'
import { alsText, ausText, masse, randStuecke, type FFigur, type Z } from '../../api/flaechenFigur'
import { FIGUR_NAMEN } from '../../api/flaechenSpiel'
import { useZiehen } from './ziehen'
import AmeiseBild from './AmeiseBild.vue'
import FlaechenFigur from './FlaechenFigur.vue'

const props = defineProps<{ spiel: FlaechenSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `fs-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
function zahl(e: Event) { const el = e.target as HTMLInputElement; el.value = el.value.replace(/\D/g, '').slice(0, 4); setze(0, el.value) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }

/* ---------- Den Rand nachfahren: Jede berührte Kästchenseite leuchtet ---------- */
const rand = computed(() => (s.value.art === 'fZahl' ? randStuecke(s.value.figur.ganz) : []))
const spur = reactive(new Set<number>())
const ameise = ref<{ x: number; y: number; w: number } | null>(null)
let letzte: Z | null = null
function fahre(p: Z) {
  let beste = -1, nah = 0.45
  rand.value.forEach(([a, b], i) => { const t = Math.min(1, Math.max(0, (p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1]))), d = Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])); if (d < nah) { nah = d; beste = i } })
  if (beste < 0) return
  const [a, b] = rand.value[beste]
  spur.add(beste)
  ameise.value = { x: ((a[0] + b[0]) / 2) * 40, y: ((a[1] + b[1]) / 2) * 40, w: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }
}
/** Bei schnellem Wischen meldet der Browser nur wenige Stellen: Dazwischen wird ergänzt */
function entlang(p: Z, tun: (q: Z) => void) {
  const von = letzte ?? p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - von[0], p[1] - von[1]) / 0.3))
  for (let i = 1; i <= n; i++) tun([von[0] + ((p[0] - von[0]) * i) / n, von[1] + ((p[1] - von[1]) * i) / n])
  letzte = p
}
function randStart(p: Z) { letzte = null; entlang(p, fahre) }
function nochmals() { spur.clear(); ameise.value = null }
const start = computed(() => { const [a] = rand.value[0] ?? [[0, 0]]; return { x: a[0] * 40, y: a[1] * 40, w: 0 } })

/* ---------- Kästchen färben ---------- */
const feld = computed(() => { const x = s.value; return x.art === 'fBauen' || x.art === 'fErgaenzen' ? { b: x.b, h: x.h } : x.art === 'fZahl' ? masse(x.figur) : { b: 1, h: 1 } })
const fest = computed(() => new Set(s.value.art === 'fErgaenzen' ? [...s.value.zu.ganz, ...(s.value.zu.halb ?? []).map((q): Z => [q.x, q.y])].map(String) : []))
let art: 'dazu' | 'weg' = 'dazu'
let bild: FFigur = { ganz: [] }
const gleich = (p: Z) => (q: Z) => q[0] === p[0] && q[1] === p[1]
const zelle = (p: Z): Z | null => { const z: Z = [Math.floor(p[0]), Math.floor(p[1])]; return z[0] < 0 || z[1] < 0 || z[0] >= feld.value.b || z[1] >= feld.value.h || fest.value.has(String(z)) ? null : z }
const hatHalb = (z: Z) => (bild.halb ?? []).some((q) => q.x === z[0] && q.y === z[1])
function ohne(z: Z) { bild = { ganz: bild.ganz.filter((q) => !gleich(z)(q)), halb: (bild.halb ?? []).filter((q) => q.x !== z[0] || q.y !== z[1]) } }
function male(i: number, p: Z) {
  const z = zelle(p)
  if (!z || (art === 'dazu') === bild.ganz.some(gleich(z)) || (art === 'dazu' && hatHalb(z))) return
  ohne(z)
  if (art === 'dazu') bild.ganz.push(z)
  setze(i, alsText(bild))
}
/** Antippen: leer, ganz (bei «ergänzen» danach halb), wieder leer. Wer weiterfährt, färbt oder löscht alles auf dem Weg */
function malStart(i: number, p: Z) {
  if (props.gesperrt) return
  letzte = p; bild = ausText(props.ein[i])
  const z = zelle(p)
  if (!z) { art = 'dazu'; return }
  const ganz = bild.ganz.some(gleich(z)), halb = hatHalb(z)
  art = ganz || halb ? 'weg' : 'dazu'
  ohne(z)
  if (!ganz && !halb) bild.ganz.push(z)
  else if (ganz && s.value.art === 'fErgaenzen') bild.halb!.push({ x: z[0], y: z[1], e: 3 })
  setze(i, alsText(bild))
}
const start0 = ref<Z | null>(null)
function malWeiter(i: number, p: Z) {
  if (props.gesperrt) return
  const hier = zelle(p), vorher = letzte && zelle(letzte)
  /* Im gleichen Kästchen bleibt es beim Antippen */
  if (hier && vorher && gleich(hier)(vorher)) return
  if (start0.value && art === 'weg') { const z = zelle(start0.value); if (z) { ohne(z); setze(i, alsText(bild)) } }
  start0.value = null
  entlang(p, (q) => male(i, q))
}
/* Mit der Tastatur: Pfeile bewegen das Feld, Leertaste färbt */
const zeiger = ref<{ i: number; p: Z } | null>(null)
function pfeil(e: KeyboardEvent, i: number) {
  if (props.gesperrt) return
  const p = zeiger.value?.i === i ? zeiger.value.p : ([0, 0] as Z), d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, Z>)[e.key]
  if (d) { e.preventDefault(); zeiger.value = { i, p: [Math.min(feld.value.b - 1, Math.max(0, p[0] + d[0])), Math.min(feld.value.h - 1, Math.max(0, p[1] + d[1]))] } }
  else if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); malStart(i, [p[0] + 0.5, p[1] + 0.5]) }
}

/* ---------- Figuren ordnen ---------- */
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (k, ziel) => { if (ziel !== null) lege(k, Number(ziel)); else nimm(k) } })
const liegt = (k: number) => props.ein.includes(String(k))
function lege(k: number, ziel: number) { const l = props.ein.map((x) => (x === String(k) ? '' : x)), alt = props.ein.indexOf(String(k)); if (l[ziel] && alt >= 0) l[alt] = l[ziel]; l[ziel] = String(k); emit('aendern', l) }
function nimm(k: number) { if (liegt(k)) emit('aendern', props.ein.map((x) => (x === String(k) ? '' : x))) }
function tippKarte(k: number) { if (props.gesperrt) return; if (liegt(k)) { nimm(k); return } const frei = props.ein.indexOf(''); if (frei >= 0) lege(k, frei) }
/** Alle Karten im gleichen Massstab */
const kartenFeld = computed(() => { const l = s.value.art === 'fOrdnen' ? s.value.karten.map(masse) : [{ b: 1, h: 1 }]; return { b: Math.max(...l.map((m) => m.b)), h: Math.max(...l.map((m) => m.h)) } })
const amA = computed(() => (s.value.art === 'fErgaenzen' ? masse(s.value.a) : { b: 1, h: 1 }))
</script>

<template>
  <div class="fs" @keydown="taste" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <template v-if="s.art === 'fZahl'">
      <FlaechenFigur class="fs-bild" :figur="s.figur" :b="feld.b" :h="feld.h" :teppich="s.teppich" :teppich-weg="gesperrt" :randbar="s.nachfahren && !gesperrt" @start="randStart" @bewegt="(p) => entlang(p, fahre)">
        <template v-if="s.ameise">
          <path v-for="i in spur" :key="i" :d="`M${rand[i][0][0] * 40} ${rand[i][0][1] * 40}L${rand[i][1][0] * 40} ${rand[i][1][1] * 40}`" class="fs-spur" />
          <AmeiseBild v-bind="(({ x, y, w }) => ({ x, y, winkel: w }))(ameise ?? start)" />
        </template>
      </FlaechenFigur>
      <div v-if="s.nachfahren" class="fs-hilfe" :class="{ 'fs-unsichtbar': gesperrt }"><p class="fs-klein">Fahre mit dem Finger oder der Maus dem Rand entlang.</p><button type="button" class="fs-knopf" :disabled="!spur.size || gesperrt" @click="nochmals">Nochmals</button></div>
      <label class="fs-antwort"><span>{{ s.name }}:</span><input type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="zahl" /><span>{{ s.einheit }}</span></label>
    </template>

    <template v-else-if="s.art === 'fBauen'">
      <div class="fs-felder" :class="{ 'fs-felder--zwei': s.ziele.length > 1 }">
        <figure v-for="(z, i) in s.ziele" :key="i" class="fs-feld" :class="marke(i)">
          <figcaption v-if="s.ziele.length > 1">Umfang {{ z.umfang }}</figcaption>
          <div class="fs-gitter" role="application" :tabindex="gesperrt ? -1 : 0" :aria-label="`Gitter für das Gehege mit Umfang ${z.umfang}. Bewege dich mit den Pfeiltasten und färbe mit der Leertaste.`" @keydown="pfeil($event, i)" @blur="zeiger = null">
            <FlaechenFigur :figur="ausText(ein[i])" :b="s.b" :h="s.h" zaun :malbar="!gesperrt" :zeiger="zeiger?.i === i ? zeiger.p : null" @start="(p) => { start0 = p; malStart(i, p) }" @bewegt="(p) => malWeiter(i, p)" />
          </div>
          <button type="button" class="fs-knopf" :class="{ 'fs-unsichtbar': gesperrt }" :disabled="!ein[i] || gesperrt" @click="setze(i, '')">Leeren</button>
        </figure>
      </div>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Tippe Kästchen an oder fahre darüber.</p>
    </template>

    <template v-else-if="s.art === 'fErgaenzen'">
      <div class="fs-felder fs-felder--zwei">
        <figure class="fs-feld"><figcaption>Figur A</figcaption><FlaechenFigur :figur="s.a" :b="Math.max(s.b, amA.b)" :h="Math.max(s.h, amA.h)" alt="Figur A" /></figure>
        <figure class="fs-feld" :class="marke(0)">
          <figcaption>Figur B</figcaption>
          <div class="fs-gitter" role="application" :tabindex="gesperrt ? -1 : 0" aria-label="Gitter mit Figur B. Bewege dich mit den Pfeiltasten und lege mit der Leertaste Kästchen dazu." @keydown="pfeil($event, 0)" @blur="zeiger = null">
            <FlaechenFigur :figur="ausText(ein[0])" :fest="s.zu" :b="s.b" :h="s.h" :malbar="!gesperrt" :zeiger="zeiger ? zeiger.p : null" @start="(p) => { start0 = p; malStart(0, p) }" @bewegt="(p) => malWeiter(0, p)" />
          </div>
        </figure>
      </div>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Einmal tippen: ganzes Kästchen. Nochmals tippen: halbes Kästchen.</p>
    </template>

    <template v-else-if="s.art === 'fOrdnen'">
      <div class="fs-karten" role="group" aria-label="Figuren">
        <button v-for="(f, i) in s.karten" :key="i" type="button" class="fs-karte" :class="{ 'fs-weg': liegt(i) }" :disabled="gesperrt || liegt(i)" :aria-label="`Figur ${FIGUR_NAMEN[i]}`" @pointerdown="greif($event, i)" @click="getippt(() => tippKarte(i))"><b>{{ FIGUR_NAMEN[i] }}</b><FlaechenFigur :figur="f" v-bind="kartenFeld" klein /></button>
      </div>
      <ol class="fs-plaetze">
        <li v-for="(k, j) in ein" :key="j" class="fs-platz" :class="[marke(j), { 'fs-platz--ueber': zug?.aktiv && zug.ueber === String(j) }]" :data-ziel="j">
          <span class="fs-nr">{{ j + 1 }}</span>
          <button v-if="k" type="button" class="fs-karte" :disabled="gesperrt" :aria-label="`Figur ${FIGUR_NAMEN[Number(k)]} auf Platz ${j + 1}`" @pointerdown="greif($event, Number(k))" @click="getippt(() => tippKarte(Number(k)))"><b>{{ FIGUR_NAMEN[Number(k)] }}</b><FlaechenFigur :figur="s.karten[Number(k)]" v-bind="kartenFeld" klein /></button>
        </li>
      </ol>
      <p class="fs-klein" :class="{ 'fs-unsichtbar': gesperrt }">Auf Platz 1 kommt die Figur mit der kleinsten Fläche.</p>
      <div v-if="zug?.aktiv" class="fs-karte fs-geist" :style="{ left: `${zug.x}px`, top: `${zug.y}px`, width: `${zug.breite}px` }" aria-hidden="true"><b>{{ FIGUR_NAMEN[zug.teil] }}</b><FlaechenFigur :figur="s.karten[zug.teil]" v-bind="kartenFeld" klein /></div>
    </template>
  </div>
</template>

<style scoped>
.fs { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.fs p { margin: 0; }
button { font: inherit; color: inherit; }
.fs-bild { max-width: 460px; }
.fs-klein { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.fs-hilfe { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-3); }
.fs-unsichtbar { visibility: hidden; }
.fs-knopf { min-height: 44px; padding: 0 var(--abstand-4); font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.fs-knopf:disabled { opacity: 0.45; }
.fs-spur { fill: none; stroke: var(--aufg-bild-orange); stroke-width: 7; stroke-linecap: round; }
.fs-antwort { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input {
  box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }

.fs-felder { display: grid; grid-template-columns: minmax(0, 400px); justify-content: center; gap: var(--abstand-4); width: 100%; }
.fs-felder--zwei { grid-template-columns: repeat(2, minmax(0, 300px)); }
.fs-feld { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); box-sizing: border-box; min-width: 0; margin: 0; padding: var(--abstand-1); border: var(--linie-mittel) solid transparent; border-radius: var(--radius); }
.fs-feld figcaption { font-weight: var(--gewicht-fett); }
.fs-gitter { width: 100%; border-radius: var(--radius-klein); }
.fs-gitter:focus { outline: none; }
.fs-gitter:focus-visible { outline: var(--linie-aktiv) solid var(--aufg-gold-1); }

.fs-karten, .fs-plaetze { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--abstand-2); width: var(--spiel-text); margin: 0; padding: 0; list-style: none; }
.fs-karte { position: relative; box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 100%; min-width: 0; min-height: 118px; padding: 22px var(--abstand-1) var(--abstand-1); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.fs-karte > b { position: absolute; top: 2px; left: 8px; font-size: var(--text-normal); color: var(--aufg-gold-1); }
.fs-karte:not(:disabled) { cursor: grab; }
.fs-karte:disabled { opacity: 1; }
.fs-weg { visibility: hidden; }
.fs-platz { display: flex; flex-direction: column; align-items: center; gap: 2px; box-sizing: border-box; min-height: 156px; padding: var(--abstand-1); background: var(--aufg-karte); border: var(--linie-mittel) dashed var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.fs-platz--ueber { border-color: var(--aufg-gold-1); background: var(--aufg-gold-hinter); }
.fs-nr { font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: var(--aufg-text-klein); }
.fs-geist { position: fixed; z-index: 50; transform: translate(-50%, -50%); pointer-events: none; background: var(--aufg-karte); border-color: var(--aufg-gold-1); }

.fs .fs-richtig { border-color: var(--aufg-richtig); }
.fs .fs-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.fs .fs-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) {
  .fs-karten, .fs-plaetze { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fs-felder--zwei { grid-template-columns: minmax(0, 300px); }
}
</style>
