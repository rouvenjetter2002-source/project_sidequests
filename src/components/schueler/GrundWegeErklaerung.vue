<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Rechenwege } from '../../api/grundRueckwaerts'
import { leseRechnung, rechenkette, rechenText } from '../../api/grundRechenweg'
import MitmachAuswahl from './MitmachAuswahl.vue'
import MitmachNavigation from './MitmachNavigation.vue'

const props = defineProps<{ daten: Rechenwege; ohneSperre?: boolean }>()
const emit = defineEmits<{ fertig: [] }>()
const { loesungen, ablenker, zahlen, ziel } = props.daten
const schritt = ref(1)
const gegeben = ref<string[]>([])
const fehler = ref(0)
const meldung = ref('')
const optionen = [...loesungen, ...ablenker.slice(0, 2)].sort((a, b) => a.localeCompare(b))
const erledigt = computed(() => gegeben.value.length >= schritt.value)
const richtig = computed(() => optionen.indexOf(gegeben.value[schritt.value - 1]))
const gueltigeWege = computed(() => loesungen.filter(l => !gegeben.value.includes(l)).map(l => optionen.indexOf(l)))
const rechenweg = computed(() => gegeben.value.slice(0, schritt.value).map(t => {
  const steine = leseRechnung(t.replaceAll(' ', ''))!
  return rechenkette(steine)!.map(rechenText).join(' = ')
}))
function waehlen(i: number) {
  if (erledigt.value) return
  const text = optionen[i]
  const andere = loesungen.find(l => !gegeben.value.includes(l))!
  if (loesungen.includes(text) && !gegeben.value.includes(text)) {
    gegeben.value.push(text)
    meldung.value = 'Richtig. Prüfe zuerst die Klammer.'
    return
  }
  if (++fehler.value === 2) {
    gegeben.value.push(andere)
    meldung.value = 'Lösung. So kommt das gewünschte Ergebnis heraus.'
    return
  }
  meldung.value = gegeben.value.includes(text) ? 'Diese Rechnung hast du schon gewählt. Probiere andere Zeichen.'
    : 'Berechne zuerst die Klammer. Prüfe danach das zweite Zeichen.'
}
function wechseln(n: number) {
  if (n === 3) return emit('fertig')
  if (n === 1) gegeben.value = []
  if (n === 2 && !gegeben.value.length) gegeben.value = [loesungen[0]]
  schritt.value = n
  fehler.value = 0
  meldung.value = ''
}
</script>

<template>
  <section class="mg wege">
    <header class="mg__kopf">
      <h3>Erklärung</h3>
      <ol class="punkte" :aria-label="`Weg ${schritt} von 2`">
        <li v-for="i in 2" :key="i" class="punkt" :class="{ 'punkt--jetzt': i === schritt, 'punkt--da': i < schritt }" />
      </ol>
    </header>
    <div class="mg__karte">
      <div class="mg__text">
        <div class="mg__titel"><span :key="schritt" class="nr">{{ schritt }}</span>{{ schritt === 1 ? 'Finde einen ersten Weg' : 'Finde einen anderen Weg' }}</div>
        <p class="mg__satz">({{ zahlen[0] }} □ {{ zahlen[1] }}) □ {{ zahlen[2] }} = {{ ziel }}</p>
        <p class="mg__satz">Welche beiden Rechenzeichen passen?</p>
      </div>
      <div class="mg__buehne">
        <MitmachAuswahl :key="schritt" :optionen="optionen" :richtig="richtig" :weitere-gueltige="gueltigeWege"
          :geloest="erledigt" @wahl="waehlen" />
        <div class="prozesse">
          <p v-for="zeile in rechenweg" :key="zeile">{{ zeile }}</p>
        </div>
        <div class="mg__melde" role="status">
          <p v-if="meldung" class="mg__meldung" :class="{ 'mg__meldung--fehler': !erledigt }">{{ meldung }}</p>
        </div>
      </div>
    </div>
    <MitmachNavigation :zurueck-moeglich="schritt > 1" :letzte="schritt === 2" :geschafft="erledigt || !!ohneSperre"
      @zurueck="wechseln(schritt - 1)" @weiter="wechseln(schritt + 1)" />
  </section>
</template>

<style scoped src="./MitmachKarte.css"></style>
<style scoped>
.wege .mg__text { min-height: 0; }
.wege .mg__buehne { justify-content: flex-start; gap: var(--abstand-3); }
.wege .mg__melde { width: min(100%, var(--breite-aufg-breitbild)); text-align: center; }
.prozesse { text-align: center; color: var(--aufg-gold-text); font-size: var(--text-titel); font-weight: var(--gewicht-fett); }
.prozesse p { margin: var(--abstand-1) 0; }
@media (max-width: 760px) {
  .wege .mg__satz, .wege :deep(.opt), .prozesse { font-size: var(--text-gross); }
  .wege .mg__meldung { font-size: var(--text-normal); }
  .wege :deep(.opt) { padding-inline: var(--abstand-3); }
}
</style>
