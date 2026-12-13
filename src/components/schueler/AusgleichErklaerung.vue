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
const ersterSprung = computed(() => schritt.value > 1 || fertig.value)
const zweiterSprung = computed(() => schritt.value > 2 || (schritt.value === 2 && fertig.value))
const startX = art === 'plus' ? 54 : 306
const rundX = 360 - startX
const zielX = korrektur > 0 ? 282 : 78
const schritte = [
  {
    titel: 'Wähle die nähere runde Zahl',
    frage: `Welche runde Zahl liegt näher bei ${b}?`,
    optionen: rundzahlen.map(String), richtig: rundzahlen.indexOf(rund),
    tipp: `Vergleiche den Abstand von ${b} zu ${rundzahlen[0]} und zu ${rundzahlen[1]}.`,
    erklaerung: `Rechne zuerst ${ersterSchritt}. So kommst du zu ${zwischenwert}.`,
  },
  {
    titel: 'Gleiche den Unterschied aus',
    frage: `Welcher kleine Sprung fehlt nach ${ersterSchritt}?`,
    optionen: [mitVorzeichen(-Math.abs(korrektur)), mitVorzeichen(Math.abs(korrektur))],
    richtig: korrektur > 0 ? 1 : 0,
    tipp: `Vergleiche ${b} und ${rund}. Hast du beim grossen Sprung zu viel oder zu wenig ${art === 'plus' ? 'dazugezählt' : 'weggenommen'}?`,
    erklaerung: `Du hast ${Math.abs(korrektur)} zu ${rund > b ? 'viel' : 'wenig'} ${art === 'plus' ? 'dazugezählt' : 'weggenommen'}. Gehe zum Ausgleich nach ${korrektur > 0 ? 'rechts' : 'links'}.`,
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
        <div class="mg__melde" role="status">
          <p v-if="fertig" class="mg__meldung">{{ stand === 'richtig' ? 'Richtig.' : 'Lösung.' }} {{ karte.erklaerung }}</p>
          <p v-else-if="versuche" class="mg__meldung mg__meldung--fehler">{{ karte.tipp }}</p>
        </div>
      </div>
      <div class="mg__buehne">
        <div class="zahlenstrahlen">
          <svg viewBox="0 0 360 84" role="img" :aria-label="ersterSprung ? `Grosser Sprung von ${a} zu ${zwischenwert}` : `Start bei ${a}`">
            <line class="achse" x1="24" x2="336" y1="49" y2="49" />
            <path class="sprung" :class="{ sichtbar: ersterSprung }"
              :d="`M ${startX} 44 Q 180 -3 ${rundX} 44 m ${art === 'plus' ? -12 : 12} -2 l ${art === 'plus' ? 12 : -12} 2 l ${art === 'plus' ? -7 : 7} -9`" />
            <text class="sprungzahl" :class="{ sichtbar: ersterSprung }" x="180" y="19">{{ mitVorzeichen(zwischenwert - a) }}</text>
            <circle class="punkt-start" :cx="startX" cy="49" r="5" />
            <circle class="punkt-sprung" :style="{ transform: `translateX(${ersterSprung ? rundX : startX}px)` }" cy="49" r="6" />
            <text :x="startX" y="75">{{ a }}</text>
            <text :x="rundX" y="75" :class="{ verborgen: !ersterSprung }">{{ zwischenwert }}</text>
          </svg>
          <figure v-if="schritt > 1 || ersterSprung" class="detail">
            <figcaption>Ausgleich vergrössert</figcaption>
            <svg viewBox="0 0 360 84" role="img" :aria-label="zweiterSprung ? `Kleiner Sprung um ${Math.abs(korrektur)} nach ${korrektur > 0 ? 'rechts' : 'links'}` : `Ausgleich ab ${zwischenwert}`">
              <line class="achse" x1="24" x2="336" y1="49" y2="49" />
              <path class="sprung sprung--klein" :class="{ sichtbar: zweiterSprung }"
                :d="`M 180 44 Q ${(180 + zielX) / 2} 8 ${zielX} 44 m ${korrektur > 0 ? -12 : 12} -2 l ${korrektur > 0 ? 12 : -12} 2 l ${korrektur > 0 ? -7 : 7} -9`" />
              <text class="sprungzahl sprungzahl--klein" :class="{ sichtbar: zweiterSprung }" :x="(180 + zielX) / 2" y="20">{{ korrekturZeichen }}</text>
              <circle class="punkt-start" cx="180" cy="49" r="5" />
              <circle class="punkt-sprung punkt-sprung--klein" :style="{ transform: `translateX(${zweiterSprung ? zielX : 180}px)` }" cy="49" r="6" />
              <text x="180" y="75">{{ zwischenwert }}</text>
              <text v-if="schritt === 3" :x="zielX" y="75">{{ fertig ? ergebnis : '?' }}</text>
            </svg>
          </figure>
        </div>
        <MitmachAuswahl :key="schritt" :optionen="karte.optionen" :richtig="karte.richtig" :geloest="fertig" @wahl="pruefen"/>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="schritt > 1" :letzte="schritt === 3" :geschafft="fertig || !!ohneSperre"
      @zurueck="wechseln(schritt - 1)" @weiter="wechseln(schritt + 1)"/>
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.ausgleich .mg__text { min-height: 0; }
.ausgleich .mg__buehne { gap: var(--abstand-3); }
.zahlenstrahlen { width: min(100%, var(--breite-aufg-breitbild)); min-height: 205px; }
.detail { margin: 0; text-align: center; }
.detail figcaption { font-size: var(--text-normal); color: var(--farbe-text-leise); }
svg { display: block; width: 100%; max-height: 95px; }
svg text { fill: var(--aufg-frage-text); text-anchor: middle; font-weight: var(--gewicht-halbfett); font-size: var(--text-kachel); }
.achse { stroke: var(--farbe-text-leise); stroke-width: var(--linie-mittel); }
.sprung { fill: none; stroke: var(--aufg-antwort-a-1); stroke-width: var(--linie-aktiv); }
.sprung--klein { stroke: var(--aufg-gold-1); }
.sprungzahl, .punkt-sprung { fill: var(--aufg-antwort-a-1); }
.sprungzahl--klein, .punkt-sprung--klein { fill: var(--aufg-gold-1); }
.punkt-start { fill: var(--farbe-text-leise); }
.sprung, .sprungzahl, .verborgen { opacity: 0; }
.sichtbar { opacity: 1; }
@media (prefers-reduced-motion: no-preference) {
  .punkt-sprung { transition: transform var(--dauer-mittel) ease-out; }
  .sprung, .sprungzahl { transition: opacity var(--dauer-mittel) ease; }
}
@media (max-width: 760px) {
  .ausgleich .mg__satz { font-size: var(--text-gross); }
  .ausgleich .mg__meldung { font-size: var(--text-normal); }
  .ausgleich :deep(.opt) { padding-inline: var(--abstand-3); }
  .zahlenstrahlen { min-height: 170px; }
}
</style>
