<script setup lang="ts">
/* Bilder zu «Terme mit Brüchen» (3. Sek): ein Band, das in gleich lange Stücke geschnitten wird, Stücke, die man zusammenklebt, ein Bruch und seine geteilte Form, Rechenschritte in einer Reihe oder nur Terme.
   Beim Band stehen die Längen immer als richtiger Bruch da (TermText). «greifbar»: Das Kind färbt Stücke selbst, auch mit Drüberwischen. */
import { computed } from 'vue'
import type { BandBilder } from '../../api/lernenSek3L2'
import NennerBild from './NennerBild.vue'
import SummenBild from './SummenBild.vue'
import TermText from './TermText.vue'

const props = defineProps<{ bild: BandBilder; still?: boolean; greifbar?: boolean }>()
const emit = defineEmits<{ faerben: [i: number, an: boolean] }>()
/** Beim Kleben: Wo hängt das Stück am Nachbarn? Der Text steht in der Mitte des grossen Stücks */
const kleben = computed(() => (bild.value.art === 'band' ? bild.value.kleben ?? 1 : 1))
const letztes = (i: number) => bild.value.art === 'band' && i === bild.value.d - 1
const haengt = (i: number) => ({ 'bb__stueck--vorne': kleben.value > 1 && i % kleben.value > 0, 'bb__stueck--hinten': kleben.value > 1 && i % kleben.value < kleben.value - 1 && !letztes(i) })
const mitText = (i: number) => i % kleben.value === Math.floor((kleben.value - 1) / 2)
/** Ein stilles Bild (Plakat, Druck) zeichnet gleich die grossen Stücke, so gibt es keine Nähte */
const bild = computed((): BandBilder => {
  const b = props.bild, k = b.art === 'band' ? b.kleben ?? 1 : 1
  return b.art === 'band' && props.still && k > 1 && b.d % k === 0 && b.farbig.length % k === 0 ? { ...b, d: b.d / k, farbig: Array.from({ length: b.farbig.length / k }, (_, i) => i), kleben: 1 } : b
})
let malen: boolean | null = null
const istAn = (i: number) => bild.value.art === 'band' && bild.value.farbig.includes(i)
function setze(i: number) { if (malen !== null && istAn(i) !== malen) emit('faerben', i, malen) }
function los(e: PointerEvent, i: number) { if (!props.greifbar) return; (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId); malen = !istAn(i); setze(i) }
function wisch(e: PointerEvent) { if (malen === null) return; const k = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-stueck]')?.dataset.stueck; if (k !== undefined) setze(Number(k)) }
</script>

