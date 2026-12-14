<script setup lang="ts">
import { computed, ref } from 'vue'
import { ersetzeSchritt, moeglicheSchritte, rechenkette, rechenText, rechenzeichen, type Rechenstein, type Rechenschritt } from '../../api/grundRechenweg'
import MitmachZahl from './MitmachZahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'

const props = defineProps<{ daten: { steine: Rechenstein[] }; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const pfad = ref<Rechenstein[][]>([props.daten.steine])
const anzahl = (rechenkette(props.daten.steine)?.length ?? 1) - 1
const zeile = computed(() => pfad.value.at(-1)!)
const nummer = computed(() => Math.min(pfad.value.length, anzahl))
const fertig = computed(() => zeile.value.length === 1)
const erlaubt = computed(() => moeglicheSchritte(zeile.value) ?? [])
const aktiv = ref<Rechenschritt>()
const eingabe = ref('')
const versuche = ref(0)
const rueckmeldung = ref('')
const art = ref<'tipp' | 'richtig' | 'loesung'>('tipp')

function operatorName(index: number): string {
  return typeof zeile.value[index - 1] === 'number' && typeof zeile.value[index + 1] === 'number'
    ? `Teilrechnung ${rechenText(zeile.value.slice(index - 1, index + 2))} auswählen`
    : `Rechenzeichen ${zeile.value[index]} auswählen`
}
function operatorWahl(index: number) {
  if (aktiv.value || fertig.value) return
  const gefunden = erlaubt.value.find(s => s.operator === index)
  if (gefunden) {
    aktiv.value = gefunden
    rueckmeldung.value = ''
    versuche.value = 0
    return
  }
  art.value = 'tipp'
  rueckmeldung.value = erlaubt.value.some(s => s.tiefe > 0)
    ? 'Rechne zuerst in der Klammer.'
    : erlaubt.value.some(s => s.zeichen === ':' || s.zeichen === '·')
      ? 'Mal und Geteilt kommen vor Plus und Minus. Mal und Geteilt sind gleichrangig. In einer Kette gehst du von links nach rechts.'
      : 'Beginne bei dieser Kette mit der linken Rechnung.'
  if (++versuche.value === 2) {
    aktiv.value = erlaubt.value[0]
    versuche.value = 0
    art.value = 'loesung'
    rueckmeldung.value = `Jetzt ist ${aktiv.value.text} an der Reihe.`
  }
}
function pruefen() {
  const schritt = aktiv.value
  if (!schritt || !eingabe.value) return
  const richtig = Number(eingabe.value) === schritt.wert
  if (!richtig && ++versuche.value === 1) {
    art.value = 'tipp'
    rueckmeldung.value = `Rechne nur den markierten Teil ${schritt.text}.`
    return
  }
  art.value = richtig ? 'richtig' : 'loesung'
  rueckmeldung.value = `${schritt.text} = ${schritt.wert}. Die Zahl ersetzt die markierte Teilrechnung.`
  pfad.value = [...pfad.value, ersetzeSchritt(zeile.value, schritt)]
  aktiv.value = undefined
  eingabe.value = ''
  versuche.value = 0
}
function zurueck() {
  if (!aktiv.value && pfad.value.length > 1) pfad.value = pfad.value.slice(0, -1)
  aktiv.value = undefined
  eingabe.value = ''
  versuche.value = 0
  rueckmeldung.value = ''
}
</script>

<template>
  <section class="mg rechenweg">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${nummer} von ${anzahl}`">
        <li v-for="i in anzahl" :key="i" class="punkt" :class="{ 'punkt--jetzt': !fertig && i === nummer, 'punkt--da': fertig || i < nummer }" />
      </ol>
    </header>
    <div class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel">
          <span class="nr">{{ nummer }}</span>
          {{ fertig ? 'Ergebnis' : aktiv ? 'Rechne den markierten Teil' : 'Was kommt als Nächstes?' }}
        </div>
        <p class="mg__satz">{{ fertig ? rechenText(daten.steine) : aktiv ? aktiv.text : 'Tippe auf das passende Rechenzeichen.' }}</p>
      </div>
      <div class="mg__buehne">
        <div class="anzeige">
          <div :key="pfad.length" class="ausdruck" :aria-label="rechenText(zeile)">
            <template v-for="(z, i) in zeile" :key="i">
              <button v-if="rechenzeichen(z) && !aktiv && !fertig" type="button" class="zeichen"
                :aria-label="operatorName(i)" @click="operatorWahl(i)">{{ z }}</button>
              <span v-else-if="aktiv && i === aktiv.von" class="stein markiert">{{ rechenText(zeile.slice(aktiv.von, aktiv.bis + 1)) }}</span>
              <span v-else-if="!aktiv || i < aktiv.von || i > aktiv.bis" class="stein">{{ z }}</span>
            </template>
          </div>
        </div>
        <div class="antwort">
          <MitmachZahl v-if="aktiv" v-model="eingabe" :stellen="5" ergebnis="offen" @pruefen="pruefen" />
        </div>
        <div class="mg__melde" role="status">
          <p v-if="rueckmeldung" class="mg__meldung" :class="{ 'mg__meldung--fehler': art === 'tipp' }">
            {{ art === 'richtig' ? 'Richtig. ' : art === 'loesung' ? 'Lösung. ' : '' }}{{ rueckmeldung }}
          </p>
        </div>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="pfad.length > 1 || !!aktiv" :letzte="true"
      :geschafft="fertig || !!ohneSperre" @zurueck="zurueck" @weiter="emit('fertig')" />
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.rechenweg .mg__text { min-height: 0; }
.rechenweg .mg__buehne { justify-content: flex-start; gap: var(--abstand-3); }
.rechenweg .mg__melde { width: min(100%, var(--breite-aufg-breitbild)); text-align: center; }
.anzeige { display: grid; place-items: center; min-height: calc(var(--hoehe-aufg-antwort) + var(--abstand-3)); width: 100%; }
.ausdruck {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-1);
  color: var(--aufg-frage-text); font-size: var(--text-kachel); font-weight: var(--gewicht-fett);
}
.stein, .zeichen { display: inline-grid; place-items: center; min-width: 1.5em; min-height: 1.75em; border-radius: var(--radius-kachel); }
.zeichen { font: inherit; color: var(--aufg-gold-text); background: var(--aufg-faerbe-leer); border: var(--linie-aktiv) solid var(--aufg-gold-rand); cursor: pointer; }
.zeichen:hover, .zeichen:focus-visible { background: var(--aufg-faerbe-hover); }
.markiert { background: var(--aufg-gold-hinter); color: var(--aufg-gold-text); padding-inline: var(--abstand-2); white-space: nowrap; }
.antwort { min-height: var(--hoehe-aufg-antwort); }
.antwort :deep(.eingabe) { width: 5ch; font-size: var(--text-kachel); }
@media (prefers-reduced-motion: no-preference) {
  .ausdruck { animation: einsetzen var(--dauer-mittel) ease-out; }
  @keyframes einsetzen { from { opacity: .35; transform: translateY(var(--abstand-1)); } }
}
@media (max-width: 760px) {
  .ausdruck { font-size: var(--text-titel); }
  .stein { min-width: 1ch; }
  .zeichen { min-width: 1.9em; min-height: 1.9em; }
  .rechenweg .mg__satz { font-size: var(--text-gross); }
  .rechenweg .mg__meldung { font-size: var(--text-normal); }
}
</style>
