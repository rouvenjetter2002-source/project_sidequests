<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { ZuletztGespielt } from '../../api'
import { symbolBilder } from '../../assets/design'
import { kursFarbe } from './kursFarbe'

const props = defineProps<{ eintrag: ZuletztGespielt }>()
const router = useRouter()
const f = computed(() => kursFarbe(props.eintrag.fachId, props.eintrag.istEigenerKurs))
</script>

<template>
  <button type="button" class="karte" :class="`karte--${f}`" @click="router.push(`/schueler/kurse/${eintrag.fachId}`)">
    <span class="titel">{{ eintrag.themaName }}</span>
    <span class="fach">{{ eintrag.fachName }}</span>
    <span class="prozent">{{ eintrag.prozent }}&nbsp;%</span>
    <span class="sterne" role="img" :aria-label="`${eintrag.sterne} von 7 Sternen`">
      <img v-for="i in 7" :key="i" :src="symbolBilder.stern" alt="" :class="{ aus: i > eintrag.sterne }" />
    </span>
  </button>
</template>

<style scoped>
.karte {
  --akzent: var(--karte-eigen);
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
.karte:focus-visible {
  transform: translateY(-2px);
  filter: brightness(1.1);
  border-color: var(--akzent);
}

@media (prefers-reduced-motion: reduce) {
  .karte {
    transition: none;
  }
}
.karte--mathe { --akzent: var(--karte-mathe); }
.karte--deutsch { --akzent: var(--karte-deutsch); }
.karte--englisch { --akzent: var(--karte-englisch); }
.karte--franzoesisch { --akzent: var(--karte-franzoesisch); }
.titel { font-size: var(--text-zuletzt-titel); font-weight: 700; letter-spacing: 0; }
.fach { font-size: var(--text-zuletzt-fach); color: var(--karte-text-leise); }
.prozent { margin-top: 4px; font-size: var(--text-zuletzt-prozent); font-weight: 700; letter-spacing: 0; color: var(--akzent); }
.sterne { display: flex; gap: 3px; margin-top: 5px; }
.sterne img { height: 15px; width: auto; display: block; }
.sterne .aus { opacity: var(--stern-aus-deckkraft); filter: grayscale(1); }
</style>
