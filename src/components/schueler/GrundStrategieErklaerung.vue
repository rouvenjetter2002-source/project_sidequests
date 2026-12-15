<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GrundStrategieSchritt } from '../../api/grundStrategien'
import MitmachAuswahl from './MitmachAuswahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'
import MitmachZahl from './MitmachZahl.vue'

const props = defineProps<{ daten: GrundStrategieSchritt[]; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const nr = ref(0)
const schritt = computed(() => props.daten[nr.value])
const aktion = computed(() => schritt.value.aktion)
const zustand = ref<'offen' | 'richtig' | 'loesung'>('offen')
const fertig = computed(() => zustand.value !== 'offen')
const versuche = ref(0)
const eingabe = ref('')
const markiert = ref<number[]>([])

function pruefen(richtig: boolean) {
  if (fertig.value) return
  if (richtig) zustand.value = 'richtig'
  else if (++versuche.value >= 2) zustand.value = 'loesung'
  if (zustand.value === 'loesung' && aktion.value.art === 'zahl') eingabe.value = String(aktion.value.wert)
}

function pruefeZahl() {
  if (aktion.value.art === 'zahl' && eingabe.value) pruefen(Number(eingabe.value) === aktion.value.wert)
}

function markiere(produkt: number, antwort: number) {
  if (aktion.value.art !== 'faktoren' || fertig.value || markiert.value.includes(produkt)) return
  if (antwort !== aktion.value.produkte[produkt].richtig) {
    pruefen(false)
    return
  }
  markiert.value.push(produkt)
  if (markiert.value.length === aktion.value.produkte.length) pruefen(true)
}

function wechsle(index: number) {
  if (index === props.daten.length) return emit('fertig')
  nr.value = index
  eingabe.value = ''
  zustand.value = 'offen'
  versuche.value = 0
  markiert.value = []
}
</script>

<template>
  <section class="mg strategie">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${nr + 1} von ${daten.length}`">
        <li v-for="i in daten.length" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === nr + 1, 'punkt--da': i <= nr }" />
      </ol>
    </header>
    <div :key="nr" class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span class="nr">{{ nr + 1 }}</span>{{ schritt.titel }}</div>
        <p class="mg__satz">{{ schritt.frage }}</p>
        <div class="rechnungen">
          <p v-for="rechnung in schritt.rechnungen" :key="rechnung">{{ rechnung }}</p>
        </div>
      </div>
      <div class="mg__buehne">
        <div v-if="aktion.art === 'faktoren'" class="produkte">
          <div v-for="(produkt, i) in aktion.produkte" :key="i" class="produkt">
            <span class="produkt__name">{{ i + 1 }}. Produkt</span>
            <MitmachAuswahl :optionen="produkt.faktoren" :textteile="['', ' · ', '']" :richtig="produkt.richtig"
              :geloest="fertig || markiert.includes(i)" @wahl="markiere(i, $event)" />
          </div>
        </div>
        <MitmachAuswahl v-else-if="aktion.art === 'wahl'" :optionen="aktion.optionen" :richtig="aktion.richtig"
          :geloest="fertig" @wahl="pruefen($event === aktion.richtig)" />
        <MitmachZahl v-else v-model="eingabe" :stellen="String(aktion.wert).length" :ergebnis="zustand" @pruefen="pruefeZahl" />
      </div>
      <div class="auswertung" role="status">
        <div v-if="fertig" class="auswertung__ergebnis">
          <p v-for="zeile in schritt.ergebnis" :key="zeile">{{ zeile }}</p>
        </div>
        <p v-else-if="versuche" class="mg__meldung mg__meldung--fehler">{{ schritt.tipp }}</p>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="nr > 0" :letzte="nr === daten.length - 1" :geschafft="fertig || !!ohneSperre"
      @zurueck="wechsle(nr - 1)" @weiter="wechsle(nr + 1)" />
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.strategie .mg__text { justify-content: flex-start; min-height: 0; }
.strategie .mg__karte { min-height: calc(var(--abstand-6) * 12); gap: var(--abstand-3); }
.strategie .mg__buehne { flex: 0; min-height: calc(var(--abstand-6) * 3); gap: var(--abstand-2); }
.produkte { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-3) var(--abstand-5); }
.produkt { display: grid; justify-items: center; gap: var(--abstand-1); }
.produkt__name { color: var(--aufg-gold-text); font-size: var(--text-klein); font-weight: var(--gewicht-halbfett); }
.rechnungen { font-size: var(--text-titel); color: var(--aufg-frage-text); text-align: center; font-weight: var(--gewicht-fett); }
.rechnungen p, .auswertung__ergebnis p { margin: 0; text-wrap: balance; }
.auswertung { display: grid; align-content: start; justify-items: center; min-height: calc(var(--abstand-6) * 2); text-align: center; }
.auswertung__ergebnis {
  color: var(--aufg-gold-text);
  font-size: var(--text-titel);
  font-weight: var(--gewicht-fett);
  animation: satz-rein 0.4s ease-out;
}
@media (max-width: 760px) {
  .strategie .mg__satz, .rechnungen, .auswertung__ergebnis { font-size: var(--text-gross); }
  .strategie .mg__meldung { font-size: var(--text-normal); }
  .strategie :deep(.opt) { font-size: var(--text-normal); padding-inline: var(--abstand-3); }
  .strategie :deep(.zurueck), .strategie :deep(.weiter) { padding-inline: var(--abstand-3); }
}
@media (prefers-reduced-motion: reduce) {
  .auswertung__ergebnis { animation: none; }
}
</style>
