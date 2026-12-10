<script setup lang="ts">
/* Die Tabelle einer Figurenfolge: Figur, Bild, Anzahl Hölzchen und was dazukommt. Optional mit Lücken zum Ausfüllen.
   Auf grossen Bildschirmen stehen die Figuren nebeneinander (Spalten), auf dem Handy untereinander (Zeilen), damit die Eingabefelder gross genug sind. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { hoelzchenMasse, type HoelzchenForm } from '../../api/hoelzchen'
import HoelzchenRaster from './HoelzchenRaster.vue'

const props = defineProps<{
  form: HoelzchenForm
  zahlen: number[]
  plus: number
  name?: string
  /** Zeigt eine Zeile «Rechnung» (zum Beispiel 3 · 2 + 1) statt «Dazu» */
  rechnung?: boolean
  /** Stellen (0 = Figur 1), an denen ein Eingabefeld statt der Zahl steht */
  leer?: number[]
  werte?: string[]
  geprueft?: boolean
  /** Pro Lücke: stimmt die Zahl? (erst nach dem Prüfen gezeigt) */
  richtig?: boolean[]
  /** Diese Zeilen (Handy: Spalten) leuchten */
  mark?: ('figur' | 'bild' | 'rechnung' | 'zahl' | 'dazu')[]
}>()
const emit = defineEmits<{ eingabe: [number, string]; pruefen: [] }>()

const schmal = ref(false)
let abfrage: MediaQueryList | null = null
const aktualisiere = () => (schmal.value = !!abfrage?.matches)
onMounted(() => {
  abfrage = window.matchMedia('(max-width: 700px)')
  aktualisiere()
  abfrage.addEventListener('change', aktualisiere)
})
onBeforeUnmount(() => abfrage?.removeEventListener('change', aktualisiere))

const n = computed(() => props.zahlen.length)
/** Alle Bilder gleich gross: die breiteste Figur füllt ihre Spalte */
const skala = computed(() => {
  const breit = hoelzchenMasse(props.form, n.value).b * 64 + 36
  const platz = schmal.value ? 130 : Math.min(150, (Math.min(typeof window === 'undefined' ? 1000 : window.innerWidth - 80, 1000) - 130) / n.value) - 16
  return Math.min(1, platz / breit)
})
const spalte = computed(() => `${Math.min(150, (Math.min(typeof window === 'undefined' ? 1000 : window.innerWidth - 80, 1000) - 130) / n.value)}px`)
const rechnungVon = (k: number) => `${props.plus} · ${k + 1} + 1`
const luecke = (k: number) => (props.leer ?? []).indexOf(k)
const eingabe = (k: number, e: Event) => emit('eingabe', luecke(k), (e.target as HTMLInputElement).value)
const m = (z: 'figur' | 'bild' | 'rechnung' | 'zahl' | 'dazu') => (props.mark?.includes(z) ? 'ht__mark' : '')
const klasse = (k: number) => (props.geprueft ? (props.richtig?.[luecke(k)] ? 'ht__luecke--richtig' : 'ht__luecke--falsch') : '')
</script>

