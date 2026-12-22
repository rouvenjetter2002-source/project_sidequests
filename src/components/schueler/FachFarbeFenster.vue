<script setup lang="ts">
/* Das Kind stellt die Farbe eines Fachs selbst ein. Beim Ziehen ändert sich die Seite dahinter sofort. */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { farbHex, hexBereinigen } from '../../api'
import FarbWaehler from '../ui/FarbWaehler.vue'

const props = defineProps<{ fachName: string; farbe: string; eigeneFarbe: boolean; laeuft: boolean }>()
const emit = defineEmits<{ live: [hex: string]; fertig: [hex: string]; standard: []; zu: [] }>()

const hex = ref(farbHex(props.farbe))
function geaendert(neu: string) {
  const h = hexBereinigen(neu)
  if (!h) return
  hex.value = h
  emit('live', h)
}

const taste = (e: KeyboardEvent) => e.key === 'Escape' && emit('zu')
onMounted(() => window.addEventListener('keydown', taste))
onBeforeUnmount(() => window.removeEventListener('keydown', taste))
</script>

<template>
  <div class="ff" @click.self="emit('zu')">
    <div class="ff__box" role="dialog" aria-modal="true" aria-labelledby="ff-titel">
      <button type="button" class="ff__zu" aria-label="Schliessen ohne zu speichern" @click="emit('zu')">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <h2 id="ff-titel" class="ff__titel">Farbe für {{ fachName }}</h2>
      <p class="ff__text">Wähle deine Farbe. Die Seite hinter diesem Fenster zeigt sie schon.</p>
      <FarbWaehler :model-value="hex" :label="`Farbe für ${fachName}`" class="ff__waehler" @update:model-value="geaendert" />
      <div class="ff__knoepfe">
        <button type="button" class="ff__knopf" :disabled="laeuft || !eigeneFarbe" @click="emit('standard')">Standardfarbe</button>
        <button type="button" class="ff__knopf ff__knopf--haupt" :disabled="laeuft" @click="emit('fertig', hex)">{{ laeuft ? 'Einen Moment …' : 'Fertig' }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ff { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0, 0, 0, 0.72); backdrop-filter: blur(4px); }
.ff__box { position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; box-sizing: border-box; width: min(420px, 100%); max-height: 100%; overflow: auto; padding: 26px 24px 22px; border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); box-shadow: var(--karte-schatten), 0 30px 70px rgba(0, 0, 0, 0.5); }
.ff__zu { position: absolute; top: 12px; right: 12px; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; padding: 0; border-radius: 50%; border: 1px solid var(--sammlung-rand); background: transparent; color: var(--farbe-text-leise); cursor: pointer; }
.ff__zu:hover { color: var(--farbe-text); }
.ff__titel { margin: 0; padding: 0 36px; font-size: 24px; font-weight: 800; text-align: center; }
.ff__text { margin: 0; color: var(--farbe-text-leise); text-align: center; }
.ff__waehler { max-width: none; }
.ff__knoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; width: 100%; }
.ff__knopf { min-height: 44px; padding: 0 var(--abstand-5); border: 0; border-radius: var(--stein-radius); background: var(--knopf-kopf-flaeche); box-shadow: var(--knopf-kopf-schatten); color: var(--farbe-text-hell); font: inherit; font-weight: 700; cursor: pointer; }
.ff__knopf:hover:not(:disabled) { background: var(--sammlung-bild-flaeche); }
.ff__knopf:disabled { opacity: 0.45; cursor: default; }
.ff__knopf--haupt { background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); }
</style>
