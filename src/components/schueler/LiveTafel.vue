<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { tafelSehen, tafelZeichnen, teileAus, type LiveTafel, type TafelBild, type TafelStrich } from '../../api'
import HubWhiteboard from '../hub/HubWhiteboard.vue'
import GeteilteTafeln from './GeteilteTafeln.vue'
import AppButton from '../ui/AppButton.vue'

const liste = ref<LiveTafel[]>([])
const id = ref('')
const aktiv = computed(() => liste.value.find(t => t.id === id.value))
const bild = ref<TafelBild>()
const dialog = ref<HTMLDialogElement>()
const meldung = ref('')
const wartend = ref<TafelStrich[]>([])
const teile = computed(() => [...(bild.value?.teile ?? []), ...wartend.value])
let version = 0
let timer: number | undefined
let lauf = 0

function schliessen() {
  id.value = ''
  version = 0
  bild.value = undefined
  wartend.value = []
  dialog.value?.close()
}
function oeffnen(sitzung: string) {
  id.value = sitzung
  meldung.value = ''
  dialog.value?.showModal()
  void laden()
}

async function laden() {
  window.clearTimeout(timer)
  const nr = ++lauf
  const angefragt = id.value
  try {
    const neu = await tafelSehen(angefragt, version)
    if (lauf !== nr || angefragt !== id.value) return
    liste.value = neu
    const t = aktiv.value
    if (angefragt && !t) {
      schliessen()
      meldung.value = 'Die Übertragung ist beendet.'
    } else if (t?.bild) {
      version = t.version
      bild.value = { ...t.bild, teile: teileAus(t.bild.teile) }
      const da = new Set(bild.value.teile.map(s => s.id))
      wartend.value = wartend.value.filter(s => !da.has(s.id))
    }
  } catch {
    if (nr !== lauf) return
    if (id.value) meldung.value = 'Verbindung verloren. Öffne das Whiteboard nochmals.'
    schliessen()
    liste.value = []
  } finally {
    if (nr === lauf) timer = window.setTimeout(laden, id.value ? 800 : 6000)
  }
}

async function zeichnen(s: TafelStrich) {
  if (!aktiv.value?.stift) return
  const sitzung = id.value
  meldung.value = ''
  wartend.value.push(s)
  try {
    const neu = await tafelZeichnen(sitzung, s.punkte)
    if (id.value !== sitzung) return
    wartend.value = wartend.value.map(t => t.id === s.id ? { ...t, id: neu } : t)
    if (bild.value?.teile.some(t => t.id === neu)) wartend.value = wartend.value.filter(t => t.id !== neu)
  } catch {
    if (id.value !== sitzung) return
    wartend.value = wartend.value.filter(t => t.id !== s.id)
    meldung.value = 'Dieser Strich konnte nicht übertragen werden.'
  }
}
onMounted(laden)
onBeforeUnmount(() => { lauf++; window.clearTimeout(timer) })
</script>

<template>
  <GeteilteTafeln />
  <button v-for="t in liste" :key="t.id" class="einladung" type="button" @click="oeffnen(t.id)">
    <strong>● Live · {{ t.name }}</strong><span>Whiteboard öffnen →</span>
  </button>
  <p v-if="meldung && !id" role="status">{{ meldung }}</p>
  <dialog ref="dialog" aria-label="Live-Whiteboard" @cancel.prevent="schliessen">
    <HubWhiteboard v-if="bild && aktiv" :klassenname="aktiv.name" :teile="teile" :hintergrund="bild.hintergrund"
      :folgen="bild.sicht" :stift="aktiv.stift" @zeichnen="zeichnen">
      <template #kopf>
        <div class="status">
          <strong>● Live · {{ aktiv.name }}</strong>
          <span role="status">{{ aktiv.stift ? 'Du darfst mitzeichnen. Dein Stift ist violett.' : 'Du schaust zu.' }}</span>
          <span v-if="meldung" role="alert">{{ meldung }}</span>
        </div>
        <AppButton text="Schliessen" icon="schliessen" nur-icon variante="sekundaer" @click="schliessen" />
      </template>
    </HubWhiteboard>
    <AppButton v-else text="Laden abbrechen" @click="schliessen" />
  </dialog>
</template>

<style scoped>
.einladung, dialog { background: var(--farbe-flaeche); color: var(--farbe-text); padding: var(--abstand-4); }
.einladung { display: flex; align-items: center; justify-content: space-between; gap: var(--abstand-3); flex-wrap: wrap; width: 100%; border: var(--linie-duenn) solid var(--farbe-akzent); border-radius: var(--radius-gross); margin-block: var(--abstand-3); }
strong { color: var(--farbe-akzent); }
.status { display: grid; gap: var(--abstand-1); margin-right: auto; }
dialog { margin: auto; width: 100%; height: 100dvh; max-height: none; max-width: none; border: 0; }
dialog[open] { display: flex; }
</style>
