<script setup lang="ts">
/* Erklärung «Gleiche Bedeutung und Gegenteil». lesen: das Wort im Satz leuchtet. finden: Es fällt erst nach der Antwort auf. ersetzen: Das alte Wort rückt nach oben weg,
   das neue gleitet an seine Stelle. linie: Das Gegenteil gleitet vom alten Wort ans andere Ende der Linie. */
import type { ErkBild } from '../../api/erklaerungKarte'

defineProps<{ bild: Extract<ErkBild, { art: 'bedeutung' }>; fertig: boolean }>()
</script>

<template>
  <div class="bd" :class="[`bd--${bild.modus}`, { 'bd--fertig': fertig }]">
    <p class="bd-satz">{{ bild.satz[0] }}<span class="bd-platz"><b class="bd-alt">{{ bild.alt }}</b><b v-if="bild.modus === 'ersetzen'" class="bd-neu" :aria-hidden="!fertig">{{ bild.neu }}</b></span>{{ bild.satz[1] }}</p>
    <div v-if="bild.modus === 'linie'" class="bd-linie">
      <span class="bd-ende">{{ bild.alt }}</span>
      <i aria-hidden="true" />
      <span class="bd-ende bd-ende--neu"><span class="bd-frage" :aria-hidden="fertig">?</span><span class="bd-gegen" :aria-hidden="!fertig">{{ bild.neu }}</span></span>
    </div>
  </div>
</template>

<style scoped>
.bd { display: grid; gap: var(--abstand-3); justify-items: center; align-self: center; width: 100%; overflow: hidden; color: var(--aufg-frage-text); font-size: clamp(16px, 4.4vw, 21px); line-height: 1.7; text-align: center; }
.bd-satz { margin: 0; }
.bd-platz { display: inline-grid; margin-inline: 2px; justify-items: center; overflow: hidden; vertical-align: bottom; }
.bd-platz > b { grid-area: 1 / 1; padding-inline: var(--abstand-1); border-radius: var(--radius-klein); }
.bd-alt { color: var(--aufg-gold-1); text-decoration: underline; text-underline-offset: 4px; }
.bd-neu { color: var(--aufg-knopf-text); background: var(--baustein-stamm); transform: translateY(110%); }
.bd-alt, .bd-neu, .bd-gegen, .bd-frage { transition: transform 0.7s ease-in-out 0.15s, opacity 0.7s ease-in-out 0.15s, color 0.4s ease, background 0.4s ease; }
.bd--finden:not(.bd--fertig) .bd-alt { color: inherit; font-weight: inherit; text-decoration: none; }
.bd--lesen.bd--fertig .bd-alt, .bd--finden.bd--fertig .bd-alt { color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.bd--ersetzen.bd--fertig .bd-alt { transform: translateY(-110%); }
.bd--ersetzen.bd--fertig .bd-neu { transform: none; }
.bd-linie { display: grid; grid-template-columns: minmax(0, 1fr) minmax(32px, 90px) minmax(0, 1fr); align-items: center; gap: var(--abstand-2); width: 100%; font-weight: var(--gewicht-fett); line-height: 1.4; }
.bd-linie i { height: 4px; border-radius: var(--radius-klein); background: linear-gradient(90deg, var(--aufg-gold-1), var(--baustein-stamm)); }
.bd-ende { justify-self: end; padding: var(--abstand-1) var(--abstand-2); color: var(--aufg-knopf-text); background: var(--aufg-gold-1); border-radius: var(--radius-klein); }
.bd-ende--neu { display: grid; justify-self: start; padding: 0; color: inherit; background: none; }
.bd-ende--neu > span { grid-area: 1 / 1; padding: var(--abstand-1) var(--abstand-2); border-radius: var(--radius-klein); }
.bd-gegen { color: var(--aufg-knopf-text); background: var(--baustein-stamm); opacity: 0; transform: translateX(-160%); }
.bd--fertig .bd-gegen { opacity: 1; transform: none; }
.bd--fertig .bd-frage { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .bd * { transition: none; } }
</style>
