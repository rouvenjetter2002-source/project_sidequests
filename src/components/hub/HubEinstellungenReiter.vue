<script setup lang="ts">
/* Reiter «Einstellungen»: Sperren von «Sidequests» und «Lernen» die Handy-Nutzung und die Sounds der Klasse */
import { ref, watch } from 'vue'
import HubFerien from './HubFerien.vue'
import AppPillGroup, { type Pill } from '../ui/AppPillGroup.vue'
import { ALLES_OFFEN, SPERR_BEREICHE, SPERR_NAME, hubHandyLaden, hubHandySpeichern, hubSoundsLaden, hubSoundsSpeichern, hubSperreLaden, hubSperreSpeichern, sperreGilt, sperreText, type HandyModus, type HubKlasse, type SperrBereich, type SperrStand } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()

const OPTIONEN: Pill[] = [
  { id: 'hinweis', label: 'Hinweis zeigen' },
  { id: 'sperren', label: 'Handy sperren' },
  { id: 'aus', label: 'Aus' },
]
const ERKLAERUNG: Record<HandyModus, string> = {
  hinweis: 'Kinder sehen beim Öffnen von «Lernen» auf dem Handy einen Hinweis. Mit «Trotzdem weitermachen» können sie weiterlernen.',
  sperren: 'Kinder sehen auf dem Handy nur den Hinweis. «Lernen» lässt sich dort nicht öffnen.',
  aus: 'Es kommt kein Hinweis. «Lernen» geht auf dem Handy wie am Computer.',
}

/* ---------- Sperren ---------- */
type SperrArt = 'offen' | 'zeit' | 'manuell'
const SPERR_OPTIONEN: Pill[] = [
  { id: 'offen', label: 'Offen' },
  { id: 'zeit', label: 'Gesperrt bis …' },
  { id: 'manuell', label: 'Gesperrt, bis ich öffne' },
]
const sperren = ref<SperrStand>(ALLES_OFFEN)
const sperrArt = ref<Record<SperrBereich, SperrArt>>({ sidequests: 'offen', lernen: 'offen' })
const sperrZeit = ref<Record<SperrBereich, string>>({ sidequests: '', lernen: '' })
const sperrGespeichert = ref<SperrBereich | ''>('')

