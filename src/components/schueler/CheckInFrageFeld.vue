<script setup lang="ts">
/* Eine Frage im Check-In: zeigt die Frage und nimmt die Antwort an (ohne Rückmeldung).
   Die Antwort ist ein Text (siehe istRichtig in api/checkin.ts), so lässt sie sich speichern und beim Zurückblättern wieder zeigen. */
import { computed } from 'vue'
import { WEISS_NICHT, type CheckInFrage } from '../../api'
import { hoelzchenPlaetze } from '../../api/hoelzchen'
import HoelzchenFolge from './HoelzchenFolge.vue'
import HoelzchenRaster from './HoelzchenRaster.vue'

const props = defineProps<{ frage: CheckInFrage; antwort: string }>()
const emit = defineEmits<{ (e: 'antwort', wert: string): void }>()

const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E']

/* Hölzchen legen */
const plaetzeAnzahl = computed(() => (props.frage.legen && props.frage.folge ? hoelzchenPlaetze(props.frage.folge.form, props.frage.folge.n + 1).length : 0))
const gelegt = computed(() => Array.from({ length: plaetzeAnzahl.value }, (_, i) => props.antwort[i] === '1'))
const gelegtAnzahl = computed(() => gelegt.value.filter(Boolean).length)
function setzen(i: number, wert: boolean) {
  const l = [...gelegt.value]
  l[i] = wert
  emit('antwort', l.map((x) => (x ? '1' : '0')).join(''))
}
</script>

<template>
  <div class="cf">
    <h2 class="cf__frage">{{ frage.text }}</h2>

    <HoelzchenFolge v-if="frage.folge" :folge="frage.folge" :ohne-gesucht="!frage.legen && frage.zahl === undefined" />

    <!-- Hölzchen legen -->
    <template v-if="frage.legen && frage.folge">
      <section class="cf__feld" aria-label="Dein Feld">
        <h4 class="cf__feld-kopf">Lege hier Figur {{ frage.folge.n }}</h4>
        <div class="cf__feld-bild">
          <HoelzchenRaster :form="frage.folge.form" :m="frage.folge.n + 1" :gelegt="gelegt" @setzen="setzen" />
        </div>
        <p class="cf__hilfe">Tippe auf einen Platz oder streiche darüber, um Hölzchen zu legen. Streiche über Hölzchen, um sie wegzunehmen.</p>
      </section>
      <p class="cf__zaehler">Hölzchen: <b>{{ gelegtAnzahl }}</b></p>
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
        :class="[`cf__option--${BUCHSTABEN[i].toLowerCase()}`, { 'cf__option--gewaehlt': antwort === String(i), 'cf__option--blass': antwort !== '' && antwort !== String(i) }]"
        @click="emit('antwort', String(i))"
      >
        <span class="cf__buchstabe">{{ BUCHSTABEN[i] }}</span>
        <span class="cf__text">{{ a }}</span>
      </button>
    </div>

    <!-- Zahl eintippen -->
    <label v-else-if="frage.zahl !== undefined" class="cf__eingabe">
      <span class="cf__eingabe-text">Deine Antwort:</span>
      <input type="text" inputmode="decimal" autocomplete="off" maxlength="6" :value="antwort === WEISS_NICHT ? '' : antwort" aria-label="Deine Antwort" @input="emit('antwort', ($event.target as HTMLInputElement).value)" />
    </label>

    <button type="button" class="cf__weiss" :class="{ 'cf__weiss--aktiv': antwort === WEISS_NICHT }" :aria-pressed="antwort === WEISS_NICHT" @click="emit('antwort', antwort === WEISS_NICHT ? '' : WEISS_NICHT)">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1.9-1.1 1.6M12 16.8v.1" /></svg>
      Weiss ich nicht
    </button>
  </div>
</template>

<style scoped>
.cf { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); width: 100%; }
.cf__frage { margin: 0; align-self: flex-start; font-size: max(28px, var(--text-aufg-frage)); font-weight: 700; line-height: 1.2; color: var(--aufg-frage-text); text-wrap: pretty; }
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
  background: linear-gradient(180deg, var(--a1), var(--a2)); box-shadow: 0 4px 0 var(--kante); color: var(--aufg-frage-text);
  font-family: inherit; font-size: var(--text-aufg-antwort); font-weight: 700; text-align: left; cursor: pointer; transition: transform 0.12s ease, filter 0.12s ease, opacity 0.15s ease;
}
.cf__option--b { --a1: var(--aufg-antwort-b-1); --a2: var(--aufg-antwort-b-2); --kante: var(--aufg-antwort-b-kante); --bu: var(--aufg-antwort-b-buchstabe); }
.cf__option--c { --a1: var(--aufg-antwort-c-1); --a2: var(--aufg-antwort-c-2); --kante: var(--aufg-antwort-c-kante); --bu: var(--aufg-antwort-c-buchstabe); }
.cf__option--d { --a1: var(--aufg-antwort-d-1); --a2: var(--aufg-antwort-d-2); --kante: var(--aufg-antwort-d-kante); --bu: var(--aufg-antwort-d-buchstabe); }
.cf__option--e { --a1: var(--aufg-antwort-e-1); --a2: var(--aufg-antwort-e-2); --kante: var(--aufg-antwort-e-kante); --bu: var(--aufg-antwort-e-buchstabe); }
.cf__option:hover { transform: translateY(-2px); filter: brightness(1.05); }
.cf__option:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--kante); }
.cf__option--gewaehlt { outline: 5px solid var(--aufg-chip-akzent); outline-offset: 3px; }
.cf__option--blass { opacity: 0.6; }
.cf__buchstabe { flex: none; width: 46px; height: 46px; border-radius: 11px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; background: var(--aufg-buchstabe-flaeche); color: var(--bu); }
.cf__text { display: inline-flex; align-items: center; }

/* Zweit-Knopf wie auf der übrigen Webseite; gewählt bekommt er denselben Ring wie eine gewählte Antwort */
.cf__weiss { margin-top: 10px; display: inline-flex; align-items: center; gap: 10px; height: 56px; padding: 0 24px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-zweit-flaeche); color: var(--aufg-chip-text); font-family: inherit; font-size: 20px; font-weight: 700; cursor: pointer; transition: filter 0.12s ease, transform 0.12s ease; }
.cf__weiss:hover { filter: brightness(1.15); transform: translateY(-1px); }
.cf__weiss--aktiv { border-color: transparent; background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); outline: 4px solid var(--aufg-chip-akzent); outline-offset: 3px; }
.cf__eingabe { display: flex; align-items: center; gap: var(--abstand-3); }
.cf__eingabe-text { font-size: 22px; font-weight: 600; color: var(--aufg-text-klein); }
.cf__eingabe input { width: 160px; height: 72px; box-sizing: border-box; padding: 0 16px; border-radius: 12px; border: 2px solid var(--aufg-zweit-rand); background: var(--aufg-chip-flaeche); color: var(--aufg-frage-text); font-family: inherit; font-size: 38px; font-weight: 700; text-align: center; }
.cf__eingabe input:focus { outline: none; border-color: var(--farbe-akzent); }
@media (max-width: 760px) {
  .cf__wahl { grid-template-columns: minmax(0, 1fr); }
  .cf__option { height: 64px; padding: 0 14px; gap: 12px; font-size: 24px; }
}
</style>
