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
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 2px;
  padding: 10px 20px;
  border: 0;
  border-radius: var(--stein-radius);
  background: var(--stein-ruhig);
  box-shadow: 0 var(--stein-kante) 0 var(--stein-ruhig-kante);
  font-family: inherit;
  text-align: left;
  color: var(--farbe-text);
  transition: transform 0.14s ease, box-shadow 0.14s ease, filter 0.14s ease;
}
.karte:hover { transform: translateY(-3px); }
.karte:active { transform: translateY(var(--stein-kante)); box-shadow: 0 0 0 transparent; scale: 1; }
.titel { font-size: var(--text-zuletzt-titel); font-weight: 700; letter-spacing: 0; }
.fach { font-size: var(--text-zuletzt-fach); color: var(--karte-text-leise); }
.weiter { display: inline-flex; align-items: center; gap: 4px; margin-top: 6px; font-size: var(--text-zuletzt-fach); font-weight: 700; color: var(--k1); }
@media (max-width: 760px) {
  .titel { font-size: 19px; }
  .fach, .weiter { font-size: 15px; }
}
</style>
