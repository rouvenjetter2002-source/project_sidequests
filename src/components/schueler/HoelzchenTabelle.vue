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
  /** Die Spalten (Handy: Zeilen) erscheinen nacheinander, beim Bild wachsen die Figuren */
  animiert?: boolean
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
/** Spalte k erscheint nach 0.2 + k · 0.8 Sekunden, die Zeilen darin kurz nacheinander */
const SPALTE = 0.8
const stil = (k: number, zeile = 0) => (props.animiert ? { '--d': `${(0.2 + k * SPALTE + zeile * 0.12).toFixed(2)}s` } : undefined)
const ein = computed(() => (props.animiert ? 'ht__ein' : ''))
const bauen = (k: number) => (props.animiert ? 0.2 + k * SPALTE + 0.2 : undefined)
const klasse = (k: number) => (props.geprueft ? (props.richtig?.[luecke(k)] ? 'ht__luecke--richtig' : 'ht__luecke--falsch') : '')
</script>

<template>
  <div class="ht" :style="{ '--spalte': spalte }">
    <!-- Handy: eine Zeile pro Figur -->
    <table v-if="schmal" class="ht__tabelle ht__tabelle--schmal">
      <thead>
        <tr><th scope="col">Figur</th><th scope="col">Bild</th><th v-if="rechnung" scope="col">Rechnung</th><th scope="col">{{ name ?? 'Hölzchen' }}</th><th v-if="!rechnung" scope="col">Dazu</th></tr>
      </thead>
      <tbody>
        <tr v-for="(z, k) in zahlen" :key="k" :class="ein" :style="stil(k)">
          <th scope="row" class="ht__nr">{{ k + 1 }}</th>
          <td class="ht__bild"><HoelzchenRaster :form="form" :figur="k + 1" :skala="skala" :aufbau="bauen(k)" /></td>
          <td v-if="rechnung" class="ht__rechnung">{{ rechnungVon(k) }}</td>
          <td :class="{ 'ht__zahl': luecke(k) < 0 }">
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
          <td v-if="!rechnung" class="ht__plus">{{ k > 0 ? `+${plus}` : '–' }}</td>
        </tr>
      </tbody>
    </table>

    <!-- Grosser Bildschirm: eine Spalte pro Figur -->
    <table v-else class="ht__tabelle">
      <tbody>
        <tr class="ht__kopf">
          <th scope="row">Figur</th>
          <td v-for="(_, k) in zahlen" :key="k" :class="ein" :style="stil(k, 0)">{{ k + 1 }}</td>
        </tr>
        <tr class="ht__bildzeile">
          <th scope="row">Bild</th>
          <td v-for="(_, k) in zahlen" :key="k" class="ht__bild"><HoelzchenRaster :form="form" :figur="k + 1" :skala="skala" :aufbau="bauen(k)" /></td>
        </tr>
        <tr v-if="rechnung" class="ht__rechnungszeile">
          <th scope="row">Rechnung</th>
          <td v-for="(_, k) in zahlen" :key="k" :class="ein" :style="stil(k, 3)">{{ rechnungVon(k) }}</td>
        </tr>
        <tr>
          <th scope="row">{{ name ?? 'Hölzchen' }}</th>
          <td v-for="(z, k) in zahlen" :key="k" :class="[{ 'ht__zahl': luecke(k) < 0 }, ein]" :style="stil(k, 4)">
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
        <tr v-if="!rechnung" class="ht__pluszeile">
          <th scope="row">Dazu</th>
          <td v-for="(_, k) in zahlen" :key="k" :class="ein" :style="stil(k, 5)">{{ k > 0 ? `+${plus}` : '–' }}</td>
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
.ht__pluszeile td { color: var(--aufg-gold-text); font-size: 20px; }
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
.ht__ein { animation: ht-ein 0.5s ease-out var(--d, 0s) backwards; }
@keyframes ht-ein { from { opacity: 0; transform: translateY(6px); } }
@media (prefers-reduced-motion: reduce) { .ht__ein { animation: none; } }
.ht__plus { color: var(--aufg-gold-text); font-size: 18px; }
</style>
