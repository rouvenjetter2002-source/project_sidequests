<script setup lang="ts">
/* Handlungen zu «Dezimalzahlen»: Zahl eintippen, Schokolade legen, Plättchen schieben und verteilen, Zahlen ordnen und mit Ziffernkarten legen. Die Regeln stehen in dezimalSpiel.ts. */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { DezimalSpiel, SpielMarke } from '../../api'
import { dez, LEGEN_MAX, liesT, nurDezimal } from '../../api/dezimalSpiel'
import DezimalFeld from './DezimalFeld.vue'
import DezimalFleck from './DezimalFleck.vue'
import DezimalFolge from './DezimalFolge.vue'
import DezimalHuegel from './DezimalHuegel.vue'
import DezimalLegen from './DezimalLegen.vue'
import DezimalSchoko from './DezimalSchoko.vue'
import DezimalSkala from './DezimalSkala.vue'
import DezimalTafel from './DezimalTafel.vue'
import DezimalWaehle from './DezimalWaehle.vue'
import DezimalZoom from './DezimalZoom.vue'
import NegativKarten from './NegativKarten.vue'
import TeilerZiffern from './TeilerZiffern.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ spiel: DezimalSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `dz-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? wert : x))) }
/** In diesem Feld steht die Zahl */
const feld = computed(() => (s.value.art === 'dZahl' || s.value.art === 'dZwischen' ? 0 : s.value.art === 'dSchieben' ? 3 : s.value.art === 'dFeld' && s.value.teile ? 1 : -1))
function zahl(e: Event) { const el = e.target as HTMLInputElement; el.value = nurDezimal(el.value); setze(feld.value, el.value) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }
/* Die Kugel rollt los, sobald die Aufgabe fertig ist */
const roll = ref(props.gesperrt ? 1 : 0)
let uhr = 0
watch(() => props.gesperrt, (fertig) => {
  cancelAnimationFrame(uhr)
  if (!fertig || s.value.art !== 'dZahl' || !s.value.huegel || matchMedia('(prefers-reduced-motion: reduce)').matches) { roll.value = fertig ? 1 : 0; return }
  let t0 = 0
  const schritt = (t: number) => { t0 ||= t; roll.value = Math.min(1, (t - t0) / 1100); if (roll.value < 1) uhr = requestAnimationFrame(schritt) }
  uhr = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(uhr))
function doppelt(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = nurDezimal(el.value); setze(i, el.value) }
/** Funkspruch: Die Stellentafel schreibt mit, was eingetippt ist */
const mit = computed(() => { const [ganz, rest = ''] = (props.ein[0] ?? '').split(/[.,]/); return [ganz, rest[0] ?? '', rest[1] ?? ''] })

/* ---------- Schokolade legen: antippen oder auf den Teller ziehen ---------- */
const TEILE = [{ name: 'Tafel', viele: 'Tafeln', b: 40, h: 40 }, { name: 'Reihe', viele: 'Reihen', b: 40, h: 8 }, { name: 'Stückchen', viele: 'Stückchen', b: 8, h: 8 }]
const da = (i: number) => Number(props.ein[i] || 0)
const lege = (i: number, n: number) => { const w = da(i) + n; if (w >= 0 && w <= LEGEN_MAX[i]) setze(i, String(w || '')) }
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (i, ziel) => { if (ziel === 'teller') lege(i, 1) } })
</script>

