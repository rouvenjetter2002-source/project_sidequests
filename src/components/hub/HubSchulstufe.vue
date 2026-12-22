<script setup lang="ts">
/* Zeile «Schulstufe»: Sie setzt alle Einstellungen auf den Standard der Stufe. Vorher zeigt ein Fenster, was sich ändert. */
import { computed, ref, watch } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubWahl from './HubWahl.vue'
import AppButton from '../ui/AppButton.vue'
import AppModal from '../ui/AppModal.vue'
import { abweichungen, hubSchulstufeSetzen, SCHULSTUFEN, type HubKlasse, type Schulstufe, type StandardWerte, type Standards } from '../../api'

const props = defineProps<{ klasse: HubKlasse; stufe: Schulstufe | null; werte: StandardWerte; standards: Standards }>()
const emit = defineEmits<{ umgestellt: [] }>()

const name = (s: Schulstufe) => SCHULSTUFEN.find((x) => x.id === s)!.label
const anders = computed(() => (props.stufe ? abweichungen(props.werte, props.standards[props.stufe]) : []))
const text = computed(() => {
  if (!props.stufe) return 'Wähle eine Stufe, dann stellt sich alles andere passend ein. Du kannst danach alles einzeln ändern.'
  if (!anders.value.length) return `Alles ist wie bei ${name(props.stufe)} üblich. Du kannst alles einzeln ändern.`
  /* Alle Zeiten zusammen heissen hier «Übungszeiten» */
  const namen = [...new Set(anders.value.map((a) => (['sidequestsWoche', 'sidequestsFrei', 'lernen'].includes(a.feld) ? 'Übungszeiten' : a.name)))]
  return `Anders als bei ${name(props.stufe)} üblich: ${namen.length > 3 ? `${namen.slice(0, 2).join(', ')} und ${namen.length - 2} weitere` : namen.join(', ')}`
})

const gespeichert = ref(false)
watch(anders, (a) => { if (a.length) gespeichert.value = false })

const offen = ref(false)
const neu = ref<Schulstufe>('sek')
const aenderungen = computed(() => abweichungen(props.werte, props.standards[neu.value]))
const laeuft = ref(false)
const fehler = ref('')
watch(() => props.klasse.id, () => {
  offen.value = false
  fehler.value = ''
  gespeichert.value = false
})

function fragen(s: Schulstufe) {
  neu.value = s
  fehler.value = ''
  gespeichert.value = false
  if (aenderungen.value.length) offen.value = true
  else if (s !== props.stufe) void umstellen()
}
async function umstellen() {
  if (laeuft.value) return
  laeuft.value = true
  fehler.value = ''
  try {
    await hubSchulstufeSetzen(props.klasse.id, neu.value)
    offen.value = false
    gespeichert.value = true
    emit('umgestellt')
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    laeuft.value = false
  }
}
</script>

<template>
  <HubEinstellZeile titel="Schulstufe" :text="text">
    <span v-if="gespeichert" class="leise" role="status">Gespeichert</span>
    <AppButton v-if="stufe && anders.length" text="Zurück zum Standard" variante="sekundaer" groesse="klein" @click="fragen(stufe)" />
    <HubWahl :model-value="stufe ?? ''" :optionen="SCHULSTUFEN" label="Schulstufe" @update:model-value="fragen($event as Schulstufe)" />
  </HubEinstellZeile>
  <p v-if="fehler && !offen" class="meldung" role="alert">{{ fehler }}</p>
  <AppModal v-model:offen="offen" :titel="neu === stufe ? `Klasse ${klasse.name} auf den Standard zurücksetzen?` : `Klasse ${klasse.name} auf ${name(neu)} umstellen?`">
    <p class="leise">Das ändert sich. Alles andere bleibt, wie es ist.</p>
    <ul>
      <li v-for="a in aenderungen" :key="a.feld"><b>{{ a.name }}</b><span class="wechsel"><span class="leise">{{ a.jetzt }}</span><span class="leise" aria-label="wird zu">→</span>{{ a.standard }}</span></li>
    </ul>
    <p v-if="fehler" class="fehler" role="alert">{{ fehler }}</p>
    <div class="knoepfe">
      <AppButton text="Abbrechen" variante="sekundaer" @click="offen = false" />
      <AppButton :text="neu === stufe ? 'Zurücksetzen' : `Auf ${name(neu)} umstellen`" :gesperrt="laeuft" @click="umstellen" />
    </div>
  </AppModal>
</template>

<style scoped>
p { margin: 0; }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.meldung { padding: 0 var(--abstand-5) var(--abstand-3); font-weight: var(--gewicht-halbfett); }
.fehler { margin-top: var(--abstand-3); font-weight: var(--gewicht-halbfett); }
ul { margin: var(--abstand-3) 0 0; padding: 0; list-style: none; }
li { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--abstand-1) var(--abstand-4); padding: var(--abstand-3) 0; border-top: var(--linie-duenn) solid var(--farbe-linie); }
.wechsel { display: inline-flex; align-items: baseline; gap: var(--abstand-2); font-weight: var(--gewicht-halbfett); }
.wechsel .leise { font-weight: var(--gewicht-normal); }
.knoepfe { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--abstand-2); padding-top: var(--abstand-3); }
</style>
