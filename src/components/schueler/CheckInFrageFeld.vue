<script setup lang="ts">
/* Eine Frage im Check-In: zeigt die Frage und nimmt die Antwort an (ohne Rückmeldung).
   Die Antwort ist ein Text (siehe istRichtig in api/checkin.ts), so lässt sie sich speichern und beim Zurückblättern wieder zeigen. */
import { computed } from 'vue'
import { istRichtig, WEISS_NICHT, type CheckInFrage } from '../../api'
import { hoelzchenPlaetze } from '../../api/hoelzchen'
import HoelzchenFolge from './HoelzchenFolge.vue'
import HoelzchenReihe from './HoelzchenReihe.vue'
import HoelzchenRaster from './HoelzchenRaster.vue'

/** auswertung: Nur ansehen (Feedback). Die richtige Antwort ist grün, eine falsche gewählte rot. */
const props = defineProps<{ frage: CheckInFrage; antwort: string; auswertung?: boolean }>()
const emit = defineEmits<{ (e: 'antwort', wert: string): void }>()

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E']

/* Hölzchen legen */
const plaetzeAnzahl = computed(() => (props.frage.legen && props.frage.folge ? hoelzchenPlaetze(props.frage.folge.form, props.frage.folge.n + 1).length : 0))
const gelegt = computed(() => Array.from({ length: plaetzeAnzahl.value }, (_, i) => props.antwort[i] === '1'))
const gelegtAnzahl = computed(() => gelegt.value.filter(Boolean).length)
const ok = computed(() => istRichtig(props.frage, props.antwort))
const weissNicht = computed(() => props.antwort === WEISS_NICHT)
/** Auswertung beim Legen: zu viel gelegte Hölzchen sind rot */
const zuViel = computed(() => (props.frage.legen && props.frage.folge ? hoelzchenPlaetze(props.frage.folge.form, props.frage.folge.n + 1).map((p, i) => p.fig > props.frage.folge!.n && gelegt.value[i]) : []))
function setzen(i: number, wert: boolean) {
  if (props.auswertung) return
  const l = [...gelegt.value]
  l[i] = wert
  emit('antwort', l.map((x) => (x ? '1' : '0')).join(''))
}
</script>