<template>
  <div class="dz" @keydown="taste">
    <template v-if="s.art === 'dZahl'">
      <DezimalSchoko v-if="s.schoko" :schoko="s.schoko" />
      <p v-else-if="s.ziffer" class="dz-gross" :aria-label="s.ziffer.text"><span v-for="(z, i) in s.ziffer.text" :key="i" :class="{ 'dz-farbig': i === s.ziffer.stelle }">{{ z }}</span></p>
      <DezimalHuegel v-else-if="s.huegel" v-bind="s.huegel" :zu="s.wert" :lauf="roll" />
      <DezimalSkala v-else-if="s.skala" :skala="s.skala" />
      <template v-else-if="s.funk">
        <svg viewBox="0 0 200 92" class="dz-funk" aria-hidden="true">
          <path d="M84 30V6" class="dz-antenne" /><rect x="70" y="28" width="60" height="60" rx="9" class="dz-geraet" /><rect x="79" y="37" width="42" height="16" rx="3" class="dz-schirm" />
          <circle v-for="i in 6" :key="i" :cx="86 + ((i - 1) % 3) * 14" :cy="65 + Math.floor((i - 1) / 3) * 12" r="3.5" class="dz-loch" />
          <path v-for="i in 3" :key="`w${i}`" :d="`M${58 - i * 14} ${44 - i * 7}q${-7 - i * 2} ${14 + i * 7} 0 ${28 + i * 14}M${142 + i * 14} ${44 - i * 7}q${7 + i * 2} ${14 + i * 7} 0 ${28 + i * 14}`" class="dz-welle" />
        </svg>
        <DezimalTafel :ziffern="mit" />
      </template>
    </template>

    <div v-else-if="s.art === 'dLegen'" class="dz-legen" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
      <div class="dz-teller" :class="[{ 'dz-ueber': zug?.aktiv && zug.ueber === 'teller' }, marken.find(Boolean) ? `dz-${marken.find(Boolean)}` : '']" data-ziel="teller"><DezimalSchoko :schoko="{ t: da(0), r: da(1), s: da(2) }" :tafeln="3" /></div>
      <div class="dz-teile">
        <div v-for="(t, i) in TEILE" :key="t.name" class="dz-teil">
          <button type="button" class="dz-vorrat" :disabled="gesperrt || da(i) >= LEGEN_MAX[i]" :aria-label="`${t.name} dazulegen`" @pointerdown="greif($event, i)" @click="getippt(() => lege(i, 1))">
            <svg viewBox="0 0 48 48" aria-hidden="true"><rect :x="24 - t.b / 2" :y="24 - t.h / 2" :width="t.b" :height="t.h" rx="1" class="dz-schoko" /><path v-if="t.b > 8" :d="`${Array.from({ length: 9 }, (_, k) => `M${8 + k * 4} ${24 - t.h / 2}v${t.h}`).join('')}${t.h > 8 ? Array.from({ length: 9 }, (_, k) => `M4 ${8 + k * 4}h40`).join('') : ''}`" class="dz-rille" /></svg>
            <span>{{ t.name }}</span>
          </button>
          <div class="dz-zaehler"><button type="button" class="dz-minus" :class="{ 'dz-weg': gesperrt }" :disabled="gesperrt || !da(i)" :aria-label="`${t.name} wegnehmen`" @click="lege(i, -1)">−</button><b :aria-label="`${da(i)} ${da(i) === 1 ? t.name : t.viele}`">{{ da(i) }}</b></div>
        </div>
      </div>
      <p class="dz-klein" :class="{ 'dz-weg': gesperrt }">Tippe ein Teil an oder ziehe es hinein. Mit − nimmst du eines weg.</p>
      <Teleport to="body"><div v-if="zug?.aktiv" class="dz-hand" data-thema="schueler" :style="handStil(zug)" aria-hidden="true"><i :style="{ width: `${TEILE[zug.teil].b}px`, height: `${TEILE[zug.teil].h}px` }" /></div></Teleport>
    </div>

    <NegativKarten v-else-if="s.art === 'dOrdnen'" :karten="s.texte ?? s.zahlen.map(dez)" reihe :plaetze="s.zahlen.map((_, i) => (i ? (i === ein.length - 1 ? 'die grösste' : '') : 'die kleinste'))" :ein="ein" :marken="marken.map((m) => (m ? `ns-${m}` : ''))" :gesperrt="gesperrt" hilfe="Tippe die Karten der Reihe nach an oder ziehe sie an ihren Platz." @aendern="(e) => emit('aendern', e)" />
    <DezimalFleck v-else-if="s.art === 'dFleck'" :spiel="s" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <TeilerZiffern v-else-if="s.art === 'dKarten'" :karten="s.ziffern" punkt :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <DezimalZoom v-else-if="s.art === 'dZwischen'" :a="s.a" :b="s.b" :marke="gesperrt ? liesT(ein[0]) : NaN" />
    <DezimalFolge v-else-if="s.art === 'dFolge'" :spiel="s" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />

    <DezimalWaehle v-else-if="s.art === 'dWaehle'" :karten="s.karten" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />
    <template v-else-if="s.art === 'dFeld'">
      <DezimalFeld :farbe="ein[0]" :marke="marken[0]" :malbar="!gesperrt" @malen="(f) => setze(0, f)" />
      <p class="dz-klein" :class="{ 'dz-weg': gesperrt }">Tippe Kästchen an oder fahre darüber.</p>
    </template>
    <div v-else-if="s.art === 'dProzent'" class="dz-doppelt">
      <div class="dz-antwort"><label for="dz-dezimal">Dezimalzahl:</label><input id="dz-dezimal" type="text" inputmode="decimal" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke(0)" @input="doppelt($event, 0)" /><span aria-hidden="true" /></div>
      <div class="dz-antwort"><label for="dz-prozent">Prozent:</label><input id="dz-prozent" type="text" inputmode="decimal" autocomplete="off" :value="ein[1]" :disabled="gesperrt" :class="marke(1)" @input="doppelt($event, 1)" /><span>%</span></div>
    </div>

    <DezimalLegen v-else :ein="ein" :marken="marken" :vorrat="s.art === 'dVerteilen' ? s.k : undefined" :gesperrt="gesperrt" @aendern="(e) => emit('aendern', e)" />

    <div v-if="feld >= 0" class="dz-antwort">
      <label for="dz-zahl">{{ s.art === 'dSchieben' ? 'Neue Zahl:' : s.art === 'dFeld' ? 'Dezimalzahl:' : 'Zahl:' }}</label>
      <input id="dz-zahl" type="text" inputmode="decimal" autocomplete="off" :value="ein[feld]" :disabled="gesperrt" :class="marke(feld)" @input="zahl" />
      <span v-if="s.art === 'dZahl' && s.einheit">{{ s.einheit }}</span>
    </div>
  </div>
