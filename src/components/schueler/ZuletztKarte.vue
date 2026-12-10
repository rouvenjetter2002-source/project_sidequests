<script setup lang="ts">
import { farbKlasse, farbStil } from '../../api'
/* Ein zuletzt geöffneter Bereich: Name, Fach mit Art (Lernen, Üben, Duell) und ein Pfeil. Ein Klick führt direkt wieder dorthin. */
import { useRouter } from 'vue-router'
import type { ZuletztEintrag } from '../../api'

const props = defineProps<{ eintrag: ZuletztEintrag }>()
const router = useRouter()
</script>

<template>
  <button type="button" class="karte" :class="farbKlasse(eintrag.farbe)" :style="farbStil(eintrag.farbe)" @click="router.push(eintrag.pfad)">
    <span class="titel">{{ eintrag.titel }}</span>
    <span class="fach">{{ eintrag.unter }}</span>
    <span class="weiter">
      Weiter
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </span>
  </button>
</template>

<style scoped>
.karte {
  --akzent: var(--k1);
  font-family: inherit;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 2px;
  padding: 8px 14px;
  border-radius: var(--radius-karte);
  border: 1px solid var(--karte-rand);
  border-top: 4px solid var(--akzent);
  background: var(--karte-flaeche);
  box-shadow: var(--karte-schatten);
  text-decoration: none;
  color: var(--farbe-text);
  transition: transform 0.2s ease, filter 0.2s ease, border-color 0.2s ease;
}
.karte:hover,
.karte:focus-visible { transform: translateY(-2px); filter: brightness(1.1); border-color: var(--akzent); }
@media (prefers-reduced-motion: reduce) { .karte { transition: none; } }
.titel { font-size: var(--text-zuletzt-titel); font-weight: 700; letter-spacing: 0; }
.fach { font-size: var(--text-zuletzt-fach); color: var(--karte-text-leise); }
.weiter { display: inline-flex; align-items: center; gap: 4px; margin-top: 6px; font-size: var(--text-zuletzt-fach); font-weight: 700; color: var(--akzent); }
@media (max-width: 760px) {
  .titel { font-size: 19px; }
  .fach, .weiter { font-size: 15px; }
}
</style>
