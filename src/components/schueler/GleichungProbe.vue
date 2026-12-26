<script setup lang="ts">
/* Zahlen ausprobieren: Jeder Versuch steht mit Ergebnis und Pfeil in der Tabelle. Darunter kommt die Antwort.
   Eingaben («ein»): zuerst die Antwort, dann die Probeversuche. */
import { computed, ref, watch } from 'vue'
import { einsetzen, nurZiffernG, VERSUCHE_G, zeigZahl } from '../../api/gleichungSpiel'

const props = defineProps<{ term: string; ziel: number; start?: number; ein: string[]; marke?: string; gesperrt?: boolean; }>()
const emit = defineEmits<{ aendern: [ein: string[]] }>()
const entwurf = ref('')
const versuche = ref<number[]>([])
/* Zeigt die Seite am Schluss die Lösung, bleiben die eigenen Versuche stehen */
watch(() => props.ein, (e) => { if (!props.gesperrt || e.slice(1).some(Boolean)) versuche.value = e.slice(1).filter(Boolean).map(Number) }, { immediate: true })
const zeile = (x: number) => { const w = einsetzen(props.term, x); return { x: String(x), w: zeigZahl(w), art: w > props.ziel ? 'hoch' : w < props.ziel ? 'tief' : 'genau' } }
/** Alle Zeilen sind von Anfang an da, damit nichts springt */
const zeilen = computed(() => {
  const da = [...(props.start === undefined ? [] : [props.start]), ...versuche.value].map(zeile)
  return Array.from({ length: VERSUCHE_G + (props.start === undefined ? 0 : 1) }, (_, i) => da[i] ?? { x: '', w: '', art: '' })
})
const uebrig = computed(() => VERSUCHE_G - versuche.value.length)
const ZEICHEN: Record<string, string> = { hoch: '↑ zu hoch', tief: '↓ zu tief', genau: '✓ genau' }
function tippe(e: Event) { const el = e.target as HTMLInputElement; el.value = nurZiffernG(el.value); entwurf.value = el.value }
function antwort(e: Event) { const el = e.target as HTMLInputElement; el.value = nurZiffernG(el.value); if (!props.gesperrt) emit('aendern', [el.value, ...props.ein.slice(1)]) }
function probiere() {
  if (props.gesperrt || !entwurf.value || !uebrig.value) return
  const neu = [...props.ein]
  neu[neu.indexOf('', 1)] = String(Number(entwurf.value))
  entwurf.value = ''
  emit('aendern', neu)
}
</script>

<template>
  <div class="gp">
    <div class="gp-reihe">
      <label for="gp-probe">Probiere x =</label>
      <input id="gp-probe" type="text" inputmode="numeric" autocomplete="off" :value="entwurf" :disabled="gesperrt || !uebrig" @input="tippe" @keydown.enter.stop.prevent="probiere" />
      <button type="button" class="gp-knopf" :disabled="gesperrt || !entwurf || !uebrig" @click="probiere">Ausprobieren</button>
    </div>
    <table class="gp-tabelle">
      <thead><tr><th scope="col">x</th><th scope="col">{{ term }}</th><th scope="col">Ziel: {{ zeigZahl(ziel) }}</th></tr></thead>
      <tbody aria-live="polite"><tr v-for="(z, i) in zeilen" :key="i"><td>{{ z.x }}</td><td>{{ z.w }}</td><td><span v-if="z.art" class="gp-pfeil" :class="`gp-${z.art}`">{{ ZEICHEN[z.art] }}</span></td></tr></tbody>
    </table>
    <p class="gp-klein" :class="{ 'gp-weg': gesperrt }">{{ uebrig === 1 ? 'Noch 1 Probeversuch.' : uebrig ? `Noch ${uebrig} Probeversuche.` : 'Keine Probeversuche mehr. Was sagen dir die Pfeile?' }}</p>
    <div class="gp-reihe gp-antwort">
      <label for="gl-zahl">Lösung: x =</label>
      <input id="gl-zahl" type="text" inputmode="numeric" autocomplete="off" :value="ein[0]" :disabled="gesperrt" :class="marke ? `gp-m-${marke}` : ''" @input="antwort" />
    </div>
  </div>
</template>

<style scoped>
.gp { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.gp p { margin: 0; }
.gp-reihe { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); font-weight: var(--gewicht-fett); }
.gp-knopf { min-height: 2.3em; padding: 0 var(--abstand-2); font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); cursor: pointer; }
.gp-knopf:disabled { opacity: 0.45; cursor: default; }
input { box-sizing: border-box; width: 3.3em; height: 2.3em; padding: 0; text-align: center; font: inherit; font-weight: var(--gewicht-fett); color: inherit; background: var(--aufg-zweit-flaeche); border: var(--linie-aktiv) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.gp-antwort input { border-color: var(--aufg-gold-rand); }
input:focus { outline: var(--linie-aktiv) solid var(--aufg-gold-1); outline-offset: var(--fokus-abstand); }
input:disabled { opacity: 1; -webkit-text-fill-color: currentColor; }
.gp-tabelle { width: min(100%, 440px); table-layout: fixed; border-collapse: separate; border-spacing: 0; overflow: hidden; text-align: center; font-weight: var(--gewicht-fett); border: var(--linie-aktiv) solid var(--aufg-chip-rand); border-radius: var(--radius-klein); }
.gp-tabelle th, .gp-tabelle td { box-sizing: border-box; height: 2em; padding: 0 var(--abstand-1); white-space: nowrap; }
.gp-tabelle th { background: var(--aufg-zweit-flaeche); }
.gp-tabelle td { border-top: 1px solid var(--aufg-chip-rand); }
.gp-tabelle tr > :first-child { width: 20%; color: var(--aufg-bild-gelb); }
.gp-pfeil { display: inline-block; animation: gp-da 0.35s ease-out; }
.gp-hoch { color: var(--aufg-bild-orange); }
.gp-tief { color: var(--aufg-bild-gelb); }
.gp-genau { color: var(--aufg-richtig-ring); }
.gp-weg { visibility: hidden; }
.gp-klein { text-align: center; font-size: var(--text-normal); }
.gp-antwort .gp-m-richtig { border-color: var(--aufg-richtig); }
.gp-antwort .gp-m-fast { border-color: var(--aufg-fast-ring); background: var(--aufg-fast-flaeche); }
.gp-antwort .gp-m-loesung { border-color: var(--aufg-richtig); border-style: dashed; }
@keyframes gp-da { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .gp-pfeil { animation: none; } }
</style>
