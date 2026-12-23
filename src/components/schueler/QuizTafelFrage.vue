<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { BASIS_AUSRUESTUNG, darstellung, quizHilfeText, type QuizFrage, type QuizTeilnehmer } from '../../api'
import { figurKarten } from '../../assets/design'
import BruchText from './BruchText.vue'
import FigurPlatzhalter from './FigurPlatzhalter.vue'
import ZoomBild from './ZoomBild.vue'

/* Die Frage an der Tafel: sieht aus wie im Solo-Modus und bei den Kindern, nur gross. Nur zum Anschauen. */
const props = defineProps<{
  frage: QuizFrage
  bildUrl?: string
  nr: number
  anzahl: number
  thema: string
  countdown: number
  /** Anteil der Zeit, der noch übrig ist (0 bis 1) */
  anteil: number
  teilnehmer: QuizTeilnehmer[]
  namenZeigen: boolean
  /** Bei echten Auswahl-Aufgaben: wie viele Antworten es gibt */
  anzahlAntworten?: number
  /** Nur in der Auswertung: richtige Antworten und wie viele Kinder welche gewählt haben */
  auswertung?: { richtig: number[]; verteilung: Record<string, number>; richtigAnzahl: number }
}>()

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F']
const FARBEN = ['a', 'b', 'c', 'd', 'e', 'f']
/* Zahlen zählen nach kurzer Pause von 0 hoch */
const fortschritt = ref(props.auswertung ? 0 : 1)
let raf = 0
onMounted(() => {
  if (!props.auswertung) return
  const start = performance.now() + 900
  const schritt = (t: number) => {
    fortschritt.value = Math.min(1, Math.max(0, (t - start) / 1100))
    if (fortschritt.value < 1) raf = requestAnimationFrame(schritt)
  }
  raf = requestAnimationFrame(schritt)
})
onBeforeUnmount(() => cancelAnimationFrame(raf))
const gezaehlt = (n: number) => Math.round(n * fortschritt.value)
const istRichtig = (i: number) => props.auswertung?.richtig.includes(i) ?? false
/** Bis zu welchem Buchstaben die Zählung geht: mindestens bis D */
const hoechste = computed(() => Math.max(props.anzahlAntworten ? props.anzahlAntworten - 1 : 3, ...(props.auswertung?.richtig ?? [])))
const knapp = computed(() => props.countdown <= 5)
const fertig = computed(() => props.teilnehmer.filter((t) => t.beantwortet).length)
const figurVon = (t: QuizTeilnehmer) => {
  const a = Object.fromEntries(Object.entries(t.ausruestung ?? {}).filter(([, v]) => typeof v === 'string' && v)) as Record<string, string>
  const f = darstellung({ ...BASIS_AUSRUESTUNG, ...a }).figur
  return f ? figurKarten[f] : undefined
}
</script>

