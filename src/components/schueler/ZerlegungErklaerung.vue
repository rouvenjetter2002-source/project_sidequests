<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GrundZerlegung } from '../../api/types'
import { teilrechnungsAuswahl, zerlegungsAuswahl, zerlegungsRechnung } from '../../api/grundZerlegung'
import MitmachAuswahl from './MitmachAuswahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'
import MitmachZahl from './MitmachZahl.vue'

const props = defineProps<{ daten: GrundZerlegung; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { daten } = props
const { zahl, ersterTeil, faktor } = daten
const mal = daten.art === 'mal'
const sichtbareGruppen = Math.min(faktor, 6)
const { zweiterTeil, ersterWert, zweiterWert, rechnung, zusammen, ergebnis, zurueck } = zerlegungsRechnung(daten)
const zerlegung = `${ersterTeil} + ${zweiterTeil}`
const summe = `${ersterWert} + ${zweiterWert}`
const lueckenrechnung = `□ ${mal ? '·' : ':'} ${faktor} = ${summe}`
const schritt = ref(1)
const versuche = ref(0)
const stand = ref<'offen' | 'richtig' | 'loesung'>('offen')
const eingabe = ref('')
const fertig = computed(() => stand.value !== 'offen')
const zerlegt = computed(() => schritt.value > 1 || fertig.value)
const verteilt = computed(() => schritt.value === 3 || (schritt.value === 2 && fertig.value))

function mischen(texte: string[]) {
  const optionen = [...texte]
  for (let i = optionen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[optionen[i], optionen[j]] = [optionen[j], optionen[i]]
  }
  return optionen
}
const schritte = [
  daten.rueckwaerts ? {
    titel: 'Finde die fehlende Zahl',
    frage: 'Mit welcher Rechnung findest du die Zahl links?',
    optionen: mischen([zurueck, summe, `${ersterWert} ${mal ? '·' : ':'} ${faktor} + ${zweiterWert} ${mal ? '·' : ':'} ${faktor}`]),
    antwort: zurueck,
    tipp: mal ? 'Mit welcher Rechnung machst du das Malrechnen rückgängig?' : 'Mit welcher Rechnung machst du das Teilen rückgängig?',
    feedback: `${zurueck} = ${zerlegung} = ${zahl}.`,
  } : {
    titel: 'Zerlege die Zahl',
    frage: mal ? `Aus welchen Zehnern und Einern besteht ${zahl}?` : `Welche beiden Teile kannst du ohne Rest durch ${faktor} teilen?`,
    optionen: mischen(zerlegungsAuswahl(daten).map(a => a.text)),
    antwort: zerlegung,
    tipp: mal ? `Lies die Zehner und Einer von ${zahl} ab.` : `Prüfe bei beiden Zahlen, ob sie in der Malreihe von ${faktor} vorkommen.`,
    feedback: mal ? `In ${zahl} stecken ${ersterTeil} und ${zweiterTeil}.` : `Sowohl ${ersterTeil} als auch ${zweiterTeil} lassen sich ohne Rest durch ${faktor} teilen.`,
  },
  {
    titel: 'Rechne mit beiden Teilen',
    frage: `Welche Rechnung passt zu ${rechnung}?`,
    optionen: mischen(teilrechnungsAuswahl(daten).map(a => a.text)),
    antwort: zusammen,
    tipp: mal ? `In jeder der ${faktor} Reihen liegen beide Teile.` : `Verteile ${ersterTeil} und ${zweiterTeil} auf dieselben ${faktor} Gruppen.`,
    feedback: mal
      ? `Aus den beiden Teilen werden ${ersterWert} und ${zweiterWert}.`
      : `Jede Gruppe erhält zuerst ${ersterWert} und dann noch ${zweiterWert}.`,
  },
  {
    titel: 'Zähle zusammen',
    frage: mal ? 'Wie viele sind es insgesamt?' : 'Wie viele erhält jede Gruppe insgesamt?',
    optionen: [],
    antwort: String(ergebnis),
    tipp: `Zähle ${ersterWert} und ${zweiterWert} zusammen.`,
    feedback: `${ersterWert} + ${zweiterWert} = ${ergebnis}.`,
  },
]
const karte = computed(() => schritte[schritt.value - 1])
const richtig = computed(() => karte.value.optionen.indexOf(karte.value.antwort))

function pruefen(antwort: string) {
  if (fertig.value || !antwort.trim()) return
  if (antwort === karte.value.antwort) {
    stand.value = 'richtig'
  } else if (++versuche.value === 2) {
    stand.value = 'loesung'
    if (schritt.value === 3) eingabe.value = String(ergebnis)
  }
}
function wechseln(neu: number) {
  if (neu === 4) {
    emit('fertig')
    return
  }
  schritt.value = neu
  stand.value = 'offen'
  versuche.value = 0
  eingabe.value = ''
}
</script>

<template>
  <section class="mg zerlegung">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt} von 3`">
        <li v-for="i in 3" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === schritt, 'punkt--da': i < schritt }" />
      </ol>
    </header>
    <div class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span :key="schritt" class="nr">{{ schritt }}</span>{{ karte.titel }}</div>
        <p class="mg__satz rechnung">{{ daten.rueckwaerts && schritt === 1 ? lueckenrechnung : rechnung }}</p>
        <p class="mg__satz">{{ karte.frage }}</p>
      </div>
      <div class="mg__buehne">
        <div class="bild">
          <div v-if="schritt === 1" class="mengen">
            <span v-if="!zerlegt" class="menge ganz">{{ daten.rueckwaerts ? '?' : zahl }}</span>
            <template v-else>
              <span class="menge erster">{{ ersterTeil }}</span>
              <span class="menge zweiter">{{ zweiterTeil }}</span>
            </template>
          </div>
          <template v-else-if="schritt === 2">
            <p class="bildtext">{{ mal ? `${faktor} Reihen mit je ${zahl}` : `${ersterTeil} und ${zweiterTeil} auf ${faktor} Gruppen verteilen` }}</p>
            <div class="gruppen">
              <div v-for="i in sichtbareGruppen" :key="i" class="gruppe" :class="{ 'gruppe--leer': !mal && !verteilt }" :aria-label="`${mal ? 'Reihe' : 'Gruppe'} ${i}`">
                <span class="erster" :aria-hidden="!mal && !verteilt">{{ mal ? ersterTeil : ersterWert }}</span>
                <span class="zweiter" :aria-hidden="!mal && !verteilt">{{ mal ? zweiterTeil : zweiterWert }}</span>
              </div>
            </div>
            <p v-if="faktor > sichtbareGruppen" class="weitere">
              {{ faktor - sichtbareGruppen }} weitere {{ mal ? 'Reihen' : 'Gruppen' }}
            </p>
          </template>
          <div v-else class="mengen">
            <span class="menge erster">{{ ersterWert }}</span>
            <span aria-hidden="true">+</span>
            <span class="menge zweiter">{{ zweiterWert }}</span>
          </div>
        </div>
        <MitmachAuswahl v-if="schritt < 3" :key="schritt" :optionen="karte.optionen" :richtig="richtig"
          :geloest="fertig" @wahl="pruefen(karte.optionen[$event])" />
        <MitmachZahl v-else v-model="eingabe" :stellen="4" :ergebnis="stand" @pruefen="pruefen(eingabe)" />
        <div class="mg__melde" role="status">
          <p v-if="fertig" class="mg__meldung">{{ stand === 'richtig' ? 'Richtig.' : 'Lösung.' }} {{ karte.feedback }}</p>
          <p v-else-if="versuche" class="mg__meldung mg__meldung--fehler">{{ karte.tipp }}</p>
        </div>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="schritt > 1" :letzte="schritt === 3" :geschafft="fertig || !!ohneSperre"
      @zurueck="wechseln(schritt - 1)" @weiter="wechseln(schritt + 1)" />
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.zerlegung .mg__text { min-height: 0; }
.zerlegung .mg__satz { font-size: var(--text-titel); }
.zerlegung .rechnung { font-weight: var(--gewicht-fett); }
.zerlegung .mg__buehne { justify-content: flex-start; gap: var(--abstand-3); }
.zerlegung .mg__melde { width: min(100%, var(--breite-aufg-breitbild)); min-height: 2lh; text-align: center; }
.bild { width: min(100%, var(--breite-aufg-breitbild)); min-height: var(--hoehe-aufg-antwort); text-align: center; }
.bildtext { margin: 0 0 var(--abstand-2); color: var(--aufg-frage-text); font-size: var(--text-gross); }
.mengen { display: flex; align-items: center; justify-content: center; gap: var(--abstand-2); color: var(--aufg-frage-text); font-weight: var(--gewicht-fett); }
.menge { min-width: 4ch; padding: var(--abstand-3); border-radius: var(--radius-kachel); font-size: var(--text-abschnitt); }
.ganz { background: var(--aufg-gold-1); color: var(--aufg-knopf-text); }
.erster { background: var(--aufg-antwort-a-1); color: var(--aufg-knopf-text); }
.zweiter { background: var(--aufg-gold-1); color: var(--aufg-knopf-text); }
.gruppen { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); min-height: var(--hoehe-aufg-antwort); }
.gruppe { display: inline-flex; gap: var(--abstand-1); padding: var(--abstand-1); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-kachel); }
.gruppe--leer span { opacity: 0; }
.weitere { margin: var(--abstand-2) 0 0; color: var(--farbe-text-leise); font-size: var(--text-normal); }
.gruppe span { min-width: 2.5ch; padding: var(--abstand-1); border-radius: var(--radius-kachel); font-size: var(--text-normal); font-weight: var(--gewicht-halbfett); }
@media (prefers-reduced-motion: no-preference) {
  .menge.erster, .menge.zweiter { animation: erscheinen var(--dauer-mittel) ease-out both; }
  .gruppe span { transition: opacity var(--dauer-mittel) ease; }
  @keyframes erscheinen { from { opacity: 0; transform: translateY(calc(-1 * var(--abstand-2))); } }
}
@media (max-width: 760px) {
  .zerlegung .mg__satz { font-size: var(--text-gross); }
  .zerlegung .mg__meldung { font-size: var(--text-normal); }
  .zerlegung :deep(.opt) { padding-inline: var(--abstand-3); font-size: var(--text-gross); }
  .zerlegung :deep(.eingabe) { width: 5ch; }
  .gruppe { gap: var(--linie-mittel); }
  .gruppe span { font-size: var(--text-klein); }
}
</style>
