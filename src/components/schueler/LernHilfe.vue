<script setup lang="ts">
/* Hilfe in einer Lektion, ohne die Aufgabe zu verlassen: das Lernplakat in einem Fenster und die Frage an die Lehrperson.
   «Lehrperson fragen» erscheint nur, wenn der Chat eingeschaltet und nicht gesperrt ist (in der Lernkontrolle ist er gesperrt). */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { chatAktiv, chatGesperrt, fragen } from '../../composables/chat'
import type { Theorie } from '../../api/lernenTheorie'
import ZusammenfassungBlatt from './ZusammenfassungBlatt.vue'

const props = defineProps<{ lernziel: string; /** Die Plakate der Schritte (in den Lektionen ist die Theorie das Plakat) */ theorien: (Theorie | undefined)[]; niveau: string; plakat: boolean; frage: string; bild: string }>()
const offen = ref(false)
const zuKnopf = ref<HTMLButtonElement | null>(null)
const aufKnopf = ref<HTMLButtonElement | null>(null)

async function oeffnen() {
  offen.value = true
  await nextTick()
  zuKnopf.value?.focus()
}
function schliessen() {
  offen.value = false
  aufKnopf.value?.focus()
}
const taste = (e: KeyboardEvent) => { if (e.key === 'Escape' && offen.value) schliessen() }
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
watch(() => props.lernziel, () => { offen.value = false })
</script>

<template>
  <div class="hilfe">
    <button v-if="plakat" ref="aufKnopf" type="button" class="hilfe__knopf" aria-label="Zusammenfassung ansehen" @click="oeffnen">Zusammenfassung<span class="hilfe__lang">&nbsp;ansehen</span></button>
    <button v-if="chatAktiv && !chatGesperrt" type="button" class="hilfe__knopf" @click="fragen(frage, bild)">Lehrperson fragen</button>
    <div v-if="offen" class="hilfe__fenster" @click.self="schliessen">
      <div class="hilfe__box" role="dialog" aria-modal="true" aria-label="Zusammenfassung">
        <button ref="zuKnopf" type="button" class="hilfe__knopf hilfe__zu" @click="schliessen">Zurück zur Aufgabe</button>
        <ZusammenfassungBlatt v-for="(t, i) in theorien" :key="i" :theorie="t" :lernziel="lernziel" :niveau="niveau" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.hilfe { display: flex; flex-wrap: wrap; gap: 10px; }
.hilfe__knopf { height: 46px; padding: 0 20px; border: 0; border-radius: 12px; font: inherit; font-size: 18px; font-weight: 700; white-space: nowrap; cursor: pointer; color: var(--aufg-chip-text); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); }
.hilfe__knopf:focus-visible { outline: 3px solid var(--aufg-gold-1); outline-offset: 2px; }
.hilfe__fenster { position: fixed; inset: 0; z-index: 60; display: flex; justify-content: center; align-items: center; padding: 20px; background: rgba(0, 0, 0, 0.72); }
.hilfe__box { display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; width: min(760px, 100%); max-height: 100%; overflow-x: hidden; overflow-y: auto; padding: 20px; border-radius: 16px; background: var(--aufg-karte); box-shadow: var(--aufg-buehne-schatten); }
/* Bleibt beim Scrollen oben stehen: Das Kind findet immer zurück */
.hilfe__zu { position: sticky; top: 0; z-index: 2; flex: none; align-self: flex-end; }
@media (max-width: 760px) {
  .hilfe { width: 100%; }
  .hilfe__knopf:not(.hilfe__zu) { flex: 1 1 auto; }
  .hilfe__knopf { font-size: 15px; padding: 0 12px; }
  .hilfe__lang { display: none; }
  .hilfe__fenster { padding: 8px; }
  .hilfe__box { padding: 10px; }
}
</style>
