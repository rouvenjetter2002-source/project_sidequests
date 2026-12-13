<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GrundAusgleich } from '../../api/types'
import { ausgleichsSchritte, mitVorzeichen } from '../../api/grundAusgleich'
import MitmachAuswahl from './MitmachAuswahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'

const props = defineProps<{ daten: GrundAusgleich; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { a, b, rund, art } = props.daten
const { original, ersterSchritt, hilfsrechnung, zwischenwert, korrektur, korrekturZeichen, ergebnis, rundzahlen } = ausgleichsSchritte(props.daten)
const schritt = ref(1)
const versuche = ref(0)
const stand = ref<'offen' | 'richtig' | 'loesung'>('offen')
const fertig = computed(() => stand.value !== 'offen')
const gross = computed(() => schritt.value === 1)
const zeigtSprung = computed(() => fertig.value || schritt.value === 3)
const vonX = computed(() => gross.value ? (art === 'plus' ? 54 : 306) : (korrektur > 0 ? 126 : 234))
const nachX = computed(() => 360 - vonX.value)
const richtung = computed(() => nachX.value > vonX.value ? 1 : -1)
const start = computed(() => gross.value ? a : zwischenwert)
const ziel = computed(() => gross.value ? zwischenwert : ergebnis)
const sprungwert = computed(() => gross.value ? mitVorzeichen(zwischenwert - a) : korrekturZeichen)
const bogen = computed(() => `M ${vonX.value} 45 Q 180 3 ${nachX.value} 45`)
const pfeilspitze = computed(() => `M ${nachX.value - 13 * richtung.value} 43 L ${nachX.value} 45 l ${-8 * richtung.value} -11`)

const schritte = [
  {
    titel: 'Runde die zweite Zahl',
    frage: `Welche runde Zahl liegt näher bei ${b}?`,
    optionen: rundzahlen.map(String), richtig: rundzahlen.indexOf(rund),
    tipp: `Vergleiche den Abstand von ${b} zu ${rundzahlen[0]} und zu ${rundzahlen[1]}.`,
    erklaerung: `Rechne zuerst ${ersterSchritt}. So kommst du zu ${zwischenwert}.`,
  },
  {
    titel: 'Gleiche aus',
    frage: `Welcher kleine Sprung fehlt ab ${zwischenwert}?`,
    optionen: [mitVorzeichen(-Math.abs(korrektur)), mitVorzeichen(Math.abs(korrektur))],
    richtig: korrektur > 0 ? 1 : 0,
    tipp: `Vergleiche ${b} und ${rund}. Hast du beim grossen Sprung zu viel oder zu wenig ${art === 'plus' ? 'dazugezählt' : 'weggenommen'}?`,
    erklaerung: `Du hast ${Math.abs(korrektur)} zu ${rund > b ? 'viel' : 'wenig'} ${art === 'plus' ? 'dazugezählt' : 'weggenommen'}. Springe ${Math.abs(korrektur)} nach ${korrektur > 0 ? 'rechts' : 'links'}.`,
  },
  {
    titel: 'Bestimme das Ergebnis',
    frage: `Bei welcher Zahl landest du mit ${hilfsrechnung}?`,
    optionen: [ergebnis, zwischenwert, zwischenwert - korrektur].sort((u, v) => u - v).map(String),
    richtig: korrektur > 0 ? 2 : 0,
    tipp: `Starte bei ${zwischenwert}. Folge dem kleinen Pfeil um ${Math.abs(korrektur)} nach ${korrektur > 0 ? 'rechts' : 'links'}.`,
    erklaerung: `${hilfsrechnung} = ${ergebnis}.`,
  },
]
const karte = computed(() => schritte[schritt.value - 1])

function pruefen(wahl: number) {
  if (wahl === karte.value.richtig) {
    stand.value = 'richtig'
  } else if (++versuche.value === 2) {
    stand.value = 'loesung'
  }
}

function wechseln(neu: number) {
  if (neu === 4) {
    emit('fertig')
  } else {
    schritt.value = neu
    versuche.value = 0
    stand.value = 'offen'
  }
}
</script>

<template>
  <section class="mg ausgleich">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt} von 3`">
        <li v-for="i in 3" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === schritt, 'punkt--da': i < schritt }"/>
      </ol>
    </header>
    <div class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span :key="schritt" class="nr">{{ schritt }}</span>{{ karte.titel }}</div>
        <p class="mg__satz">{{ original }}</p>
        <p class="mg__satz">{{ karte.frage }}</p>
      </div>
      <div class="mg__buehne">
        <figure class="zahlenstrahl" :class="{ 'zahlenstrahl--ausgleich': !gross }">
          <div class="sprungwert" :class="{ sichtbar: zeigtSprung }" aria-hidden="true">{{ sprungwert }}</div>
          <svg :key="gross ? 'runden' : 'ausgleichen'" viewBox="0 0 360 62" role="img"
            :aria-label="zeigtSprung ? `Von ${start} mit ${sprungwert}` : `Start bei ${start}`">
            <line class="achse" x1="25" x2="335" y1="52" y2="52" />
            <g class="sprung" :class="{ sichtbar: zeigtSprung }">
              <path :d="bogen" />
              <path :d="pfeilspitze" />
            </g>
            <circle class="punkt-start" :cx="vonX" cy="52" r="4" />
            <circle class="punkt-sprung" :style="{ transform: `translateX(${zeigtSprung ? nachX : vonX}px)` }" cy="52" r="6" />
          </svg>
          <div class="strahlwerte" aria-hidden="true">
            <span :style="{ left: `${vonX / 3.6}%` }">{{ start }}</span>
            <span v-if="zeigtSprung" :style="{ left: `${nachX / 3.6}%` }">{{ gross || (schritt === 3 && fertig) ? ziel : '?' }}</span>
          </div>
        </figure>
        <MitmachAuswahl :key="schritt" :optionen="karte.optionen" :richtig="karte.richtig" :geloest="fertig" @wahl="pruefen"/>
        <div class="mg__melde" role="status">
          <p v-if="fertig" class="mg__meldung">{{ stand === 'richtig' ? 'Richtig.' : 'Lösung.' }} {{ karte.erklaerung }}</p>
          <p v-else-if="versuche" class="mg__meldung mg__meldung--fehler">{{ karte.tipp }}</p>
        </div>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="schritt > 1" :letzte="schritt === 3" :geschafft="fertig || !!ohneSperre"
      @zurueck="wechseln(schritt - 1)" @weiter="wechseln(schritt + 1)"/>
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.ausgleich .mg__text { min-height: 0; }
.ausgleich .mg__buehne { justify-content: flex-start; gap: var(--abstand-4); }
.ausgleich .mg__melde {
  width: min(100%, var(--breite-aufg-breitbild));
  min-height: 2lh;
  font-size: var(--text-gross);
  line-height: 1.4;
  text-align: center;
}
.zahlenstrahl {
  --sprungfarbe: var(--aufg-antwort-a-1);
  width: min(100%, calc(var(--breite-aufg-breitbild) * .7));
  margin: 0;
}
.zahlenstrahl--ausgleich { --sprungfarbe: var(--aufg-gold-1); }
.sprungwert {
  text-align: center;
  font-size: var(--text-abschnitt);
  font-weight: var(--gewicht-fett);
  color: var(--sprungfarbe);
}
svg { display: block; width: 100%; }
.strahlwerte {
  position: relative;
  min-height: 1.5em;
  color: var(--aufg-frage-text);
  font-size: var(--text-abschnitt);
  font-weight: var(--gewicht-halbfett);
  font-variant-numeric: tabular-nums;
}
.strahlwerte span { position: absolute; transform: translateX(-50%); }
.achse { stroke: var(--farbe-text-leise); stroke-width: var(--linie-mittel); }
.sprung { fill: none; stroke: var(--sprungfarbe); stroke-width: var(--linie-aktiv); stroke-linecap: round; stroke-linejoin: round; }
.punkt-start { fill: var(--farbe-text-leise); }
.punkt-sprung { fill: var(--sprungfarbe); }
.sprung, .sprungwert { opacity: 0; }
.sichtbar { opacity: 1; }
@media (prefers-reduced-motion: no-preference) {
  .punkt-sprung { transition: transform var(--dauer-mittel) ease-out; }
  .sprung, .sprungwert { transition: opacity var(--dauer-mittel) ease; }
}
@media (max-width: 760px) {
  .ausgleich .mg__satz { font-size: var(--text-gross); }
  .ausgleich .mg__melde { min-height: 3lh; font-size: var(--text-normal); }
  .ausgleich .mg__meldung { font-size: inherit; }
  .ausgleich :deep(.opt) { padding-inline: var(--abstand-3); }
}
</style>