<template>
  <SummenBild v-if="bild.art === 'paar' || bild.art === 'flasche'" :bild="bild" :still="still" />
  <NennerBild v-else-if="bild.art === 'franken' || bild.art === 'strahl' || bild.art === 'streichen'" :bild="bild" :still="still" />
  <div v-else-if="bild.art === 'terme'" class="bb"><b v-for="z in bild.zeilen" :key="z" class="bb__term"><TermText :text="z" /></b></div>
  <div v-else-if="bild.art === 'schritte'" class="bb">
    <b class="bb__titel"><TermText :text="bild.titel" /></b>
    <div class="bb__schritte" :class="{ 'bb__schritte--lang': bild.werte.length > 3 }">
      <span v-for="(w, i) in bild.werte" :key="i" class="bb__glied"><i v-if="i" class="bb__rechnen">{{ bild.rechnen[i - 1] }}<em aria-hidden="true">→</em></i><span class="bb__feld" :class="{ 'bb__feld--n': i === 0, 'bb__feld--ziel': i === bild.werte.length - 1 }"><small>{{ i === 0 ? 'n' : i === bild.werte.length - 1 ? 'Ziel' : '' }}</small><b>{{ w }}</b></span></span>
    </div>
  </div>
  <div v-else-if="bild.art === 'kuerzen'" class="bb">
    <div class="bb__kuerzen">
      <b class="bb__bruch"><TermText :text="bild.von" /></b>
      <span class="bb__durch"><b>: {{ bild.k }}</b><em aria-hidden="true">→</em><b>: {{ bild.k }}</b></span>
      <b :key="bild.k" class="bb__bruch bb__bruch--neu"><span><i v-for="(x, i) in bild.zaehler.split(' ')" :key="i" :class="{ 'bb__krumm': x === '✗' }">{{ x }}</i></span><span class="bb__strich" aria-hidden="true" /><span :class="{ 'bb__krumm': bild.nenner === '✗' }">{{ bild.nenner }}</span></b>
    </div>
    <p class="bb__notiz">{{ bild.notiz }}</p>
  </div>
  <div v-else class="bb" :class="{ 'bb--still': still }" @pointermove="wisch" @pointerup="malen = null" @pointercancel="malen = null" @pointerleave="malen = null">
    <b v-if="bild.titel" class="bb__titel"><TermText :text="bild.titel" /></b>
    <div class="bb__breite" :class="{ 'bb__breite--halb': bild.halb }" :style="{ width: `${(bild.breite ?? 1) * 100}%` }">
      <div class="bb__masse">
        <span class="bb__mass" :style="{ flexGrow: 1 - (bild.zusatz?.anteil ?? 0) }"><b><TermText :text="bild.laenge" /></b></span>
        <span v-if="bild.zusatz" class="bb__mass bb__mass--zusatz" :style="{ flexGrow: bild.zusatz.anteil }"><b>{{ bild.zusatz.text }}</b></span>
      </div>
      <div class="bb__band">
        <component :is="greifbar ? 'button' : 'span'" v-for="i in bild.d" :key="i" :type="greifbar ? 'button' : undefined" class="bb__stueck" :class="[haengt(i - 1), { 'bb__stueck--an': istAn(i - 1), 'bb__stueck--greifbar': greifbar }]" :data-stueck="i - 1" :aria-label="greifbar ? `Stück ${i}` : undefined" :aria-pressed="greifbar ? istAn(i - 1) : undefined" @pointerdown="los($event, i - 1)" @keydown.enter.prevent="greifbar && emit('faerben', i - 1, !istAn(i - 1))" @keydown.space.prevent="greifbar && emit('faerben', i - 1, !istAn(i - 1))">
          <TermText v-if="bild.stueck && istAn(i - 1) && mitText(i - 1)" :class="{ 'bb__marke': kleben % 2 === 0 }" :text="bild.stueck" />
        </component>
      </div>
      <!-- Der Platz bleibt immer frei, damit das Bild nicht springt -->
      <div class="bb__unter"><span v-if="bild.zusammen" class="bb__summe" :style="{ width: `${(bild.farbig.length / bild.d) * 100}%` }"><b><TermText :text="bild.zusammen" /></b></span></div>
    </div>
  </div>
</template>

