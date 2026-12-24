<script setup lang="ts">
/* Erklärung «Wortbildung»: Wörter auf Karten. Nach der Antwort fällt weg, was nicht zum neuen Wort gehört (Begleiter, Endung),
   der Buchstabe dazwischen leuchtet auf, und die Karten gleiten zusammen. */
import { computed } from 'vue'
import type { ErkBild } from '../../api/erklaerungKarte'

const props = defineProps<{ bild: Extract<ErkBild, { art: 'wortbau' }>; fertig: boolean }>()
const lang = computed(() => props.bild.teile.map((x) => `${x.vor ?? ''}${x.t}${x.weg ?? ''}`).join('').length)
/** Nach dem Zusammengleiten steht nur vorne ein grosser Buchstabe */
const zeige = (t: string, i: number) => (props.fertig && props.bild.teile.length > 1 ? (i ? t.toLowerCase() : `${t[0].toUpperCase()}${t.slice(1)}`) : t)
</script>

<template>
  <p class="wb" :class="{ 'wb--fertig': fertig, 'wb--lang': lang > 20 }">
    <b v-if="bild.davor" class="wb-davor" :aria-hidden="!fertig">{{ bild.davor }}</b>
    <span v-if="bild.davor && fertig" class="wb-ganz">{{ bild.ganz }}</span>
    <template v-else>
      <template v-for="(x, i) in bild.teile" :key="i">
        <b v-if="i === 1 && bild.fuge !== undefined" class="wb-fuge" :class="{ 'wb-fuge--leer': fertig && !bild.fuge }">{{ fertig ? bild.fuge : '?' }}</b>
        <span class="wb-karte"><i v-if="x.vor" class="wb-vor">{{ x.vor }}</i>{{ zeige(x.t, i) }}<i v-if="x.weg" class="wb-weg">{{ x.weg }}</i></span>
      </template>
    </template>
  </p>
</template>

<style scoped>
.wb { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--abstand-2); width: 100%; min-height: 104px; margin: 0; color: var(--aufg-frage-text); font-size: clamp(18px, 5vw, 26px); font-weight: var(--gewicht-fett); line-height: 1.3; transition: gap 0.6s ease-in-out 0.3s; }
.wb--lang { font-size: clamp(16px, 4.4vw, 22px); }
.wb-karte, .wb-ganz { display: inline-flex; padding: var(--abstand-2) var(--abstand-3); border: var(--linie-mittel) solid var(--aufg-gold-rand); border-radius: var(--radius-klein); background: var(--aufg-zweit-flaeche); white-space: nowrap; transition: padding 0.6s ease-in-out 0.3s, border-radius 0.3s ease 0.6s; }
.wb i { font-style: normal; transition: transform 0.5s ease-in, opacity 0.5s ease-in, max-width 0.5s ease-in-out 0.3s, margin 0.5s ease-in-out 0.3s; max-width: 4em; }
.wb-vor { margin-right: 0.3em; color: var(--aufg-gold-text); }
.wb--fertig .wb-weg { transform: translateY(40px); opacity: 0; max-width: 0; }
.wb-fuge { display: grid; place-items: center; min-width: 1.6em; padding: var(--abstand-2) var(--abstand-1); border: var(--linie-mittel) dashed var(--aufg-gold-rand); border-radius: var(--radius-klein); transition: min-width 0.6s ease-in-out 0.3s, background 0.4s ease; }
.wb--fertig { gap: 0; }
.wb--fertig .wb-karte { padding-inline: 0; }
.wb--fertig .wb-karte:first-child { padding-left: var(--abstand-3); }
.wb--fertig .wb-karte:last-child { padding-right: var(--abstand-3); }
.wb--fertig .wb-karte:not(:last-child) { border-right: 0; border-radius: var(--radius-klein) 0 0 var(--radius-klein); }
.wb--fertig .wb-karte:not(:first-child) { border-left: 0; border-radius: 0 var(--radius-klein) var(--radius-klein) 0; }
.wb--fertig .wb-fuge { min-width: 0; padding-inline: 0; border-style: solid; border-inline: 0; border-radius: 0; color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.wb--fertig .wb-fuge--leer { display: none; }
.wb-davor { padding: var(--abstand-2) var(--abstand-3); border-radius: var(--radius-klein); color: var(--aufg-knopf-text); background: var(--aufg-gold-1); }
.wb:not(.wb--fertig) .wb-davor { display: none; }
.wb--fertig .wb-davor { margin-right: var(--abstand-2); animation: wb-rein 0.5s ease-out 0.4s backwards; }
.wb-ganz { animation: wb-zu 0.6s ease-in-out backwards; }
@keyframes wb-rein { from { transform: translateX(-32px); opacity: 0; } }
@keyframes wb-zu { from { letter-spacing: 0.3em; } }
@media (prefers-reduced-motion: reduce) { .wb, .wb * { transition: none; animation: none; } }
</style>