<template>
  <div class="cf">
    <h2 class="cf__frage">{{ frage.text }}</h2>

    <HoelzchenReihe v-if="frage.reihe" :folge="frage.reihe" />
    <HoelzchenFolge v-else-if="frage.folge" :folge="frage.folge" :ohne-gesucht="!frage.legen && frage.zahl === undefined" />

    <!-- Hölzchen legen -->
    <template v-if="frage.legen && frage.folge">
      <section class="cf__feld" aria-label="Dein Feld">
        <h4 class="cf__feld-kopf">{{ auswertung ? 'Deine Figur' : `Lege hier Figur ${frage.folge.n}` }}</h4>
        <div class="cf__feld-bild">
          <HoelzchenRaster :form="frage.folge.form" :m="frage.folge.n + 1" :gelegt="gelegt" :gesperrt="auswertung" :hell="auswertung && !ok ? frage.folge.n : 0" :falsch="auswertung ? zuViel : undefined" @setzen="setzen" />
        </div>
        <p v-if="!auswertung" class="cf__hilfe">Tippe auf einen Platz oder streiche darüber, um Hölzchen zu legen. Streiche über Hölzchen, um sie wegzunehmen.</p>
      </section>
      <p v-if="!auswertung" class="cf__zaehler">Hölzchen: <b>{{ gelegtAnzahl }}</b></p>
      <section v-else-if="!ok" class="cf__feld cf__feld--richtig" aria-label="So wäre es richtig">
        <h4 class="cf__feld-kopf">So wäre es richtig: Figur {{ frage.folge.n }}</h4>
        <div class="cf__feld-bild cf__feld-bild--klein"><HoelzchenRaster :form="frage.folge.form" :figur="frage.folge.n" :skala="0.5" /></div>
      </section>
    </template>

    <!-- Antwort auswählen -->
    <div v-else-if="frage.wahl" class="cf__wahl" role="radiogroup" :aria-label="frage.text">
      <button
        v-for="(a, i) in frage.wahl.antworten"
        :key="a"
        type="button"
        role="radio"
        :aria-checked="antwort === String(i)"
        class="cf__option"
        :class="[
          `cf__option--${BUCHSTABEN[i].toLowerCase()}`,
          auswertung
            ? { 'cf__option--richtig': i === frage.wahl.richtig, 'cf__option--falsch': antwort === String(i) && i !== frage.wahl.richtig, 'cf__option--blass': i !== frage.wahl.richtig && antwort !== String(i) }
            : { 'cf__option--gewaehlt': antwort === String(i), 'cf__option--blass': antwort !== '' && antwort !== String(i) },
        ]"
        :disabled="auswertung"
        @click="emit('antwort', String(i))"
      >
        <span class="cf__buchstabe">{{ BUCHSTABEN[i] }}</span>
        <span class="cf__text">{{ a }}</span>
        <span v-if="auswertung && i === frage.wahl.richtig" class="cf__marke cf__marke--richtig" aria-label="Richtig">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
        </span>
        <span v-else-if="auswertung && antwort === String(i)" class="cf__marke cf__marke--falsch" aria-label="Deine Antwort, falsch">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </span>
      </button>
    </div>

    <!-- Term eintippen -->
    <label v-else-if="frage.term" class="cf__eingabe cf__eingabe--term">
      <span class="cf__eingabe-text">Dein Term:</span>
      <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="16" placeholder="zum Beispiel 7n+2" :disabled="auswertung" :class="{ 'cf__eingabe--richtig': auswertung && ok, 'cf__eingabe--falsch': auswertung && !ok }" :value="antwort === WEISS_NICHT ? '' : antwort" aria-label="Dein Term" @input="emit('antwort', ($event.target as HTMLInputElement).value)" />
      <span v-if="auswertung && !ok" class="cf__richtig-wert">Richtig: <b>{{ frage.term.a }}{{ frage.term.variable }}+{{ frage.term.b }}</b></span>
    </label>

    <!-- Zahl eintippen -->
    <label v-else-if="frage.zahl !== undefined" class="cf__eingabe">
      <span class="cf__eingabe-text">Deine Antwort:</span>
      <input type="text" inputmode="decimal" autocomplete="off" maxlength="6" :disabled="auswertung" :class="{ 'cf__eingabe--richtig': auswertung && ok, 'cf__eingabe--falsch': auswertung && !ok }" :value="antwort === WEISS_NICHT ? '' : antwort" aria-label="Deine Antwort" @input="emit('antwort', ($event.target as HTMLInputElement).value)" />
      <span v-if="auswertung && !ok" class="cf__richtig-wert">Richtig: <b>{{ frage.zahl }}</b></span>
    </label>

    <p v-if="auswertung && weissNicht" class="cf__weiss-hinweis">Du hast «Weiss ich nicht» gewählt.</p>
    <p v-else-if="auswertung && antwort.trim() === ''" class="cf__weiss-hinweis">Du hast diese Frage nicht beantwortet.</p>

    <button v-if="!auswertung" type="button" class="cf__weiss" :class="{ 'cf__weiss--aktiv': antwort === WEISS_NICHT }" :aria-pressed="antwort === WEISS_NICHT" @click="emit('antwort', antwort === WEISS_NICHT ? '' : WEISS_NICHT)">
      Weiss ich nicht
    </button>
  </div>
</template>

<style scoped>
.cf { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.cf__frage { margin: 0; align-self: flex-start; font-size: max(28px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; color: var(--aufg-frage-text); text-wrap: pretty; }
@media (max-width: 760px) { .cf__frage { font-size: 26px; } }
.cf :deep(.folge) { align-self: stretch; }
.cf__feld { align-self: stretch; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 14px; border-radius: 16px; background: var(--aufg-faerbe-leer); }
.cf__feld-kopf { margin: 0; font-size: 17px; font-weight: 700; color: var(--aufg-gold-text); }
.cf__feld-bild { width: min(640px, 100%); padding: 6px 10px; box-sizing: border-box; }
.cf__hilfe { margin: 0; font-size: 16px !important; text-align: center; color: var(--aufg-text-klein); }
.cf__zaehler { margin: 0; display: inline-flex; align-items: center; gap: 12px; white-space: nowrap; font-size: 20px !important; font-weight: 700; color: var(--aufg-text-klein); }
.cf__zaehler b { min-width: 64px; padding: 2px 16px; border-radius: 14px; text-align: center; font-size: 42px; line-height: 1.2; font-weight: 800; color: var(--aufg-gold-text); background: var(--aufg-faerbe-leer); }

.cf__wahl { align-self: stretch; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 24px; margin-top: 10px; }
/* Antworten wie im Solo-Modus: je Buchstabe eine Farbe. Die gewählte hat einen Ring (es gibt keine Rückmeldung «richtig» oder «falsch»). */
.cf__option {
  --a1: var(--aufg-antwort-a-1); --a2: var(--aufg-antwort-a-2); --kante: var(--aufg-antwort-a-kante); --bu: var(--aufg-antwort-a-buchstabe);
  display: flex; align-items: center; gap: 18px; height: var(--hoehe-aufg-antwort); box-sizing: border-box; padding: 0 22px; border: 0; border-radius: 12px;
  background: linear-gradient(var(--stein-winkel), color-mix(in srgb, var(--a1) 40%, var(--a2)) 0 57%, var(--a2) 57.2%); box-shadow: 0 4px 0 var(--kante); color: var(--aufg-frage-text);
  font-family: inherit; font-size: var(--text-aufg-antwort); font-weight: 700; text-align: left; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease, opacity 0.15s ease;
}
.cf__option--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.cf__option--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.cf__option--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); --bu: var(--aufg-antwort-d-buchstabe); }
.cf__option--e { --a1: var(--aufg-antwort-e-1); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); --bu: var(--aufg-antwort-e-buchstabe); color: var(--aufg-knopf-text); }
.cf__option:hover { transform: translateY(-2px); filter: brightness(1.05); }
.cf__option:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--kante); }
.cf__option--gewaehlt { outline: 5px solid var(--aufg-chip-akzent); outline-offset: 3px; }
.cf__option--blass { opacity: 0.6; }
.cf__buchstabe { flex: none; width: 46px; height: 46px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; background: var(--aufg-buchstabe-flaeche); color: var(--bu); }
.cf__text { display: inline-flex; align-items: center; }

