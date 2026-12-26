<script setup lang="ts">
/* Die Bausteine der Lektionen: Lückentext, Schieberegler, Antippen und Karten legen.
   Jeder Baustein schreibt seine Antwort als Text («7», «12|4», «1,3», «2,0») in «modelValue». */
import { computed, ref, watch } from 'vue'
import type { AufgabeTeil } from '../../api'
import PlaettchenFigur from './PlaettchenFigur.vue'

const props = defineProps<{ teil: AufgabeTeil; modelValue: string; gesperrt?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [string]; bereit: [boolean] }>()

/* ---------- Lückentext ---------- */
const stuecke = computed(() => (props.teil.text ?? '').split(/(\{\d+\})/).filter((s) => s !== ''))
const feldNr = (s: string) => (/^\{\d+\}$/.test(s) ? Number(s.slice(1, -1)) : -1)
const lw = computed(() => (props.modelValue ? props.modelValue.split('|') : []).concat(Array((props.teil.felder?.length ?? 0)).fill('')).slice(0, props.teil.felder?.length ?? 0))
/** Steht nach einer ausgeschriebenen Auswahl nur noch ein Satzzeichen, bekommt es keine eigene Zeile */
const einsamerPunkt = (i: number) => /^[.!?\s]*$/.test(stuecke.value[i]) && i > 0 && !!props.teil.felder?.[feldNr(stuecke.value[i - 1])]?.antworten
function setzeLuecke(i: number, v: string) {
  const l = [...lw.value]
  l[i] = v
  emit('update:modelValue', l.join('|'))
  emit('bereit', l.every((x) => x.trim() !== ''))
}
function tippeLuecke(i: number, e: Event) {
  const el = e.target as HTMLInputElement
  const w = el.value.replace(/[^0-9.,\-−]/g, '').slice(0, 6)
  el.value = w
  setzeLuecke(i, w)
}

/* ---------- Schieberegler ---------- */
const reglerWert = ref(props.teil.regler?.start ?? props.teil.regler?.min ?? 1)
watch(() => props.teil, () => { reglerWert.value = props.teil.regler?.start ?? props.teil.regler?.min ?? 1 })
watch(() => props.modelValue, (v) => { if (props.teil.art === 'regler' && v !== '' && Number(v) !== reglerWert.value) reglerWert.value = Number(v) })
function reglerAendern(e: Event) {
  reglerWert.value = Number((e.target as HTMLInputElement).value)
  emit('update:modelValue', String(reglerWert.value))
  emit('bereit', true)
}

/* ---------- Antippen ---------- */
const getippt = computed(() => (props.modelValue ? props.modelValue.split(',').map(Number) : []))
function antippen(i: number) {
  if (props.gesperrt) return
  const g = getippt.value.includes(i) ? getippt.value.filter((x) => x !== i) : [...getippt.value, i]
  g.sort((a, b) => a - b)
  emit('update:modelValue', g.join(','))
  emit('bereit', g.length > 0)
}
/* Wörter in einem Satz: antippen oder darüberwischen */
let wischt: boolean | null = null
function wort(k: number, an: boolean) { if (getippt.value.includes(k) !== an) antippen(k) }
function wischStart(k: number) { wischt = !getippt.value.includes(k); wort(k, wischt) }
function wisch(e: PointerEvent) {
  const k = wischt === null ? undefined : document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-wort]')?.dataset.wort
  if (k !== undefined && wischt !== null) wort(Number(k), wischt)
}

/* ---------- Karten legen: Karte antippen, dann Lücke antippen ---------- */
const kartenZeilen = computed(() => (props.teil.text ?? '').split('\n')
  .map(zeile => zeile.split(/(\{\d+\})/).filter(s => s !== '')))
const gewaehlteKarte = ref(-1)
const belegt = computed<number[]>(() => {
  const n = props.teil.felder?.length ?? 0
  const l = props.modelValue ? props.modelValue.split(',').map((x) => (x === '' ? -1 : Number(x))) : []
  return Array.from({ length: n }, (_, i) => (l[i] === undefined ? -1 : l[i]))
})
const frei = (k: number) => !belegt.value.includes(k)
function setzeKarten(l: number[]) {
  emit('update:modelValue', l.join(','))
  emit('bereit', l.every((x) => x >= 0))
}
function karteWaehlen(k: number) {
  if (props.gesperrt || !frei(k)) return
  gewaehlteKarte.value = gewaehlteKarte.value === k ? -1 : k
}
function lueckeFuellen(i: number) {
  if (props.gesperrt) return
  const l = [...belegt.value]
  if (l[i] >= 0) { l[i] = -1; setzeKarten(l); return }
  if (gewaehlteKarte.value < 0) return
  l[i] = gewaehlteKarte.value
  gewaehlteKarte.value = -1
  setzeKarten(l)
}
</script>

