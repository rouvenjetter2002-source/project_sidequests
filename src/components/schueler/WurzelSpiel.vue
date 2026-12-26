<script setup lang="ts">
/* Handlungen zu «Potenzen und Wurzeln»: Quadrat aufziehen, Karten verbinden und ordnen, Zahl zu einem Bild aus Plättchen.
   Die Regeln stehen in wurzelSpiel.ts. */
import { computed, ref } from 'vue'
import type { SpielMarke, WurzelSpiel } from '../../api'
import NegativKarten from './NegativKarten.vue'
import NegativVerbinden from './NegativVerbinden.vue'
import WurzelPunkte from './WurzelPunkte.vue'
import WurzelQuadrat from './WurzelQuadrat.vue'
import { umlegenBild, wegBild, winkelBild } from './wurzelPunkte'

const props = defineProps<{ spiel: WurzelSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number, vor = 'pw') => (props.marken[i] ? `${vor}-${props.marken[i]}` : '')
const kartenMarken = computed(() => props.ein.map((_, i) => marke(i, 'ns')))
/** In diesem Feld steht die Zahl */
const feld = computed(() => (s.value.art === 'pQuadrat' ? 2 : s.value.art === 'pZahl' ? 0 : -1))
function zahl(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = el.value.replace(/\D/g, '').slice(0, 6)
  if (!props.gesperrt) emit('aendern', props.ein.map((x, i) => (i === feld.value ? el.value : x)))
}
function legen(b: number, h: number) { if (!props.gesperrt) emit('aendern', [String(b), String(h), props.ein[2]]) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }
const breite = computed(() => Number(props.ein[0] || 0)), hoehe = computed(() => Number(props.ein[1] || 0))

/* Das Bild zeigt den Winkel erst, wenn die Antwort feststeht */
const fertig = computed(() => !!props.gesperrt && props.marken.some((m) => m === 'richtig' || m === 'loesung'))
const umgelegt = ref(false)
const bild = computed(() => {
  if (s.value.art !== 'pZahl') return null
  const f = s.value.figur
  if (f.art === 'umlegen') return umlegenBild(f.n, umgelegt.value || fertig.value, f.quer)
  return f.weg ? wegBild(f.n, fertig.value) : winkelBild(f.n, fertig.value, fertig.value)
})
const teil = computed(() => (s.value.art === 'pZahl' && s.value.figur.art === 'umlegen' ? (s.value.figur.quer ? 'Reihe' : 'Spalte') : ''))
const bildName = computed(() => (s.value.art !== 'pZahl' ? '' : `Quadrat mit ${s.value.figur.n} Plättchen in jeder Reihe${umgelegt.value ? `, die orange ${teil.value} ist umgelegt` : ''}`))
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
    <div v-if="feld >= 0" class="pw-antwort">
      <label for="pw-zahl">{{ s.art === 'pQuadrat' ? (s.plaettchen ? 'In einer Reihe:' : 'Plättchen:') : s.art === 'pZahl' ? `${s.feld.name}:` : '' }}</label>
      <input id="pw-zahl" type="text" inputmode="numeric" autocomplete="off" :value="ein[feld]" :disabled="gesperrt" :class="marke(feld)" @input="zahl" />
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
.pw-antwort { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input { box-sizing: border-box; width: 5em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
input.pw-richtig { border-color: var(--aufg-richtig); }
input.pw-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
input.pw-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