</template>

<style scoped>
.dz { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.dz p { margin: 0; }
button { font: inherit; color: inherit; }
.dz-gross { font-size: 64px; font-weight: var(--gewicht-fett); line-height: 1.2; letter-spacing: 0.04em; }
.dz-farbig { color: var(--aufg-bild-orange); }
.dz-klein { text-align: center; font-size: var(--text-normal); }
.dz-funk { width: 200px; }
.dz-geraet { fill: var(--aufg-zweit-flaeche); stroke: var(--aufg-chip-rand); stroke-width: 3; }
.dz-schirm { fill: var(--aufg-bild-gruen); }
.dz-loch { fill: var(--aufg-chip-rand); }
.dz-antenne { stroke: var(--aufg-chip-rand); stroke-width: 6; stroke-linecap: round; }
.dz-welle { fill: none; stroke: var(--aufg-bild-blau); stroke-width: 3.5; stroke-linecap: round; }
.dz-legen { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.dz-teller { box-sizing: border-box; width: min(100%, 540px); padding: var(--abstand-3); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.dz-teller.dz-ueber { border-color: var(--aufg-gold-1); }
.dz-teile { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--abstand-3); width: min(100%, 420px); }
.dz-teil { display: flex; flex-direction: column; gap: var(--abstand-2); }
.dz-vorrat { display: flex; flex-direction: column; align-items: center; padding: var(--abstand-2) 0; font-size: var(--text-normal); font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.dz-vorrat:disabled { opacity: 0.6; }
.dz-vorrat svg { width: 48px; height: 48px; }
.dz-schoko { fill: var(--aufg-bild-schoko); stroke: var(--aufg-bild-schoko-kante); }
.dz-rille { fill: none; stroke: var(--aufg-bild-schoko-kante); stroke-width: 0.8; }
.dz-zaehler { display: flex; align-items: center; justify-content: center; gap: var(--abstand-3); }
.dz-zaehler b { min-width: 1.4em; text-align: center; }
.dz-minus { width: 48px; height: 44px; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.dz-minus:disabled { opacity: 0.4; }
.dz-weg { visibility: hidden; }
.dz-hand { position: fixed; left: 0; top: 0; z-index: 50; display: grid; place-items: center; width: 110px; height: 80px; pointer-events: none; }
.dz-hand i { display: block; background: var(--aufg-bild-schoko); border: 1px solid var(--aufg-bild-schoko-kante); }
.dz-antwort { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
.dz-doppelt { display: grid; gap: var(--abstand-3); }
.dz-doppelt .dz-antwort { display: grid; grid-template-columns: 7em auto 1em; }
.dz-doppelt label { text-align: right; }
input { box-sizing: border-box; width: 5em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.dz-richtig { border-color: var(--aufg-richtig); }
.dz-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.dz-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