<template>
  <div class="lb">
    <!-- Lückentext -->
    <div v-if="teil.art === 'luecke'" class="lb__satz">
      <template v-for="(s, i) in stuecke" :key="i">
        <template v-if="feldNr(s) < 0"><span v-if="!einsamerPunkt(i)" class="lb__text">{{ s }}</span></template>
        <template v-else>
          <span
            v-if="teil.felder?.[feldNr(s)]?.antworten" class="lb__wahlgruppe" role="radiogroup" :aria-label="`Lücke ${feldNr(s) + 1}`"
          >
            <button
              v-for="(a, k) in teil.felder![feldNr(s)].antworten" :key="k" type="button" role="radio" class="lb__option"
              :class="{ 'lb__option--an': lw[feldNr(s)] === a }" :aria-checked="lw[feldNr(s)] === a" :disabled="gesperrt" @click="setzeLuecke(feldNr(s), a)"
            >{{ a }}</button>
          </span>
          <input
            v-else class="lb__luecke" type="text" inputmode="decimal" maxlength="6" autocomplete="off" :value="lw[feldNr(s)]" :disabled="gesperrt"
            :aria-label="`Lücke ${feldNr(s) + 1}`" @input="tippeLuecke(feldNr(s), $event)"
          />
        </template>
      </template>
    </div>

    <!-- Schieberegler -->
    <div v-else-if="teil.art === 'regler' && teil.regler" class="lb__regler">
      <div class="lb__bild"><PlaettchenFigur :p="{ s: teil.regler.s, k: teil.regler.k }" :n="reglerWert" neu /></div>
      <div class="lb__name">Figur {{ reglerWert }}<span v-if="teil.regler.zeigeZahl">: {{ teil.regler.s + teil.regler.k * reglerWert }} Plättchen</span></div>
      <input
        class="lb__schieber" type="range" :min="teil.regler.min" :max="teil.regler.max" step="1" :value="reglerWert" :disabled="gesperrt"
        aria-label="Figurnummer" @input="reglerAendern"
      />
      <div class="lb__skala"><span>{{ teil.regler.min }}</span><span>{{ teil.regler.max }}</span></div>
    </div>

    <!-- Antippen -->
    <div v-else-if="teil.art === 'antippen' && teil.antippen" class="lb__antippen">
      <div class="lb__bild lb__bild--hoch">
        <PlaettchenFigur :p="{ s: teil.antippen.s, k: teil.antippen.k }" :n="teil.antippen.n" :extra="teil.antippen.extra" tippbar :getippt="getippt" @tippen="antippen" />
      </div>
      <div class="lb__name">{{ getippt.length === 0 ? 'Tippe auf die Plättchen, die zu viel sind.' : getippt.length === 1 ? '1 Plättchen angetippt' : `${getippt.length} Plättchen angetippt` }}</div>
    </div>

    <!-- Wörter eines Satzes antippen -->
    <div v-else-if="teil.art === 'worte'" class="lb__worte" @pointermove="wisch" @pointerup="wischt = null" @pointercancel="wischt = null" @pointerleave="wischt = null">
      <button v-for="(w, k) in teil.worte" :key="k" type="button" class="lb__wort" :class="{ 'lb__wort--an': getippt.includes(k) }" :data-wort="k" :aria-pressed="getippt.includes(k)" :disabled="gesperrt" @pointerdown="wischStart(k)" @click="$event.detail === 0 && antippen(k)">{{ w }}</button>
    </div>

    <!-- Karten legen -->
    <div v-else-if="teil.art === 'karten'" class="lb__karten">
      <div v-for="(zeile, j) in kartenZeilen" :key="j" class="lb__satz">
        <template v-for="(s, i) in zeile" :key="i">
          <span v-if="feldNr(s) < 0" class="lb__text">{{ s }}</span>
          <button
            v-else type="button" class="lb__slot" :class="{ 'lb__slot--voll': belegt[feldNr(s)] >= 0, 'lb__slot--ziel': gewaehlteKarte >= 0 && belegt[feldNr(s)] < 0 }"
            :disabled="gesperrt" :aria-label="`Lücke ${feldNr(s) + 1}`" @click="lueckeFuellen(feldNr(s))"
          >{{ belegt[feldNr(s)] >= 0 ? teil.karten?.[belegt[feldNr(s)]] : '' }}</button>
        </template>
      </div>
      <div class="lb__stapel" role="group" aria-label="Karten">
        <button
          v-for="(k, i) in teil.karten" :key="i" type="button" class="lb__karte" :class="{ 'lb__karte--an': gewaehlteKarte === i, 'lb__karte--weg': !frei(i) }"
          :disabled="gesperrt || !frei(i)" @click="karteWaehlen(i)"
        >{{ k }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lb { width: 100%; }
.lb__satz { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 22px; font-weight: 600; line-height: 1.6; }
.lb__luecke { width: 78px; height: 46px; box-sizing: border-box; text-align: center; font: inherit; font-size: 24px; font-weight: 800; color: var(--aufg-frage-text); background: var(--aufg-faerbe-leer); border: 3px solid var(--aufg-gold-rand); border-radius: 10px; outline: none; padding: 0; }
.lb__luecke:focus { border-color: var(--aufg-antwort-e-1); box-shadow: 0 0 0 4px var(--aufg-faerbe-hover); }
.lb__worte { display: flex; flex-wrap: wrap; gap: 8px 4px; }
.lb__wort { min-height: 42px; padding: 4px 8px; border: 2px solid var(--aufg-chip-rand); border-radius: 9px; background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 20px; font-weight: 600; touch-action: none; user-select: none; }
.lb__wort--an { border-color: var(--aufg-gold-1); background: var(--aufg-gold-1); color: var(--aufg-knopf-text); }
.lb__wahlgruppe { display: flex; flex-direction: column; gap: 8px; width: 100%; margin: 4px 0; }
/* Antworten stehen ausgeschrieben untereinander (kein Aufklappmenü, nichts zum Schieben) */
.lb__option { min-height: 50px; padding: 8px 16px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 700; line-height: 1.3; text-align: left; overflow-wrap: anywhere; }
.lb__option:not(:disabled):hover { background: var(--aufg-faerbe-hover); }
.lb__option--an { border-color: var(--aufg-frage-text); background: var(--aufg-faerbe-hover); box-shadow: 0 0 0 3px var(--aufg-gold-rand); }
.lb__bild { min-height: 150px; display: flex; align-items: flex-end; justify-content: center; padding: 6px 0; }
.lb__bild--hoch { min-height: 190px; }
.lb__name { text-align: center; font-size: 22px; font-weight: 800; color: var(--aufg-gold-text); min-height: 30px; }
.lb__schieber { width: 100%; height: 44px; accent-color: var(--aufg-gold-1); cursor: pointer; }
.lb__skala { display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; opacity: 0.7; }
.lb__karten { display: flex; flex-direction: column; gap: 14px; }
.lb__slot { min-width: 120px; min-height: 46px; padding: 0 12px; border: 3px dashed var(--aufg-gold-rand); border-radius: 10px; background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 700; cursor: pointer; transition: background 0.3s, border-color 0.3s; }
.lb__slot--ziel { border-color: var(--aufg-gold-1); background: var(--aufg-faerbe-hover); animation: lb-puls 0.9s ease-in-out infinite; }
.lb__slot--voll { border-style: solid; background: var(--aufg-antwort-b-1); color: var(--aufg-knopf-text); }
.lb__stapel { display: flex; flex-wrap: wrap; gap: 8px; min-height: 52px; }
.lb__karte { min-height: 46px; padding: 0 14px; border: 3px solid var(--aufg-gold-rand); border-radius: 10px; background: var(--aufg-zweit-flaeche); color: var(--aufg-frage-text); font: inherit; font-size: 19px; font-weight: 700; cursor: pointer; transition: transform 0.25s, opacity 0.3s, background 0.3s; }
.lb__karte--an { background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); transform: translateY(-4px); }
.lb__karte--weg { opacity: 0.25; transform: scale(0.92); }
@keyframes lb-puls { 50% { transform: scale(1.04); } }
@media (max-width: 760px) { .lb__satz { font-size: 19px; } .lb__luecke { width: 66px; font-size: 21px; } .lb__bild { min-height: 120px; } .lb__bild--hoch { min-height: 160px; } .lb__karte, .lb__slot { font-size: 17px; } }
@media (prefers-reduced-motion: reduce) { .lb__slot--ziel { animation: none; } }
</style>
