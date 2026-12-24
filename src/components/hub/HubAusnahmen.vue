<script setup lang="ts">
/* Ausnahmen für einzelne Schüler: Für sie gilt bei Sidequests, Lernen oder dem Handy etwas anderes als für die Klasse. */
import { computed, ref } from 'vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubWahl, { type Wahl } from './HubWahl.vue'
import AppButton from '../ui/AppButton.vue'
import AppInput from '../ui/AppInput.vue'
import AppModal from '../ui/AppModal.vue'
import { anzeigename, ausnahmeFehler, ausnahmeText, hubAusnahmeLoeschen, hubAusnahmenSpeichern, type Ausnahme, type AusnahmeSperre, type HandyModus, type HubSchueler } from '../../api'

const props = defineProps<{ schueler: HubSchueler[]; ausnahmen: Ausnahme[]; klasse: { sidequests: string; lernen: string; handy: string } }>()
const emit = defineEmits<{ geaendert: [] }>()

const KLASSE: Wahl = { id: '', label: 'Wie Klasse' }
const SPERRE: Wahl[] = [KLASSE, { id: 'offen', label: 'Offen' }, { id: 'gesperrt', label: 'Gesperrt', zu: true }]
const HANDY: Wahl[] = [KLASSE, { id: 'aus', label: 'Offen' }, { id: 'hinweis', label: 'Hinweis' }, { id: 'sperren', label: 'Gesperrt', zu: true }]

const zeilen = computed(() => props.schueler.flatMap((s) => {
  const a = props.ausnahmen.find((x) => x.schuelerId === s.id)
  return a ? [{ a, name: anzeigename(s) }] : []
}))
/** Wer schon eine Ausnahme hat, wird über «Ändern» bearbeitet. Verwaltet eine andere Lehrperson das Konto, setzt nur sie Ausnahmen. */
const frei = computed(() => props.schueler.filter((s) => !s.konto_bei && !props.ausnahmen.some((a) => a.schuelerId === s.id)))

const offen = ref(false)
const bearbeitet = ref('')
const kinder = ref<string[]>([])
const form = ref({ sidequests: '', lernen: '', handy: '', bis: '' })
const fehler = ref('')
const laeuft = ref(false)

function oeffnen(a?: Ausnahme) {
  bearbeitet.value = a ? (zeilen.value.find((z) => z.a === a)?.name ?? '') : ''
  kinder.value = a ? [a.schuelerId] : []
  form.value = { sidequests: a?.sidequests ?? '', lernen: a?.lernen ?? '', handy: a?.handy ?? '', bis: a?.bis ?? '' }
  fehler.value = ''
  offen.value = true
}
async function ausfuehren(tat: () => Promise<void>) {
  if (laeuft.value) return
  laeuft.value = true
  try {
    await tat()
    offen.value = false
    emit('geaendert')
  } catch (e) {
    fehler.value = (e as Error).message
  } finally {
    laeuft.value = false
  }
}
async function speichern() {
  const f = form.value
  const a = { sidequests: (f.sidequests || null) as AusnahmeSperre | null, lernen: (f.lernen || null) as AusnahmeSperre | null, handy: (f.handy || null) as HandyModus | null, bis: f.bis || null }
  fehler.value = ausnahmeFehler(kinder.value, a)
  if (!fehler.value) await ausfuehren(() => hubAusnahmenSpeichern(kinder.value, a))
}
const loeschen = () => ausfuehren(() => hubAusnahmeLoeschen(kinder.value[0]!))
</script>

<template>
  <HubEinstellZeile v-for="z in zeilen" :key="z.a.schuelerId" :titel="z.name" :text="ausnahmeText(z.a)">
    <AppButton text="Ändern" :aria-label="`Ausnahme für ${z.name} ändern`" variante="sekundaer" groesse="klein" @click="oeffnen(z.a)" />
  </HubEinstellZeile>
  <HubEinstellZeile v-if="frei.length || !zeilen.length" titel="Neue Ausnahme" :text="schueler.length ? 'Für diese Schüler gilt etwas anderes als für die Klasse.' : 'In dieser Klasse sind noch keine Schüler.'">
    <AppButton v-if="frei.length" text="Eintragen" aria-label="Neue Ausnahme eintragen" variante="sekundaer" groesse="klein" @click="oeffnen()" />
  </HubEinstellZeile>

  <AppModal v-model:offen="offen" :titel="bearbeitet ? `Ausnahme für ${bearbeitet}` : 'Neue Ausnahme'">
    <form class="fenster" novalidate @submit.prevent="speichern">
      <fieldset v-if="!bearbeitet">
        <legend>Für wen?</legend>
        <label v-for="s in frei" :key="s.id"><input v-model="kinder" type="checkbox" :value="s.id" /><span>{{ anzeigename(s) }}</span></label>
      </fieldset>
      <div class="punkt"><p><b>Sidequests</b><small>Klasse: {{ klasse.sidequests }}</small></p><HubWahl v-model="form.sidequests" :optionen="SPERRE" label="Sidequests" /></div>
      <div class="punkt"><p><b>Lernen</b><small>Klasse: {{ klasse.lernen }}</small></p><HubWahl v-model="form.lernen" :optionen="SPERRE" label="Lernen" /></div>
      <div class="punkt"><p><b>«Lernen» auf dem Handy</b><small>Klasse: {{ klasse.handy }}</small></p><HubWahl v-model="form.handy" :optionen="HANDY" label="Lernen auf dem Handy" /></div>
      <AppInput v-model="form.bis" typ="date" label="Letzter Tag (leer: bis du die Ausnahme löschst)" />
      <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>
      <div class="knoepfe">
        <AppButton v-if="bearbeitet" class="links" text="Löschen" variante="gefahr" :gesperrt="laeuft" @click="loeschen" />
        <AppButton text="Abbrechen" variante="sekundaer" :gesperrt="laeuft" @click="offen = false" />
        <AppButton :text="laeuft ? 'Einen Moment …' : 'Speichern'" typ="submit" :gesperrt="laeuft" />
      </div>
    </form>
  </AppModal>
</template>

<style scoped>
.fenster { display: flex; flex-direction: column; gap: var(--abstand-4); }
fieldset { display: flex; flex-wrap: wrap; gap: var(--abstand-2); margin: 0; padding: 0; border: 0; }
legend { padding: 0 0 var(--abstand-2); font-weight: var(--gewicht-halbfett); }
label { position: relative; cursor: pointer; }
label input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
label span { display: flex; align-items: center; min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); border-radius: var(--hub-knopf-radius); background: var(--hub-knopf-ruhig); font-weight: var(--gewicht-halbfett); }
label:hover span { background: var(--hub-knopf-ruhig-hover); }
label input:checked + span { background: var(--farbe-akzent); color: var(--farbe-auf-akzent); }
label input:focus-visible + span { outline: var(--linie-aktiv) solid var(--farbe-text); }
.punkt { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--abstand-2) var(--abstand-4); }
.punkt :deep(button) { padding-inline: var(--abstand-2); }
p { margin: 0; }
small { display: block; color: var(--farbe-text-leise); font-size: var(--text-klein); }
.meldung { font-weight: var(--gewicht-halbfett); }
.knoepfe { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--abstand-2); }
.links { margin-right: auto; }
</style>
