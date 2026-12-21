<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { geteilteTafelnFuerKind, teileAus, tagText, uhrzeit, type Freigabe } from '../../api'
import HubWhiteboard from '../hub/HubWhiteboard.vue'
import AppButton from '../ui/AppButton.vue'
import AppIcon from '../../icons/AppIcon.vue'

const liste = ref<Freigabe[]>([])
const offen = ref<Freigabe>()
const fenster = ref<HTMLDialogElement>()
const meldung = ref('')
const ladefehler = ref(false)
let timer: number | undefined
let lauf = 0

async function laden(id?: string) {
  const nr = ++lauf
  window.clearTimeout(timer)
  try {
    const neu = await geteilteTafelnFuerKind()
    if (nr !== lauf) return
    ladefehler.value = false
    liste.value = neu
    const aktuell = neu.find(f => f.id === (id ?? offen.value?.id))
    if ((id || offen.value) && !aktuell) {
      schliessen()
      meldung.value = 'Dieses Blatt ist nicht mehr freigegeben.'
    } else if (aktuell && (id || aktuell.zeit !== offen.value?.zeit)) {
      const [blatt] = await geteilteTafelnFuerKind(aktuell.id)
      if (nr !== lauf) return
      if (!blatt?.bild) throw new Error()
      blatt.bild.teile = teileAus(blatt.bild.teile)
      offen.value = blatt
      meldung.value = ''
      if (!fenster.value?.open) fenster.value?.showModal()
    }
  } catch {
    if (nr !== lauf) return
    if (id || offen.value) {
      schliessen()
      meldung.value = 'Das Blatt konnte nicht geladen werden.'
    } else ladefehler.value = true
  } finally {
    if (nr === lauf) timer = window.setTimeout(() => laden(), 6000)
  }
}
function schliessen() {
  offen.value = undefined
  fenster.value?.close()
}
function verlassen() {
  ++lauf
  schliessen()
  void laden()
}
function beimWechsel() {
  if (!document.hidden) void laden()
}
onMounted(() => {
  document.addEventListener('visibilitychange', beimWechsel)
  void laden()
})
onBeforeUnmount(() => {
  ++lauf
  window.clearTimeout(timer)
  document.removeEventListener('visibilitychange', beimWechsel)
})
</script>

<template>
  <details v-if="liste.length" class="mappe" open>
    <summary><AppIcon name="tafel" :size="22" />Whiteboards ({{ liste.length }})<AppIcon name="pfeil-unten" :size="18" /></summary>
    <button v-for="b in liste" :key="b.id" type="button" @click="laden(b.id)">
      <span><strong>{{ b.titel }}</strong><small>{{ b.klasse }} · {{ tagText(b.zeit) }}, {{ uhrzeit(b.zeit) }}</small></span>
      <AppIcon name="winkel-rechts" :size="20" />
    </button>
  </details>
  <p v-if="ladefehler" role="alert">
    Whiteboards konnten nicht geladen werden.
    <AppButton text="Nochmals versuchen" variante="sekundaer" groesse="klein" @click="laden()" />
  </p>
  <p v-if="meldung" role="status">{{ meldung }}</p>
  <dialog ref="fenster" aria-label="Whiteboard nachlesen" @cancel.prevent="verlassen">
    <HubWhiteboard v-if="offen?.bild" :key="offen.zeit" :klassenname="offen.klasse" :hintergrund="offen.bild.hintergrund"
      :teile="offen.bild.teile" :lesemodus="offen.bild.kamera">
      <template #kopf>
        <span class="titel"><strong>{{ offen.titel }}</strong><small>{{ offen.klasse }} · Zum Nachlesen</small></span>
        <AppButton text="Schliessen" icon="schliessen" variante="sekundaer" nur-icon @click="verlassen" />
      </template>
    </HubWhiteboard>
  </dialog>
</template>

<style scoped>
.mappe, dialog { background: var(--farbe-flaeche); color: var(--farbe-text); }
.mappe { margin-block: var(--abstand-3); border: var(--linie-duenn) solid var(--farbe-rand-sanft); border-radius: var(--radius-gross); overflow: hidden; }
summary, .mappe button { display: flex; gap: var(--abstand-3); align-items: center; padding: var(--abstand-4); cursor: pointer; }
summary { font-weight: bold; color: var(--farbe-akzent); }
summary svg:last-child { margin-left: auto; }
details[open] summary svg:last-child { transform: rotate(180deg); }
.mappe button { width: 100%; background: transparent; color: inherit; border: 0; border-top: var(--linie-duenn) solid var(--farbe-rand-sanft); justify-content: space-between; text-align: left; font: inherit; }
.mappe button:hover, summary:hover { background: var(--farbe-flaeche-hover); }
span { display: grid; gap: var(--abstand-1); overflow-wrap: anywhere; }
small { color: var(--farbe-text-leise); }
.titel { flex: 1; min-width: 0; }
dialog { width: 100%; height: 100dvh; max-width: none; max-height: none; border: 0; margin: auto; padding: var(--abstand-3); }
dialog[open] { display: flex; }
</style>
