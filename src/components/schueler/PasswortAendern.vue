<script setup lang="ts">
/* Das angemeldete Kind ändert sein eigenes Passwort (mindestens 6 Zeichen). */
import { ref } from 'vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import { aendereEigenesPasswort, kinderPasswortFehler } from '../../api'

const offen = ref(false)
const aktuell = ref('')
const neu = ref('')
const wiederholung = ref('')
const fehler = ref('')
const erfolg = ref(false)
const laeuft = ref(false)

function oeffnen() {
  offen.value = true
  erfolg.value = false
  fehler.value = ''
}

function schliessen() {
  offen.value = false
  aktuell.value = ''
  neu.value = ''
  wiederholung.value = ''
  fehler.value = ''
}

async function speichern() {
  fehler.value = ''
  if (!aktuell.value) {
    fehler.value = 'Bitte gib dein jetziges Passwort ein.'
    return
  }
  const regel = kinderPasswortFehler(neu.value)
  if (regel) {
    fehler.value = regel
    return
  }
  if (neu.value !== wiederholung.value) {
    fehler.value = 'Die beiden neuen Passwörter sind nicht gleich.'
    return
  }
  if (laeuft.value) return
  laeuft.value = true
  try {
    await aendereEigenesPasswort(aktuell.value, neu.value)
    schliessen()
    erfolg.value = true
  } catch (e) {
    fehler.value = e instanceof Error ? e.message : 'Etwas hat nicht geklappt.'
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <section class="passwort" aria-labelledby="passwort-titel">
    <h2 id="passwort-titel">Passwort</h2>
    <p v-if="erfolg" class="erfolg" role="status">Dein neues Passwort ist gespeichert. Merke es dir gut!</p>
    <AppButton v-if="!offen" text="Passwort ändern" variante="sekundaer" @click="oeffnen" />
    <form v-else class="formular" novalidate @submit.prevent="speichern">
      <AppInput v-model="aktuell" label="Jetziges Passwort" typ="password" autocomplete="current-password" pflicht />
      <AppInput v-model="neu" label="Neues Passwort" typ="password" hinweis="Mindestens 6 Zeichen" autocomplete="new-password" pflicht />
      <AppInput v-model="wiederholung" label="Neues Passwort nochmals" typ="password" autocomplete="new-password" pflicht />
      <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
      <div class="knoepfe">
        <AppButton text="Abbrechen" variante="sekundaer" @click="schliessen" />
        <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" typ="submit" :gesperrt="laeuft" />
      </div>
    </form>
  </section>
</template>

<style scoped>
.passwort {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--abstand-3);
}

h2 {
  margin: 0;
  font-size: var(--text-abschnitt);
  font-weight: var(--gewicht-fett);
}

.formular {
  display: flex;
  flex-direction: column;
  gap: var(--abstand-3);
  width: 100%;
  max-width: var(--breite-fenster);
}

.knoepfe {
  display: flex;
  gap: var(--abstand-2);
}

.fehler,
.erfolg {
  margin: 0;
  font-size: var(--text-klein);
}

.fehler {
  color: var(--farbe-fehler);
}

.erfolg {
  color: var(--farbe-text-leise);
}
</style>
