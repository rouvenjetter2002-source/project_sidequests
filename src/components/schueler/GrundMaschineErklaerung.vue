<script setup lang="ts">
import { computed, ref } from 'vue'
import { gegenSchritt, maschinenWerte, schrittText, type Rechenmaschine } from '../../api/grundRueckwaerts'
import type { Rechenzeichen } from '../../api/grundRechenweg'
import MitmachAuswahl from './MitmachAuswahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'
import MitmachZahl from './MitmachZahl.vue'

const props = defineProps<{ daten: Rechenmaschine; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { daten } = props
const werte = maschinenWerte(daten)
const luecke = daten.fehlenderSchritt
const anzahl = daten.schritte.length + (luecke ? 1 : 0) + 1
const index = ref(daten.schritte.length - 1)
const phase = ref<'schritt' | 'gegen' | 'zahl' | 'luecke' | 'probe' | 'fertig'>('schritt')
const rechenzeichen: Rechenzeichen[] = ['+', '−', '·', ':']
const aktuell = computed(() => daten.schritte[index.value])
const gegen = computed(() => gegenSchritt(aktuell.value))
const moment = computed(() => werte[index.value + 1])
const nummer = computed(() => {
  if (phase.value === 'probe' || phase.value === 'fertig') return anzahl
  if (phase.value === 'luecke') return anzahl - 1
  return daten.schritte.length - index.value
})
const optionen = computed(() => rechenzeichen.map(zeichen => schrittText({ zeichen, zahl: gegen.value.zahl })))
const richtig = computed(() => optionen.value.indexOf(schrittText(gegen.value)))
const eingabe = ref('')
const versuche = ref(0)
const meldung = ref('')
const fehler = ref(false)
const titel = computed(() => ({
  schritt: 'Wähle den Schritt', gegen: 'Wähle die Gegenrechnung', zahl: 'Rechne zurück',
  luecke: 'Fülle die Lücke', probe: 'Prüfe vorwärts', fertig: 'Die Probe stimmt',
}[phase.value]))
const frage = computed(() => {
  if (phase.value === 'schritt') return 'Welcher Schritt kommt auf dem Rückweg als Nächstes?'
  if (phase.value === 'gegen') return `Was macht ${schrittText(aktuell.value)} rückgängig?`
  if (phase.value === 'zahl') return `Was ergibt ${moment.value} ${schrittText(gegen.value)}?`
  if (phase.value === 'luecke') return `Welche Zahl passt? ${luecke!.ausgang} ${luecke!.zeichen} □ = ${daten.start}`
  if (phase.value === 'probe') return 'Prüfe deine Startzahl, indem du wieder vorwärts rechnest.'
  return 'Du kommst wieder beim Ergebnis der Maschine an.'
})

function weiterZu(n: typeof phase.value, text = '') {
  phase.value = n
  eingabe.value = ''
  versuche.value = 0
  fehler.value = false
  meldung.value = text
}
function waehleSchritt(i: number) {
  if (phase.value !== 'schritt') return
  if (i === index.value) return weiterZu('gegen')
  if (++versuche.value === 2) return weiterZu('gegen', `Jetzt kommt ${schrittText(aktuell.value)} dran.`)
  fehler.value = true
  meldung.value = 'Gehe vom Ergebnis aus zurück. Beginne mit dem letzten Schritt, den du noch nicht erledigt hast.'
}
function waehleGegen(i: number) {
  if (phase.value !== 'gegen') return
  if (i === richtig.value) return weiterZu('zahl')
  if (++versuche.value === 2) return weiterZu('zahl', `Die Gegenrechnung ist ${schrittText(gegen.value)}.`)
  fehler.value = true
  meldung.value = 'Welche Rechenart macht diesen Schritt rückgängig?'
}
function pruefen() {
  if (!eingabe.value || (phase.value !== 'zahl' && phase.value !== 'luecke')) return
  const beiLuecke = phase.value === 'luecke'
  const wert = beiLuecke ? luecke!.zahl : werte[index.value]
  const ok = Number(eingabe.value) === wert
  if (!ok && ++versuche.value === 1) {
    fehler.value = true
    meldung.value = beiLuecke ? 'Prüfe, wie sich die Zahl vor der Lücke zur Zahl danach verändert.' : 'Rechne nur die angezeigte Gegenrechnung aus.'
    return
  }
  const text = `${ok ? 'Richtig.' : 'Lösung.'} ${beiLuecke ? `${luecke!.ausgang} ${luecke!.zeichen} ${wert} = ${daten.start}.` : `${moment.value} ${schrittText(gegen.value)} = ${wert}.`}`
  if (beiLuecke) {
    weiterZu('probe', text)
  } else if (index.value === 0) {
    weiterZu(luecke ? 'luecke' : 'probe', text)
  } else {
    index.value--
    weiterZu('schritt', text)
  }
}
function zurueck() {
  if (phase.value === 'fertig') weiterZu('probe')
  else if (phase.value === 'probe') weiterZu(luecke ? 'luecke' : 'zahl')
  else if (phase.value === 'luecke') weiterZu('zahl')
  else if (phase.value === 'zahl') weiterZu('gegen')
  else if (phase.value === 'gegen') weiterZu('schritt')
  else if (index.value < daten.schritte.length - 1) {
    index.value++
    weiterZu('zahl')
  }
}
</script>

<template>
  <section class="mg maschine">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Schritt ${nummer} von ${anzahl}`">
        <li v-for="i in anzahl" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === nummer, 'punkt--da': i < nummer || phase === 'fertig' }" />
      </ol>
    </header>
    <div class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span :key="nummer" class="nr">{{ nummer }}</span>{{ titel }}</div>
        <p v-if="phase === 'luecke' && luecke?.vorrechnung" class="mg__satz">Links rechnest du zuerst {{ luecke.vorrechnung }} = {{ luecke.ausgang }}.</p>
        <p class="mg__satz">{{ frage }}</p>
      </div>
      <div class="mg__buehne">
        <template v-if="phase !== 'probe' && phase !== 'fertig'">
          <div class="hinweg" role="group" aria-label="Schritte auf dem Hinweg">
            <button v-for="(s, i) in daten.schritte" :key="i" type="button" class="schritt"
              :class="{ gewaehlt: i === index && phase !== 'schritt', erledigt: i > index || phase === 'luecke' }"
              :disabled="phase !== 'schritt' || i > index" @click="waehleSchritt(i)">{{ schrittText(s) }}</button>
          </div>
          <p v-if="phase !== 'luecke'" class="wert"><span>Zurück ab</span> {{ moment }}</p>
          <MitmachAuswahl v-if="phase === 'gegen'" :key="index" :optionen="optionen" :richtig="richtig" :geloest="false" @wahl="waehleGegen" />
          <MitmachZahl v-if="phase === 'zahl' || phase === 'luecke'" v-model="eingabe" :stellen="6" ergebnis="offen" @pruefen="pruefen" />
        </template>
        <button v-else-if="phase === 'probe'" type="button" class="pruefen" @click="weiterZu('fertig')">Probe anzeigen</button>
        <div v-else class="probe" aria-label="Probe vorwärts">
          <span v-if="luecke" class="zeile">{{ luecke.ausgang }} {{ luecke.zeichen }} {{ luecke.zahl }} = {{ daten.start }}</span>
          <span v-for="(s, i) in daten.schritte" :key="i" class="zeile">{{ werte[i] }} {{ schrittText(s) }} = {{ werte[i + 1] }}</span>
        </div>
        <div class="mg__melde" role="status">
          <p v-if="meldung" class="mg__meldung" :class="{ 'mg__meldung--fehler': fehler }">{{ meldung }}</p>
        </div>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="phase !== 'schritt' || index < daten.schritte.length - 1"
      :letzte="true" :geschafft="phase === 'fertig' || !!ohneSperre" @zurueck="zurueck" @weiter="emit('fertig')" />
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.maschine .mg__text { min-height: 0; }
.maschine .mg__buehne { justify-content: flex-start; gap: var(--abstand-3); }
.maschine .mg__melde { width: min(100%, var(--breite-aufg-breitbild)); text-align: center; }
.hinweg, .probe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--abstand-2); }
.schritt, .zeile {
  display: inline-grid; place-items: center; padding: var(--abstand-2); min-height: 2em;
  border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-kachel);
  background: var(--aufg-faerbe-leer); color: var(--aufg-frage-text); font: inherit; font-weight: var(--gewicht-fett);
  font-size: var(--text-titel); white-space: nowrap;
}
.schritt:not(:disabled) { cursor: pointer; }
.schritt:not(:disabled):hover, .schritt:focus-visible { background: var(--aufg-faerbe-hover); }
.gewaehlt { background: var(--aufg-gold-1); color: var(--aufg-knopf-text); }
.erledigt { opacity: .55; }
.wert { margin: 0; font-size: var(--text-kachel); font-weight: var(--gewicht-fett); color: var(--aufg-gold-text); }
.wert span { color: var(--aufg-frage-text); font-size: var(--text-gross); }
.maschine :deep(.eingabe) { width: 6ch; font-size: var(--text-kachel); }
@media (prefers-reduced-motion: no-preference) {
  .zeile { animation: probe var(--dauer-mittel) ease-out both; }
  @keyframes probe { from { opacity: .35; transform: translateY(var(--abstand-1)); } }
}
@media (max-width: 760px) {
  .maschine .mg__satz, .maschine :deep(.opt), .schritt, .zeile { font-size: var(--text-gross); }
  .maschine .mg__meldung { font-size: var(--text-normal); }
  .maschine :deep(.opt) { padding-inline: var(--abstand-3); }
}
</style>
