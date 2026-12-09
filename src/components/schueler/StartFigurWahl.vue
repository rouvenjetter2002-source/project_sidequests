<script setup lang="ts">
/* Erste Anmeldung: Das Kind wählt gratis eine von zwei Figuren, oder bleibt bei der Platzhalter-Figur. */
import GegenstandBild from './GegenstandBild.vue'

defineProps<{ beschaeftigt: boolean; fehler: string }>()
const emit = defineEmits<{ waehle: [figurId: string] }>()

const FIGUREN = [
  { id: 'figur-katze', name: 'Katze' },
  { id: 'figur-roboter', name: 'Roboter' },
]
</script>

<template>
  <div class="start" role="dialog" aria-modal="true" aria-labelledby="start-titel">
    <div class="start__box">
      <h2 id="start-titel">Wähle deine Figur</h2>
      <p class="start__text">Sie gehört dir und du kannst sie sofort tragen. Weitere Figuren findest du später im Shop.</p>

      <ul class="start__liste">
        <li v-for="f in FIGUREN" :key="f.id" class="start__karte">
          <div class="start__bild"><GegenstandBild :id="f.id" /></div>
          <strong>{{ f.name }}</strong>
          <button type="button" class="start__knopf" :disabled="beschaeftigt" @click="emit('waehle', f.id)">Diese nehmen</button>
        </li>
      </ul>

      <p v-if="fehler" class="start__fehler" role="alert">{{ fehler }}</p>
      <button type="button" class="start__lieber" :disabled="beschaeftigt" @click="emit('waehle', 'figur-platzhalter')">
        Lieber die graue Platzhalter-Figur behalten
      </button>
    </div>
  </div>
</template>

<style scoped>
.start { position: fixed; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: var(--abstand-4); background: rgba(0, 0, 0, 0.8); backdrop-filter: blur(4px); }
.start__box { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: min(720px, 100%); max-height: 100%; overflow-y: auto; padding: var(--abstand-6); border-radius: var(--radius-karte); border: 1px solid var(--sammlung-rand); background: var(--karte-flaeche); box-shadow: var(--karte-schatten), 0 30px 70px rgba(0, 0, 0, 0.5); text-align: center; }
.start__box h2 { margin: 0; font-size: 34px; font-weight: 800; }
.start__text { margin: 0; color: var(--farbe-text-leise); font-size: var(--text-gross); }
.start__liste { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--abstand-4); width: 100%; margin: 0; padding: 0; list-style: none; }
.start__karte { display: flex; flex-direction: column; align-items: center; gap: var(--abstand-3); padding: var(--abstand-3); border-radius: var(--radius-gross); border: 1px solid var(--sammlung-rand); background: var(--sammlung-bild-flaeche); font-size: var(--text-gross); }
.start__bild { position: relative; width: 100%; aspect-ratio: 1 / 1; border-radius: var(--radius); overflow: hidden; }
.start__knopf { width: 100%; min-height: 52px; padding: 0 var(--abstand-4); border: 0; border-radius: 16px; background: linear-gradient(180deg, #8ff0d0, #45d3ae); color: var(--feier-gewoehnlich-dunkel); font: inherit; font-size: 20px; font-weight: 800; cursor: pointer; box-shadow: 0 5px 0 var(--sammlung-knopf-kante); }
.start__knopf:active:not(:disabled) { transform: translateY(3px); box-shadow: 0 2px 0 var(--sammlung-knopf-kante); }
.start__knopf:disabled { background: var(--sammlung-bild-flaeche); color: var(--farbe-text-leise); box-shadow: none; cursor: default; }
.start__lieber { border: 0; padding: var(--abstand-2); background: none; color: var(--farbe-text-leise); font: inherit; text-decoration: underline; cursor: pointer; }
.start__lieber:hover:not(:disabled) { color: var(--farbe-text); }
.start__fehler { margin: 0; color: var(--aufg-falsch-2); }
.start__knopf:focus-visible, .start__lieber:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 3px; }
@media (max-width: 520px) { .start__box { padding: var(--abstand-4); } .start__box h2 { font-size: 26px; } }
</style>
