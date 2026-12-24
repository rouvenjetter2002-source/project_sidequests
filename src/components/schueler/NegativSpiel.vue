<script setup lang="ts">
/* Handlungen zu «Negative Zahlen»: Thermometer einstellen, Zahlen mit Vorzeichen eintippen, die Null antippen, Kärtchen aufhängen, den Frosch ablesen,
   Zahlen ordnen und bauen, passende Zahlen antippen, den Frosch spiegeln.
   Die Regeln stehen in negativSpiel.ts. */
import { computed, ref } from 'vue'
import type { NegativSpiel, SpielMarke } from '../../api'
import { auswahlZahlen, liesGanz, mz, nurGanz } from '../../api/negativSpiel'
import NegativKarten from './NegativKarten.vue'
import NegativLeine from './NegativLeine.vue'
import NegativSkala from './NegativSkala.vue'
import NegativSpiegel from './NegativSpiegel.vue'
import NegativStrahl from './NegativStrahl.vue'
import NegativThermometer from './NegativThermometer.vue'
import VorzeichenKnopf from './VorzeichenKnopf.vue'
import { handStil, useZiehen } from './ziehen'

const props = defineProps<{ spiel: NegativSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const marke = (i: number) => (props.marken[i] ? `ns-${props.marken[i]}` : '')
const setze = (i: number, wert: string) => emit('aendern', props.ein.map((x, k) => (k === i ? wert : x)))
function zahl(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = nurGanz(el.value); setze(i, el.value) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }

/* ---------- Zahlenfelder ---------- */
const felder = computed(() => (s.value.art === 'nZahlen' ? s.value.felder : s.value.art === 'nPaar' ? [{ name: 'Erste Zahl', einheit: '' }, { name: 'Zweite Zahl', einheit: '' }] : s.value.art === 'nFrosch' ? [{ name: 'Zahl', einheit: '' }] : []))
/* ---------- Thermometer: Vor dem ersten Ziehen steht die Säule irgendwo ---------- */
const temperatur = computed(() => (s.value.art === 'nThermometer' ? (props.ein[0] ? liesGanz(props.ein[0]) : s.value.start) : 0))
const grad = (v: number) => { if (props.gesperrt || s.value.art !== 'nThermometer') return; const w = mz(Math.min(s.value.bis, Math.max(s.value.von, v))); if (w !== props.ein[0]) setze(0, w) }

/* ---------- Kärtchen: ziehen, oder zuerst das Kärtchen und dann den Haken antippen ---------- */
const gewaehlt = ref<number | null>(null)
const karten = computed(() => (s.value.art === 'nHaengen' ? s.value.karten : []))
const haengt = computed(() => Object.fromEntries(karten.value.flatMap((k, i) => (props.ein[i] ? [[liesGanz(props.ein[i]), k]] : []))) as Record<number, number>)
const hakenMarken = computed(() => Object.fromEntries(karten.value.flatMap((_, i) => (props.ein[i] ? [[liesGanz(props.ein[i]), marke(i)]] : []))) as Record<number, string>)
const { zug, greif, schieb, lassLos, getippt } = useZiehen<number>({ darf: () => !props.gesperrt, fallen: (k, ziel) => (ziel === null ? nimm(k) : haenge(k, Number(ziel))) })
const nr = (k: number) => karten.value.indexOf(k)
function nimm(k: number) { if (props.gesperrt) return; gewaehlt.value = null; if (props.ein[nr(k)]) setze(nr(k), '') }
/** Hängt dort schon ein Kärtchen, tauschen die zwei ihren Platz */
function haenge(k: number, h: number) {
  if (props.gesperrt) return
  const ort = mz(h), alt = props.ein[nr(k)]
  gewaehlt.value = null
  emit('aendern', props.ein.map((x, i) => (i === nr(k) ? ort : x === ort ? alt : x)))
}
function tippHaken(h: number) { if (gewaehlt.value !== null) haenge(gewaehlt.value, h) }
/** Ein hängendes Kärtchen antippen: Das gewählte kommt an seinen Platz, sonst fällt es wieder herunter */
function tippHaengend(k: number) { if (gewaehlt.value !== null) haenge(gewaehlt.value, liesGanz(props.ein[nr(k)])); else nimm(k) }
</script>

<template>
  <div class="ns" @keydown="taste" @pointermove="schieb" @pointerup="lassLos" @pointercancel="lassLos">
    <template v-if="s.art === 'nThermometer'">
      <div class="ns-thermo">
        <NegativThermometer :von="s.von" :bis="s.bis" :jede="s.jede" :wert="temperatur" :lebt="!gesperrt" :marke="marke(0)" @setze="grad" />
        <div class="ns-stufen" :class="{ 'ns-unsichtbar': gesperrt }">
          <button type="button" class="ns-knopf" :disabled="gesperrt" aria-label="Einen Strich nach oben" @click="grad(temperatur + 1)">▲</button>
          <button type="button" class="ns-knopf" :disabled="gesperrt" aria-label="Einen Strich nach unten" @click="grad(temperatur - 1)">▼</button>
        </div>
      </div>
      <p class="ns-klein" :class="{ 'ns-unsichtbar': gesperrt }">Ziehe die Säule. Mit den Pfeilen geht es Strich für Strich.</p>
    </template>

    <template v-else-if="s.art === 'nTippen'">
      <NegativSkala :szene="s.szene" :zeilen="s.zeilen" :waehlbar="!gesperrt" :gewaehlt="ein[0] ? Number(ein[0]) : undefined" :marke="marke(0)" :null="gesperrt ? s.richtig : undefined" @waehle="(i) => setze(0, String(i))" />
    </template>

    <template v-else-if="s.art === 'nHaengen'">
      <div class="ns-vorrat" role="group" aria-label="Kärtchen">
        <button v-for="(k, i) in s.karten" :key="k" type="button" class="ns-karte" :class="{ 'ns-karte--an': gewaehlt === k, 'ns-unsichtbar': !!ein[i] || (zug?.aktiv && zug.teil === k) }" :disabled="gesperrt || !!ein[i]" :aria-pressed="gewaehlt === k" @pointerdown="greif($event, k)" @click="getippt(() => { gewaehlt = gewaehlt === k ? null : k })">{{ mz(k) }}</button>
      </div>
      <NegativLeine :von="s.von" :bis="s.bis" :schritt="s.schritt" :da="s.da" :haengt="haengt" :marken="hakenMarken" :lebt="!gesperrt" :ueber="zug?.aktiv ? zug.ueber : null" @haken="tippHaken" @greif="greif" @karte="(k) => getippt(() => tippHaengend(k))" />
      <p class="ns-klein" :class="{ 'ns-unsichtbar': gesperrt }">Ziehe jedes Kärtchen an einen Haken. Oder tippe zuerst das Kärtchen und dann den Haken an.</p>
      <Teleport to="body"><div v-if="zug?.aktiv" data-thema="schueler" class="ns-karte ns-geist" :style="handStil(zug, 0)" aria-hidden="true">{{ mz(zug.teil) }}</div></Teleport>
    </template>

    <NegativKarten
      v-else-if="s.art === 'nOrdnen'" :karten="s.karten.map(mz)" einheit="°C" :plaetze="s.karten.map((_, i, l) => (i === 0 ? 'am kältesten' : i === l.length - 1 ? 'am wärmsten' : ''))" :ein="ein" :marken="marken.map((_, i) => marke(i))" :gesperrt="gesperrt"
      hilfe="Tippe die Karten der Reihe nach an oder ziehe sie an ihren Platz." @aendern="(e) => emit('aendern', e)"
    />
    <NegativKarten
      v-else-if="s.art === 'nBauen'" :karten="['−', ...s.ziffern.map(String)]" :plaetze="['Vorzeichen', 'Zehner', 'Einer']" :ein="ein" :marken="marken.map((_, i) => marke(i))" :gesperrt="gesperrt" vorzeichen
      hilfe="Tippe die Karten an oder ziehe sie. Die Minuskarte darf liegen bleiben." @aendern="(e) => emit('aendern', e)"
    />

    <div v-else-if="s.art === 'nAuswahl'" class="ns-auswahl" role="group" aria-label="Zahlen zur Auswahl">
      <button v-for="(n, i) in auswahlZahlen(s)" :key="n" type="button" class="ns-zahl" :class="[{ 'ns-zahl--an': ein[i] }, marke(i)]" :disabled="gesperrt" :aria-pressed="!!ein[i]" @click="setze(i, ein[i] ? '' : 'x')">{{ mz(n) }}</button>
    </div>

    <NegativSpiegel v-else-if="s.art === 'nSpiegel'" :von="s.von" :bis="s.bis" :sitzt="s.sitzt" :wert="ein[0] ? liesGanz(ein[0]) : null" :lebt="!gesperrt" :marke="marke(0)" @setze="(w) => setze(0, mz(w))" />

    <template v-else>
      <NegativSkala v-if="s.art === 'nZahlen' && s.szene" :szene="s.szene" masse />
      <NegativStrahl v-if="s.art === 'nZahlen' && s.strahl" :von="s.strahl.von" :bis="s.strahl.bis" :strich="1" :schrift="s.strahl.schrift" alt="Zahlenstrahl" flach />
      <NegativStrahl v-if="s.art === 'nFrosch'" :von="s.strich ? s.von : s.von - (s.bis - s.von) * 0.06" :bis="s.strich ? s.bis : s.bis + (s.bis - s.von) * 0.06" :strich="s.strich" :schrift="s.schrift" :froesche="[{ x: s.wert }]" flach />
      <div class="ns-zahlen" :class="{ 'ns-zahlen--zwei': felder.length > 1 }">
        <div v-for="(f, i) in felder" :key="f.name" class="ns-antwort">
          <label :for="`ns-feld-${i}`">{{ f.name }}:</label>
          <VorzeichenKnopf :model-value="ein[i] ?? ''" :name="f.name" :gesperrt="gesperrt" @update:model-value="(w) => setze(i, w)" />
          <input :id="`ns-feld-${i}`" type="text" inputmode="numeric" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marke(i)" @input="zahl($event, i)" /><span>{{ f.einheit }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.ns { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.ns p { margin: 0; }
button { font: inherit; color: inherit; }
.ns-klein { text-align: center; font-size: var(--text-normal); color: var(--aufg-text-klein); }
.ns-unsichtbar { visibility: hidden; }
.ns-thermo { display: flex; align-items: center; justify-content: center; gap: var(--abstand-4); width: min(100%, 360px); }
.ns-stufen { display: flex; flex-direction: column; gap: var(--abstand-4); }
.ns-knopf { min-width: 52px; min-height: 52px; background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.ns-zahlen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.ns-antwort { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input {
  box-sizing: border-box; width: 4em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit;
  background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein);
}
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.ns-auswahl { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); max-width: 640px; }
.ns-zahl { min-width: 56px; min-height: 56px; padding: 0 var(--abstand-2); font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border: var(--linie-mittel) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.ns-zahl:disabled { opacity: 1; }
.ns-zahl--an { background: var(--aufg-antwort-a-kante); border-color: var(--aufg-antwort-a-1); }
.ns-zahl.ns-richtig { border-color: var(--aufg-richtig); }
.ns-zahl.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.ns-zahl.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
.ns-vorrat { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3); }
.ns-karte { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 64px; height: 64px; font-size: 22px; font-weight: var(--gewicht-fett); color: var(--aufg-frage-text); background: var(--aufg-antwort-a-kante); border: var(--linie-mittel) solid var(--aufg-antwort-a-1); border-radius: var(--radius-klein); touch-action: none; user-select: none; -webkit-user-select: none; }
.ns-karte:not(:disabled) { cursor: grab; }
.ns-karte--an { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: 2px; }
.ns-geist { position: fixed; left: 0; top: 0; z-index: var(--ebene-hand); pointer-events: none; }
input.ns-richtig { border-color: var(--aufg-richtig); }
input.ns-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
input.ns-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@media (max-width: 600px) { .ns-zahlen--zwei { flex-direction: column; align-items: center; } .ns-zahlen--zwei .ns-antwort { flex-wrap: nowrap; } }
/* Untereinander stehen die Felder genau übereinander */
@media (max-width: 600px) { .ns-zahlen--zwei label { min-width: 6.5em; text-align: right; } }
</style>
