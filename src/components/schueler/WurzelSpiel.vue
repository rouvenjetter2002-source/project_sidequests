<script setup lang="ts">
/* Handlungen zu «Potenzen und Wurzeln»: Quadrat aufziehen, Karten verbinden und ordnen, Zahl zu einem Bild,
   Potenz schreiben, Waage, Rakete, sehr grosse Zahlen mit Zoom oder Stellentafel.
   Die Regeln stehen in wurzelSpiel.ts. */
import { computed, ref } from 'vue'
import type { SpielMarke, WurzelSpiel } from '../../api'
import { liesGross, nurGross, STUFEN_MAX, zeigGross } from '../../api/wurzelSpiel'
import NegativKarten from './NegativKarten.vue'
import NegativVerbinden from './NegativVerbinden.vue'
import WurzelBrett from './WurzelBrett.vue'
import WurzelKisten from './WurzelKisten.vue'
import WurzelPunkte from './WurzelPunkte.vue'
import WurzelQuadrat from './WurzelQuadrat.vue'
import WurzelRakete from './WurzelRakete.vue'
import WurzelTafel from './WurzelTafel.vue'
import WurzelWaage from './WurzelWaage.vue'
import WurzelZoom from './WurzelZoom.vue'
import { umlegenBild, wegBild, winkelBild } from './wurzelPunkte'

const props = defineProps<{ spiel: WurzelSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number, vor = 'pw') => (props.marken[i] ? `${vor}-${props.marken[i]}` : '')
const kartenMarken = computed(() => props.ein.map((_, i) => marke(i, 'ns')))
/** In diesem Feld steht die Zahl */
const feld = computed(() => (s.value.art === 'pQuadrat' ? 2 : s.value.art === 'pZahl' || (s.value.art === 'pPotenz' && s.value.zahl) ? 0 : -1))
/** Name des Feldes, in dem die Zahl steht */
const feldName = computed(() => { const x = s.value; return x.art === 'pQuadrat' ? (x.plaettchen ? 'In einer Reihe' : 'Plättchen') : x.art === 'pZahl' ? x.feld.name : x.art === 'pPotenz' ? x.zahl?.name : '' })
function zahl(e: Event, platz = feld.value) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, platz === feld.value ? 6 : 3)
  if (!props.gesperrt) emit('aendern', props.ein.map((x, i) => (i === platz ? el.value : x)))
}
/* ---------- Grosse Zahlen: Die Apostrophe erscheinen beim Tippen, der Cursor bleibt bei seiner Ziffer ---------- */
function gross(e: Event) {
  const el = e.target as HTMLInputElement, zeichen = (t: string) => t.replace(/[^\d.,]/g, '').length
  const rechts = zeichen(el.value.slice(el.selectionStart ?? el.value.length)), roh = nurGross(el.value), neu = zeigGross(roh)
  el.value = neu
  let p = neu.length
  while (p > 0 && zeichen(neu.slice(p)) < rechts) p--
  el.setSelectionRange(p, p)
  if (!props.gesperrt) emit('aendern', [roh])
}
/** Dieses Bild ist beim Hinauszoomen zu sehen */
const bildNr = ref(1)
const stufen = computed(() => Number(props.ein[0] || 0))
function stufe(d: number) { const n = stufen.value + d; if (!props.gesperrt && n >= 0 && n <= STUFEN_MAX) emit('aendern', [String(n)]) }
function legen(b: number, h: number) { if (!props.gesperrt) emit('aendern', [String(b), String(h), props.ein[2]]) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }
/** Hier stehen Grundzahl und Hochzahl */
const unten = computed(() => (s.value.art === 'pPotenz' && s.value.zahl ? 1 : 0))
const seiten = computed(() => (s.value.art === 'pWaage' ? [{ id: 'a', text: s.value.a.text }, { id: 'gleich', text: 'beide gleich viel' }, { id: 'b', text: s.value.b.text }] : []))
const figur = computed(() => (s.value.art === 'pZahl' ? s.value.figur : null))
const TIPPE: Record<string, string> = { Kiste: 'eine Kiste, dann geht sie auf', Haus: 'ein Haus, dann siehst du hinein', Baum: 'einen Baum, dann siehst du die Äste' }
const breite = computed(() => Number(props.ein[0] || 0)), hoehe = computed(() => Number(props.ein[1] || 0))

