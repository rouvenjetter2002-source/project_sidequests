<script setup lang="ts">
/* Schritte legen und x eintippen: Taschenrechner, Pfeilkette, Socken und Schuhe, Liste (Regeln: «gWeg» in gleichungSpiel.ts). */
import { computed } from 'vue'
import type { GleichungSpiel, SpielMarke } from '../../api'
import { gegen, nurZiffernG, schritt, zeigZahl } from '../../api/gleichungSpiel'
import GleichungKette, { type KettenPfeil } from './GleichungKette.vue'
import GleichungSchuhe from './GleichungSchuhe.vue'

const props = defineProps<{ spiel: Extract<GleichungSpiel, { art: 'gWeg' }>; ein: string[]; marken: SpielMarke[]; gesperrt?: boolean }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const n = computed(() => props.spiel.plaetze.length)
const ziel = computed(() => Number(props.spiel.gleichung.split(' = ')[1]))
/** Bei der gezeigten Lösung tragen nur die korrigierten Felder eine Marke */
const geloest = computed(() => props.marken.includes('loesung') || (props.marken.length > 0 && props.marken.every((m) => m === 'richtig')))
const FARBEN = ['', 'wahlknopf--b', 'wahlknopf--c', 'wahlknopf--d']
const setze = (i: number, t: string) => { if (!props.gesperrt) emit('aendern', props.ein.map((e, k) => (k === i ? t : e))) }
/** Karte antippen: Sie kommt ins erste leere Feld, nochmals antippen nimmt sie weg. Bei einem Feld wird getauscht */
function tippe(k: string) {
  const da = props.ein.slice(0, n.value).indexOf(k)
  if (n.value === 1) return setze(0, k)
  if (da >= 0) return setze(da, '')
  const frei = props.ein.slice(0, n.value).indexOf('')
  if (frei >= 0) setze(frei, k)
}
function zahl(e: Event) { const el = e.target as HTMLInputElement; el.value = nurZiffernG(el.value); setze(n.value, el.value) }

/* ---------- Pfeilkette ---------- */
const platz = (i: number): KettenPfeil => ({ text: props.ein[i], platz: i, marke: props.marken[i] })
const oben = computed(() => props.spiel.hin.map((op, i): KettenPfeil => (props.spiel.zeig === 'hin' ? platz(i) : { text: op })))
const unten = computed(() => props.spiel.hin.map((op, i, l): KettenPfeil => (props.spiel.zeig === 'hin' ? { text: gegen(op), zu: !geloest.value } : platz(l.length - 1 - i))))
const werte = computed(() => (geloest.value ? [String(props.spiel.wert), zeigZahl(schritt(props.spiel.wert, props.spiel.hin[0])), String(ziel.value)] : ['x', '', String(ziel.value)]))
</script>