/** «2027-05-14T14:00» im Format des Eingabefelds, in der Zeit des Geräts */
function fuerFeld(d: Date): string {
  const z = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`
}
/** Vorschlag für «bis»: die nächste volle Stunde, mindestens eine Stunde später */
function vorschlag(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000)
  d.setMinutes(0, 0, 0)
  d.setHours(d.getHours() + 1)
  return fuerFeld(d)
}
function sperrenUebernehmen(stand: SperrStand) {
  sperren.value = stand
  for (const b of SPERR_BEREICHE) {
    const s = stand[b]
    sperrArt.value[b] = s.gesperrt ? 'manuell' : sperreGilt(s) ? 'zeit' : 'offen'
    sperrZeit.value[b] = s.bis && sperreGilt(s) ? fuerFeld(new Date(s.bis)) : vorschlag()
  }
}
async function sperreWaehlen(b: SperrBereich, art: string) {
  const vorher = { ...sperrArt.value }
  sperrArt.value[b] = art as SperrArt
  fehler.value = ''
  sperrGespeichert.value = ''
  if (art === 'zeit') return /* erst mit «Speichern» */
  await sperreSpeichern(b, art === 'manuell' ? { gesperrt: true, bis: null } : { gesperrt: false, bis: null }, vorher)
}
async function zeitSpeichern(b: SperrBereich) {
  const wert = sperrZeit.value[b]
  const d = new Date(wert)
  if (!wert || Number.isNaN(d.getTime()) || d.getTime() <= Date.now()) {
    fehler.value = 'Bitte wähle eine Zeit, die noch nicht vorbei ist.'
    return
  }
  fehler.value = ''
  await sperreSpeichern(b, { gesperrt: false, bis: d.toISOString() }, { ...sperrArt.value, [b]: 'offen' })
}
async function sperreSpeichern(b: SperrBereich, s: { gesperrt: boolean; bis: string | null }, vorher: Record<SperrBereich, SperrArt>) {
  try {
    await hubSperreSpeichern(props.klasse.id, b, s)
    sperren.value = { ...sperren.value, [b]: s }
    sperrGespeichert.value = b
  } catch (e) {
    sperrArt.value = vorher
    fehler.value = e instanceof Error ? e.message : 'Die Einstellung konnte nicht gespeichert werden.'
  }
}
const sperrHinweis = (b: SperrBereich): string => {
  const s = sperren.value[b]
  if (sperrArt.value[b] === 'manuell') return `Kinder kommen nicht in «${SPERR_NAME[b]}», bis du wieder auf «Offen» stellst.`
  if (sperrArt.value[b] === 'zeit' && sperreGilt(s)) return `${sperreText(s)}. Danach ist es von selbst wieder offen.`
  if (sperrArt.value[b] === 'zeit') return 'Wähle die Zeit und tippe auf «Speichern».'
  return `Kinder können «${SPERR_NAME[b]}» öffnen.`
}

const modus = ref<HandyModus>('hinweis')
const laedt = ref(true)
const fehler = ref('')
const gespeichert = ref(false)

watch(
  () => props.klasse.id,
  async (id) => {
    laedt.value = true
    fehler.value = ''
    try {
      modus.value = await hubHandyLaden(id)
      sperrenUebernehmen(await hubSperreLaden(id))
      sounds.value = (await hubSoundsLaden(id)) ? 'an' : 'aus'
    } catch {
      fehler.value = 'Die Einstellung konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

/* ---------- Sounds ---------- */
const SOUND_OPTIONEN: Pill[] = [
  { id: 'an', label: 'Sounds erlauben' },
  { id: 'aus', label: 'Sounds aus' },
]
const sounds = ref('an')
const soundsGespeichert = ref(false)
watch(() => props.klasse.id, () => (soundsGespeichert.value = false))
async function soundsWaehlen(neu: string) {
  const vorher = sounds.value
  sounds.value = neu
  fehler.value = ''
  soundsGespeichert.value = false
  try {
    await hubSoundsSpeichern(props.klasse.id, neu === 'an')
    soundsGespeichert.value = true
  } catch (e) {
    sounds.value = vorher
    fehler.value = e instanceof Error ? e.message : 'Die Einstellung konnte nicht gespeichert werden.'
  }
}

async function waehlen(neu: string) {
  const vorher = modus.value
  modus.value = neu as HandyModus
  fehler.value = ''
  gespeichert.value = false
  try {
    await hubHandySpeichern(props.klasse.id, modus.value)
    gespeichert.value = true
  } catch (e) {
    modus.value = vorher
    fehler.value = e instanceof Error ? e.message : 'Die Einstellung konnte nicht gespeichert werden.'
  }
}
</script>

<template>
  <section class="einst">
    <h2>Sperren</h2>
    <p class="leise">Wähle, was die Kinder dieser Klasse gerade öffnen dürfen. Der Startbildschirm mit den Nachrichten und das Live-Quiz sind immer offen.</p>
    <p v-if="laedt" class="leise">Wird geladen …</p>
    <template v-else>
      <div v-for="b in SPERR_BEREICHE" :key="b" class="sperre">
        <h3>{{ SPERR_NAME[b] }}</h3>
        <AppPillGroup :model-value="sperrArt[b]" :optionen="SPERR_OPTIONEN" :label="`Sperre ${SPERR_NAME[b]}`" @update:model-value="sperreWaehlen(b, $event)" />
        <div v-if="sperrArt[b] === 'zeit'" class="zeit">
          <label class="zeit__label" :for="`bis-${b}`">Gesperrt bis</label>
          <input :id="`bis-${b}`" v-model="sperrZeit[b]" type="datetime-local" class="zeit__feld" />
          <button type="button" class="zeit__knopf" @click="zeitSpeichern(b)">Speichern</button>
        </div>
        <p class="erklaerung">{{ sperrHinweis(b) }}</p>
        <p v-if="sperrGespeichert === b" class="ok" role="status">Gespeichert.</p>
      </div>
    </template>

    <h2 class="abstand">Handy</h2>
    <p class="leise">Was sehen Kinder, wenn sie «Lernen» auf einem Handy öffnen? Tablets und Computer sind nicht betroffen.</p>
    <p v-if="laedt" class="leise">Wird geladen …</p>
    <template v-else>
      <AppPillGroup :model-value="modus" :optionen="OPTIONEN" label="Handy-Einstellung der Klasse" @update:model-value="waehlen" />
      <p class="erklaerung">{{ ERKLAERUNG[modus] }}</p>
      <p v-if="gespeichert" class="ok" role="status">Gespeichert.</p>
    </template>

    <h2 class="abstand">Sounds</h2>
    <p class="leise">Kinder können im Shop Sound-Pakete kaufen. Die Töne kommen beim Lösen von Aufgaben.</p>
    <p v-if="laedt" class="leise">Wird geladen …</p>
    <template v-else>
      <AppPillGroup :model-value="sounds" :optionen="SOUND_OPTIONEN" label="Sounds der Klasse" @update:model-value="soundsWaehlen" />
      <p class="erklaerung">{{ sounds === 'an' ? 'Kinder mit einem Sound-Paket hören Töne. Sie können sie selbst stumm schalten.' : 'In dieser Klasse hört kein Kind Töne, auch wenn es ein Sound-Paket hat.' }}</p>
      <p v-if="soundsGespeichert" class="ok" role="status">Gespeichert.</p>
    </template>
    <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>

    <HubFerien />
  </section>
</template>

<style scoped>
.einst { display: flex; flex-direction: column; gap: var(--abstand-3); margin-top: var(--abstand-4); }
.einst p, .einst h2 { margin: 0; }
.leise { color: var(--farbe-text-leise); }
.einst h3 { margin: 0; font-size: var(--text-normal); }
.sperre { display: flex; flex-direction: column; gap: var(--abstand-2); padding: var(--abstand-3) 0; border-top: var(--linie-duenn) solid var(--farbe-rand); }
.abstand { margin-top: var(--abstand-4); }
.zeit { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2); }
.zeit__label { font-weight: var(--gewicht-halbfett); }
.zeit__feld { min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius-klein); background: var(--farbe-seite); color: var(--farbe-text); font: inherit; }
.zeit__knopf { min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-4); border: 0;    font: inherit; font-weight: var(--gewicht-halbfett); cursor: pointer;
  background: var(--hub-knopf-flaeche);
  box-shadow: var(--hub-knopf-schatten);
  color: var(--hub-knopf-text);
  border-radius: var(--hub-knopf-radius);
}
.erklaerung { font-weight: var(--gewicht-mittel); }
.ok { color: var(--farbe-text-leise); }
.meldung { color: var(--farbe-text); font-weight: var(--gewicht-halbfett); }
</style>
