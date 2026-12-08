<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '../api'
import type { ErklaerungPflicht, KlassenEinstellung } from '../api'

/* Einstellungen der Klasse (zum Ausprobieren: Klasse 5b). Wird im Browser gemerkt. */
const klasseId = '1'
const einstellung = ref<KlassenEinstellung | null>(null)
const gespeichert = ref(false)

const pflichtWahl: { wert: ErklaerungPflicht; titel: string; text: string }[] = [
  { wert: 'erstesMal', titel: 'Beim ersten Mal', text: 'Pflicht nur beim ersten Fehler pro Aufgabenart. Danach freiwillig und kurz. (Empfohlen)' },
  { wert: 'immer', titel: 'Immer', text: 'Nach jeder falschen Antwort muss die ganze Erklärung angesehen werden.' },
  { wert: 'freiwillig', titel: 'Nie Pflicht', text: 'Die Erklärung ist immer freiwillig.' },
]
const tempoWahl = [
  { wert: 1, titel: 'Schnell' },
  { wert: 1.5, titel: 'Normal' },
  { wert: 2, titel: 'Langsam' },
]

onMounted(async () => {
  einstellung.value = await api.getKlassenEinstellung(klasseId)
})

async function aendere(teil: Partial<KlassenEinstellung>) {
  einstellung.value = await api.setzeKlassenEinstellung(klasseId, teil)
  gespeichert.value = true
}
</script>

<template>
  <section class="klassen">
    <h1>Meine Klassen</h1>
    <p>Zum Ausprobieren: <RouterLink to="/lehrperson-test/klasse/1">Klasse 5b öffnen</RouterLink> · <RouterLink to="/schueler">Schüler-Startseite ansehen</RouterLink></p>

    <div v-if="einstellung" class="box">
      <h2>Klasse 5b: Erklärung nach einer falschen Antwort</h2>
      <fieldset>
        <legend>Wann muss die Erklärung angesehen werden?</legend>
        <label v-for="w in pflichtWahl" :key="w.wert" class="wahl" :class="{ 'wahl--an': einstellung.erklaerungPflicht === w.wert }">
          <input type="radio" name="pflicht" :checked="einstellung.erklaerungPflicht === w.wert" @change="aendere({ erklaerungPflicht: w.wert })" />
          <span><strong>{{ w.titel }}</strong><br />{{ w.text }}</span>
        </label>
      </fieldset>
      <fieldset>
        <legend>Wie lange dauert der Countdown vor «Weiter»?</legend>
        <label v-for="w in tempoWahl" :key="w.wert" class="wahl wahl--klein" :class="{ 'wahl--an': einstellung.erklaerungFaktor === w.wert }">
          <input type="radio" name="tempo" :checked="einstellung.erklaerungFaktor === w.wert" @change="aendere({ erklaerungFaktor: w.wert })" />
          <span><strong>{{ w.titel }}</strong></span>
        </label>
      </fieldset>
      <p v-if="gespeichert" class="ok">Gespeichert. Gilt ab der nächsten Runde der Kinder.</p>
    </div>
    <div class="box">
      <h2>Zum Testen</h2>
      <RouterLink to="/lehrperson-test/test">Aufgabentypen einzeln ausprobieren</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.klassen { display: flex; flex-direction: column; gap: var(--abstand-4); max-width: 720px; }
.box { display: flex; flex-direction: column; gap: var(--abstand-4); padding: var(--abstand-5); border-radius: var(--radius); border: 1px solid var(--farbe-rand); background: var(--farbe-flaeche); }
h2 { margin: 0; font-size: var(--text-gross); }
fieldset { display: flex; flex-direction: column; gap: var(--abstand-2); margin: 0; padding: 0; border: 0; }
legend { padding: 0; margin-bottom: var(--abstand-2); font-weight: var(--gewicht-fett); }
.wahl { display: flex; align-items: flex-start; gap: var(--abstand-3); padding: var(--abstand-3) var(--abstand-4); border: 2px solid var(--farbe-rand); border-radius: var(--radius); cursor: pointer; color: var(--farbe-text-leise); }
.wahl--an { border-color: var(--farbe-akzent); color: var(--farbe-text); }
.wahl--klein { display: inline-flex; align-items: center; }
fieldset:last-of-type { flex-direction: row; flex-wrap: wrap; align-items: center; }
fieldset:last-of-type legend { flex: 1 1 100%; }
.ok { margin: 0; font-weight: var(--gewicht-halbfett); color: var(--farbe-ok); }
</style>
