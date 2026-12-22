<script setup lang="ts">
/* Das Bild der Erklärungen zu «Brüche», Level 1: Figuren mit antippbaren Teilen, daneben der Bruch, darunter die gezählten Zahlen.
   Antippen und Drüberwischen gehen beide. «fertig»: Die Karte ist gelöst, jetzt zeigt das Bild die Antwort. */
import { computed } from 'vue'
import { zelle } from '../../api'
import type { BruchBild, BruchFigur } from '../../api/erklaerungBruch1'

const props = defineProps<{ bild: BruchBild; fertig: boolean; getippt: number[]; gewaehlt: string }>()
const emit = defineEmits<{ tippen: [i: number]; setzen: [i: number, an: boolean]; platz: [wo: string] }>()

const R = 86
const xy = (r: number, w: number) => `${(100 + r * Math.sin(w)).toFixed(2)} ${(100 - r * Math.cos(w)).toFixed(2)}`
function stuecke(f: BruchFigur) {
  return Array.from({ length: f.n }, (_, i) => {
    if (f.form === 'kreis') {
      const a0 = (2 * Math.PI * i) / f.n, a1 = (2 * Math.PI * (i + 1)) / f.n, m = (a0 + a1) / 2
      return { d: `M100 100 L${xy(R, a0)} A${R} ${R} 0 0 1 ${xy(R, a1)} Z`, x: 100 + 60 * Math.sin(m), y: 100 - 60 * Math.cos(m), wegX: 12 * Math.sin(m), wegY: -12 * Math.cos(m) }
    }
    const z = zelle(f.form, f.n, i)
    return { d: `M${z.x} ${z.y} h${z.breite} v${z.hoehe} h${-z.breite} Z`, x: z.x + z.breite / 2, y: z.y + z.hoehe / 2, wegX: 0, wegY: z.y + z.hoehe / 2 < 100 || f.form === 'streifen' ? -12 : 12 }
  })
}
/* Der leere Rand über Streifen und Rechteck fällt weg, damit die Teile grösser sind */
function ausschnitt(f: BruchFigur) {
  if (f.form === 'kreis') return '4 4 192 192'
  const l = zelle(f.form, f.n, f.n - 1)
  const y = zelle(f.form, f.n, 0).y
  return `4 ${y - 16} 192 ${l.y + l.hoehe - y + 32}`
}
const figuren = computed(() => props.bild.figuren.map((f) => ({ f, teile: stuecke(f), box: ausschnitt(f) })))
const aktiv = computed(() => props.bild.tippen === 'teile' && !props.fertig)
const gegessen = (i: number) => !!props.bild.essen && (props.bild.nurAnzahl! < 0 ? i < -props.bild.nurAnzahl! : props.fertig && props.getippt.includes(i))
const orange = (f: BruchFigur, i: number) => i < f.k || (!!props.bild.malen && props.getippt.includes(i))
const nummer = (i: number) => (props.bild.tippen === 'teile' ? props.getippt.indexOf(i) + 1 : 0)
const nameVon = { kreis: 'Kreis', streifen: 'Streifen', rechteck: 'Rechteck' }
/* Die Beschreibung verrät keine Zahlen, die das Kind zählen soll */
const beschreibung = (f: BruchFigur) => `${nameVon[f.form]} aus gleich grossen Teilen`

/* Beim Weiterfärben: Diese Teile waren schon gefärbt */
const fest = (i: number) => !!props.bild.malen && i < props.bild.figuren[0].k
/* Drüberwischen: Das erste Teil entscheidet, ob gewählt oder weggenommen wird */
let wisch: { an: boolean; bei: number[] } | null = null
const teilBei = (e: PointerEvent) => { const t = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.dataset?.teil; return t === undefined || fest(Number(t)) ? -1 : Number(t) }
function runter(e: PointerEvent) {
  if (!aktiv.value) return
  const i = teilBei(e)
  if (i < 0) return
  wisch = { an: !props.getippt.includes(i), bei: [i] }
  ;(e.currentTarget as SVGElement).setPointerCapture?.(e.pointerId)
  emit('setzen', i, wisch.an)
}
function bewegt(e: PointerEvent) {
  if (!wisch || !aktiv.value) return
  const i = teilBei(e)
  if (i < 0 || wisch.bei.includes(i)) return
  wisch.bei.push(i)
  emit('setzen', i, wisch.an)
}
function hoch() { wisch = null }
const taste = (i: number) => { if (aktiv.value && !fest(i)) emit('setzen', i, !props.getippt.includes(i)) }
const ausgeschieden = (i: number) => !!props.bild.weg?.includes(i) || (props.fertig && !!props.bild.raus?.includes(i))
</script>

