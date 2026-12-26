<script setup lang="ts">
/* Theorie: Die Lehrperson erklärt Schritt für Schritt an einem einzigen Bild. Ein Satz pro «Weiter», dazwischen eine kleine Frage (1. Fehler = Tipp, 2. = Lösung).
   «Zurück» zeigt den Satz davor nochmals. Zuletzt steht alles auf dem Plakat, das später bei den Zusammenfassungen liegt. Hier wird nichts bewertet. */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import type { Theorie } from '../../api/lernenTheorie'
import { bereinigeFormelFeld, formelStimmt } from '../../api/formelUmstellen'
import { wortStimmt } from '../../api/teilPruefen'
import { termStimmt } from '../../api/termEingabe'
import { termGleich } from '../../api/termPruefen'
import { standLesen, standMelden, type StandDaten } from '../../composables/stationStand'
import Lernplakat from './Lernplakat.vue'
import TermText from './TermText.vue'
import TheorieBildAnsicht from './TheorieBildAnsicht.vue'

const props = defineProps<{ daten: Theorie; start?: StandDaten }>()
const emit = defineEmits<{ fertig: [alleRichtig: boolean, hinweise: number]; stand: [s: StandDaten] }>()
const schritte = props.daten.schritte
const nr = ref(standLesen(props.start, 'nr', 0))
/** Beantwortete Fragen: was im Feld steht */
const antworten = ref<Record<number, string>>(standLesen(props.start, 'antworten', {}))
const eingabe = ref('')
const versuch = ref(0)
const tipp = ref('')
const gezeigt = ref(false)
const wackeln = ref(false)
let uhr: number | undefined
onBeforeUnmount(() => window.clearTimeout(uhr))
/** Nach dem letzten Satz kommt das Plakat */
const amPlakat = computed(() => nr.value >= schritte.length)
const jetzt = computed(() => schritte[Math.min(nr.value, schritte.length - 1)])
const geloest = computed(() => !!jetzt.value.frage && antworten.value[nr.value] !== undefined)
const offen = computed(() => !amPlakat.value && !!jetzt.value.frage && !geloest.value)
const bildVon = (i: number, l: boolean) => (l && schritte[i].geloest?.bild) || schritte[i].bild
const bild = computed(() => bildVon(Math.min(nr.value, schritte.length - 1), geloest.value))
const vorher = computed(() => (nr.value > 0 ? bildVon(nr.value - 1, true) : null))
const tafel = computed(() => (geloest.value && jetzt.value.geloest?.tafel) || jetzt.value.tafel || [])
const tafelPlatz = Math.max(...schritte.flatMap((s) => [s.tafel?.length ?? 0, s.geloest?.tafel?.length ?? 0]))
const wurzel = ref<HTMLElement | null>(null)
const feld = ref<HTMLInputElement | null>(null)

function gehe(i: number) { nr.value = i; eingabe.value = ''; versuch.value = 0; tipp.value = ''; gezeigt.value = false; if (offen.value) nextTick(() => feld.value?.focus({ preventScroll: true })) }
function weiter() {
  if (offen.value) return
  if (amPlakat.value) { emit('fertig', true, 0); return }
  gehe(nr.value + 1)
  if (amPlakat.value) nextTick(() => wurzel.value?.scrollIntoView({ block: 'start' }))
}
function eingeben(e: Event) {
  const el = e.target as HTMLInputElement
  el.value = jetzt.value.frage?.art === 'wort' ? el.value.slice(0, 24) : jetzt.value.frage?.formel ? bereinigeFormelFeld(el.value) : jetzt.value.frage?.art === 'term' ? el.value.replace(/[^0-9nN+\-−()²^\s]/g, '').slice(0, 12) : el.value.replace(/[^0-9]/g, '').slice(0, 4)
  eingabe.value = el.value
  tipp.value = ''
}
function pruefen() {
  const f = jetzt.value.frage
  if (!f || !offen.value || !eingabe.value.trim()) return
  const ok = f.art === 'wort' ? wortStimmt(eingabe.value, f.richtig) : f.formel ? formelStimmt(eingabe.value, f.richtig) : f.art === 'term' ? (f.richtig.includes('n') ? termGleich : termStimmt)(eingabe.value, f.richtig) : Number(eingabe.value) === Number(f.richtig)
  if (ok) { antworten.value[nr.value] = f.richtig; tipp.value = ''; return }
  versuch.value += 1
  wackeln.value = true
  window.clearTimeout(uhr)
  uhr = window.setTimeout(() => { wackeln.value = false }, 500)
  if (versuch.value >= 2) { gezeigt.value = true; tipp.value = ''; antworten.value[nr.value] = f.richtig } else tipp.value = f.tipp
}
standMelden(() => ({ nr: nr.value, antworten: antworten.value }), (s) => emit('stand', s))
/** Für die Lehrperson: trägt die Lösung ein (Prüfen drückt sie selbst) */
function richtigEinsetzen() { if (offen.value) eingabe.value = jetzt.value.frage!.richtig }
defineExpose({ richtigEinsetzen })
</script>

