<script setup lang="ts">
import ChatSchalter from "../ChatSchalter.vue"
/* Reiter «Einstellungen»: eine ruhige Liste mit Sperren, Handy, Sounds, Ausnahmen für einzelne Schüler und Ferien */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import HubFerien from './HubFerien.vue'
import HubAusnahmen from './HubAusnahmen.vue'
import HubEinstellZeile from './HubEinstellZeile.vue'
import HubPassend from './HubPassend.vue'
import HubZeiten from './HubZeiten.vue'
import HubLernenSchalter from './HubLernenSchalter.vue'
import HubWettbewerb from './HubWettbewerb.vue'
import HubSchulstufe from './HubSchulstufe.vue'
import HubWahl, { type Wahl } from './HubWahl.vue'
import AppButton from '../ui/AppButton.vue'
import { abweichungen, hubStandardsLaden, hubStandardStand, SCHULSTUFEN, type Schulstufe, type StandardFeld, type Standards, type StandardWerte, ALLES_OFFEN, anzeigename, hubFerienLaden, hubZeitenLaden, KEINE_ZEITEN, zeitJetzt, type Ferien, type KlassenZeiten, hubAusnahmenLaden, hubSchuelerLaden, SPERR_BEREICHE, SPERR_NAME, hubHandyLaden, hubHandySpeichern, hubSoundsLaden, hubSoundsSpeichern, hubSperreLaden, hubSperreSpeichern, sperreGilt, sperreText, type HandyModus, type Ausnahme, type HubKlasse, type HubSchueler, type SperrBereich, type SperrStand } from '../../api'

const props = defineProps<{ klasse: HubKlasse }>()
/** Schalter «Bereich «Lernen»»: ist er aus, braucht es Sperre und Handy-Einstellung dafür nicht */
const lernenAn = ref(true)

const OPTIONEN: Wahl[] = [
  { id: 'aus', label: 'Offen' },
  { id: 'hinweis', label: 'Hinweis' },
  { id: 'sperren', label: 'Gesperrt', zu: true },
]
const ERKLAERUNG: Record<HandyModus, string> = {
  aus: '«Lernen» geht auf dem Handy wie am Computer.',
  hinweis: 'Die Kinder sehen einen Hinweis und können trotzdem weitermachen.',
  sperren: '«Lernen» lässt sich auf dem Handy nicht öffnen. Tablets und Computer gehen.',
}

/* ---------- Sperren ---------- */
type SperrArt = 'offen' | 'zeit' | 'manuell'
const SPERR_OPTIONEN: Wahl[] = [
  { id: 'offen', label: 'Offen' },
  { id: 'zeit', label: 'Bis …', zu: true },
  { id: 'manuell', label: 'Gesperrt', zu: true },
]
/** Orange erst, wenn wirklich gesperrt ist (bei «Bis …» also erst nach dem Speichern) */
const sperrOptionen = (b: SperrBereich): Wahl[] => SPERR_OPTIONEN.map((o) => ({ ...o, zu: o.zu && sperreGilt(sperren.value[b]) }))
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
  if (sperrArt.value[b] === 'manuell') return 'Gesperrt, bis du es wieder öffnest.'
  if (sperrArt.value[b] === 'zeit' && sperreGilt(s)) return `${sperreText(s)}. Danach öffnet es sich von selbst.`
  if (sperrArt.value[b] === 'zeit') return 'Noch nicht gesperrt. Wähle die Zeit und klicke auf «Speichern».'
  const z = zeiten.value[b]
  return z ? zeitJetzt(z, ferien.value, new Date(jetzt.value)).text : 'Die Kinder können es öffnen.'
}

/* ---------- Schulstufe: Standard-Einstellungen ---------- */
const standards = ref<Standards | null>(null)
const standard = ref<{ stufe: Schulstufe | null; werte: StandardWerte } | null>(null)
/** Zählt hoch, wenn die Schulstufe alles neu gesetzt hat: dann laden alle Gruppen neu */
const runde = ref(0)
async function standardLaden() {
  const id = props.klasse.id
  const [s, k] = await Promise.all([standards.value ?? hubStandardsLaden().catch(() => null), hubStandardStand(id).catch(() => null)])
  if (id !== props.klasse.id) return
  standards.value = s
  if (k) standard.value = k
  else if (!standard.value) fehler.value = 'Die Schulstufe konnte nicht geladen werden. Bitte lade die Seite neu.'
}
/** «Bei Primar: aus» neben jeder Einstellung, die vom Standard abweicht */
const hinweise = computed<Partial<Record<StandardFeld, string>>>(() => {
  const k = standard.value
  if (!k?.stufe || !standards.value) return {}
  const stufe = SCHULSTUFEN.find((x) => x.id === k.stufe)!.label
  return Object.fromEntries(abweichungen(k.werte, standards.value[k.stufe]).map((a) => [a.feld, `Bei ${stufe}: ${a.standard}`]))
})
const zeitHinweis = computed(() => (hinweise.value.sidequestsWoche || hinweise.value.sidequestsFrei || hinweise.value.lernen ? 'Nicht wie im Standard' : ''))
async function umgestellt() {
  runde.value++
  gespeichert.value = false
  soundsGespeichert.value = false
  sperrGespeichert.value = ''
  await Promise.all([standardLaden(), klasseLaden(props.klasse.id)])
}
function zeitenGeaendert(z: KlassenZeiten) {
  zeiten.value = z
  void standardLaden()
}

