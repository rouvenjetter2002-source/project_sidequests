<script setup lang="ts">
/* Erste Anmeldung: Das Kind wählt gratis eine von zwei Figuren, oder bleibt bei der Platzhalter-Figur. */
import { ref } from 'vue'
import { figurKarten } from '../../assets/design'
import FigurPlatzhalter from './FigurPlatzhalter.vue'

defineProps<{ beschaeftigt: boolean; fehler: string }>()
const emit = defineEmits<{ waehle: [figurId: string] }>()

const FIGUREN = [
  { id: 'figur-katze', name: 'Katze' },
  { id: 'figur-roboter', name: 'Roboter' },
]
const gewaehlt = ref<string | null>(null)
/** Die Kartenbilder heissen «katze», «roboter» (ohne «figur-») */
const kartenBild = (id: string) => figurKarten[id.replace(/^figur-/, '')]
</script>

<template>
  <div class="start" role="dialog" aria-modal="true" aria-labelledby="start-titel">
    <div class="start__box">
      <h2 id="start-titel">Wähle deine Figur</h2>
      <p class="start__text">Sie gehört dir und du kannst sie sofort tragen. Weitere Figuren findest du später im Shop.</p>

      <ul class="start__liste">
        <li v-for="f in FIGUREN" :key="f.id">
          <button type="button" class="karte" :class="{ 'karte--an': gewaehlt === f.id }" :aria-pressed="gewaehlt === f.id" @click="gewaehlt = f.id">
            <span class="karte__fenster">
              <img v-if="kartenBild(f.id)" :src="kartenBild(f.id)" alt="" class="karte__bild" />
              <FigurPlatzhalter v-else />
            </span>
            <span class="karte__name">{{ f.name }}</span>
          </button>
        </li>
      </ul>

      <p v-if="fehler" class="start__fehler" role="alert">{{ fehler }}</p>
      <button type="button" class="start__knopf" :disabled="beschaeftigt || !gewaehlt" @click="gewaehlt && emit('waehle', gewaehlt)">
        {{ gewaehlt ? `${FIGUREN.find((f) => f.id === gewaehlt)?.name} nehmen` : 'Tippe auf eine Figur' }}
      </button>
      <button type="button" class="start__lieber" :disabled="beschaeftigt" @click="emit('waehle', 'figur-platzhalter')">
        Lieber die graue Platzhalter-Figur behalten
      </button>
    </div>
  </div>
</template>

<style scoped>
.start { position: fixed; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: var(--abstand-4); background: rgba(0, 0, 0, 0.82); backdrop-filter: blur(4px); }
.start__box { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: var(--abstand-4); width: min(640px, 100%); max-height: 100%; overflow-y: auto; padding: var(--abstand-6) var(--abstand-6) var(--abstand-5); border-radius: var(--radius-gross); border: 1px solid var(--sammlung-rand); background: var(--thema-flaeche); box-shadow: var(--thema-schatten); text-align: center; }
.start__box h2 { margin: 0; font-size: 34px; font-weight: 800; }
.start__text { margin: 0; color: var(--farbe-text-leise); font-size: var(--text-gross); max-width: 44ch; }
.start__liste { display: flex; justify-content: center; gap: var(--abstand-5); width: 100%; margin: var(--abstand-2) 0; padding: 0; list-style: none; }
.start__liste li { flex: 0 1 220px; min-width: 0; }
.karte { position: relative; display: flex; flex-direction: column; width: 100%; padding: 0; border: 0; border-radius: 6% / 4.36%; background: #1d2a44; color: var(--farbe-text-hell); font: inherit; cursor: pointer; aspect-ratio: 1440 / 1980; box-shadow: 0 10px 22px rgba(0, 0, 0, 0.6); transition: transform 0.2s ease, box-shadow 0.2s ease; }
.karte:hover { transform: translateY(-4px); }
.karte--an { transform: translateY(-6px) scale(1.03); box-shadow: 0 0 0 3px #7ff0d6, 0 0 32px rgba(127, 240, 214, 0.5), 0 14px 26px rgba(0, 0, 0, 0.6); }
.karte__fenster { position: absolute; inset: 3%; overflow: hidden; border-radius: 4% / 3%; }
.karte__bild { display: block; width: 100%; height: 100%; object-fit: cover; }
.karte__name { position: absolute; left: 3%; right: 3%; bottom: 3%; padding: 28px 0 12px; border-radius: 0 0 4% 4% / 0 0 3% 3%; background: linear-gradient(180deg, transparent, rgba(8, 14, 28, 0.9)); font-size: 22px; font-weight: 800; text-shadow: 0 2px 6px rgba(0, 0, 0, 0.7); }
.start__knopf { width: min(100%, 320px); min-height: 56px; padding: 0 var(--abstand-5); border: 0; border-radius: 16px; background: var(--aufg-knopf-flaeche); box-shadow: var(--aufg-knopf-schatten); color: var(--aufg-knopf-text); font: inherit; font-size: 22px; font-weight: 800; cursor: pointer; }
.start__knopf:active:not(:disabled) { transform: translateY(3px); }
.start__knopf:disabled { background: var(--sammlung-bild-flaeche); color: var(--farbe-text-leise); box-shadow: none; cursor: default; }
.start__lieber { border: 0; padding: var(--abstand-2); background: none; color: var(--farbe-text-leise); font: inherit; text-decoration: underline; cursor: pointer; }
.start__lieber:hover:not(:disabled) { color: var(--farbe-text); }
.start__fehler { margin: 0; color: var(--aufg-falsch-2); }
.karte:focus-visible, .start__knopf:focus-visible, .start__lieber:focus-visible { outline: 3px solid var(--farbe-fokus); outline-offset: 3px; }
@media (max-width: 520px) { .start__box { padding: var(--abstand-4); } .start__box h2 { font-size: 26px; } .start__liste { gap: var(--abstand-3); } .karte__name { font-size: 18px; } }
@media (prefers-reduced-motion: reduce) { .karte { transition: none; } }
</style>
