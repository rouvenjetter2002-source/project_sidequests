<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GrundUmformung } from '../../api/types'
import { umformung } from '../../api/grundUmformen'
import MitmachAuswahl from './MitmachAuswahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'
import MitmachZahl from './MitmachZahl.vue'

const props = defineProps<{ daten: GrundUmformung; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { daten } = props
const { a, b } = daten
const { original, neu, wert } = umformung(daten)

interface Karte {
  titel: string
  frage: string
  richtig: string
  optionen: string[]
  tipp: string
  feedback: string
}

function karten(): Karte[] {
  const ergebnis = {
    titel: 'Rechne fertig', frage: `Was ergibt ${neu}?`, richtig: String(wert), optionen: [],
    tipp: 'Rechne mit der umgeformten Rechnung.', feedback: `${original} = ${neu} = ${wert}.`,
  }
  if (daten.art === 'faktoren') {
    const { teiler } = daten
    const mal = `Mit ${teiler} malnehmen`
    return [{
      titel: 'Ändere beide Faktoren',
      frage: `Du teilst ${a} durch ${teiler}. Was machst du mit ${b}, damit das Produkt gleich bleibt?`,
      richtig: mal, optionen: [`Durch ${teiler} teilen`, mal, 'Die Zahl behalten'],
      tipp: `Der erste Faktor wird ${teiler}-mal kleiner. Wie muss sich der zweite ändern?`,
      feedback: `Teile ${a} durch ${teiler}. Multipliziere gleichzeitig ${b} mit ${teiler}.`,
    }, {
      titel: 'Berechne den neuen Faktor',
      frage: `Was ergibt ${b} · ${teiler}?`, richtig: String(b * teiler), optionen: [],
      tipp: 'Multipliziere den zweiten Faktor mit derselben Zahl.', feedback: `Jetzt kannst du ${neu} rechnen.`,
    }, ergebnis]
  }
  const { faktor, minus } = daten
  const zeichen = minus ? '−' : '+'
  if (daten.art === 'klammer') {
    const klammer = `${a} ${zeichen} ${b}`
    return [{
      titel: 'Finde die gemeinsame Zahl',
      frage: 'Welche Zahl wird in beiden Teilrechnungen malgenommen?',
      richtig: String(faktor), optionen: [...new Set([a, faktor, b, faktor + 1])].sort((u, v) => u - v).map(String),
      tipp: 'Welche Zahl siehst du hinter beiden Malzeichen?',
      feedback: `${faktor} kommt in beiden Malrechnungen vor. Diese Zahl bleibt neben der Klammer stehen.`,
    }, {
      titel: 'Fülle die Klammer',
      frage: 'Welche Rechnung gehört in die Klammer?',
      richtig: klammer, optionen: [`${a} + ${b}`, `${a} − ${b}`, `${a} · ${b}`],
      tipp: 'Schau auf das Zeichen zwischen den beiden Malrechnungen.',
      feedback: `In der Klammer steht ${klammer}. Danach rechnest du das Mal.`,
    }, ergebnis]
  }
  const tun = minus ? 'Abziehen' : 'Dazuzählen'
  return [{
    titel: 'Finde den kleinen Teil',
    frage: `Du rechnest zuerst ${a} · ${faktor}. Welche Zahl musst du auch mit ${faktor} malnehmen?`,
    richtig: String(b), optionen: [b + 1, b, b + 2].map(String),
    tipp: `Wie weit liegen ${a + (minus ? -b : b)} und ${a} auseinander?`,
    feedback: `Der Abstand beträgt ${b}. Deshalb brauchst du auch ${b} · ${faktor}.`,
  }, {
    titel: 'Plus oder Minus?',
    frage: `Was machst du mit ${b} · ${faktor}, nachdem du ${a} · ${faktor} gerechnet hast?`,
    richtig: tun, optionen: ['Dazuzählen', 'Abziehen'],
    tipp: `Hast du mit ${a} zu viel oder zu wenig gerechnet?`,
    feedback: `Jetzt hast du beide Malrechnungen. Rechne ${neu}.`,
  }, ergebnis]
}

const schritte = karten()
const schritt = ref(1)
const karte = computed(() => schritte[schritt.value - 1])
const versuche = ref(0)
const stand = ref<'offen' | 'richtig' | 'loesung'>('offen')
const fertig = computed(() => stand.value !== 'offen')
const eingabe = ref('')

function pruefen(wahl: string) {
  if (fertig.value || !wahl.trim()) return
  if (wahl === karte.value.richtig) {
    stand.value = 'richtig'
  } else if (++versuche.value === 2) {
    stand.value = 'loesung'
    if (!karte.value.optionen.length) eingabe.value = karte.value.richtig
  }
}
function wechseln(n: number) {
  if (n === 4) {
    emit('fertig')
    return
  }
  schritt.value = n
  versuche.value = 0
  stand.value = 'offen'
  eingabe.value = ''
}
</script>

<template>
  <section class="mg umformen">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${schritt} von 3`">
        <li v-for="i in 3" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === schritt, 'punkt--da': i < schritt }" />
      </ol>
    </header>
    <div class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span :key="schritt" class="nr">{{ schritt }}</span>{{ karte.titel }}</div>
        <p class="mg__satz">{{ original }}</p>
        <p class="mg__satz">{{ karte.frage }}</p>
      </div>
      <div class="mg__buehne">
        <div class="bild">
          <template v-if="daten.art === 'faktoren' && schritt < 3">
            <div :key="`${schritt}-${fertig}`" class="paare">
              <div class="paar">
                <span class="chip erster">{{ schritt === 1 ? a : a / daten.teiler }}</span>
                <span v-if="schritt === 1" class="schilder">: {{ daten.teiler }}</span>
              </div>
              <span>·</span>
              <div class="paar">
                <span class="chip zweiter">{{ schritt === 1 ? b : fertig ? b * daten.teiler : '?' }}</span>
                <span v-if="schritt === 1" class="schilder" :class="{ unsichtbar: !fertig }">· {{ daten.teiler }}</span>
              </div>
            </div>
          </template>
          <template v-else-if="daten.art === 'klammer' && schritt < 3">
            <div :key="`${schritt}-${fertig}`" class="paare">
              <span v-if="schritt === 1" class="chip">{{ a }} · <b :class="{ faktor: fertig }">{{ daten.faktor }}</b></span>
              <span v-if="schritt === 1">{{ daten.minus ? '−' : '+' }}</span>
              <span v-if="schritt === 1" class="chip">{{ b }} · <b :class="{ faktor: fertig }">{{ daten.faktor }}</b></span>
              <span v-else class="chip erster">{{ fertig ? `(${a} ${daten.minus ? '−' : '+'} ${b})` : '(?)' }}</span>
              <span v-if="schritt === 2">·</span>
              <span v-if="schritt === 2" class="chip zweiter">{{ daten.faktor }}</span>
            </div>
          </template>
          <template v-else-if="daten.art === 'runden' && schritt < 3">
            <div :key="`${schritt}-${fertig}`" class="paare">
              <span class="chip erster">{{ schritt === 1 ? a : `${a} · ${daten.faktor}` }}</span>
              <span>{{ schritt === 2 && !fertig ? '?' : daten.minus ? '−' : '+' }}</span>
              <span class="chip zweiter">{{ schritt === 2 ? `${b} · ${daten.faktor}` : fertig ? b : '?' }}</span>
            </div>
          </template>
          <div v-else class="paare"><span class="chip erster">{{ neu }}</span></div>
        </div>
        <MitmachAuswahl v-if="karte.optionen.length" :key="schritt" :optionen="karte.optionen"
          :richtig="karte.optionen.indexOf(karte.richtig)" :geloest="fertig" @wahl="pruefen(karte.optionen[$event])" />
        <MitmachZahl v-else v-model="eingabe" :stellen="6" :ergebnis="stand" @pruefen="pruefen(eingabe)" />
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
.umformen .mg__text { min-height: 0; }
.umformen .mg__buehne { justify-content: flex-start; gap: var(--abstand-3); }
.umformen .mg__melde { width: min(100%, var(--breite-aufg-breitbild)); text-align: center; }
.bild { display: grid; place-items: center; min-height: calc(var(--hoehe-aufg-antwort) + var(--abstand-4)); width: 100%; }
.paare { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: center; gap: var(--abstand-2); font-size: var(--text-abschnitt); font-weight: var(--gewicht-fett); }
.paar { display: grid; justify-items: center; gap: var(--abstand-1); }
.chip { padding: var(--abstand-2) var(--abstand-3); border-radius: var(--radius-kachel); background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); white-space: nowrap; }
.erster, .zweiter { color: var(--aufg-knopf-text); }
.erster { background: var(--aufg-antwort-a-1); }
.zweiter { background: var(--aufg-gold-1); }
.faktor, .schilder { color: var(--aufg-gold-text); }
.schilder { font-size: var(--text-normal); }
.unsichtbar { visibility: hidden; }
.umformen :deep(.eingabe) { width: 6ch; font-size: var(--text-kachel); }
@media (prefers-reduced-motion: no-preference) {
  .paare { animation: sichtbar var(--dauer-mittel) ease-out both; }
  @keyframes sichtbar { from { opacity: .55; transform: translateY(var(--abstand-1)); } }
}
@media (max-width: 760px) {
  .umformen .mg__satz, .umformen :deep(.opt) { font-size: var(--text-gross); }
  .umformen .mg__meldung { font-size: var(--text-normal); }
  .umformen :deep(.opt) { padding-inline: var(--abstand-3); }
  .paare { font-size: var(--text-titel); }
}
</style>