<template>
  <div ref="wurzel" class="st ts">
    <template v-if="amPlakat">
      <div class="st-rede ts__rede ts__rede--plakat"><p>Das ist dein Plakat zu diesem Schritt. Du findest es später bei den Zusammenfassungen.</p></div>
      <Lernplakat class="ts__plakat" :theorie="daten" schluss />
    </template>
    <template v-else>
    <div class="st-rede ts__rede" aria-live="polite"><p :key="nr"><TermText :text="jetzt.text" /></p></div>
    <section class="st-bild ts__bild" :class="{ 'ts__bild--zettel': bild.art === 'erk' && bild.bild.art === 'zettel' }" :aria-label="daten.bildText">
      <TheorieBildAnsicht :bild="bild" :vorher="vorher" />
      <ul v-if="tafelPlatz" class="ts__tafel" :style="{ '--zeilen': tafelPlatz }"><li v-for="t in tafel" :key="t"><TermText :text="t" /></li></ul>
    </section>
    <section v-if="jetzt.frage" :key="`f${nr}`" class="st-aufgabe" :class="offen ? 'st-aufgabe--aktiv' : gezeigt ? 'st-aufgabe--fertig st-aufgabe--loesung' : 'st-aufgabe--fertig'">
      <p v-if="offen" class="st-auftrag st-auftrag--karte">Jetzt du</p>
      <p class="st-satz"><TermText :text="jetzt.frage.vor" /><input v-if="offen" ref="feld" class="st-eingabe" :class="{ 'st-eingabe--breit': jetzt.frage.art !== 'zahl', 'st-eingabe--falsch': wackeln }" type="text" :inputmode="jetzt.frage.art === 'zahl' ? 'numeric' : 'text'" autocomplete="off" autocapitalize="off" aria-label="Deine Antwort" :value="eingabe" @input="eingeben" @keydown.enter.prevent="pruefen"><b v-else class="st-fest">{{ jetzt.frage.richtig }}</b>{{ jetzt.frage.nach }}</p>
      <div v-if="offen" class="st-knoepfe"><button type="button" class="st-knopf" :disabled="!eingabe.trim()" @click="pruefen">Prüfen</button></div>
      <p v-if="offen && tipp" class="st-meldung st-meldung--tipp"><TermText :text="tipp" /></p>
      <p v-if="geloest" class="st-meldung st-meldung--lob"><TermText :text="gezeigt ? 'So ist es richtig. Schau dir das Bild nochmals an.' : jetzt.frage.danach" /></p>
    </section>
    </template>
    <div class="st-knoepfe ts__fuss">
      <button v-if="!offen" type="button" class="st-knopf" @click="weiter">{{ amPlakat ? 'Zur Aufgabe' : 'Weiter' }}</button>
      <button v-if="nr > 0" type="button" class="st-knopf st-knopf--zweit" @click="gehe(nr - 1)">Zurück</button>
      <span v-if="!amPlakat" class="ts__nr" :aria-label="`Satz ${nr + 1} von ${schritte.length}`">{{ nr + 1 }} / {{ schritte.length }}</span>
    </div>
  </div>
</template>

<style scoped>
/* Zwei Zeilen Platz: Das Bild springt nicht, wenn ein Satz länger ist */
.ts__rede { min-height: calc(var(--st-text) * 2.9); justify-content: flex-end; }
.ts__rede p { color: var(--aufg-frage-text); }
/* Kleinwürfel etwas niedriger, damit die Frage darunter auch auf kleinen Laptops Platz hat */
.ts__bild :deep(.kw) { --hoch: 200px; }
.ts__bild { display: grid; align-content: center; gap: 18px; min-height: calc(var(--st-bild-hoehe) + 50px); }
.ts__tafel { box-sizing: border-box; min-height: calc(var(--zeilen) * 34px); margin: 0 auto; padding: 0; list-style: none; text-align: center; }
.ts__tafel li { min-height: 34px; font-size: 21px; font-weight: 700; line-height: 34px; color: var(--aufg-frage-text); animation: ts-schreiben 0.5s ease-out; }
.ts__rede.ts__rede--plakat { min-height: 0; }
.ts__plakat { animation: ts-plakat 0.5s ease-out; }
@keyframes ts-plakat { from { opacity: 0; transform: translateY(14px); } }
.ts__fuss { align-items: center; }
.ts__nr { margin-left: auto; white-space: nowrap; font-size: 17px; font-weight: 700; color: var(--aufg-text-klein); }
@keyframes ts-schreiben { from { opacity: 0; transform: translateX(-10px); } }
@media (max-width: 760px) { .ts__bild--zettel { min-height: 268px; } .ts__rede { min-height: calc(var(--st-text-handy) * 4.35); } .ts__tafel li { min-height: 28px; font-size: 17px; line-height: 28px; } .ts__tafel { min-height: calc(var(--zeilen) * 28px); } }
@media (prefers-reduced-motion: reduce) { .ts__tafel li, .ts__plakat { animation: none; } }
</style>
