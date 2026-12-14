<script setup lang="ts">
/* Hinweis beim Öffnen von «Lernen» auf einem Handy. Je nach Einstellung der Lehrperson mit oder ohne «Trotzdem weitermachen». */
defineProps<{ gesperrt: boolean }>()
const emit = defineEmits<{ weiter: []; zurueck: [] }>()
</script>

<template>
  <div class="hh" role="dialog" aria-modal="true" aria-labelledby="hh-titel">
    <div class="hh__karte">
      <svg class="hh__bild" viewBox="0 0 64 48" width="96" height="72" aria-hidden="true">
        <rect x="3" y="4" width="40" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="3" />
        <path d="M17 38h12M23 32v6" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        <rect x="44" y="18" width="16" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="3" />
      </svg>
      <h2 id="hh-titel">Besser auf dem Computer</h2>
      <p>Diese Aufgaben sind für den Computer oder das Tablet gemacht. Auf dem Handy ist vieles sehr klein.</p>
      <p v-if="gesperrt" class="hh__fett">Deine Lehrperson hat das Handy hier ausgeschaltet. Öffne «Lernen» auf einem grösseren Bildschirm.</p>
      <p v-else>Wenn möglich, löse sie auf einem grösseren Bildschirm.</p>
      <div class="hh__knoepfe">
        <button v-if="!gesperrt" type="button" class="hh__knopf hh__knopf--haupt" @click="emit('weiter')">Trotzdem weitermachen</button>
        <button type="button" class="hh__knopf" @click="emit('zurueck')">Zurück zur Startseite</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hh { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 16px; background: color-mix(in srgb, var(--farbe-seite) 94%, transparent); }
.hh__karte { width: min(420px, 100%); display: grid; gap: 14px; justify-items: center; text-align: center; padding: 24px 20px; border-radius: var(--radius-gross); border: 2px solid var(--aufg-gold-rand); background: var(--flaeche-verlauf); color: var(--aufg-frage-text); }
.hh__bild { color: var(--aufg-gold-text); }
.hh h2 { margin: 0; font-size: 24px; }
.hh p { margin: 0; font-size: 18px; line-height: 1.4; font-weight: 600; }
.hh__fett { color: var(--aufg-gold-text); font-weight: 700 !important; }
.hh__knoepfe { display: grid; gap: 10px; width: 100%; margin-top: 6px; }
.hh__knopf { min-height: 52px; padding: 0 18px; border-radius: 12px; border: 3px solid var(--aufg-gold-rand); background: transparent; color: var(--aufg-frage-text); font: inherit; font-size: 18px; font-weight: 700; cursor: pointer; }
.hh__knopf--haupt { border: 0; color: var(--aufg-knopf-text); background: linear-gradient(180deg, var(--aufg-gold-1), var(--aufg-gold-2)); box-shadow: 0 4px 0 var(--aufg-gold-rand); }
</style>