<template>
  <div class="ht" :style="{ '--spalte': spalte }">
    <!-- Handy: eine Zeile pro Figur -->
    <table v-if="schmal" class="ht__tabelle ht__tabelle--schmal">
      <thead>
        <tr><th scope="col" :class="m('figur')">Figur</th><th scope="col" :class="m('bild')">Bild</th><th v-if="rechnung" scope="col" :class="m('rechnung')">Rechnung</th><th scope="col" :class="m('zahl')">{{ name ?? 'Hölzchen' }}</th><th v-if="!rechnung" scope="col" :class="m('dazu')">Dazu</th></tr>
      </thead>
      <tbody>
        <tr v-for="(z, k) in zahlen" :key="k">
          <th scope="row" class="ht__nr" :class="m('figur')">{{ k + 1 }}</th>
          <td class="ht__bild" :class="m('bild')"><HoelzchenRaster :form="form" :figur="k + 1" :skala="skala" /></td>
          <td v-if="rechnung" class="ht__rechnung" :class="m('rechnung')">{{ rechnungVon(k) }}</td>
          <td :class="[{ 'ht__zahl': luecke(k) < 0 }, m('zahl')]">
            <input
              v-if="luecke(k) >= 0"
              class="ht__luecke"
              :class="klasse(k)"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              :aria-label="`Hölzchen bei Figur ${k + 1}`"
              :value="werte?.[luecke(k)] ?? ''"
              :disabled="geprueft"
              @input="eingabe(k, $event)"
              @keydown.enter="emit('pruefen')"
            />
            <template v-else>{{ z }}</template>
          </td>
          <td v-if="!rechnung" class="ht__plus" :class="m('dazu')">{{ k > 0 ? `↓ +${plus}` : '–' }}</td>
        </tr>
      </tbody>
    </table>

    <!-- Grosser Bildschirm: eine Spalte pro Figur -->
    <table v-else class="ht__tabelle">
      <tbody>
        <tr class="ht__kopf" :class="m('figur')">
          <th scope="row">Figur</th>
          <td v-for="(_, k) in zahlen" :key="k">{{ k + 1 }}</td>
        </tr>
        <tr class="ht__bildzeile" :class="m('bild')">
          <th scope="row">Bild</th>
          <td v-for="(_, k) in zahlen" :key="k" class="ht__bild"><HoelzchenRaster :form="form" :figur="k + 1" :skala="skala" /></td>
        </tr>
        <tr v-if="rechnung" class="ht__rechnungszeile" :class="m('rechnung')">
          <th scope="row">Rechnung</th>
          <td v-for="(_, k) in zahlen" :key="k">{{ rechnungVon(k) }}</td>
        </tr>
        <tr :class="m('zahl')">
          <th scope="row">{{ name ?? 'Hölzchen' }}</th>
          <td v-for="(z, k) in zahlen" :key="k" :class="{ 'ht__zahl': luecke(k) < 0 }">
            <input
              v-if="luecke(k) >= 0"
              class="ht__luecke"
              :class="klasse(k)"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              :aria-label="`Hölzchen bei Figur ${k + 1}`"
              :value="werte?.[luecke(k)] ?? ''"
              :disabled="geprueft"
              @input="eingabe(k, $event)"
              @keydown.enter="emit('pruefen')"
            />
            <template v-else>{{ z }}</template>
          </td>
        </tr>
        <tr v-if="!rechnung" class="ht__pfeilzeile" :class="m('dazu')" aria-label="Was von Zahl zu Zahl dazukommt">
          <th scope="row" class="ht__leer" />
          <td v-for="(_, k) in zahlen" :key="k" class="ht__leer">
            <span v-if="k > 0" class="ht__pfeil">
              <svg viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M3 2 C 20 32, 80 32, 96 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" /><path d="M88 10 L97 5 L97 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <b>+{{ plus }}</b>
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.ht { max-width: 100%; overflow-x: auto; display: flex; justify-content: center; }
/* Eine richtige Tabelle: Linien zwischen allen Feldern, Kopfzeile und Beschriftung links */
.ht__tabelle { border-collapse: collapse; font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); border: 2px solid var(--aufg-chip-rand); background: var(--aufg-chip-flaeche); }
.ht__tabelle th, .ht__tabelle td { border: 1px solid var(--aufg-chip-rand); text-align: center; vertical-align: middle; }
.ht__tabelle th { padding: 10px 18px; text-align: left; font-size: 18px; font-weight: 700; color: var(--aufg-text-klein); background: rgba(255, 255, 255, 0.05); white-space: nowrap; }
.ht__tabelle td { width: var(--spalte, 100px); padding: 10px 8px; }
.ht__kopf td { background: rgba(255, 255, 255, 0.08); }
.ht__bildzeile td { padding: 14px 8px; }
.ht__bild :deep(svg) { display: block; margin: 0 auto; }
.ht__zahl { color: var(--aufg-chip-akzent); }
.ht__tabelle .ht__leer { border: 0; background: none; padding: 0; }
.ht__pfeilzeile td { position: relative; height: 62px; color: var(--aufg-gold-text); }
/* Der Pfeil geht von der Mitte der Spalte davor bis zur Mitte dieser Spalte */
.ht__pfeil { position: absolute; left: -50%; top: 2px; width: 100%; height: 56px; display: block; }
.ht__pfeil svg { display: block; width: 100%; height: 34px; overflow: visible; }
.ht__pfeil b { position: absolute; left: 0; right: 0; top: 34px; text-align: center; font-size: 20px; }
.ht__luecke { width: 100%; max-width: 78px; height: 48px; box-sizing: border-box; text-align: center; font-family: inherit; font-size: 24px; font-weight: 700; color: var(--aufg-frage-text); background: rgba(8, 14, 26, 0.7); border: 2px dashed var(--aufg-gold-rand); border-radius: 10px; }
.ht__luecke:focus { outline: none; border-style: solid; border-color: var(--farbe-akzent); }
.ht__luecke:disabled { opacity: 1; -webkit-text-fill-color: var(--aufg-frage-text); }
.ht__luecke--richtig { border-style: solid; border-color: var(--aufg-richtig); }
.ht__luecke--falsch { border-style: solid; border-color: var(--aufg-falsch); }

/* Handy: schmale Tabelle mit einer Zeile pro Figur */
.ht__tabelle--schmal { width: 100%; font-size: 22px; }
.ht__tabelle--schmal thead th { padding: 8px 6px; font-size: 14px; text-align: center; }
.ht__tabelle--schmal td, .ht__tabelle--schmal .ht__nr { width: auto; padding: 8px 6px; }
.ht__tabelle--schmal .ht__nr { text-align: center; color: var(--aufg-frage-text); font-size: 22px; background: rgba(255, 255, 255, 0.08); padding: 8px 12px; }
.ht__tabelle--schmal .ht__luecke { max-width: 84px; height: 52px; font-size: 24px; }
.ht__rechnungszeile td, .ht__rechnung { color: var(--aufg-gold-text); font-size: 18px; white-space: nowrap; }
.ht__tabelle .ht__mark, .ht__tabelle .ht__mark th, .ht__tabelle .ht__mark td { background: var(--aufg-chip-flaeche); box-shadow: inset 0 0 0 2px var(--aufg-gold-rand); transition: box-shadow 0.4s ease; }
.ht__plus { color: var(--aufg-gold-text); font-size: 18px; }
</style>
