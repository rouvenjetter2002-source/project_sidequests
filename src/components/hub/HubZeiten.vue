<script setup lang="ts">
/* Übungszeiten: eine Zeile in den Einstellungen und das Fenster, in dem man die Zeiten einstellt */
import { ref } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubWahl, { type Wahl } from './HubWahl.vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import { hubZeitenSpeichern, SPERR_BEREICHE, SPERR_NAME, zeitenFehler, zeitenText, zeitenVorschlag, type HubKlasse, type KlassenZeiten, type SperrBereich, type Zeiten } from '../../api'

const props = defineProps<{ klasse: HubKlasse; zeiten: KlassenZeiten; hinweis?: string }>()
const emit = defineEmits<{ geaendert: [KlassenZeiten] }>()

const ARTEN: Wahl[] = [{ id: 'immer', label: 'Immer offen' }, { id: 'zeiten', label: 'Mit Zeiten' }]
const WAS: Record<SperrBereich, string> = { sidequests: 'Üben, Duelle und Shop', lernen: 'Erklärungen und Lektionen' }
const TAGE = [{ id: 'woche', name: 'Montag bis Freitag' }, { id: 'frei', name: 'Samstag, Sonntag und Ferien' }] as const

const offen = ref(false)
const art = ref<Record<SperrBereich, string>>({ sidequests: 'immer', lernen: 'immer' })
const form = ref<Record<SperrBereich, Zeiten>>({ sidequests: zeitenVorschlag(), lernen: zeitenVorschlag() })
const fehler = ref('')
const laeuft = ref(false)
const gespeichert = ref(false)

function oeffnen() {
  for (const b of SPERR_BEREICHE) {
    const z = props.zeiten[b]
    art.value[b] = z ? 'zeiten' : 'immer'
    form.value[b] = z ? { woche: { ...z.woche }, frei: { ...z.frei } } : zeitenVorschlag()
  }
  fehler.value = ''
  gespeichert.value = false
  offen.value = true
}
async function speichern() {
  if (laeuft.value) return
  const von = (b: SperrBereich) => (art.value[b] === 'zeiten' ? { woche: { ...form.value[b].woche }, frei: { ...form.value[b].frei } } : null)
  const neu: KlassenZeiten = { sidequests: von('sidequests'), lernen: von('lernen') }
  fehler.value = zeitenFehler(neu)
  if (fehler.value) return
  laeuft.value = true
  try {
    await hubZeitenSpeichern(props.klasse.id, neu)
    emit('geaendert', neu)
    gespeichert.value = true
    offen.value = false
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <HubEinstellZeile titel="Übungszeiten" :text="zeitenText(zeiten)">
    <span v-if="gespeichert" class="leise" role="status">Gespeichert</span>
    <span v-if="hinweis" class="leise">{{ hinweis }}</span>
    <AppButton text="Anpassen" aria-label="Übungszeiten anpassen" variante="sekundaer" groesse="klein" @click="oeffnen" />
  </HubEinstellZeile>
  <AppModal v-model:offen="offen" titel="Übungszeiten" breite="breit">
    <p class="leise">Ausserhalb dieser Zeiten ist der Bereich von selbst gesperrt. Wer gerade eine Runde löst, darf sie fertig machen. Nachrichten und das Live-Quiz sind immer offen.</p>
    <form class="zeiten" novalidate @input="fehler = ''" @submit.prevent="speichern">
      <template v-for="b in SPERR_BEREICHE" :key="b">
        <HubEinstellZeile :titel="SPERR_NAME[b]" :text="WAS[b]">
          <HubWahl v-model="art[b]" :optionen="ARTEN" :label="`Übungszeiten ${SPERR_NAME[b]}`" />
        </HubEinstellZeile>
        <template v-if="art[b] === 'zeiten'">
          <div v-for="t in TAGE" :key="t.id" class="tag">
            <span>{{ t.name }}</span>
            <div class="spanne">
              <input v-model="form[b][t.id].von" type="time" :aria-label="`${SPERR_NAME[b]}, ${t.name}, von`" />
              bis
              <input v-model="form[b][t.id].bis" type="time" :aria-label="`${SPERR_NAME[b]}, ${t.name}, bis`" />
            </div>
          </div>
        </template>
      </template>
      <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>
      <div class="knoepfe">
        <AppButton text="Abbrechen" variante="sekundaer" @click="offen = false" />
        <AppButton text="Speichern" typ="submit" :gesperrt="laeuft" />
      </div>
    </form>
  </AppModal>
</template>

<style scoped>
p { margin: 0; }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.zeiten :deep(.zeile) { padding-inline: 0; }
.tag { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-2) var(--abstand-4); padding-bottom: var(--abstand-3); }
.spanne { display: flex; align-items: center; gap: var(--abstand-2); color: var(--farbe-text-leise); }
.spanne input { min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius-klein); background: var(--farbe-feld); color: var(--farbe-text); font: inherit; color-scheme: dark; }
.meldung { padding-bottom: var(--abstand-3); font-weight: var(--gewicht-halbfett); }
.knoepfe { display: flex; justify-content: flex-end; gap: var(--abstand-2); padding-top: var(--abstand-3); }
</style>