/* ---------- Übungszeiten ---------- */
const zeiten = ref<KlassenZeiten>(KEINE_ZEITEN)
const ferien = ref<Ferien[]>([])
/** Jede halbe Minute neu, damit «heute bis 20.00 Uhr» stimmt */
const jetzt = ref(Date.now())
const uhrTimer = window.setInterval(() => (jetzt.value = Date.now()), 30_000)
onBeforeUnmount(() => window.clearInterval(uhrTimer))
const ferienLaden = async () => { ferien.value = await hubFerienLaden().catch(() => []) }
const istZu = (b: SperrBereich): boolean => {
  const z = zeiten.value[b]
  return sperreGilt(sperren.value[b]) || (z !== null && !zeitJetzt(z, ferien.value, new Date(jetzt.value)).offen)
}

/* ---------- Ausnahmen für einzelne Schüler ---------- */
const schueler = ref<HubSchueler[]>([])
const ausnahmen = ref<Ausnahme[]>([])
async function ausnahmenLaden() {
  const id = props.klasse.id
  try {
    const kinder = await hubSchuelerLaden(id)
    const liste = await hubAusnahmenLaden(kinder.map((k) => k.id))
    if (id !== props.klasse.id) return
    schueler.value = [...kinder].sort((a, b) => anzeigename(a).localeCompare(anzeigename(b), 'de-CH'))
    ausnahmen.value = liste
  } catch {
    fehler.value = 'Die Ausnahmen konnten nicht geladen werden. Bitte lade die Seite neu.'
  }
}
/** «Ausnahmen: Nico L., Leon H.» hinter dem Satz zur Klasse, damit keine vergessen geht */
function mitAusnahmen(text: string, feld: 'sidequests' | 'lernen' | 'handy'): string {
  const namen = schueler.value.filter((s) => ausnahmen.value.some((a) => a.schuelerId === s.id && a[feld])).map(anzeigename)
  if (!namen.length) return text
  const wer = namen.length > 4 ? `${namen.slice(0, 3).join(', ')} und ${namen.length - 3} weitere` : namen.join(', ')
  return `${text} ${namen.length === 1 ? 'Ausnahme' : 'Ausnahmen'}: ${wer}`
}
const klassenStand = computed(() => ({
  sidequests: istZu('sidequests') ? 'gesperrt' : 'offen',
  lernen: istZu('lernen') ? 'gesperrt' : 'offen',
  handy: OPTIONEN.find((o) => o.id === modus.value)!.label,
}))

async function klasseLaden(id: string) {
  const [handy, sperre, z, toene] = await Promise.all([hubHandyLaden(id), hubSperreLaden(id), hubZeitenLaden(id), hubSoundsLaden(id)])
  if (id !== props.klasse.id) return
  modus.value = handy
  sperrenUebernehmen(sperre)
  zeiten.value = z
  sounds.value = toene ? 'an' : 'aus'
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
    gespeichert.value = false
    standard.value = null
    sperrGespeichert.value = ''
    schueler.value = []
    ausnahmen.value = []
    try {
      await Promise.all([klasseLaden(id), standardLaden(), ferienLaden(), ausnahmenLaden()])
    } catch {
      fehler.value = 'Die Einstellung konnte nicht geladen werden.'
    } finally {
      laedt.value = false
    }
  },
  { immediate: true },
)

/* ---------- Sounds ---------- */
const SOUND_OPTIONEN: Wahl[] = [
  { id: 'an', label: 'An' },
  { id: 'aus', label: 'Aus' },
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
    void standardLaden()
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
    void standardLaden()
  } catch (e) {
    modus.value = vorher
    fehler.value = e instanceof Error ? e.message : 'Die Einstellung konnte nicht gespeichert werden.'
  }
}
</script>

