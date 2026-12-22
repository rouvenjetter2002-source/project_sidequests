<script setup lang="ts">
/* Ferien eintragen: In einer Ferienwoche bleibt die Flamme der Kinder, auch wenn sie nicht üben */
import { onMounted, ref } from 'vue'
import { ferienFehler, hubFerienEintragen, hubFerienLaden, hubFerienLoeschen, type Ferien } from '../../api'

const liste = ref<Ferien[]>([])
const laedt = ref(true)
const speichert = ref(false)
const fehler = ref('')
const neu = ref({ name: '', von: '', bis: '' })
const datum = (t: string) => t.split('-').reverse().map(Number).join('.')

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
    await laden()
  } catch (e) { fehler.value = (e as Error).message } finally { speichert.value = false }
}
async function loeschen(f: Ferien) {
  fehler.value = ''
  try { await hubFerienLoeschen(f.id); await laden() } catch (e) { fehler.value = (e as Error).message }
}
</script>

<template>
  <div class="ferien">
    <h2>Ferien</h2>
    <p class="leise">Kinder halten ihre Flamme, wenn sie an 3 Tagen pro Woche je 10 Aufgaben richtig lösen. In den Ferien macht die Flamme Pause und geht nicht aus. Das gilt für alle deine Klassen.</p>
    <p v-if="laedt" class="leise">Wird geladen …</p>
    <ul v-else-if="liste.length" class="liste">
      <li v-for="f in liste" :key="f.id">
        <b>{{ f.name }}</b><span>{{ datum(f.von) }} bis {{ datum(f.bis) }}</span>
        <button type="button" class="weg" :aria-label="`${f.name} löschen`" @click="loeschen(f)">Löschen</button>
      </li>
    </ul>
    <p v-else class="leise">Noch keine Ferien eingetragen.</p>
    <form class="neu" @submit.prevent="eintragen">
      <label>Name<input v-model="neu.name" type="text" maxlength="40" placeholder="Sportferien" /></label>
      <label>Erster Tag<input v-model="neu.von" type="date" /></label>
      <label>Letzter Tag<input v-model="neu.bis" type="date" :min="neu.von" /></label>
      <button type="submit" class="dazu" :disabled="speichert">Eintragen</button>
    </form>
    <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>
  </div>
</template>

<style scoped>
.ferien { display: flex; flex-direction: column; gap: var(--abstand-3); margin-top: var(--abstand-4); }
h2, p { margin: 0; }
.leise { color: var(--farbe-text-leise); }
.liste { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
.liste li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2) var(--abstand-4); padding: var(--abstand-2) 0; border-top: var(--linie-duenn) solid var(--farbe-rand); }
.weg { margin-left: auto; min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); border: 0; border-radius: var(--hub-knopf-radius); background: var(--hub-knopf-ruhig); box-shadow: var(--hub-knopf-ruhig-schatten); color: var(--farbe-text); font: inherit; }
.neu { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--abstand-3); }
.neu label { display: flex; flex-direction: column; gap: var(--abstand-1); font-weight: var(--gewicht-halbfett); }
.neu input { min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius-klein); background: var(--farbe-seite); color: var(--farbe-text); font: inherit; }
.dazu { min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-4); border: 0; border-radius: var(--hub-knopf-radius); background: var(--hub-knopf-flaeche); box-shadow: var(--hub-knopf-schatten); color: var(--hub-knopf-text); font: inherit; font-weight: var(--gewicht-halbfett); }
.meldung { font-weight: var(--gewicht-halbfett); }
</style>
