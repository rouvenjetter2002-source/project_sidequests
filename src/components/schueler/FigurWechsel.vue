<script setup lang="ts">
/* Schnell die Figur wechseln: Fenster mit allen Figuren, die das Kind besitzt. Ein Klick rüstet die Figur sofort aus. */
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { api, KATALOG } from '../../api'
import { startKey, testSchuelerId } from '../../composables/testSchueler'
import GegenstandBild from './GegenstandBild.vue'

const emit = defineEmits<{ zu: [] }>()
const start = inject(startKey)

const aktuell = ref('')
const besitz = ref<Set<string>>(new Set())
const meldung = ref('')
const figuren = computed(() => KATALOG.filter((g) => g.kategorie === 'figur' && besitz.value.has(g.id)))

async function laden() {
  const stand = await api.getGarderobe(testSchuelerId.value)
  aktuell.value = stand.ausruestung.figur
  besitz.value = new Set(stand.besitz)
}
async function waehle(id: string) {
  if (id === aktuell.value) return emit('zu')
  const neu = await api.ruesteAus(testSchuelerId.value, 'figur', id)
  if (!neu) {
    meldung.value = 'Das hat nicht geklappt. Versuch es noch einmal.'
    return
  }
  if (start) start.value = await api.getSchuelerStart(testSchuelerId.value)
  emit('zu')
}
const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
onMounted(() => {
  laden()
  window.addEventListener('keydown', taste)
})
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <div class="fw" @click.self="emit('zu')">
    <div class="fw__box" role="dialog" aria-modal="true" aria-labelledby="fw-titel">
      <div class="fw__kopf">
        <h2 id="fw-titel">Figur wechseln</h2>
        <button type="button" class="fw__zu" @click="emit('zu')">Schliessen</button>
      </div>
      <p v-if="meldung" class="fw__meldung" role="alert">{{ meldung }}</p>
      <div class="fw__liste">
        <button
          v-for="g in figuren"
          :key="g.id"
          type="button"
          class="fw__figur"
          :class="{ 'fw__figur--aktuell': g.id === aktuell }"
          :aria-pressed="g.id === aktuell"
          @click="waehle(g.id)"
        >
          <span class="fw__bild"><GegenstandBild :id="g.id" /></span>
          <span class="fw__name">{{ g.name }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fw { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0, 0, 0, 0.7); }
.fw__box { display: flex; flex-direction: column; gap: 14px; box-sizing: border-box; width: min(760px, 100%); max-height: 100%; overflow: auto; padding: 18px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); box-shadow: var(--karte-schatten); }
.fw__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.fw__kopf h2 { margin: 0; font-size: 22px; }
.fw__zu { min-height: 40px; padding: 0 16px; border-radius: var(--sammlung-radius); border: 1px solid var(--sammlung-rand); background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer; }
.fw__meldung { margin: 0; color: var(--aufg-falsch-2); }
.fw__liste { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 14px; }
.fw__figur { display: flex; flex-direction: column; gap: 8px; align-items: stretch; padding: 6px; border-radius: var(--sammlung-radius); border: 2px solid transparent; background: transparent; color: inherit; font: inherit; cursor: pointer; transition: transform 160ms ease, border-color 160ms ease; }
.fw__figur:hover { transform: translateY(-3px); border-color: var(--sammlung-rand); }
.fw__figur--aktuell { border-color: var(--sammlung-aktiv); }
.fw__bild { display: block; aspect-ratio: 1440 / 1980; border-radius: var(--sammlung-radius); overflow: hidden; }
.fw__name { font-weight: 700; text-align: center; }
@media (prefers-reduced-motion: reduce) { .fw__figur { transition: none; } .fw__figur:hover { transform: none; } }
</style>