/* Das Bild zeigt den Winkel erst, wenn die Antwort feststeht */
const fertig = computed(() => !!props.gesperrt && props.marken.some((m) => m === 'richtig' || m === 'loesung'))
const umgelegt = ref(false)
const bild = computed(() => {
  if (s.value.art !== 'pZahl') return null
  const f = s.value.figur
  if (f.art === 'kisten' || f.art === 'brett') return null
  if (f.art === 'umlegen') return umlegenBild(f.n, umgelegt.value || fertig.value, f.quer)
  return f.weg ? wegBild(f.n, fertig.value) : winkelBild(f.n, fertig.value, fertig.value)
})
const teil = computed(() => (s.value.art === 'pZahl' && s.value.figur.art === 'umlegen' ? (s.value.figur.quer ? 'Reihe' : 'Spalte') : ''))
const bildName = computed(() => (figur.value?.art !== 'winkel' && figur.value?.art !== 'umlegen' ? '' : `Quadrat mit ${figur.value.n} Plättchen in jeder Reihe${umgelegt.value ? `, die orange ${teil.value} ist umgelegt` : ''}`))
/* ---------- Umlegen: ziehen oder antippen ---------- */
let von: { id: number; x: number; y: number } | null = null
function greif(e: PointerEvent) { if (teil.value && !props.gesperrt && (e.target as Element).classList.contains('wpu-greif')) { von = { id: e.pointerId, x: e.clientX, y: e.clientY }; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) } }
/** Weit genug in die richtige Richtung gezogen (oder nur angetippt): Die Plättchen wandern */
function lass(e: PointerEvent) {
  if (!von || e.pointerId !== von.id) return
  const dx = e.clientX - von.x, dy = e.clientY - von.y, quer = teil.value === 'Reihe', weit = quer ? dx - dy : dy - dx
  von = null
  if (e.type !== 'pointerup') return
  if (Math.hypot(dx, dy) < 8) umgelegt.value = !umgelegt.value
  else if (Math.abs(weit) > 24) umgelegt.value = weit > 0
}
</script>