<template>
  <div class="einst">
    <HubPassend :klasse="klasse" :hinweise="hinweise" :runde="runde" @geaendert="standardLaden">
      <HubSchulstufe v-if="standard && standards" :klasse="klasse" :stufe="standard.stufe" :werte="standard.werte" :standards="standards" @umgestellt="umgestellt" />
    </HubPassend>
    <p v-if="fehler" class="meldung" role="alert">{{ fehler }}</p>
    <p v-if="laedt" class="leise">Wird geladen …</p>
    <template v-else>
      <section>
        <h2>Nachrichten</h2><div class="flaeche"><HubEinstellZeile titel="Privater Chat" text="Schüler können dir direkt schreiben. Beim Ausschalten werden die Verläufe ausgeblendet."><ChatSchalter :key="klasse.id" :klasse="klasse.id" /></HubEinstellZeile></div>
      </section>

      <section>
        <h2>Was dürfen die Kinder öffnen?</h2>
        <div class="flaeche">
          <HubLernenSchalter v-model="lernenAn" :klasse="klasse" />
          <HubEinstellZeile v-for="b in SPERR_BEREICHE.filter((x) => x !== 'lernen' || lernenAn)" :key="b" :titel="SPERR_NAME[b]" :text="mitAusnahmen(sperrHinweis(b), b)">
            <span v-if="sperrGespeichert === b" class="leise" role="status">Gespeichert</span>
            <div v-if="sperrArt[b] === 'zeit'" class="zeit">
              <input v-model="sperrZeit[b]" type="datetime-local" :aria-label="`${SPERR_NAME[b]} gesperrt bis`" />
              <AppButton text="Speichern" groesse="klein" @click="zeitSpeichern(b)" />
            </div>
            <HubWahl :model-value="sperrArt[b]" :optionen="sperrOptionen(b)" :label="`Sperre ${SPERR_NAME[b]}`" @update:model-value="sperreWaehlen(b, $event)" />
          </HubEinstellZeile>
          <HubZeiten :key="klasse.id" :klasse="klasse" :zeiten="zeiten" :hinweis="zeitHinweis" @geaendert="zeitenGeaendert" />
        </div>
        <p class="leise fuss">Nachrichten und das Live-Quiz sind immer offen.</p>
      </section>

      <section>
        <h2>Wettbewerb</h2>
        <div class="flaeche"><HubWettbewerb :klasse="klasse" :hinweise="hinweise" :runde="runde" @geaendert="standardLaden" /></div>
      </section>

      <section>
        <h2>Geräte</h2>
        <div class="flaeche">
          <HubEinstellZeile v-if="lernenAn" titel="«Lernen» auf dem Handy" :text="mitAusnahmen(ERKLAERUNG[modus], 'handy')">
            <span v-if="gespeichert" class="leise" role="status">Gespeichert</span>
            <span v-if="hinweise.handy" class="leise">{{ hinweise.handy }}</span>
            <HubWahl :model-value="modus" :optionen="OPTIONEN" label="Lernen auf dem Handy" @update:model-value="waehlen" />
          </HubEinstellZeile>
          <HubEinstellZeile titel="Sounds" :text="sounds === 'an' ? 'Kinder mit einem Sound-Paket hören Töne. Sie können sie selbst stumm schalten.' : 'In dieser Klasse hört kein Kind Töne.'">
            <span v-if="soundsGespeichert" class="leise" role="status">Gespeichert</span>
            <span v-if="hinweise.sounds" class="leise">{{ hinweise.sounds }}</span>
            <HubWahl :model-value="sounds" :optionen="SOUND_OPTIONEN" label="Sounds der Klasse" @update:model-value="soundsWaehlen" />
          </HubEinstellZeile>
        </div>
      </section>

      <section>
        <h2>Ausnahmen für einzelne Schüler</h2>
        <div class="flaeche"><HubAusnahmen :schueler="schueler" :ausnahmen="ausnahmen" :klasse="klassenStand" @geaendert="ausnahmenLaden" /></div>
      </section>
    </template>

    <section>
      <h2>Ferien</h2>
      <div class="flaeche"><HubFerien @geaendert="ferienLaden" /></div>
    </section>
  </div>
</template>

<style scoped>
.einst { display: flex; flex-direction: column; gap: var(--abstand-5); margin-top: var(--abstand-4); }
h2 { margin: 0 0 var(--abstand-2); font-size: var(--text-gross); }
p { margin: 0; }
.flaeche { border-radius: var(--radius-gross); background: var(--flaeche-verlauf); box-shadow: var(--schatten-flaeche); }
.leise { color: var(--farbe-text-leise); font-size: var(--text-klein); }
.fuss { margin-top: var(--abstand-3); }
.zeit { display: flex; flex-wrap: wrap; align-items: center; gap: var(--abstand-2); }
.zeit input { min-height: var(--hoehe-bedienelement); padding: 0 var(--abstand-3); border: var(--linie-duenn) solid var(--farbe-rand); border-radius: var(--radius-klein); background: var(--farbe-feld); color: var(--farbe-text); font: inherit; color-scheme: dark; }
.meldung { font-weight: var(--gewicht-halbfett); }
</style>
