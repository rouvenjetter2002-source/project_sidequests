<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'

/* Ein Bild, das man mit einem Klick gross machen kann (wie im Solo-Modus).
   Klick, Esc, Enter, Leertaste oder × macht es wieder klein. */
defineProps<{ url: string; alt: string }>()

const zoom = ref<{ breite: number; hoehe: number } | null>(null)
const quelle = ref<HTMLElement | null>(null)
const karte = ref<HTMLElement | null>(null)
const hintergrund = ref<HTMLElement | null>(null)
let bewegt = false
const bewegungAus = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Verschiebung und Verkleinerung, damit die grosse Karte genau auf dem kleinen Bild liegt */
function start(q: HTMLElement, k: HTMLElement) {
  const a = q.getBoundingClientRect()
  const b = k.getBoundingClientRect()
  const dx = a.left + a.width / 2 - (b.left + b.width / 2)
  const dy = a.top + a.height / 2 - (b.top + b.height / 2)
  return `translate(${dx}px, ${dy}px) scale(${a.width / b.width})`
}

async function oeffnen() {
  const q = quelle.value
  if (zoom.value || !q) return
  const a = q.getBoundingClientRect()
  if (a.width === 0 || a.height === 0) return
  const faktor = Math.min((window.innerWidth * 0.9) / a.width, (window.innerHeight * 0.82) / a.height)
  zoom.value = { breite: a.width * faktor, hoehe: a.height * faktor }
  document.addEventListener('keydown', taste, true)
  await nextTick()
  const k = karte.value
  if (!k || bewegungAus()) return
  bewegt = true
  hintergrund.value?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out', fill: 'both' })
  k.animate([{ transform: start(q, k) }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })
}

async function schliessen() {
  if (!zoom.value) return
  document.removeEventListener('keydown', taste, true)
  const k = karte.value
  const q = quelle.value
  if (k && q && bewegt && !bewegungAus()) {
    hintergrund.value?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, easing: 'linear', fill: 'both' })
    k.animate([{ transform: 'none' }, { transform: start(q, k) }], { duration: 110, easing: 'ease-out', fill: 'both' })
    await new Promise((fertig) => setTimeout(fertig, 110))
  }
  zoom.value = null
  bewegt = false
}

/* Solange das Bild gross ist, gehören die Tasten nur ihm (die Leertaste soll das Quiz nicht weiterschalten) */
function taste(e: KeyboardEvent) {
  e.stopPropagation()
  if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    void schliessen()
  }
}

onBeforeUnmount(() => document.removeEventListener('keydown', taste, true))
</script>

<template>
  <button ref="quelle" type="button" class="bild" :class="{ 'bild--weg': zoom }" aria-label="Bild grösser anzeigen" title="Bild grösser anzeigen" @click="oeffnen">
    <img :src="url" :alt="alt" />
  </button>

  <Teleport to="body">
    <div v-if="zoom" class="zoom" data-thema="schueler" role="dialog" aria-modal="true" aria-label="Bild vergrössert" @click="schliessen">
      <div ref="hintergrund" class="zoom__hinten" />
      <div ref="karte" class="zoom__karte" :style="{ width: `${zoom.breite}px`, height: `${zoom.hoehe}px` }">
        <img :src="url" :alt="alt" />
      </div>
      <button type="button" class="zoom__zu" aria-label="Bild verkleinern" title="Verkleinern (Esc)" @click.stop="schliessen">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.bild { flex: none; display: block; max-width: 38%; margin: 0; padding: 0.6rem; border: 0; border-radius: 1rem; background: rgba(255, 255, 255, 0.95); cursor: zoom-in; transition: transform 0.18s ease; }
.bild:hover { transform: scale(1.02); }
.bild:focus-visible { outline: 0.25rem solid var(--aufg-antwort-a-1); outline-offset: 0.25rem; }
.bild img { display: block; max-width: 100%; max-height: var(--hoehe-tafel-bild); object-fit: contain; }
.bild--weg { visibility: hidden; }
.zoom { position: fixed; inset: 0; z-index: 2000; display: flex; align-items: center; justify-content: center; cursor: zoom-out; }
.zoom__hinten { position: absolute; inset: 0; background: var(--aufg-schleier); }
.zoom__karte { will-change: transform; position: relative; box-sizing: border-box; padding: 3%; border-radius: 16px; background: rgba(255, 255, 255, 0.97); box-shadow: 0 24px 60px var(--aufg-schatten-dunkel); }
.zoom__karte img { display: block; width: 100%; height: 100%; object-fit: contain; }
.zoom__zu { position: absolute; top: 18px; right: 18px; display: inline-flex; align-items: center; justify-content: center; width: 52px; height: 52px; border: 0; border-radius: 50%; background: var(--aufg-schatten-mittel); color: var(--aufg-frage-text); cursor: pointer; }
@media (max-width: 800px) { .bild { max-width: 100%; } }
@media (prefers-reduced-motion: reduce) { .bild { transition: none; } }
</style>
