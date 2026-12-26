<script setup lang="ts">
/* Handlungen zu «Gleichungen»: Zahl eintippen, Gewichte auf die Waage legen oder verschieben, Schlüssel wählen, Gleichungen ankreuzen, Zahlen ausprobieren, Schritte legen, Dominosteine anlegen. Die Regeln stehen in gleichungSpiel.ts. */
import { computed } from 'vue'
import type { GleichungSpiel, SpielMarke } from '../../api'
import { ANZAHL_G, einsetzen, nurDezimalG, nurZiffernG, summe, waageStand, zeigZahl } from '../../api/gleichungSpiel'
import GleichungBand from './GleichungBand.vue'
import GleichungDomino from './GleichungDomino.vue'
import GleichungMurmeln from './GleichungMurmeln.vue'
import GleichungProbe from './GleichungProbe.vue'
import GleichungSchloss from './GleichungSchloss.vue'
import GleichungTabelle, { type TabellenZeile } from './GleichungTabelle.vue'
import GleichungWeg from './GleichungWeg.vue'
import GleichungWaage, { type WaageDing } from './GleichungWaage.vue'

const props = defineProps<{ spiel: GleichungSpiel; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]]; pruefen: [] }>()
const s = computed(() => props.spiel)
const geprueft = computed(() => props.marken.some(Boolean))
const marke = computed(() => (props.marken[0] ? `gl-${props.marken[0]}` : ''))
/** Erst wenn die Aufgabe gelöst ist, steht der Wert auch im Bild */
const geloest = computed(() => props.marken[0] === 'richtig' || props.marken[0] === 'loesung')
const teile = computed(() => (s.value.art === 'gZahl' && s.value.rechnung ? s.value.rechnung.split('□') : null))
function zahl(e: Event) { const el = e.target as HTMLInputElement; el.value = nurZiffernG(el.value); if (!props.gesperrt) emit('aendern', [el.value]) }
function dezimal(e: Event, i: number) { const el = e.target as HTMLInputElement; el.value = nurDezimalG(el.value); if (!props.gesperrt) emit('aendern', props.ein.map((x, k) => (k === i ? el.value : x))) }
function taste(e: KeyboardEvent) { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); emit('pruefen') } }

/* ---------- Waage ---------- */
const dinge = computed((): WaageDing[] => {
  const x = s.value, ein = props.ein
  const fest = (l: number[], seite: 'l' | 'r') => l.map((g, i): WaageDing => ({ id: `${seite}${i}`, text: String(g), seite }))
  if (x.art === 'gZahl') return x.waage ? [...fest(x.waage.links, 'l'), ...fest(x.waage.rechts, 'r'), { id: 'x', text: ein[0] || '?', seite: 'r', gesucht: true, marke: props.marken[0] }] : []
  if (x.art === 'gLegen') return [...fest(x.links, 'l'), ...fest(x.rechts, 'r'), ...x.auswahl.map((g, i): WaageDing => ({ id: String(i), text: String(g), seite: ein[i] ? 'r' : 'regal', wahl: true, marke: props.marken[i] }))]
  if (x.art !== 'gSchieben') return []
  return [...fest(x.rechts, 'r'), ...x.links.map((g, i): WaageDing => ({ id: String(i), text: String(g), seite: ein[i] ? 'r' : 'l', wahl: true, marke: props.marken[i] }))]
})
const neigung = computed(() => {
  const x = s.value
  if (!geprueft.value) return null
  if (x.art === 'gZahl') return x.waage ? summe(x.waage.links) - summe(x.waage.rechts) - Number(props.ein[0] || 0) : null
  if (x.art !== 'gLegen' && x.art !== 'gSchieben') return null
  const w = waageStand(x, props.ein)
  return summe(w.links) - summe(w.rechts)
})
function tippe(id: string) {
  const x = s.value, i = Number(id)
  if (props.gesperrt) return
  if (x.art === 'gSchieben') emit('aendern', props.ein.map((e, k) => (k === i && !e ? 'x' : '')))
  else if (x.art === 'gKreuz' || props.ein[i] || props.ein.filter(Boolean).length < ANZAHL_G.gLegen) emit('aendern', props.ein.map((e, k) => (k === i ? (e ? '' : 'x') : e)))
}
/* ---------- Tabelle mit zwei Termen ---------- */
const zeilen = computed((): TabellenZeile[] => {
  const t = s.value.art === 'gZahl' ? s.value.tabelle : undefined
  if (!t) return []
  const zeile = (x: number): TabellenZeile => ({ x: String(x), l: zeigZahl(einsetzen(t.terme[0], x)), r: zeigZahl(einsetzen(t.terme[1], x)) })
  return [...t.zeilen.map(zeile), geloest.value ? { ...zeile(Number(props.ein[0])), gut: true } : { x: '?', l: '…', r: '…', neu: true }]
})
</script>