/* Zweit-Knopf wie auf der übrigen Webseite; gewählt bekommt er denselben Ring wie eine gewählte Antwort */
.cf__option:disabled { cursor: default; transform: none; filter: none; }
.cf__option--richtig { outline: 5px solid var(--aufg-richtig-ring); outline-offset: 3px; }
.cf__option--falsch { outline: 5px solid var(--aufg-falsch-ring); outline-offset: 3px; }
.cf__marke { margin-left: auto; flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; color: #fff; }
.cf__marke--richtig { background: var(--aufg-richtig-2); }
.cf__marke--falsch { background: var(--aufg-falsch-2); }
.cf__eingabe input.cf__eingabe--richtig { border-color: var(--aufg-richtig-2); box-shadow: 0 0 0 4px var(--aufg-richtig-ring); }
.cf__eingabe input.cf__eingabe--falsch { border-color: var(--aufg-falsch-2); box-shadow: 0 0 0 4px var(--aufg-falsch-ring); }
.cf__richtig-wert { font-size: 24px; font-weight: 700; color: var(--aufg-text-klein); }
.cf__richtig-wert b { color: var(--aufg-richtig-hell, var(--aufg-weg-gruen-hell)); font-size: 34px; }
.cf__weiss-hinweis { margin: 0; font-size: 20px !important; font-weight: 600; color: var(--aufg-text-klein); }
.cf__feld--richtig { background: var(--aufg-richtig-hinter); }
.cf__feld-bild--klein { display: flex; justify-content: center; }
.cf__weiss { margin-top: 10px; display: inline-flex; align-items: center; justify-content: center; height: 56px; padding: 0 24px; border-radius: 12px; border: 0; background: var(--knopf-kopf-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer; transition: filter 0.12s ease, transform 0.12s ease; box-shadow: var(--knopf-kopf-schatten); }
.cf__weiss:hover { filter: brightness(1.15); transform: translateY(-1px); }
.cf__weiss--aktiv { border-color: transparent; background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); outline: 4px solid var(--aufg-chip-akzent); outline-offset: 3px; }
.cf__eingabe { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--abstand-2); text-align: center; }
.cf__eingabe-text { font-size: 22px; font-weight: 600; color: var(--aufg-text-klein); }
.cf__eingabe input { width: 160px; height: 72px; box-sizing: border-box; padding: 0 16px; line-height: 1; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font-family: inherit; font-size: 38px; font-weight: 700; text-align: center; }
.cf__eingabe--term input { width: 300px; font-size: 32px; }
.cf__eingabe--term input:placeholder-shown { font-size: 22px; font-weight: 600; }
.cf__eingabe--term input::placeholder { font-size: inherit; font-weight: inherit; line-height: 1; text-align: center; color: var(--aufg-text-klein); opacity: 0.7; }
.cf__eingabe input:disabled { opacity: 1; cursor: default; -webkit-text-fill-color: var(--aufg-frage-text); caret-color: transparent; }
.cf__eingabe input:focus { outline: none; border-color: var(--farbe-akzent); }
@media (max-width: 760px) {
  .cf__wahl { grid-template-columns: minmax(0, 1fr); }
  .cf__eingabe--term input { width: 200px; }
  .cf__option { height: 64px; padding: 0 14px; gap: 12px; font-size: 24px; }
}
</style>
