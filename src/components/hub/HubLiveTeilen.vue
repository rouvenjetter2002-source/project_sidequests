<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, onDeactivated } from 'vue'
import { gruppenNamen, tafelSenden, type TafelBild, type TafelTeil } from '../../api'
import AppButton from '../ui/AppButton.vue'

const props = defineProps<{ klasse: string; bild: TafelBild }>()
const emit = defineEmits<{ striche: [teile: TafelTeil[]] }>()
const personen = ref<{id: string; name: string}[]>([])
const stifte = ref<string[]>([])
const offen = ref(false)
const startet = ref(false)
const live = ref('')
const fehler = ref('')
const wurzel = ref<HTMLElement>()
let timer: number | undefined
let stand = 0
watch(() => [props.bild.teile, props.bild.hintergrund, props.bild.sicht], () => stand++)

function beenden() {
  const id = live.value
  live.value = ''
  offen.value = false
  stifte.value = []
  window.clearTimeout(timer)
  if (id) void tafelSenden(props.klasse, id, 'ende').catch(() => {
    if (!live.value) fehler.value = 'Verbindung verloren. Die Freigabe läuft nach 15 Sekunden ab.'
  })
}

async function teilen() {
  if (startet.value || live.value) return
  personen.value = []
  startet.value = true
  fehler.value = ''
  const id = crypto.randomUUID()
  live.value = id
  let gesendet = stand
  let erhalten: string[] = []
  try {
    await tafelSenden(props.klasse, id, 'start', props.bild)
    if (live.value !== id) {
      await tafelSenden(props.klasse, id, 'ende')
      return
    }
    void gruppenNamen(props.klasse).then(liste => {
      if (live.value === id) personen.value = liste
    }).catch(() => { if (live.value === id) fehler.value = 'Klassenliste fehlt. Die Klasse kann nur zuschauen.' })
  } catch {
    if (live.value === id) {
      beenden()
      fehler.value = 'Teilen fehlgeschlagen. Versuche es nochmals.'
    }
    return
  } finally { startet.value = false }

  // Jede Antwort wird ins aktuelle Blatt eingefügt, nie in einen älteren Stand.
  async function abgleichen() {
    if (live.value !== id) return
    const jetzt = stand
    try {
      const neu = await tafelSenden(props.klasse, id, 'sync', jetzt === gesendet ? null : props.bild, stifte.value, erhalten)
      if (live.value !== id) return
      if (!neu) throw new Error()
      gesendet = jetzt
      erhalten = neu.map(t => t.id)
      if (neu.length) emit('striche', neu)
      timer = window.setTimeout(abgleichen, 800)
    } catch {
      if (live.value !== id) return
      beenden()
      fehler.value = 'Übertragung unterbrochen. Starte sie erneut.'
    }
  }
  void abgleichen()
}

function ausserhalb(e: Event) {
  if (!e.composedPath().includes(wurzel.value!)) offen.value = false
}
let dialog: HTMLDialogElement | null
onMounted(() => {
  dialog = wurzel.value?.closest('dialog') ?? null
  dialog?.addEventListener('close', beenden)
  document.addEventListener('pointerdown', ausserhalb)
  window.addEventListener('pagehide', beenden)
})
onDeactivated(beenden)
onBeforeUnmount(() => {
  dialog?.removeEventListener('close', beenden)
  document.removeEventListener('pointerdown', ausserhalb)
  window.removeEventListener('pagehide', beenden)
  beenden()
})
</script>

<template>
  <div ref="wurzel" class="teilen" @keydown.esc.prevent.stop="offen = false">
    <AppButton v-if="!live || startet" text="Live teilen" icon="tafel" groesse="klein" variante="sekundaer" :gesperrt="startet" @click="teilen" />
    <button v-else type="button" class="live" :aria-expanded="offen" @click="offen = !offen">● Live · {{ stifte.length }} mit Stift ▾</button>
    <div v-if="offen || fehler" class="auswahl">
      <p v-if="fehler" role="alert">{{ fehler }} <button type="button" @click="fehler = ''">OK</button></p>
      <template v-if="offen">
        <div class="ende"><AppButton text="Übertragung beenden" variante="sekundaer" groesse="klein" @click="beenden" /></div>
        <strong>Wer darf mitzeichnen?</strong>
        <p>Die Klasse sieht das Blatt auf ihrer Startseite.</p>
        <label v-for="p in personen" :key="p.id"><input v-model="stifte" type="checkbox" :value="p.id" />{{ p.name }}</label>
      </template>
    </div>
  </div>
</template>

<style scoped>
.teilen { position: relative; flex-shrink: 0; }
.live, .auswahl { background: var(--farbe-flaeche); color: var(--farbe-text); border: var(--linie-duenn) solid var(--farbe-rand-sanft); border-radius: var(--radius-gross); padding: var(--abstand-3); }
.ende { position: sticky; top: 0; background: var(--farbe-flaeche); padding-bottom: var(--abstand-2); }
.live { color: var(--farbe-akzent); border-color: currentColor; font-weight: bold; }
.auswahl { z-index: 30; position: absolute; top: 100%; right: 0; width: min(var(--tafel-live-liste), 76vw); max-height: min(55dvh, var(--tafel-live-hoehe)); overflow: auto; display: grid; gap: var(--abstand-2); }
p { color: var(--farbe-text-leise); font-size: var(--text-klein); margin: 0; }
label { display: flex; align-items: center; gap: var(--abstand-2); cursor: pointer; padding: var(--abstand-2); }
label:hover { background: var(--farbe-flaeche-hover); }
input { accent-color: var(--farbe-akzent); }
@media(max-width: 900px) { .teilen { position: static; } .auswahl { right: auto; left: 0; } }
</style>
