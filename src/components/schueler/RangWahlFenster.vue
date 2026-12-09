<script setup lang="ts">
/* Pop-up «Meine Ränge»: alle Ränge pro Fach, die man hat. Ein Klick zeigt den Rang auf der Spielerkarte. */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { api } from '../../api'
import { testSchuelerId } from '../../composables/testSchueler'
import RaengeAuswahl from './RaengeAuswahl.vue'

const emit = defineEmits<{ zu: []; waehle: [id: string] }>()

const STANDARD = 'rang-standard'
const gewaehlt = ref(STANDARD)
const schliessen = ref<HTMLButtonElement | null>(null)

const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
onMounted(async () => {
  window.addEventListener('keydown', taste)
  schliessen.value?.focus()
  const stand = await api.getGarderobe(testSchuelerId.value)
  gewaehlt.value = stand.ausruestung.rang ?? STANDARD
})
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <Teleport to="body">
    <div class="rf" @click.self="emit('zu')">
      <div class="rf__box" role="dialog" aria-modal="true" aria-labelledby="rf-titel">
        <button ref="schliessen" type="button" class="rf__zu" aria-label="Schliessen" @click="emit('zu')">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <header class="rf__kopf">
          <h2 id="rf-titel">Meine Ränge</h2>
          <p>Wähle den Rang, der auf deiner Karte stehen soll. Ränge mit Schloss bekommst du mit mehr Sternen.</p>
        </header>
        <RaengeAuswahl :gewaehlt="gewaehlt" @waehle="emit('waehle', $event)" />
        <footer class="rf__fuss">
          <button type="button" class="rf__auto" :class="{ 'rf__auto--aktiv': gewaehlt === STANDARD }" :aria-pressed="gewaehlt === STANDARD" @click="emit('waehle', STANDARD)">
            {{ gewaehlt === STANDARD ? '✓ ' : '' }}Immer meinen höchsten Rang zeigen
          </button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.rf { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0, 0, 0, 0.72); backdrop-filter: blur(4px); }
.rf__box { position: relative; display: flex; flex-direction: column; gap: 22px; box-sizing: border-box; width: min(1120px, 100%); max-height: 100%; overflow-x: hidden; overflow-y: auto; scrollbar-width: none; padding: 28px 30px 24px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); box-shadow: var(--karte-schatten), 0 30px 70px rgba(0, 0, 0, 0.5); }
.rf__box::-webkit-scrollbar { display: none; }
.rf__zu { position: absolute; top: 14px; right: 14px; display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; padding: 0; border-radius: 50%; border: 0; background: transparent; color: var(--farbe-text-leise); cursor: pointer; }
.rf__zu:hover { color: var(--farbe-text); }
.rf__zu:focus-visible, .rf__auto:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 3px; }
.rf__kopf h2 { margin: 0; font-size: 36px; font-weight: 800; }
.rf__kopf p { margin: 6px 0 0; color: var(--farbe-text-leise); font-size: var(--text-gross); }
.rf__fuss { display: flex; justify-content: center; }
.rf__auto { min-height: 48px; padding: 0 22px; border-radius: 14px; border: 2px solid var(--sammlung-rand); background: var(--sammlung-karte); color: inherit; font: inherit; font-weight: 700; cursor: pointer; }
.rf__auto:hover { border-color: var(--sammlung-aktiv); }
.rf__auto--aktiv { border-color: var(--sammlung-aktiv); color: var(--sammlung-aktiv); }
/* Alle 7 Ränge eines Fachs in einer Reihe, solange es Platz hat */
@media (min-width: 900px) { .rf :deep(.ra__reihe) { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 10px; } .rf :deep(.ra__kachel) { padding: 12px 6px 10px; } }
@media (max-width: 760px) { .rf__box { padding: 22px 16px 18px; } .rf__kopf h2 { font-size: 28px; } }
</style>
