<script setup lang="ts">
/* Das Formular einer Standortbestimmung */
import { computed, ref } from 'vue'
import { standortFehlt } from '../../api'
import { useProjektBlatt } from '../../composables/projektBlatt'
import PuReihe from './PuReihe.vue'

const props = defineProps<{ art: 'standort1' | 'standort2' }>()
const { daten, blatt, statusText, fehler, einreichen, projekt } = useProjektBlatt(props.art, { getan: '', gut: '', schwer: '', next: '', frage: '' })
const FELDER = [
  { feld: 'getan', titel: 'Daran habe ich gearbeitet', hilfe: 'Fass kurz zusammen, was du bisher gemacht hast.', zeilen: 4 },
  { feld: 'gut', titel: 'Das ist mir gut gelungen', hilfe: 'Darauf bist du stolz.', zeilen: 3 },
  { feld: 'schwer', titel: 'Das war schwierig', hilfe: '', zeilen: 3 },
  { feld: 'next', titel: 'Meine nächsten Schritte', hilfe: 'Schreib dazu, bis wann du sie erledigst.', zeilen: 4 },
  { feld: 'frage', titel: 'Fragen und Wünsche', hilfe: 'Das möchtest du besprechen.', zeilen: 3 },
] as const
const versucht = ref(false)
const laeuft = ref(false)
const fehlt = computed(() => (versucht.value ? standortFehlt(daten) || fehler.value : ''))
async function senden() {
  versucht.value = true
  fehler.value = ''
  if (laeuft.value || standortFehlt(daten)) return
  laeuft.value = true
  await einreichen()
  laeuft.value = false
}
</script>

<template>
  <div v-if="blatt?.stand === 'zurueck'" class="pu-warnung" role="status"><strong>Bitte überarbeiten</strong><span>{{ blatt.rueckmeldung }}</span></div>
  <section class="pu-tafel pu-tafel--formular">
    <div class="pu-formkopf"><h2>Hier stehe ich heute</h2><span class="pu-hilfe">{{ [projekt.name, projekt.klasse].filter(Boolean).join(', ') }}</span></div>
    <PuReihe v-for="f in FELDER" :key="f.feld" :titel="f.titel" :hilfe="f.hilfe" :fuer="`pu-${f.feld}`"><textarea :id="`pu-${f.feld}`" v-model="daten[f.feld]" class="pu-feld" :rows="f.zeilen" maxlength="3000" /></PuReihe>
    <div class="pu-senden">
      <button type="button" class="stein-knopf" :disabled="laeuft" @click="senden">Einreichen</button>
      <span class="pu-hilfe" role="status">{{ statusText }}</span>
      <p v-if="fehlt" class="pu-fehlt" role="alert">{{ fehlt }}</p>
    </div>
  </section>
</template>