<template>
  <div class="be">
    <div class="be-mitte" :class="{ 'be-mitte--vier': figuren.length > 1 }">
      <component
        :is="bild.tippen === 'figur' ? 'button' : 'div'" v-for="(x, j) in figuren" :key="j" class="be-figur"
        :class="{ 'be-figur--knopf': bild.tippen === 'figur', 'be-figur--an': bild.tippen === 'figur' && getippt.includes(j), 'be-figur--gut': bild.tippen === 'figur' && fertig && getippt.includes(j), 'be-figur--weg': ausgeschieden(j) }"
        v-bind="bild.tippen === 'figur' ? { type: 'button', disabled: fertig || ausgeschieden(j), 'aria-pressed': getippt.includes(j), 'aria-label': `Bild ${j + 1}`, 'data-op': j } : {}"
        @click="bild.tippen === 'figur' && emit('tippen', j)"
      >
        <svg :viewBox="x.box" class="be-svg" :class="{ 'be-svg--aktiv': aktiv }" role="group" :aria-label="beschreibung(x.f)" @pointerdown="aktiv && $event.preventDefault(); runter($event)" @pointermove="bewegt" @pointerup="hoch" @pointercancel="hoch">
          <template v-for="(t, i) in x.teile" :key="i">
            <path v-if="bild.essen" :d="t.d" class="be-rand" />
            <g class="be-teil" :class="{ 'be-teil--weg': gegessen(i) }" :style="{ '--wx': `${t.wegX}px`, '--wy': `${t.wegY}px` }">
              <path
                :key="`${i}-${nummer(i) > 0}`" :d="t.d" :data-teil="i" class="be-stueck" :class="{ 'be-stueck--orange': orange(x.f, i), 'be-stueck--an': nummer(i) > 0 }"
                v-bind="bild.tippen === 'teile' ? { role: 'button', tabindex: aktiv ? 0 : -1, 'aria-pressed': getippt.includes(i), 'aria-label': `Teil ${i + 1}` } : {}"
                @keydown.enter.prevent="taste(i)" @keydown.space.prevent="taste(i)"
              />
              <g v-if="nummer(i)" class="be-nummer"><circle :cx="t.x" :cy="t.y" :r="x.f.form === 'streifen' && x.f.n > 6 ? 8.5 : 10.5" /><text :x="t.x" :y="t.y" dy="0.36em">{{ nummer(i) }}</text></g>
            </g>
          </template>
        </svg>
      </component>

      <div v-if="bild.bruch" class="be-bruch" :class="{ 'be-bruch--gross': !figuren.length }" role="group" :aria-label="`Der Bruch ${bild.bruch[0]} durch ${bild.bruch[1]}`">
        <template v-for="(z, i) in bild.bruch" :key="i">
          <span v-if="i" class="be-strich" />
          <button v-if="bild.tippen === 'platz'" type="button" class="be-zahl be-zahl--knopf" :class="{ 'be-zahl--an': gewaehlt === (i ? 'n' : 'z'), 'be-zahl--gut': fertig && gewaehlt === (i ? 'n' : 'z') }" :disabled="fertig" :data-op="i ? 'n' : 'z'" :aria-pressed="gewaehlt === (i ? 'n' : 'z')" @click="emit('platz', i ? 'n' : 'z')">{{ z }}</button>
          <b v-else class="be-zahl">{{ z }}</b>
        </template>
      </div>
    </div>

    <ul v-if="bild.zettel" class="be-zettel">
      <li v-for="z in bild.zettel" :key="z.name" :class="{ 'be-leer': !z.t }"><b :key="fertig && z.d ? 'd' : 't'" :class="{ 'be-auf': fertig && z.d }">{{ fertig && z.d ? z.d : z.t || '\u00a0' }}</b><small>{{ z.name }}</small></li>
    </ul>
  </div>
</template>