<template>
  <section class="tafel" data-thema="schueler" aria-label="Frage">
    <header class="tafel__kopf">
      <span>{{ thema }}</span>
      <span>Frage {{ nr + 1 }} von {{ anzahl }}</span>
    </header>

    <div v-if="!auswertung" class="zeit" role="timer" :aria-label="`Noch ${countdown} Sekunden`">
      <span class="zeit__zahl" :class="{ 'zeit__zahl--knapp': knapp }">{{ countdown }}</span>
      <span class="zeit__balken"><span class="zeit__fuell" :class="{ 'zeit__fuell--knapp': knapp }" :style="{ width: `${Math.round(anteil * 100)}%` }" /></span>
    </div>

    <!-- Echte Aufgabe wie bei Sidequests -->
    <slot v-if="$slots.aufgabe" name="aufgabe" />
    <template v-else>
    <div class="frage-zeile" :class="{ 'frage-zeile--bild': bildUrl }">
      <h1 class="frage"><BruchText :text="frage.frage" /></h1>
      <ZoomBild v-if="bildUrl" :url="bildUrl" :alt="frage.bild?.alt ?? ''" />
    </div>
    <p v-if="quizHilfeText(frage)" class="hilfe">{{ quizHilfeText(frage) }}</p>

    <ul class="antworten">
      <li v-for="(a, i) in frage.antworten" :key="i" class="antwort" :class="[`antwort--${FARBEN[i]}`, auswertung && (istRichtig(i) ? 'antwort--richtig' : 'antwort--weg')]">
        <span class="antwort__buchstabe">{{ BUCHSTABEN[i] }}</span>
        <span class="antwort__text"><BruchText :text="a" /></span>
        <span v-if="auswertung" class="antwort__zahl">{{ gezaehlt(auswertung.verteilung[String(i)] ?? 0) }}</span>
      </li>
    </ul>
    </template>

    <footer v-if="auswertung" class="stand">
      <ul v-if="$slots.aufgabe && auswertung.richtig.length" class="gewaehlt" aria-label="So oft gewählt">
        <li v-for="(b, i) in BUCHSTABEN.slice(0, hoechste + 1)" :key="b" :class="[`antwort--${FARBEN[i]}`, { 'gewaehlt--weg': !istRichtig(i) }]"><b>{{ b }}</b>{{ gezaehlt(auswertung.verteilung[String(i)] ?? 0) }}</li>
      </ul>
      <p class="stand__zahl"><strong>{{ gezaehlt(auswertung.richtigAnzahl) }}</strong> von {{ teilnehmer.length }} waren richtig</p>
    </footer>
    <footer v-else class="stand">
      <p class="stand__zahl"><strong>{{ fertig }}</strong> von {{ teilnehmer.length }} haben geantwortet</p>
      <ul v-if="namenZeigen" class="chips" :class="{ 'chips--dicht': $slots.aufgabe && teilnehmer.length > 10 }" aria-label="Wer hat schon geantwortet?">
        <li v-for="t in teilnehmer" :key="t.id" class="chip" :class="{ 'chip--da': t.beantwortet }">
          <span class="chip__karte">
            <img v-if="figurVon(t)" :src="figurVon(t)" alt="" />
            <FigurPlatzhalter v-else />
          </span>
          <span class="chip__name">{{ t.name }}</span>
        </li>
      </ul>
      <span v-else class="stand__balken"><span :style="{ width: teilnehmer.length ? `${Math.round((fertig / teilnehmer.length) * 100)}%` : '0%' }" /></span>
    </footer>
  </section>
</template>

