<script setup lang="ts">
/* Hilfe in einer Lektion, ohne die Aufgabe zu verlassen: das Lernplakat neben der Aufgabe (LernPlakatSeite.vue) und die Frage an die Lehrperson.
   «Lehrperson fragen» erscheint nur, wenn der Chat eingeschaltet und nicht gesperrt ist (in der Lernkontrolle ist er gesperrt). */
import { chatAktiv, chatGesperrt, fragen } from '../../composables/chat'

defineProps<{ plakat: boolean; frage: string; bild: string }>()
const offen = defineModel<boolean>({ required: true })
</script>

<template>
  <div class="hilfe">
    <button v-if="plakat" type="button" class="hilfe__knopf" :class="{ 'hilfe__knopf--an': offen }" :aria-expanded="offen" aria-controls="lern-plakat" @click="offen = !offen">Zusammenfassung<span class="hilfe__lang">&nbsp;{{ offen ? 'schliessen' : 'ansehen' }}</span></button>
    <button v-if="chatAktiv && !chatGesperrt" type="button" class="hilfe__knopf" @click="fragen(frage, bild)">Lehrperson fragen</button>
  </div>
</template>

<style scoped>
.hilfe { display: flex; flex-wrap: wrap; gap: 10px; }
.hilfe__knopf { height: 46px; padding: 0 20px; border: 0; border-radius: 12px; font: inherit; font-size: 18px; font-weight: 700; white-space: nowrap; cursor: pointer; color: var(--aufg-chip-text); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); }
.hilfe__knopf--an { color: var(--aufg-gold-1); }
.hilfe__knopf:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 2px; }
@media (max-width: 760px) {
  .hilfe { width: 100%; }
  .hilfe__knopf { flex: 1 1 auto; font-size: 15px; padding: 0 12px; }
  .hilfe__lang { display: none; }
}
</style>