<style scoped>
.be { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.be-mitte { display: flex; align-items: center; justify-content: center; gap: 28px; width: 100%; }
.be-mitte--vier { display: grid; grid-template-columns: repeat(2, minmax(0, 170px)); gap: 10px; }
.be-figur { display: flex; flex: 0 1 230px; min-width: 0; align-items: center; justify-content: center; }
.be-figur--knopf { flex: none; aspect-ratio: 1.25; padding: 6px; font: inherit; color: inherit; background: var(--aufg-zweit-flaeche); border: 3px solid var(--aufg-chip-rand); border-radius: var(--radius-kachel); cursor: pointer; transition: opacity 0.5s, transform 0.5s; }
.be-figur--knopf .be-svg { max-height: 118px; pointer-events: none; }
.be-figur--an { border-color: var(--aufg-gold-1); }
.be-figur--gut { border-color: var(--aufg-richtig); }
.be-figur--weg { opacity: 0.28; transform: scale(0.82); }
.be-svg { display: block; width: 100%; max-height: 210px; overflow: visible; user-select: none; -webkit-tap-highlight-color: transparent; }
.be-svg--aktiv { touch-action: none; }
.be-svg--aktiv .be-stueck { cursor: pointer; }
.be-stueck { fill: var(--aufg-teil-leer); stroke: var(--aufg-teil-rand); stroke-width: 3; stroke-linejoin: round; transform-box: fill-box; transform-origin: center; transition: fill 0.22s ease; }
.be-stueck--orange { fill: var(--aufg-bild-orange); }
.be-stueck--an { animation: be-heben 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.3); }
.be-stueck:focus { outline: none; }
.be-stueck:focus-visible { stroke: var(--aufg-antwort-a-2); stroke-width: 6; }
.be-rand { fill: none; stroke: var(--aufg-teil-rand-erk); stroke-width: 2; stroke-dasharray: 5 4; }
.be-teil { transition: transform 0.7s ease-in-out, opacity 0.7s ease-in-out; }
.be-teil--weg { transform: translate(var(--wx), var(--wy)); opacity: 0; }
.be-nummer { pointer-events: none; animation: be-auf 0.28s ease-out; transform-box: fill-box; transform-origin: center; }
.be-nummer circle { fill: var(--aufg-teil-rand); }
.be-nummer text { fill: var(--aufg-frage-text); font-size: 13px; font-weight: 800; text-anchor: middle; }
.be-bruch { display: inline-flex; flex: none; flex-direction: column; align-items: center; gap: 6px; font-size: 32px; font-weight: 800; color: var(--aufg-frage-text); }
.be-bruch--gross { font-size: 44px; }
.be-strich { width: 58px; height: 4px; border-radius: 2px; background: currentColor; }
.be-zahl { display: grid; place-items: center; min-width: 56px; height: 1.6em; font: inherit; color: inherit; }
.be-zahl--knopf { background: var(--aufg-zweit-flaeche); border: 3px dashed var(--aufg-gold-rand); border-radius: 12px; cursor: pointer; }
.be-zahl--an { border-style: solid; border-color: var(--aufg-gold-1); }
.be-zahl--gut { border-color: var(--aufg-richtig); animation: be-auf 0.35s ease-out; }
.be-zettel { display: flex; justify-content: center; gap: 10px; margin: 0; padding: 0; list-style: none; }
.be-zettel li { display: flex; flex-direction: column; align-items: center; min-width: 84px; padding: 4px 8px; background: var(--aufg-zweit-flaeche); border: 1px solid var(--aufg-chip-rand); border-radius: 12px; }
.be-zettel b { font-size: 24px; line-height: 1.25; color: var(--aufg-gold-text); }
.be-zettel small { font-size: 15px; color: var(--aufg-text-klein); }
.be-leer { opacity: 0.45; }
.be-auf { animation: be-steigt 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2); }
@keyframes be-heben { 45% { transform: scale(1.08); } }
@keyframes be-auf { from { opacity: 0; transform: scale(0.6); } }
@keyframes be-steigt { from { opacity: 0; transform: translateY(-40px) scale(1.3); } }
@media (max-width: 600px) { .be-mitte { gap: 14px; } .be-zettel li { min-width: 72px; padding: 4px 6px; } }
@media (prefers-reduced-motion: reduce) { .be * { animation: none !important; transition: none !important; } }
</style>