<style scoped>
.tafel {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding: 1.6rem 2rem 1.4rem;
  border-radius: 1.4rem;
  background: var(--aufg-flaeche, linear-gradient(180deg, #1b2c48, #0e1930));
  color: var(--aufg-frage-text);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
}
.tafel__kopf { display: flex; justify-content: space-between; gap: 1rem; font-size: var(--text-tafel-kopf); font-weight: 600; opacity: 0.8; }
.zeit { display: flex; align-items: center; gap: 1.2rem; }
.zeit__zahl { min-width: 2.2ch; font-size: var(--text-tafel-zeit); font-weight: 800; text-align: right; line-height: 1; transition: color 0.3s; }
.zeit__zahl--knapp { color: #ff6b6b; }
.zeit__balken { flex: 1; height: 1rem; border-radius: 0.5rem; background: rgba(255, 255, 255, 0.15); overflow: hidden; }
.zeit__fuell { display: block; height: 100%; border-radius: inherit; background: var(--aufg-antwort-a-1); transition: background 0.4s; }
.zeit__fuell--knapp { background: #ff5252; }
.frage-zeile { display: flex; align-items: center; gap: 2rem; }
.frage-zeile--bild { justify-content: space-between; }
.frage { margin: 0; flex: 1; font-size: var(--text-tafel-frage); line-height: 1.15; text-wrap: pretty; }
.hilfe { margin: 0; font-size: 1.5rem; opacity: 0.85; }
.antworten { display: grid; grid-template-columns: 1fr 1fr; gap: 1.1rem; margin: 0; padding: 0; list-style: none; }
.antwort {
  --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); --bu: var(--aufg-antwort-a-buchstabe);
  display: flex; align-items: center; gap: 1.3rem; min-height: var(--hoehe-tafel-antwort); padding: 0.6rem 1.3rem;
  border-radius: 1rem; background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--a1) 40%, var(--a2)) 0 57%, var(--a2) 57.2%); box-shadow: 0 0.35rem 0 var(--kante);
  font-size: var(--text-tafel-antwort); font-weight: 700; overflow-wrap: anywhere;
}
.antwort--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.antwort--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.antwort--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); --bu: var(--aufg-antwort-d-buchstabe); }
.antwort--e { --a1: var(--aufg-antwort-e-1); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); --bu: var(--aufg-antwort-e-buchstabe); color: var(--aufg-knopf-text); }
.antwort--f { --a1: var(--aufg-antwort-f-1); --a2: var(--aufg-antwort-f-2); --kante: var(--aufg-antwort-f-kante); --bu: var(--aufg-antwort-f-buchstabe); }
.antwort__buchstabe { flex: none; display: inline-flex; align-items: center; justify-content: center; width: var(--groesse-tafel-buchstabe); height: var(--groesse-tafel-buchstabe); border-radius: 0.8rem; background: var(--aufg-buchstabe-flaeche); color: var(--bu); font-size: var(--text-tafel-buchstabe); }
.stand { display: flex; flex-direction: column; gap: 0.7rem; padding-top: 0.4rem; }
.stand__zahl { margin: 0; font-size: 1.5rem; font-weight: 600; opacity: 0.9; }
.stand__zahl strong { font-size: 2rem; color: var(--aufg-antwort-a-1); }
.gewaehlt { display: flex; flex-wrap: wrap; gap: 0.8rem; margin: 0; padding: 0; list-style: none; font-size: 1.6rem; font-weight: 700; }
.gewaehlt li { --a2: var(--aufg-antwort-a-2); display: flex; align-items: center; gap: 0.9rem; padding: 0.35rem 1.1rem; border-radius: 0.8rem; background: var(--a2); }
.gewaehlt b { opacity: 0.75; }
.gewaehlt .gewaehlt--weg { opacity: 0.45; }
.gewaehlt .antwort--b { --a2: var(--aufg-antwort-b-2); }
.gewaehlt .antwort--c { --a2: var(--aufg-antwort-c-2); }
.gewaehlt .antwort--d { --a2: var(--aufg-antwort-d-2); }
.gewaehlt .antwort--e { --a2: var(--aufg-antwort-e-2); }
.gewaehlt .antwort--f { --a2: var(--aufg-antwort-f-2); }
.stand__balken { display: block; height: 0.9rem; border-radius: 0.45rem; background: rgba(255, 255, 255, 0.15); overflow: hidden; }
.stand__balken span { display: block; height: 100%; background: var(--aufg-antwort-a-1); transition: width 0.4s; }
.chips { display: flex; flex-wrap: wrap; gap: 0.6rem; margin: 0; padding: 0; list-style: none; }
.chip { display: flex; align-items: center; gap: 0.6rem; padding: 0.3rem 1rem 0.3rem 0.35rem; border-radius: 0.8rem; background: rgba(255, 255, 255, 0.07); opacity: 0.4; filter: grayscale(0.8); transition: opacity 0.4s, filter 0.4s, transform 0.4s, background 0.4s; }
.chip--da { opacity: 1; filter: none; background: rgba(127, 240, 214, 0.2); box-shadow: inset 0 0 0 2px #7ff0d6; transform: scale(1.04); }
.chip__karte { display: block; width: 2.4rem; aspect-ratio: 1440 / 1980; overflow: hidden; border-radius: 0.35rem; background: var(--platzhalter-flaeche); }
.chip__karte img { display: block; width: 100%; height: 100%; object-fit: cover; }
.chip__name { font-size: 1.35rem; font-weight: 700; white-space: nowrap; }
/* Echte Aufgabe und ganze Klasse: kleine Namen, damit die Aufgabe gross bleibt */
.chips--dicht { gap: 0.35rem; }
.chips--dicht .chip { padding: 0.15rem 0.6rem; border-radius: 0.5rem; }
.chips--dicht .chip__karte { display: none; }
.chips--dicht .chip__name { font-size: 1rem; }
@media (max-width: 800px) { .antworten { grid-template-columns: 1fr; } .frage-zeile--bild { flex-direction: column; } }
.antwort { transition: opacity 0.6s, transform 0.6s, filter 0.6s; }
.antwort--richtig { animation: richtig-leuchten 1.2s ease-out 0.4s both; outline: 0.35rem solid #fff; outline-offset: 0.3rem; box-shadow: 0 0 3rem 0.6rem rgba(127, 240, 214, 0.55); z-index: 1; position: relative; }
.antwort--weg { opacity: 0.28; filter: grayscale(0.7); transform: scale(0.98); transition-delay: 0.4s; }
.antwort__zahl { margin-left: auto; min-width: 2.6ch; padding: 0.1rem 1rem; border-radius: 0.8rem; background: rgba(0, 0, 0, 0.25); font-size: 0.9em; text-align: center; }
@keyframes richtig-leuchten { 0% { transform: scale(1); } 35% { transform: scale(1.035); } 100% { transform: scale(1); } }
</style>
