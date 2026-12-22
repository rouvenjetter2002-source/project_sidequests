<script setup lang="ts">
/* Ferien eintragen: In einer Ferienwoche bleibt die Flamme der Kinder, auch wenn sie nicht üben */
import { onMounted, ref } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import { tagLang, ferienFehler, hubFerienEintragen, hubFerienLaden, hubFerienLoeschen, type Ferien } from '../../api'

const emit = defineEmits<{ geaendert: [] }>()
const liste = ref<Ferien[]>([])
const laedt = ref(true)
const speichert = ref(false)
const fehler = ref('')
const neu = ref({ name: '', von: '', bis: '' })
const offen = ref(false)

async function laden() {
  try { liste.value = await hubFerienLaden() } catch (e) { fehler.value = (e as Error).message } finally { laedt.value = false }
}
onMounted(laden)
async function eintragen() {
  fehler.value = ferienFehler(neu.value)
  if (fehler.value || speichert.value) return
  speichert.value = true
  try {
    await hubFerienEintragen(neu.value)
    neu.value = { name: '', von: '', bis: '' }
    offen.value = false
    emit('geaendert')
    await laden()
  } catch (e) { fehler.value = (e as Error).message } finally { speichert.value = false }
}
function abbrechen() {
  offen.value = false
  fehler.value = ''
}
async function loeschen(f: Ferien) {
  fehler.value = ''
  try { await hubFerienLoeschen(f.id); emit('geaendert'); await laden() } catch (e) { fehler.value = (e as Error).message }
}
</script>

<template>
  <HubEinstellZeile v-for="f in liste" :key="f.id" :titel="f.name" :text="`${tagLang(f.von)} bis ${tagLang(f.bis)}`">
    <AppButton text="Löschen" :aria-label="`${f.name} löschen`" variante="sekundaer" groesse="klein" @click="loeschen(f)" />
  </HubEinstellZeile>
  <HubEinstellZeile titel="Neue Ferien" :text="laedt ? 'Wird geladen …' : 'In den Ferien macht die Flamme der Kinder Pause und geht nicht aus. Es gelten die Übungszeiten vom Wochenende. Gilt für alle deine Klassen.'">
    <AppButton v-if="!offen" text="Eintragen" aria-label="Neue Ferien eintragen" variante="sekundaer" groesse="klein" @click="offen = true" />
  </HubEinstellZeile>
  <form v-if="offen" class="neu" novalidate @submit.prevent="eintragen">
    <AppInput v-model="neu.name" label="Name" platzhalter="Sportferien" />
    <AppInput v-model="neu.von" typ="date" label="Erster Tag" />
    <AppInput v-model="neu.bis" typ="date" label="Letzter Tag" />
    <div class="knoepfe">
      <AppButton text="Abbrechen" variante="sekundaer" @click="abbrechen" />
      <AppButton text="Speichern" typ="submit" :gesperrt="speichert" />
    </div>
  </form>
  <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>
</template>

<style scoped>
.neu { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--abstand-3); padding: 0 var(--abstand-5) var(--abstand-4); }
.knoepfe { display: flex; gap: var(--abstand-2); }
.meldung { margin: 0; padding: 0 var(--abstand-5) var(--abstand-4); font-weight: var(--gewicht-halbfett); }
@media (max-width: 700px) { .neu, .meldung { padding-inline: var(--abstand-4); } }
</style>