<template>
  <div class="pw" @keydown="taste">
    <template v-if="s.art === 'pQuadrat'">
      <WurzelQuadrat :breite="breite" :hoehe="hoehe" :gesperrt="gesperrt" :marke="marke(0)" @legen="legen" />
      <p class="pw-stand">{{ !breite ? 'Noch liegt nichts da.' : s.plaettchen ? `Gelegt: ${breite * hoehe} Plättchen` : `In jeder Reihe: ${breite} Plättchen` }}</p>
      <p class="pw-klein" :class="{ 'pw-weg': gesperrt }">Ziehe mit dem Finger oder der Maus von links oben nach rechts unten.</p>
    </template>
    <NegativVerbinden v-else-if="s.art === 'pPaare'" :karten="s.karten.map((k) => k.text)" :ein="ein" :marken="kartenMarken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <NegativKarten v-else-if="s.art === 'pOrdnen'" :karten="s.karten.map((k) => k.text)" reihe :plaetze="s.karten.map((_, i, l) => (i === 0 ? 'kleinster' : i === l.length - 1 ? 'grösster' : ''))" :ein="ein" :marken="kartenMarken" :gesperrt="gesperrt" hilfe="Tippe die Karten der Reihe nach an oder ziehe sie auf ihren Platz." @aendern="(e) => emit('aendern', e)" />
    <div v-else-if="bild" class="pw-bild" @pointerdown="greif" @pointerup="lass" @pointercancel="lass">
      <WurzelPunkte v-bind="bild" :name="bildName" :greifbar="!!teil && !gesperrt" />
      <button v-if="teil" type="button" class="pw-knopf" :class="{ 'pw-weg': gesperrt }" :disabled="gesperrt" @click="umgelegt = !umgelegt">{{ umgelegt ? 'Zurücklegen' : `${teil} umlegen` }}</button>
      <p v-if="teil" class="pw-klein" :class="{ 'pw-weg': gesperrt }">Ziehe die orange {{ teil }} nach {{ teil === 'Reihe' ? 'rechts' : 'unten' }} oder tippe sie an.</p>
    </div>
    <template v-else-if="figur?.art === 'kisten'">
      <WurzelKisten :n="figur.n" :ding="figur.ding" :offen="fertig ? figur.n : undefined" :greifbar="!gesperrt" />
      <p class="pw-klein" :class="{ 'pw-weg': gesperrt }">Tippe auf {{ TIPPE[figur.ding] }}.</p>
    </template>
    <WurzelBrett v-else-if="figur?.art === 'brett'" :form="figur.form" :werte="figur.werte" :namen="figur.namen" :da="figur.da" :fertig="fertig" />
    <template v-else-if="s.art === 'pRakete'">
      <WurzelRakete :stufen="stufen" :marke="marke(0)" />
      <div class="pw-knoepfe">
        <button type="button" class="pw-knopf" :disabled="gesperrt || !stufen" @click="stufe(-1)">Stufe zurück</button>
        <button type="button" class="pw-knopf pw-knopf--haupt" :disabled="gesperrt || stufen >= STUFEN_MAX" @click="stufe(1)">Stufe zünden</button>
      </div>
    </template>
    <template v-else-if="s.art === 'pGross'">
      <template v-if="s.figur === 'zoom'">
        <WurzelZoom :nr="bildNr" :breiten="fertig" />
        <div class="pw-knoepfe">
          <button type="button" class="pw-knopf" :disabled="bildNr <= 1" @click="bildNr--">Hineinzoomen</button>
          <button type="button" class="pw-knopf" :disabled="bildNr >= 8" @click="bildNr++">Hinauszoomen</button>
        </div>
      </template>
      <WurzelTafel v-else-if="s.figur === 'tafel'" :zeilen="[{ text: '', wert: Number.isInteger(liesGross(ein[0])) && liesGross(ein[0]) < 1e10 ? liesGross(ein[0]) : NaN }]" live />
      <div class="pw-antwort">
        <label for="pw-gross">{{ s.feld.name }}:</label>
        <input id="pw-gross" type="text" inputmode="decimal" autocomplete="off" class="pw-breit" :value="zeigGross(ein[0] ?? '')" :disabled="gesperrt" :class="marke(0)" @input="gross" />
        <span v-if="s.feld.einheit">{{ s.feld.einheit }}</span>
      </div>
    </template>
    <template v-else-if="s.art === 'pWaage'">
      <WurzelTafel v-if="s.offen" :zeilen="[s.a, s.b]" zu :fertig="fertig" />
      <WurzelWaage v-else :a="s.a.text" :b="s.b.text" :seite="Math.sign(s.b.wert - s.a.wert)" :fertig="fertig" />
      <div class="pw-wahl wahlgruppe" role="group" aria-label="Was ist mehr?">
        <button v-for="(w, i) in seiten" :key="w.id" type="button" class="wahlknopf" :class="[['', 'wahlknopf--b', 'wahlknopf--c'][i], ein[0] === w.id ? `wahlknopf--an ${marke(0)}` : '']" :aria-pressed="ein[0] === w.id" :disabled="gesperrt" @click="emit('aendern', [w.id])">{{ w.text }}</button>
      </div>
    </template>
    <div v-if="feld >= 0" class="pw-antwort">
      <label for="pw-zahl">{{ feldName }}:</label>
      <input id="pw-zahl" type="text" inputmode="numeric" autocomplete="off" :value="ein[feld]" :disabled="gesperrt" :class="marke(feld)" @input="(e) => zahl(e)" />
    </div>
    <div v-if="s.art === 'pPotenz'" class="pw-antwort pw-potenz">
      <span>Als Potenz:</span>
      <input type="text" inputmode="numeric" autocomplete="off" aria-label="Grundzahl, unten" :value="ein[unten]" :disabled="gesperrt" :class="marke(unten)" @input="(e) => zahl(e, unten)" />
      <input type="text" inputmode="numeric" autocomplete="off" aria-label="Hochzahl, oben" class="pw-oben" :value="ein[unten + 1]" :disabled="gesperrt" :class="marke(unten + 1)" @input="(e) => zahl(e, unten + 1)" />
    </div>
  </div>
</template>

<style scoped>
.pw { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.pw p { margin: 0; }
.pw-stand { font-weight: var(--gewicht-fett); }
.pw-klein { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.pw-weg { visibility: hidden; }
.pw-bild { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-2); width: 100%; }
.pw-knopf { min-height: 48px; padding: 0 var(--abstand-5); font: inherit; font-size: var(--text-normal); font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.pw-knoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.pw-knopf--haupt { border-color: var(--aufg-bild-orange); }
.pw-knopf:disabled { opacity: 0.45; }
.pw-antwort { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input { box-sizing: border-box; width: 5em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
input.pw-breit { width: 9.5em; }
.pw-potenz { padding-top: var(--abstand-4); }
.pw-potenz input { width: 2.6em; font-size: 1.3em; }
.pw-potenz .pw-oben { width: 2.6em; height: 2.2em; margin-bottom: 2.4em; margin-left: calc(-1 * var(--abstand-1)); font-size: 0.95em; }
.pw-wahl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-3); width: min(100%, 480px); }
.pw-wahl button { min-height: 56px; padding: var(--abstand-2); font: inherit; font-weight: var(--gewicht-fett); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
input.pw-richtig { border-color: var(--aufg-richtig); }
input.pw-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
input.pw-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) {
  .pw-knoepfe { gap: var(--abstand-2); }
  .pw-knoepfe .pw-knopf { padding: 0 var(--abstand-3); }
}
</style>