<template>
  <div class="gw">
    <div v-if="spiel.zeig === 'taste'" class="gw-rechner">
      <div class="gw-anzeige"><span>{{ spiel.gleichung }}</span><span class="gw-zwei">{{ geloest ? `x = ${ziel} ${ein[0]}` : ein[0] ? `Taste ${ein[0]}` : '' }}</span></div>
      <div class="gw-tasten wahlgruppe" role="group" aria-label="Tasten">
        <button v-for="(k, i) in spiel.karten" :key="k" type="button" class="wahlknopf gw-wahl" :class="[FARBEN[i], { 'wahlknopf--an': ein[0] === k }, ein[0] === k && marken[0] ? `gw-m-${marken[0]}` : '']" :aria-pressed="ein[0] === k" :disabled="gesperrt" @click="tippe(k)">{{ k }}</button>
      </div>
    </div>
    <template v-else-if="spiel.zeig === 'schuhe'">
      <GleichungSchuhe />
      <div class="gw-paar wahlgruppe" role="group" aria-label="Schritte">
        <button v-for="(k, i) in spiel.karten" :key="k" type="button" class="wahlknopf gw-wahl" :class="[FARBEN[i], { 'wahlknopf--an': ein[0] === k }, ein[0] === k && marken[0] ? `gw-m-${marken[0]}` : '']" :aria-pressed="ein[0] === k" :disabled="gesperrt" @click="tippe(k)">{{ k }}</button>
      </div>
    </template>
    <template v-else>
      <GleichungKette v-if="spiel.zeig !== 'liste'" :werte="werte" :oben="oben" :unten="unten" :gesperrt="gesperrt" @nimm="setze($event, '')" />
      <div v-else class="gw-liste">
        <template v-for="i in n" :key="i"><span v-if="i > 1">dann</span><button type="button" class="gw-karte gw-platz" :class="[{ 'gw-voll': ein[i - 1] }, marken[i - 1] ? `gw-${marken[i - 1]}` : '']" :disabled="gesperrt || !ein[i - 1]" :aria-label="ein[i - 1] ? `Schritt ${i}: ${ein[i - 1]}, wegnehmen` : `Schritt ${i}, leer`" @click="setze(i - 1, '')">{{ ein[i - 1] || `${i}.` }}</button></template>
      </div>
      <div class="gw-karten" role="group" aria-label="Karten"><button v-for="k in spiel.karten" :key="k" type="button" class="gw-karte" :class="{ 'gw-weg': ein.slice(0, n).includes(k) }" :aria-pressed="ein.slice(0, n).includes(k)" :disabled="gesperrt" @click="tippe(k)">{{ k }}</button></div>
      <p class="gw-klein" :class="{ 'gw-aus': gesperrt }">Tippe zwei Karten an. Nochmals antippen nimmt sie wieder weg.</p>
    </template>
    <div class="gw-antwort"><label for="gw-zahl">x =</label><input id="gw-zahl" type="text" inputmode="numeric" autocomplete="off" :value="ein[n]" :disabled="gesperrt" :class="marken[n] ? `gw-${marken[n]}` : ''" @input="zahl" /></div>
  </div>
</template>

<style scoped>
.gw { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: 100%; }
.gw p { margin: 0; }
.gw-rechner { box-sizing: border-box; display: flex; flex-direction: column; gap: var(--abstand-3); width: min(100%, 320px); padding: var(--abstand-3); background: var(--aufg-bild-schoko-kante); border: var(--linie-aktiv) solid var(--aufg-bild-gelb); border-radius: var(--radius-gross); }
.gw-anzeige { display: flex; flex-direction: column; align-items: flex-end; padding: var(--abstand-2) var(--abstand-3); font-size: 28px; font-weight: var(--gewicht-fett); background: var(--aufg-zweit-flaeche); border-radius: var(--radius-klein); }
.gw-zwei { min-height: 1.4em; font-size: 20px; color: var(--aufg-bild-gelb); }
.gw-tasten, .gw-paar { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--abstand-3); width: 100%; }
.gw-paar { width: min(100%, 320px); }
.gw-wahl { justify-content: center; min-height: 54px; font-size: 24px; text-align: center; }
.gw-liste { display: flex; align-items: center; gap: var(--abstand-3); }
.gw-karten { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--abstand-2); width: min(100%, 400px); }
.gw-karte { box-sizing: border-box; min-width: 64px; height: 50px; padding: 0; font: inherit; font-size: 22px; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); cursor: pointer; }
.gw-karte:disabled { cursor: default; }
.gw-platz { min-width: 84px; border: var(--linie-aktiv) dashed var(--aufg-chip-rand); }
.gw-platz:disabled { opacity: 1; }
.gw-voll { border-style: solid; border-color: var(--aufg-gold-rand); }
.gw-weg { opacity: 0.35; }
.gw-klein { text-align: center; font-size: var(--text-normal); }
.gw-aus { visibility: hidden; }
.gw-antwort { display: flex; align-items: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
input { box-sizing: border-box; width: 5em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gw-richtig { border-color: var(--aufg-richtig); border-style: solid; }
.gw-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); border-style: solid; }
.gw-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
</style>
