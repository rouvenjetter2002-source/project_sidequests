<script setup lang="ts">
import AppIcon from '../../icons/AppIcon.vue'
defineProps<{ titel: string; zusatz?: string; live?: boolean }>()
</script>

<template>
  <button type="button" class="tafel-kachel farbe-deutsch">
    <svg viewBox="0 0 126 104" aria-hidden="true" class="zeichnung">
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
    <span class="inhalt">
      <span class="hinweis"><span v-if="live" class="live">● Live</span> Whiteboard</span>
      <strong>{{ titel }}</strong>
      <span v-if="zusatz" class="zusatz">{{ zusatz }}</span>
    </span>
    <span class="aktion">{{ live ? 'Beitreten' : 'Öffnen' }}<AppIcon name="pfeil-rechts" :size="20" /></span>
  </button>
</template>

<style scoped>
.tafel-kachel {
  width: 100%;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--abstand-5);
  border: 0;
  border-radius: var(--radius-kachel);
  padding: var(--abstand-4) var(--wahl-abstand);
  background: var(--kachel-glanz), linear-gradient(150deg, var(--k1), var(--k2) 48%, var(--k3));
  box-shadow: var(--kachel-schatten-innen), var(--kachel-schatten-aussen), 0 0 var(--wahl-abstand) color-mix(in srgb, var(--kg) 28%, transparent);
  font: inherit;
  text-align: left;
  color: var(--farbe-text-hell);
  cursor: pointer;
}
.zeichnung { width: clamp(4rem, 10vw, 7rem); filter: drop-shadow(0 var(--abstand-2) var(--abstand-2) var(--aufg-schatten-mittel)); }
.inhalt { display: grid; gap: var(--abstand-1); overflow-wrap: anywhere; }
.hinweis, .aktion { display: flex; align-items: center; gap: var(--abstand-2); font-weight: bold; }
.live { background: var(--tafel-leiste); padding: var(--abstand-1) var(--abstand-2); border-radius: var(--radius-rund); }
strong { font-size: clamp(var(--text-titel), 3vw, 2.25rem); line-height: 1.1; }
.zusatz { font-size: var(--text-normal); }
.aktion { border-radius: var(--radius-kachel); background: var(--farbe-text-hell); color: var(--k3); padding: var(--abstand-3) var(--abstand-5); box-shadow: 0 var(--abstand-1) 0 var(--aufg-schatten-mittel); }
@media(max-width: 600px) {
  .tafel-kachel { padding: var(--abstand-4); gap: var(--abstand-3); grid-template-columns: auto minmax(0, 1fr); }
  .zeichnung { align-self: start; grid-row: span 2; }
  .hinweis, .zusatz { font-size: var(--text-klein); }
  .aktion { justify-self: start; padding: var(--abstand-2) var(--abstand-3); }
}
</style>
