<script setup lang="ts">
/* Das geschickte Whiteboard klein im Gespräch: das echte Blatt, kein Foto. Lädt nur, solange es zu sehen ist. */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { startKamera, type Kontakt } from '../api'
import { useChatTafel } from '../composables/chatTafel'
import HubWhiteboard from './hub/HubWhiteboard.vue'

const props = defineProps<{ kontakt: Kontakt; blatt: string }>()
const wurzel = ref<HTMLElement>()
const sichtbar = ref(false)
const { tafel, geloescht, fehler } = useChatTafel(() => props.kontakt, () => props.blatt, sichtbar, 6000)
const kamera = startKamera()
let beobachter: IntersectionObserver | undefined
onMounted(() => {
  beobachter = new IntersectionObserver((e) => { sichtbar.value = !!e.at(-1)?.isIntersecting })
  beobachter.observe(wurzel.value!)
})
onBeforeUnmount(() => beobachter?.disconnect())
</script>

<template>
  <span ref="wurzel" class="tafelbild">
    <HubWhiteboard v-if="tafel && !geloescht" inert klassenname="" :teile="tafel.teile" :hintergrund="tafel.hintergrund" :lesemodus="kamera" naeher />
    <span v-else class="leer">{{ geloescht ? 'Dieses Whiteboard gibt es nicht mehr.' : fehler ? 'Keine Verbindung' : 'Wird geladen …' }}</span>
  </span>
</template>

<style scoped>
.tafelbild { display: flex; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: inherit; background: var(--tafel-flaeche); pointer-events: none; }
.tafelbild :deep(.tafelkopf), .tafelbild :deep(.zoom) { display: none; }
.tafelbild :deep(.buehne) { min-height: 0; }
.tafelbild :deep(.buehne .blatt.blatt) { min-height: 0; margin: 0; border: 0; border-radius: 0; box-shadow: none; }
.leer { margin: auto; color: var(--tafel-linie-stark); font-size: var(--text-klein); }
</style>
