<script setup lang="ts">
import AppIcon from '../../icons/AppIcon.vue'
defineProps<{ titel: string; zusatz?: string; live?: boolean }>()
</script>

<template>
  <button type="button" class="karte tafel-karte">
    <span class="inhalt">
      <svg viewBox="0 0 126 104" aria-hidden="true" class="symbol">
        <g transform="rotate(-7 60 52)">
          <path d="M25 94 44 68h32l18 26M60 70v19" fill="none" stroke="var(--tafel-leiste)" stroke-width="7" stroke-linecap="round"/>
          <rect x="6" y="12" width="106" height="67" rx="6" fill="var(--tafel-achse)"/>
          <rect x="6" y="8" width="106" height="67" rx="6" fill="var(--tafel-linie-stark)"/>
          <rect x="10" y="11" width="98" height="60" rx="4" fill="var(--tafel-flaeche)"/>
          <path d="M24 58 44 24 65 58Z" fill="var(--farbe-akzent)" stroke="var(--tafel-blau)" stroke-width="3" stroke-linejoin="round"/>
          <path d="M74 26h21M74 36h14M74 46h17" stroke="var(--tafel-linie-stark)" stroke-width="4" stroke-linecap="round"/>
          <rect x="2" y="70" width="113" height="6" rx="3" fill="var(--tafel-linie)"/>
        </g>
        <g transform="translate(112 33) rotate(35)">
          <rect x="-7" y="0" width="14" height="59" rx="4" fill="var(--kurs-gold-2)"/>
          <path d="M-4 12v40" stroke="var(--kurs-gold-1)" stroke-width="4"/>
          <path d="M-7 55H7L0 70Z" fill="var(--tafel-flaeche)"/>
          <path d="M-3 64H3L0 70Z" fill="var(--tafel-leiste)"/>
          <rect x="-7" y="0" width="14" height="10" rx="3" fill="var(--aufg-antwort-d-1)"/>
          <path d="M-7 11H7" stroke="var(--tafel-linie)" stroke-width="4"/>
        </g>
      </svg>
      <span class="botschaft">
        <span class="kopfzeile">
          <span class="kopf">
            <strong>Whiteboard</strong>
            <span v-if="zusatz">{{ zusatz }}</span>
            <span v-if="live" class="neu">Live</span>
          </span>
        </span>
        <span class="text" :class="{ 'text--lang': titel.length > 100 }">{{ titel }}</span>
      </span>
      <span class="auftraege">
        <span class="knopf">{{ live ? 'Beitreten' : 'Öffnen' }}<AppIcon name="pfeil-rechts" /></span>
      </span>
    </span>
  </button>
</template>

<style scoped src="./beitragskarte.css"></style>
<style scoped>
.tafel-karte { width: 100%; padding: 0; font: inherit; text-align: left; cursor: pointer; }
.tafel-karte:hover .knopf { filter: brightness(1.12); }
.tafel-karte:focus-visible { outline: var(--fokus-rahmen); outline-offset: var(--fokus-abstand); }
.text { display: block; }
</style>