<style scoped>
.bb { user-select: none; -webkit-user-select: none; display: grid; justify-items: center; gap: 14px; width: 100%; }
.bb__term { padding: 12px 24px; border: 2px solid var(--aufg-gold-rand); border-radius: 12px; background: var(--st-tafel); font-size: 28px; line-height: 1.25; text-align: center; color: var(--aufg-frage-text); }
.bb__titel { font-size: var(--ff-term, 32px); line-height: 1.3; text-align: center; color: var(--aufg-gold-text); }
.bb__breite { max-width: calc(480px * var(--kr-mass, 1)); transition: width 0.25s, max-width 0.45s; }
.bb__breite--halb { max-width: min(50%, calc(240px * var(--kr-mass, 1))); }
.bb__masse { display: flex; }
.bb__mass { flex-basis: 0; min-width: 0; display: grid; justify-items: center; padding: 0 0 4px; border-bottom: 3px solid var(--aufg-frage-text); }
.bb__mass b { white-space: nowrap; font-size: calc(22px * var(--kr-mass, 1)); line-height: 1.3; color: var(--aufg-frage-text); }
.bb__mass--zusatz { margin-left: 4px; border-bottom-color: var(--aufg-antwort-d-1); }
.bb__mass--zusatz b { color: var(--aufg-antwort-d-1); }
.bb__band { display: flex; margin-top: 8px; }
.bb__stueck { box-sizing: border-box; flex: 1 1 0; min-width: 0; display: grid; place-items: center; height: calc(74px * var(--kr-mass, 1)); padding: 0; border: 2px solid var(--aufg-antwort-a-1); border-radius: 6px; background: var(--st-tafel); color: var(--farbe-kopf); font: inherit; font-size: calc(24px * var(--kr-mass, 1)); font-weight: 800; white-space: nowrap; transition: background 0.3s, margin 0.45s ease-in-out, border-radius 0.45s; animation: bb-schnitt 0.45s ease-out; }
.bb__stueck + .bb__stueck { margin-left: var(--bb-luecke, 5px); }
.bb__stueck.bb__stueck--vorne { margin-left: -1px; border-left-width: 0; border-top-left-radius: 0; border-bottom-left-radius: 0; }
.bb__stueck--hinten { border-right-width: 0; border-top-right-radius: 0; border-bottom-right-radius: 0; }
/* Gerade Anzahl geklebt: Der Text sitzt genau auf der Naht */
.bb__marke { position: relative; left: 50%; z-index: 1; }
.bb__stueck--an { background: var(--st-jedes); }
.bb__stueck--greifbar { cursor: pointer; touch-action: none; }
.bb__unter { min-height: calc(58px * var(--kr-mass, 1)); padding-top: 6px; }
.bb__summe { box-sizing: border-box; display: grid; justify-items: center; padding-top: 6px; border-top: 3px solid var(--aufg-gold-1); animation: bb-rein 0.4s ease-out; }
.bb__summe b { white-space: nowrap; font-size: calc(26px * var(--kr-mass, 1)); line-height: 1.2; color: var(--aufg-gold-text); }
.bb__kuerzen { display: flex; align-items: center; justify-content: center; gap: 18px; }
.bb__bruch { display: grid; justify-items: center; gap: 5px; min-width: 104px; font-size: 34px; line-height: 1.2; white-space: nowrap; color: var(--aufg-frage-text); }
.bb__bruch--neu { color: var(--aufg-gold-text); animation: bb-rein 0.35s ease-out; }
.bb__bruch i { font-style: normal; }
.bb__strich { justify-self: stretch; height: 3px; border-radius: var(--radius-rund); background: currentColor; }
.bb__krumm { color: var(--aufg-falsch); }
.bb__durch { display: grid; justify-items: center; min-width: 74px; font-size: 24px; line-height: 1.2; color: var(--aufg-frage-text); }
.bb__durch em { font-style: normal; color: var(--aufg-text-klein); }
.bb__notiz { min-height: 28px; margin: 0; font-size: 20px; line-height: 28px; color: var(--aufg-frage-text); }
.bb__schritte { display: flex; align-items: flex-end; justify-content: center; width: 100%; }
.bb__glied { display: flex; align-items: flex-end; }
.bb__rechnen { display: grid; justify-items: center; width: 72px; height: 64px; align-content: center; font-style: normal; font-size: 23px; line-height: 1.1; font-weight: 800; white-space: nowrap; color: var(--aufg-gold-text); }
.bb__rechnen em { font-style: normal; color: var(--aufg-text-klein); }
.bb__feld { display: grid; justify-items: center; gap: 2px; }
.bb__feld small { height: 26px; font-size: 21px; line-height: 26px; font-weight: 800; color: var(--aufg-frage-text); }
.bb__feld b { box-sizing: border-box; display: grid; place-items: center; width: 72px; height: 64px; border: 2px dashed var(--aufg-gold-rand); border-radius: 10px; background: var(--st-tafel); font-size: 27px; color: var(--aufg-frage-text); }
.bb__feld--n b { border: 3px solid var(--aufg-antwort-a-1); }
.bb__feld--ziel b { border: 3px solid var(--aufg-gold-1); }
.bb__schritte--lang .bb__rechnen { width: 58px; }
.bb__schritte--lang .bb__feld b { width: 62px; }
.bb--still * { transition: none !important; animation: none !important; }
@keyframes bb-schnitt { from { transform: scaleX(1.06); } }
@keyframes bb-rein { from { opacity: 0; transform: translateY(8px); } }
@media print { .bb__stueck, .bb__mass, .bb__summe { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
@media (max-width: 760px) {
  .bb { --bb-luecke: 4px; gap: 10px; }
  .bb__term { font-size: 23px; padding: 8px 14px; }
  .bb__stueck { font-size: 20px; }
  .bb__kuerzen { gap: 6px; }
  .bb__bruch { min-width: 60px; font-size: 25px; }
  .bb__durch { min-width: 46px; font-size: 20px; }
  .bb__mass b { font-size: 18px; }
  .bb__schritte { container-type: inline-size; }
  .bb__rechnen { width: min(44px, 15cqw); font-size: min(19px, 7cqw); }
  .bb__feld b { width: min(56px, 22cqw); font-size: min(22px, 9cqw); }
  .bb__schritte--lang .bb__rechnen { width: min(40px, 11cqw); font-size: min(18px, 5.4cqw); }
  .bb__schritte--lang .bb__feld b { width: min(50px, 16cqw); font-size: min(20px, 7.4cqw); }
}
@media (prefers-reduced-motion: reduce) { .bb__breite, .bb__stueck, .bb__summe, .bb__bruch--neu { transition: none; animation: none; } }
</style>