<template>
  <div class="gl" @keydown="taste">
    <template v-if="s.art === 'gZahl'">
      <GleichungWaage v-if="s.waage" :dinge="dinge" :neigung="neigung" gesperrt />
      <GleichungMurmeln v-else-if="s.murmeln" :reihen="[{ k: s.murmeln.k, lose: 0 }]" :ganz="s.murmeln.ganz" :offen="s.wert" :los="geloest" />
      <GleichungBand v-else-if="s.band" :zeilen="s.band.zeilen" :zusammen="s.band.zusammen" :wert="geloest ? s.wert : undefined" />
      <GleichungTabelle v-else-if="s.tabelle?.zeilen.length" :terme="s.tabelle.terme" :zeilen="zeilen" />
      <p v-if="teile" class="gl-rechnung"><span>{{ teile[0] }}</span><input type="text" inputmode="numeric" autocomplete="off" :aria-label="s.name" :value="ein[0]" :disabled="gesperrt" :class="marke" @input="zahl" /><span>{{ teile[1] }}</span></p>
      <div v-else class="gl-antwort">
        <label for="gl-zahl">{{ s.name }}:</label>
        <input id="gl-zahl" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke" @input="zahl" />
        <span v-if="s.einheit">{{ s.einheit }}</span>
      </div>
    </template>
    <GleichungSchloss v-else-if="s.art === 'gSchloss'" :links="s.links" :rechts="s.rechts" :schluessel="s.schluessel" :wahl="ein[0]" :marke="marken[0]" :gesperrt="gesperrt" :offen="geloest" @waehle="emit('aendern', [$event])" />
    <GleichungProbe v-else-if="s.art === 'gProbe'" :term="s.term" :ziel="s.ziel" :start="s.start" :ein="ein" :marke="marken[0]" :gesperrt="gesperrt" @aendern="emit('aendern', $event)" />
    <GleichungWeg v-else-if="s.art === 'gWeg'" :spiel="s" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="emit('aendern', $event)" />
    <GleichungDomino v-else-if="s.art === 'gDomino'" :gleichungen="s.gleichungen" :steine="s.steine" :ein="ein" :marken="marken" :gesperrt="gesperrt" @aendern="emit('aendern', $event)" />
    <div v-else-if="s.art === 'gZahlen'" class="gl-mehrere">
      <div v-for="(g, i) in s.gleichungen" :key="g" class="gl-stein">
        <label :for="`gl-x${i}`">{{ g }}</label>
        <span>x = <input :id="`gl-x${i}`" type="text" inputmode="decimal" autocomplete="off" :value="ein[i]" :disabled="gesperrt" :class="marken[i] ? `gl-${marken[i]}` : ''" @input="dezimal($event, i)" /></span>
      </div>
    </div>
    <div v-else-if="s.art === 'gKreuz'" class="gl-kreuze">
      <button v-for="(g, i) in s.gleichungen" :key="g" type="button" role="checkbox" class="gl-kreuz" :class="[{ 'gl-an': ein[i] }, marken[i] ? `gl-${marken[i]}` : '']" :aria-checked="!!ein[i]" :disabled="gesperrt" @click="tippe(String(i))"><span class="gl-kasten" aria-hidden="true">{{ ein[i] ? '✓' : '' }}</span>{{ g }}</button>
    </div>
    <template v-else>
      <GleichungWaage :dinge="dinge" :neigung="neigung" :regal="s.art === 'gLegen'" :gesperrt="gesperrt" @tippe="tippe" />
      <p class="gl-klein" :class="{ 'gl-weg': gesperrt }">{{ s.art === 'gLegen' ? 'Tippe zwei Gewichte an oder ziehe sie auf die Waage. Nochmals antippen nimmt sie weg.' : 'Tippe links ein Gewicht an oder ziehe es nach rechts. Nochmals antippen legt es zurück.' }}</p>
    </template>
  </div>
</template>

<style scoped>
.gl { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; container-type: inline-size; color: var(--aufg-frage-text); font-size: var(--spiel-geschichte); }
.gl p { margin: 0; }
.gl-klein { text-align: center; font-size: var(--text-normal); }
.gl-weg { visibility: hidden; }
.gl-rechnung { display: flex; align-items: center; justify-content: center; gap: 0.3em; font-size: clamp(20px, 6.2cqw, 36px); font-weight: var(--gewicht-fett); white-space: pre; }
.gl-antwort { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input { box-sizing: border-box; width: 5em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
.gl-rechnung input { width: 2.7em; height: 1.8em; }
.gl-mehrere { display: flex; flex-direction: column; gap: var(--abstand-3); width: min(100%, 440px); }
.gl-stein { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); align-items: center; font-weight: var(--gewicht-fett); text-align: center; background: var(--aufg-bild-schoko-kante); border: var(--linie-aktiv) solid var(--aufg-bild-gelb); border-radius: var(--radius-klein); }
.gl-stein > span { padding: var(--abstand-2); white-space: nowrap; border-left: 2px solid var(--aufg-bild-gelb); }
.gl-stein input { width: 4em; }
.gl-kreuze { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: var(--abstand-3); width: min(100%, 600px); }
.gl-kreuz { display: flex; align-items: center; gap: var(--abstand-3); min-height: 3em; padding: var(--abstand-2) var(--abstand-3); font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); cursor: pointer; }
.gl-kreuz:disabled { cursor: default; }
.gl-kasten { flex: none; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; width: 1.6em; height: 1.6em; line-height: 1; border: var(--linie-aktiv) solid currentColor; border-radius: var(--radius-klein); }
.gl-an { border-color: var(--aufg-gold-rand); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gl-richtig { border-color: var(--aufg-richtig); }
.gl-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gl-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
