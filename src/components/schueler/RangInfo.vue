<script setup lang="ts">
/* Zeigt, wie viele Sterne bis zum nächsten Rang fehlen. Der Rang im Fach gilt, wenn in ALLEN Themen mindestens so viele Sterne da sind. */
import { computed, inject, onBeforeUnmount, onMounted, ref } from 'vue'
import { api, RAENGE, type SchuelerFach } from '../../api'
import { startKey, testSchuelerId } from '../../composables/testSchueler'

const emit = defineEmits<{ zu: [] }>()
const start = inject(startKey)
const fach = ref<SchuelerFach | null>(null)
const fertig = ref(false)

/* Der Rang auf der Startseite gehört zu Mathematik */
const FACH = 'mathe'
const nummer = computed(() => (fach.value?.rang ? RAENGE.indexOf(fach.value.rang) + 1 : 0))
const ziel = computed(() => (nummer.value < RAENGE.length ? RAENGE[nummer.value] : null))
const fehlen = computed(() => (fach.value && ziel.value ? fach.value.themen.map((t) => ({ name: t.name, noch: Math.max(0, nummer.value + 1 - t.sterne) })).filter((t) => t.noch > 0) : []))
const summe = computed(() => fehlen.value.reduce((a, t) => a + t.noch, 0))
const fachName = computed(() => start?.value?.rang?.fachName ?? fach.value?.name ?? 'Mathematik')

const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
onMounted(async () => {
  window.addEventListener('keydown', taste)
  fach.value = await api.getSchuelerFach(testSchuelerId.value, FACH)
  fertig.value = true
})
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <div class="ri" @click.self="emit('zu')">
    <div class="ri__box" role="dialog" aria-modal="true" aria-labelledby="ri-titel">
      <div class="ri__kopf">
        <h2 id="ri-titel">Dein nächster Rang</h2>
        <button type="button" class="ri__zu" @click="emit('zu')">Schliessen</button>
      </div>
      <p v-if="!fertig" class="ri__text">Einen Moment …</p>
      <p v-else-if="!fach" class="ri__text">Dazu gibt es noch keine Angaben.</p>
      <template v-else-if="!ziel">
        <p class="ri__gross">Du bist {{ fach.rang }}!</p>
        <p class="ri__text">Mehr geht nicht. Du hast in {{ fachName }} den höchsten Rang.</p>
      </template>
      <template v-else>
        <p class="ri__gross">Noch {{ summe }} {{ summe === 1 ? 'Stern' : 'Sterne' }} bis {{ ziel }}</p>
        <p class="ri__text">
          Für {{ ziel }} braucht jedes Thema in {{ fachName }} mindestens {{ nummer + 1 }} {{ nummer + 1 === 1 ? 'Stern' : 'Sterne' }}.
        </p>
        <ul class="ri__liste">
          <li v-for="t in fehlen" :key="t.name"><span>{{ t.name }}</span><b>noch {{ t.noch }} {{ t.noch === 1 ? 'Stern' : 'Sterne' }}</b></li>
        </ul>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ri { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0, 0, 0, 0.7); }
.ri__box { display: flex; flex-direction: column; gap: 12px; box-sizing: border-box; width: min(520px, 100%); max-height: 100%; overflow: auto; padding: 18px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); box-shadow: var(--karte-schatten); }
.ri__kopf { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ri__kopf h2 { margin: 0; font-size: 22px; }
.ri__zu { min-height: 40px; padding: 0 16px; border-radius: var(--sammlung-radius); border: 1px solid var(--sammlung-rand); background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer; }
.ri__gross { margin: 0; font-size: 26px; font-weight: 800; }
.ri__text { margin: 0; opacity: 0.88; }
.ri__liste { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.ri__liste li { display: flex; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: var(--sammlung-radius); background: var(--sammlung-bild-flaeche); }
</style>
