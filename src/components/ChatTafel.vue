<script setup lang="ts">
/* Whiteboard gross im Chat. Lehrperson: zeichnen, senden und später weiterzeichnen, gespeichert wird von selbst.
   Schüler: zuschauen, neue Striche kommen von selbst dazu. Jedes Gespräch hat sein eigenes Blatt in der Klasse. */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  chatTafel, startKamera, tafelBlattAnlegen, tafelBlattSpeichern,
  type Kontakt, type TafelHintergrund, type TafelTeil,
} from '../api'
import { useChatTafel } from '../composables/chatTafel'
import AppIcon from '../icons/AppIcon.vue'
import AppButton from './ui/AppButton.vue'
import HubWhiteboard from './hub/HubWhiteboard.vue'

export interface TafelStart { name: string; hintergrund: TafelHintergrund; teile: TafelTeil[] }

const props = defineProps<{
  kontakt: Kontakt
  vorname: string
  lehrer?: boolean
  /** Schon geschicktes Blatt. Ohne: ein neues, das mit «start» beginnt */
  blatt?: string
  start?: TafelStart
  sendet?: boolean
}>()
const emit = defineEmits<{ zu: [ungesendet: boolean]; senden: [blatt: string] }>()

/* ---------- Schüler ---------- */
const schaut = ref(!props.lehrer)
const { tafel, geloescht, fehler: getrennt } = useChatTafel(() => props.kontakt, () => props.blatt ?? '', schaut, 2000)
const kamera = startKamera()

/* ---------- Lehrperson ---------- */
const id = ref(props.blatt ?? '')
const name = ref(props.start?.name ?? 'Whiteboard')
const teile = ref<TafelTeil[]>(props.start?.teile ?? [])
const hintergrund = ref<TafelHintergrund>(props.start?.hintergrund ?? 'leer')
const bereit = ref(!props.blatt)
const weg = ref(false)
const fehler = ref('')
/** Zähler der Änderungen: gespeichert ist, wenn beide gleich sind */
const geaendert = ref(0)
const gesichert = ref(0)
let timer = 0
let laeuft: Promise<boolean> | undefined

async function sichern(): Promise<boolean> {
  clearTimeout(timer)
  if (laeuft) await laeuft
  if (gesichert.value === geaendert.value && id.value) return true
  const stand = geaendert.value
  laeuft = (async () => {
    try {
      if (!id.value) id.value = (await tafelBlattAnlegen(props.kontakt.klasse, name.value, hintergrund.value)).id
      await tafelBlattSpeichern(id.value, { teile: teile.value, hintergrund: hintergrund.value })
      gesichert.value = stand
      fehler.value = ''
      return true
    } catch {
      fehler.value = 'Nicht gespeichert. Prüfe die Verbindung.'
      timer = window.setTimeout(() => void sichern(), 5000)
      return false
    } finally {
      laeuft = undefined
    }
  })()
  return laeuft
}
function spaeter() {
  if (!bereit.value) return
  geaendert.value++
  clearTimeout(timer)
  timer = window.setTimeout(() => void sichern(), 1000)
}
watch([teile, hintergrund], spaeter)

async function holen() {
  fehler.value = ''
  try {
    const d = await chatTafel(props.kontakt, props.blatt!)
    weg.value = !d
    if (!d || d === 'unveraendert') return
    teile.value = d.teile
    hintergrund.value = d.hintergrund
    name.value = d.name
    await nextTick()
    bereit.value = true
  } catch {
    fehler.value = 'Das Whiteboard konnte nicht geladen werden.'
  }
}

const offen = computed(() => gesichert.value !== geaendert.value)
const stand = computed(() => (offen.value ? 'Speichert …' : props.blatt ? `${props.vorname} sieht deine Änderungen` : ''))

async function senden() {
  if (await sichern()) emit('senden', id.value)
}
async function zu() {
  if (props.lehrer && offen.value && !(await sichern())) return
  emit('zu', !!props.lehrer && !props.blatt && !!id.value)
}
defineExpose({ zu })

function vorVerlassen(e: BeforeUnloadEvent) {
  if (!offen.value) return
  void sichern()
  e.preventDefault()
}
onMounted(() => {
  window.addEventListener('beforeunload', vorVerlassen)
  if (props.lehrer && props.blatt) void holen()
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', vorVerlassen)
  if (offen.value) void sichern().finally(() => clearTimeout(timer))
})
</script>

<template>
  <div class="chattafel" role="group" aria-label="Whiteboard">
    <HubWhiteboard v-if="lehrer && bereit" v-model:teile="teile" v-model:hintergrund="hintergrund" klassenname="" ohne-beamer>
      <template #kopf>
        <button type="button" class="zurueck" aria-label="Zurück zum Gespräch" @click="zu"><AppIcon name="winkel-links" :size="24" /></button>
        <div class="titel">
          <strong>{{ blatt ? name : `Für ${vorname}` }}</strong>
          <small v-if="fehler" class="fehler" role="alert">{{ fehler }}</small>
          <small v-else-if="stand" role="status">{{ stand }}</small>
        </div>
        <AppButton v-if="blatt" class="haupt" text="Fertig" @click="zu" />
        <AppButton v-else class="haupt" :text="`An ${vorname} senden`" :gesperrt="!teile.length || sendet" @click="senden" />
      </template>
    </HubWhiteboard>
    <HubWhiteboard v-else-if="!lehrer && tafel && !geloescht" klassenname="" :teile="tafel.teile" :hintergrund="tafel.hintergrund" :lesemodus="kamera" naeher>
      <template #kopf>
        <div class="titel"><strong>Whiteboard</strong><small>{{ getrennt ? 'Keine Verbindung' : `Von ${kontakt.name}` }}</small></div>
        <button type="button" class="zurueck" aria-label="Zurück zum Gespräch" @click="zu"><AppIcon name="schliessen" :size="24" /></button>
      </template>
    </HubWhiteboard>
    <div v-else class="leer">
      <p role="status">{{ weg || geloescht ? 'Dieses Whiteboard gibt es nicht mehr.' : fehler || (getrennt ? 'Keine Verbindung' : 'Wird geladen …') }}</p>
      <AppButton v-if="fehler" text="Nochmals versuchen" groesse="klein" @click="holen" />
      <AppButton text="Zurück" variante="sekundaer" groesse="klein" @click="zu" />
    </div>
  </div>
</template>

<style scoped>
.chattafel { display: flex; height: 100%; min-height: 0; }
.chattafel :deep(.buehne), .chattafel :deep(.buehne .blatt.blatt) { min-height: 0; }
.chattafel :deep(.haupt) { order: 2; }
.titel { flex: 1; min-width: 0; line-height: 1.25; }
.titel strong { display: block; overflow: hidden; font-size: var(--text-gross); white-space: nowrap; text-overflow: ellipsis; }
.titel small { color: var(--chat-leise); font-size: var(--text-klein); }
.titel small.fehler { color: var(--farbe-warn); }
.zurueck { display: grid; place-items: center; flex: none; width: 42px; height: 42px; padding: 0; border: 0; border-radius: 10px; background: none; color: inherit; cursor: pointer; }
.zurueck:hover { background: var(--chat-flaeche); }
.leer { display: grid; justify-items: center; gap: var(--abstand-3); margin: auto; }
.leer p { margin: 0; }
</style>
